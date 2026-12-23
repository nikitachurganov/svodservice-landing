import { Button } from './ds';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import type { ReactElement } from 'react';

export default function App({ children }: { children: ReactElement }) {
  return (
    <div className="landing-app">
      <Button type="link" className="skip" href="#main">К содержанию</Button>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
