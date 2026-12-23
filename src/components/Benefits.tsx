import { Button, TileButton } from '../ds';
import { studiesPath } from '../data/studies';
import type { ToggleEvent } from 'react';
import {
  ArrowUpRight, ChartColumn, Download, FilePenLine, GitBranch, Layers, ListChecks,
  Plug, QrCode, Quote, Sparkles,
} from 'lucide-react';

const features = [
  {
    icon: ListChecks, title: 'Проверить качество ответов',
    text: 'Найдите анкеты с замечаниями и сравните результаты с ними и без них. Так вы увидите, насколько эти ответы влияют на общую оценку.',
  },
  {
    icon: ChartColumn, title: 'Сравнить группы участников',
    text: 'Сравните, как оценили доставку новые и постоянные покупатели. Если оценки отличаются, посмотрите, на что жалуется каждая группа.',
    link: { href: '#audiences', label: 'Посмотреть примеры для команд' },
  },
  {
    icon: Sparkles, title: 'Получить сводку от ИИ',
    text: 'ИИ выделит повторяющиеся темы в отзывах. Например, вы увидите, что клиенты довольны скоростью доставки, но им неудобно выбирать время приезда курьера.',
    link: { href: '#analysis', label: 'Посмотреть пример сводки' },
  },
  {
    icon: Quote, title: 'Сверить выводы с ответами',
    text: 'Проверьте цитаты в исходных ответах. Если участники пишут о неудобной оплате, уточните, что именно им мешало — выбор способа оплаты или подтверждение платежа.',
    link: { href: '/articles/analiz-otkrytyh-otvetov/', label: 'Как проверить выводы ИИ' },
  },
  {
    icon: Download, title: 'Выгрузить ответы в CSV',
    text: 'Скачайте ответы и откройте файл в Excel или Google Таблицах. Там можно рассчитать свои показатели и сопоставить результаты с данными о продажах.',
  },
  {
    icon: Layers, title: 'Подобрать шаблон опроса',
    text: 'Опишите, что хотите узнать. ИИ предложит до трёх шаблонов и объяснит, чем каждый подходит для вашей задачи. Подбор не расходует токены команды.',
    link: { href: studiesPath, label: 'Посмотреть виды исследований' },
  },
  {
    icon: FilePenLine, title: 'Составить анкету с ИИ',
    text: 'Напишите, кого и о чём хотите спросить. Например, попросите выяснить, почему покупатели уходят на этапе оплаты. ИИ подберёт методику и составит вопросы, которые можно отредактировать.',
    link: { href: '#ai', label: 'Описать задачу' },
  },
  {
    icon: GitBranch, title: 'Настроить логику опроса',
    text: 'Показывайте уточняющие вопросы только тем, кому они подходят. Покупателя, который вернул товар, можно спросить о причине возврата. Остальные сразу перейдут к следующей теме.',
  },
  {
    icon: QrCode, title: 'Отправить ссылку или QR-код',
    text: 'Отправьте ссылку на опрос в письме после покупки или разместите QR-код на чеке. Участники откроют анкету в браузере без регистрации.',
  },
  {
    icon: Plug, title: 'Подключить агента через MCP',
    text: 'Работайте с опросами в ChatGPT, Claude, Cursor или Codex. Вы сами выбираете, какие команды доступны агенту и может ли он создавать черновики и сохранять отчёты.',
    link: { href: '#mcp', label: 'Как подключить агента' },
  },
];

// Some browsers support native popovers before CSS anchor positioning.
function positionFallback({ currentTarget: panel, newState }: ToggleEvent<HTMLDivElement>) {
  if (newState !== 'open' || CSS.supports('position-area: bottom')) return;
  const tile = panel.previousElementSibling!.getBoundingClientRect();
  const left = tile.left + (tile.width - panel.offsetWidth) / 2;
  const above = tile.top - panel.offsetHeight - 8;
  const top = tile.bottom + panel.offsetHeight + 16 > window.innerHeight && above >= 8
    ? above : tile.bottom + 8;
  panel.style.left = Math.max(12, Math.min(left, window.innerWidth - panel.offsetWidth - 12)) + 'px';
  panel.style.top = window.scrollY + top + 'px';
}

export function Benefits() {
  return (
    <section className="benefits" id="features" aria-labelledby="features-title">
      <div className="container">
        <h2 id="features-title">Создавайте опросы и изучайте ответы в&nbsp;одном сервисе</h2>
        <ul className="benefit-list">
          {features.map(({ icon: Icon, title, text, link }, index) => {
            const id = 'feature-' + index;
            return (
              <li key={title}>
                <TileButton className="feature-trigger" popoverTarget={id} aria-controls={id}>
                  <Icon size={21} strokeWidth={1.65} aria-hidden="true"/>
                  <span>{title}</span>
                </TileButton>
                <div className="feature-detail" id={id} popover="auto" role="region" aria-labelledby={id + '-title'}
                  onToggle={positionFallback}>
                  <h3 id={id + '-title'}>{title}</h3>
                  <p>{text}</p>
                  {link && <Button type="link" size="small" className="text-link" href={link.href} icon={<ArrowUpRight/>} iconPlacement="end"
                    onClick={() => document.getElementById(id)?.hidePopover()}>
                    {link.label}
                  </Button>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
