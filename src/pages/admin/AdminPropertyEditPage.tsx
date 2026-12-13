import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { PropertyForm } from '@/components/admin/PropertyForm';
import type { Property } from '@/types';
import type { UploadedImage } from '@/components/admin/ImageUploader';
import { PageLoader } from '@/components/ui/Spinner';

export function AdminPropertyEditPage() {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*, property_images(*)')
          .eq('id', id)
          .maybeSingle();

        if (cancelled) return;
        if (error || !data) {
          console.error('[edit property] load error', error);
          setNotFound(true);
          return;
        }

        const p = data as Property;
        setProperty(p);
        const imgs = [...(p.property_images || [])]
          .sort((a, b) => {
            if (a.is_cover && !b.is_cover) return -1;
            if (!a.is_cover && b.is_cover) return 1;
            return (a.sort_order ?? 0) - (b.sort_order ?? 0);
          })
          .map((img) => ({
            id: img.id,
            property_id: img.property_id,
            storage_path: img.storage_path,
            url: img.url,
            is_cover: img.is_cover,
            sort_order: img.sort_order ?? 0,
            created_at: img.created_at,
          }));
        setImages(imgs);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <PageLoader label="Chargement du bien…" />;

  if (notFound || !property || !id) {
    return (
      <div className="max-w-2xl bg-white border border-sand-200 p-8">
        <h2 className="font-serif text-2xl text-navy-900">Bien introuvable</h2>
        <p className="mt-3 text-sand-600">Ce bien n'existe pas ou a été supprimé.</p>
        <Link to="/admin/biens" className="btn-primary mt-6 inline-flex">Retour à la liste</Link>
      </div>
    );
  }

  return <PropertyForm propertyId={id} initialProperty={property} initialImages={images} mode="edit" />;
}
