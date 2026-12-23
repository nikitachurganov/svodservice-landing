import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.SEO_PLAYWRIGHT || 'playwright');
const dist = path.resolve(import.meta.dirname, '../dist');
const origin = 'https://svodservice.ru';
const paths = [...fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)]
  .map(m => new URL(m[1]).pathname);
const year = Number(fs.readFileSync(path.join(dist, 'index.html'), 'utf8').match(/data-year="(\d+)"/)[1]) + 1;
const browser = await chromium.launch({executablePath: process.env.SEO_CHROME});
try {
  const page = await browser.newPage({locale:'ru-RU', viewport:{width:390,height:844}, reducedMotion:'reduce'});
  await page.clock.setFixedTime(new Date(year,0,1,14));
  page.setDefaultTimeout(6000);
  const errors = [];
  const manifest = JSON.parse(fs.readFileSync(path.join(dist,'.vite/manifest.json'),'utf8'));
  const materials = new Set(Object.entries(manifest)
    .filter(([key])=>/^src\/data\/(studies|articles)\//.test(key))
    .map(([,entry])=>'/'+entry.file));
  const requested = new Set();
  let modalLoaded = false;
  page.on('pageerror',e=>errors.push(e.message));
  let release;
  const gate = new Promise(resolve=>{release=resolve});
  await page.route('**/*',async r=>{
    const url = new URL(r.request().url());
    if (url.href === 'https://surveys.svodservice.ru/analytics-session.html') {
      return r.fulfill({ contentType:'text/html', body:`<script>parent.postMessage({type:'svod-exclusion',excluded:false},'https://svodservice.ru')</script>` });
    }
    if (materials.has(url.pathname)) requested.add(url.pathname);
    if (url.pathname.includes('/assets/AiDemoModal-')) modalLoaded = true;
    if (url.origin === origin && url.pathname === '/api/public/demo/generate') {
      return r.fulfill({ json: { draft_id: 'stub-demo', title: 'Проверка', questions: [{ text: 'Как вам сервис?', type: 'text' }] } });
    }
    if (url.origin !== origin || r.request().method() !== 'GET') return r.abort();
    if (url.pathname === '/api/billing/plans') return r.fulfill({path:path.resolve(dist,'../src/data/plans.json')});
    if (url.pathname.endsWith('.js')) await gate;
    const file = path.join(dist,url.pathname,url.pathname.endsWith('/')?'index.html':'');
    if (!file.startsWith(dist+path.sep) || !fs.existsSync(file)) return r.abort();
    return r.fulfill({path:file});
  });
  assert.equal(paths[0],'/');
  for (const p of [...paths,'/404.html']) {
    requested.clear();
    await page.goto(origin+p,{waitUntil:'commit'});
    if (p === '/') {
      await page.fill('#prompt','Проверка ввода до загрузки');
      await page.evaluate(()=>{window.originalPrompt=document.querySelector('#prompt')});
      release();
    }
    await page.waitForSelector('footer [data-year="'+year+'"]');
    if (p === '/tools/sample-size-calculator/') {
      const size = page.locator('output strong');
      assert.equal(await size.innerText(), '385');
      await page.getByLabel('Не знаю размер аудитории').uncheck();
      await page.fill('#population','1 000');
      assert.equal(await size.innerText(), '278');
      await page.fill('#margin','0');
      assert.equal(await size.innerText(), '—');
      await page.fill('#margin','2,5');
      assert.equal(await size.innerText(), '607');
      await page.getByRole('button',{name:'Сбросить'}).click();
      assert.equal(await size.innerText(), '385');
      assert.ok(await page.isDisabled('#population'));
    }
    if (p === '/pricing/') {
      for (const width of [320,390,1280]) {
        await page.setViewportSize({width,height:844});
        const layout = await page.locator('.compare-scroll').evaluate(box => {
          const first = box.querySelector('thead th');
          const left = first.getBoundingClientRect().left;
          box.scrollLeft = box.scrollWidth;
          const last = box.querySelector('tfoot td:last-child a').getBoundingClientRect();
          return {
            scrollable: box.scrollWidth > box.clientWidth,
            fixed: first.getBoundingClientRect().left === left,
            visible: last.left >= first.getBoundingClientRect().right && last.right <= innerWidth,
          };
        });
        assert.deepEqual(layout,{scrollable:width<1280,fixed:true,visible:true},'Тарифы при ширине '+width);
      }
      await page.setViewportSize({width:390,height:844});
    }
    if (p === '/') {
      assert.equal(await page.inputValue('#prompt'),'Проверка ввода до загрузки');
      assert.ok(await page.evaluate(()=>window.originalPrompt===document.querySelector('#prompt')));
    }
    if (p === '/') {
      await page.getByRole('button',{name:'Открыть меню'}).click();
      const menu=page.locator('#mobile-menu');
      await menu.getByRole('button',{name:'Исследования',exact:true}).click();
      await menu.locator('a[href="/studies/"]').first().waitFor();
      await menu.getByRole('button',{name:'Закрыть меню'}).click();
      const group=page.locator('#studies .switches button').nth(1);
      await group.click();
      assert.equal(await group.getAttribute('aria-pressed'),'true');
      for (const name of ['Год','Месяц']) {
        const tab=page.getByRole('tab',{name,exact:true});
        await tab.click();
        assert.equal(await tab.getAttribute('aria-selected'),'true');
      }
      assert.equal(modalLoaded,false);
      for (const selector of ['.hero', '.final-start']) {
        const form = page.locator(selector + ' form');
        const input = form.locator('textarea');
        const speech = form.getByRole('status');
        await input.fill('');
        await form.getByRole('button', { name: 'Составить анкету' }).click();
        assert.equal(await speech.textContent(), 'О чём спросим?');
        assert.ok(await input.evaluate(el => el === document.activeElement));
        await input.fill('   ');
        await input.press('Enter');
        assert.equal(await speech.textContent(), 'О чём спросим?');
        await input.fill('И');
        await input.press('Enter');
        assert.match(await speech.textContent(), /3 знака/);
        await input.fill('ИИ и опросы');
        assert.equal((await speech.allTextContents()).join(''), '');
      }
      assert.equal(modalLoaded,false);
      await page.fill('#prompt','Проверка конструктора');
      await page.press('#prompt','Enter');
      const dialog=page.getByRole('dialog');
      await dialog.waitFor();
      assert.equal(modalLoaded,true);
      await dialog.getByRole('button',{name:'Закрыть',exact:true}).click();
      await dialog.waitFor({state:'hidden'});
    }
    const material=manifest['src/data'+p.slice(0,-1)+'.ts'];
    assert.deepEqual([...requested], material ? ['/'+material.file] : [], p);
    assert.deepEqual(errors,[],p);
  }
  console.log('Год',year,'проверен на',paths.length,'страницах и 404. Ввод сохранён.');
  if (process.env.CHECK_GOALS === 'yes') {
    await page.addInitScript(() => {
      window.metrics = [];
      window.ym = (_id, method, name, params) => {
        if (method === 'hit' || method === 'reachGoal') window.metrics.push([method, name, params]);
      };
      document.addEventListener('click', event => event.preventDefault(), true);
    });
    for (const [path, type, clicks] of [
      ['/about/', 'about', [['create_manual','about']]],
      ['/tools/sample-size-calculator/', 'tool', [['create_manual','calculator']]],
      ['/pricing/', 'pricing', ['register','choose_plus','choose_pro','choose_package'].map(action => [action,'comparison'])],
      ['/integrations/mcp/', 'integration', [['connect_mcp','guide'], ['connect_mcp','bottom']]],
      ['/', 'home', [['connect_mcp','mcp']]],
    ]) {
      await page.goto(origin+path);
      await page.waitForFunction(() => window.metrics.length > 0);
      const links = page.locator(path === '/' ? '#mcp a[data-action]' : 'main a[href^="https://surveys.svodservice.ru/"]');
      assert.equal(await links.count(), clicks.length, path);
      for (let i=0; i<clicks.length; i++) await links.nth(i).click();
      assert.deepEqual(await page.evaluate(() => window.metrics), [
        ['hit',origin+path,{ title: await page.title() }],
        ...clicks.map(([button,position]) => ['reachGoal','service_click',{ page:path,page_type:type,button,position }]),
      ], path);
    }
    console.log('Проверены просмотры и переходы в сервис с новых страниц и блока MCP.');
    await page.goto(origin+'/?utm_source=yandex&utm_medium=cpc&yclid=123');
    await page.goto(origin+'/articles/kak-sozdat-opros/',{referer:'https://www.google.com/'});
    await page.waitForSelector('footer [data-year="'+year+'"]');
    await page.evaluate(()=>{
      window.events=[];
      window.ym=(_id,type,name,params)=>{if(type==='reachGoal') window.events.push([name,params])};
      document.addEventListener('click',e=>e.preventDefault(),true);
    });
    const actions=page.locator('article > .guide-actions a');
    await actions.nth(0).click();
    await actions.nth(1).click();
    const href=new URL(await actions.nth(1).getAttribute('href'));
    assert.deepEqual(Object.fromEntries(href.searchParams),{mode:'manual',svod_search:'google'});
    assert.deepEqual(await page.evaluate(()=>window.events),[['service_click',{page:'/articles/kak-sozdat-opros/',page_type:'article',button:'create_manual',position:'body'}]]);
    console.log('Оба перехода статьи и метки проверены без отправки данных.');
  }
} finally { await browser.close(); }
