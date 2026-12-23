import { studies, type Study } from './studies';

export type Article = {
  slug: string;
  studySlugs?: Study['slug'][];
  topic: string;
  title: string;
  description: string;
  load: () => Promise<{ default: string[][] }>;
};

export const articles: Article[] = [
  {
    slug: 'kak-sozdat-opros',
    studySlugs: ['event', 'course'],
    topic: 'Пошаговая инструкция',
    title: 'Как создать опрос онлайн и получить первый ответ',
    description: 'На примере мастер-класса покажем, как составить анкету из двух вопросов в СВОДе, отправить ссылку или показать QR-код и посмотреть ответы.',
    load: () => import('./articles/kak-sozdat-opros'),
  },
  {
    slug: 'nps-csat-ces',
    studySlugs: ['nps', 'csat', 'ces'],
    topic: 'Клиентский опыт',
    title: 'NPS, CSAT или CES? Как выбрать вопрос для опроса клиентов',
    description: 'На примере службы доставки разбираем, когда спрашивать о рекомендации, удовлетворённости и усилиях клиента.',
    load: () => import('./articles/nps-csat-ces'),
  },
  {
    slug: 'opros-posle-zakaza',
    studySlugs: ['purchase', 'usability', 'cta', 'price', 'sus', 'ueq'],
    topic: 'Пример анкеты',
    title: 'Как проверить удобство оформления заказа',
    description: 'Короткий сценарий опроса после покупки с отдельными вопросами для тех, кто остановился на полпути.',
    load: () => import('./articles/opros-posle-zakaza'),
  },
  {
    slug: 'analiz-otkrytyh-otvetov',
    studySlugs: ['needs', 'insights', 'brand', 'employee', 'course', 'event'],
    topic: 'Анализ с ИИ',
    title: 'Как разобрать открытые ответы и проверить выводы ИИ',
    description: 'Пошаговый разбор комментариев с примерами запросов к ИИ, проверкой цитат и сравнением групп.',
    load: () => import('./articles/analiz-otkrytyh-otvetov'),
  },
];

export const articlesPath = '/articles/';
export const articlePath = (article: Article) => `${articlesPath}${article.slug}/`;
export const relatedStudies = (article: Article) => (article.studySlugs ?? []).map(slug => studies.find(study => study.slug === slug)!);
export const relatedArticles = (study: Study) => articles.filter(article => article.studySlugs?.includes(study.slug));
