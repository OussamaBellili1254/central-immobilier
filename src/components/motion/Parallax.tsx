import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import type { ReactNode } from 'react';

type ParallaxProps = {
  children: ReactNode;
  className?: string;
  speed?: number;
  offset?: number;
};

export function Parallax({ children, className, speed = 0.3, offset = 0 }: ParallaxProps) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [offset, offset + (speed * 200)]);

  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} style={{ y }}>
      {children}
    </motion.div>
  );
}

type ParallaxImageProps = {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  speed?: number;
};

export function ParallaxImage({ src, alt, className, imgClassName, speed = 0.2 }: ParallaxImageProps) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', `${speed * 100}%`]);

  return (
    <div className={className} style={{ overflow: 'hidden' }}>
      {reduce ? (
        <img src={src} alt={alt} className={imgClassName} loading="lazy" />
      ) : (
        <motion.img src={src} alt={alt} className={imgClassName} style={{ y, scale: 1.15 }} loading="lazy" />
      )}
    </div>
  );
}
