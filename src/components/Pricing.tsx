import React, { useEffect, useState } from 'react';
import { Button } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import { PLANS_SNAPSHOT, fetchPlans, planCards } from '../lib/plans';

// Цены и состав тарифов приходят из каталога сервиса (см. src/lib/plans.ts), руками здесь не пишутся
export const Pricing: React.FC = () => {
  const [plans, setPlans] = useState(PLANS_SNAPSHOT);

  useEffect(() => {
    const controller = new AbortController();
    void fetchPlans(controller.signal).then((fresh) => fresh && setPlans(fresh));
    return () => controller.abort();
  }, []);

  const cards = planCards(plans);

  return (
    <section id="pricing" className="section" aria-label="Тарифы">
      <div className="container">
        <ul
          className={`price-table ${cards.length > 3 ? 'price-table--many' : ''}`}
          style={{ '--price-cols': cards.length } as React.CSSProperties}
        >
          {cards.map((p) => (
            <li key={p.key} className={`price-col ${p.featured ? 'price-col--featured' : ''}`}>
              <div className="price-col__head">
                <h3>{p.name}</h3>
                {p.featured && <span className="price-col__badge">Выбор специалистов</span>}
              </div>
              <b className="price-col__price">{p.price}</b>
              <span className="price-col__note">{p.priceNote}</span>

              <ul className="price-col__list">
                {p.items.map((it) => (
                  <li key={it}>
                    <CheckCircleOutlined />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>

              <Button block size="large" type={p.featured ? 'primary' : 'default'} href={p.href}>
                {p.cta}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
