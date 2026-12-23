import type { ReactElement } from 'react';
import { ArticlePage, ArticlesPage } from './components/Articles';
import { StudyPage, StudiesPage } from './components/Studies';
import { updatesPath, UpdatesPage } from './components/Updates';
import { articlePath, articles, articlesPath } from './data/articles';
import { studies, studiesPath, studyPath } from './data/studies';
import { groupPath, studiesForGroup, studyGroups } from './data/studyGroups';
import { Button } from './ds';
import { preview, publishedResearch, reportPath, researchItems, researchPath } from './data/research';

export const siteUrl = 'https://svodservice.ru/';

export type Page = {
  path: string;
  title: string;
  description: string;
  content: ReactElement | (() => Promise<ReactElement>);
  type: 'WebPage' | 'CollectionPage' | 'Article';
  parent?: string;
  headline?: string;
  items?: { name: string; path: string }[];
  citation?: string;
  datePublished?: string;
  image?: { path: string; alt: string; width: number; height: number };
  noindex?: boolean;
};

export const pages: Page[] = [
  {
    path: '/',
    title: 'Конструктор опросов онлайн — создать опрос бесплатно в СВОДе',
    description: 'Создайте опрос онлайн бесплатно в СВОДе. Составьте анкету с ИИ, по шаблону или с нуля. Собирайте ответы по ссылке или QR-коду и анализируйте результаты.',
    type: 'WebPage',
    content: async () => {
      const { LandingPage } = await import('./LandingPage');
      return <LandingPage/>;
    },
  },
  {
    path: '/about/',
    title: 'О команде сервиса онлайн-опросов',
    headline: 'Команда СВОДа',
    description: 'Кто создаёт СВОД, как интервью с пользователями помогают развивать сервис и как связаться с командой по почте или в Telegram.',
    type: 'WebPage',
    parent: '/',
    content: async () => {
      const { About } = await import('./components/About');
      return <About/>;
    },
  },
  {
    path: '/tools/sample-size-calculator/',
    title: 'Калькулятор размера выборки для опроса онлайн',
    headline: 'Калькулятор размера выборки',
    description: 'Рассчитайте число заполненных анкет по доверительному уровню, погрешности и размеру аудитории. Бесплатно, без регистрации, с формулой и примером.',
    type: 'WebPage',
    parent: '/',
    content: async () => {
      const { SampleSizeCalculator } = await import('./components/SampleSizeCalculator');
      return <SampleSizeCalculator/>;
    },
  },
  {
    path: '/pricing/',
    title: 'Тарифы и цены на онлайн-опросы для команд',
    headline: 'Сравнение тарифов СВОДа',
    description: 'Сравните Starter, Plus, Pro и разовый пакет по цене, сроку, лимитам ИИ, местам в команде, методикам, аналитике и экспорту ответов.',
    type: 'WebPage',
    parent: '/',
    content: async () => {
      const { PricingPage } = await import('./components/Pricing');
      return <PricingPage/>;
    },
  },
  {
    path: '/integrations/mcp/',
    title: 'Подключение ChatGPT, Claude, Cursor и Codex через MCP',
    headline: 'Как подключить СВОД к ИИ через MCP',
    description: 'Как подключить ИИ к опросам СВОДа, выбрать команду, проверить права и отключить доступ. Примеры запросов для анализа ответов и сохранения отчёта.',
    type: 'WebPage',
    parent: '/',
    content: async () => {
      const { McpGuide } = await import('./components/Mcp');
      return <McpGuide/>;
    },
  },
  {
    path: researchPath,
    title: 'Наши исследования',
    description: 'Исследования команды СВОДа с описанием выборки и методики, графиками результатов, ограничениями и выводами.',
    type: 'CollectionPage',
    parent: '/',
    noindex: !publishedResearch.length,
    items: publishedResearch.map(report => ({ name: report.title, path: reportPath(report) })),
    content: async () => {
      const { ResearchCatalog } = await import('./components/Research');
      return <ResearchCatalog/>;
    },
  },
  ...researchItems.map((report): Page => ({
    path: reportPath(report),
    title: report.title,
    description: report.finding,
    datePublished: report.date,
    type: 'Article',
    parent: researchPath,
    noindex: report === preview,
    content: async () => {
      const { ResearchReport } = await import('./components/Research');
      return <ResearchReport report={report}/>;
    },
  })),
  {
    path: '/anonymous-survey/',
    title: 'Создать анонимный опрос онлайн бесплатно по ссылке',
    headline: 'Создать анонимный опрос онлайн',
    description: 'Создайте анонимную анкету для сотрудников или клиентов. Как проверить настройки, отправить ссылку или QR-код и объяснить участникам, что увидит автор.',
    type: 'WebPage',
    parent: '/',
    content: async () => {
      const { AnonymousSurvey } = await import('./components/AnonymousSurvey');
      return <AnonymousSurvey/>;
    },
  },
  {
    path: '/tools/nps-calculator/',
    title: 'Калькулятор NPS онлайн. Расчёт индекса лояльности',
    headline: 'Калькулятор NPS онлайн',
    description: 'Рассчитайте NPS без регистрации по числу промоутеров, нейтральных клиентов и критиков. Посмотрите доли групп, формулу и пример расчёта на 80 ответах.',
    type: 'WebPage',
    parent: '/',
    content: async () => {
      const { NpsCalculator } = await import('./components/NpsCalculator');
      return <NpsCalculator/>;
    },
  },
  ...studyGroups.map((group): Page => {
    const items = studiesForGroup(group);
    return {
      path: groupPath(group),
      title: group.title,
      headline: group.headline,
      description: group.description,
      type: 'CollectionPage',
      parent: group.slug ? studiesPath : '/',
      items: items.map(study => ({ name: study.title, path: studyPath(study) })),
      content: <StudiesPage group={group} items={items}/>,
    };
  }),
  ...studies.map((study): Page => ({
    path: studyPath(study),
    title: study.seo.title,
    headline: study.seo.headline,
    description: study.seo.description,
    citation: study.url,
    type: 'Article',
    parent: groupPath(studyGroups.find(group => group.slug === study.group)!),
    content: async () => {
      const { default: details } = await study.load();
      return <StudyPage study={{ ...study, ...details }}/>;
    },
  })),
  {
    path: articlesPath,
    title: 'Статьи об исследованиях',
    description: 'Как выбрать методику, составить анкету и проанализировать ответы с ИИ. Примеры вопросов и разборы опросов.',
    type: 'CollectionPage',
    parent: '/',
    content: <ArticlesPage/>,
  },
  ...articles.map((article): Page => ({
    path: articlePath(article),
    title: article.title,
    description: article.description,
    type: 'Article',
    parent: articlesPath,
    content: async () => {
      const { default: sections } = await article.load();
      return <ArticlePage article={article} sections={sections}/>;
    },
  })),
  {
    path: updatesPath,
    title: 'Все обновления',
    description: 'История обновлений СВОДа по датам. Новые возможности для создания опросов, сбора ответов и анализа с ИИ.',
    type: 'CollectionPage',
    parent: '/',
    content: <UpdatesPage/>,
  },
];

export const notFound: Page = {
  path: '/404.html',
  title: 'Страница не найдена',
  description: 'Проверьте адрес или вернитесь на главную страницу СВОДа.',
  noindex: true,
  type: 'WebPage',
  content: (
    <section className="container study-library">
      <div className="library-intro">
        <h1 className="section-title">Страница не найдена</h1>
        <p>Проверьте адрес или начните с главной страницы.</p>
      </div>
      <Button type="contrast" href="/">На главную</Button>
    </section>
  ),
};

export function resolvePage(pathname: string): Page {
  const path = pathname.replace(/\/index\.html$/, '/');
  const route = path.endsWith('/') ? path : path + '/';
  return pages.find(page => page.path === route) ?? notFound;
}

// И сборка, и браузер ждут один и тот же экран до рендера. В справочнике код главной не нужен.
export const pageContent = ({ content }: Page) => typeof content === 'function' ? content() : content;
