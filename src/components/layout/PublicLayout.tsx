import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { cn } from '@/lib/format';

export function PublicLayout() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-sand-50">
      <Header />
      <main className={cn('flex-1', !isHome && 'pt-[72px] lg:pt-[84px]')}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
