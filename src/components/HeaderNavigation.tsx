import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button, NavigationLink } from '../ds';
import { articles, articlePath, articlesPath } from '../data/articles';
import { studiesPath, studyPath } from '../data/studies';
import { publishedResearch, researchPath } from '../data/research';
import { groupPath, studiesForGroup, studyGroups } from '../data/studyGroups';

const menus = [
  {
    id: 'studies', label: 'Исследования', allHref: studiesPath,
    aside: 'О сервисе',
    related: [
      { href: '/#demo', label: 'Как работает', description: 'От анкеты до анализа ответов' },
      { href: '/anonymous-survey/', label: 'Анонимный опрос', description: 'Как собрать ответы по ссылке' },
      { href: '/#audiences', label: 'Для кого', description: 'Примеры для разных команд' },
      { href: '/#analysis', label: 'Анализ ответов', description: 'Сводка ИИ и исходные отзывы' },
      { href: '/integrations/mcp/', label: 'Интеграции', description: 'Подключение ИИ через MCP' },
      { href: '/about/', label: 'О команде', description: 'Кто создаёт СВОД' },
    ],
    all: 'Все исследования',
  },
  {
    id: 'articles', label: 'Статьи', allHref: articlesPath,
    links: articles.slice(0, 3).map(article => ({
      href: articlePath(article), label: article.topic, description: article.title,
    })).concat(publishedResearch.length ? [{ href: researchPath, label: 'Наши исследования', description: 'Результаты опросов команды СВОДа' }] : []),
    aside: 'Помощь',
    related: [
      { href: '/tools/nps-calculator/', label: 'Калькулятор NPS', description: 'Расчёт индекса лояльности онлайн' },
      { href: '/tools/sample-size-calculator/', label: 'Размер выборки', description: 'Сколько анкет нужно собрать' },
      { href: '/#faq', label: 'Частые вопросы', description: 'Об опросах, ИИ и тарифах' },
      { href: '/#feedback', label: 'Напишите нам', description: 'Задайте вопрос о сервисе' },
    ],
    all: 'Все статьи',
  },
];

const directLinks = [
  { id: 'pricing', label: 'Тарифы' },
  { id: 'updates', label: 'Обновления' },
];

function StudyLinks() {
  return (
    <div className="nav-topics">
      {studyGroups.slice(1).map(group => (
        <div key={group.slug}>
          <NavigationLink className="nav-topic" href={groupPath(group)}>{group.label}</NavigationLink>
          {studiesForGroup(group).map(item =>
            <NavigationLink key={item.slug} href={studyPath(item)}>{item.title}</NavigationLink>
          )}
        </div>
      ))}
    </div>
  );
}

function MenuLink({ href, label, description }: { href: string; label: string; description: string }) {
  return (
    <NavigationLink className="nav-link" href={href}>
      <strong>{label}</strong>
      <span>{description}</span>
    </NavigationLink>
  );
}

export function HeaderNavigation({ mobile = false, onNavigate }: {
  mobile?: boolean;
  onNavigate?: (event: MouseEvent<HTMLElement>) => void;
}) {
  const nav = useRef<HTMLElement>(null);
  const [open, setOpen] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const openedByHover = useRef(false);

  function show(id: string, hover = false) {
    window.clearTimeout(timer.current);
    openedByHover.current = hover;
    setOpen(id);
  }

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open || mobile) return;
    function outside(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) show('');
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      nav.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
      show('');
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open, mobile]);

  return (
    <nav ref={nav} className={mobile ? 'mobile-nav' : 'app-nav'} aria-label="Основная навигация"
      onClick={event => {
        if ((event.target as Element).closest('a')) {
          show('');
          onNavigate?.(event);
        }
      }}
      onBlur={event => {
        if (!mobile && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) show('');
      }}
      onPointerLeave={event => {
        if (!mobile && event.pointerType === 'mouse') timer.current = window.setTimeout(() => show(''), 150);
      }}
      onPointerEnter={() => window.clearTimeout(timer.current)}
    >
      {menus.map(menu => {
        const expanded = open === menu.id;
        const allLink = <NavigationLink className="nav-all" href={menu.allHref}>{menu.all}</NavigationLink>;
        const panelId = (mobile ? 'mobile-' : '') + 'nav-' + menu.id;
        return (
          <div className="nav-group" key={menu.id}>
            <Button type="ghost" size={mobile ? 'middle' : 'small'} shape={mobile ? 'default' : 'round'}
              icon={<ChevronDown/>} iconPlacement="end" aria-expanded={expanded} aria-controls={panelId}
              onPointerEnter={event => {
                if (mobile || event.pointerType !== 'mouse') return;
                window.clearTimeout(timer.current);
                if (!expanded) timer.current = window.setTimeout(() => show(menu.id, true), 110);
              }}
              onPointerLeave={() => window.clearTimeout(timer.current)}
              onClick={event => {
                const firstClick = event.detail > 0 && openedByHover.current;
                show(expanded && !firstClick ? '' : menu.id);
              }}
              onKeyDown={event => {
                if (event.key !== 'ArrowDown') return;
                event.preventDefault();
                show(menu.id);
                requestAnimationFrame(() => document.getElementById(panelId)?.querySelector('a')?.focus());
              }}
            >{menu.label}</Button>
            <div className="nav-panel" id={panelId} hidden={!expanded}>
              <div className="nav-sheet">
                <div className="nav-main">
                  {menu.links ? menu.links.map(link => <MenuLink key={link.href} {...link}/>) : <StudyLinks/>}
                  {allLink}
                </div>
                <div className="nav-aside">
                  <div className="nav-caption">{menu.aside}</div>
                  {menu.related.map(link => <MenuLink key={link.href} {...link}/>)}
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {directLinks.map(({ id, label }) => (
        <Button key={id} type="ghost" size={mobile ? 'middle' : 'small'} shape={mobile ? 'default' : 'round'}
          href={'/#' + id}
          onPointerEnter={event => { if (!mobile && event.pointerType === 'mouse') show(''); }}
          onFocus={() => show('')}
        >{label}</Button>
      ))}
    </nav>
  );
}
