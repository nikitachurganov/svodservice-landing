import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { pageContent, resolvePage } from './pages';
import './ds/svod/figma-color-tokens.css';
import './ds/svod/brand-tokens.css';
import './ds/svod/buttons.css';
import './index.css';
import './landing.css';
import { initAnalytics } from './lib/analytics';
import { captureAttribution, decorateOutgoingLinks } from './lib/attribution';

// Определяем текущий визит до переходов в сервис.
captureAttribution();
decorateOutgoingLinks();
initAnalytics(!resolvePage(location.pathname).noindex);

async function mount() {
  const rootEl = document.getElementById('root') as HTMLElement;
  const page = resolvePage(window.location.pathname);
  const content = await pageContent(page);
  // В готовых HTML метаданные уже есть. Их зависимости на клиенте нужны только в dev.
  const PageHead = import.meta.env.DEV ? (await import('./PageHead')).PageHead : null;
  const app = (
    <React.StrictMode>
      {PageHead && <PageHead page={page}/>}
      <App>{content}</App>
    </React.StrictMode>
  );

  if (rootEl.firstElementChild) {
    ReactDOM.hydrateRoot(rootEl, app);
  } else {
    ReactDOM.createRoot(rootEl).render(app);
  }
}

void mount();
