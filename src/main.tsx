import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { initAnalytics } from './lib/analytics';
import { captureAttribution, decorateOutgoingLinks } from './lib/attribution';

// Метки рекламы запоминаются до всего остального и едут в сервис вместе со ссылками
captureAttribution();
decorateOutgoingLinks();
initAnalytics();

const rootEl = document.getElementById('root') as HTMLElement;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// В проде HTML уже пререндерен (scripts/prerender.mjs) — гидрируем его, в dev рендерим с нуля
if (rootEl.firstElementChild) {
  ReactDOM.hydrateRoot(rootEl, app);
} else {
  ReactDOM.createRoot(rootEl).render(app);
}
