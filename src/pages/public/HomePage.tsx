import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Search,
  Building2,
  KeyRound,
  ShieldCheck,
  Handshake,
  Clock3,
  ChevronRight,
  ChevronLeft,
  Phone,
} from 'lucide-react';
import { Seo } from '@/components/seo/Seo';
import { buildBreadcrumbSchema, buildOrganizationSchema, buildWebPageSchema, buildWebsiteSchema } from '@/lib/seo';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { Property } from '@/types';
import { CATEGORIES, CITIES, TRANSACTION_TYPES } from '@/lib/constants';
import { formatPrice, formatSurface, propertyLocation, cn } from '@/lib/format';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';

const HERO_SLIDES = [
  {
    src: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=2000&auto=format&fit=crop',
    alt: 'Villa de luxe moderne avec piscine en Tunisie',
    position: 'center 45%',
  },
  {
    src: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2000&auto=format&fit=crop',
    alt: 'Architecture immobilière de luxe contemporaine',
    position: 'center 50%',
  },
  {
    src: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=2000&auto=format&fit=crop',
    alt: 'Salon élégant dans une propriété haut de gamme',
    position: 'center 55%',
  },
  {
    src: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=2000&auto=format&fit=crop',
    alt: 'Maison moderne avec jardin en Tunisie',
    position: 'center 48%',
  },
  {
    src: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=2000&auto=format&fit=crop',
    alt: 'Appartement moderne et lumineux',
    position: 'center 50%',
  },
];

const CATEGORY_IMAGES: Record<string, string> = {
  appartement:
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1200&auto=format&fit=crop',
  villa:
    'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1200&auto=format&fit=crop',
  duplex_triplex:
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop',
  bureau:
    'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop',
  depot:
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=1200&auto=format&fit=crop',
  local_commercial:
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1200&auto=format&fit=crop',
  local_industriel:
    'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?q=80&w=1200&auto=format&fit=crop',
  terrain_agricole:
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop',
  terrain_constructible:
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop',
};

export function HomePage() {
  const { settings } = useSiteSettings();
  const [featured, setFeatured] = useState<Property[]>([]);
  const [latest, setLatest] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!supabaseConfigured) {
        setLoading(false);
        return;
      }
      try {
        const [featuredRes, latestRes] = await Promise.all([
          supabase
            .from('properties')
            .select('*, property_images(*)')
            .eq('publication_status', 'published')
            .eq('availability_status', 'available')
            .eq('is_featured', true)
            .order('created_at', { ascending: false })
            .limit(3),
          supabase
            .from('properties')
            .select('*, property_images(*)')
            .eq('publication_status', 'published')
            .eq('availability_status', 'available')
            .order('created_at', { ascending: false })
            .limit(6),
        ]);

        if (cancelled) return;
        if (!featuredRes.error && featuredRes.data) setFeatured(featuredRes.data as Property[]);
        if (!latestRes.error && latestRes.data) setLatest(latestRes.data as Property[]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const seoDescription =
    "CENTRAL IMMOBILIER, agence immobilière en Tunisie. Découvrez des appartements, villas, bureaux, locaux et terrains à vendre ou à louer à Tunis et partout en Tunisie.";

  return (
    <>
      <Seo
        title="Agence immobilière en Tunisie — Vente et location à Tunis"
        description={seoDescription}
        canonical="/"
        keywords="agence immobilière Tunisie, agence immobilière Tunis, immobilier Tunis, appartement à vendre Tunis, appartement à louer Tunis, villa à vendre Tunisie, terrain à vendre Tunisie"
        structuredData={[
          buildOrganizationSchema(settings),
          buildWebsiteSchema(),
          buildWebPageSchema({
            name: 'Agence immobilière en Tunisie — CENTRAL IMMOBILIER',
            description: seoDescription,
            path: '/',
            type: 'WebPage',
          }),
          buildBreadcrumbSchema([{ name: 'Accueil', path: '/' }]),
        ]}
      />

      <Hero settings={settings} />
      <TrustBar />
      <FeaturedSection properties={featured} loading={loading} />
      <CategoriesSection />
      <WhyChooseUsSection />
      <LatestSection properties={latest} loading={loading} />
      <ZonesSection />
      <AboutTeaser />
      <ContactCta />
    </>
  );
}

function Hero({ settings }: { settings: { hero_title: string; hero_subtitle: string; phone: string } }) {
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [navKey, setNavKey] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const timerRef = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const slideCount = HERO_SLIDES.length;

  const goTo = useCallback((index: number) => {
    setCurrentSlide((index + slideCount) % slideCount);
    setNavKey((k) => k + 1);
  }, [slideCount]);

  const next = useCallback(() => goTo(currentSlide + 1), [currentSlide, goTo]);
  const prev = useCallback(() => goTo(currentSlide - 1), [currentSlide, goTo]);

  useEffect(() => {
    if (isPaused || reducedMotion) return;
    timerRef.current = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setCurrentSlide((i) => (i + 1) % slideCount);
      }
    }, 5000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isPaused, reducedMotion, slideCount, navKey]);

  // Preload next slide image
  useEffect(() => {
    const nextIndex = (currentSlide + 1) % slideCount;
    const img = new Image();
    img.src = HERO_SLIDES[nextIndex].src;
  }, [currentSlide, slideCount]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (transaction) params.set('transaction', transaction);
    if (category) params.set('category', category);
    if (city) params.set('city', city);
    const qs = params.toString();
    navigate(`/biens${qs ? `?${qs}` : ''}`);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  return (
    <section
      className="relative min-h-[92vh] lg:min-h-[96vh] flex items-end overflow-hidden bg-navy-900"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
      aria-label="Sélection de biens immobiliers"
    >
      {/* Slides */}
      <div className="absolute inset-0" aria-live="off">
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={slide.src}
            className={cn(
              'absolute inset-0',
              reducedMotion ? 'transition-none' : 'transition-opacity duration-[1200ms] ease-in-out',
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            )}
            aria-hidden={index !== currentSlide}
          >
            <img
              src={slide.src}
              alt={slide.alt}
              className={cn(
                'h-full w-full object-cover',
                reducedMotion ? 'transition-none' : 'transition-transform duration-[7000ms] ease-out',
                !reducedMotion && index === currentSlide ? 'scale-[1.06]' : 'scale-100'
              )}
              style={{ objectPosition: slide.position }}
              fetchPriority={index === 0 ? 'high' : 'auto'}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
            />
          </div>
        ))}
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/78 via-navy-950/52 to-navy-950/18" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-navy-950/20" />
      </div>

      {/* Side arrows */}
      <div className="pointer-events-none absolute inset-x-0 top-[34%] sm:top-[40%] z-20 flex items-center justify-between px-3 sm:px-4 lg:px-6">
        <button
          type="button"
          onClick={prev}
          className="pointer-events-auto inline-flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/30 bg-navy-950/20 text-white backdrop-blur-sm transition-all duration-200 hover:bg-white hover:text-navy-900 hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          aria-label="Photo précédente"
        >
          <ChevronLeft size={20} className="sm:hidden" />
          <ChevronLeft size={22} className="hidden sm:block" />
        </button>
        <button
          type="button"
          onClick={next}
          className="pointer-events-auto inline-flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/30 bg-navy-950/20 text-white backdrop-blur-sm transition-all duration-200 hover:bg-white hover:text-navy-900 hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          aria-label="Photo suivante"
        >
          <ChevronRight size={20} className="sm:hidden" />
          <ChevronRight size={22} className="hidden sm:block" />
        </button>
      </div>

      <div className="relative z-10 container-page pt-32 pb-10 sm:pb-14 lg:pt-40 lg:pb-16 w-full">
        <div className="max-w-3xl">
          <motion.p
            className="eyebrow eyebrow-light"
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            Agence immobilière en Tunisie
          </motion.p>
          <motion.h1
            className="mt-6 font-serif text-[2.4rem] leading-[1.06] tracking-[-0.01em] text-white sm:text-6xl lg:text-[4.5rem] xl:text-[5rem]"
            initial={reducedMotion ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            TROUVEZ VOTRE BIEN IDÉAL
          </motion.h1>
          <motion.p
            className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/78 sm:text-lg"
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            Découvrez notre sélection de biens immobiliers en Tunisie.
          </motion.p>
          <motion.div
            className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center"
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link to="/biens" className="btn-light group/cta">
              <span>DÉCOUVRIR NOS BIENS</span>
              <ArrowRight size={16} className="transition-transform duration-300 group-hover/cta:translate-x-1" />
            </Link>
            <Link to="/confier-mon-bien" className="btn-ghost-light">
              CONFIER MON BIEN
            </Link>
          </motion.div>
        </div>

        {/* Carousel pagination */}
        <motion.div
          className="mt-8 flex items-center gap-4"
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center gap-2.5" aria-label="Navigation du carrousel">
            {HERO_SLIDES.map((slide, index) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Afficher la photo ${index + 1}`}
                aria-current={index === currentSlide ? 'true' : undefined}
                className={cn(
                  'h-[3px] rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70',
                  index === currentSlide ? 'w-10 bg-white' : 'w-5 bg-white/40 hover:bg-white/70'
                )}
              />
            ))}
          </div>
          <span className="text-[11px] font-medium tracking-[0.18em] text-white/60 tabular-nums">
            {String(currentSlide + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
          </span>
        </motion.div>

        {/* Search bar */}
        <motion.div
          className="mt-10 lg:mt-14 bg-white shadow-lift rounded-[2px] p-4 sm:p-5 lg:p-6 max-w-5xl"
          initial={reducedMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.82, ease: [0.22, 1, 0.36, 1] }}
        >
          <form onSubmit={onSearch} className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
            <div>
              <label htmlFor="hero-transaction" className="input-label">
                Transaction
              </label>
              <select
                id="hero-transaction"
                className="input-field"
                value={transaction}
                onChange={(e) => setTransaction(e.target.value)}
              >
                <option value="">Vente & Location</option>
                {TRANSACTION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="hero-category" className="input-label">
                Type de bien
              </label>
              <select
                id="hero-category"
                className="input-field"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Tous les types</option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="hero-city" className="input-label">
                Ville
              </label>
              <select
                id="hero-city"
                className="input-field"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                <option value="">Toutes les villes</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary w-full lg:w-auto lg:min-w-[170px]">
              <Search size={16} />
              Rechercher
            </button>
          </form>
        </motion.div>
      </div>

    </section>
  );
}

function TrustBar() {
  const items = [
    { icon: ShieldCheck, label: 'Accompagnement de confiance' },
    { icon: Building2, label: 'Biens résidentiels & professionnels' },
    { icon: MapPin, label: 'Présence sur toute la Tunisie' },
    { icon: Handshake, label: 'Service personnalisé' },
  ];
  return (
    <div className="bg-white border-b border-sand-200">
      <div className="container-page py-6 lg:py-7">
        <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8" stagger={0.08}>
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.label} y={16} duration={0.6}>
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-sand-100 text-navy-900">
                    <Icon size={20} strokeWidth={1.4} />
                  </div>
                  <p className="text-sm font-medium text-navy-900 leading-snug">{item.label}</p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </div>
  );
}

function FeaturedSection({ properties, loading }: { properties: Property[]; loading: boolean }) {
  const hasItems = properties.length > 0;
  return (
    <section className="section-pad bg-sand-50">
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-12 lg:mb-14">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">Sélection exclusive</p>
            <h2 className="heading-section mt-5 text-3xl sm:text-4xl lg:text-[2.75rem]">
              Des biens choisis avec exigence
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-sand-600 max-w-xl">
              Découvrez notre sélection de propriétés en vente et en location, retenues pour leur qualité, leur emplacement et leur potentiel.
            </p>
          </Reveal>
          <Reveal delay={0.1} y={16}>
            <Link
              to="/biens"
              className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] uppercase text-navy-900 hover:text-navy-700 transition-colors self-start md:self-auto group"
            >
              Voir tous les biens
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : hasItems ? (
          <Stagger className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3" stagger={0.12}>
            {properties.map((p) => (
              <StaggerItem key={p.id} className="h-full">
                <PropertyCard property={p} className="h-full" />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <Reveal>
            <FeaturedEmptyState />
          </Reveal>
        )}
      </div>
    </section>
  );
}

function FeaturedEmptyState() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border border-sand-200 bg-white overflow-hidden">
      <div className="relative min-h-[320px] lg:min-h-[420px]">
        <img
          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1400&auto=format&fit=crop"
          alt="Intérieur raffiné"
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-navy-950/10" />
      </div>
      <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
        <p className="eyebrow">Notre sélection</p>
        <h3 className="mt-5 font-serif text-3xl sm:text-4xl text-navy-900 leading-tight">
          Votre futur bien vous attend.
        </h3>
        <p className="mt-5 text-[16px] leading-relaxed text-sand-600 max-w-md">
          Notre catalogue est en cours de mise à jour. Explorez nos catégories ou contactez-nous pour nous confier votre recherche.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Link to="/contact" className="btn-primary">
            Nous contacter
          </Link>
          <Link to="/confier-mon-bien" className="btn-outline">
            Confier mon bien
          </Link>
        </div>
      </div>
    </div>
  );
}

function CategoriesSection() {
  const display = CATEGORIES.slice(0, 6);
  return (
    <section className="section-pad bg-white">
      <div className="container-page">
        <Reveal className="max-w-2xl mb-12 lg:mb-14">
          <p className="eyebrow">Types de biens</p>
          <h2 className="heading-section mt-5 text-3xl sm:text-4xl lg:text-[2.75rem]">
            Un bien pour chaque projet
          </h2>
          <p className="mt-5 text-[17px] leading-relaxed text-sand-600">
            Que vous recherchiez une résidence, un espace professionnel ou un terrain, nous vous accompagnons dans chaque typologie de bien.
          </p>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
          {display.map((cat) => (
            <StaggerItem key={cat.value} className="h-full">
              <Link
                to={`/biens?category=${cat.value}`}
                className="group relative min-h-[260px] sm:min-h-[300px] h-full overflow-hidden bg-navy-900 flex items-end p-7"
              >
                <img
                  src={CATEGORY_IMAGES[cat.value]}
                  alt={cat.label}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/25 to-navy-950/10 group-hover:from-navy-950/80 transition-colors duration-300" />
                <div className="relative flex items-end justify-between w-full gap-4">
                  <div>
                    <p className="font-serif text-2xl sm:text-[1.7rem] text-white">{cat.label}</p>
                    <p className="mt-2 text-sm text-white/70 inline-flex items-center gap-2">
                      Découvrir
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </p>
                  </div>
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center border border-white/35 text-white transition-all duration-300 group-hover:bg-white group-hover:text-navy-900">
                    <ArrowUpRight size={17} />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-8 flex flex-wrap gap-x-6 gap-y-3" delay={0.1} y={14}>
          {CATEGORIES.slice(6).map((cat) => (
            <Link
              key={cat.value}
              to={`/biens?category=${cat.value}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-navy-900 hover:text-navy-700 border-b border-sand-300 hover:border-navy-900 pb-1 transition-colors"
            >
              {cat.label}
              <ChevronRight size={14} className="text-sand-400" />
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function WhyChooseUsSection() {
  const items = [
    {
      icon: ShieldCheck,
      title: 'Confiance & transparence',
      description:
        'Nous privilégions une relation claire et honnête à chaque étape, de la première visite jusqu’à la signature.',
    },
    {
      icon: Handshake,
      title: 'Accompagnement sur mesure',
      description:
        'Chaque projet est unique. Nous prenons le temps de comprendre vos besoins pour vous proposer les biens les plus pertinents.',
    },
    {
      icon: MapPin,
      title: 'Expertise du marché tunisien',
      description:
        'Une connaissance fine des quartiers, des tendances et des opportunités pour vous guider vers le bon choix.',
    },
    {
      icon: Clock3,
      title: 'Réactivité & disponibilité',
      description:
        'Nous restons joignables et réactifs pour faire avancer votre projet dans les meilleures conditions.',
    },
  ];

  return (
    <section className="section-pad bg-navy-900 text-white overflow-hidden">
      <div className="container-page">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow eyebrow-light">Pourquoi nous choisir</p>
            <h2 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] text-white">
              Une agence qui place votre projet au centre.
            </h2>
            <p className="mt-6 text-[16px] leading-relaxed text-white/68 max-w-md">
              CENTRAL IMMOBILIER vous accompagne avec sérieux et discrétion, que vous souhaitiez acheter, louer ou confier votre bien.
            </p>
            <Link
              to="/a-propos"
              className="mt-9 inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] uppercase text-white border-b border-white/30 pb-1 hover:border-white transition-colors group"
            >
              Découvrir l’agence
              <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <div className="lg:col-span-8">
            <Stagger className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/10 border border-white/10" stagger={0.1}>
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.title} y={18}>
                    <div className="bg-navy-900 p-7 sm:p-8 h-full">
                      <div className="flex h-12 w-12 items-center justify-center border border-white/15 text-gold-400">
                        <Icon size={22} strokeWidth={1.4} />
                      </div>
                      <h3 className="mt-6 font-serif text-2xl text-white">{item.title}</h3>
                      <p className="mt-3 text-[15px] leading-relaxed text-white/65">{item.description}</p>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  );
}

function LatestSection({ properties, loading }: { properties: Property[]; loading: boolean }) {
  const hasItems = properties.length > 0;
  // Don't duplicate featured-only feel: show latest; if same as featured it's fine.
  return (
    <section className="section-pad bg-sand-50">
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-12 lg:mb-14">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">Nos dernières offres</p>
            <h2 className="heading-section mt-5 text-3xl sm:text-4xl lg:text-[2.75rem]">
              Les nouveautés du moment
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-sand-600 max-w-xl">
              Retrouvez les derniers biens ajoutés à notre catalogue, en vente et en location.
            </p>
          </Reveal>
          <Reveal delay={0.1} y={16}>
            <Link
              to="/biens"
              className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] uppercase text-navy-900 hover:text-navy-700 transition-colors self-start md:self-auto group"
            >
              Explorer le catalogue
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : hasItems ? (
          <Stagger className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
            {properties.map((p) => (
              <StaggerItem key={p.id} className="h-full">
                <PropertyCard property={p} className="h-full" />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <Reveal>
            <div className="border border-sand-200 bg-white px-8 py-14 text-center">
              <p className="font-serif text-2xl text-navy-900">De nouveaux biens arrivent bientôt.</p>
              <p className="mt-3 text-sand-600 max-w-md mx-auto">
                Notre équipe prépare de nouvelles opportunités. Contactez-nous pour être informé en priorité.
              </p>
              <Link to="/contact" className="btn-primary mt-7">
                Être recontacté
              </Link>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

function AboutTeaser() {
  return (
    <section className="bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[560px]">
        <Reveal className="relative min-h-[360px] lg:min-h-full overflow-hidden" x={-24} y={0} duration={0.9}>
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1400&auto=format&fit=crop"
            alt="Intérieur élégant"
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-navy-950/5" />
          <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 bg-white/95 backdrop-blur px-6 py-5 max-w-[280px] shadow-soft">
            <p className="font-serif text-3xl text-navy-900">CENTRAL</p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.3em] uppercase text-sand-500">
              Immobilier
            </p>
            <p className="mt-4 text-sm text-sand-600 leading-relaxed">
              L'immobilier en Tunisie, avec exigence et proximité.
            </p>
          </div>
        </Reveal>
        <div className="flex items-center">
          <Reveal className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 py-14 lg:py-20 max-w-2xl" delay={0.1}>
            <p className="eyebrow">À propos de l'agence</p>
            <h2 className="heading-section mt-5 text-3xl sm:text-4xl lg:text-[2.75rem]">
              Un partenaire immobilier de confiance en Tunisie.
            </h2>
            <p className="mt-6 text-[17px] leading-relaxed text-sand-600">
              CENTRAL IMMOBILIER accompagne les particuliers et les professionnels dans leurs projets de vente, d'achat et de location. Notre approche repose sur l'écoute, la rigueur et une connaissance précise du marché local.
            </p>
            <p className="mt-4 text-[17px] leading-relaxed text-sand-600">
              De la recherche du bien idéal à la mise en valeur de votre propriété, nous vous offrons un accompagnement complet et personnalisé.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link to="/a-propos" className="btn-primary">
                En savoir plus
              </Link>
              <Link to="/confier-mon-bien" className="btn-outline">
                Confier mon bien
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ZonesSection() {
  const zones = [
    { label: 'Tunis', to: '/biens?city=Tunis' },
    { label: 'La Marsa', to: '/biens?city=La+Marsa' },
    { label: 'Carthage', to: '/biens?city=Carthage' },
    { label: 'Sidi Bou Saïd', to: '/biens?city=Sidi+Bou+Sa%C3%AFd' },
    { label: 'Les Berges du Lac', to: '/biens?city=Les+Berges+du+Lac' },
    { label: 'Ariana', to: '/biens?city=Ariana' },
    { label: 'La Soukra', to: '/biens?city=Soukra' },
    { label: 'El Menzah', to: '/biens?city=Menzah' },
    { label: 'Ennasr', to: '/biens?city=Ennasr' },
    { label: 'Gammarth', to: '/biens?city=Gammarth' },
    { label: 'Hammamet', to: '/biens?city=Hammamet' },
    { label: 'Sousse', to: '/biens?city=Sousse' },
  ];

  const intents = [
    { label: 'Appartement à vendre à Tunis', to: '/biens?transaction=vente&category=appartement&city=Tunis' },
    { label: 'Appartement à louer à Tunis', to: '/biens?transaction=location&category=appartement&city=Tunis' },
    { label: 'Villa à vendre en Tunisie', to: '/biens?transaction=vente&category=villa' },
    { label: 'Villa à louer à Tunis', to: '/biens?transaction=location&category=villa&city=Tunis' },
    { label: 'Bureau à louer à Tunis', to: '/biens?transaction=location&category=bureau&city=Tunis' },
    { label: 'Local commercial à louer', to: '/biens?transaction=location&category=local_commercial' },
    { label: 'Terrain à vendre en Tunisie', to: '/biens?transaction=vente&category=terrain_constructible' },
  ];

  return (
    <section className="section-pad bg-white border-t border-sand-200">
      <div className="container-page">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">Immobilier en Tunisie</p>
            <h2 className="heading-section mt-5 text-3xl sm:text-4xl lg:text-[2.75rem]">
              Présents sur les secteurs les plus recherchés.
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-sand-600 max-w-xl">
              CENTRAL IMMOBILIER accompagne vos projets d'achat, de vente et de location à Tunis et dans les principales villes de Tunisie. Notre équipe vous oriente avec une connaissance concrète du marché local.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {zones.map((zone) => (
                <Link
                  key={zone.label}
                  to={zone.to}
                  className="inline-flex items-center px-4 py-2 border border-sand-200 bg-sand-50 text-[13px] text-navy-900 hover:border-navy-900 hover:bg-white transition-colors"
                >
                  {zone.label}
                </Link>
              ))}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.1}>
            <div className="bg-sand-50 border border-sand-200 p-7 sm:p-8 lg:p-10 h-full">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-sand-500">
                Recherches fréquentes
              </p>
              <h3 className="mt-4 font-serif text-2xl sm:text-3xl text-navy-900 leading-snug">
                Trouvez le bien qui correspond à votre projet
              </h3>
              <ul className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                {intents.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-start gap-2 text-[15px] text-sand-700 hover:text-navy-900 transition-colors"
                    >
                      <ArrowRight size={15} className="mt-1 flex-shrink-0 text-gold-500 transition-transform duration-200 group-hover:translate-x-0.5" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-sm text-sand-500 leading-relaxed">
                Vous recherchez un bien dans un autre secteur ? Consultez notre catalogue complet ou contactez notre équipe pour une recherche personnalisée.
              </p>
              <Link to="/biens" className="btn-outline mt-6">
                Voir tous les biens
                <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ContactCta() {
  const { settings } = useSiteSettings();
  return (
    <section className="relative py-20 lg:py-28 overflow-hidden bg-navy-900">
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1800&auto=format&fit=crop"
          alt="Propriété moderne"
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-navy-950/72" />
      </div>
      <div className="relative container-page">
        <Reveal className="max-w-2xl">
          <p className="eyebrow eyebrow-light">Parlons de votre projet</p>
          <h2 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-5xl leading-tight text-white">
            Vous avez un projet immobilier ?
          </h2>
          <p className="mt-6 text-[17px] leading-relaxed text-white/75 max-w-xl">
            Que vous souhaitiez acheter, louer ou vendre un bien, notre équipe est à votre écoute pour vous accompagner avec professionnalisme.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <Link to="/contact" className="btn-light group/cta">
              <span>Prendre contact</span>
              <ArrowRight size={16} className="transition-transform duration-300 group-hover/cta:translate-x-1" />
            </Link>
            <a
              href={`tel:${settings.phone.replace(/\s/g, '')}`}
              className="btn-ghost-light"
            >
              <Phone size={16} />
              {settings.phone}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
