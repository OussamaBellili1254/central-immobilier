import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { SiteSettings } from '@/types';
import { BRAND } from '@/lib/constants';

export const DEFAULT_SETTINGS: Omit<SiteSettings, 'id' | 'updated_at'> & { id: string; updated_at: string } = {
  id: '',
  key: 'main',
  agency_name: BRAND.name,
  phone: '+216 20 320 948',
  phone_secondary: null,
  email: BRAND.email,
  whatsapp: '+216 20 320 948',
  address: 'Tunis',
  city: 'Tunisie',
  description:
    "CENTRAL IMMOBILIER est une agence immobilière basée en Tunisie, spécialisée dans la vente et la location de biens résidentiels et professionnels. Nous accompagnons nos clients avec rigueur, discrétion et exigence à chaque étape de leur projet.",
  facebook_url: null,
  instagram_url: null,
  linkedin_url: null,
  tiktok_url: null,
  map_url: null,
  hero_title: 'Votre projet immobilier commence ici.',
  hero_subtitle: 'Découvrez une sélection de biens immobiliers en vente et en location en Tunisie.',
  updated_at: '',
};

interface SiteSettingsContextValue {
  settings: typeof DEFAULT_SETTINGS;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refresh: async () => {},
});

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('key', 'main')
      .maybeSingle();

    if (!error && data) {
      setSettings({ ...DEFAULT_SETTINGS, ...(data as SiteSettings) });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, refresh: fetchSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
