import { Breadcrumbs, Button } from '../ds';
import { Check } from 'lucide-react';
import logo from '../assets/logo.svg';

function ConnectAgent({ position }: { position: string }) {
  return <Button type="contrast" className="action" data-action="connect_mcp" data-position={position}
    href="https://surveys.svodservice.ru/profile?tab=integrations">Подключить агента</Button>;
}

export function Mcp() {
  return (
    <section className="container mcp" id="mcp">
      <div className="mcp-layout">
        <div className="mcp-copy">
          <h2 className="section-title">СВОД в вашем ИИ-чате</h2>
          <p>Подключите ChatGPT, Claude, Cursor, Codex или своего агента через MCP. Сравнивайте ответы прямо в чате без расхода токенов ИИ СВОДа.</p>
          <p>Вы решаете, ответы каких команд увидит агент. С правом записи он сможет сохранять отчёты и черновики. Публикация опроса остаётся за вами.</p>
          <div className="guide-actions">
            <ConnectAgent position="mcp"/>
            <Button type="link" href="/integrations/mcp/">Как настроить MCP</Button>
          </div>
        </div>
        <ChatExample/>
      </div>
    </section>
  );
}

function ChatExample() {
  return (
    <div className="mcp-example" aria-label="Пример диалога с агентом">
      <blockquote>Сравни оценки доставки за октябрь и ноябрь. Что изменилось? Сохрани отчёт.</blockquote>
      <div className="agent-answer">
        <img src={logo} alt="СВОД" width="72"/>
        <p>В ноябре доля оценок 4 и 5 выросла на 8 процентных пунктов.</p>
        <div className="agent-chart">
          <span>Октябрь</span><meter aria-label="Октябрь" min="0" max="100" value="70"/>70%
          <span>Ноябрь</span><meter aria-label="Ноябрь" min="0" max="100" value="78"/>78%
        </div>
        <small><Check size={15}/>Отчёт сохранён в СВОДе</small>
      </div>
    </div>
  );
}

export function McpGuide() {
  return (
    <article className="container study-guide">
      <Breadcrumbs current="Интеграция с ИИ через MCP"/>
      <section className="guide-lead">
        <div>
          <h1 className="section-title">Как подключить СВОД к ИИ через MCP</h1>
          <p>MCP позволяет ассистенту получать ответы из СВОДа прямо в чате. Можно сравнить результаты двух опросов или найти причины низких оценок без выгрузки таблиц. Токены ИИ СВОДа на это не расходуются.</p>
          <ConnectAgent position="guide"/>
        </div>
        <ChatExample/>
      </section>
      <section className="guide-body guide-questionnaire">
        <div>
          <h2>Подготовьте адрес сервера</h2>
          <p>Откройте «Профиль → Интеграции» в СВОДе и выберите приложение. Для ручной настройки скопируйте адрес из профиля. Если вы пользуетесь основной версией СВОДа, подойдёт адрес ниже.</p>
          <p><code>https://surveys.svodservice.ru/api/mcp</code></p>
          <p>Если в настройках нет добавления серверов, проверьте доступность функции на своём тарифе и права в рабочем пространстве.</p>
        </div>
        <aside className="guide-case">
          <h2>Что будет доступно ассистенту</h2>
          <p>Даже с правом чтения ассистент сможет получать сведения об участниках, проектах, опросах, ответах и результатах. Убедитесь, что эти данные можно передавать выбранному сервису. Пароли и коды в чат не отправляйте.</p>
        </aside>
      </section>
      <section className="guide-body guide-questionnaire">
        <div>
          <h2>ChatGPT</h2>
          <ol>
            <li>Если в профиле есть кнопка «Подключить к ChatGPT», установите плагин по ссылке. Для ручной настройки откройте <Button type="link" href="https://chatgpt.com/plugins">Plugins</Button> → «+» → Add custom MCP server.</li>
            <li>Введите имя «СВОД», в Connection вставьте адрес сервера. Выберите OAuth с автоматической регистрацией клиента (DCR).</li>
            <li>Прочитайте предупреждение. Если согласны, нажмите Create as a plugin, проверьте инструменты и установите плагин. После входа выберите @СВОД в новом чате.</li>
          </ol>
          <Button type="link" href="https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt">Справка ChatGPT</Button>
        </div>
        <div>
          <h2>Claude</h2>
          <ol>
            <li>Откройте Connectors → Add → Add custom connector. В настройках организации выберите Connectors → Add → Custom → Web.</li>
            <li>Вставьте адрес сервера, нажмите Continue и проверьте название «СВОД».</li>
            <li>Для входа выберите OAuth и автоматическую регистрацию клиента (DCR). Нажмите Add, затем Connect и войдите в СВОД.</li>
          </ol>
          <Button type="link" href="https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp">Справка Claude</Button>
        </div>
      </section>
      <section className="guide-body guide-steps">
        <div>
          <h2>Cursor и Codex</h2>
          <ol>
            <li>На вкладке нужного приложения в СВОДе нажмите «Скопировать сообщение» и отправьте его в чат. В Cursor выберите режим Agent.</li>
            <li>Проверьте предложенные изменения. Cursor добавляет сервер в текущий проект, Codex — в общие настройки.</li>
            <li>Перейдите в браузер и подтвердите доступ.</li>
          </ol>
          <h2>Выберите команду и права</h2>
          <p>В окне СВОДа проверьте название приложения. По умолчанию выбраны все команды аккаунта, включая будущие. Для работы с одним проектом ограничьте доступ его командой.</p>
          <p>Для проверки подключения и анализа ответов достаточно чтения.</p>
          <p>Разрешите запись, если нужно создавать проекты, черновики анкет или сохранять отчёты. Для этого нужны права редактирования в команде. Агент не может публиковать, рассылать или удалять опросы.</p>
          <h2>Проверьте подключение</h2>
          <p>Нажмите «Подключить». Спросите в новом чате «Какие команды доступны в СВОДе?» Сверьте список и укажите нужную команду в следующем запросе.</p>
          <h2>Как отозвать доступ</h2>
          <p>В разделе «Профиль → Интеграции» найдите подключение, нажмите «Отключить» и подтвердите действие.</p>
          <div className="guide-actions"><ConnectAgent position="bottom"/></div>
        </div>
        <aside className="guide-example">
          <h2>Что спросить у ассистента</h2>
          <blockquote>В опросе о доставке сравни оценки новых и постоянных клиентов. Покажи число ответов в каждой группе.</blockquote>
          <blockquote>Какие причины задержек упоминают чаще всего? Посчитай число отзывов по каждой теме и укажи, где данных мало.</blockquote>
          <blockquote>Сравни сентябрь и октябрь. Отдели выводы от предположений и сохрани отчёт в аналитике опроса.</blockquote>
          <p>Для последнего запроса включите запись.</p>
        </aside>
      </section>
    </article>
  );
}
