// Проверка итоговых файлов без запуска браузера. Выполнять после npm run build.
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const read = file => readFile(new URL(file, dist), 'utf8');
const xml = await read('sitemap.xml');
const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), match => match[1]);
const site = (await read('robots.txt')).match(/^Sitemap:\s*(\S+)sitemap\.xml/m)?.[1];
assert.ok(site && urls.includes(site), 'В robots.txt и sitemap.xml должны совпадать домен и путь к карте');
assert.equal(new Set(urls).size, urls.length, 'В sitemap.xml повторяются URL');

const titles = new Set();
const headings = new Set();
const descriptions = new Set();
const guides = new Map();
const catalogs = new Map();
const mainLinks = new Map();
const anchors = new Map();
const fragments = new Set();
const assets = new Set();
const plain = text => text.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim();
const links = html => Array.from(html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g), match => match[1].replaceAll('&amp;', '&'));
for (const url of urls) {
  assert.ok(url.startsWith(site) && url.endsWith('/'), url);
  const html = await read(url.slice(site.length) + 'index.html');
  const head = html.split('</head>')[0];
  const path = new URL(url).pathname;
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main, path);
  const h1 = plain(main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
  assert.ok(h1 && !headings.has(h1), path + ' — пустой или повторный H1');
  headings.add(h1);
  mainLinks.set(path, links(main));
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), match => match[1]);
  anchors.set(path, new Set(ids));
  assert.equal(anchors.get(path).size, ids.length, path + ' — повторяется id');
  for (const href of links(html)) {
    const target = new URL(href, url);
    if (target.origin === new URL(site).origin && target.hash) fragments.add(target.href);
  }
  for (const [, href] of html.matchAll(/<(?:img|script|link)\b[^>]*\s(?:src|href)="(\/[^/"][^"]*)"/g)) {
    assets.add(new URL(href, url).pathname);
  }

  function one(pattern) {
    const matches = [...head.matchAll(pattern)];
    assert.equal(matches.length, 1, `${url}: ожидалось одно совпадение ${pattern}`);
    assert.ok(matches[0][1].trim(), `${url}: пустое значение ${pattern}`);
    return matches[0][1];
  }

  const title = one(/<title>([^<]*)<\/title>/g);
  const description = one(/<meta name="description" content="([^"]*)"/g);
  assert.ok(!titles.has(title) && !descriptions.has(description), `${url}: дубль метаданных`);
  titles.add(title);
  descriptions.add(description);
  assert.equal(one(/<link rel="canonical" href="([^"]*)"/g), url);
  assert.match(one(/<meta name="robots" content="([^"]*)"/g), /^index\b/);
  assert.equal(one(/<meta property="og:url" content="([^"]*)"/g), url);
  assert.equal(one(/<meta property="og:title" content="([^"]*)"/g), title);
  assert.equal(one(/<meta property="og:description" content="([^"]*)"/g), description);
  assert.equal(one(/<meta name="twitter:title" content="([^"]*)"/g), title);
  assert.equal(one(/<meta name="twitter:description" content="([^"]*)"/g), description);
  const graph = JSON.parse(one(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))['@graph'];
  if (url === site) {
    for (const type of ['Organization', 'WebSite', 'SoftwareApplication', 'FAQPage']) {
      assert.ok(graph.some(item => item['@type'] === type), `На главной нет ${type}`);
    }
  } else {
    assert.ok(graph.some(item => item.url === url), url);
    const trail = graph.find(item => item['@type'] === 'BreadcrumbList').itemListElement;
    assert.equal(trail[0].item, site);
    assert.equal(trail.at(-1).item, url);
    assert.ok(trail.every(crumb => urls.includes(crumb.item)), url);
    if (path.startsWith('/studies/') || path.startsWith('/articles/')) {
      const nav = main.match(/<nav class="breadcrumbs"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
      assert.ok(nav && nav.includes('aria-current="page"'), path + ' — нет текущей страницы в навигации');
      assert.deepEqual(links(nav), trail.slice(0, -1).map(crumb => new URL(crumb.item).pathname), path);
    }
    if (path.startsWith('/studies/')) {
      const page = graph.find(item => item.url === url);
      const heading = plain(main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
      assert.ok(heading && trail.at(-1).name === heading, path);
      assert.ok(mainLinks.get(path).includes('https://surveys.svodservice.ru/surveys/templates'), path);
      const cards = Array.from(main.matchAll(/<a\b[^>]*class="study"[^>]*href="([^"]+)"[^>]*><h[23]>(.*?)<\/h[23]>/g),
        ([, href, label]) => ({ href, name: plain(label) }));
      assert.ok(cards.length && new Set(cards.map(card => card.href)).size === cards.length, path);
      if (page['@type'] === 'CollectionPage') {
        const list = page.mainEntity;
        assert.equal(list['@type'], 'ItemList', path);
        assert.equal(list.numberOfItems, cards.length, path);
        assert.deepEqual(list.itemListElement, cards.map(({ href, name }, index) => ({
          '@type': 'ListItem', position: index + 1, name, url: new URL(href, site).href,
        })), path);
        catalogs.set(path, cards.map(card => card.href));
      } else {
        assert.equal(page['@type'], 'Article', path);
        assert.equal(page.headline, heading, path);
        assert.ok(page.citation && mainLinks.get(path).includes(page.citation), path);
        assert.ok(mainLinks.get(path).includes('#questions'), path);
        const questions = main.match(/<section\b[^>]*id="questions"[^>]*>([\s\S]*?)<\/section>/)?.[1];
        assert.match(questions ?? '', /<ol><li>/, path);
        guides.set(path, { parent: new URL(trail.at(-2).item).pathname, related: cards.map(card => card.href) });
      }
    }
  }
}

for (const href of fragments) {
  const { pathname, hash } = new URL(href);
  assert.ok(anchors.get(pathname)?.has(decodeURIComponent(hash.slice(1))), 'Нет раздела ' + href);
}
for (const file of assets) await access(new URL(file.slice(1), dist));

// Ссылки в шапке не должны скрывать потерю карточки или контекстного перехода.
for (const [page, source] of [
  ['/anonymous-survey/', '/studies/employee/'],
  ['/tools/nps-calculator/', '/studies/nps/'],
  ['/tools/nps-calculator/', '/articles/nps-csat-ces/'],
]) {
  assert.ok(mainLinks.get(page)?.includes(source) && mainLinks.get(source)?.includes(page),
    'Нет взаимных ссылок между ' + page + ' и ' + source);
}
assert.ok(mainLinks.get('/')?.includes('/anonymous-survey/'));
assert.ok(mainLinks.get('/')?.includes('/pricing/'));
assert.ok(mainLinks.get('/')?.includes('/integrations/mcp/'));
assert.ok(mainLinks.get('/articles/kak-sozdat-opros/')?.includes('/tools/sample-size-calculator/'));
assert.ok(mainLinks.has('/about/'));
const research = await read('research/index.html');
const reports = links(research).filter(link => /^\/research\/[^/]+\/$/.test(link));
assert.ok(!reports.includes('/research/preview/'));
assert.equal(mainLinks.has('/research/'), reports.length > 0);
assert.equal(links(await read('index.html')).includes('/research/'), reports.length > 0);
if (!reports.length) assert.match(research, /<meta name="robots" content="noindex/);
for (const path of reports) assert.ok(mainLinks.get(path)?.includes('/research/'));
assert.ok(guides.size > 0);
assert.deepEqual(new Set(catalogs.get('/studies/')), new Set(guides.keys()));
const incoming = new Set();
for (const [path, { parent, related }] of guides) {
  assert.ok(catalogs.get(parent)?.includes(path) && mainLinks.get(path).includes(parent), path);
  for (const href of related) {
    assert.ok(href !== path && guides.has(href), path + ' → ' + href);
    incoming.add(href);
  }
  const articles = mainLinks.get(path).filter(href => href.startsWith('/articles/'));
  assert.ok(articles.some(href => mainLinks.get(href)?.includes(path)), path + ' без обратной ссылки из статьи');
}
assert.deepEqual(incoming, new Set(guides.keys()), 'Есть анкеты без ссылок из других исследований');
for (const [path, items] of catalogs) {
  if (path === '/studies/') continue;
  assert.ok(items.every(href => guides.get(href)?.parent === path), path);
}
console.log('Справочник: проверены анкеты (' + guides.size + '), списки (' + catalogs.size + ') и взаимные ссылки');

const errorPage = await read('404.html');
assert.match(errorPage, /<meta name="robots" content="noindex/);
assert.doesNotMatch(errorPage, /rel="canonical"/);
console.log(`SEO: проверено ${urls.length} URL и страница 404`);
