import { cn } from '@/lib/format';

type Props = {
  /** Optional extra classes for the overlay wrapper (e.g. to adjust z-index in lightbox). */
  className?: string;
  /** Size variant. Default fits standard cards/galleries; 'sm' for thumbnails. */
  size?: 'sm' | 'md';
};

/**
 * Visual watermark overlay for property photographs.
 * Renders the official CENTRAL IMMOBILIER logo centered over the image container.
 * The parent container must be positioned (relative/absolute/fixed) and overflow-hidden.
 * Pointer-events are disabled so it never blocks clicks, swipes, zoom, or lightbox controls.
 */
export function PropertyPhotoWatermark({ className, size = 'md' }: Props) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 z-[5] flex select-none items-center justify-center',
        className,
      )}
    >
      <img
        src="/central-immobilier-logo.png"
        alt=""
        draggable={false}
        loading="eager"
        decoding="async"
        className={cn(
          'h-auto object-contain',
          size === 'sm' ? 'w-[28%] min-w-[28px] max-w-[90px]' : 'w-[22%] min-w-[64px] max-w-[260px]',
        )}
        style={{ opacity: 0.18 }}
      />
    </div>
  );
}
