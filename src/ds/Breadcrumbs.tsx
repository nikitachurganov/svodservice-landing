import { NavigationLink } from './NavigationLink';

type Breadcrumb = { title: string; path: string };

// Как AppBreadcrumbTrail в сервисе, с обычными переходами между статическими страницами.
export function Breadcrumbs({ parents = [], current }: { parents?: Breadcrumb[]; current: string }) {
  const links = [{ title: 'Главная', path: '/' }, ...parents];
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <ol>
        {links.map(({ title, path }) =>
          <li key={path}>
            <NavigationLink href={path} title={title}>{title}</NavigationLink>
            <span aria-hidden="true">/</span>
          </li>
        )}
        <li><span aria-current="page" title={current}>{current}</span></li>
      </ol>
    </nav>
  );
}
