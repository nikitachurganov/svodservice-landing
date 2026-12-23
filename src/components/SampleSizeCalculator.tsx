import { useState } from 'react';
import { Breadcrumbs, Button } from '../ds';
import { normalizeCount, validCount } from '../lib/nps';
import { parsePercent, sampleSize, type Confidence } from '../lib/sampleSize';

const defaults = { confidence: 95 as Confidence, margin: '5', share: '50', population: '', unknown: true };
const plurals = new Intl.PluralRules('ru');

function formLabel(size: number) {
  const form = plurals.select(size);
  return form === 'one' ? 'заполненную анкету' : form === 'few' ? 'заполненные анкеты' : 'заполненных анкет';
}

export function SampleSizeCalculator() {
  const [values, set] = useState(defaults);
  const { confidence, population, unknown } = values;
  const margin = parsePercent(values.margin);
  const share = parsePercent(values.share);
  const invalidSize = !unknown && (!validCount(population) || Number(population) < 1);
  const result = margin && share && !invalidSize
    ? sampleSize(confidence, margin, share, unknown ? undefined : Number(population)) : null;

  return (
    <article className="container study-guide">
      <Breadcrumbs current="Калькулятор размера выборки"/>
      <section className="guide-lead nps-tool">
        <div>
          <h1 className="section-title">Калькулятор размера выборки</h1>
          <p>Узнайте, сколько заполненных анкет нужно для оценки доли при простой случайной выборке. Расчёт бесплатный, без регистрации.</p>
          <noscript>Для расчёта включите JavaScript или воспользуйтесь формулой ниже.</noscript>
          <div className="nps-fields sample-fields">
            <div>
              <label htmlFor="confidence">Доверительный уровень</label>
              <select id="confidence" value={confidence} onChange={event => set({ ...values, confidence: Number(event.target.value) as Confidence })}>
                {[90, 95, 99].map(value => <option key={value} value={value}>{value}%</option>)}
              </select>
            </div>
            {(['margin', 'share'] as const).map(field => {
              const error = (field === 'margin' ? margin : share) === null;
              return <div key={field}>
                <label htmlFor={field}>{field === 'margin' ? 'Погрешность, ± п. п.' : 'Ожидаемая доля, %'}</label>
                <input id={field} inputMode="decimal" className="ym-disable-keys" value={values[field]}
                  aria-invalid={error} aria-describedby={error ? field + '-error' : undefined}
                  onChange={event => set({ ...values, [field]: event.target.value })}/>
                {error && <small id={field + '-error'}>Введите число больше 0 и меньше 100.</small>}
              </div>;
            })}
            <div>
              <label htmlFor="population">Размер аудитории</label>
              <input id="population" inputMode="numeric" className="ym-disable-keys" placeholder="—"
                disabled={unknown} value={unknown ? '' : population} aria-invalid={invalidSize}
                aria-describedby={invalidSize ? 'population-error' : undefined}
                onChange={event => set({ ...values, population: normalizeCount(event.target.value) })}/>
              {invalidSize && <small id="population-error">Введите целое число людей от 1.</small>}
            </div>
            <label className="sample-unknown"><input type="checkbox" checked={unknown}
              onChange={event => set({ ...values, unknown: event.target.checked })}/>Не знаю размер аудитории</label>
          </div>
          <div className="guide-actions">
            <Button type="outline" size="small" onClick={() => set(defaults)}>Сбросить</Button>
          </div>
        </div>
        <div className="guide-preview nps-preview sample-result">
          <div>
            <div className="study-foot">Нужно собрать</div>
            <output aria-live="polite" aria-atomic="true">
              <strong>{result?.toLocaleString('ru-RU') ?? '—'}</strong>
              {result ? formLabel(result) : invalidSize || !margin || !share ? 'Проверьте поля расчёта.' : 'Увеличьте допустимую погрешность.'}
            </output>
            <p>{result && !unknown && result > Number(population) / 2
              ? 'Нужны ответы большей части аудитории. Пригласите всех и запланируйте напоминание.'
              : 'Часть людей может пропустить опрос. Если отвечает каждый второй, отправьте вдвое больше приглашений.'}</p>
            <Button type="contrast" href="https://surveys.svodservice.ru/surveys/create?mode=manual" data-position="calculator">Создать опрос</Button>
          </div>
        </div>
      </section>
      <section className="guide-body guide-questionnaire">
        <div>
          <h2>Как выбрать параметры</h2>
          <p>Допустим, вы хотите узнать долю клиентов, которые готовы заказать снова. Если прошлых замеров нет, оставьте 50%. При этой доле потребуется больше всего ответов.</p>
          <p>При результате 60% и погрешности ±5 процентных пунктов интервал составит от 55 до 65%. При доверительном уровне 95% около 95 из 100 таких интервалов при повторных случайных выборках будут содержать истинную долю.</p>
          <p>Укажите, сколько всего людей в исследуемой группе. Если их 1 000, при стандартных настройках понадобится 278 анкет. Если размер аудитории неизвестен, понадобится 385.</p>
        </div>
        <aside className="guide-example">
          <h2>Формула и пример расчёта</h2>
          <strong>n₀ = z² × p × (1 − p) / e²</strong>
          <p>Для уровня 95% коэффициент z ≈ 1,96. При ожидаемой доле p = 0,5 и погрешности e = 0,05 получаем примерно 384,15. Округляем вверх до 385 анкет.</p>
          <p>Если известно число людей N, перед округлением вносим поправку на конечный размер аудитории.</p>
          <strong>n = N × n₀ / (N − 1 + n₀)</strong>
          <p><Button type="link" href="https://online.stat.psu.edu/stat506/Lesson02">Методика расчёта Penn State</Button></p>
        </aside>
      </section>
      <section className="guide-body">
        <h2>Что меняется при опросе по открытой ссылке</h2>
        <div>
          <p>Формула предполагает случайный отбор без повторов. В открытом опросе участники сами решают, отвечать ли им. Например, недовольные клиенты могут отвечать чаще других. Даже 385 анкет не гарантируют погрешность ±5 п. п.</p>
          <p>Используйте результат как ориентир. При малых выборках и долях около 0 или 100% нормальное приближение может быть неточным.</p>
        </div>
      </section>
    </article>
  );
}
