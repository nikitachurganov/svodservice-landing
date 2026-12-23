import { CardDialog, closeDialog, dialogTrigger } from './CardDialog';
import { Button, IconButton, TileButton } from '../ds';
import { ResourceCard } from './ResourceCard';
import { ArrowLeft, Plus, X } from 'lucide-react';
import type { ReactNode } from 'react';
import logo from '../assets/logo-dark.svg';
import updates from '../data/updates.json';

export const updatesPath = '/updates/';

type Update = typeof updates[number];

const covers: Record<string, { category: string; style: string; art: ReactNode }> = {
  'Возврат из истории покупок': {
    category: 'Платежи', style: 'payments',
    art: <><img src={logo} alt=""/><span className="update-divider"/>Платежи</>,
  },
  'Подключение СВОДа через чат': {
    category: 'Интеграции', style: 'chat',
    art: <>Codex<span>+</span>Cursor</>,
  },
  'Одно подключение ИИ для всех команд': {
    category: 'Команды', style: 'teams',
    art: <><img src={logo} alt=""/><span className="update-divider"/>MCP</>,
  },
};

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

function UpdateDate({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>;
}

function Changes({ update }: { update: Update }) {
  return <ul className="update-changes">{update.changes.map(change => <li key={change}>{change}</li>)}</ul>;
}

function UpdatePanel({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <CardDialog className="update-panel" id={id}>
      <header>
        <h3 id={id + '-title'}>{title}</h3>
        <IconButton variant="ghost" size="sm" onClick={closeDialog} aria-label="Закрыть"><X/></IconButton>
      </header>
      {children}
    </CardDialog>
  );
}

export function Updates() {
  return (
    <section className="section container updates" id="updates" aria-labelledby="updates-title">
      <div className="resources-heading">
        <h2 className="section-title" id="updates-title">Последние обновления</h2>
        <Button type="outline" size="small" href={updatesPath}>Все обновления</Button>
      </div>
      <ul className="resource-grid update-grid">
        {updates.slice(0, 3).map((update, index) => {
          const id = 'update-' + index;
          const cover = covers[update.title];
          return (
            <li key={update.title}>
              <TileButton className="resource-card" {...dialogTrigger(id)}>
                <ResourceCard title={update.title} category={cover?.category ?? 'Сервис'} date={<UpdateDate date={update.date}/>}>
                  <span className="update-art" data-cover={cover?.style}>
                    {cover?.art ?? <img src={logo} alt=""/>}
                  </span>
                </ResourceCard>
              </TileButton>
              <UpdatePanel id={id} title={update.title}>
                <UpdateDate date={update.date}/>
                <Changes update={update}/>
              </UpdatePanel>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function UpdatesPage() {
  return (
    <section className="container updates-archive">
      <Button type="link" href="/#updates" icon={<ArrowLeft/>}>К последним обновлениям</Button>
      <h1 className="section-title">Все обновления</h1>
      <div className="release-list">
        {updates.map((update, index) =>
          <details key={update.date + update.title} open={index === 0}>
            <summary>
              <UpdateDate date={update.date}/>
              <span>{update.title}</span>
              <Plus size={20} aria-hidden="true"/>
            </summary>
            <Changes update={update}/>
          </details>
        )}
      </div>
    </section>
  );
}
