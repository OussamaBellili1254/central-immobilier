import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize,
  Building2,
  Layers,
  Car,
  ArrowUpDown,
  Sofa,
  Trees,
  Sun,
  Waves,
  Flame,
  Snowflake,
  Phone,
  Mail,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  Share2,
  ArrowLeft,
} from 'lucide-react';
import { Seo } from '@/components/seo/Seo';
import { buildBreadcrumbSchema, buildPropertySchema } from '@/lib/seo';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import type { Property } from '@/types';
import {
  CATEGORY_MAP,
  TRANSACTION_LABEL,
  AVAILABILITY_LABEL,
  PROPERTY_FEATURES,
} from '@/lib/constants';
import {
  formatPrice,
  formatSurface,
  propertyLocation,
  getWhatsAppLink,
  getTelLink,
  getMailtoLink,
  cn,
} from '@/lib/format';
import { PropertyCard } from '@/components/property/PropertyCard';
import { pickCoverImage } from '@/components/property/PropertyCard';
import { PropertyPhotoWatermark } from '@/components/ui/PropertyPhotoWatermark';
import { ProtectedImage } from '@/components/ui/ProtectedImage';
import { getProtectedImageUrl } from '@/lib/supabase';
import { Reveal } from '@/components/motion/reveal';
import { PageLoader } from '@/components/ui/Spinner';

export function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useSiteSettings();
  const [property, setProperty] = useState<Property | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!slug || !supabaseConfigured) {
        setLoading(false);
        if (!slug) setNotFound(true);
        return;
      }
      setLoading(true);
      setNotFound(false);
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*, property_images(*)')
          .eq('slug', slug)
          .maybeSingle();

        if (cancelled) return;
        if (error || !data) {
          setNotFound(true);
          setProperty(null);
          return;
        }

        const p = data as Property;
        // Only show published properties publicly
        if (p.publication_status !== 'published') {
          setNotFound(true);
          setProperty(null);
          return;
        }

        setProperty(p);

        // Similar properties
        const { data: simData } = await supabase
          .from('properties')
          .select('*, property_images(*)')
          .eq('publication_status', 'published')
          .eq('availability_status', 'available')
          .eq('category', p.category)
          .neq('id', p.id)
          .order('created_at', { ascending: false })
          .limit(3);

        if (!cancelled && simData) setSimilar(simData as Property[]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <PageLoader label="Chargement du bien…" />
      </div>
    );
  }

  if (notFound || !property) {
    return <PropertyNotFound />;
  }

  return <PropertyDetailContent property={property} similar={similar} settings={settings} />;
}

function PropertyDetailContent({
  property: p,
  similar,
  settings,
}: {
  property: Property;
  similar: Property[];
  settings: ReturnType<typeof useSiteSettings>['settings'];
}) {
  const images = useMemo(() => {
    const list = [...(p.property_images || [])];
    list.sort((a, b) => {
      if (a.is_cover && !b.is_cover) return -1;
      if (!a.is_cover && b.is_cover) return 1;
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    });
    return list.map((img) => ({
      id: img.id,
      url: getProtectedImageUrl(img.url, 'gallery'),
      originalUrl: img.url,
      thumbUrl: getProtectedImageUrl(img.url, 'thumb'),
      fullUrl: getProtectedImageUrl(img.url, 'full'),
    }));
  }, [p.property_images]);

  const categoryLabel = CATEGORY_MAP[p.category]?.singular || p.category;
  const location = propertyLocation(p.city, p.neighborhood);
  const isAvailable = p.availability_status === 'available';
  const coverUrl = images[0]?.url || (pickCoverImage(p) ? getProtectedImageUrl(pickCoverImage(p) as string, 'gallery') : undefined);

  const whatsappMessage = `Bonjour CENTRAL IMMOBILIER, je suis intéressé(e) par le bien "${p.title}" (${location}) à ${formatPrice(p.price, p.transaction_type)}. Pouvez-vous me donner plus d'informations ?`;

  const seoTitle = `${p.title} — ${categoryLabel} ${TRANSACTION_LABEL[p.transaction_type].toLowerCase()} à ${location}`;
  const seoDescriptionParts = [
    `${categoryLabel} ${TRANSACTION_LABEL[p.transaction_type].toLowerCase()} à ${location}`,
    formatPrice(p.price, p.transaction_type),
    p.surface_m2 ? formatSurface(p.surface_m2) : null,
    p.bedrooms != null ? `${p.bedrooms} chambre${p.bedrooms > 1 ? 's' : ''}` : null,
  ].filter(Boolean);
  const seoDescriptionBase = seoDescriptionParts.join(' · ');
  const seoDescription = p.description
    ? `${seoDescriptionBase}. ${p.description.slice(0, 120).trim()}${p.description.length > 120 ? '…' : ''}`
    : `${seoDescriptionBase}. Découvrez ce bien immobilier proposé par CENTRAL IMMOBILIER en Tunisie.`;

  return (
    <>
      <Seo
        title={seoTitle}
        description={seoDescription}
        canonical={`/biens/${p.slug}`}
        image={coverUrl}
        type="article"
        structuredData={[
          buildPropertySchema(p, coverUrl),
          buildBreadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Nos biens', path: '/biens' },
            { name: CATEGORY_MAP[p.category]?.label || p.category, path: `/biens?category=${p.category}` },
            { name: p.title, path: `/biens/${p.slug}` },
          ]),
        ]}
      />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-sand-200">
        <div className="container-page py-4">
          <div className="flex items-center gap-2 text-sm text-sand-500 flex-wrap">
            <Link to="/" className="hover:text-navy-900 transition-colors">Accueil</Link>
            <span className="text-sand-300">/</span>
            <Link to="/biens" className="hover:text-navy-900 transition-colors">Nos biens</Link>
            <span className="text-sand-300">/</span>
            <Link
              to={`/biens?category=${p.category}`}
              className="hover:text-navy-900 transition-colors"
            >
              {CATEGORY_MAP[p.category]?.label || p.category}
            </Link>
            <span className="text-sand-300">/</span>
            <span className="text-navy-900 truncate max-w-[220px] sm:max-w-[360px]">{p.title}</span>
          </div>
        </div>
      </div>

      <section className="bg-sand-50 pb-16 lg:pb-20">
        <div className="container-page pt-6 lg:pt-8">
          <Link
            to="/biens"
            className="inline-flex items-center gap-2 text-sm text-sand-600 hover:text-navy-900 transition-colors mb-6"
          >
            <ArrowLeft size={16} />
            Retour aux biens
          </Link>

          <Reveal y={18} duration={0.8}>
            <Gallery images={images} title={p.title} />
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Main content */}
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-flex items-center bg-navy-900 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-white">
                  {TRANSACTION_LABEL[p.transaction_type]}
                </span>
                <span className="inline-flex items-center bg-sand-100 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-navy-900">
                  {categoryLabel}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase',
                    isAvailable
                      ? 'bg-[#E8F5EE] text-[#1E6B43]'
                      : p.availability_status === 'sold'
                        ? 'bg-[#FBEAE8] text-[#A13D33]'
                        : 'bg-[#F5F0E8] text-[#7A6242]'
                  )}
                >
                  {AVAILABILITY_LABEL[p.availability_status]}
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.8rem] leading-[1.15] text-navy-900">
                {p.title}
              </h1>

              <p className="mt-4 inline-flex items-start gap-2 text-[16px] text-sand-600">
                <MapPin size={18} className="mt-0.5 flex-shrink-0 text-sand-400" />
                <span>{location}</span>
              </p>

              <p className="mt-6 font-serif text-3xl sm:text-4xl text-navy-900">
                {formatPrice(p.price, p.transaction_type)}
              </p>

              {/* Key facts */}
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-px bg-sand-200 border border-sand-200">
                <FactCard icon={Maximize} label="Surface" value={p.surface_m2 ? formatSurface(p.surface_m2) : '—'} />
                <FactCard icon={BedDouble} label="Chambres" value={p.bedrooms != null ? String(p.bedrooms) : '—'} />
                <FactCard icon={Bath} label="Salles de bain" value={p.bathrooms != null ? String(p.bathrooms) : '—'} />
                <FactCard
                  icon={Layers}
                  label="Étage"
                  value={
                    p.floor != null
                      ? p.total_floors != null
                        ? `${p.floor} / ${p.total_floors}`
                        : String(p.floor)
                      : '—'
                  }
                />
              </div>

              {/* Description */}
              <div className="mt-10 pt-10 border-t border-sand-200">
                <h2 className="font-serif text-2xl sm:text-3xl text-navy-900">Description</h2>
                <div className="mt-5 prose-description">
                  {p.description ? (
                    <p>{p.description}</p>
                  ) : (
                    <p className="text-sand-500 italic">
                      Contactez-nous pour obtenir plus d'informations sur ce bien.
                    </p>
                  )}
                </div>
              </div>

              {/* Details */}
              <div className="mt-10 pt-10 border-t border-sand-200">
                <h2 className="font-serif text-2xl sm:text-3xl text-navy-900">Caractéristiques</h2>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4">
                  <DetailRow label="Type de transaction" value={TRANSACTION_LABEL[p.transaction_type]} />
                  <DetailRow label="Catégorie" value={CATEGORY_MAP[p.category]?.label || p.category} />
                  <DetailRow label="Ville" value={p.city} />
                  <DetailRow label="Quartier" value={p.neighborhood || '—'} />
                  <DetailRow label="Adresse" value={p.address || '—'} />
                  <DetailRow label="Surface" value={p.surface_m2 ? formatSurface(p.surface_m2) : '—'} />
                  <DetailRow label="Chambres" value={p.bedrooms != null ? String(p.bedrooms) : '—'} />
                  <DetailRow label="Salles de bain" value={p.bathrooms != null ? String(p.bathrooms) : '—'} />
                  <DetailRow label="Salons" value={p.living_rooms != null ? String(p.living_rooms) : '—'} />
                  <DetailRow label="Étage" value={p.floor != null ? String(p.floor) : '—'} />
                  <DetailRow label="Étages de l'immeuble" value={p.total_floors != null ? String(p.total_floors) : '—'} />
                  <DetailRow label="Disponibilité" value={AVAILABILITY_LABEL[p.availability_status]} />
                </div>
              </div>

              {/* Amenities */}
              <div className="mt-10 pt-10 border-t border-sand-200">
                <h2 className="font-serif text-2xl sm:text-3xl text-navy-900">Équipements & prestations</h2>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PROPERTY_FEATURES.map((feature) => {
                    const active = Boolean(p[feature.key]);
                    return (
                      <div
                        key={feature.key}
                        className={cn(
                          'flex items-center gap-3 px-4 py-3 border',
                          active ? 'border-sand-200 bg-white text-navy-900' : 'border-sand-100 bg-sand-50/50 text-sand-400'
                        )}
                      >
                        <FeatureIcon name={feature.icon} active={active} />
                        <span className={cn('text-sm', active ? 'text-navy-900' : 'text-sand-400 line-through decoration-sand-200')}>
                          {feature.label}
                        </span>
                        {active && <CheckCircle2 size={15} className="ml-auto text-[#3F8A5B] flex-shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-[100px] space-y-6">
                <div className="bg-white border border-sand-200 p-6 sm:p-7">
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-sand-500">
                    Intéressé par ce bien ?
                  </p>
                  <p className="mt-3 font-serif text-2xl text-navy-900 leading-snug">
                    Contactez l'agence
                  </p>
                  <p className="mt-3 text-sm text-sand-600 leading-relaxed">
                    Notre équipe vous répond rapidement pour organiser une visite ou vous fournir plus d'informations.
                  </p>

                  <div className="mt-6 space-y-3">
                    <a
                      href={getTelLink(settings.phone)}
                      className="btn-primary w-full"
                    >
                      <Phone size={16} />
                      Appeler
                    </a>
                    <a
                      href={getWhatsAppLink(settings.whatsapp, whatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2.5 px-7 py-[0.95rem] bg-[#1F6F4A] text-white text-[0.8125rem] font-semibold tracking-[0.06em] uppercase border border-[#1F6F4A] rounded-[2px] hover:bg-[#195C3D] transition-colors min-h-[48px]"
                    >
                      <MessageCircle size={16} />
                      WhatsApp
                    </a>
                    <a
                      href={getMailtoLink(settings.email, `Demande d'information — ${p.title}`)}
                      className="btn-outline w-full"
                    >
                      <Mail size={16} />
                      Envoyer un e-mail
                    </a>
                  </div>

                  <div className="mt-6 pt-5 border-t border-sand-200 space-y-3 text-sm">
                    <a href={getTelLink(settings.phone)} className="flex items-center gap-3 text-sand-700 hover:text-navy-900">
                      <Phone size={15} className="text-sand-400" />
                      {settings.phone}
                    </a>
                    <a href={`mailto:${settings.email}`} className="flex items-center gap-3 text-sand-700 hover:text-navy-900 break-all">
                      <Mail size={15} className="text-sand-400 flex-shrink-0" />
                      {settings.email}
                    </a>
                  </div>
                </div>

                <InquiryForm propertyId={p.id} propertyTitle={p.title} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Similar */}
      {similar.length > 0 && (
        <section className="section-pad bg-white border-t border-sand-200">
          <div className="container-page">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10">
              <div>
                <p className="eyebrow">Biens similaires</p>
                <h2 className="heading-section mt-5 text-3xl sm:text-4xl">
                  Vous aimerez aussi
                </h2>
              </div>
              <Link
                to={`/biens?category=${p.category}&transaction=${p.transaction_type}`}
                className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] uppercase text-navy-900 hover:text-navy-700 transition-colors group"
              >
                Voir plus
                <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 xl:grid-cols-3">
              {similar.map((s) => (
                <PropertyCard key={s.id} property={s} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

type GalleryImage = { id: string; url: string; originalUrl: string; thumbUrl: string; fullUrl: string };

function Gallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    setIndex(0);
  }, [images.length, title]);

  if (images.length === 0) {
    return (
      <div className="relative aspect-[16/10] sm:aspect-[16/8] bg-sand-100 border border-sand-200 flex items-center justify-center overflow-hidden">
        <div className="text-center text-sand-400 px-6">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" className="mx-auto text-sand-300" aria-hidden="true">
            <path d="M3 10.5L12 3l9 7.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.5 9.8V21h13V9.8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10 21v-5h4v5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="mt-4 text-sm tracking-[0.14em] uppercase">Photos à venir</p>
          <p className="mt-2 text-sm text-sand-500 normal-case tracking-normal">Contactez-nous pour plus d'informations sur ce bien.</p>
        </div>
      </div>
    );
  }

  const safeIndex = Math.min(index, images.length - 1);
  const current = images[safeIndex];
  const goPrev = () => setIndex((i) => (i - 1 + images.length) % images.length);
  const goNext = () => setIndex((i) => (i + 1) % images.length);

  return (
    <div>
      <div className="relative bg-sand-100 border border-sand-200 overflow-hidden select-none protected-photo" onContextMenu={(e) => e.preventDefault()}>
        <button
          type="button"
          className="relative block w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[16/8] cursor-zoom-in overflow-hidden"
          onClick={() => setLightbox(true)}
          aria-label="Agrandir la photo"
        >
          <ProtectedImage
            src={current.url}
            fallbackSrc={current.originalUrl}
            alt={`${title} — photo ${safeIndex + 1}`}
            className="h-full w-full object-cover"
            decoding="async"
          />
          <PropertyPhotoWatermark />
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center bg-white/92 text-navy-900 hover:bg-white shadow-soft transition-colors"
              aria-label="Photo précédente"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center bg-white/92 text-navy-900 hover:bg-white shadow-soft transition-colors"
              aria-label="Photo suivante"
            >
              <ChevronRight size={20} />
            </button>
            <div className="absolute bottom-4 right-4 bg-navy-950/70 text-white px-3 py-1.5 text-xs font-medium tracking-[0.08em]">
              {safeIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setIndex(i)}
              className={cn(
                'relative aspect-[4/3] overflow-hidden border transition-all select-none protected-photo',
                i === safeIndex ? 'border-navy-900 ring-1 ring-navy-900' : 'border-transparent opacity-65 hover:opacity-100'
              )}
              aria-label={`Voir la photo ${i + 1}`}
              aria-current={i === safeIndex}
              onContextMenu={(e) => e.preventDefault()}
            >
              <ProtectedImage src={img.thumbUrl} fallbackSrc={img.originalUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
              <PropertyPhotoWatermark size="sm" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <Lightbox
          images={images}
          index={safeIndex}
          title={title}
          onClose={() => setLightbox(false)}
          onPrev={goPrev}
          onNext={goNext}
        />
      )}
    </div>
  );
}

function Lightbox({
  images,
  index,
  title,
  onClose,
  onPrev,
  onNext,
}: {
  images: GalleryImage[];
  index: number;
  title: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onPrev, onNext]);

  const current = images[index];

  return (
    <div className="fixed inset-0 z-[100] bg-navy-950/95 flex flex-col select-none protected-photo" onContextMenu={(e) => e.preventDefault()}>
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 text-white">
        <p className="text-sm text-white/70 truncate">
          {title} <span className="text-white/40 mx-2">·</span> {index + 1} / {images.length}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-11 w-11 items-center justify-center text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          aria-label="Fermer"
        >
          <X size={22} />
        </button>
      </div>
      <div className="relative flex-1 flex items-center justify-center px-4 sm:px-16 pb-6 min-h-0">
        {images.length > 1 && (
          <button
            type="button"
            onClick={onPrev}
            className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors z-10"
            aria-label="Photo précédente"
          >
            <ChevronLeft size={28} />
          </button>
        )}
        <div className="relative inline-flex max-h-full max-w-full min-h-0 items-center justify-center select-none protected-photo">
          <ProtectedImage
            src={current.fullUrl || current.url}
            fallbackSrc={current.originalUrl}
            alt={`${title} — photo ${index + 1}`}
            className="max-h-full max-w-full object-contain"
          />
          <PropertyPhotoWatermark />
        </div>
        {images.length > 1 && (
          <button
            type="button"
            onClick={onNext}
            className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors z-10"
            aria-label="Photo suivante"
          >
            <ChevronRight size={28} />
          </button>
        )}
      </div>
    </div>
  );
}

function FactCard({ icon: Icon, label, value }: { icon: typeof Maximize; label: string; value: string }) {
  return (
    <div className="bg-white p-5">
      <div className="flex items-center gap-2 text-sand-500 mb-2">
        <Icon size={16} strokeWidth={1.5} />
        <span className="text-[11px] font-semibold tracking-[0.1em] uppercase">{label}</span>
      </div>
      <p className="text-lg font-medium text-navy-900">{value}</p>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3 border-b border-sand-100">
      <span className="text-sm text-sand-500">{label}</span>
      <span className="text-sm font-medium text-navy-900 text-right">{value}</span>
    </div>
  );
}

function FeatureIcon({ name, active }: { name: string; active: boolean }) {
  const cls = cn('flex-shrink-0', active ? 'text-navy-900' : 'text-sand-300');
  const props = { size: 18, strokeWidth: 1.5, className: cls } as const;
  switch (name) {
    case 'Car': return <Car {...props} />;
    case 'ArrowUpDown': return <ArrowUpDown {...props} />;
    case 'Sofa': return <Sofa {...props} />;
    case 'Trees': return <Trees {...props} />;
    case 'Sun': return <Sun {...props} />;
    case 'Waves': return <Waves {...props} />;
    case 'Flame': return <Flame {...props} />;
    case 'Snowflake': return <Snowflake {...props} />;
    default: return <Building2 {...props} />;
  }
}

function InquiryForm({ propertyId, propertyTitle }: { propertyId: string; propertyTitle: string }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(`Bonjour, je souhaite obtenir plus d'informations concernant le bien "${propertyTitle}".`);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError('Veuillez renseigner votre nom, votre téléphone et votre message.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from('inquiries').insert({
        property_id: propertyId,
        full_name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        message: message.trim(),
        inquiry_type: 'contact',
        status: 'new',
        source_page: typeof window !== 'undefined' ? window.location.pathname : null,
      });
      if (insertError) throw insertError;
      setSuccess(true);
      setName('');
      setPhone('');
      setEmail('');
    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de l'envoi. Veuillez réessayer ou nous contacter par téléphone.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-sand-200 p-6 sm:p-7">
      <p className="font-serif text-2xl text-navy-900">Demande d'information</p>
      <p className="mt-2 text-sm text-sand-600 leading-relaxed">
        Laissez-nous vos coordonnées, nous vous recontacterons rapidement.
      </p>

      {success ? (
        <div className="mt-6 border border-[#D5E8DC] bg-[#F2F9F5] px-5 py-6 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#E3F1E8] text-[#2E7D57] mb-4">
            <CheckCircle2 size={22} />
          </div>
          <p className="font-medium text-navy-900">Message envoyé</p>
          <p className="mt-2 text-sm text-sand-600 leading-relaxed">
            Merci pour votre message. L'équipe CENTRAL IMMOBILIER vous recontactera dans les meilleurs délais.
          </p>
          <button
            type="button"
            onClick={() => setSuccess(false)}
            className="mt-5 text-sm font-medium text-navy-900 underline underline-offset-4"
          >
            Envoyer un autre message
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-4 py-3 text-sm text-[#8E332A] leading-relaxed">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="inq-name" className="input-label">Nom complet <span className="text-[#B83D2E]">*</span></label>
            <input
              id="inq-name"
              type="text"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Votre nom"
              required
              autoComplete="name"
            />
          </div>
          <div>
            <label htmlFor="inq-phone" className="input-label">Téléphone <span className="text-[#B83D2E]">*</span></label>
            <input
              id="inq-phone"
              type="tel"
              className="input-field"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+216 ..."
              required
              autoComplete="tel"
            />
          </div>
          <div>
            <label htmlFor="inq-email" className="input-label">E-mail</label>
            <input
              id="inq-email"
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.com"
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="inq-message" className="input-label">Message <span className="text-[#B83D2E]">*</span></label>
            <textarea
              id="inq-message"
              className="input-field"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Envoi en cours…' : 'Envoyer la demande'}
          </button>
          <p className="text-[11px] text-sand-500 leading-relaxed">
            En envoyant ce formulaire, vous acceptez d'être recontacté par CENTRAL IMMOBILIER au sujet de cette demande.
          </p>
        </form>
      )}
    </div>
  );
}

function PropertyNotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-sand-50 px-6 py-20">
      <Seo title="Bien introuvable" description="Ce bien immobilier n'est plus disponible ou n'existe pas." noindex />
      <div className="max-w-lg text-center">
        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-sand-500 mb-4">Bien introuvable</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-navy-900">Ce bien n'est plus disponible</h1>
        <p className="mt-5 text-sand-600 leading-relaxed">
          Le bien que vous recherchez n'existe pas ou n'est plus publié. Découvrez nos autres offres disponibles.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/biens" className="btn-primary">Voir tous les biens</Link>
          <Link to="/contact" className="btn-outline">Nous contacter</Link>
        </div>
      </div>
    </div>
  );
}
