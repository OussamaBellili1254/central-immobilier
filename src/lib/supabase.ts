import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_PROJECT_URL ||
  ''
).toString().trim();

const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLIC_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLIC_KEY ||
  import.meta.env.VITE_SUPABASE_KEY ||
  ''
).toString().trim();

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabaseConfigError = !supabaseConfigured
  ? "La connexion à Supabase n'est pas configurée. Définissez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY (clé publishable/anon) dans les variables d'environnement, puis redéployez."
  : null;

if (!supabaseConfigured) {
  // eslint-disable-next-line no-console
  console.error(
    '[CENTRAL IMMOBILIER] Supabase non configuré. ' +
      'Variables attendues: VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY. ' +
      'Sur Vercel: Project Settings > Environment Variables, puis redeploy.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'central-immobilier-auth',
    },
  }
);

export const PROPERTY_IMAGES_BUCKET = 'property-images';

export function getPublicImageUrl(storagePath: string): string {
  if (!storagePath) return '';
  if (storagePath.startsWith('http://') || storagePath.startsWith('https://')) return storagePath;
  const { data } = supabase.storage.from(PROPERTY_IMAGES_BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}
