import { useEffect, useState, type ReactNode } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useToast } from '@/components/ui/Toast';
import { PageLoader, Spinner } from '@/components/ui/Spinner';

interface SettingsForm {
  agency_name: string;
  phone: string;
  phone_secondary: string;
  email: string;
  whatsapp: string;
  address: string;
  city: string;
  description: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  tiktok_url: string;
  map_url: string;
  hero_title: string;
  hero_subtitle: string;
}

export function AdminSettingsPage() {
  const { settings, loading: loadingSettings, refresh } = useSiteSettings();
  const { showToast } = useToast();
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loadingSettings) {
      setForm({
        agency_name: settings.agency_name || '',
        phone: settings.phone || '',
        phone_secondary: settings.phone_secondary || '',
        email: settings.email || '',
        whatsapp: settings.whatsapp || '',
        address: settings.address || '',
        city: settings.city || '',
        description: settings.description || '',
        facebook_url: settings.facebook_url || '',
        instagram_url: settings.instagram_url || '',
        linkedin_url: settings.linkedin_url || '',
        tiktok_url: settings.tiktok_url || '',
        map_url: settings.map_url || '',
        hero_title: settings.hero_title || '',
        hero_subtitle: settings.hero_subtitle || '',
      });
    }
  }, [loadingSettings, settings]);

  const set = (key: keyof SettingsForm, value: string) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError(null);
    setSaving(true);
    try {
      const payload = {
        key: 'main',
        agency_name: form.agency_name.trim() || 'CENTRAL IMMOBILIER',
        phone: form.phone.trim(),
        phone_secondary: form.phone_secondary.trim() || null,
        email: form.email.trim(),
        whatsapp: form.whatsapp.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        description: form.description.trim(),
        facebook_url: form.facebook_url.trim() || null,
        instagram_url: form.instagram_url.trim() || null,
        linkedin_url: form.linkedin_url.trim() || null,
        tiktok_url: form.tiktok_url.trim() || null,
        map_url: form.map_url.trim() || null,
        hero_title: form.hero_title.trim(),
        hero_subtitle: form.hero_subtitle.trim(),
        updated_at: new Date().toISOString(),
      };

      // Upsert by key
      const { error: upsertError } = await supabase
        .from('site_settings')
        .upsert(payload, { onConflict: 'key' });

      if (upsertError) throw upsertError;

      await refresh();
      showToast('Paramètres enregistrés.', 'success');
    } catch (err: any) {
      console.error(err);
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('row-level security') || msg.includes('permission')) {
        setError("Permissions insuffisantes. Vérifiez que votre compte est bien administrateur.");
      } else {
        setError("L'enregistrement a échoué. Veuillez réessayer.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loadingSettings || !form) return <PageLoader label="Chargement des paramètres…" />;

  return (
    <div className="max-w-4xl">
      <form onSubmit={onSave} className="space-y-6">
        {error && (
          <div className="border border-[#F0D2CE] bg-[#FBEAE8] px-5 py-4 text-sm text-[#8E332A] leading-relaxed">
            {error}
          </div>
        )}

        <SettingsSection title="Coordonnées de l'agence" description="Ces informations sont affichées sur le site (en-tête, pied de page, page contact).">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Nom de l'agence">
              <input className="input-field" value={form.agency_name} onChange={(e) => set('agency_name', e.target.value)} />
            </Field>
            <Field label="E-mail">
              <input type="email" className="input-field" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="contact@..." />
            </Field>
            <Field label="Téléphone principal">
              <input className="input-field" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+216 20 320 948" />
            </Field>
            <Field label="Téléphone secondaire">
              <input className="input-field" value={form.phone_secondary} onChange={(e) => set('phone_secondary', e.target.value)} placeholder="+216 XX XXX XXX" />
            </Field>
            <Field label="WhatsApp" hint="Numéro au format international, ex. +21620320948">
              <input className="input-field" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="+216 20 320 948" />
            </Field>
            <Field label="Ville / Pays">
              <input className="input-field" value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="Tunisie" />
            </Field>
          </div>
          <div className="mt-5">
            <Field label="Adresse">
              <input className="input-field" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Adresse de l'agence" />
            </Field>
          </div>
          <div className="mt-5">
            <Field label="Présentation courte">
              <textarea className="input-field" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Description de l'agence..." />
            </Field>
          </div>
        </SettingsSection>

        <SettingsSection title="Page d'accueil" description="Personnalisez le titre et le sous-titre affichés dans la section principale.">
          <div className="space-y-5">
            <Field label="Titre principal">
              <input className="input-field" value={form.hero_title} onChange={(e) => set('hero_title', e.target.value)} />
            </Field>
            <Field label="Sous-titre">
              <textarea className="input-field" rows={3} value={form.hero_subtitle} onChange={(e) => set('hero_subtitle', e.target.value)} />
            </Field>
          </div>
        </SettingsSection>

        <SettingsSection title="Réseaux sociaux & carte" description="Liens optionnels affichés dans le pied de page.">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Facebook">
              <input className="input-field" value={form.facebook_url} onChange={(e) => set('facebook_url', e.target.value)} placeholder="https://facebook.com/..." />
            </Field>
            <Field label="Instagram">
              <input className="input-field" value={form.instagram_url} onChange={(e) => set('instagram_url', e.target.value)} placeholder="https://instagram.com/..." />
            </Field>
            <Field label="LinkedIn">
              <input className="input-field" value={form.linkedin_url} onChange={(e) => set('linkedin_url', e.target.value)} placeholder="https://linkedin.com/..." />
            </Field>
            <Field label="TikTok">
              <input className="input-field" value={form.tiktok_url} onChange={(e) => set('tiktok_url', e.target.value)} placeholder="https://tiktok.com/@..." />
            </Field>
          </div>
          <div className="mt-5">
            <Field label="Lien Google Maps (optionnel)">
              <input className="input-field" value={form.map_url} onChange={(e) => set('map_url', e.target.value)} placeholder="https://maps.google.com/..." />
            </Field>
          </div>
        </SettingsSection>

        <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <Spinner size={16} /> : <Save size={16} />}
            {saving ? 'Enregistrement…' : 'Enregistrer les paramètres'}
          </button>
          <p className="text-sm text-sand-500">Les modifications seront visibles sur le site après enregistrement.</p>
        </div>
      </form>
    </div>
  );
}

function SettingsSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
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

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="input-label">{label}</label>
      {children}
      {hint && <p className="input-hint">{hint}</p>}
    </div>
  );
}
