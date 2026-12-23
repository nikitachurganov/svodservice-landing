import { useEffect, useRef, useState } from 'react';
import { ArkadyWalk } from './ArkadyWalk';
import { Button, IconButton } from '../ds';
import { Dropdown } from 'antd';
import { ArrowUp, ChevronDown } from 'lucide-react';
import { examples, type Generate, type ExampleKey } from '../data/examples';
import type { ReasoningEffort } from '../lib/surveyApi';

const levels = [
  { key: 'low', label: 'Быстро', description: 'Для короткого опроса на одну тему' },
  { key: 'medium', label: 'Стандартно', description: 'Для нескольких связанных вопросов' },
  { key: 'high', label: 'Глубоко', description: 'Для сложного исследования. Займёт больше времени' },
] as const;

type HeroProps = {
  onGenerate: Generate;
  onExample: (key: ExampleKey) => void;
  effort: ReasoningEffort;
  onEffort: (value: ReasoningEffort) => void;
};

export function Hero(props: HeroProps) {
  return (
    <section className="hero" id="ai">
      <div className="hero-background" aria-hidden="true"/>
      <div className="hero-copy container">
        <h1>Создайте опрос онлайн</h1>
        <p>Опишите задачу, а ИИ составит анкету. Можно выбрать готовый шаблон и составить анкеты самому.</p>
        <SurveyPrompt place="hero" {...props}/>
      </div>
    </section>
  );
}

type SurveyPromptProps = (HeroProps & { place: 'hero' }) | (Omit<HeroProps, 'onExample'> & { place: 'final' });

export function SurveyPrompt(props: SurveyPromptProps) {
  const { place, onGenerate, effort, onEffort } = props;
  const [prompt, setPrompt] = useState('');
  const [hint, setHint] = useState<{ text: string; attempt: number }>();
  const [levelsOpen, setLevelsOpen] = useState(false);
  const levelsButton = useRef<HTMLButtonElement>(null);
  const level = levels.find(option => option.key === effort)!;
  const inputType = useRef<'own' | 'example'>('own');
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!hint) return;
    const timer = window.setTimeout(() => setHint(undefined), 2600);
    return () => window.clearTimeout(timer);
  }, [hint]);

  useEffect(() => {
    const textarea = input.current;
    const field = textarea?.parentElement;
    if (!textarea || !field) return;
    let width = 0;
    let frame = 0;
    // Let the textarea size itself to the text. Only its viewport animates.
    const observer = new ResizeObserver(([entry]) => {
      const { inlineSize, blockSize } = entry.borderBoxSize[0];
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        field.style.transitionDuration = width === inlineSize ? '' : '0s';
        field.style.height = `${blockSize}px`;
        width = inlineSize;
      });
    });
    observer.observe(textarea);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  function chooseExample(item: typeof examples[number]) {
    if (props.place === 'hero') props.onExample(item.key);
    inputType.current = 'example';
    setHint(undefined);
    setPrompt(item.prompt);
    input.current?.focus();
  }

  return (
    <>
      <form className="hero-form" onSubmit={event => {
        event.preventDefault();
        const text = prompt.trim();
        if (text.length < 3) {
          setHint(previous => ({
            text: text ? 'Нужно хотя бы 3 знака' : 'О чём спросим?',
            attempt: (previous?.attempt ?? 0) + 1,
          }));
          input.current?.focus();
          return;
        }
        onGenerate(text, place, inputType.current);
      }}>
        <div className="prompt-field">
          <textarea ref={input} id={place === 'hero' ? 'prompt' : 'final-prompt'} aria-label="Цель исследования" className="ym-disable-keys"
            value={prompt} maxLength={1000} rows={2} placeholder={hint ? '' : 'Хочу узнать, довольны ли клиенты доставкой…'}
            onChange={event => {
              inputType.current = 'own';
              setHint(undefined);
              setPrompt(event.target.value);
            }}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}/>
        </div>
        <div className="prompt-bottom">
          {import.meta.env.VITE_LEGACY_DEMO_API !== 'true' && <Dropdown
            trigger={['click']} placement="bottomLeft" autoFocus destroyOnHidden
            open={levelsOpen} onOpenChange={setLevelsOpen}
            classNames={{ root: 'reasoning-menu' }}
            menu={{
              selectable: true, selectedKeys: [effort],
              items: levels.map(option => ({
                key: option.key,
                label: <>{option.label}<small>{option.description}</small></>,
              })),
              onKeyDown: event => {
                if (event.key === 'Escape' || event.key === 'Tab') levelsButton.current?.focus();
              },
              onClick: ({ key, domEvent }) => {
                domEvent.preventDefault();
                const selected = levels.find(option => option.key === key);
                if (selected) onEffort(selected.key);
                requestAnimationFrame(() => levelsButton.current?.focus({ preventScroll: true }));
              },
            }}
          >
            <Button ref={levelsButton} type="ghost" htmlType="button" icon={<ChevronDown/>} iconPlacement="end"
              aria-haspopup="menu" aria-expanded={levelsOpen} aria-label={`Уровень размышления — ${level.label}`}>
              {level.label}
            </Button>
          </Dropdown>}
          {(place === 'hero' || hint) && <ArkadyWalk hint={hint}/>}
          <IconButton type="submit" size="md" className="hero-form__send" aria-label="Составить анкету">
            <ArrowUp/>
          </IconButton>
        </div>
      </form>
      {place === 'hero' && <div className="hero-examples" role="group" aria-label="Примеры задач">
        {examples.map(item =>
          <Button key={item.key} type="floating" size="small" onClick={() => chooseExample(item)}>
            {item.label}
          </Button>
        )}
      </div>}
    </>
  );
}
