import { cn } from '@/lib/format';
import { BRAND_LOGO_ALT, BRAND_LOGO_SRC } from '@/lib/constants';

export { BRAND_LOGO_ALT, BRAND_LOGO_SRC };

type BrandLogoVariant = 'light' | 'navy' | 'original';

type BrandLogoProps = {
  /**
   * light: for dark backgrounds (logo shown as-is/light with subtle shadow)
   * navy: for light backgrounds (logo recolored to navy)
   * original: no filter (use as-is)
   */
  variant?: BrandLogoVariant;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  draggable?: boolean;
  /** Intrinsic width/height preserve aspect ratio and reduce layout shift. */
  width?: number;
  height?: number;
};

const variantStyle: Record<BrandLogoVariant, React.CSSProperties> = {
  // The official logo asset is a light/white mark on transparent background.
  // On dark/hero backgrounds we keep it light with a subtle shadow for legibility.
  light: {
    filter: 'drop-shadow(0 1px 10px rgba(0,0,0,0.18))',
  },
  // On light backgrounds we recolor it to the brand navy.
  navy: {
    filter:
      'brightness(0) saturate(100%) invert(11%) sepia(52%) saturate(686%) hue-rotate(173deg) brightness(94%) contrast(95%)',
  },
  original: {},
};

export function BrandLogo({
  variant = 'navy',
  className,
  loading = 'eager',
  fetchPriority = 'auto',
  draggable = false,
  width = 1774,
  height = 887,
}: BrandLogoProps) {
  return (
    <img
      src={BRAND_LOGO_SRC}
      alt={BRAND_LOGO_ALT}
      width={width}
      height={height}
      className={cn('w-auto select-none', className)}
      style={variantStyle[variant]}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      draggable={draggable}
    />
  );
}
