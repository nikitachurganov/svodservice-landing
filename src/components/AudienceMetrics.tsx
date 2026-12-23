import { Button } from '../ds';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const audiences = [
  { key: 'delivery', name: 'Маркетинг', title: 'Что важно клиентам при доставке?',
    text: 'Узнайте, что влияет на выбор магазина. Решите, какие условия доставки стоит подчеркнуть в рекламе.',
    prompt: 'Что важно при выборе доставки?', summary: 'Больше половины покупателей хотят выбирать удобное время.',
    groups: ['Удобный интервал', 'Стоимость', 'Скорость'], shares: [54, 29, 17] },
  { key: 'product', name: 'Продукт и дизайн', title: 'Как упростить сравнение товаров?',
    text: 'Попросите покупателей сравнить два товара. Узнайте, на каком шаге они столкнулись с трудностями и что стоит изменить в интерфейсе.',
    prompt: 'Что помешало сравнению?', summary: 'Чаще всего покупатели не могли найти кнопку сравнения.',
    groups: ['Расположение кнопки', 'Выбор товаров', 'Вид таблицы'], shares: [51, 35, 14] },
  { key: 'team', name: 'HR', title: 'Чего не хватает новичкам?',
    text: 'Спросите, где сотрудники искали помощь в первый месяц. Выберите, что добавить в программу адаптации.',
    prompt: 'Что помогло бы быстрее освоиться?', summary: 'Новички чаще всего просят показать, как устроена работа в команде.',
    groups: ['Вводная встреча', 'Наставник', 'Инструкции'], shares: [45, 37, 18] },
  { key: 'deadlines', name: 'Руководители', title: 'Что мешает команде работать?',
    text: 'Спросите сотрудников, на что уходит время. Определите, какие согласования можно сократить и где команде нужна помощь.',
    prompt: 'Из-за чего сдвигаются сроки?', summary: 'Чаще всего команда ждёт согласования задач.',
    groups: ['Согласования', 'Смена приоритетов', 'Нехватка информации'], shares: [48, 32, 20] },
  { key: 'course', name: 'Образование', title: 'Какие навыки пригодились после курса?',
    text: 'Соберите оценки сразу после обучения, а через месяц спросите о конкретных задачах. Примеры из практики подскажут, какие упражнения оставить.',
    prompt: 'Что участники применили в работе?', summary: 'Больше половины выпускников уже используют приёмы анализа данных.',
    groups: ['Анализ данных', 'Работа с таблицами', 'Презентации'], shares: [58, 24, 18] },
] as const;

function useCaseTyping(index: number) {
  const container = useRef<HTMLDivElement>(null);
  const previous = useRef(index);

  useLayoutEffect(() => {
    if (previous.current === index) return;
    previous.current = index;
    if (!container.current || !CSS.highlights || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Hide the untyped suffix without reflowing lines or changing the live region on every tick.
    const pending = new Highlight();
    const lines: { text: Text; range: Range; delay: number; duration: number }[] = [];
    for (const column of container.current.querySelectorAll('.case-text > [aria-hidden="false"]')) {
      let delay = 0;
      for (const element of column.children) {
        const text = element.firstChild;
        if (!(text instanceof Text)) continue;
        const range = new Range();
        range.selectNodeContents(text);
        pending.add(range);
        const duration = element.tagName === 'P' ? 300 : 120;
        lines.push({ text, range, delay, duration });
        delay += duration;
      }
    }

    CSS.highlights.set('case-pending', pending);
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      let finished = true;
      for (const { text, range, delay, duration } of lines) {
        const progress = Math.min(1, Math.max(0, (now - start - delay) / duration));
        range.setStart(text, Math.floor(text.length * progress));
        if (progress < 1) finished = false;
      }
      if (finished) CSS.highlights.delete('case-pending');
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      CSS.highlights.delete('case-pending');
    };
  }, [index]);

  return container;
}

function Chart({ groups, shares }: Pick<typeof audiences[number], 'groups' | 'shares'>) {
  const [values, setValues] = useState<readonly number[]>(shares);
  const displayed = useRef<readonly number[]>(shares);

  useEffect(() => {
    const from = displayed.current;
    if (from === shares) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      displayed.current = shares;
      setValues(shares);
      return;
    }

    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 480));
      const progress = t * t * (3 - 2 * t);
      displayed.current = t === 1 ? shares : from.map((value, i) => value + (shares[i] - value) * progress);
      setValues(displayed.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shares]);

  return groups.map((group, i) => (
    <div className="bar-row" key={i}>
      <span key={group}>{group}</span>
      <span aria-hidden="true">{Math.round(values[i])}%</span>
      <div role="meter" aria-label={group} aria-valuenow={shares[i]} aria-valuemax={100}>
        <i style={{transform: `scaleX(${values[i] / 100})`}}/>
      </div>
    </div>
  ));
}

export function Audiences() {
  const [index, setIndex] = useState(0);
  const current = audiences[index];
  const caseRef = useCaseTyping(index);
  return (
    <section id="audiences" className="section container">
      <h2 className="section-title">СВОД для вашей команды</h2>
      <div className="roles switches" role="group" aria-label="Выберите направление">
        {audiences.map(({name, key}, i) =>
          <Button size="small" type={i === index ? 'secondary' : 'outline'} key={key} onClick={() => setIndex(i)} aria-pressed={i === index}>{name}</Button>
        )}
      </div>
      <div className="case" ref={caseRef} aria-live="polite">
        <div className="case-copy">
          <div className="case-text">
            {audiences.map((item, i) => (
              <div key={item.name} aria-hidden={i !== index}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className={`case-art theme-${index}`}>
          <div className="case-preview">
            <div className="case-text">
              {audiences.map((item, i) => (
                <div key={item.name} aria-hidden={i !== index}>
                  <strong>{item.prompt}</strong>
                  <p>{item.summary}</p>
                </div>
              ))}
            </div>
            <Chart groups={current.groups} shares={current.shares}/>
          </div>
        </div>
      </div>
    </section>
  );
}
