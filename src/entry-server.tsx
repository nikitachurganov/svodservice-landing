import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { StyleProvider, createCache, extractStyle } from '@ant-design/cssinjs';
import App from './App';
import { PageHead } from './PageHead';
import { pageContent, type Page } from './pages';

export { pages, notFound, siteUrl } from './pages';

export async function render(page: Page) {
  const content = await pageContent(page);
  const cache = createCache();
  const html = renderToString(
    <StyleProvider cache={cache}>
      <App>{content}</App>
    </StyleProvider>
  );
  const head = renderToStaticMarkup(<PageHead page={page}/>);
  return { html, head: head + extractStyle(cache) };
}
