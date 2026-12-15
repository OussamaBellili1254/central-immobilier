import { BRAND_LOGO_ALT, BRAND_LOGO_SRC } from '@/lib/constants';
import { cn } from '@/lib/format';

type PropertyPhotoWatermarkProps = {
  className?: string;
  size?: 'default' | 'sm';
};

/**
 * Visual anti-copy watermark for property photos.
 * Renders the official CENTRAL IMMOBILIER logo centered over the image container.
 * This is a visual overlay only — it does NOT modify the original image file.
 */
export function PropertyPhotoWatermark({ className, size = 'default' }: PropertyPhotoWatermarkProps) {
  const sizeClasses = size === 'sm' ? 'w-[26%] min-w-[52px] max-w-[110px]' : 'w-[22%] min-w-[90px] max-w-[240px]';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 z-10 flex items-center justify-center select-none',
        className
      )}
    >
      <img
        src={BRAND_LOGO_SRC}
        alt=""
        width={1774}
        height={887}
        draggable={false}
        loading="lazy"
        decoding="async"
        className={cn('h-auto object-contain opacity-[0.18]', sizeClasses)}
        style={{
          // White mark with a dark halo so it stays visible on both light and dark photos.
          filter:
            'brightness(0) invert(1) drop-shadow(0 0 1px rgba(0,0,0,0.75)) drop-shadow(0 0 4px rgba(0,0,0,0.25))',
        }}
      />
    </div>
  );
}
