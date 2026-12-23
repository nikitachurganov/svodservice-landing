import React from 'react';
import { AntDesignProvider } from './components/AntDesignProvider';
import { Hero, SurveyPrompt } from './components/Hero';
import type { ReasoningEffort, SurveyDraft } from './lib/surveyApi';
import type { Generate } from './data/examples';
import { Button } from './ds';
import { HowItWorks, Analysis, useResearchExample } from './components/HowItWorks';
import { Benefits } from './components/Benefits';
import { Mcp } from './components/Mcp';
import { Studies } from './components/Studies';
import { Articles } from './components/Articles';
import { Updates } from './components/Updates';
import { Feedback } from './components/Feedback';
import { Audiences } from './components/AudienceMetrics';
import { Pricing } from './components/Pricing';
import { FaqSection } from './components/FaqSection';
import { type DemoEntry } from './lib/analytics';

// В режиме прежнего API на странице нет Dropdown и Checkbox.
// Тема Ant Design понадобится только при открытии конструктора.
const PageProvider = import.meta.env.VITE_LEGACY_DEMO_API === 'true' ? React.Fragment : AntDesignProvider;
const AiDemoModal = React.lazy(() => import('./components/AiDemoModal'));

type Demo = { prompt: string; effort: ReasoningEffort; entry: DemoEntry; survey?: SurveyDraft; error?: string };

export function LandingPage() {
  const example = useResearchExample();
  const [effort, setEffort] = React.useState<ReasoningEffort>('low');
  const [demo, setDemo] = React.useState<Demo>();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    // При загрузке с другой страницы браузер может искать якорь до отрисовки секций.
    const hash = window.location.hash;
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (!hash || navigation?.type === 'back_forward') return;

    const frame = requestAnimationFrame(() => {
      if (window.location.hash === hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // One request per submitted task. Closing the preview keeps the result for this visit.
  const generate: Generate = async (prompt, place, input_type = 'example') => {
    setOpen(true);
    if (prompt === demo?.prompt && effort === demo.effort && !demo.error && (!demo.survey || demo.survey.from_service)) return;
    const entry: DemoEntry = { position: { hero: 'hero', demo: 'body_demo', analysis: 'body_analysis', final: 'bottom' }[place], input_type };
    const request = { prompt, entry, effort };
    setDemo(request);
    try {
      const { generateSurveyApi } = await import('./lib/surveyApi');
      const survey = await generateSurveyApi(prompt, effort);
      setDemo(current => current === request ? { ...request, survey } : current);
    } catch (error) {
      setDemo(current => current === request ? {
        ...request, error: error instanceof Error ? error.message : 'Не удалось создать опрос. Попробуйте ещё раз.',
      } : current);
    }
  };

  const resume = demo && !demo.error && (!demo.survey || demo.survey.from_service);
  return <PageProvider>
    <Hero onGenerate={generate} onExample={example.select} effort={effort} onEffort={setEffort}/>
    <HowItWorks example={example} onGenerate={generate}/>
    {/* Весь текст остаётся в HTML. React может гидратировать секции отдельно
        и в первую очередь обслужить ту, с которой работает посетитель. */}
    <React.Suspense fallback={null}>
      <Audiences/>
      <Studies/>
    </React.Suspense>
    <React.Suspense fallback={null}>
      <Analysis example={example} onGenerate={generate}/>
      <Benefits/>
      <Mcp/>
    </React.Suspense>
    <React.Suspense fallback={null}>
      <Pricing/>
      <FaqSection/>
    </React.Suspense>
    <section className="container final-start">
      <div>
        <h2 className="section-title">{resume ? 'Продолжим работу над опросом?' : 'Что вы хотите узнать?'}</h2>
        <p>{resume ? 'Вернитесь к своей анкете или начните новый опрос.' : 'Составьте первый опрос бесплатно.'}</p>
        <SurveyPrompt place="final" onGenerate={generate} effort={effort} onEffort={setEffort}/>
        {resume && <div className="final-actions">
          <Button type="primary" onClick={() => setOpen(true)}>
            {demo.survey ? 'Открыть черновик' : 'Посмотреть ход создания'}
          </Button>
        </div>}
      </div>
    </section>
    <React.Suspense fallback={null}>
      <div className="resources">
        <Articles/>
        <Updates/>
      </div>
      <Feedback/>
    </React.Suspense>
    {demo && <React.Suspense fallback={<div role="status">Загружаем конструктор…</div>}>
      <AiDemoModal isOpen={open} survey={demo.survey} error={demo.error} entry={demo.entry} onClose={() => setOpen(false)}/>
    </React.Suspense>}
  </PageProvider>;
}
