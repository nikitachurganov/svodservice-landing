// Общая логика Landing и SVOD. Сохранённая кампания и текущий визит имеют разные сроки.
const FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'] as const;
export type AttributionField = (typeof FIELDS)[number];
export type Attribution = Partial<Record<AttributionField, string>>;

const KEY = 'svod_attr';
const TTL_DAYS = 30;
// Значения приходят из адреса и попадают в cookie: ограничиваем длину и набор символов
const MAX_VALUE_LENGTH = 200;
const SAFE_VALUE = /^[\p{L}\p{N}_.\-~%+:/@ ]+$/u;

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

const VISIT = 'svod_visit';
const VISIT_MS = 30 * 60_000;
const SEARCH = 'svod_search';
const OWN = /(^|\.)svodservice\.ru$/;
const RETURN_HOST = /(^|\.)(yookassa\.ru|yoomoney\.ru|(passport|oauth)\.yandex\.[a-z.]+)$/;
let current: Attribution = {};

function rememberCampaign(tags: Attribution) {
  const query = toQuery(tags);
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${KEY}=${encodeURIComponent(query)}; Max-Age=${TTL_DAYS * 86400}; Path=/; SameSite=Lax${cookieDomain()}${secure}`;
  } catch { /* Ссылки продолжают работать без cookie. */ }
}

function previousVisit(): Attribution {
  try {
    const raw = sessionStorage.getItem(VISIT);
    if (raw) {
      const { query, at } = JSON.parse(raw);
      if (typeof query === 'string' && Date.now() - at < VISIT_MS) return fromParams(new URLSearchParams(query));
    }
  } catch { /* Новый визит. */ }
  return {};
}

function visitSource(params: URLSearchParams): Attribution {
  const tags = fromParams(params);
  if (Object.keys(tags).length) {
    rememberCampaign(tags);
    return tags;
  }
  let host = '';
  try { host = new URL(document.referrer).hostname; } catch { /* Прямой вход. */ }
  const callback = window.location.pathname === '/auth/oauth' || params.has('oauth_error') || params.has('payment');
  if (RETURN_HOST.test(host) || (!host && callback)) return previousVisit();

  // Источник поиска передаём между доменами без искусственных рекламных UTM.
  const source = params.get(SEARCH);
  if (source === 'google' || source === 'yandex') return { utm_source: source, utm_medium: 'organic' };
  if (/^(?:(?:www|m)\.)?google\.(com|ru|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host)) {
    return { utm_source: 'google', utm_medium: 'organic' };
  }
  if (/^(?:(?:www|m)\.)?(yandex\.(ru|com|kz|by|uz|com\.tr)|ya\.ru|xn--d1acpjx3f\.xn--p1ai)$/.test(host)) {
    return { utm_source: 'yandex', utm_medium: 'organic' };
  }
  // Непомеченный переход из лендинга не должен подхватить предыдущий визит сервиса.
  if (host === window.location.hostname || (OWN.test(host) && window.location.hostname === 'svodservice.ru')) {
    return previousVisit();
  }
  const navigation = window.performance?.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
  return !host && navigation?.type === 'reload' ? previousVisit() : {};
}

export const captureAttribution = (): Attribution => {
  if (typeof window === 'undefined') return {};
  current = visitSource(new URLSearchParams(window.location.search));
  try {
    sessionStorage.setItem(VISIT, JSON.stringify({ query: toQuery(current), at: Date.now() }));
  } catch { /* Текущая страница использует память. */ }
  return current;
};

export const readAttribution = (): Attribution => current;

const SERVICE_HOST = 'surveys.svodservice.ru';

export const withAttribution = (href: string): string => {
  const saved = readAttribution();
  const url = new URL(href, window.location.href);
  if (url.hostname !== SERVICE_HOST || url.pathname.startsWith('/legal') ||
      url.searchParams.has(SEARCH) || FIELDS.some(field => url.searchParams.has(field))) return href;
  if (Object.keys(saved).length === 2 && saved.utm_medium === 'organic' && (saved.utm_source === 'google' || saved.utm_source === 'yandex')) {
    url.searchParams.set(SEARCH, saved.utm_source);
  } else {
    for (const [key, value] of new URLSearchParams(toQuery(saved))) url.searchParams.set(key, value);
  }
  return url.href;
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
