import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect, useLayoutEffect } from 'react';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Calls start once the page has loaded and the browser has a free moment. Returns a way to cancel.
export function whenIdle(start) {
  let id;
  const idle = () => { id = window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 200); };
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
  return () => {
    window.removeEventListener('load', idle);
    if (window.cancelIdleCallback) cancelIdleCallback(id);
    else clearTimeout(id);
  };
}

// Runs scroll animations for one section and cleans them up. Skipped for people who ask for less motion.
export function useMotion(ref, setup) {
  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia(ref);
    mm.add('(prefers-reduced-motion: no-preference)', () => setup(ref.current));
    return () => mm.revert();
  }, []);
}

let lenis;
export function useSmoothScroll() {
  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.('a[href*="#"]');
      if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || link.pathname !== window.location.pathname) return;
      const target = document.querySelector(link.hash);
      if (!target) return;
      e.preventDefault();
      history.pushState(null, '', link.hash);
      if (lenis) lenis.scrollTo(target, { duration: 1.4, force: true });
      else target.scrollIntoView();
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);
    // Pinned sections change the page height, so a link like /#work can only be placed after they are measured.
    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
      const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
      else target.scrollIntoView();
    });
    let tick;
    if (!prefersReduced()) {
      lenis = new Lenis({ lerp: 0.11 });
      lenis.on('scroll', ScrollTrigger.update);
      tick = (t) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    return () => {
      document.removeEventListener('click', onClick);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = undefined;
    };
  }, []);
}
export const lockScroll = (on) => (on ? lenis?.stop() : lenis?.start());
