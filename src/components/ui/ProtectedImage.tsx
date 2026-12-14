import { useEffect, useState, type CSSProperties, type ImgHTMLAttributes, type SyntheticEvent } from 'react';
import { cn } from '@/lib/format';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError' | 'alt'> & {
  src: string;
  alt: string;
  /** Fallback URL if the primary src fails (e.g. image transform unavailable). */
  fallbackSrc?: string;
};

/**
 * Image with lightweight browser-side protections for public property photos.
 * - Disables context menu and dragging
 * - Disables selection
 * - Falls back to original URL if optimized derivative fails
 *
 * Note: this deters casual saving/copying only; it cannot prevent screenshots or
 * determined extraction via browser developer tools.
 */
export function ProtectedImage({
  src,
  fallbackSrc,
  className,
  style,
  onContextMenu,
  onDragStart,
  alt,
  ...rest
}: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src, fallbackSrc]);

  const effectiveSrc = failed && fallbackSrc ? fallbackSrc : src;

  const handleError = (_e: SyntheticEvent<HTMLImageElement>) => {
    if (!failed && fallbackSrc && effectiveSrc !== fallbackSrc) {
      setFailed(true);
    }
  };

  const mergedStyle: CSSProperties & { WebkitUserDrag?: string; WebkitTouchCallout?: string } = {
    ...(style as CSSProperties | undefined),
    WebkitUserDrag: 'none',
    WebkitTouchCallout: 'none',
    userSelect: 'none',
  };

  return (
    <img
      {...rest}
      data-protected="true"
      src={effectiveSrc}
      alt={alt}
      draggable={false}
      onDragStart={(e) => {
        e.preventDefault();
        onDragStart?.(e);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu?.(e);
      }}
      onError={handleError}
      className={cn('select-none pointer-events-auto', className)}
      style={mergedStyle}
    />
  );
}
