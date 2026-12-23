import { Breadcrumbs, Button } from '../ds';

export function About() {
  return (
    <article className="container study-library">
      <Breadcrumbs current="О команде"/>
      <div className="library-intro">
        <h1 className="section-title">Команда СВОДа</h1>
        <p>Мы делаем сервис для онлайн-исследований. В СВОДе можно составить анкету, разослать ссылку, собрать ответы и проверить выводы ИИ по исходным отзывам.</p>
        <div className="guide-actions">
          <Button type="contrast" href="https://surveys.svodservice.ru/surveys/create?mode=manual" data-position="about">Создать опрос</Button>
        </div>
      </div>
      <section className="guide-body guide-questionnaire">
        <div>
          <h2>Фёдор Кучеров</h2>
          <p>Сооснователь СВОДа. Занимается маркетингом и исследованиями, проверяет с пользователями, как сервис помогает им в работе.</p>
        </div>
        <div>
          <h2>Никита Чурганов</h2>
          <p>Сооснователь СВОДа. Проектирует интерфейс, разрабатывает сервис и встраивает ИИ в конструктор анкет и анализ ответов.</p>
        </div>
      </section>
      <section className="guide-body guide-questionnaire">
        <div>
          <h2>Как мы работаем с обратной связью</h2>
          <p>Чтобы понять, где исследователи теряют время, мы расспросили их о работе над опросом. После сбора ответов им приходилось переносить данные из форм в таблицы, а комментарии отдельно отправлять в чат с ИИ.</p>
          <p>В СВОДе мы объединили эти шаги. Теперь в аналитике опроса можно прочитать сводку и сразу сверить её с ответами участников.</p>
          <p><Button type="link" href="/articles/analiz-otkrytyh-otvetov/">Как проверить выводы ИИ по комментариям</Button></p>
        </div>
        <div>
          <h2>Как мы упростили выбор анкеты</h2>
          <p>Когда нужно выяснить, почему клиенты бросают корзину, задачу легко описать своими словами. Сложнее понять, какая методика для неё подойдёт.</p>
          <p>Мы добавили подбор шаблонов по описанию цели. ИИ объясняет, чем полезен каждый вариант. Если готовые анкеты не подходят, задачу можно перенести в конструктор без повторного ввода.</p>
          <p><Button type="link" href="/#ai">Попробовать ИИ-конструктор</Button></p>
        </div>
      </section>
      <section className="guide-body">
        <h2>Связаться с командой</h2>
        <div className="guide-actions">
          <Button type="link" href="mailto:support@svodservice.ru">support@svodservice.ru</Button>
          <Button type="link" href="https://t.me/svodservice">СВОД в Telegram</Button>
          <Button type="link" href="/#feedback">Обратная связь</Button>
        </div>
      </section>
    </article>
  );
}
