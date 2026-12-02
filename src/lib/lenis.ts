import type Lenis from 'lenis';

let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;

/** Smooth-scroll to a y position (falls back to native scrolling). */
export function scrollToY(y: number) {
  if (instance) instance.scrollTo(y, { duration: 1.1 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}

/**
 * Anchors whose section lives inside a pinned scene: the element's own top is the start of the
 * pin, not where the section shows. A scene registers the real scroll position here while pinned.
 */
const anchorY = new Map<string, () => number>();
export function setAnchor(id: string, y: (() => number) | null) {
  if (y) anchorY.set(id, y);
  else anchorY.delete(id);
}
export const anchorFor = (id: string) => anchorY.get(id)?.();
