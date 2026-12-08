/**
 * Тарифы лендинга. Цены и состав тарифов не пишутся здесь руками: единственный источник —
 * каталог сервиса (backend/app/constants/billing_plans.py в репозитории SVOD), который отдаёт
 * публичный GET /api/billing/plans.
 *
 * - При сборке пререндер берёт снимок этого ответа из src/data/plans.json
 *   (обновить: `npm run sync-plans`).
 * - В браузере страница сразу перезапрашивает /api/billing/plans и показывает актуальные цифры,
 *   так что после смены цены в сервисе лендинг не отстаёт даже без пересборки.
 */
import snapshot from '../data/plans.json';

export interface PlanInfo {
  code: string;
  title: string;
  price_month_kopecks: number;
  price_year_kopecks: number;
  limits: { ai_tokens_per_period: number };
  features: string[];
}

export interface TeamOfferInfo {
  kind: string;
  title: string;
  price_kopecks: number;
  tokens: number;
  seats: number;
  days: number | null;
  available: boolean;
  features?: string[];
}

export interface PlansResponse {
  plans: PlanInfo[];
  pack: PlanInfo;
  pack_price_kopecks: number;
  pack_days: number;
  seat_pricing_enabled: boolean;
  team_billing_enabled?: boolean;
  team_offers?: TeamOfferInfo[];
  team_free_tokens?: number;
}

export const PLANS_SNAPSHOT = snapshot as PlansResponse;

export interface PlanCard {
  key: string;
  name: string;
  /** Цена в рублях, для разметки schema.org */
  priceRub: number;
  price: string;
  priceNote: string;
  items: string[];
  cta: string;
  href: string;
  featured: boolean;
}

const REGISTER = 'https://surveys.svodservice.ru/auth?mode=register';

const rub = (kopecks: number): number => Math.round(kopecks / 100);

export const formatPrice = (kopecks: number): string => `${rub(kopecks).toLocaleString('ru-RU')} ₽`;

/** 1 кредит = 1 000 токенов, как в интерфейсе сервиса */
const credits = (tokens: number): string => {
  const count = Math.ceil(tokens / 1000);
  const rest100 = count % 100;
  const rest10 = count % 10;
  const word =
    rest100 >= 11 && rest100 <= 14
      ? 'кредитов'
      : rest10 === 1
        ? 'кредит'
        : rest10 >= 2 && rest10 <= 4
          ? 'кредита'
          : 'кредитов';
  return `${count.toLocaleString('ru-RU')} ${word}`;
};

/** Подписи возможностей — те же, что на странице тарифов в сервисе */
const FEATURE_LABELS: Record<string, string> = {
  csv_export: 'Выгрузка ответов в CSV',
  crosstabs: 'Кросстабы: сравнение ответов по группам',
  quality_filter: 'Фильтр некачественных ответов',
};

const featureLines = (features: string[]): string[] => [
  features.includes('all_methodologies') ? 'Все методики опросов' : '5 базовых методик',
  ...Object.keys(FEATURE_LABELS)
    .filter((feature) => features.includes(feature))
    .map((feature) => FEATURE_LABELS[feature]),
];

const number = (value: number): string => value.toLocaleString('ru-RU');

/** Порядок карточек командной схемы: бесплатно, пакет, подписки */
const TEAM_ORDER = ['pack', 'plus', 'pro'];

const UNLIMITED = 'Безлимит опросов и ответов';

const yearNote = (plan: PlanInfo): string => {
  const twelve = plan.price_month_kopecks * 12;
  if (!plan.price_year_kopecks || plan.price_year_kopecks >= twelve) return 'за 30 дней';
  const saving = Math.round((1 - plan.price_year_kopecks / twelve) * 100);
  return `за 30 дней или ${formatPrice(plan.price_year_kopecks)} в год (−${saving} %)`;
};

/** Карточки тарифов из ответа сервиса */
export function planCards(data: PlansResponse): PlanCard[] {
  // Командная схема (TEAM_BILLING_ENABLED): всё покупает команда — пакет, Plus, Pro
  if (data.team_billing_enabled && data.team_offers?.length) {
    const offers = [...data.team_offers].sort((a, b) => TEAM_ORDER.indexOf(a.kind) - TEAM_ORDER.indexOf(b.kind));
    return [
      {
        key: 'free',
        name: 'Бесплатно',
        priceRub: 0,
        price: '0 ₽',
        priceNote: 'навсегда',
        items: [
          UNLIMITED,
          `${number(data.team_free_tokens ?? 0)} токенов базовой модели каждый месяц`,
          ...featureLines([]),
        ],
        cta: 'Начать бесплатно',
        href: REGISTER,
        featured: false,
      },
      ...offers.map((offer) => ({
        key: offer.kind,
        name: offer.title,
        priceRub: rub(offer.price_kopecks),
        price: formatPrice(offer.price_kopecks),
        priceNote: offer.days ? 'в месяц' : 'за покупку',
        items: [
          UNLIMITED,
          offer.days ? `${number(offer.tokens)} Токенов+ на месяц` : `${number(offer.tokens)} Токенов+ без срока`,
          ...(offer.seats > 0 ? [`До ${offer.seats} мест с владельцем, читатели сверх лимита`] : []),
          ...featureLines(offer.features ?? []),
        ],
        cta: offer.days ? 'Подключить команде' : `Купить за ${formatPrice(offer.price_kopecks)}`,
        href: REGISTER,
        featured: offer.kind === 'plus',
      })),
    ];
  }

  const start = data.plans.find((plan) => plan.code === 'start');
  const researcher = data.plans.find((plan) => plan.code === 'researcher');
  const cards: PlanCard[] = [];
  if (start) {
    cards.push({
      key: 'start',
      name: start.title,
      priceRub: 0,
      price: '0 ₽',
      priceNote: 'навсегда',
      items: [
        UNLIMITED,
        `${credits(start.limits.ai_tokens_per_period)} ИИ однократно`,
        ...featureLines(start.features),
      ],
      cta: 'Начать бесплатно',
      href: REGISTER,
      featured: false,
    });
  }
  cards.push({
    key: 'pack',
    name: data.pack.title,
    priceRub: rub(data.pack_price_kopecks),
    price: formatPrice(data.pack_price_kopecks),
    priceNote: `разово на ${data.pack_days} дней`,
    items: [
      UNLIMITED,
      `${credits(data.pack.limits.ai_tokens_per_period)} ИИ на весь срок`,
      ...featureLines(data.pack.features),
    ],
    cta: `Выбрать за ${formatPrice(data.pack_price_kopecks)}`,
    href: `${REGISTER}&plan=single`,
    featured: true,
  });
  if (researcher) {
    const perSeat = data.seat_pricing_enabled;
    cards.push({
      key: 'researcher',
      name: researcher.title,
      priceRub: rub(researcher.price_month_kopecks),
      price: `${perSeat ? 'от ' : ''}${formatPrice(researcher.price_month_kopecks)}`,
      priceNote: perSeat ? 'за место на 30 дней' : yearNote(researcher),
      items: [
        UNLIMITED,
        `${credits(researcher.limits.ai_tokens_per_period)} ИИ каждые 30 дней${perSeat ? ' на место' : ''}`,
        ...featureLines(researcher.features),
      ],
      cta: 'Оформить подписку',
      href: `${REGISTER}&plan=pro`,
      featured: false,
    });
  }
  return cards;
}

/** Актуальный прайс из сервиса; null, если не ответил — тогда остаётся снимок сборки */
export async function fetchPlans(signal?: AbortSignal): Promise<PlansResponse | null> {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/billing/plans`, { signal });
    if (!response.ok) return null;
    const data = (await response.json()) as PlansResponse;
    if (!Array.isArray(data.plans) || !data.pack) return null;
    // Сервис до версии с составом предложений: состав берётся из снимка, цены — из ответа
    data.team_offers = data.team_offers?.map((offer) => ({
      ...offer,
      features: offer.features ?? PLANS_SNAPSHOT.team_offers?.find((known) => known.kind === offer.kind)?.features,
    }));
    return data;
  } catch {
    return null;
  }
}
