import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/format';

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Vertical offset in px (positive = starts lower). */
  y?: number;
  /** Horizontal offset in px (positive = starts right). */
  x?: number;
  duration?: number;
  once?: boolean;
  /** Viewport amount (0-1) required before triggering. */
  amount?: number;
  scale?: number;
  /** Render as a different element. */
  as?: 'div' | 'section' | 'article' | 'li' | 'span' | 'p' | 'h1' | 'h2' | 'h3';
};

const easeOut = [0.22, 1, 0.36, 1] as const;

/**
 * Subtle scroll-reveal animation (fade + translate).
 * Respects prefers-reduced-motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  x = 0,
  duration = 0.7,
  once = true,
  amount = 0.2,
  scale = 1,
  as = 'div',
}: RevealProps) {
  const reduce = useReducedMotion();
  const Tag = motion[as] as typeof motion.div;

  if (reduce) {
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once, amount }}
      transition={{ duration, delay, ease: easeOut }}
    >
      {children}
    </Tag>
  );
}

type StaggerProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
  amount?: number;
};

/** Container that staggers its StaggerItem children. */
export function Stagger({
  children,
  className,
  delay = 0,
  stagger = 0.1,
  once = true,
  amount = 0.15,
}: StaggerProps) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

type StaggerItemProps = {
  children: ReactNode;
  className?: string;
  y?: number;
  duration?: number;
};

export function StaggerItem({ children, className, y = 22, duration = 0.65 }: StaggerItemProps) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        show: { opacity: 1, y: 0, transition: { duration, ease: easeOut } },
      }}
    >
      {children}
    </motion.div>
  );
}

type CountUpProps = {
  value: number;
  className?: string;
  duration?: number;
  /** Text shown before the number (e.g. '+'). */
  prefix?: string;
  /** Text shown after the number (e.g. '%'). */
  suffix?: string;
};

/**
 * Animated number counter. Only use for real statistics from the database.
 * Respects prefers-reduced-motion.
 */
export function CountUp({ value, className, duration = 1.6, prefix = '', suffix = '' }: CountUpProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce, value]);

  useEffect(() => {
    if (!started || reduce) return;
    let raf = 0;
    const start = performance.now();
    const total = duration * 1000;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / total, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, value, duration, reduce]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display.toLocaleString('fr-TN')}
      {suffix}
    </span>
  );
}

/** A subtle hover/press scale for interactive cards/buttons. */
export const hoverLift = {
  rest: { y: 0 },
  hover: { y: -4, transition: { duration: 0.35, ease: easeOut } },
};

export function MotionDiv(props: HTMLMotionProps<'div'> & { className?: string }) {
  const { className, ...rest } = props;
  return <motion.div className={cn(className)} {...rest} />;
}

type ImageRevealProps = {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
};

/**
 * Image reveal with animated mask (clip-path) on scroll into view.
 */
export function ImageReveal({
  src,
  alt,
  className,
  imgClassName,
  delay = 0,
  direction = 'up',
}: ImageRevealProps) {
  const reduce = useReducedMotion();
  const clipFrom =
    direction === 'up'
      ? 'inset(100% 0% 0% 0%)'
      : direction === 'down'
        ? 'inset(0% 0% 100% 0%)'
        : direction === 'left'
          ? 'inset(0% 100% 0% 0%)'
          : 'inset(0% 0% 0% 100%)';

  if (reduce) {
    return (
      <div className={className}>
        <img src={src} alt={alt} className={imgClassName} />
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      style={{ overflow: 'hidden' }}
      initial={{ clipPath: clipFrom }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.img
        src={src}
        alt={alt}
        className={imgClassName}
        initial={{ scale: 1.15 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 1.6, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.div>
  );
}
