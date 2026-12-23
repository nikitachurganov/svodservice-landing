import React from 'react';
import { Button, IconButton } from '../ds';
import { X, ArrowRight } from 'lucide-react';
import { Modal, Spin, Alert, Tag } from 'antd';
import {
  LockOutlined,
  SafetyCertificateOutlined,
  CheckCircleFilled,
} from '@ant-design/icons';
import {
  getContinueUrl,
  type SurveyDraft,
  type SurveyQuestion,
} from '../lib/surveyApi';
import { shownDemo, transition, type DemoEntry } from '../lib/analytics';
import { AntDesignProvider } from './AntDesignProvider';

interface AiDemoModalProps {
  isOpen: boolean;
  survey?: SurveyDraft;
  error?: string;
  entry: DemoEntry;
  onClose: () => void;
}

export default function DemoDialog(props: AiDemoModalProps) {
  const modal = <AiDemoModal {...props}/>;
  return import.meta.env.VITE_LEGACY_DEMO_API === 'true'
    ? <AntDesignProvider>{modal}</AntDesignProvider>
    : modal;
}

// Questions shown in full; the next few are blurred behind the lock
const VISIBLE_COUNT = 4;
const BLURRED_COUNT = 2;

const QuestionCard: React.FC<{ q: SurveyQuestion }> = ({ q }) => (
  <li className="question-card">
    <div className="question-card__top">
      <span className="question-card__num">{q.number}</span>
      <span className="question-card__type">{q.typeLabel}</span>
    </div>
    <p className="question-card__text">{q.text}</p>

    {(q.type === 'likert_scale_5' || q.type === 'scale_0_10') && (
      <div>
        <div className="scale-preview__pills">
          {(q.type === 'likert_scale_5' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map((v) => (
            <span key={v} className={`scale-pill ${q.type === 'scale_0_10' ? 'scale-pill--sm' : ''}`}>
              {v}
            </span>
          ))}
        </div>
        {q.scaleLabels && (
          <div className="scale-preview__labels">
            <span>{q.scaleLabels.min}</span>
            <span>{q.scaleLabels.max}</span>
          </div>
        )}
      </div>
    )}

    {q.type === 'attention_check' && (
      <p className="attention-note">
        <SafetyCertificateOutlined />
        Ловушка внимания: отсеивает невнимательных респондентов
      </p>
    )}

    {(q.type === 'single_choice' || q.type === 'multiple_choice' || q.type === 'attention_check') && q.options && (
      <ul className="choice-list">
        {q.options.map((opt) => (
          <li key={opt} className="choice-item">
            <span className={`choice-circle ${q.type === 'multiple_choice' ? 'choice-circle--sq' : ''}`} />
            {opt}
          </li>
        ))}
      </ul>
    )}

    {q.type === 'open_text' && <div className="open-text-preview">Поле для развёрнутого ответа</div>}
  </li>
);

export const AiDemoModal: React.FC<AiDemoModalProps> = ({ isOpen, survey, error, entry, onClose }) => {
  React.useEffect(() => {
    if (!isOpen || !survey?.from_service) return;
    const visible = () => {
      if (!document.hidden) shownDemo(survey.draft_id, entry);
    };
    const frame = requestAnimationFrame(visible);
    document.addEventListener('visibilitychange', visible);
    document.addEventListener('svod-analytics-ready', visible);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', visible);
      document.removeEventListener('svod-analytics-ready', visible);
    };
  }, [isOpen, survey, entry]);
  const loading = !survey && !error;
  const handleProceedToService = () => {
    if (!survey) return;
    transition(survey.from_service ? 'demo_continue' : 'register', entry.position, getContinueUrl(survey));
  };

  const visible = survey ? survey.questions.slice(0, VISIBLE_COUNT) : [];
  const blurred = survey ? survey.questions.slice(VISIBLE_COUNT, VISIBLE_COUNT + BLURRED_COUNT) : [];
  const hiddenCount = survey ? Math.max(0, survey.total_questions - VISIBLE_COUNT) : 0;

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      footer={
        survey && (
          <div className="survey-modal__foot">
            <p>{survey.from_service ? 'После входа вы сможете отредактировать вопросы и получить ссылку на опрос.' : 'Сервис временно недоступен. Это пример по шаблону, он не сохранится.'}</p>
            <Button
              type="primary"
              onClick={handleProceedToService}
              icon={<ArrowRight />}
              iconPlacement="end"
            >
              {survey.from_service ? 'Продолжить в сервисе' : 'Создать опрос в сервисе'}
            </Button>
          </div>
        )
      }
      width={720}
      // Анкета строится из того, что человек написал в поле: Вебвизор её не записывает
      wrapClassName="ym-hide-content"
      centered
      destroyOnHidden
      closable={false}
      title={<div className="dialog-heading">{survey && !survey.from_service ? 'Пример по шаблону' : 'Черновик опроса'}
        <IconButton variant="ghost" size="sm" aria-label="Закрыть" onClick={onClose}><X/></IconButton>
      </div>}
      styles={{ body: { maxHeight: '72vh', overflowY: 'auto', paddingRight: 4 } }}
    >
      {loading && (
        <div className="survey-modal__loading">
          <Spin size="large" />
          <span>Подбираем методику и составляем вопросы…</span>
        </div>
      )}

      {error && (
        <Alert
          type="warning"
          showIcon
          title={error}
          action={
            <Button data-position={entry.position} size="small" type="primary" href="https://surveys.svodservice.ru/auth?mode=register">
              Перейти в сервис
            </Button>
          }
        />
      )}

      {survey && (
        <>
          <div className="survey-modal__head">
            <div className="survey-modal__meta">
              <Tag style={{ margin: 0 }}>{survey.methodology}</Tag>
              <span>
                <CheckCircleFilled style={{ color: 'var(--app-success)', marginRight: 6 }} />
                {survey.total_questions} вопросов
              </span>
            </div>
            <h2 className="survey-modal__title">{survey.title}</h2>
          </div>

          <ul className="survey-modal__list">
            {visible.map((q) => (
              <QuestionCard key={q.id} q={q} />
            ))}
          </ul>

          {hiddenCount > 0 && (
            <div className="survey-locked">
              <ul className="survey-locked__blur" aria-hidden="true">
                {blurred.map((q) => (
                  <QuestionCard key={q.id} q={q} />
                ))}
              </ul>
              <div className="survey-locked__overlay">
                <span className="survey-locked__icon">
                  <LockOutlined />
                </span>
                <strong>+ ещё {hiddenCount} вопросов</strong>
                <span>{survey.from_service ? 'Полная анкета доступна в сервисе' : 'Создайте свою анкету в сервисе'}</span>
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  );
};
