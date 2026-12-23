import React, { useEffect, useState } from 'react';
import { AiGlow, Breadcrumbs, Button, Tabs, Tag } from '../ds';
import { ChartNoAxesCombined, Check, ClipboardList, Download, Layers, Sparkles, Users } from 'lucide-react';
import '../ds/svod/team-plan-cards.css';
import { PLANS_SNAPSHOT, fetchPlans, planCards, type PlanCard } from '../lib/plans';

const icons = {
  tokens: Sparkles, seats: Users, surveys: ClipboardList, methods: Layers,
  comparison: ChartNoAxesCombined, csv: Download,
};

const introductions: Record<string, string> = {
  free: 'Создавайте опросы и собирайте обратную связь бесплатно.',
  plus: 'Работайте вместе и сравнивайте ответы разных групп.',
  pro: 'Проводите больше опросов и анализируйте ответы с ИИ.',
};

// Цены и состав тарифов приходят из каталога сервиса (см. src/lib/plans.ts), руками здесь не пишутся
function usePlans() {
  const [plans, setPlans] = useState(PLANS_SNAPSHOT);

  useEffect(() => {
    const controller = new AbortController();
    void fetchPlans(controller.signal).then(fresh => {
      if (!fresh || controller.signal.aborted || JSON.stringify(fresh) === JSON.stringify(PLANS_SNAPSHOT)) return;
      React.startTransition(() => setPlans(fresh));
    });
    return () => controller.abort();
  }, []);
  return plans;
}

function PlanAction({ card, compare = false }: { card: PlanCard; compare?: boolean }) {
  const action = card.key === 'plus' ? 'choose_plus' : ['pro', 'researcher'].includes(card.key)
    ? 'choose_pro' : card.key === 'pack' ? 'choose_package' : 'register';
  return <Button block type={card.featured ? 'primary' : 'secondary'} size={compare ? 'small' : 'middle'}
    data-position={compare ? 'comparison' : 'pricing'} data-action={action} href={card.href}>{card.cta}</Button>;
}

export const Pricing: React.FC = () => {
  const plans = usePlans();
  const [term, setTerm] = useState<'month' | 'year'>('month');
  const subscriptions = plans.team_offers?.filter(p => p.available && p.days);
  const hasYear = plans.team_billing_enabled && subscriptions?.length && subscriptions.every(p => p.price_year_kopecks);
  const cards = planCards(plans, Boolean(hasYear && term === 'year'));
  const pack = plans.team_billing_enabled ? cards.find(p => p.key === 'pack') : undefined;
  const tiers = cards.filter(p => p !== pack);

  return (
    <section id="pricing" className="section" aria-label="Тарифы">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Тарифы</h2>
          {hasYear ? (
            <Tabs<'month' | 'year'>
              variant="compact"
              size="small"
              aria-label="Период оплаты"
              onPointerDownCapture={event => { event.currentTarget.dataset.pointerFocus = ''; }}
              onKeyDownCapture={event => { delete event.currentTarget.dataset.pointerFocus; }}
              onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) delete event.currentTarget.dataset.pointerFocus;
              }}
              value={term}
              onValueChange={setTerm}
              options={[
                { value: 'month', label: 'Месяц' },
                { value: 'year', label: 'Год' },
              ]}
            />
          ) : null}
        </div>
        <div className="pricing-plans">
          <div className="pricing-plans__grid">
            {tiers.map(p => {
              const intro = introductions[p.key];
              return (
                <article key={p.key} className={p.featured ? 'pricing-plan pricing-plan--popular' : 'pricing-plan'}>
                  {p.featured && <>
                    <AiGlow/>
                    <Tag size="md" tone="brand" className="pricing-plan__badge">Самый популярный</Tag>
                  </>}
                  <h3>{p.name}</h3>
                  <div className="pricing-plan__intro">
                    {intro && <p>{intro}</p>}
                  </div>
                  <PlanAction card={p}/>
                  <div className="pricing-plan__price">
                    <strong>{p.monthlyEquivalent ?? p.price}</strong> {p.monthlyEquivalent || p.key === 'free' || p.billingDays === 30 ? '/ месяц' : p.priceNote}
                    {p.monthlyEquivalent && <small>К оплате за год — {p.price}</small>}
                  </div>
                  <ul className="pricing-plan__features">
                    {p.features?.map(({ kind, label }) => {
                      const Icon = icons[kind];
                      return <li key={kind}><Icon/>{label}</li>;
                    }) ?? p.items.map(label => <li key={label}><Check/>{label}</li>)}
                  </ul>
                </article>
              );
            })}
          </div>
          {pack && <article className="pricing-plan-pack">
            <div><h2>{pack.name}</h2><p>{pack.features?.filter(row => row.kind !== 'surveys').map(row => row.label).join(' · ')}</p></div>
            <strong>{pack.price}</strong>
            <PlanAction card={pack}/>
          </article>}
        </div>
        <div className="compare-link"><Button type="outline" href="/pricing/">Сравнить тарифы</Button></div>
      </div>
    </section>
  );
};

const rows = [
  ['tokens', 'Лимит ИИ'], ['seats', 'Участники'], ['surveys', 'Опросы и ответы'],
  ['methods', 'Методики'], ['comparison', 'Аналитика'], ['csv', 'Экспорт'],
] as const;

export function PricingPage() {
  const plans = usePlans();
  const cards = planCards(plans);
  const tiers = [...cards.filter(card => card.key !== 'pack'), ...cards.filter(card => card.key === 'pack')];
  const team = tiers.some(card => card.key === 'free');
  return (
    <article className="container study-library">
      <Breadcrumbs current="Сравнение тарифов"/>
      <div className="library-intro">
        <h1 className="section-title">Сравнение тарифов СВОДа</h1>
        <p>Сравните стоимость, лимиты ИИ и возможности работы с ответами. Начать можно бесплатно.</p>
      </div>
      <p className="compare-hint">Прокрутите таблицу вправо, чтобы увидеть все варианты →</p>
      <div className="compare-scroll" tabIndex={0} role="region" aria-label="Таблица тарифов">
        <table>
          <thead><tr><th scope="col">Условия</th>{tiers.map(card =>
            <th key={card.key} scope="col" data-featured={card.featured}>{card.name}</th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Цена за месяц или разово</th>{tiers.map(card => <td key={card.key}>
              <strong>{card.price}</strong> {card.priceNote}
            </td>)}</tr>
            {tiers.some(card => card.annualPrice) && <tr><th scope="row">Оплата за год</th>
              {tiers.map(card => <td key={card.key}>{card.annualPrice
                ? <><strong>{card.annualPrice}</strong>{!!card.annualDiscount && <> Скидка {card.annualDiscount}%</>}</>
                : 'Не требуется'}</td>)}
            </tr>}
            {team ? rows.map(([kind, label]) => <tr key={kind}><th scope="row">{label}</th>
              {tiers.map(card => <td key={card.key}>
                {card.features?.find(row => row.kind === kind)?.label ??
                  (kind === 'seats' ? 'Без новых мест' : kind === 'comparison' ? 'Базовая статистика' : 'Нет')}
              </td>)}
            </tr>) : <tr><th scope="row">Возможности</th>
              {tiers.map(card => <td key={card.key}>{card.items.join(' · ')}</td>)}
            </tr>}
          </tbody>
          <tfoot><tr><th scope="row">Выбор тарифа</th>{tiers.map(card =>
            <td key={card.key}><PlanAction card={card} compare/></td>)}</tr></tfoot>
        </table>
      </div>
      {team && <section className="guide-body library-advice">
        <div>
          <h2>Как работает подписка</h2>
          <p>При годовой оплате вы платите сразу за весь год. Лимит ИИ обновляется каждый месяц, остаток на следующий месяц не переносится.</p>
          <p>Места занимают владелец, администраторы и редакторы. Читатели в этот лимит не входят.</p>
        </div>
        {tiers.some(card => card.key === 'pack') && <div>
          <h2>Когда подойдёт разовый пакет</h2>
          <p>Если вам нужны дополнительные Токены+ для одного исследования, пакет можно купить отдельно или добавить к подписке. Срок расходования токенов не ограничен.</p>
          <p>После покупки все методики и выгрузка в CSV останутся у команды, даже когда токены закончатся. Число мест сохранится.</p>
        </div>}
      </section>}
    </article>
  );
}
