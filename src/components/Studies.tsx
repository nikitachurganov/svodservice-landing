import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Breadcrumbs, Button, NavigationLink, Tag } from '../ds';
import { SusCalculator } from './SusCalculator';
import { BackButton } from './BackButton';
import { recommendedStudies, studiesPath, studyPath, type Study } from '../data/studies';
import type { ChoiceOptions } from '../data/choices';
import { articlePath, relatedArticles } from '../data/articles';
import { groupPath, studiesForGroup, studyGroups, type StudyGroup } from '../data/studyGroups';

const templatesUrl = 'https://surveys.svodservice.ru/surveys/templates';
const catalog = { title: 'Исследования', path: studiesPath };

export function StudyCards({ items, nested = false }: { items: readonly Study[]; nested?: boolean }) {
  const Heading = nested ? 'h3' : 'h2';
  return (
    <ul className="catalog-grid">
      {items.map(study =>
        <li key={study.slug}>
          <a className="study" href={studyPath(study)}>
            <Heading>{study.title}</Heading>
            <p>{study.description}</p>
            <Tag size="md">{study.method}</Tag>
          </a>
        </li>
      )}
    </ul>
  );
}

// Preserve links to the original filters on the home page.
const homeGroups = studyGroups.slice(1);
const anchor = ({ slug }: StudyGroup) => 'studies-' + slug;

export function Studies() {
  const [selected, select] = useState<StudyGroup>(homeGroups[0]);
  useEffect(() => {
    const syncGroup = () => {
      const group = location.hash === '#studies' ? homeGroups[0] :
        homeGroups.find(item => location.hash === '#' + anchor(item));
      if (group) select(group);
    };
    syncGroup();
    window.addEventListener('hashchange', syncGroup);
    return () => window.removeEventListener('hashchange', syncGroup);
  }, []);

  function changeGroup(group: StudyGroup) {
    select(group);
    history.replaceState(history.state, '', '#' + anchor(group));
  }

  return (
    <section id="studies" className="section container">
      {homeGroups.map(group => <span key={group.slug} id={anchor(group)} className="study-anchor" aria-hidden="true"/>)}
      <div className="resources-heading">
        <h2 className="section-title">Примеры опросов и анкет</h2>
        <Button type="outline" size="small" href={studiesPath}>Все исследования</Button>
      </div>
      <div className="switches" role="group" aria-label="Виды исследований">
        {homeGroups.map(group => <Button type={group === selected ? 'secondary' : 'outline'} size="small"
          key={group.slug} aria-pressed={group === selected} onClick={() => changeGroup(group)}>{group.label}</Button>)}
      </div>
      <StudyCards nested items={studiesForGroup(selected).slice(0, 6)}/>
    </section>
  );
}

export function StudiesPage({ group, items }: { group: StudyGroup; items: readonly Study[] }) {
  return (
    <section className="container study-library">
      <Breadcrumbs parents={group.slug ? [catalog] : []} current={group.slug ? group.label : catalog.title}/>
      <div className="library-intro">
        <h1 className="section-title">{group.headline}</h1>
        <p>{group.description}</p>
      </div>
      <nav className="switches" aria-label="Направления исследований">
        {studyGroups.map(item => <Button type={item === group ? 'secondary' : 'outline'} size="small"
          key={item.slug} href={groupPath(item)} aria-current={item === group ? 'page' : undefined}>{item.label}</Button>)}
      </nav>
      <StudyCards items={items}/>
      <section className="guide-body library-advice">
        <div>
          <h2>{group.adviceTitle}</h2>
          <p>{group.advice}</p>
        </div>
        <div>
          <h2>Как запустить опрос</h2>
          <p>Откройте пример и посмотрите вопросы. После входа в СВОД выберите указанный шаблон в галерее. Проверьте анкету перед публикацией и отправьте участникам ссылку или QR-код.</p>
          <Button type="outline" href={templatesUrl}
            data-position="body">
            Перейти к шаблонам
          </Button>
        </div>
      </section>
    </section>
  );
}

type FullStudy = Study & Awaited<ReturnType<Study['load']>>['default'];
type Score = Extract<FullStudy['guide'], { score: unknown }>['score'];

function ScoreExample({ method, score }: { method: string; score: Score }) {
  return (
    <aside className="guide-example">
      <h2>Как рассчитать {method}</h2>
      <p>{score.formula}</p>
      <table>
        <caption>{score.caption}</caption>
        <thead><tr>{score.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>
          {score.rows.map(([label, value, total]) =>
            <tr key={label}><th scope="row">{label}</th><td>{value}</td><td>{total}</td></tr>
          )}
        </tbody>
      </table>
      <p>{score.explanation}</p>
      <strong>{score.calculation}</strong>
      <p>{score.meaning}</p>
      {method === 'NPS' && <p><Button type="link" href="/tools/nps-calculator/">Рассчитать NPS по своим ответам</Button></p>}
    </aside>
  );
}

type Question = readonly [string, string | ChoiceOptions];

function GuideQuestions({ questions, previewCount }: { questions: readonly Question[]; previewCount?: number }) {
  const items = questions.map(([question, answer]) =>
    <li key={question}>
      {question}
      {typeof answer === 'string' ? <span>{answer}</span> : <>
        <span>{answer.multiple ? 'Можно выбрать несколько вариантов' : 'Один вариант ответа'}</span>
        <ul className="guide-options">
          {answer.options.map(option => <li key={option}>{option}</li>)}
        </ul>
      </>}
    </li>
  );
  if (!previewCount) return <ol>{items}</ol>;
  return <>
    <ol>{items.slice(0, previewCount)}</ol>
    <details className="guide-more">
      <summary>Остальные {items.length - previewCount} пар характеристик</summary>
      <ol start={previewCount + 1}>{items.slice(previewCount)}</ol>
    </details>
  </>;
}

export function StudyPage({ study }: { study: FullStudy }) {
  const { guide } = study;
  const articles = relatedArticles(study);
  const group = studyGroups.find(item => item.slug === study.group)!;
  return (
    <article className="container study-guide study-page">
      <Breadcrumbs parents={[catalog, { title: group.label, path: groupPath(group) }]} current={study.seo.headline}/>
      <div className="guide-lead">
        <div>
          <h1 className="section-title">{study.seo.headline}</h1>
          <p>{study.intro}</p>
          <div className="guide-actions">
            <Button type="contrast" href={templatesUrl} data-position="hero">Перейти к шаблонам</Button>
            <Button type="link" href="#questions">
              {study.slug === 'sus' ? 'Рассчитать SUS' : study.slug === 'ueq' ? 'Смотреть пары' : 'Смотреть вопросы'}
            </Button>
          </div>
        </div>
        <div className="guide-preview" data-group={study.group}>
          <div>
            <Tag size="md">{study.method}</Tag>
            <blockquote>{study.question}</blockquote>
            <p>{study.format}</p>
          </div>
        </div>
      </div>
      <section className="guide-body guide-questionnaire" id="questions" aria-labelledby="questions-title">
        <div>
          <h2 id="questions-title">{guide.questionsTitle}</h2>
          {'instructions' in guide && <p>{guide.instructions}</p>}
          {'statements' in guide
            ? <SusCalculator statements={guide.statements}/>
            : <GuideQuestions questions={guide.questions} previewCount={'previewCount' in guide ? guide.previewCount : undefined}/>}
          <div className="guide-notes">
            <p>{guide.note}</p>
            <p>После входа в СВОД выберите в <Button type="link" href={templatesUrl} data-position="body">галерее шаблонов</Button> «{guide.template}».</p>
          </div>
        </div>
        {'score' in guide && <ScoreExample method={study.method} score={guide.score}/>}
        {'example' in guide && <aside className="guide-example">
          <h2>{guide.example.title}</h2>
          <p>{guide.example.intro}</p>
          {'instruction' in guide.example && <p>{guide.example.instruction}</p>}
          <blockquote>
            «{guide.example.quote}»
            {'scale' in guide.example && <span>{guide.example.scale}</span>}
          </blockquote>
          <p>{guide.example.explanation}</p>
        </aside>}
      </section>
      <div className="guide-body">
        <div className="guide-steps">
          <h2>{guide.stepsTitle}</h2>
          <ol>{study.steps.map(step => <li key={step}>{step}</li>)}</ol>
          {study.slug === 'employee' && <Button type="link" href="/anonymous-survey/">
            Как проверить анонимность опроса и что увидит автор
          </Button>}
          <h2>{guide.resultTitle}</h2>
          {'dimensions' in guide && <dl className="guide-dimensions">
            {guide.dimensions.map(([name, description]) =>
              <div key={name}><dt>{name}</dt><dd>{description}</dd></div>
            )}
          </dl>}
          <p>{study.result}</p>
          {articles.map(article =>
            <Button key={article.slug} type="link" href={articlePath(article)}>{article.title}</Button>
          )}
        </div>
        <aside className="guide-case">
          <span>Кейс</span>
          <h2>{study.caseTitle}</h2>
          <p>{study.story}</p>
          <NavigationLink size="middle" href={study.url} target="_blank" rel="noopener noreferrer">{study.source}<ArrowUpRight size={16} aria-hidden="true"/></NavigationLink>
        </aside>
      </div>
      <section className="guide-related" aria-label="Другие исследования">
        <div className="section-head">
          <h2>Другие исследования</h2>
          <Button type="outline" size="small" href={studiesPath}>Все исследования</Button>
        </div>
        <StudyCards nested items={recommendedStudies(study)}/>
      </section>
      <div className="guide-actions article-actions">
        <BackButton fallback={studiesPath}/>
      </div>
    </article>
  );
}
