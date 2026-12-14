import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Phone, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/format';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const NAV_LINKS = [
  { label: 'Accueil', to: '/' },
  { label: 'Nos biens', to: '/biens' },
  { label: 'Vente', to: '/biens?transaction=vente' },
  { label: 'Location', to: '/biens?transaction=location' },
  { label: 'Confier mon bien', to: '/confier-mon-bien' },
  { label: 'À propos', to: '/a-propos' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { settings } = useSiteSettings();
  const phone = settings.phone || '+216 20 320 948';

  const isHome = location.pathname === '/';
  const transparent = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        transparent
          ? 'bg-transparent'
          : 'bg-white/96 backdrop-blur-md shadow-[0_1px_0_rgba(15,34,56,0.06)]'
      )}
    >
      <div className="container-page">
        <div className="flex h-[64px] items-center justify-between gap-4 sm:h-[72px] lg:h-[84px]">
          {/* Logo */}
          <Link to="/" className="relative z-10 flex items-center gap-3 flex-shrink-0" aria-label="CENTRAL IMMOBILIER - Accueil">
            <BrandMark light={transparent} />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-7 xl:gap-8" aria-label="Navigation principale">
            {NAV_LINKS.map((link) => (
              <DesktopNavLink
                key={link.to}
                to={link.to}
                label={link.label}
                light={transparent}
              />
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-5 flex-shrink-0">
            <a
              href={`tel:${phone.replace(/\s/g, '')}`}
              className={cn(
                'inline-flex items-center gap-2 text-sm font-medium transition-colors',
                transparent ? 'text-white/90 hover:text-white' : 'text-navy-900 hover:text-navy-700'
              )}
            >
              <Phone size={15} className={transparent ? 'text-white/70' : 'text-sand-500'} />
              <span className="hidden xl:inline">{phone}</span>
            </a>
            <Link
              to="/contact"
              className={cn(
                'inline-flex items-center gap-2 px-5 py-3 text-[11px] font-semibold tracking-[0.14em] uppercase border transition-all duration-200 rounded-[2px]',
                transparent
                  ? 'border-white/60 text-white hover:bg-white hover:text-navy-900'
                  : 'border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white'
              )}
            >
              Nous contacter
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className={cn(
              'lg:hidden relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-[2px] transition-colors',
              transparent ? 'text-white hover:bg-white/10' : 'text-navy-900 hover:bg-sand-100'
            )}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-sand-200 bg-white"
          >
            <div className="container-page py-5 pb-8 overflow-y-auto max-h-[calc(100dvh-64px)] sm:max-h-[calc(100dvh-72px)]">
              <nav className="flex flex-col" aria-label="Navigation mobile">
                {NAV_LINKS.map((link, index) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, delay: 0.03 + index * 0.035, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <MobileNavLink to={link.to} label={link.label} />
                  </motion.div>
                ))}
              </nav>
              <motion.div
                className="mt-8 flex flex-col gap-3 border-t border-sand-200 pt-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <a
                  href={`tel:${phone.replace(/\s/g, '')}`}
                  className="inline-flex items-center gap-3 text-navy-900 font-medium py-2"
                >
                  <span className="flex h-10 w-10 items-center justify-center bg-sand-100 text-navy-900">
                    <Phone size={17} />
                  </span>
                  {phone}
                </a>
                <Link to="/contact" className="btn-primary w-full mt-2">
                  Nous contacter
                  <ArrowRight size={16} />
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function DesktopNavLink({ to, label, light }: { to: string; label: string; light: boolean }) {
  const location = useLocation();
  const isActive = isNavActive(to, location.pathname, location.search);

  return (
    <NavLink
      to={to}
      className={cn(
        'group relative py-2 text-[13px] font-medium tracking-[0.01em] transition-colors duration-200',
        light
          ? isActive
            ? 'text-white'
            : 'text-white/78 hover:text-white'
          : isActive
            ? 'text-navy-900'
            : 'text-sand-600 hover:text-navy-900'
      )}
    >
      {label}
      <span
        className={cn(
          'absolute -bottom-0.5 left-0 h-px w-full origin-left transition-transform duration-300 ease-out',
          light ? 'bg-white' : 'bg-navy-900',
          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
        )}
      />
    </NavLink>
  );
}

function MobileNavLink({ to, label }: { to: string; label: string }) {
  const location = useLocation();
  const isActive = isNavActive(to, location.pathname, location.search);
  return (
    <NavLink
      to={to}
      className={cn(
        'flex items-center justify-between py-3.5 text-[15px] border-b border-sand-100 transition-colors',
        isActive ? 'text-navy-900 font-semibold' : 'text-sand-700'
      )}
    >
      <span>{label}</span>
      {isActive && <span className="h-1.5 w-1.5 rounded-full bg-navy-900" />}
    </NavLink>
  );
}

function isNavActive(to: string, pathname: string, search: string): boolean {
  if (to === '/') return pathname === '/';
  const [toPath, toQuery] = to.split('?');
  if (toQuery) {
    return pathname === toPath && search === `?${toQuery}`;
  }
  if (toPath === '/biens') {
    // "Nos biens" is active on /biens without transaction filter, or on detail pages
    if (pathname.startsWith('/biens/')) return true;
    if (pathname === '/biens') {
      const params = new URLSearchParams(search);
      return !params.get('transaction');
    }
    return false;
  }
  return pathname === toPath || pathname.startsWith(toPath + '/');
}

function BrandMark({ light }: { light: boolean }) {
  return (
    <img
      src="/central-immobilier-logo.png"
      alt="CENTRAL IMMOBILIER"
      className="h-10 sm:h-[52px] lg:h-[60px] w-auto select-none transition-[filter,opacity] duration-300"
      style={{
        filter: light
          ? 'drop-shadow(0 1px 10px rgba(0,0,0,0.18))'
          : 'brightness(0) saturate(100%) invert(11%) sepia(52%) saturate(686%) hue-rotate(173deg) brightness(94%) contrast(95%)',
      }}
      draggable={false}
      decoding="async"
      fetchPriority="high"
    />
  );
}
