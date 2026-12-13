import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { PropertyForm } from '@/components/admin/PropertyForm';
import { PageLoader } from '@/components/ui/Spinner';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function AdminPropertyNewPage() {
  const navigate = useNavigate();
  const [propertyId] = useState(() => generateId());
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const createDraft = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setError("Session expirée. Veuillez vous reconnecter.");
          return;
        }

        const now = new Date().toISOString();
        const slug = `nouveau-bien-${propertyId.replace(/-/g, '').slice(0, 8)}`;

        const { error: insertError } = await supabase.from('properties').insert({
          id: propertyId,
          title: 'Nouveau bien',
          slug,
          description: null,
          transaction_type: 'vente',
          category: 'appartement',
          price: 0,
          city: 'Tunis',
          neighborhood: null,
          address: null,
          surface_m2: null,
          bedrooms: null,
          bathrooms: null,
          living_rooms: null,
          floor: null,
          total_floors: null,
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
          published_at: null,
          created_by: user.id,
        });

        if (insertError) {
          console.error('[new property]', insertError);
          const msg = insertError.message?.toLowerCase() || '';
          if (msg.includes('row-level security') || msg.includes('permission')) {
            setError("Impossible de créer un brouillon : permissions insuffisantes. Vérifiez que votre compte est bien configuré comme administrateur dans Supabase.");
          } else if (msg.includes('relation') && msg.includes('does not exist')) {
            setError("La base de données n'est pas encore configurée. Veuillez exécuter la migration SQL dans Supabase.");
          } else {
            setError("Impossible de créer un nouveau bien. Vérifiez la configuration Supabase.");
          }
          return;
        }

        setReady(true);
      } catch (err) {
        console.error(err);
        setError("Une erreur est survenue lors de la création du brouillon.");
      }
    };

    createDraft();
  }, [propertyId]);

  if (error) {
    return (
      <div className="max-w-2xl">
        <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-5 py-4 text-sm text-[#8E332A] leading-relaxed">
          <p className="font-medium mb-1">Erreur</p>
          <p>{error}</p>
        </div>
        <button type="button" onClick={() => navigate('/admin/biens')} className="btn-outline mt-6">
          Retour aux biens
        </button>
      </div>
    );
  }

  if (!ready) {
    return <PageLoader label="Préparation du formulaire…" />;
  }

  return <PropertyForm propertyId={propertyId} mode="create" />;
}
