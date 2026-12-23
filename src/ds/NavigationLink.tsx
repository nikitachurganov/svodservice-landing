import { AppButton, type AppButtonProps } from './svod/AppButton';

type NavigationLinkProps = Omit<AppButtonProps, 'type' | 'variant' | 'href'> & { href: string };

/** Навигационная чёрная ссылка для меню. */
export function NavigationLink(props: NavigationLinkProps) {
  return <AppButton size="small" {...props} type="link" data-link-tone="navigation-black" />;
}
