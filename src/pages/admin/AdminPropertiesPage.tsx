import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Star,
  StarOff,
  MoreHorizontal,
  Building2,
  ExternalLink,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Property } from '@/types';
import { CATEGORIES, TRANSACTION_TYPES, AVAILABILITY_LABEL, PUBLICATION_LABEL } from '@/lib/constants';
import { formatPrice, formatDateShort, propertyLocation, cn } from '@/lib/format';
import { PageLoader } from '@/components/ui/Spinner';
import { useToast } from '@/components/ui/Toast';
import { pickCoverImage } from '@/components/property/PropertyCard';

type AdminFilter = {
  q: string;
  transaction: string;
  category: string;
  publication: string;
  availability: string;
};

export function AdminPropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const filters: AdminFilter = {
    q: searchParams.get('q') || '',
    transaction: searchParams.get('transaction') || '',
    category: searchParams.get('category') || '',
    publication: searchParams.get('publication') || '',
    availability: searchParams.get('availability') || '',
  };

  const setFilter = (key: keyof AdminFilter, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const fetchProperties = async () => {
    setLoading(true);
    setError(null);
    try {
      let q = supabase
        .from('properties')
        .select('*, property_images(*)')
        .order('created_at', { ascending: false });

      if (filters.transaction) q = q.eq('transaction_type', filters.transaction);
      if (filters.category) q = q.eq('category', filters.category);
      if (filters.publication) q = q.eq('publication_status', filters.publication);
      if (filters.availability) q = q.eq('availability_status', filters.availability);
      if (filters.q) {
        const term = filters.q.trim().replace(/%/g, '').replace(/,/g, ' ');
        if (term) {
          q = q.or(`title.ilike.%${term}%,city.ilike.%${term}%,neighborhood.ilike.%${term}%`);
        }
      }

      const { data, error: fetchError } = await q;
      if (fetchError) throw fetchError;
      setProperties((data as Property[]) || []);
    } catch (err: any) {
      console.error(err);
      setError("Impossible de charger les biens. Vérifiez la configuration Supabase.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.transaction, filters.category, filters.publication, filters.availability, filters.q]);

  useEffect(() => {
    setQuery(filters.q);
  }, [filters.q]);

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilter('q', query.trim());
  };

  const updateProperty = async (id: string, patch: Partial<Property>, successMessage: string) => {
    setActionId(id);
    try {
      const { error: updateError } = await supabase.from('properties').update(patch).eq('id', id);
      if (updateError) throw updateError;
      setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      showToast(successMessage, 'success');
    } catch (err: any) {
      console.error(err);
      showToast("L'action a échoué. Veuillez réessayer.", 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (property: Property) => {
    const ok = window.confirm(
      `Supprimer le bien "${property.title}" ?\n\nCette action supprimera également ses photos. Cette opération est irréversible.`
    );
    if (!ok) return;

    setActionId(property.id);
    try {
      // Collect storage paths for this property
      const { data: imgs } = await supabase
        .from('property_images')
        .select('id, storage_path')
        .eq('property_id', property.id);

      const paths = (imgs || [])
        .map((i: any) => i.storage_path as string)
        .filter((p: string) => p && !p.startsWith('http'));

      // Delete DB row first (cascades property_images)
      const { error: deleteError } = await supabase.from('properties').delete().eq('id', property.id);
      if (deleteError) throw deleteError;

      // Remove storage files only when no other property_images reference them
      if (paths.length > 0) {
        const { data: remaining } = await supabase
          .from('property_images')
          .select('storage_path')
          .in('storage_path', paths);
        const stillUsed = new Set((remaining || []).map((r: any) => r.storage_path));
        const toRemove = paths.filter((p: string) => !stillUsed.has(p));
        if (toRemove.length > 0) {
          await supabase.storage.from('property-images').remove(toRemove);
        }
      }

      setProperties((prev) => prev.filter((p) => p.id !== property.id));
      showToast('Bien supprimé.', 'success');
    } catch (err) {
      console.error(err);
      showToast('La suppression a échoué. Veuillez réessayer.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleDuplicate = async (property: Property) => {
    setActionId(property.id);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const copy = {
        title: `${property.title} (copie)`,
        slug: `${property.slug}-copie-${Date.now().toString(36).slice(-4)}`,
        description: property.description,
        transaction_type: property.transaction_type,
        category: property.category,
        price: property.price,
        city: property.city,
        neighborhood: property.neighborhood,
        address: property.address,
        surface_m2: property.surface_m2,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        living_rooms: property.living_rooms,
        floor: property.floor,
        total_floors: property.total_floors,
        parking: property.parking,
        elevator: property.elevator,
        furnished: property.furnished,
        garden: property.garden,
        terrace: property.terrace,
        swimming_pool: property.swimming_pool,
        central_heating: property.central_heating,
        air_conditioning: property.air_conditioning,
        publication_status: 'draft' as const,
        availability_status: property.availability_status,
        is_featured: false,
        published_at: null,
        created_by: user?.id || null,
      };

      const { data: inserted, error: insertError } = await supabase
        .from('properties')
        .insert(copy)
        .select('*, property_images(*)')
        .single();

      if (insertError) throw insertError;

      // Copy images (reference same storage files, new DB rows)
      const images = (property.property_images || []).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      if (images.length > 0 && inserted) {
        const imageRows = images.map((img, idx) => ({
          property_id: (inserted as any).id,
          storage_path: img.storage_path,
          url: img.url,
          is_cover: img.is_cover,
          sort_order: idx,
        }));
        await supabase.from('property_images').insert(imageRows);
      }

      showToast('Bien dupliqué (brouillon).', 'success');
      await fetchProperties();
    } catch (err) {
      console.error(err);
      showToast('La duplication a échoué.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const stats = useMemo(() => {
    return {
      total: properties.length,
      published: properties.filter((p) => p.publication_status === 'published').length,
      draft: properties.filter((p) => p.publication_status === 'draft').length,
    };
  }, [properties]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-sand-600">
            <span className="font-semibold text-navy-900">{stats.total}</span> bien{stats.total > 1 ? 's' : ''} au total
            <span className="text-sand-300 mx-2">·</span>
            {stats.published} publié{stats.published > 1 ? 's' : ''}
            <span className="text-sand-300 mx-2">·</span>
            {stats.draft} brouillon{stats.draft > 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/admin/biens/nouveau" className="btn-primary w-full sm:w-auto">
          <Plus size={16} />
          Ajouter un bien
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white border border-sand-200 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          <form onSubmit={onSearchSubmit} className="xl:col-span-2">
            <label htmlFor="admin-q" className="sr-only">Rechercher</label>
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400" />
              <input
                id="admin-q"
                type="text"
                className="input-field pl-10"
                placeholder="Rechercher un bien..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </form>
          <div>
            <label htmlFor="admin-transaction" className="sr-only">Transaction</label>
            <select id="admin-transaction" className="input-field" value={filters.transaction} onChange={(e) => setFilter('transaction', e.target.value)}>
              <option value="">Toutes les transactions</option>
              {TRANSACTION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="admin-publication" className="sr-only">Publication</label>
            <select id="admin-publication" className="input-field" value={filters.publication} onChange={(e) => setFilter('publication', e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="published">Publié</option>
              <option value="draft">Brouillon</option>
            </select>
          </div>
          <div>
            <label htmlFor="admin-availability" className="sr-only">Disponibilité</label>
            <select id="admin-availability" className="input-field" value={filters.availability} onChange={(e) => setFilter('availability', e.target.value)}>
              <option value="">Toutes disponibilités</option>
              <option value="available">Disponible</option>
              <option value="sold">Vendu</option>
              <option value="rented">Loué</option>
            </select>
          </div>
        </div>
        {filters.category && (
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="text-sand-500">Catégorie :</span>
            <span className="inline-flex items-center gap-2 bg-sand-100 px-3 py-1 text-navy-900">
              {CATEGORIES.find((c) => c.value === filters.category)?.label || filters.category}
              <button type="button" onClick={() => setFilter('category', '')} className="text-sand-500 hover:text-navy-900">×</button>
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-5 py-4 text-sm text-[#8E332A] leading-relaxed">
          {error}
        </div>
      )}

      {loading ? (
        <PageLoader label="Chargement des biens…" />
      ) : properties.length === 0 ? (
        <div className="bg-white border border-sand-200 px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-navy-900 mb-5">
            <Building2 size={24} strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-2xl text-navy-900">Aucun bien trouvé</h2>
          <p className="mt-3 text-sand-600 max-w-md mx-auto">
            {filters.q || filters.transaction || filters.publication || filters.availability || filters.category
              ? 'Aucun bien ne correspond à ces filtres.'
              : 'Commencez par ajouter votre premier bien immobilier.'}
          </p>
          <div className="mt-7">
            {filters.q || filters.transaction || filters.publication || filters.availability || filters.category ? (
              <button type="button" className="btn-outline" onClick={() => { setQuery(''); setSearchParams(new URLSearchParams()); }}>Réinitialiser les filtres</button>
            ) : (
              <Link to="/admin/biens/nouveau" className="btn-primary">
                <Plus size={16} />
                Ajouter un bien
              </Link>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="space-y-4 lg:hidden">
            {properties.map((p) => (
              <AdminPropertyCard
                key={p.id}
                property={p}
                busy={actionId === p.id}
                onEdit={() => navigate(`/admin/biens/${p.id}/modifier`)}
                onDelete={() => handleDelete(p)}
                onDuplicate={() => handleDuplicate(p)}
                onTogglePublish={() =>
                  updateProperty(
                    p.id,
                    {
                      publication_status: p.publication_status === 'published' ? 'draft' : 'published',
                      published_at: p.publication_status === 'published' ? p.published_at : new Date().toISOString(),
                    },
                    p.publication_status === 'published' ? 'Bien mis en brouillon.' : 'Bien publié.'
                  )
                }
                onToggleFeatured={() => updateProperty(p.id, { is_featured: !p.is_featured }, p.is_featured ? 'Retiré de la sélection.' : 'Ajouté à la sélection.')}
                onSetAvailability={(status) => updateProperty(p.id, { availability_status: status as Property['availability_status'] }, 'Disponibilité mise à jour.')}
              />
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden lg:block bg-white border border-sand-200 overflow-x-auto">
            <table className="admin-table min-w-[980px]">
              <thead>
                <tr>
                  <th>Bien</th>
                  <th>Transaction</th>
                  <th>Prix</th>
                  <th>Statut</th>
                  <th>Disponibilité</th>
                  <th>Modifié</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((p) => {
                  const cover = pickCoverImage(p);
                  const busy = actionId === p.id;
                  return (
                    <tr key={p.id} className={busy ? 'opacity-50' : ''}>
                      <td>
                        <div className="flex items-center gap-4">
                          <div className="h-14 w-[72px] bg-sand-100 border border-sand-200 overflow-hidden flex-shrink-0">
                            {cover ? (
                              <img src={cover} alt="" className="h-full w-full object-cover" loading="lazy" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-sand-400">
                                <Building2 size={18} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-navy-900 truncate max-w-[280px]">{p.title}</p>
                              {p.is_featured && <Star size={14} className="text-[#C8A97A] fill-[#C8A97A] flex-shrink-0" />}
                            </div>
                            <p className="text-xs text-sand-500 mt-0.5 truncate">
                              {CATEGORIES.find((c) => c.value === p.category)?.singular || p.category} · {propertyLocation(p.city, p.neighborhood)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="text-sm">{p.transaction_type === 'vente' ? 'Vente' : 'Location'}</td>
                      <td className="text-sm font-medium whitespace-nowrap">{formatPrice(p.price, p.transaction_type)}</td>
                      <td>
                        <PublishPill status={p.publication_status} />
                      </td>
                      <td>
                        <AvailabilityPill status={p.availability_status} />
                      </td>
                      <td className="text-sm text-sand-600 whitespace-nowrap">{formatDateShort(p.updated_at || p.created_at)}</td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          {p.publication_status === 'published' && (
                            <a
                              href={`/biens/${p.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-9 w-9 items-center justify-center text-sand-500 hover:text-navy-900 hover:bg-sand-100 rounded-[2px]"
                              title="Voir sur le site"
                            >
                              <ExternalLink size={16} />
                            </a>
                          )}
                          <button type="button" onClick={() => updateProperty(p.id, { is_featured: !p.is_featured }, p.is_featured ? 'Retiré de la sélection.' : 'Ajouté à la sélection.')} className="inline-flex h-9 w-9 items-center justify-center text-sand-500 hover:text-navy-900 hover:bg-sand-100 rounded-[2px]" title={p.is_featured ? 'Retirer de la sélection' : 'Mettre en vedette'} disabled={busy}>
                            {p.is_featured ? <StarOff size={16} /> : <Star size={16} />}
                          </button>
                          <button type="button" onClick={() => updateProperty(p.id, { publication_status: p.publication_status === 'published' ? 'draft' : 'published', published_at: p.publication_status === 'published' ? p.published_at : new Date().toISOString() }, p.publication_status === 'published' ? 'Bien mis en brouillon.' : 'Bien publié.')} className="inline-flex h-9 w-9 items-center justify-center text-sand-500 hover:text-navy-900 hover:bg-sand-100 rounded-[2px]" title={p.publication_status === 'published' ? 'Dépublier' : 'Publier'} disabled={busy}>
                            {p.publication_status === 'published' ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                          <button type="button" onClick={() => handleDuplicate(p)} className="inline-flex h-9 w-9 items-center justify-center text-sand-500 hover:text-navy-900 hover:bg-sand-100 rounded-[2px]" title="Dupliquer" disabled={busy}>
                            <Copy size={16} />
                          </button>
                          <Link to={`/admin/biens/${p.id}/modifier`} className="inline-flex h-9 w-9 items-center justify-center text-sand-500 hover:text-navy-900 hover:bg-sand-100 rounded-[2px]" title="Modifier">
                            <Pencil size={16} />
                          </Link>
                          <button type="button" onClick={() => handleDelete(p)} className="inline-flex h-9 w-9 items-center justify-center text-sand-500 hover:text-[#B83D2E] hover:bg-[#FBEAE8] rounded-[2px]" title="Supprimer" disabled={busy}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function AdminPropertyCard({
  property: p,
  busy,
  onEdit,
  onDelete,
  onDuplicate,
  onTogglePublish,
  onToggleFeatured,
  onSetAvailability,
}: {
  property: Property;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onTogglePublish: () => void;
  onToggleFeatured: () => void;
  onSetAvailability: (status: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const cover = pickCoverImage(p);

  return (
    <div className={cn('bg-white border border-sand-200 overflow-hidden', busy && 'opacity-60')}>
      <div className="flex gap-4 p-4">
        <div className="h-24 w-28 bg-sand-100 border border-sand-200 overflow-hidden flex-shrink-0">
          {cover ? (
            <img src={cover} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-sand-400">
              <Building2 size={22} />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-medium text-navy-900 leading-snug line-clamp-2">{p.title}</p>
              <p className="mt-1 text-xs text-sand-500 truncate">
                {CATEGORIES.find((c) => c.value === p.category)?.singular || p.category} · {propertyLocation(p.city, p.neighborhood)}
              </p>
            </div>
            {p.is_featured && <Star size={14} className="text-[#C8A97A] fill-[#C8A97A] flex-shrink-0 mt-1" />}
          </div>
          <p className="mt-2 text-sm font-semibold text-navy-900">{formatPrice(p.price, p.transaction_type)}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <PublishPill status={p.publication_status} />
            <AvailabilityPill status={p.availability_status} />
          </div>
        </div>
      </div>

      <div className="border-t border-sand-100 px-4 py-3 flex items-center justify-between gap-3">
        <button type="button" onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-2 text-sm text-sand-600 hover:text-navy-900">
          <MoreHorizontal size={16} />
          Actions
        </button>
        <button type="button" onClick={onEdit} className="inline-flex items-center gap-2 text-sm font-medium text-navy-900">
          <Pencil size={15} />
          Modifier
        </button>
      </div>

      {open && (
        <div className="border-t border-sand-200 bg-sand-50 p-3 grid grid-cols-2 gap-2">
          <ActionBtn onClick={onTogglePublish} disabled={busy}>{p.publication_status === 'published' ? 'Dépublier' : 'Publier'}</ActionBtn>
          <ActionBtn onClick={onToggleFeatured} disabled={busy}>{p.is_featured ? 'Retirer vedette' : 'Mettre en vedette'}</ActionBtn>
          <ActionBtn onClick={onDuplicate} disabled={busy}>Dupliquer</ActionBtn>
          {p.publication_status === 'published' && (
            <a href={`/biens/${p.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-3 py-2.5 text-sm border border-sand-200 bg-white text-navy-900">
              Voir sur le site
            </a>
          )}
          <select
            className="col-span-2 input-field py-2.5 text-sm"
            value={p.availability_status}
            onChange={(e) => onSetAvailability(e.target.value)}
            disabled={busy}
          >
            <option value="available">Disponible</option>
            <option value="sold">Vendu</option>
            <option value="rented">Loué</option>
          </select>
          <button type="button" onClick={onDelete} disabled={busy} className="col-span-2 inline-flex items-center justify-center px-3 py-2.5 text-sm border border-[#F0D2CE] bg-white text-[#B83D2E] hover:bg-[#FBEAE8]">
            Supprimer le bien
          </button>
        </div>
      )}
    </div>
  );
}

function ActionBtn({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center justify-center px-3 py-2.5 text-sm border border-sand-200 bg-white text-navy-900 hover:bg-sand-50 disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function PublishPill({ status }: { status: Property['publication_status'] }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] uppercase rounded-[2px]',
        status === 'published' ? 'bg-[#EDF7F1] text-[#2E7D57]' : 'bg-sand-100 text-sand-600'
      )}
    >
      {PUBLICATION_LABEL[status]}
    </span>
  );
}

function AvailabilityPill({ status }: { status: Property['availability_status'] }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] uppercase rounded-[2px]',
        status === 'available' && 'bg-[#EDF3FA] text-[#2F5E8A]',
        status === 'sold' && 'bg-[#FBEAE8] text-[#A13D33]',
        status === 'rented' && 'bg-[#F5F0E8] text-[#7A6242]'
      )}
    >
      {AVAILABILITY_LABEL[status]}
    </span>
  );
}
