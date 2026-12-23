/** @jsxImportSource react */
import { FAQ_ITEMS } from './components/FaqSection';
import { planCards, PLANS_SNAPSHOT } from './lib/plans';
import { pages, siteUrl, type Page } from './pages';

const defaultCover = {
  path: '/og-cover.png?v=2', width: 1200, height: 630,
  alt: 'СВОД на оранжевом фоне с дугами',
};

const offer = (name: string, price: string, description: string) => ({
  '@type': 'Offer',
  name,
  price,
  priceCurrency: 'RUB',
  description,
  url: siteUrl + '#pricing',
});

const homeData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': siteUrl + '#organization',
      name: 'СВОД Опросы',
      url: siteUrl,
      logo: siteUrl + 'logo-512.png',
      email: 'support@svodservice.ru',
      sameAs: ['https://t.me/svodservice'],
    },
    {
      '@type': 'WebSite',
      '@id': siteUrl + '#website',
      name: 'СВОД Опросы',
      url: siteUrl,
      inLanguage: 'ru-RU',
      publisher: { '@id': siteUrl + '#organization' },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'СВОД Опросы',
      url: 'https://surveys.svodservice.ru/',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      inLanguage: 'ru-RU',
      description:
        'Сервис для создания онлайн-опросов, сбора ответов и анализа результатов с ИИ.',
      publisher: { '@id': siteUrl + '#organization' },
      // Те же карточки, что в разделе «Тарифы»: снимок каталога сервиса (src/lib/plans.ts)
      offers: planCards(PLANS_SNAPSHOT).map((card) =>
        offer(card.name, String(card.priceRub), `${card.priceNote}: ${card.items.join(', ')}`),
      ),
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.label,
        acceptedAnswer: { '@type': 'Answer', text: item.children },
      })),
    },
  ],
};

function structuredData(page: Page, url: string, image: string) {
  if (page.path === '/') return homeData;

  const trail = [page];
  let current = page;
  while (current.parent) {
    const parent = pages.find(item => item.path === current.parent);
    if (!parent || parent.noindex || trail.includes(parent)) {
      throw new Error(`Некорректный путь к странице ${page.path} через ${current.parent}`);
    }
    trail.unshift(parent);
    current = parent;
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': page.type, url, name: page.title, description: page.description, inLanguage: 'ru-RU',
        ...(page.items && {
          mainEntity: {
            '@type': 'ItemList',
            name: page.headline ?? page.title,
            numberOfItems: page.items.length,
            itemListElement: page.items.map(({ name, path }, index) => ({
              '@type': 'ListItem', position: index + 1, name, url: new URL(path, siteUrl).href,
            })),
          },
        }),
        ...(page.type === 'Article' && {
          headline: page.headline ?? page.title,
          ...(page.datePublished && { datePublished: page.datePublished }),
          mainEntityOfPage: url,
          image,
          author: { '@type': 'Organization', name: 'СВОД', url: siteUrl },
          ...(page.citation && { citation: page.citation }),
        }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((item, index) => ({
          '@type': 'ListItem', position: index + 1,
          name: item.path === '/' ? 'Главная' : item.headline ?? item.title,
          item: new URL(item.path, siteUrl).href,
        })),
      },
    ],
  };
}

// React экранирует текст и атрибуты. В JSON отдельно защищаем закрывающий тег script.
export function PageHead({ page }: { page: Page }) {
  const title = page.path === '/' ? page.title : page.title + ' — СВОД';
  const url = new URL(page.path, siteUrl).href;
  const cover = page.image ?? defaultCover;
  const image = new URL(cover.path, siteUrl).href;

  return <>
    <title>{title}</title>
    <meta name="description" content={page.description}/>
    <meta name="robots" content={page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}/>
    {!page.noindex && <>
      <link rel="canonical" href={url}/>
      <meta property="og:type" content={page.type === 'Article' ? 'article' : 'website'}/>
      <meta property="og:site_name" content="СВОД Опросы"/>
      <meta property="og:locale" content="ru_RU"/>
      <meta property="og:url" content={url}/>
      <meta property="og:title" content={title}/>
      <meta property="og:description" content={page.description}/>
      <meta property="og:image" content={image}/>
      <meta property="og:image:width" content={String(cover.width)}/>
      <meta property="og:image:height" content={String(cover.height)}/>
      <meta property="og:image:alt" content={cover.alt}/>
      <meta name="twitter:card" content="summary_large_image"/>
      <meta name="twitter:title" content={title}/>
      <meta name="twitter:description" content={page.description}/>
      <meta name="twitter:image" content={image}/>
      <meta name="twitter:image:alt" content={cover.alt}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData(page, url, image)).replace(/</g, '\\u003c'),
      }}/>
    </>}
  </>;
}
