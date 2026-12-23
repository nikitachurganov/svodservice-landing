import assert from 'node:assert/strict';
import test from 'node:test';
import { captureAttribution, withAttribution } from '../src/lib/attribution.ts';

const base = 'https://svodservice.ru';
const target = 'https://surveys.svodservice.ru/surveys/create?mode=manual';
function visit(path,referrer=''){
  globalThis.window = { location:new URL(path,base) };
  document.referrer=referrer;
  captureAttribution();
  return new URL(withAttribution(target)).searchParams;
}
test.beforeEach(()=>{
  globalThis.document={cookie:''};
  const store=new Map();
  globalThis.sessionStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
});
test('Реклама → внутренняя страница → поиск → сервис',()=>{
  visit('/?utm_source=yandex&utm_medium=cpc&yclid=123');
  assert.equal(visit('/articles/',base+'/').get('yclid'),'123');
  for(const [host,engine] of [['www.google.com','google'],['ya.ru','yandex'],['yandex.ru','yandex']]){
    visit('/','https://'+host+'/');
    const link=visit('/articles/kak-sozdat-opros/',base+'/');
    assert.deepEqual(Object.fromEntries(link),{mode:'manual',svod_search:engine});
    assert.equal(withAttribution('https://surveys.svodservice.ru/legal#privacy'),'https://surveys.svodservice.ru/legal#privacy');
  }
  assert.equal(visit('/','https://mail.yandex.ru/').has('svod_search'),false);
});
test('Явные метки не смешиваются. Кириллица и режим создания сохраняются',()=>{
  visit('/?utm_medium=cpc&yclid=123');
  const own=target+'&utm_source=test';
  assert.equal(withAttribution(own),own);
  const x=visit('/?utm_source=google&utm_medium=organic&utm_campaign=Опрос');
  assert.equal(x.get('utm_campaign'),'Опрос');
  assert.equal(x.get('mode'),'manual');
  assert.equal(x.has('yclid'),false);
});
test('Запрет хранилища не ломает переход',()=>{
  globalThis.sessionStorage=null;
  Object.defineProperty(document,'cookie',{set(){throw Error('disabled')}});
  assert.equal(visit('/?yclid=fresh').get('yclid'),'fresh');
  assert.equal(visit('/').has('yclid'),false);
});
