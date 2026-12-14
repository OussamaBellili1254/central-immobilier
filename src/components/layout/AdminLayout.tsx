import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  MessageSquare,
  Settings,
  LogOut,
  Plus,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Seo } from '@/components/seo/Seo';
import { cn } from '@/lib/format';

const NAV_ITEMS = [
  { label: 'Tableau de bord', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Biens', to: '/admin/biens', icon: Building2, end: false },
  { label: 'Demandes', to: '/admin/demandes', icon: MessageSquare, end: false },
  { label: 'Paramètres', to: '/admin/parametres', icon: Settings, end: false },
];

export function AdminLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-navy-900">
      <Seo title="Administration" description="Espace d'administration CENTRAL IMMOBILIER." noindex />
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-[280px] lg:flex-col bg-navy-950 text-white">
        <div className="px-7 py-7 border-b border-white/10">
          <Link to="/" className="inline-flex flex-col leading-none">
            <span className="font-serif text-[26px] font-semibold tracking-[0.08em] text-white">CENTRAL</span>
            <span className="mt-1.5 text-[10px] font-semibold tracking-[0.36em] uppercase text-white/50">Immobilier</span>
          </Link>
          <p className="mt-5 text-[11px] tracking-[0.16em] uppercase text-white/35">Espace d'administration</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {NAV_ITEMS.map((item) => (
            <SidebarLink key={item.to} {...item} />
          ))}
        </nav>

        <div className="px-4 py-5 border-t border-white/10 space-y-1">
          <Link
            to="/admin/biens/nouveau"
            className="flex items-center gap-3 px-4 py-3 text-[14px] text-white bg-white/10 hover:bg-white/15 transition-colors rounded-[2px]"
          >
            <Plus size={18} />
            <span>Ajouter un bien</span>
          </Link>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3 text-[14px] text-white/70 hover:text-white hover:bg-white/5 transition-colors rounded-[2px]"
          >
            <ExternalLink size={18} />
            <span>Voir le site</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 text-[14px] text-white/70 hover:text-white hover:bg-white/5 transition-colors rounded-[2px]"
          >
            <LogOut size={18} />
            <span>Déconnexion</span>
          </button>
        </div>

        <div className="px-7 py-5 border-t border-white/10">
          <p className="text-sm text-white/85 truncate">{profile?.full_name || 'Administrateur'}</p>
          <p className="text-xs text-white/45 truncate mt-0.5">{profile?.email}</p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-navy-950 text-white safe-top">
        <div className="flex items-center justify-between gap-4 px-4 h-[60px]">
          <Link to="/admin" className="flex flex-col leading-none">
            <span className="font-serif text-[20px] font-semibold tracking-[0.08em] text-white">CENTRAL</span>
            <span className="mt-1 text-[8px] font-semibold tracking-[0.32em] uppercase text-white/50">Immobilier</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/admin/biens/nouveau"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] bg-white/10 text-white"
              aria-label="Ajouter un bien"
            >
              <Plus size={20} />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-white hover:bg-white/10"
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-navy-950 px-4 py-4">
            <p className="px-3 pb-3 text-xs text-white/45 truncate">{profile?.email}</p>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-3 text-[15px] rounded-[2px] transition-colors',
                        isActive ? 'bg-white/10 text-white' : 'text-white/75 hover:bg-white/5 hover:text-white'
                      )
                    }
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-3 text-[15px] rounded-[2px] text-white/75 hover:bg-white/5 hover:text-white"
              >
                <ExternalLink size={18} />
                <span>Voir le site</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-3 py-3 text-[15px] rounded-[2px] text-white/75 hover:bg-white/5 hover:text-white"
              >
                <LogOut size={18} />
                <span>Déconnexion</span>
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Main */}
      <div className="lg:pl-[280px]">
        <div className="hidden lg:flex items-center justify-between gap-6 px-8 py-6 bg-white border-b border-sand-200">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-sand-500">Administration</p>
            <h1 className="mt-1 font-serif text-3xl text-navy-900">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">
              <ExternalLink size={15} />
              Voir le site
            </Link>
            <Link to="/admin/biens/nouveau" className="btn-primary btn-sm">
              <Plus size={15} />
              Nouveau bien
            </Link>
          </div>
        </div>

        <main className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 pb-28 lg:pb-8">
          <div className="lg:hidden mb-5">
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-sand-500">Administration</p>
            <h1 className="mt-1 font-serif text-[1.75rem] text-navy-900 leading-tight">{pageTitle}</h1>
          </div>
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-sand-200 safe-bottom">
        <div className="grid grid-cols-5">
          {NAV_ITEMS.slice(0, 2).map((item) => (
            <MobileNavItem key={item.to} {...item} />
          ))}
          <Link
            to="/admin/biens/nouveau"
            className="flex flex-col items-center justify-center gap-1 py-2.5 text-navy-900"
            aria-label="Ajouter un bien"
          >
            <span className="flex h-10 w-10 items-center justify-center bg-navy-900 text-white rounded-full -mt-5 border-4 border-[#F6F5F2] shadow-soft">
              <Plus size={20} />
            </span>
            <span className="text-[10px] font-medium text-sand-500">Ajouter</span>
          </Link>
          {NAV_ITEMS.slice(2).map((item) => (
            <MobileNavItem key={item.to} {...item} />
          ))}
        </div>
      </nav>
    </div>
  );
}

function SidebarLink({
  to,
  label,
  icon: Icon,
  end,
}: {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center justify-between gap-3 px-4 py-3 text-[14px] rounded-[2px] transition-colors',
          isActive ? 'bg-white/12 text-white' : 'text-white/68 hover:text-white hover:bg-white/5'
        )
      }
    >
      <span className="flex items-center gap-3">
        <Icon size={18} />
        <span>{label}</span>
      </span>
      <ChevronRight size={14} className="opacity-30" />
    </NavLink>
  );
}

function MobileNavItem({
  to,
  label,
  icon: Icon,
  end,
}: {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex flex-col items-center justify-center gap-1 py-2.5 min-h-[64px] transition-colors',
          isActive ? 'text-navy-900' : 'text-sand-500'
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={20} strokeWidth={isActive ? 1.8 : 1.5} />
          <span className={cn('text-[10px]', isActive ? 'font-semibold' : 'font-medium')}>
            {label === 'Tableau de bord' ? 'Accueil' : label}
          </span>
        </>
      )}
    </NavLink>
  );
}

function getPageTitle(pathname: string): string {
  if (pathname === '/admin') return 'Tableau de bord';
  if (pathname === '/admin/biens/nouveau') return 'Nouveau bien';
  if (pathname.startsWith('/admin/biens/') && pathname.endsWith('/modifier')) return 'Modifier le bien';
  if (pathname === '/admin/biens') return 'Biens';
  if (pathname === '/admin/demandes') return 'Demandes';
  if (pathname === '/admin/parametres') return 'Paramètres';
  return 'Administration';
}
