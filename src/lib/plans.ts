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
  price_year_kopecks?: number | null;
  year_discount_percent?: number | null;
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
  features?: TeamFeature[];
  monthlyEquivalent?: string;
  annualPrice?: string;
  annualDiscount?: number | null;
  billingDays?: number | null;
  cta: string;
  href: string;
  featured: boolean;
}

const REGISTER = 'https://surveys.svodservice.ru/auth?mode=register';

const rub = (kopecks: number): number => kopecks / 100;

export const formatPrice = (kopecks: number): string => `${rub(kopecks).toLocaleString('ru-RU')} ₽`;

function formatMonthlyEquivalent(annualKopecks: number): string {
  const hundredRubles = 10_000;
  const monthly = Math.round(annualKopecks / 12 / hundredRubles) * hundredRubles;
  if (!monthly) return formatPrice(Math.round(annualKopecks / 12));
  return monthly * 12 === annualKopecks ? formatPrice(monthly) : `≈ ${formatPrice(monthly)}`;
}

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
  crosstabs: 'Сравнение ответов по группам',
  quality_filter: 'Фильтр некачественных ответов',
};

const featureLines = (features: string[]): string[] => [
  features.includes('all_methodologies') ? 'Все методики опросов' : '5 базовых методик',
  ...Object.keys(FEATURE_LABELS)
    .filter((feature) => features.includes(feature))
    .map((feature) => FEATURE_LABELS[feature]),
];

const number = (value: number): string => value.toLocaleString('ru-RU');
const seats = new Intl.PluralRules('ru');
const seatLabel = (n: number) => {
  const form = seats.select(n);
  return form === 'one' ? 'место' : form === 'few' ? 'места' : 'мест';
};

/** Порядок карточек командной схемы: бесплатно, пакет, подписки */
const TEAM_ORDER = ['pack', 'plus', 'pro'];

const UNLIMITED = 'Безлимит опросов и ответов';

interface TeamFeature {
  kind: 'tokens' | 'seats' | 'surveys' | 'methods' | 'comparison' | 'csv';
  label: string;
}

function teamFeatures(freeTokens: number, offer?: TeamOfferInfo): TeamFeature[] {
  const features = offer?.features ?? [];
  const pack = offer?.kind === 'pack';
  const rows: TeamFeature[] = [
    { kind: 'tokens', label: offer ? `${number(offer.tokens)} Токенов+ ${pack ? 'без срока' : 'в месяц'}` : `${number(freeTokens)} токенов в месяц` },
  ];
  const count = offer?.seats ?? 1;
  if (count > 0) rows.push({ kind: 'seats', label: `${count} ${seatLabel(count)} в команде` });
  rows.push(
    { kind: 'surveys', label: 'Без лимита на опросы и ответы' },
    { kind: 'methods', label: features.includes('all_methodologies') ? 'Все методики' : '5 базовых методик' },
  );
  const compare = features.includes('crosstabs');
  const filter = features.includes('quality_filter');
  if (compare || filter) rows.push({
    kind: 'comparison',
    label: compare && filter ? 'Сравнение групп и фильтр качества' : FEATURE_LABELS[compare ? 'crosstabs' : 'quality_filter'],
  });
  if (features.includes('csv_export')) rows.push({ kind: 'csv', label: 'Выгрузка в CSV' });
  return rows;
}

const yearNote = (plan: PlanInfo): string => {
  const twelve = plan.price_month_kopecks * 12;
  if (!plan.price_year_kopecks || plan.price_year_kopecks >= twelve) return 'за 30 дней';
  const saving = Math.round((1 - plan.price_year_kopecks / twelve) * 100);
  return `за 30 дней или ${formatPrice(plan.price_year_kopecks)} в год (−${saving} %)`;
};

/** Карточки тарифов из ответа сервиса */
export function planCards(data: PlansResponse, annual = false): PlanCard[] {
  // Командная схема (TEAM_BILLING_ENABLED): всё покупает команда — пакет, Plus, Pro
  if (data.team_billing_enabled && data.team_offers?.length) {
    const freeFeatures = teamFeatures(data.team_free_tokens ?? 0);
    const offers = [...data.team_offers].sort((a, b) => TEAM_ORDER.indexOf(a.kind) - TEAM_ORDER.indexOf(b.kind));
    return [
      {
        key: 'free',
        name: 'Starter',
        priceRub: 0,
        price: '0 ₽',
        priceNote: 'навсегда',
        features: freeFeatures,
        items: freeFeatures.map(row => row.label),
        cta: 'Начать бесплатно',
        href: REGISTER,
        featured: false,
      },
      ...offers.filter(offer => offer.available).map((offer) => {
        const year = annual && offer.days && offer.price_year_kopecks;
        const price = year || offer.price_kopecks;
        const features = teamFeatures(0, offer);
        return {
          key: offer.kind,
          name: offer.title,
          priceRub: rub(price),
          price: formatPrice(price),
          billingDays: offer.days,
          monthlyEquivalent: year ? formatMonthlyEquivalent(year) : undefined,
          annualPrice: offer.price_year_kopecks ? formatPrice(offer.price_year_kopecks) : undefined,
          annualDiscount: offer.year_discount_percent,
          priceNote: year ? 'за год' : offer.days ? `за ${offer.days} дней` : 'разово',
          features,
          items: features.map(row => row.label),
          cta: offer.days ? `Выбрать ${offer.title}` : 'Выбрать пакет',
          href: 'https://surveys.svodservice.ru/plans',
          featured: offer.kind === 'plus',
        };
      }),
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
