import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Eye, ArrowLeft, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Property, PropertyImage } from '@/types';
import { CATEGORIES, CITIES, TRANSACTION_TYPES } from '@/lib/constants';
import { buildPropertySlug } from '@/lib/format';
import { useToast } from '@/components/ui/Toast';
import { Spinner } from '@/components/ui/Spinner';
import { ImageUploader, type UploadedImage } from './ImageUploader';

type FormData = {
  title: string;
  description: string;
  transaction_type: 'vente' | 'location';
  category: string;
  price: string;
  city: string;
  neighborhood: string;
  address: string;
  surface_m2: string;
  bedrooms: string;
  bathrooms: string;
  living_rooms: string;
  floor: string;
  total_floors: string;
  parking: boolean;
  elevator: boolean;
  furnished: boolean;
  garden: boolean;
  terrace: boolean;
  swimming_pool: boolean;
  central_heating: boolean;
  air_conditioning: boolean;
  publication_status: 'draft' | 'published';
  availability_status: 'available' | 'sold' | 'rented';
  is_featured: boolean;
};

const EMPTY_FORM: FormData = {
  title: '',
  description: '',
  transaction_type: 'vente',
  category: 'appartement',
  price: '',
  city: '',
  neighborhood: '',
  address: '',
  surface_m2: '',
  bedrooms: '',
  bathrooms: '',
  living_rooms: '',
  floor: '',
  total_floors: '',
  parking: false,
  elevator: false,
  furnished: false,
  garden: false,
  terrace: false,
  swimming_pool: false,
  central_heating: false,
  air_conditioning: false,
  publication_status: 'draft',
  availability_status: 'available',
  is_featured: false,
};

function propertyToForm(p: Property): FormData {
  return {
    title: p.title || '',
    description: p.description || '',
    transaction_type: p.transaction_type,
    category: p.category,
    price: p.price != null ? String(p.price) : '',
    city: p.city || '',
    neighborhood: p.neighborhood || '',
    address: p.address || '',
    surface_m2: p.surface_m2 != null ? String(p.surface_m2) : '',
    bedrooms: p.bedrooms != null ? String(p.bedrooms) : '',
    bathrooms: p.bathrooms != null ? String(p.bathrooms) : '',
    living_rooms: p.living_rooms != null ? String(p.living_rooms) : '',
    floor: p.floor != null ? String(p.floor) : '',
    total_floors: p.total_floors != null ? String(p.total_floors) : '',
    parking: !!p.parking,
    elevator: !!p.elevator,
    furnished: !!p.furnished,
    garden: !!p.garden,
    terrace: !!p.terrace,
    swimming_pool: !!p.swimming_pool,
    central_heating: !!p.central_heating,
    air_conditioning: !!p.air_conditioning,
    publication_status: p.publication_status,
    availability_status: p.availability_status,
    is_featured: !!p.is_featured,
  };
}

interface PropertyFormProps {
  propertyId: string;
  initialProperty?: Property | null;
  initialImages?: UploadedImage[];
  mode: 'create' | 'edit';
}

export function PropertyForm({ propertyId, initialProperty, initialImages = [], mode }: PropertyFormProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState<FormData>(initialProperty ? propertyToForm(initialProperty) : EMPTY_FORM);
  const [images, setImages] = useState<UploadedImage[]>(initialImages);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedOnce, setSavedOnce] = useState(mode === 'edit');

  useEffect(() => {
    if (initialProperty) {
      setForm(propertyToForm(initialProperty));
      setSavedOnce(true);
    }
  }, [initialProperty]);

  useEffect(() => {
    setImages(initialImages);
  }, [initialImages]);

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const isValid = useMemo(() => {
    return (
      form.title.trim().length > 0 &&
      form.category.trim().length > 0 &&
      form.city.trim().length > 0 &&
      form.price.trim().length > 0 &&
      !Number.isNaN(Number(form.price))
    );
  }, [form]);

  const buildPayload = (statusOverride?: 'draft' | 'published') => {
    const publication_status = statusOverride || form.publication_status;
    return {
      id: propertyId,
      title: form.title.trim(),
      slug: initialProperty?.slug || buildPropertySlug(form.title.trim(), form.city.trim() || 'tunisie', propertyId),
      description: form.description.trim() || null,
      transaction_type: form.transaction_type,
      category: form.category,
      price: Number(form.price),
      city: form.city.trim(),
      neighborhood: form.neighborhood.trim() || null,
      address: form.address.trim() || null,
      surface_m2: form.surface_m2 ? Number(form.surface_m2) : null,
      bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
      living_rooms: form.living_rooms ? Number(form.living_rooms) : null,
      floor: form.floor ? Number(form.floor) : null,
      total_floors: form.total_floors ? Number(form.total_floors) : null,
      parking: form.parking,
      elevator: form.elevator,
      furnished: form.furnished,
      garden: form.garden,
      terrace: form.terrace,
      swimming_pool: form.swimming_pool,
      central_heating: form.central_heating,
      air_conditioning: form.air_conditioning,
      publication_status,
      availability_status: form.availability_status,
      is_featured: form.is_featured,
      published_at:
        publication_status === 'published'
          ? initialProperty?.published_at || new Date().toISOString()
          : initialProperty?.published_at || null,
    };
  };

  const save = async (statusOverride?: 'draft' | 'published') => {
    setError(null);
    if (!form.title.trim()) { setError('Le titre du bien est obligatoire.'); return; }
    if (!form.category) { setError('Veuillez sélectionner une catégorie.'); return; }
    if (!form.city.trim()) { setError('La ville est obligatoire.'); return; }
    if (!form.price.trim() || Number.isNaN(Number(form.price)) || Number(form.price) < 0) {
      setError('Veuillez indiquer un prix valide.');
      return;
    }

    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const payload = buildPayload(statusOverride);
      const row = { ...payload, created_by: initialProperty?.created_by || user?.id || null };

      const { error: upsertError } = await supabase
        .from('properties')
        .upsert(row, { onConflict: 'id' });

      if (upsertError) throw upsertError;

      setSavedOnce(true);
      if (statusOverride) set('publication_status', statusOverride);

      showToast(statusOverride === 'published' ? 'Bien publié avec succès.' : 'Bien enregistré.', 'success');

      // After first create, move to edit URL so refresh works naturally
      if (mode === 'create') {
        navigate(`/admin/biens/${propertyId}/modifier`, { replace: true });
      }
    } catch (err: any) {
      console.error('[save property]', err);
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('duplicate') && msg.includes('slug')) {
        setError("Ce titre génère un lien déjà utilisé. Modifiez légèrement le titre du bien.");
      } else if (msg.includes('row-level security') || msg.includes('permission')) {
        setError("Vous n'avez pas les droits nécessaires pour enregistrer ce bien. Vérifiez votre session administrateur.");
      } else {
        setError("L'enregistrement a échoué. Vérifiez votre connexion et la configuration Supabase.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!savedOnce) {
      navigate('/admin/biens');
      return;
    }
    const ok = window.confirm(`Supprimer ce bien ?\n\nCette action est irréversible.`);
    if (!ok) return;
    setDeleting(true);
    try {
      const { data: imgs } = await supabase
        .from('property_images')
        .select('storage_path')
        .eq('property_id', propertyId);
      const paths = (imgs || [])
        .map((i: any) => i.storage_path as string)
        .filter((p: string) => p && !p.startsWith('http'));

      const { error: deleteError } = await supabase.from('properties').delete().eq('id', propertyId);
      if (deleteError) throw deleteError;

      if (paths.length > 0) {
        const { data: remaining } = await supabase.from('property_images').select('storage_path').in('storage_path', paths);
        const stillUsed = new Set((remaining || []).map((r: any) => r.storage_path));
        const toRemove = paths.filter((p: string) => !stillUsed.has(p));
        if (toRemove.length > 0) await supabase.storage.from('property-images').remove(toRemove);
      }

      showToast('Bien supprimé.', 'success');
      navigate('/admin/biens');
    } catch (err) {
      console.error(err);
      showToast('La suppression a échoué.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={() => navigate('/admin/biens')} className="inline-flex items-center gap-2 text-sm text-sand-600 hover:text-navy-900 self-start">
          <ArrowLeft size={16} />
          Retour aux biens
        </button>
        <div className="flex flex-col sm:flex-row gap-3">
          {mode === 'edit' && initialProperty?.publication_status === 'published' && (
            <a
              href={`/biens/${initialProperty.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline btn-sm"
            >
              <Eye size={15} />
              Voir sur le site
            </a>
          )}
        </div>
      </div>

      {error && (
        <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-5 py-4 text-sm text-[#8E332A] leading-relaxed">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">
          {/* General */}
          <Section title="Informations générales" description="Les informations principales affichées sur le site.">
            <div className="space-y-5">
              <Field label="Titre du bien" required>
                <input className="input-field" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Ex. Villa contemporaine avec piscine à La Marsa" />
              </Field>
              <Field label="Description">
                <textarea className="input-field" rows={7} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Décrivez le bien, ses atouts, son environnement..." />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Transaction" required>
                  <select className="input-field" value={form.transaction_type} onChange={(e) => set('transaction_type', e.target.value as FormData['transaction_type'])}>
                    {TRANSACTION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </Field>
                <Field label="Catégorie" required>
                  <select className="input-field" value={form.category} onChange={(e) => set('category', e.target.value)}>
                    {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Prix (DT)" required hint={form.transaction_type === 'location' ? 'Prix mensuel en dinars tunisiens.' : 'Prix en dinars tunisiens.'}>
                  <input type="number" min="0" className="input-field" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="Ex. 450000" />
                </Field>
                <Field label="Ville" required>
                  <select className="input-field" value={form.city} onChange={(e) => set('city', e.target.value)}>
                    <option value="">Sélectionner une ville</option>
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Quartier">
                  <input className="input-field" value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)} placeholder="Ex. Les Berges du Lac 2" />
                </Field>
                <Field label="Adresse (optionnel)">
                  <input className="input-field" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Adresse ou repère" />
                </Field>
              </div>
            </div>
          </Section>

          {/* Details */}
          <Section title="Détails du bien" description="Précisez les caractéristiques du bien.">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <Field label="Surface (m²)">
                <input type="number" min="0" className="input-field" value={form.surface_m2} onChange={(e) => set('surface_m2', e.target.value)} placeholder="Ex. 180" />
              </Field>
              <Field label="Chambres">
                <input type="number" min="0" className="input-field" value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} placeholder="Ex. 3" />
              </Field>
              <Field label="Salles de bain">
                <input type="number" min="0" className="input-field" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} placeholder="Ex. 2" />
              </Field>
              <Field label="Salons">
                <input type="number" min="0" className="input-field" value={form.living_rooms} onChange={(e) => set('living_rooms', e.target.value)} placeholder="Ex. 1" />
              </Field>
              <Field label="Étage">
                <input type="number" min="0" className="input-field" value={form.floor} onChange={(e) => set('floor', e.target.value)} placeholder="Ex. 2" />
              </Field>
              <Field label="Étages de l'immeuble">
                <input type="number" min="0" className="input-field" value={form.total_floors} onChange={(e) => set('total_floors', e.target.value)} placeholder="Ex. 5" />
              </Field>
            </div>
          </Section>

          {/* Amenities */}
          <Section title="Équipements & prestations" description="Cochez les équipements disponibles.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CheckField label="Parking" checked={form.parking} onChange={(v) => set('parking', v)} />
              <CheckField label="Ascenseur" checked={form.elevator} onChange={(v) => set('elevator', v)} />
              <CheckField label="Meublé" checked={form.furnished} onChange={(v) => set('furnished', v)} />
              <CheckField label="Jardin" checked={form.garden} onChange={(v) => set('garden', v)} />
              <CheckField label="Terrasse" checked={form.terrace} onChange={(v) => set('terrace', v)} />
              <CheckField label="Piscine" checked={form.swimming_pool} onChange={(v) => set('swimming_pool', v)} />
              <CheckField label="Chauffage central" checked={form.central_heating} onChange={(v) => set('central_heating', v)} />
              <CheckField label="Climatisation" checked={form.air_conditioning} onChange={(v) => set('air_conditioning', v)} />
            </div>
          </Section>

          {/* Photos */}
          <Section title="Photos du bien" description="Ajoutez des photos depuis votre iPhone ou votre ordinateur. Vous pouvez les réorganiser et choisir la photo principale.">
            <ImageUploader
              propertyId={propertyId}
              images={images}
              onImagesChange={setImages}
            />
          </Section>
        </div>

        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white border border-sand-200 p-6 sticky top-[100px]">
            <h3 className="font-serif text-xl text-navy-900">Publication</h3>
            <p className="mt-2 text-sm text-sand-600">Contrôlez la visibilité et le statut du bien.</p>

            <div className="mt-6 space-y-5">
              <Field label="Statut de publication">
                <select className="input-field" value={form.publication_status} onChange={(e) => set('publication_status', e.target.value as FormData['publication_status'])}>
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                </select>
              </Field>

              <Field label="Disponibilité">
                <select className="input-field" value={form.availability_status} onChange={(e) => set('availability_status', e.target.value as FormData['availability_status'])}>
                  <option value="available">Disponible</option>
                  <option value="sold">Vendu</option>
                  <option value="rented">Loué</option>
                </select>
              </Field>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded-[2px] border-sand-300 accent-[#0F2238]"
                  checked={form.is_featured}
                  onChange={(e) => set('is_featured', e.target.checked)}
                />
                <span>
                  <span className="block text-sm font-medium text-navy-900">Mettre en vedette</span>
                  <span className="block text-xs text-sand-500 mt-1 leading-relaxed">Afficher ce bien dans la sélection de la page d'accueil.</span>
                </span>
              </label>
            </div>

            <div className="mt-8 space-y-3">
              <button type="button" onClick={() => save('published')} disabled={saving} className="btn-primary w-full">
                {saving ? <Spinner size={16} /> : <Save size={16} />}
                {saving ? 'Enregistrement…' : 'Enregistrer et publier'}
              </button>
              <button type="button" onClick={() => save('draft')} disabled={saving} className="btn-outline w-full">
                Enregistrer en brouillon
              </button>
            </div>

            <p className="mt-4 text-[11px] text-sand-500 leading-relaxed">
              Les brouillons ne sont pas visibles sur le site public.
            </p>
          </div>

          {mode === 'edit' && (
            <div className="bg-white border border-sand-200 p-6">
              <h3 className="font-serif text-xl text-navy-900">Zone sensible</h3>
              <p className="mt-2 text-sm text-sand-600 leading-relaxed">
                La suppression est définitive et retire également les photos associées.
              </p>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 px-5 py-3 border border-[#EBCDC9] text-[#B83D2E] hover:bg-[#FBEAE8] transition-colors text-sm font-medium"
              >
                {deleting ? <Spinner size={16} /> : <Trash2 size={16} />}
                {deleting ? 'Suppression…' : 'Supprimer ce bien'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-sand-200 p-6 sm:p-7">
      <div className="mb-6 pb-5 border-b border-sand-100">
        <h2 className="font-serif text-2xl text-navy-900">{title}</h2>
        {description && <p className="mt-2 text-sm text-sand-600 leading-relaxed">{description}</p>}
      </div>
      {children}
    </div>
  );
}

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="input-label">
        {label}
        {required && <span className="text-[#B83D2E] ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="input-hint">{hint}</p>}
    </div>
  );
}

function CheckField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 px-4 py-3 border border-sand-200 bg-white cursor-pointer hover:bg-sand-50 transition-colors min-h-[48px]">
      <input
        type="checkbox"
        className="h-4 w-4 rounded-[2px] border-sand-300 accent-[#0F2238]"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="text-sm text-navy-900">{label}</span>
    </label>
  );
}
