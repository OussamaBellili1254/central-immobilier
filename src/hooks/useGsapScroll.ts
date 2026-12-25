import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useGsapScroll(
  callback: (gsapInstance: typeof gsap, ScrollTriggerInstance: typeof ScrollTrigger) => void,
  deps: unknown[] = []
) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      callback(gsap, ScrollTrigger);
    }, ref.current);
    return () => ctx.revert();
  }, deps);
  return ref;
}

export { gsap, ScrollTrigger };
