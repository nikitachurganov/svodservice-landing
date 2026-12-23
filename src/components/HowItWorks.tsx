import { AiButton, Button, IconButton } from '../ds';
import { useState, type CSSProperties } from 'react';
import { Sparkles } from 'lucide-react';

import { examples, type Generate, type ExampleKey } from '../data/examples';

// Matching path commands let the browser interpolate each expression.
const faces = [
  {
    label: 'Очень плохо', color: '#ff9988', mouth: 'M14 30Q22 18 30 30',
    activeEyes: 'M12 14Q23 18 12 20 M32 14Q21 18 32 20', activeMouth: 'M12 33Q22 15 32 33',
  },
  {
    label: 'Плохо', color: '#ffba73', mouth: 'M15 29Q22 23 29 29',
    activeEyes: 'M11 18Q15 19 18 15 M26 15Q29 19 33 18', activeMouth: 'M14 31Q22 20 30 31',
  },
  {
    label: 'Нормально', color: '#ffdc6b', mouth: 'M16 28Q22 28 28 28',
    activeEyes: 'M18 14Q18 16 18 18 M32 16Q32 17 32 18', activeMouth: 'M17 29Q23 29 30 26',
  },
  {
    label: 'Хорошо', color: '#b9db76', mouth: 'M14 26Q22 36 30 26',
    activeEyes: 'M15 14Q15 16 15 18 M25 18Q29 12 33 18', activeMouth: 'M12 24Q22 40 32 24',
  },
  {
    label: 'Отлично', color: '#6ed4a4', mouth: 'M13 25Q22 39 31 25Z',
    activeEyes: 'M11 18Q15 10 19 18 M25 18Q29 10 33 18', activeMouth: 'M11 23Q22 45 33 23Z',
  },
];

export function useResearchExample() {
  const [key, select] = useState<ExampleKey>('delivery');
  const [ratings, setRatings] = useState<Partial<Record<ExampleKey, number>>>({});
  const current = examples.find(item => item.key === key)!;
  const rating = ratings[key];
  const scores = current.scores.map((n, i) => n + Number(i === rating));
  const total = scores.reduce((sum, n) => sum + n, 0);
  const happy = scores[3] + scores[4];
  return {
    current, select, rating, scores, total, happy,
    percent: Math.round(happy * 100 / total),
    rate: (index: number) => setRatings(previous => ({ ...previous, [key]: index })),
  };
}

type Example = ReturnType<typeof useResearchExample>;
type ExampleProps = { example: Example; onGenerate: Generate };

const plural = new Intl.PluralRules('ru');

function responseCount(count: number) {
  const form = plural.select(count);
  return `${count} ${form === 'one' ? 'ответ' : form === 'few' ? 'ответа' : 'ответов'}`;
}

export function HowItWorks({ example, onGenerate }: ExampleProps) {
  const { current, rating, scores, total, percent, rate } = example;
  const highestScore = Math.max(...scores);
  return (
    <section className="container how" id="demo" aria-labelledby="how-title">
      <h2 className="sr-only" id="how-title">Как создать опрос и собрать ответы</h2>
      <ol className="steps">
        <li>
          <h3>Составьте анкету</h3>
          <p>Укажите, кого и о чём хотите спросить. ИИ предложит вопросы и варианты ответов.</p>
          <div className="step-demo sample-prompt">
            <small>Пример задачи</small>
            <span>«{current.prompt}»</span>
            <AiButton size="small" onClick={() => onGenerate(current.prompt, 'demo')}>
              Составить анкету
            </AiButton>
          </div>
        </li>
        <li>
          <h3>Соберите ответы</h3>
          <p>Поделитесь ссылкой или QR-кодом. Участники ответят без регистрации.</p>
          <div className="step-demo sample-question">
            <small>{rating === undefined ? 'Пример опроса' : 'Ваша оценка — ' + (rating + 1) + ' из 5'}</small>
            <strong>{current.question}</strong>
            <div className="faces" role="group" aria-label="Выберите оценку, чтобы обновить диаграмму">
              {faces.map(({ label, color, mouth, activeEyes, activeMouth }, i) => (
                <IconButton variant="ghost" size="sm" key={label} className="hover:bg-transparent active:bg-transparent"
                  aria-label={label} aria-pressed={i === rating} onClick={() => rate(i)}>
                  <svg className="size-full" viewBox="0 0 44 44" aria-hidden="true">
                    <circle cx="22" cy="22" r="22" fill={color}/>
                    <g className="face-expression" fill="none" stroke="#382922" strokeLinecap="round"
                      style={{
                        '--active-eyes': `path("${activeEyes}")`,
                        '--active-mouth': `path("${activeMouth}")`,
                      } as CSSProperties}>
                      <path className="face-eyes" d="M15 15.8Q15 17 15 18.2 M29 15.8Q29 17 29 18.2"
                        strokeWidth="4" style={{ animationDelay: `${i * 1.15}s` }}/>
                      <path className="face-mouth" d={mouth} strokeWidth="2.6" fill={i === 4 ? '#382922' : 'none'}/>
                    </g>
                  </svg>
                </IconButton>
              ))}
            </div>
          </div>
        </li>
        <li>
          <h3>Изучите результаты</h3>
          <p>Посмотрите графики и сводку ИИ. Проверьте выводы по ответам.</p>
          <div className="step-demo sample-result">
            <small><Sparkles size={16}/>ИИ-резюме<span>{responseCount(total)}</span></small>
            <div className="result-detail" aria-live="polite" aria-atomic="true">
              <div>
                <strong>{percent}%</strong>
                {current.key === 'delivery' ? 'довольны доставкой' : 'поставили 4 или 5'}
              </div>
              <div className="sample-bars" aria-hidden="true">{scores.map((score,i) =>
                <i key={i} className={rating === i ? 'picked' : ''} style={{transform: `scaleY(${score / highestScore})`}}/>)}</div>
            </div>
          </div>
        </li>
      </ol>
    </section>
  );
}

export function Analysis({ example, onGenerate }: ExampleProps) {
  const { current, total, happy, percent } = example;
  return (
    <section id="analysis" className="container analysis">
      <div className="analysis-copy">
        <h2 className="section-title">Каждый вывод можно проверить</h2>
        <p>ИИ находит повторяющиеся темы в отзывах и составляет сводку. В СВОДе можно сверить каждый вывод с исходными ответами.</p>
        <Button type="link" onClick={() => onGenerate(current.prompt, 'analysis')}>
          Создать такой опрос
        </Button>
      </div>
      <div className="analysis-art">
        <div className="report">
          <div aria-live="polite" key={current.key} className="report-body">
            <h3>{current.question}</h3>
            <div className="report-score"><strong>{percent}%</strong> {happy} из {total} поставили 4&nbsp;или&nbsp;5</div>
            <p>{current.finding}</p>
            <div className="report-next"><b>Что проверить дальше</b>{current.next}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
