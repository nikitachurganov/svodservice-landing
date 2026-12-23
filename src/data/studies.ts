export const studies = [
  {
    slug: 'nps', group: 'customers', title: 'Лояльность клиентов', method: 'NPS',
    description: 'Посмотрите пример опроса NPS и узнайте, как рассчитать индекс лояльности клиентов.',
    seo: {
      headline: 'Опрос NPS для клиентов',
      title: 'Опрос NPS для клиентов. Пример анкеты и формула расчёта',
      description: 'Два вопроса для опроса NPS, шкала от 0 до 10 и пример расчёта индекса лояльности. Узнайте, как учесть нейтральные оценки и разобрать отзывы клиентов.',
    },
    source: 'Bain & Company', url: 'https://www.netpromotersystem.com/insights/closing-customer-feedback-loop-at-charles-schwab-nps-video/',
    load: () => import('./studies/nps'),
  },
  {
    slug: 'sus', group: 'ux', title: 'Удобство продукта', method: 'SUS',
    description: 'Попробуйте опросник SUS из десяти утверждений и рассчитайте балл удобства интерфейса.',
    seo: {
      headline: 'Опросник SUS',
      title: 'Опросник SUS на русском — шкала и калькулятор удобства',
      description: 'Оцените удобство сайта или приложения по шкале SUS. Ответьте на 10 утверждений на русском языке, рассчитайте балл от 0 до 100 и разберите пример расчёта.',
    },
    source: 'Исследование правительства Великобритании', url: 'https://assets.publishing.service.gov.uk/media/5a7c743740f0b62aff6c1c72/usability_testing_smarter_heating_controls.pdf#page=6',
    load: () => import('./studies/sus'),
  },
  {
    slug: 'price', group: 'brand', title: 'Восприятие цены', method: 'Цена',
    description: 'Выясните, что влияет на готовность платить за продукт и как часто покупателям удобно вносить оплату.',
    seo: {
      headline: 'Опрос о цене продукта и готовности платить',
      title: 'Опрос о цене продукта — 4 вопроса о готовности платить',
      description: 'Пример анкеты о восприятии цены. Узнайте, как покупатели оценивают стоимость продукта, что считают справедливой ценой и какой способ оплаты выбирают.',
    },
    source: 'Pew Research Center', url: 'https://www.pewresearch.org/internet/wp-content/uploads/sites/9/2021/06/PI_2021.06.03_Mobile-Broadband_FINAL.pdf#page=9',
    load: () => import('./studies/price'),
  },
  {
    slug: 'csat', group: 'customers', title: 'Удовлетворённость', method: 'CSAT',
    description: 'Узнайте, как рассчитать CSAT после доставки заказа или обращения в поддержку.',
    seo: {
      headline: 'Опрос удовлетворённости клиентов (CSAT)',
      title: 'Опрос удовлетворённости клиентов (CSAT) — пример анкеты',
      description: 'Пример анкеты CSAT для оценки качества обслуживания после доставки или обращения в поддержку. Два вопроса, шкала от 1 до 5 и расчёт доли довольных клиентов.',
    },
    source: 'Отчёт DVLA', url: 'https://assets.publishing.service.gov.uk/media/6839b6afe0f10eed80aafb67/dvla-customer-satisfaction-2024-to-2025.pdf#page=6',
    load: () => import('./studies/csat'),
  },
  {
    slug: 'ces', group: 'customers', title: 'Усилия клиента', method: 'CES',
    description: 'Узнайте, легко ли покупателям оформить возврат и что можно упростить.',
    seo: {
      headline: 'Опрос CES для оценки усилий клиента',
      title: 'Опрос CES — пример анкеты и расчёт индекса усилий клиента',
      description: 'Как измерить усилия клиента с помощью опроса CES. Пример анкеты для возврата покупки, шкала от 1 до 7, формула и разбор результатов.',
    },
    source: 'Registers of Scotland', url: 'https://www.ros.gov.uk/__data/assets/pdf_file/0020/272117/CSAT-Paper-for-RoS-Board_May-23.pdf#page=6',
    load: () => import('./studies/ces'),
  },
  {
    slug: 'employee', group: 'team', title: 'Вовлечённость сотрудников', method: 'HR',
    description: 'Шесть вопросов о том, что помогает команде работать, замечают ли вклад сотрудников и как они оценивают нагрузку.',
    seo: {
      headline: 'Опрос вовлечённости сотрудников',
      title: 'Опрос вовлечённости сотрудников. Анкета из 6 вопросов',
      description: 'Готовая анкета для сотрудников с вопросами о целях, признании и нагрузке. Как провести анонимный опрос, оценить удовлетворённость работой и обсудить ответы.',
    },
    source: 'Gallup', url: 'https://www.gallup.com/file/workplace/660197/State-of-the-Global-Workplace-Global-Press-Release-2025.pdf#page=1',
    load: () => import('./studies/employee'),
  },
  {
    slug: 'ueq', group: 'ux', title: 'Впечатление от продукта', method: 'UEQ',
    description: 'Изучите 26 пар характеристик UEQ и узнайте, как читать оценки по шести шкалам.',
    seo: {
      headline: 'Опросник UEQ на русском языке',
      title: 'Опросник UEQ на русском — 6 шкал пользовательского опыта',
      description: 'Все 26 пар характеристик из анкеты UEQ в СВОДе. Узнайте, как оценить пользовательский опыт по шести шкалам и рассчитать балл ясности интерфейса.',
    },
    source: 'Okuboyejo и соавторы, iJET', url: 'https://online-journals.org/index.php/i-jet/article/view/54757',
    load: () => import('./studies/ueq'),
  },
  {
    slug: 'cta', group: 'ux', title: 'Заметность кнопок', method: 'CTA',
    description: 'Проверьте, видят ли посетители главную кнопку и понимают ли, что произойдёт после нажатия.',
    seo: {
      headline: 'Как проверить заметность кнопки на сайте',
      title: 'Тестирование CTA — как проверить заметность кнопки на сайте',
      description: 'Четыре вопроса для проверки расположения и текста кнопки. Пример задания для интернет-магазина и разбор ответов о том, что посетители ждут после нажатия.',
    },
    source: 'Baymard Institute', url: 'https://baymard.com/research-articles/make-guest-checkout-prominent',
    load: () => import('./studies/cta'),
  },
  {
    slug: 'usability', group: 'ux', title: 'Проверка сценария', method: 'UX',
    description: 'Дайте пользователям задание и узнайте, на каком шаге они столкнулись с трудностями.',
    seo: {
      headline: 'Как провести юзабилити-тестирование',
      title: 'Юзабилити-тестирование — задание и анкета из 5 вопросов',
      description: 'Пример юзабилити-тестирования сайта или приложения. Как дать задание без подсказки, что спросить после теста и как посчитать долю успешных попыток.',
    },
    source: 'User Research in Government', url: 'https://userresearch.blog.gov.uk/2016/11/28/breaking-user-journeys-to-research-webchat/',
    load: () => import('./studies/usability'),
  },
  {
    slug: 'insights', group: 'ux', title: 'Полезность функций', method: 'Продукт',
    description: 'Узнайте, какие функции помогают в работе и как люди обходятся без недостающих возможностей.',
    seo: {
      headline: 'Опрос пользователей о функциях продукта',
      title: 'Опрос пользователей продукта — 4 вопроса о функциях',
      description: 'Четыре вопроса о полезности функций приложения. Как узнать, чего не хватает пользователям, и проверить запрос на новую функцию на примере рабочего отчёта.',
    },
    source: 'Stack Overflow Developer Survey', url: 'https://survey.stackoverflow.co/2024/ai',
    load: () => import('./studies/insights'),
  },
  {
    slug: 'brand', group: 'brand', title: 'Узнаваемость бренда', method: 'Бренд',
    description: 'Сравните, сколько покупателей вспоминают марку сами и сколько узнают её по названию.',
    seo: {
      headline: 'Опрос об узнаваемости бренда',
      title: 'Как измерить узнаваемость бренда — анкета и расчёт',
      description: 'Четыре вопроса для исследования бренда. Как измерить спонтанную узнаваемость и узнаваемость с подсказкой, собрать ассоциации и сравнить результаты.',
    },
    source: 'Public Trust in Charities', url: 'https://assets.publishing.service.gov.uk/media/6867bd2e2557debd867cbcbd/Public_Trust_in_Charities_2025.pdf#page=28',
    load: () => import('./studies/brand'),
  },
  {
    slug: 'needs', group: 'customers', title: 'Потребности клиентов', method: 'Спрос',
    description: 'Выясните, какую задачу решает клиент, что ему мешает и какого результата он ждёт.',
    seo: {
      headline: 'Вопросы для выявления потребностей клиента',
      title: 'Как выявить потребности клиента — анкета из 5 вопросов',
      description: 'Пример опроса о потребностях клиентов. Пять вопросов о задаче, её важности и доступных решениях. Как найти общую проблему в ответах и выбрать, что проверить.',
    },
    source: 'Pew Research Center', url: 'https://www.pewresearch.org/internet/2015/11/19/searching-for-work-in-the-digital-era/',
    load: () => import('./studies/needs'),
  },
  {
    slug: 'purchase', group: 'customers', title: 'Опыт после покупки', method: 'Покупка',
    description: 'Узнайте, почему покупатели выбрали магазин и насколько легко им было оформить заказ.',
    seo: {
      headline: 'Анкета обратной связи после покупки',
      title: 'Опрос покупателей — пример анкеты после покупки',
      description: 'Пять вопросов покупателям о выборе магазина, оформлении заказа и покупке. Когда отправить анкету после оплаты или доставки и как разобрать ответы.',
    },
    source: 'Ofcom', url: 'https://www.ofcom.org.uk/siteassets/resources/documents/postal-services/monitoring-reports/2023-2024/pmr-2024-measuring-user-experience-of-parcel-delivery-to-residential-addresses.pdf?v=383937#page=20',
    load: () => import('./studies/purchase'),
  },
  {
    slug: 'course', group: 'team', title: 'Оценка обучения', method: 'Обучение',
    description: 'Соберите отзывы о курсе и через месяц узнайте, какие навыки пригодились в работе.',
    seo: {
      headline: 'Анкета обратной связи после обучения',
      title: 'Анкета обратной связи после обучения — пример из 5 вопросов',
      description: 'Пять вопросов для оценки курса или тренинга с вариантами ответов. Узнайте, что спросить сразу после обучения и как проверить пользу занятий через месяц.',
    },
    source: 'Министерство образования Великобритании', url: 'https://assets.publishing.service.gov.uk/media/683729a7dc6ebc5eca0cbb29/Evaluation_of_skills_bootcamps_-_2022_to_2023_-_completions_and_outcomes_report.pdf#page=42',
    load: () => import('./studies/course'),
  },
  {
    slug: 'event', group: 'team', title: 'Отзыв о мероприятии', method: 'События',
    description: 'Попросите гостей оценить программу и организацию встречи по ссылке или QR-коду.',
    seo: {
      headline: 'Анкета обратной связи после мероприятия',
      title: 'Анкета обратной связи после мероприятия — образец из 6 вопросов',
      description: 'Образец анкеты из шести вопросов для участников мероприятия. Как оценить программу и организацию, собрать отзывы по QR-коду и узнать, кто хочет прийти снова.',
    },
    source: 'Городской совет Болтона', url: 'https://www.bolton.gov.uk/downloads/file/6971/visitor-report-survey-findings-bolton-food-drink-festival-2024#page=15',
    load: () => import('./studies/event'),
  },
] as const;

export type Study = typeof studies[number];
export const studiesPath = '/studies/';
export const studyPath = (study: Study) => studiesPath + study.slug + '/';

// Соседние задачи могут относиться к разным разделам. Порядок карточек в каталоге на них не влияет.
const relatedSlugs: Record<Study['slug'], Study['slug'][]> = {
  nps: ['csat', 'ces', 'purchase'],
  csat: ['ces', 'purchase', 'nps'],
  ces: ['usability', 'csat', 'nps'],
  purchase: ['price', 'brand', 'csat'],
  needs: ['insights', 'purchase', 'price'],
  price: ['purchase', 'needs', 'brand'],
  brand: ['purchase', 'price', 'needs'],
  usability: ['cta', 'sus', 'ces'],
  cta: ['usability', 'purchase', 'ueq'],
  insights: ['needs', 'ueq', 'usability'],
  sus: ['ueq', 'usability', 'cta'],
  ueq: ['sus', 'insights', 'usability'],
  employee: ['course', 'event'],
  course: ['event', 'employee'],
  event: ['course', 'employee'],
};

export const recommendedStudies = (study: Study) =>
  relatedSlugs[study.slug].map(slug => studies.find(item => item.slug === slug)!);
