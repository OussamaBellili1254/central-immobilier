import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ArrowUpRight } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { CATEGORIES } from '@/lib/constants';
import { getWhatsAppLink } from '@/lib/format';

const NAV = [
  { label: 'Accueil', to: '/' },
  { label: 'Nos biens', to: '/biens' },
  { label: 'Vente', to: '/biens?transaction=vente' },
  { label: 'Location', to: '/biens?transaction=location' },
  { label: 'Confier mon bien', to: '/confier-mon-bien' },
  { label: 'À propos', to: '/a-propos' },
  { label: 'Contact', to: '/contact' },
];

export function Footer() {
  const { settings } = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-white">
      <div className="container-page pt-16 pb-10 lg:pt-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex" aria-label="CENTRAL IMMOBILIER - Accueil">
              <img
                src="/central-immobilier-logo.png"
                alt="CENTRAL IMMOBILIER"
                className="h-14 sm:h-16 w-auto select-none"
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </Link>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/68">
              {settings.description ||
                "Agence immobilière en Tunisie. Nous accompagnons vos projets de vente, d'achat et de location avec rigueur et discrétion."}
            </p>
            <div className="mt-7 flex items-center gap-3">
              {settings.facebook_url && (
                <SocialLink href={settings.facebook_url} label="Facebook">
                  <FacebookIcon />
                </SocialLink>
              )}
              {settings.instagram_url && (
                <SocialLink href={settings.instagram_url} label="Instagram">
                  <InstagramIcon />
                </SocialLink>
              )}
              {settings.linkedin_url && (
                <SocialLink href={settings.linkedin_url} label="LinkedIn">
                  <LinkedInIcon />
                </SocialLink>
              )}
              {!settings.facebook_url && !settings.instagram_url && !settings.linkedin_url && (
                <>
                  <span className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-white/40">
                    <FacebookIcon />
                  </span>
                  <span className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-white/40">
                    <InstagramIcon />
                  </span>
                  <span className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-white/40">
                    <LinkedInIcon />
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-white/50 mb-5">
              Navigation
            </h4>
            <ul className="space-y-3">
              {NAV.map((item) => (
                <li key={item.to + item.label}>
                  <Link
                    to={item.to}
                    className="text-[15px] text-white/75 hover:text-white transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-white/50 mb-5">
              Nos biens
            </h4>
            <ul className="space-y-3">
              {CATEGORIES.slice(0, 7).map((cat) => (
                <li key={cat.value}>
                  <Link
                    to={`/biens?category=${cat.value}`}
                    className="text-[15px] text-white/75 hover:text-white transition-colors duration-200"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/biens"
                  className="inline-flex items-center gap-1.5 text-[14px] text-gold-400 hover:text-gold-100 transition-colors duration-200 mt-1"
                >
                  Voir tous les biens
                  <ArrowUpRight size={14} />
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-white/50 mb-5">
              Contact
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={17} className="mt-0.5 flex-shrink-0 text-gold-400" />
                <span className="text-[15px] text-white/75 leading-relaxed">
                  {settings.address}
                  {settings.city && settings.city !== settings.address ? `, ${settings.city}` : ''}
                </span>
              </li>
              <li>
                <a
                  href={`tel:${settings.phone.replace(/\s/g, '')}`}
                  className="flex items-start gap-3 text-[15px] text-white/75 hover:text-white transition-colors"
                >
                  <Phone size={17} className="mt-0.5 flex-shrink-0 text-gold-400" />
                  <span>{settings.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-start gap-3 text-[15px] text-white/75 hover:text-white transition-colors break-all"
                >
                  <Mail size={17} className="mt-0.5 flex-shrink-0 text-gold-400" />
                  <span>{settings.email}</span>
                </a>
              </li>
            </ul>
            {settings.whatsapp && (
              <a
                href={getWhatsAppLink(settings.whatsapp, 'Bonjour CENTRAL IMMOBILIER, je souhaite avoir plus d\'informations.')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 border border-white/25 px-5 py-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-white hover:bg-white hover:text-navy-900 transition-all duration-200"
              >
                WhatsApp
                <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-white/40">
            © {year} {settings.agency_name}. Tous droits réservés.
          </p>
          <div className="flex items-center gap-6 text-[13px] text-white/40">
            <span>Tunisie</span>
            <Link to="/admin/login" className="hover:text-white/70 transition-colors">
              Espace administrateur
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-white/75 hover:bg-white hover:text-navy-900 hover:border-white transition-all duration-200"
    >
      {children}
    </a>
  );
}

function FacebookIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12.06C22 6.504 17.523 2 12 2S2 6.504 2 12.06c0 5.022 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.522 1.492-3.916 3.777-3.916 1.094 0 2.238.197 2.238.197v2.476h-1.26c-1.243 0-1.63.776-1.63 1.572v1.886h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.918 8.437-9.94Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 2C4.243 2 2 4.243 2 7v10c0 2.757 2.243 5 5 5h10c2.757 0 5-2.243 5-5V7c0-2.757-2.243-5-5-5H7Zm0 2h10c1.654 0 3 1.346 3 3v10c0 1.654-1.346 3-3 3H7c-1.654 0-3-1.346-3-3V7c0-1.654 1.346-3 3-3Zm10.5 1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.94 8.5A1.56 1.56 0 1 0 6.94 5.38a1.56 1.56 0 0 0 0 3.12ZM5.6 9.75h2.68V19H5.6V9.75ZM9.99 9.75h2.57v1.26h.04c.36-.68 1.24-1.4 2.55-1.4 2.73 0 3.23 1.8 3.23 4.14V19h-2.68v-4.66c0-1.11-.02-2.54-1.55-2.54-1.56 0-1.8 1.21-1.8 2.46V19H9.99V9.75Z" />
    </svg>
  );
}
