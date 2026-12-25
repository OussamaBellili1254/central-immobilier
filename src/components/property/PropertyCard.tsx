import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, BedDouble, Bath, Maximize, ArrowUpRight } from 'lucide-react';
import type { Property } from '@/types';
import { formatPrice, formatSurface, propertyLocation, cn } from '@/lib/format';
import { CATEGORY_MAP, TRANSACTION_LABEL, AVAILABILITY_LABEL } from '@/lib/constants';
import { PropertyPhotoWatermark } from '@/components/ui/PropertyPhotoWatermark';
import { ProtectedImage } from '@/components/ui/ProtectedImage';
import { getProtectedImageUrl } from '@/lib/supabase';

interface PropertyCardProps {
  property: Property;
  className?: string;
}

export function PropertyCard({ property, className }: PropertyCardProps) {
  const p = property;
  const coverOriginal = pickCoverImage(p);
  const cover = coverOriginal ? getProtectedImageUrl(coverOriginal, 'card') : null;
  const categoryLabel = CATEGORY_MAP[p.category]?.singular || p.category;
  const isAvailable = p.availability_status === 'available';
  const href = `/biens/${p.slug}`;

  return (
    <Link
      to={href}
      className={cn(
        'group flex flex-col bg-white border border-sand-200/80 rounded-[2px] overflow-hidden card-lift',
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand-100 select-none protected-photo" onContextMenu={(e) => e.preventDefault()}>
        {cover ? (
          <>
            <motion.div
              className="h-full w-full"
              whileHover={{ scale: 1.06 }}
              transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <ProtectedImage
                src={cover}
                fallbackSrc={coverOriginal || undefined}
                alt={`${p.title} — ${categoryLabel} ${TRANSACTION_LABEL[p.transaction_type].toLowerCase()} à ${propertyLocation(p.city, p.neighborhood)}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </motion.div>
            <PropertyPhotoWatermark />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-sand-100">
            <div className="text-center text-sand-400">
              <HomePlaceholderIcon />
              <p className="mt-3 text-xs tracking-[0.14em] uppercase">Photo à venir</p>
            </div>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center bg-white/96 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-navy-900 shadow-sm">
            {TRANSACTION_LABEL[p.transaction_type]}
          </span>
          {!isAvailable && (
            <span
              className={cn(
                'inline-flex items-center px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-white shadow-sm',
                p.availability_status === 'sold' ? 'bg-[#A44A3F]' : 'bg-[#7A6A55]'
              )}
            >
              {AVAILABILITY_LABEL[p.availability_status]}
            </span>
          )}
          {p.is_featured && isAvailable && (
            <span className="inline-flex items-center bg-navy-900 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-white shadow-sm">
              En vedette
            </span>
          )}
        </div>

        <div className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center bg-white text-navy-900 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
          <ArrowUpRight size={18} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-sand-500">
          {categoryLabel}
        </p>
        <h3 className="mt-3 font-serif text-[1.45rem] leading-snug text-navy-900 group-hover:text-navy-700 transition-colors">
          {p.title}
        </h3>
        <p className="mt-2 inline-flex items-start gap-1.5 text-sm text-sand-600">
          <MapPin size={14} className="mt-0.5 flex-shrink-0 text-sand-400" />
          <span>{propertyLocation(p.city, p.neighborhood)}</span>
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-sand-600">
          {p.surface_m2 ? (
            <span className="inline-flex items-center gap-1.5">
              <Maximize size={14} className="text-sand-400" />
              {formatSurface(p.surface_m2)}
            </span>
          ) : null}
          {p.bedrooms ? (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble size={14} className="text-sand-400" />
              {p.bedrooms} ch.
            </span>
          ) : null}
          {p.bathrooms ? (
            <span className="inline-flex items-center gap-1.5">
              <Bath size={14} className="text-sand-400" />
              {p.bathrooms} sdb.
            </span>
          ) : null}
        </div>

        <div className="mt-auto pt-5 flex items-end justify-between gap-4 border-t border-sand-100 mt-5">
          <p className="font-serif text-[1.6rem] leading-none text-navy-900">
            {formatPrice(p.price, p.transaction_type)}
          </p>
          <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-sand-500 group-hover:text-navy-900 transition-colors inline-flex items-center gap-1">
            Voir le bien
            <ChevronIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function pickCoverImage(p: Property): string | null {
  const imgs = p.property_images || [];
  if (imgs.length === 0) return null;
  const sorted = [...imgs].sort((a, b) => {
    if (a.is_cover && !b.is_cover) return -1;
    if (!a.is_cover && b.is_cover) return 1;
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });
  return sorted[0].url;
}

function HomePlaceholderIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" className="mx-auto text-sand-300" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 9.8V21h13V9.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 21v-5h4v5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="flex flex-col bg-white border border-sand-200/80 rounded-[2px] overflow-hidden">
      <div className="aspect-[4/3] skeleton" />
      <div className="p-5 sm:p-6 space-y-4">
        <div className="h-2.5 w-20 skeleton" />
        <div className="h-6 w-4/5 skeleton" />
        <div className="h-3 w-2/5 skeleton" />
        <div className="flex gap-4 pt-2">
          <div className="h-3 w-14 skeleton" />
          <div className="h-3 w-14 skeleton" />
          <div className="h-3 w-14 skeleton" />
        </div>
        <div className="pt-4 border-t border-sand-100 flex justify-between">
          <div className="h-7 w-28 skeleton" />
          <div className="h-3 w-20 skeleton" />
        </div>
      </div>
    </div>
  );
}

