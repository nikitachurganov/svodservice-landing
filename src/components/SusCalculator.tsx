import { useState } from 'react';
import { susOptions } from '../data/uxQuestionnaires';
import { Button } from '../ds';

export function SusCalculator({ statements }: { statements: readonly string[] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const count = Object.keys(answers).length;
  const score = count === statements.length
    ? statements.reduce((sum, _, i) => sum + (i % 2 === 0 ? answers[i] - 1 : 5 - answers[i]), 0) * 2.5
    : null;

  return (
    <div className="sus-calculator">
      <p>Оцените все десять утверждений по шкале от 1 «Полностью не согласен» до 5 «Полностью согласен». Если вы затрудняетесь с ответом, выберите 3.</p>
      <ol>
        {statements.map((statement, i) =>
          <li key={statement}>
            <div id={`statement-${i}`}>{statement}</div>
            <div className="sus-options" role="radiogroup" aria-labelledby={`statement-${i}`}>
              {susOptions.map((option, j) =>
                <label key={option} title={option}>
                  <input type="radio" name={`sus-${i}`} value={j + 1} aria-label={`${j + 1} — ${option}`}
                    checked={answers[i] === j + 1}
                    onChange={() => setAnswers(current => ({ ...current, [i]: j + 1 }))}/>
                  {j + 1}
                </label>
              )}
              <span>{answers[i] ? susOptions[answers[i] - 1] : '1 — не согласен, 5 — согласен'}</span>
            </div>
          </li>
        )}
      </ol>
      <div className="sus-result">
        <output aria-live="polite">
          {score === null ? `Ответов ${count} из ${statements.length}` : `SUS — ${score.toLocaleString('ru-RU')} из 100`}
        </output>
        <Button type="outline" size="small" disabled={!count} onClick={() => setAnswers({})}>Сбросить ответы</Button>
      </div>
    </div>
  );
}
