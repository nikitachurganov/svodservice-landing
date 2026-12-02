/**
 * Источник привлечения: UTM-метки и yclid Яндекс Директа.
 *
 * Лендинг (svodservice.ru) и сервис (surveys.svodservice.ru) — разные поддомены. Метки сохраняются
 * в cookie на корневом домене `.svodservice.ru` (её читает сервис) и в localStorage, а ссылки на сервис
 * получают метки прямо в адресе. Этот же модуль есть в репозитории сервиса
 * (`SVOD/src/shared/analytics/attribution.ts`): правила записи и чтения должны совпадать.
 */

const FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'] as const;
type AttributionField = (typeof FIELDS)[number];
type Attribution = Partial<Record<AttributionField, string>>;

const KEY = 'svod_attr';
const TTL_DAYS = 30;
const SERVICE_HOST = 'surveys.svodservice.ru';
// Значения приходят из адреса и попадают в cookie: ограничиваем длину и набор символов
const MAX_VALUE_LENGTH = 200;
const SAFE_VALUE = /^[\w.\-~%+:/@ ]+$/u;

const clean = (value: string | null): string | undefined => {
  const v = value?.trim();
  return v && v.length <= MAX_VALUE_LENGTH && SAFE_VALUE.test(v) ? v : undefined;
};

const fromParams = (params: URLSearchParams): Attribution => {
  const found: Attribution = {};
  for (const field of FIELDS) {
    const value = clean(params.get(field));
    if (value) found[field] = value;
  }
  return found;
};

const toQuery = (attribution: Attribution): string => {
  const params = new URLSearchParams();
  for (const field of FIELDS) {
    const value = attribution[field];
    if (value) params.set(field, value);
  }
  return params.toString();
};

const cookieDomain = (): string => {
  const host = window.location.hostname;
  return host === 'svodservice.ru' || host.endsWith('.svodservice.ru') ? '; Domain=.svodservice.ru' : '';
};

const readCookie = (): string | null => {
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${KEY}=`));
  return match ? decodeURIComponent(match.slice(KEY.length + 1)) : null;
};

const write = (attribution: Attribution): void => {
  const query = toQuery(attribution);
  if (!query) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ query, savedAt: Date.now() }));
  } catch {
    // Приватный режим: остаётся cookie
  }
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${KEY}=${encodeURIComponent(query)}; Max-Age=${TTL_DAYS * 86400}; Path=/; SameSite=Lax${cookieDomain()}${secure}`;
};

/** Что сохранено ранее: сначала localStorage, затем cookie */
export const readAttribution = (): Attribution => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const { query, savedAt } = JSON.parse(raw) as { query?: string; savedAt?: number };
      if (query && savedAt && Date.now() - savedAt < TTL_DAYS * 86400_000) {
        return fromParams(new URLSearchParams(query));
      }
    }
  } catch {
    // Повреждённая запись: смотрим cookie
  }
  const cookie = readCookie();
  return cookie ? fromParams(new URLSearchParams(cookie)) : {};
};

/** Один раз при загрузке: метки из адреса — свежий клик по рекламе, они заменяют сохранённые */
export const captureAttribution = (): void => {
  const incoming = fromParams(new URLSearchParams(window.location.search));
  if (Object.keys(incoming).length > 0) write(incoming);
};

/** Адрес сервиса с метками: уже указанные в адресе не трогает */
export const withAttribution = (href: string): string => {
  const saved = readAttribution();
  if (Object.keys(saved).length === 0) return href;
  const url = new URL(href, window.location.href);
  for (const field of FIELDS) {
    const value = saved[field];
    if (value && !url.searchParams.has(field)) url.searchParams.set(field, value);
  }
  return url.toString();
};

/**
 * Ссылки лендинга на сервис написаны в разметке без меток (страница пререндерена), поэтому метки
 * добавляются в момент нажатия: pointerdown успевает раньше открытия в новой вкладке (средняя кнопка,
 * контекстное меню), click — для клавиатуры. Юридические страницы метки не получают.
 */
export const decorateOutgoingLinks = (): void => {
  const handler = (event: Event): void => {
    const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
    if (!link) return;
    let url: URL;
    try {
      url = new URL(link.href);
    } catch {
      return;
    }
    if (url.hostname !== SERVICE_HOST || url.pathname.startsWith('/legal')) return;
    const next = withAttribution(link.href);
    if (next !== link.href) link.href = next;
  };
  document.addEventListener('pointerdown', handler, true);
  document.addEventListener('click', handler, true);
};
