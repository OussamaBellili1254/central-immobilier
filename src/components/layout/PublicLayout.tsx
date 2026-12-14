import { Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Header } from './Header';
import { Footer } from './Footer';
import { cn } from '@/lib/format';

export function PublicLayout() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const reduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen flex flex-col bg-sand-50">
      <Header />
      <main className={cn('flex-1', !isHome && 'pt-[64px] sm:pt-[72px] lg:pt-[84px]')}>
        {reduceMotion ? (
          <Outlet />
        ) : (
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        )}
      </main>
      <Footer />
    </div>
  );
}
