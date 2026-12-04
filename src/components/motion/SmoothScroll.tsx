'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { prefersReduced } from '@/lib/motion';
import { setLenis, getLenis, anchorFor } from '@/lib/lenis';

/** Ask scroll-driven scenes to recompute (fonts loaded, route changed, images in). */
export const requestRefresh = () => window.dispatchEvent(new Event('md:refresh'));

/**
 * One Lenis instance for the whole app (lerp .08). Anchor jumps take their offset from the CSS
 * `scroll-padding-top` (80px), which Lenis reads itself: no extra offset here. It runs its own
 * rAF so GSAP is never needed up front; the desktop pinned scene loads GSAP on demand and
 * subscribes to Lenis itself. Disabled for reduced motion.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.add('js-motion');
    document.fonts?.ready.then(requestRefresh);
    window.addEventListener('load', requestRefresh);
    if (prefersReduced()) return () => window.removeEventListener('load', requestRefresh);
    const lenis = new Lenis({ lerp: 0.08, anchors: true, autoRaf: true });
    setLenis(lenis);
    // same-page links to an anchor inside a pinned scene: correct the jump Lenis just started
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href);
      if (url.pathname !== window.location.pathname) return;
      const y = anchorFor(decodeURIComponent(url.hash.slice(1)));
      if (y !== undefined) requestAnimationFrame(() => lenis.scrollTo(y, { force: true }));
    };
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('click', onClick);
      window.removeEventListener('load', requestRefresh);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // New route: jump to top (or to the hash) and let scenes recompute.
  useEffect(() => {
    const lenis = getLenis();
    const hash = window.location.hash;
    const find = () => (hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null);
    const align = () => {
      const target = find();
      if (!target) return;
      const y = anchorFor(target.id);
      if (y !== undefined) {
        lenis?.resize();
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
      } else if (lenis) {
        lenis.resize(); // the page may have grown since Lenis last measured it (pin spacer)
        lenis.scrollTo(target, { immediate: true, force: true });
      } else target.scrollIntoView();
    };
    if (find()) requestAnimationFrame(align);
    else lenis?.scrollTo(0, { immediate: true });
    // the home page's pinned scene adds its scroll length after the first paint, which moves
    // every section below it: realign once when it reports in (only for a #hash landing)
    const onPinned = () => {
      window.removeEventListener('md:pinned', onPinned);
      requestAnimationFrame(align);
    };
    if (hash) window.addEventListener('md:pinned', onPinned);
    const id = requestAnimationFrame(requestRefresh);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('md:pinned', onPinned);
    };
  }, [pathname]);

  return null;
}
