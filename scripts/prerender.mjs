import { readFile, writeFile, rm, mkdir, access, readdir, stat, utimes } from 'node:fs/promises';
import { gzipSync, gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
const { pages, notFound, siteUrl, render } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const manifest = JSON.parse(await readFile(path.join(dist, '.vite/manifest.json'), 'utf8'));
// Vite может объединить модуль с зависимостями и заменить путь в ключе манифеста на имя чанка.
const homeBundle = Object.values(manifest).find(chunk => chunk.isDynamicEntry && chunk.name === 'LandingPage');
if (!homeBundle) throw new Error('В манифесте Vite нет кода главной страницы');
// Загружаем данные текущей страницы параллельно с React, не дожидаясь import().
function preloadLinks(page) {
  const assets = new Set();
  function include(chunk) {
    if (chunk.isEntry || assets.has(chunk.file)) return;
    assets.add(chunk.file);
    for (const key of chunk.imports ?? []) include(manifest[key]);
    for (const file of chunk.css ?? []) assets.add(file);
  }
  if (page.path === '/') include(homeBundle);
  if (page.type === 'Article' && !page.path.startsWith('/research/')) {
    const key = 'src/data' + page.path.slice(0, -1) + '.ts';
    if (!manifest[key]) throw new Error('В манифесте нет материала ' + key);
    include(manifest[key]);
  }
  return Array.from(assets, file => {
    const rel = file.endsWith('.css') ? 'stylesheet' : 'modulepreload';
    return `<link rel="${rel}" crossorigin href="/${file}"/>`;
  }).join('');
}
for (const marker of ['<!--ssr-styles-->', '<!--ssr-outlet-->', '<!--ssr-head-->']) {
  if (template.split(marker).length !== 2) throw new Error(`Ожидался один маркер ${marker} в index.html`);
}

const routes = new Set();
const titles = new Set();
const descriptions = new Set();
if (!pages.some(page => page.path === '/' && !page.noindex)) throw new Error('В реестре нет главной страницы');
await access(path.join(dist, 'og-cover.png'));
for (const page of pages) {
  // Путь служит и адресом страницы, и именем каталога внутри dist.
  if (!/^\/(?:[a-z0-9-]+\/)*$/.test(page.path) || routes.has(page.path)) {
    throw new Error(`Некорректный или повторный маршрут: ${page.path}`);
  }
  routes.add(page.path);
  for (const [field, values] of [['title', titles], ['description', descriptions]]) {
    const value = page[field].trim();
    if (!value || values.has(value)) throw new Error(`${page.path}: пустой или повторный ${field}`);
    values.add(value);
  }
  if (page.image) await access(path.join(dist, page.image.path));
}

const urls = [];
const links = new Map();
for (const page of [...pages, notFound]) {
  const { head, html } = await render(page);
  if (html.match(/<h1\b/g)?.length !== 1) throw new Error(`${page.path}: нужен один H1`);
  if (!page.noindex) {
    const url = new URL(page.path, siteUrl);
    urls.push(url.href);
    const targets = new Set();
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const target = new URL(href, url);
      if (target.origin !== url.origin) continue;
      if (!routes.has(target.pathname)) throw new Error(`${page.path}: нет страницы ${href}`);
      targets.add(target.pathname);
    }
    links.set(page.path, targets);
  }

  const preload = preloadLinks(page);
  // Сохраняем порядок каскада, но открываем CSS до шрифтов и модулей.
  const styles = [];
  const shell = template.replace('<!--ssr-head-->', () => preload + head)
    .replace(/<link rel="stylesheet"[^>]*>/g, link => {
      styles.push(link);
      return '';
    });
  const output = shell
    .replace('<!--ssr-styles-->', () => styles.join(''))
    .replace('<!--ssr-outlet-->', () => html);
  const file = path.join(dist, page === notFound ? page.path : page.path + 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, output);
}

// Проверяем путь от главной по обычным ссылкам в готовом HTML без выполнения JS.
const reachable = new Set(['/']);
for (const route of reachable) {
  for (const target of links.get(route) ?? []) reachable.add(target);
}
for (const route of links.keys()) {
  if (!reachable.has(route)) throw new Error(`С главной нет пути по ссылкам к ${route}`);
}

await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => '  <url><loc>' + url + '</loc></url>').join('\n')}
</urlset>\n`);
await rm(ssrDir, { recursive: true, force: true });

// gzip_static для версионированных ресурсов. HTML сжимает nginx при выдаче,
// чтобы при обновлении страниц не осталась устаревшая копия с тем же URL.
for (const name of await readdir(path.join(dist, 'assets'))) {
  if (!/\.(js|css|svg)$/.test(name)) continue;
  const file = path.join(dist, 'assets', name);
  const source = await readFile(file);
  if (source.length < 1024) continue;
  const compressed = gzipSync(source, { level: 9 });
  if (!gunzipSync(compressed).equals(source)) throw new Error('Ошибка gzip: ' + name);
  await writeFile(file + '.gz', compressed);
  const { mtime } = await stat(file);
  await utimes(file + '.gz', mtime, mtime);
}
console.log(`prerender: ${urls.length} URL в sitemap, ${pages.length + 1} HTML-страниц`);
