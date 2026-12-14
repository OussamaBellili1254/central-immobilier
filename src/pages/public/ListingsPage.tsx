import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { Seo } from '@/components/seo/Seo';
import { buildBreadcrumbSchema, buildOrganizationSchema, buildWebPageSchema } from '@/lib/seo';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';
import { usePublicProperties } from '@/hooks/useProperties';
import {
  CATEGORIES,
  CITIES,
  TRANSACTION_TYPES,
  BEDROOM_OPTIONS,
  BATHROOM_OPTIONS,
  SORT_OPTIONS,
  PAGE_SIZE,
} from '@/lib/constants';
import { cn } from '@/lib/format';
import { Stagger, StaggerItem } from '@/components/motion/reveal';
import type { PropertyFilters } from '@/types';

const EMPTY_FILTERS: PropertyFilters = {
  transaction: '',
  category: '',
  city: '',
  neighborhood: '',
  minPrice: '',
  maxPrice: '',
  minSurface: '',
  maxSurface: '',
  bedrooms: '',
  bathrooms: '',
  furnished: '',
  parking: '',
  q: '',
  sort: 'recent',
  page: 1,
};

function parseFiltersFromParams(params: URLSearchParams): PropertyFilters {
  return {
    transaction: (params.get('transaction') as PropertyFilters['transaction']) || '',
    category: (params.get('category') as PropertyFilters['category']) || '',
    city: params.get('city') || '',
    neighborhood: params.get('neighborhood') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    minSurface: params.get('minSurface') || '',
    maxSurface: params.get('maxSurface') || '',
    bedrooms: params.get('bedrooms') || '',
    bathrooms: params.get('bathrooms') || '',
    furnished: params.get('furnished') === 'true' ? true : '',
    parking: params.get('parking') === 'true' ? true : '',
    q: params.get('q') || '',
    sort: (params.get('sort') as PropertyFilters['sort']) || 'recent',
    page: Math.max(1, Number(params.get('page') || '1') || 1),
  };
}

function filtersToParams(filters: PropertyFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.transaction) params.set('transaction', filters.transaction);
  if (filters.category) params.set('category', filters.category);
  if (filters.city) params.set('city', filters.city);
  if (filters.neighborhood) params.set('neighborhood', filters.neighborhood);
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  if (filters.minSurface) params.set('minSurface', filters.minSurface);
  if (filters.maxSurface) params.set('maxSurface', filters.maxSurface);
  if (filters.bedrooms) params.set('bedrooms', filters.bedrooms);
  if (filters.bathrooms) params.set('bathrooms', filters.bathrooms);
  if (filters.furnished === true) params.set('furnished', 'true');
  if (filters.parking === true) params.set('parking', 'true');
  if (filters.q) params.set('q', filters.q);
  if (filters.sort && filters.sort !== 'recent') params.set('sort', filters.sort);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  return params;
}

function countActiveFilters(f: PropertyFilters): number {
  let n = 0;
  if (f.transaction) n++;
  if (f.category) n++;
  if (f.city) n++;
  if (f.neighborhood) n++;
  if (f.minPrice) n++;
  if (f.maxPrice) n++;
  if (f.minSurface) n++;
  if (f.maxSurface) n++;
  if (f.bedrooms) n++;
  if (f.bathrooms) n++;
  if (f.furnished === true) n++;
  if (f.parking === true) n++;
  if (f.q) n++;
  return n;
}

export function ListingsPage() {
  const { settings } = useSiteSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const appliedFilters = useMemo(() => parseFiltersFromParams(searchParams), [searchParams]);
  const [draft, setDraft] = useState<PropertyFilters>(appliedFilters);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Sync draft when URL changes externally (back/forward, links)
  useEffect(() => {
    setDraft(appliedFilters);
  }, [appliedFilters]);

  // Auto-open advanced panel if advanced filters are active
  useEffect(() => {
    const hasAdvanced = Boolean(
      appliedFilters.neighborhood ||
        appliedFilters.minPrice ||
        appliedFilters.maxPrice ||
        appliedFilters.minSurface ||
        appliedFilters.maxSurface ||
        appliedFilters.bedrooms ||
        appliedFilters.bathrooms ||
        appliedFilters.furnished === true ||
        appliedFilters.parking === true
    );
    if (hasAdvanced) setShowAdvanced(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const { data, count, loading, error, page, pageSize } = usePublicProperties(appliedFilters);

  const activeCount = countActiveFilters(appliedFilters);
  const totalPages = Math.max(1, Math.ceil(count / pageSize));

  const applyFilters = (next: PropertyFilters) => {
    setSearchParams(filtersToParams({ ...next, page: 1 }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(draft);
    if (window.innerWidth < 1024) setShowAdvanced(false);
  };

  const clearAll = () => {
    setDraft({ ...EMPTY_FILTERS });
    setSearchParams(new URLSearchParams());
    if (window.innerWidth < 1024) setShowAdvanced(false);
  };

  const goToPage = (p: number) => {
    const next = { ...appliedFilters, page: p };
    setSearchParams(filtersToParams(next));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateDraft = <K extends keyof PropertyFilters>(key: K, value: PropertyFilters[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const pageTitle = getPageTitle(appliedFilters);
  const pageDescription = getPageDescription(appliedFilters);
  const seoTitle = getSeoTitle(appliedFilters);
  const seoDescription = getSeoDescription(appliedFilters);

  return (
    <>
      <Seo
        title={seoTitle}
        description={seoDescription}
        canonical="/biens"
        structuredData={[
          buildOrganizationSchema(settings),
          buildWebPageSchema({
            name: seoTitle,
            description: seoDescription,
            path: '/biens',
            type: 'CollectionPage',
          }),
          buildBreadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Nos biens', path: '/biens' },
          ]),
        ]}
      />

      {/* Header */}
      <section className="bg-navy-900 text-white py-8 sm:py-14 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(135deg, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="container-page relative">
          <p className="eyebrow eyebrow-light">Catalogue</p>
          <h1 className="mt-3 sm:mt-5 font-serif text-[2rem] sm:text-5xl lg:text-[3.5rem] leading-[1.12]">
            {pageTitle}
          </h1>
          <p className="mt-3 sm:mt-5 text-white/70 text-[15px] sm:text-[17px] leading-relaxed max-w-2xl">
            {pageDescription}
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white border-b border-sand-200 lg:sticky lg:top-[84px] z-30">
        <div className="container-page py-3 sm:py-4 lg:py-5">
          <form onSubmit={onSubmit}>
            {/* Mobile compact bar */}
            <div className="lg:hidden">
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
                  <label htmlFor="f-q-mobile" className="sr-only">Rechercher un bien</label>
                  <input
                    id="f-q-mobile"
                    type="search"
                    className="input-field !min-h-[44px] !py-2 !pl-9 !pr-3 !text-[14px]"
                    placeholder="Ville, quartier, référence…"
                    value={draft.q || ''}
                    onChange={(e) => updateDraft('q', e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 px-3 min-h-[44px] border rounded-[2px] text-[13px] font-semibold tracking-[0.01em] transition-colors flex-shrink-0 whitespace-nowrap',
                    showAdvanced || activeCount > 0
                      ? 'border-navy-900 bg-navy-50 text-navy-900'
                      : 'border-sand-300 text-navy-900 hover:border-navy-900'
                  )}
                  aria-expanded={showAdvanced}
                  aria-controls="filters-panel"
                >
                  <SlidersHorizontal size={16} />
                  <span>Filtres</span>
                  {activeCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-navy-900 px-1.5 text-[10px] font-bold text-white">
                      {activeCount}
                    </span>
                  )}
                </button>
              </div>
              <button type="submit" className="btn-primary mt-2 w-full !min-h-[44px] !py-2.5 !px-4 !text-[12px]">
                <Search size={15} />
                Rechercher
              </button>
              {activeCount > 0 && !showAdvanced && (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="text-[12px] text-sand-500">
                    <span className="font-medium text-navy-900">{activeCount}</span> filtre{activeCount > 1 ? 's' : ''} actif{activeCount > 1 ? 's' : ''}
                  </p>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-sand-500 hover:text-navy-900 transition-colors py-0.5"
                  >
                    <X size={13} />
                    <span>Effacer</span>
                  </button>
                </div>
              )}
            </div>

            {/* Desktop row */}
            <div className="hidden lg:grid lg:grid-cols-[1fr_1fr_1fr_auto_auto] lg:items-end gap-3">
              <div>
                <label htmlFor="f-transaction" className="input-label">Transaction</label>
                <select
                  id="f-transaction"
                  className="input-field"
                  value={draft.transaction || ''}
                  onChange={(e) => updateDraft('transaction', e.target.value as PropertyFilters['transaction'])}
                >
                  <option value="">Vente &amp; Location</option>
                  {TRANSACTION_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f-category" className="input-label">Type de bien</label>
                <select
                  id="f-category"
                  className="input-field"
                  value={draft.category || ''}
                  onChange={(e) => updateDraft('category', e.target.value as PropertyFilters['category'])}
                >
                  <option value="">Tous les types</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f-city" className="input-label">Ville</label>
                <select
                  id="f-city"
                  className="input-field"
                  value={draft.city || ''}
                  onChange={(e) => updateDraft('city', e.target.value)}
                >
                  <option value="">Toutes les villes</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-primary w-full lg:w-auto">
                <Search size={16} />
                Rechercher
              </button>
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className={cn(
                  'inline-flex items-center justify-center gap-2 px-5 py-[0.95rem] border rounded-[2px] text-[0.8125rem] font-semibold tracking-[0.04em] transition-colors min-h-[48px]',
                  showAdvanced || activeCount > 0
                    ? 'border-navy-900 bg-navy-50 text-navy-900'
                    : 'border-sand-300 text-navy-900 hover:border-navy-900'
                )}
                aria-expanded={showAdvanced}
                aria-controls="filters-panel"
              >
                <SlidersHorizontal size={16} />
                <span>Filtres</span>
                {activeCount > 0 && (
                  <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-navy-900 px-1.5 text-[10px] font-bold text-white">
                    {activeCount}
                  </span>
                )}
              </button>
            </div>

            <div
              id="filters-panel"
              className={cn(
                'mt-4 pt-4 lg:mt-5 lg:pt-5 border-t border-sand-200',
                showAdvanced
                  ? 'block max-h-[min(62vh,560px)] overflow-y-auto overscroll-contain lg:max-h-none lg:overflow-visible'
                  : 'hidden lg:block'
              )}
            >
                <div className="flex items-center justify-between gap-4 mb-4 lg:hidden">
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-sand-500">Filtrer les biens</p>
                  <button
                    type="button"
                    onClick={() => setShowAdvanced(false)}
                    className="inline-flex items-center gap-2 text-sm text-sand-600 hover:text-navy-900 transition-colors"
                  >
                    <X size={16} />
                    <span>Fermer</span>
                  </button>
                </div>

                {/* Main filters on mobile only (desktop shows them in the row above) */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden mb-4">
                  <div>
                    <label htmlFor="f-transaction-m" className="input-label">Transaction</label>
                    <select
                      id="f-transaction-m"
                      className="input-field"
                      value={draft.transaction || ''}
                      onChange={(e) => updateDraft('transaction', e.target.value as PropertyFilters['transaction'])}
                    >
                      <option value="">Vente &amp; Location</option>
                      {TRANSACTION_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-category-m" className="input-label">Type de bien</label>
                    <select
                      id="f-category-m"
                      className="input-field"
                      value={draft.category || ''}
                      onChange={(e) => updateDraft('category', e.target.value as PropertyFilters['category'])}
                    >
                      <option value="">Tous les types</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="f-city-m" className="input-label">Ville</label>
                    <select
                      id="f-city-m"
                      className="input-field"
                      value={draft.city || ''}
                      onChange={(e) => updateDraft('city', e.target.value)}
                    >
                      <option value="">Toutes les villes</option>
                      {CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
                  <div>
                    <label htmlFor="f-neighborhood" className="input-label">Quartier</label>
                    <input
                      id="f-neighborhood"
                      type="text"
                      className="input-field"
                      placeholder="Ex. Les Berges du Lac"
                      value={draft.neighborhood || ''}
                      onChange={(e) => updateDraft('neighborhood', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-minPrice" className="input-label">Prix minimum (DT)</label>
                    <input
                      id="f-minPrice"
                      type="number"
                      min="0"
                      className="input-field"
                      placeholder="Min"
                      value={draft.minPrice || ''}
                      onChange={(e) => updateDraft('minPrice', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-maxPrice" className="input-label">Prix maximum (DT)</label>
                    <input
                      id="f-maxPrice"
                      type="number"
                      min="0"
                      className="input-field"
                      placeholder="Max"
                      value={draft.maxPrice || ''}
                      onChange={(e) => updateDraft('maxPrice', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-sort" className="input-label">Trier par</label>
                    <select
                      id="f-sort"
                      className="input-field"
                      value={draft.sort || 'recent'}
                      onChange={(e) => updateDraft('sort', e.target.value as PropertyFilters['sort'])}
                    >
                      {SORT_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-minSurface" className="input-label">Surface min (m²)</label>
                    <input
                      id="f-minSurface"
                      type="number"
                      min="0"
                      className="input-field"
                      placeholder="Min"
                      value={draft.minSurface || ''}
                      onChange={(e) => updateDraft('minSurface', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-maxSurface" className="input-label">Surface max (m²)</label>
                    <input
                      id="f-maxSurface"
                      type="number"
                      min="0"
                      className="input-field"
                      placeholder="Max"
                      value={draft.maxSurface || ''}
                      onChange={(e) => updateDraft('maxSurface', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-bedrooms" className="input-label">Chambres</label>
                    <select
                      id="f-bedrooms"
                      className="input-field"
                      value={draft.bedrooms || ''}
                      onChange={(e) => updateDraft('bedrooms', e.target.value)}
                    >
                      <option value="">Toutes</option>
                      {BEDROOM_OPTIONS.map((o) => (
                        <option key={o} value={o}>{o} {o === '6+' ? 'ou plus' : o === '1' ? 'chambre' : 'chambres'}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-bathrooms" className="input-label">Salles de bain</label>
                    <select
                      id="f-bathrooms"
                      className="input-field"
                      value={draft.bathrooms || ''}
                      onChange={(e) => updateDraft('bathrooms', e.target.value)}
                    >
                      <option value="">Toutes</option>
                      {BATHROOM_OPTIONS.map((o) => (
                        <option key={o} value={o}>{o} {o === '4+' ? 'ou plus' : o === '1' ? 'salle de bain' : 'salles de bain'}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 lg:mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <label className="inline-flex items-center gap-3 text-sm text-navy-900 cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded-[2px] border-sand-300 text-navy-900 accent-[#0F2238]"
                      checked={draft.furnished === true}
                      onChange={(e) => updateDraft('furnished', e.target.checked ? true : '')}
                    />
                    Meublé uniquement
                  </label>
                  <label className="inline-flex items-center gap-3 text-sm text-navy-900 cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded-[2px] border-sand-300 text-navy-900 accent-[#0F2238]"
                      checked={draft.parking === true}
                      onChange={(e) => updateDraft('parking', e.target.checked ? true : '')}
                    />
                    Parking disponible
                  </label>
                  {activeCount > 0 && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="ml-auto inline-flex items-center gap-2 text-sm text-sand-600 hover:text-navy-900 transition-colors"
                    >
                      <X size={15} />
                      Réinitialiser les filtres
                    </button>
                  )}
                </div>

                <div className="mt-5 flex gap-3 lg:hidden pb-1">
                  <button type="submit" className="btn-primary flex-1 !min-h-[46px] !py-3" onClick={() => setShowAdvanced(false)}>
                    Appliquer
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAdvanced(false)}
                    className="inline-flex items-center justify-center px-5 min-h-[46px] border border-sand-300 text-navy-900 rounded-[2px] text-[13px] font-semibold hover:border-navy-900 transition-colors"
                  >
                    Fermer
                  </button>
                </div>
              </div>
          </form>
        </div>
      </section>

      {/* Results */}
      <section className="py-6 sm:py-10 lg:py-14 bg-sand-50">
        <div className="container-page">
          <div className="flex items-center justify-between gap-3 mb-5 sm:mb-8">
            <p className="text-sm text-sand-600 flex-shrink-0">
              {loading ? (
                'Chargement des biens…'
              ) : (
                <>
                  <span className="font-semibold text-navy-900">{count}</span>{' '}
                  {count > 1 ? 'biens trouvés' : 'bien trouvé'}
                </>
              )}
            </p>
            {!showAdvanced && (
              <div className="lg:hidden min-w-0">
                <label htmlFor="f-sort-mobile" className="sr-only">Trier par</label>
                <select
                  id="f-sort-mobile"
                  className="input-field !min-h-[42px] !py-2 !px-3 !pr-9 !text-[13px] max-w-[180px]"
                  value={appliedFilters.sort || 'recent'}
                  onChange={(e) => {
                    const next = { ...appliedFilters, sort: e.target.value as PropertyFilters['sort'], page: 1 };
                    setSearchParams(filtersToParams(next));
                  }}
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {error && (
            <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-5 py-4 text-sm text-[#8E332A] mb-8">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:gap-7 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          ) : data.length === 0 ? (
            <div className="border border-sand-200 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-navy-900 mb-5">
                <Home size={24} strokeWidth={1.5} />
              </div>
              <h2 className="font-serif text-3xl text-navy-900">Aucun bien ne correspond à votre recherche</h2>
              <p className="mt-3 text-sand-600 max-w-lg mx-auto leading-relaxed">
                Essayez d'élargir vos critères ou contactez-nous. Notre équipe peut vous aider à trouver le bien qui correspond à votre projet.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <button type="button" onClick={clearAll} className="btn-primary">
                  Réinitialiser la recherche
                </button>
                <Link to="/contact" className="btn-outline">
                  Nous contacter
                </Link>
              </div>
            </div>
          ) : (
            <>
              <Stagger className="grid grid-cols-1 gap-5 sm:gap-7 md:grid-cols-2 xl:grid-cols-3" stagger={0.08}>
                {data.map((property) => (
                  <StaggerItem key={property.id} className="h-full">
                    <PropertyCard property={property} className="h-full" />
                  </StaggerItem>
                ))}
              </Stagger>

              {totalPages > 1 && (
                <div className="mt-10 sm:mt-14 flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => goToPage(page - 1)}
                    disabled={page <= 1}
                    className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center border border-sand-300 bg-white text-navy-900 disabled:opacity-40 disabled:cursor-not-allowed hover:border-navy-900 transition-colors flex-shrink-0"
                    aria-label="Page précédente"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <div className="flex items-center gap-1.5 sm:gap-2 px-1 sm:px-2 flex-wrap justify-center">
                    {buildPagination(page, totalPages).map((item, idx) =>
                      item === '…' ? (
                        <span key={`ellipsis-${idx}`} className="px-1 sm:px-2 text-sand-400 text-sm">…</span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => goToPage(item)}
                          className={cn(
                            'inline-flex h-10 min-w-10 sm:h-11 sm:min-w-11 items-center justify-center px-2.5 sm:px-3 border text-sm font-medium transition-colors',
                            item === page
                              ? 'bg-navy-900 border-navy-900 text-white'
                              : 'bg-white border-sand-300 text-navy-900 hover:border-navy-900'
                          )}
                          aria-current={item === page ? 'page' : undefined}
                        >
                          {item}
                        </button>
                      )
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => goToPage(page + 1)}
                    disabled={page >= totalPages}
                    className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center border border-sand-300 bg-white text-navy-900 disabled:opacity-40 disabled:cursor-not-allowed hover:border-navy-900 transition-colors flex-shrink-0"
                    aria-label="Page suivante"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

function getPageTitle(filters: PropertyFilters): string {
  if (filters.transaction === 'vente' && !filters.category) return 'Biens à vendre';
  if (filters.transaction === 'location' && !filters.category) return 'Biens à louer';
  if (filters.category) {
    const cat = CATEGORIES.find((c) => c.value === filters.category);
    const label = cat?.label || 'Biens';
    if (filters.transaction === 'vente') return `${label} à vendre`;
    if (filters.transaction === 'location') return `${label} à louer`;
    return label;
  }
  return 'Nos biens';
}

function getPageDescription(filters: PropertyFilters): string {
  if (filters.transaction === 'vente') {
    return "Parcourez notre sélection de biens à vendre en Tunisie et trouvez la propriété qui correspond à votre projet.";
  }
  if (filters.transaction === 'location') {
    return "Découvrez nos biens disponibles à la location en Tunisie, pour particuliers et professionnels.";
  }
  return "Explorez notre catalogue de biens immobiliers en Tunisie. Utilisez les filtres pour affiner votre recherche.";
}

function getSeoTitle(filters: PropertyFilters): string {
  const cat = filters.category ? CATEGORIES.find((c) => c.value === filters.category) : null;
  const city = filters.city || '';
  const categoryLabel = cat ? cat.label : '';

  if (filters.transaction === 'vente' && cat && city) return `${categoryLabel} à vendre à ${city}`;
  if (filters.transaction === 'location' && cat && city) return `${categoryLabel} à louer à ${city}`;
  if (filters.transaction === 'vente' && cat) return `${categoryLabel} à vendre en Tunisie`;
  if (filters.transaction === 'location' && cat) return `${categoryLabel} à louer en Tunisie`;
  if (filters.transaction === 'vente' && city) return `Biens immobiliers à vendre à ${city}`;
  if (filters.transaction === 'location' && city) return `Biens immobiliers à louer à ${city}`;
  if (filters.transaction === 'vente') return 'Biens immobiliers à vendre en Tunisie';
  if (filters.transaction === 'location') return 'Biens immobiliers à louer en Tunisie';
  if (cat && city) return `${categoryLabel} à ${city} — Immobilier en Tunisie`;
  if (cat) return `${categoryLabel} en Tunisie — Vente et location`;
  if (city) return `Immobilier à ${city} — Vente et location`;
  return 'Biens immobiliers en Tunisie — Vente et location';
}

function getSeoDescription(filters: PropertyFilters): string {
  const cat = filters.category ? CATEGORIES.find((c) => c.value === filters.category) : null;
  const city = filters.city || '';
  const categoryLabel = cat ? cat.label.toLowerCase() : 'biens immobiliers';
  const location = city ? `à ${city}` : 'en Tunisie';

  if (filters.transaction === 'vente') {
    return `Découvrez nos ${categoryLabel} à vendre ${location}. CENTRAL IMMOBILIER vous accompagne pour acheter le bien qui correspond à votre projet.`;
  }
  if (filters.transaction === 'location') {
    return `Découvrez nos ${categoryLabel} à louer ${location}. CENTRAL IMMOBILIER vous accompagne pour trouver la location idéale en Tunisie.`;
  }
  return `Découvrez nos ${categoryLabel} ${location}. Achat, vente et location avec CENTRAL IMMOBILIER, agence immobilière en Tunisie.`;
}

function buildPagination(current: number, total: number): Array<number | '…'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: Array<number | '…'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);
  if (left > 2) pages.push('…');
  for (let i = left; i <= right; i++) pages.push(i);
  if (right < total - 1) pages.push('…');
  pages.push(total);
  return pages;
}
