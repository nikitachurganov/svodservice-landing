import { Button } from '../ds';
import React from 'react';

import { articlesPath } from '../data/articles';
import { studiesPath } from '../data/studies';
import { publishedResearch, researchPath } from '../data/research';
import logo from '../assets/logo-dark.svg';

const GROUPS = [
  { title: 'Сервис', items: [
    { href: '/about/', label: 'О команде' },
    { href: '/#demo', label: 'Как работает' },
    { href: '/#audiences', label: 'Для кого' },
    { href: studiesPath, label: 'Исследования' },
    { href: '/anonymous-survey/', label: 'Анонимный опрос' },
    { href: '/#analysis', label: 'Анализ ответов' },
    { href: '/integrations/mcp/', label: 'Интеграции' },
    { href: '/pricing/', label: 'Тарифы' },
  ] },
  { title: 'Материалы', items: [
    { href: articlesPath, label: 'Статьи' },
    ...(publishedResearch.length ? [{ href: researchPath, label: 'Наши исследования' }] : []),
    { href: '/tools/nps-calculator/', label: 'Калькулятор NPS' },
    { href: '/tools/sample-size-calculator/', label: 'Размер выборки' },
    { href: '/#updates', label: 'Обновления' },
    { href: '/#faq', label: 'Частые вопросы' },
  ] },
];

const LEGAL = [
  ['Публичная оферта', 'offer'],
  ['Условия возврата', 'refund'],
  ['Политика конфиденциальности', 'privacy'],
  ['Пользовательское соглашение', 'terms'],
  ['Контакты и реквизиты', 'contacts'],
];

function Copyright() {
  // При гидратации используем год из HTML, даже если сборка прошлогодняя.
  const [year, setYear] = React.useState(() => {
    const saved = typeof document !== 'undefined' && document.querySelector('#footer [data-year]')?.getAttribute('data-year');
    return Number(saved) || new Date().getFullYear();
  });
  React.useEffect(() => setYear(new Date().getFullYear()), []);
  return <span data-year={year}>© {year} СВОД</span>;
}

export const Footer: React.FC = () => (
  <footer id="footer" className="site-footer">
    <div className="container">
      <div className="site-footer__top">
        <div className="site-footer__brand">
          <a href="/"><img src={logo} width="106" alt="СВОД" /></a>
          <p>Сервис для создания опросов и анализа ответов с ИИ.</p>
        </div>

        {GROUPS.map(({ title, items }) => (
          <nav key={title} className="site-footer__column" aria-label={title}>
            <h2>{title}</h2>
            {items.map(({ label, href }) => (
              <Button type="link" size="small" key={href} href={href}>{label}</Button>
            ))}
          </nav>
        ))}

        <div className="site-footer__column site-footer__support">
          <h2>Поддержка</h2>
          <Button type="link" size="small" href="/#feedback">Обратная связь</Button>
          <Button type="link" size="small" href="mailto:support@svodservice.ru">support@svodservice.ru</Button>
          <Button type="link" size="small" href="https://t.me/svodservice" target="_blank" rel="noopener noreferrer">Telegram</Button>
          <p>Ответим в течение трёх рабочих дней</p>
        </div>
      </div>

      <div className="site-footer__bottom">
        <Copyright />
        <div className="site-footer__legal">
          {LEGAL.map(([label, id]) => (
            <Button type="link" size="small" key={id} href={`https://surveys.svodservice.ru/legal#${id}`} target="_blank" rel="noopener noreferrer">
              {label}
            </Button>
          ))}
        </div>
      </div>

      <p className="site-footer__requisites">
        Исполнитель: самозанятый Чурганов Никита Сергеевич, ИНН 253610208186.
      </p>
    </div>
  </footer>
);
