import React, { useState } from 'react';
import { Button, IconButton } from '../ds';
import { Menu, X } from 'lucide-react';
import { CardDialog, closeDialog, dialogTrigger } from './CardDialog';
import { HeaderNavigation } from './HeaderNavigation';
import logoUrl from '../assets/logo.svg';

const mobileMenu = dialogTrigger('mobile-menu');

export const Header: React.FC = () => {
  // В исходном HTML достаточно одного набора ссылок. Второй строим при открытии меню.
  const [menu, setMenu] = useState<'initial' | 'open' | 'closed'>('initial');
  const mobileMenuOpen = menu === 'open';
  const header = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    // В начале страницы за шапкой только белый фон.
    const update = () => header.current?.toggleAttribute('data-scrolled', window.scrollY > 0);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header ref={header} className="app-header" role="banner">
      <div className="container app-header__container">
        <div className="app-header-brand">
          <a href="/" className="app-header-brand__link" aria-label="СВОД Опросы — на главную">
            <img src={logoUrl} alt="СВОД" className="app-header-brand__logo" />
          </a>
        </div>

        <HeaderNavigation/>

        <div className="app-header__actions">
          <Button className="login" type="outline" size="small" href="https://surveys.svodservice.ru/auth">Войти</Button>
          <Button type="contrast" size="small" href="https://surveys.svodservice.ru/auth?mode=register">
            Начать бесплатно
          </Button>
          <IconButton
            variant="ghost"
            size="sm"
            {...mobileMenu}
            onClick={() => {
              setMenu('open');
              mobileMenu.onClick();
            }}
            className="app-header__burger"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
          >
            {mobileMenuOpen ? <X/> : <Menu/>}
          </IconButton>
        </div>
      </div>

      <CardDialog id="mobile-menu" className="mobile-menu" onClose={() => setMenu('closed')}>
        <div className="dialog-heading">
          <span id="mobile-menu-title">Навигация</span>
          <IconButton variant="ghost" size="sm" aria-label="Закрыть меню" onClick={closeDialog}><X/></IconButton>
        </div>
        {menu !== 'initial' && <div className="mobile-menu__content">
          <HeaderNavigation mobile onNavigate={closeDialog}/>
          <Button type="primary" block href="https://surveys.svodservice.ru/auth?mode=register" onClick={closeDialog}
            style={{ marginTop: 16 }}>Создать опрос бесплатно</Button>
          <Button type="outline" block href="https://surveys.svodservice.ru/auth" onClick={closeDialog}>Войти в СВОД</Button>
        </div>}
      </CardDialog>
    </header>
  );
};
