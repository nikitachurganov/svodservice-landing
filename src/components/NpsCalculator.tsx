import { useState } from 'react';
import { Breadcrumbs, Button } from '../ds';
import { calculateNps, normalizeCount, validCount } from '../lib/nps';

const groups = [
  ['Промоутеры', '9–10'],
  ['Нейтральные', '7–8'],
  ['Критики', '0–6'],
];
const empty = ['', '', ''];
const example = ['48', '20', '12'];
const scoreFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1, signDisplay: 'exceptZero' });
const percentFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export function NpsCalculator() {
  const [values, setValues] = useState(empty);
  const result = calculateNps(values);
  const invalid = values.some(value => value && !validCount(value));
  const hint = invalid ? 'Исправьте количество ответов.'
    : values.includes('') ? 'Заполните все три поля. Если в группе нет ответов, укажите 0.'
    : values.every(value => Number(value) === 0) ? 'Для расчёта нужна хотя бы одна оценка.'
    : 'Слишком большое общее число ответов.';

  return (
    <article className="container study-guide">
      <Breadcrumbs current="Калькулятор NPS онлайн"/>
      <section className="guide-lead nps-tool">
        <div>
          <h1 className="section-title">Калькулятор NPS онлайн</h1>
          <p>Введите число ответов в каждой группе, чтобы рассчитать индекс лояльности клиентов без регистрации.</p>
          <noscript>Для калькулятора включите JavaScript или воспользуйтесь формулой ниже.</noscript>
          <div className="nps-fields">
            {groups.map(([name, range], i) => {
              const error = values[i] !== '' && !validCount(values[i]);
              return (
                <div key={name}>
                  <label htmlFor={'nps-' + i}>{name} <span>Оценки {range}</span></label>
                  <input id={'nps-' + i} type="text" inputMode="numeric" autoComplete="off"
                    className="ym-disable-keys" placeholder="—" value={values[i]} aria-invalid={error}
                    aria-describedby={error ? 'count-error-' + i : undefined}
                    onChange={event => {
                      const next = [...values];
                      next[i] = normalizeCount(event.target.value);
                      setValues(next);
                    }}/>
                  {error && <small id={'count-error-' + i}>
                    {/^[0-9]+$/.test(values[i]) ? 'Слишком большое число ответов.' : 'Укажите целое число от нуля и выше.'}
                  </small>}
                </div>
              );
            })}
          </div>
          <div className="guide-actions">
            <Button type="outline" size="small" onClick={() => setValues(example)}>Заполнить пример</Button>
            <Button type="link" size="small" disabled={!values.some(Boolean)} onClick={() => setValues(empty)}>Сбросить</Button>
          </div>
        </div>
        <div className="guide-preview nps-preview">
          <div>
            <div className="study-foot">{values === example ? 'NPS в примере' : 'Индекс NPS'}</div>
            <output aria-live="polite" aria-atomic="true">
              <span className="sr-only">NPS </span>
              <strong>{result ? scoreFormat.format(result.score).replace('-', '−') : '—'}</strong>
              {result ? 'Всего оценок — ' + result.total.toLocaleString('ru-RU') : hint}
            </output>
            <div className="nps-bar" aria-hidden="true">
              {result?.shares.map((share, i) => <span key={i} style={{width: share + '%'}}/>)}
            </div>
            {groups.map(([name], i) =>
              <div className="nps-share" key={name}>
                {name}<span>{result ? percentFormat.format(result.shares[i]) + '%' : '—'}</span>
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="guide-body guide-questionnaire">
        <div>
          <h2>Как рассчитать NPS</h2>
          <p>Спросите клиентов, с какой вероятностью они порекомендуют вас друзьям или коллегам по шкале от 0 до 10. Посчитайте, сколько человек дали оценки 9–10, 7–8 и 0–6. Пропущенные ответы исключите. Оценка 0 входит в группу критиков.</p>
          <p>Из доли промоутеров в процентах вычтите долю критиков. Нейтральные ответы входят в общее число оценок. Калькулятор округляет итог до одного знака после запятой.</p>
          <p><Button type="link" href="https://www.netpromotersystem.com/about/measuring-your-net-promoter-score/">Методика Net Promoter Score от Bain &amp; Company</Button></p>
        </div>
        <aside className="guide-example">
          <h2>Формула NPS и пример расчёта</h2>
          <strong>NPS = (число промоутеров − число критиков) / число ответов × 100</strong>
          <p>Из 80 клиентов 48 готовы рекомендовать сервис, 20 нейтральны и 12 относятся к критикам. Доля промоутеров составляет 60%, доля критиков — 15%.</p>
          <strong>(48 − 12) / 80 × 100 = +45</strong>
        </aside>
      </section>
      <section className="guide-body">
        <div>
          <h2>Что означает результат</h2>
          <p>Индекс меняется от −100 до +100. При положительном значении промоутеров больше, при отрицательном преобладают критики. Если их поровну, индекс равен нулю.</p>
          <p>Нулевой NPS может означать, что все клиенты нейтральны или что мнения разделились поровну между крайними группами. Посмотрите на доли и сравните комментарии клиентов.</p>
          <p><Button type="link" href="/articles/nps-csat-ces/">Когда вместо NPS выбрать CSAT или CES</Button></p>
        </div>
        <div>
          <h2>Как собрать оценки клиентов</h2>
          <p>Посмотрите <Button type="link" href="/studies/nps/">пример опроса NPS</Button> из двух вопросов. После входа в СВОД выберите шаблон «Быстрый сбор обратной связи по NPS» и отправьте ссылку клиентам.</p>
          <div className="guide-actions">
            <Button type="contrast" href="https://surveys.svodservice.ru/surveys/templates"
              data-position="bottom">
              Перейти к шаблонам
            </Button>
          </div>
        </div>
      </section>
    </article>
  );
}
