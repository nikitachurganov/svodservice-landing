import { BackButton } from './BackButton';
import { AiButton, Breadcrumbs, Button } from '../ds';
import { ResourceCard } from './ResourceCard';
import { ArticleArt } from './ArticleArt';
import { articlePath, articles, articlesPath, relatedStudies, type Article } from '../data/articles';
import { StudyCards } from './Studies';

function ArticleGrid({ preview = false }: { preview?: boolean }) {
  const items = preview ? articles.slice(0, 3) : articles;
  return (
    <ul className="resource-grid reading-grid">
      {items.map(article =>
        <li key={article.slug}>
          <a className="resource-card reading-link" href={articlePath(article)}>
            <ResourceCard title={article.title} category={article.topic}>
              <ArticleArt slug={article.slug}/>
            </ResourceCard>
            {!preview && <p>{article.description}</p>}
          </a>
        </li>
      )}
    </ul>
  );
}

export function Articles() {
  return (
    <section className="container section" id="articles" aria-labelledby="articles-title">
      <div className="resources-heading">
        <h2 className="section-title" id="articles-title">Статьи об исследованиях</h2>
        <Button type="outline" size="small" href={articlesPath}>Все статьи</Button>
      </div>
      <ArticleGrid preview/>
    </section>
  );
}

export function ArticlesPage() {
  return (
    <section className="container articles-archive">
      <Breadcrumbs current="Статьи"/>
      <div className="library-intro">
        <h1 className="section-title">Статьи</h1>
        <p>Как выбрать метод исследования, составить анкету и проверить выводы ИИ по ответам участников.</p>
      </div>
      <ArticleGrid/>
    </section>
  );
}

export function ArticlePage({ article, sections }: { article: Article; sections: string[][] }) {
  const examples = relatedStudies(article);
  return (
    <article className="article container">
      <Breadcrumbs parents={[{ title: 'Статьи', path: articlesPath }]} current={article.title}/>
      <h1>{article.title}</h1>
      <p className="intro">{article.description}</p>
      <ArticleArt slug={article.slug}/>
      {sections.map(([title, ...paragraphs]) =>
        <section key={title}>
          <h2>{title}</h2>
          {paragraphs.map(text => <p key={text}>{text}</p>)}
        </section>
      )}
      <div className="guide-actions">
        <AiButton href="/#ai">Составить анкету с ИИ</AiButton>
        {article.slug === 'analiz-otkrytyh-otvetov' &&
          <Button type="link" href="/integrations/mcp/">Подключить ИИ к опросу через MCP</Button>}
        {article.slug === 'kak-sozdat-opros' &&
          <Button type="link" href="https://surveys.svodservice.ru/surveys/create?mode=manual" data-position="body">Создать опрос вручную</Button>}
        {article.slug === 'kak-sozdat-opros' &&
          <Button type="link" href="/tools/sample-size-calculator/">Рассчитать размер выборки</Button>}
        {article.slug === 'nps-csat-ces' &&
          <Button type="link" href="/tools/nps-calculator/">Посчитать индекс в калькуляторе NPS</Button>}
      </div>
      {examples.length > 0 && <section>
        <h2>{examples.length === 1 ? 'Пример анкеты' : 'Примеры анкет'}</h2>
        <StudyCards nested items={examples}/>
      </section>}
      <div className="guide-actions article-actions">
        <BackButton fallback={articlesPath} showIcon={false}/>
      </div>
    </article>
  );
}
