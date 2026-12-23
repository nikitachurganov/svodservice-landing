import { AutoGrowInput, Button, Checkbox, Input } from '../ds';
import { useEffect, useState, type FormEvent } from 'react';

export function Feedback() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (import.meta.env.VITE_LEGACY_DEMO_API !== 'true') setReady(true);
  }, []);
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get('email')).trim();
    const message = String(fields.get('message')).trim();
    if (message.length < 3) return setError('Напишите хотя бы три символа.');
    setSending(true);
    setError('');
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/public/demo/feedback`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, message, consent: fields.has('consent')}),
        signal: AbortSignal.timeout(30000),
      });
      if (response.status === 204) {
        setSent(true);
        setMessageText('');
        form.reset();
      } else if (response.status === 429) setError('Слишком много сообщений. Попробуйте через час или напишите на почту.');
      else if (response.status === 422) setError('Проверьте адрес почты и текст сообщения.');
      else setError('Не удалось отправить сообщение. Попробуйте позже или напишите на почту.');
    } catch {
      setError('Не получили подтверждения отправки. Проверьте соединение или напишите на почту.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="feedback" className="section container">
      <div className="feedback-layout">
        <div className="feedback-copy">
          <h2 className="section-title">Напишите нам</h2>
          <p>Задайте вопрос о сервисе или предложите улучшение. Ответим в течение трёх рабочих дней.</p>
          <Button type="link" className="text-link" href="mailto:support@svodservice.ru">support@svodservice.ru</Button>
        </div>
        {import.meta.env.VITE_LEGACY_DEMO_API === 'true' ? null :
          sent ? <div role="status"><h3>Сообщение отправлено</h3><Button className="text-link" type="link" onClick={() => setSent(false)}>Написать ещё</Button></div> :
          <form method="post" onSubmit={submit} className="feedback-form ym-hide-content">
            <div className="feedback-field">
              <label htmlFor="feedback-email">Почта для ответа</label>
              <Input id="feedback-email" name="email" type="email" autoComplete="email" placeholder="name@example.ru"
                className="ym-disable-keys" size="middle" required maxLength={254} disabled={sending}/>
            </div>
            <div className="feedback-field">
              <label htmlFor="feedback-message">Сообщение</label>
              <AutoGrowInput id="feedback-message" name="message" value={messageText} onChange={setMessageText}
                className="ym-disable-keys w-full" background="white" size="middle" multiline fixedRows={4}
                required minLength={3} maxLength={2000} disabled={sending}/>
            </div>
            <Checkbox className="consent" name="consent" required disabled={sending}>
              Разрешаю обработать мою почту и сообщение для ответа на обращение.{' '}
              <Button type="link" href="https://surveys.svodservice.ru/legal#privacy" target="_blank" rel="noopener noreferrer">Политика конфиденциальности</Button>
            </Checkbox>
            {error && <p role="alert">{error}</p>}
            <Button type="contrast" htmlType="submit" disabled={!ready} loading={sending}>
              {sending ? 'Отправляем…' : 'Отправить'}
            </Button>
          </form>}
      </div>
    </section>
  );
}
