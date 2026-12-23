export type Research = {
  slug: string;
  title: string;
  date: string;
  finding: string;
  goal: string;
  period: string;
  audience: string;
  recruitment: string;
  sample: number;
  method: string;
  results: { question: string; summary: string; shares: { label: string; percent: number }[] }[];
  limitations: string;
  conclusions: string;
};

export const researchPath = '/research/';
export const reportPath = (report: Research) => researchPath + report.slug + '/';

// Только согласованные публикации. Первый материал откроет каталог для индексации.
export const publishedResearch: Research[] = [];

export const preview: Research | undefined = import.meta.env.DEV ? {
  slug: 'preview',
  title: 'Как участники выбирают время встречи',
  date: '2026-12-20',
  finding: 'В учебном примере участники чаще выбирали вечерние встречи.',
  goal: 'Определить удобное время для следующей встречи клуба.',
  period: '10–12 декабря 2026 года',
  audience: 'Участники книжного клуба',
  recruitment: 'Открытая ссылка в чате клуба',
  sample: 50,
  method: 'Онлайн-опрос с выбором одного варианта. Доли рассчитаны от всех заполненных анкет.',
  results: [{
    question: 'Когда вам удобнее встречаться?',
    summary: 'Вечер выбрали 30 человек, утро и день вместе — 20.',
    shares: [{ label: 'Утром', percent: 16 }, { label: 'Днём', percent: 24 }, { label: 'Вечером', percent: 60 }],
  }],
  limitations: 'Ответили только добровольцы из чата. Их предпочтения могут отличаться от мнения остальных участников.',
  conclusions: 'Для следующей встречи стоит предложить вечерний сеанс и проверить фактическую посещаемость.',
} : undefined;

export const researchItems = preview ? [preview, ...publishedResearch] : publishedResearch;
