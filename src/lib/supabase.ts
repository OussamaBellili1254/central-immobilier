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

export type ImageVariant = 'thumb' | 'card' | 'gallery' | 'full';

const IMAGE_VARIANTS: Record<ImageVariant, { width: number; quality: number }> = {
  thumb: { width: 480, quality: 72 },
  card: { width: 960, quality: 75 },
  gallery: { width: 1600, quality: 78 },
  full: { width: 1920, quality: 82 },
};

/** Original/public object URL (no transform). Use for admin/storage management. */
export function getPublicImageUrl(storagePath: string): string {
  if (!storagePath) return '';
  if (storagePath.startsWith('http://') || storagePath.startsWith('https://')) return storagePath;
  const { data } = supabase.storage.from(PROPERTY_IMAGES_BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

/**
 * Optimized derivative URL for public display (Supabase image transform).
 * Avoids embedding the original high-resolution object URL in public pages.
 * Falls back to the original public URL when the URL is not a Supabase storage
 * object URL. Callers should also use <ProtectedImage> which falls back if the
 * transform endpoint is unavailable.
 */
export function getProtectedImageUrl(storagePathOrUrl: string, variant: ImageVariant = 'gallery'): string {
  const original = getPublicImageUrl(storagePathOrUrl);
  if (!original) return '';
  const marker = '/storage/v1/object/public/';
  if (!original.includes(marker)) return original;
  const transformed = original.replace(marker, '/storage/v1/render/image/public/');
  const { width, quality } = IMAGE_VARIANTS[variant];
  const sep = transformed.includes('?') ? '&' : '?';
  // Request WebP for smaller payloads; ProtectedImage falls back to original on error.
  return `${transformed}${sep}width=${width}&quality=${quality}&resize=contain&format=webp`;
}
