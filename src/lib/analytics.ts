import { readAttribution } from './attribution';

type Ym = ((id: number, method: string, ...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
declare global { interface Window { ym?: Ym } }

export type DemoEntry = { position: string; input_type: 'own' | 'example' };
const counter = Number(import.meta.env.VITE_YM_ID);
const service = 'https://surveys.svodservice.ru';
const marked = () => document.cookie.split('; ').includes('svod_internal=1');
let active = false;
let allowed = false;
let clientId: string | null = null;
let page = '';
let first: Record<string, unknown> = {};
const shown = new Set<string>();

export function pageType(path: string) {
  if (path === '/') return 'home';
  if (path === '/about/') return 'about';
  if (path === '/pricing/') return 'pricing';
  if (path.startsWith('/integrations/')) return 'integration';
  if (path.startsWith('/research/')) return path === '/research/' ? 'research_index' : 'research';
  if (path === '/studies/' || path.startsWith('/studies/topics/')) return 'study_index';
  if (path.startsWith('/studies/')) return 'study';
  if (path === '/articles/') return 'article_index';
  if (path.startsWith('/articles/')) return 'article';
  if (path.startsWith('/tools/')) return 'tool';
  return path.startsWith('/updates/') ? 'update' : 'other';
}

function firstTouch() {
  const key = 'svod_first_touch';
  let referrer = '';
  try { referrer = new URL(document.referrer).hostname; } catch { /* direct */ }
  if (/(^|\.)svodservice\.ru$/.test(referrer)) referrer = '';
  const tags = readAttribution();
  const source = tags.utm_source && /^[\p{L}\p{N}_. +~-]{1,200}$/u.test(tags.utm_source)
    ? tags.utm_source : tags.yclid ? 'yandex' : referrer || 'direct';
  const touch = { entry: page, referrer, first_at: new Date().toISOString(), source, tags };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && Date.now() - Date.parse(saved.first_at) < 30 * 86400_000) return saved;
    localStorage.setItem(key, JSON.stringify(touch));
  } catch { /* storage disabled */ }
  return touch;
}

function stop() {
  allowed = false;
  clientId = null;
  first = {};
  try { localStorage.removeItem('svod_first_touch'); } catch { /* storage disabled */ }
  if (active) {
    active = false;
    try { window.ym?.(counter, 'destruct'); } catch { /* tag blocked */ }
  }
}

function eligible() {
  if (marked()) stop();
  return allowed && page !== '' && location.pathname === page;
}

function goal(name: string, params: Record<string, string>, done?: () => void) {
  try {
    if (eligible() && active && window.ym) {
      window.ym(counter, 'reachGoal', name, { page, page_type: pageType(page), ...params }, done);
      return true;
    }
  } catch { /* analytics is optional */ }
  return false;
}

export function shownDemo(id: string, entry: DemoEntry) {
  if (!id || shown.has(id)) return;
  if (goal('demo_generated', entry)) shown.add(id);
}

export function transition(button: string, position: string, href?: string) {
  let navigated = false;
  const proceed = () => {
    if (href && !navigated) {
      navigated = true;
      window.location.assign(href);
    }
  };
  if (href) window.setTimeout(proceed, 180);
  try {
    // A fast click may precede the session check. Preserve only first-party context.
    // The counter and its ClientID remain gated by the response from the service.
    if (!page || marked() || location.pathname !== page) return proceed();
    const key = crypto.randomUUID().replaceAll('-', '');
    document.cookie = `svod_transition=${key}; Domain=svodservice.ru; Path=/; Max-Age=2592000; SameSite=Lax; Secure`;
    void fetch('/api/public/demo/transition', {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...first, key, page, button, position, client_id: clientId }),
    }).catch(() => undefined);
  } catch { /* links must keep working without storage or network */ }
  if (!goal(button === 'demo_continue' ? 'demo_continue' : 'service_click',
    { position, button }, href ? proceed : undefined)) proceed();
}

function trackLink(event: MouseEvent) {
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link || (event.type === 'auxclick' && event.button !== 1)) return;
  const url = new URL(link.href);
  if (url.origin !== service) return;
  let button = link.dataset.action;
  if (!button && url.pathname === '/auth' && url.searchParams.get('mode') === 'register') button = 'register';
  if (url.pathname === '/surveys/templates') button = 'create_template';
  if (url.pathname === '/surveys/create') button = url.searchParams.get('mode') === 'manual' ? 'create_manual' : 'create_ai';
  if (!button) return;
  const position = link.dataset.position || (link.closest('header,.mobile-menu') ? 'header'
    : link.closest('footer') ? 'footer' : 'body');
  const sameTab = !event.defaultPrevented && !event.button && !event.ctrlKey && !event.metaKey &&
    !event.altKey && !event.shiftKey && (!link.target || link.target === '_self');
  if (sameTab) event.preventDefault();
  transition(button, position, sameTab ? link.href : undefined);
}

function start() {
  if (marked() || active) return;
  allowed = true;
  if (!first.entry) first = firstTouch();
  if (!Number.isSafeInteger(counter) || counter <= 0) return;
  if (!window.ym) {
    const ym: Ym = (...args) => { (ym.a ??= []).push(args); };
    ym.l = Date.now();
    window.ym = ym;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counter}`;
    document.head.appendChild(script);
  }
  active = true;
  window.ym(counter, 'init', { defer: true, webvisor: false, trackLinks: false, clickmap: false,
    accurateTrackBounce: true, url: location.origin + page });
  window.ym(counter, 'hit', location.origin + page, { title: document.title });
  window.ym(counter, 'getClientID', (id: string) => {
    if (eligible() && /^\d{1,32}$/.test(id)) clientId = id;
  });
  document.dispatchEvent(new Event('svod-analytics-ready'));
}

export function initAnalytics(publicPage: boolean) {
  if (!publicPage || location.hostname !== 'svodservice.ru' || page) return;
  page = location.pathname;
  if (!marked()) first = firstTouch();
  document.addEventListener('click', trackLink, true);
  document.addEventListener('auxclick', trackLink, true);
  // Only the service origin can check an existing localStorage session.
  let frame: HTMLIFrameElement | null = null;
  function check() {
    if (marked()) { stop(); return; }
    if (frame || active) return;
    frame = document.createElement('iframe');
    frame.hidden = true;
    frame.referrerPolicy = 'no-referrer';
    frame.src = service + '/analytics-session.html';
    document.body.appendChild(frame);
    const pending = frame;
    window.setTimeout(() => {
      if (frame !== pending) return;
      frame.remove();
      frame = null;
      if (!document.hidden) check();
    }, 10000);
  }
  window.addEventListener('message', event => {
    if (event.origin !== service || !frame || event.source !== frame.contentWindow ||
        event.data?.type !== 'svod-exclusion' || typeof event.data.excluded !== 'boolean') return;
    frame.remove();
    frame = null;
    if (event.data.excluded || marked()) stop();
    else start();
  });
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  window.addEventListener('focus', check);
  check();
}
