import { Breadcrumbs, Button } from '../ds';
import { preview, researchItems as items, reportPath, researchPath, type Research } from '../data/research';

const catalog = { title: 'Наши исследования', path: researchPath };
const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' });

function PublicationDate({ report }: { report: Research }) {
  return <time dateTime={report.date}>{dateFormat.format(new Date(report.date))}</time>;
}

export function ResearchCatalog() {
  return (
    <section className="container study-library">
      <Breadcrumbs current={catalog.title}/>
      <div className="library-intro">
        <h1 className="section-title">{catalog.title}</h1>
        <p>{items.length ? 'Публикуем результаты опросов команды СВОДа и объясняем, как мы их получили.' : 'Готовим первое исследование. А пока можно выбрать методику для своего опроса.'}</p>
        {!items.length && <div className="guide-actions"><Button type="outline" href="/studies/">Каталог методик</Button></div>}
      </div>
      <ul className="catalog-grid">
        {items.map(item => <li key={item.slug}>
          <a className="study" href={reportPath(item)}>
            <h2>{item.title}</h2>
            <p>{item.finding}</p>
            <span className="study-foot"><PublicationDate report={item}/>{item === preview ? 'Предпросмотр' : 'Читать →'}</span>
          </a>
        </li>)}
      </ul>
    </section>
  );
}

export function ResearchReport({ report }: { report: Research }) {
  return (
    <article className="article container research-report">
      <Breadcrumbs parents={[catalog]} current={report.title}/>
      <h1>{report.title}</h1>
      {report === preview && <p><strong>Предпросмотр шаблона. Все данные вымышлены.</strong></p>}
      <PublicationDate report={report}/>
      <p className="intro">{report.finding}</p>
      <section>
        <h2>Цель исследования</h2>
        <p>{report.goal}</p>
        <dl className="guide-dimensions">
          <div><dt>Сроки</dt><dd>{report.period}</dd></div>
          <div><dt>Аудитория</dt><dd>{report.audience}</dd></div>
          <div><dt>Набор участников</dt><dd>{report.recruitment}</dd></div>
          <div><dt>Размер выборки</dt><dd>{report.sample.toLocaleString('ru-RU')}</dd></div>
          <div><dt>Методика</dt><dd>{report.method}</dd></div>
        </dl>
      </section>
      <section>
        <h2>Результаты</h2>
        {report.results.map(result => <figure className="guide-example" key={result.question}>
          <figcaption>{result.question}</figcaption>
          {result.shares.map(({ label, percent }) => <div key={label} className="agent-chart">
            <span>{label}</span><meter aria-label={label} min={0} max={100} value={percent}/>{percent.toLocaleString('ru-RU')}%
          </div>)}
          <p>{result.summary}</p>
        </figure>)}
      </section>
      <section><h2>Ограничения</h2><p>{report.limitations}</p></section>
      <section><h2>Выводы команды</h2><p>{report.conclusions}</p></section>
      <Button type="link" href={researchPath}>Все исследования команды</Button>
    </article>
  );
}
