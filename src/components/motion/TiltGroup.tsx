'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { FULL_MOTION } from '@/lib/motion';

/*
 * Values measured frame by frame on the reference video (two cards tilting under the cursor):
 * the side under the cursor sinks away, the card follows the cursor's position through a spring
 * (fast in, ~25% overshoot on release, at rest in ~0.55 s), and only the hovered card moves.
 */
const PERSPECTIVE = 1000; // px, per card: each tilts about its own centre
const DEPTH = 14; // px: how far an edge may sink or rise, whatever the card's size
const MAX_DEG = 12; // cap for short sides, where DEPTH would ask for a steep angle
const STIFFNESS = 200; // spring, mass 1: damping ratio ≈ 0.37
const DAMPING = 11;
const REST = 0.05; // deg and deg/s under which a released card is at rest (invisible; text turns crisp again)

type Spring = { face: HTMLElement; x: number; y: number; vx: number; vy: number; tx: number; ty: number };

/** The largest tilt (deg) that moves the edges of a side `size` px long by DEPTH px. */
const maxTilt = (size: number) => Math.min(MAX_DEG, (Math.asin(Math.min(1, DEPTH / (size / 2))) * 180) / Math.PI);

/**
 * Cards inside tilt in 3D under a mouse: each `[data-tilt]` element (never transformed itself, so
 * its hit area holds still and the hover cannot flicker at the edges) tilts its `[data-tilt-face]`
 * child. One listener and one animation loop for the group; a released card springs back and gets
 * `transform: none` once at rest, so its text renders crisp again. Desktop pointers only (the
 * site's full-motion gate): touch and reduced motion keep still cards.
 */
export function TiltGroup({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const gate = window.matchMedia(FULL_MOTION);
    const springs = new Map<HTMLElement, Spring>();
    let active: HTMLElement | null = null;
    let raf = 0;
    let last = 0;

    const springOf = (card: HTMLElement) => {
      let s = springs.get(card);
      if (!s) {
        const face = card.querySelector<HTMLElement>('[data-tilt-face]');
        if (!face) return null;
        face.style.willChange = 'transform';
        s = { face, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
        springs.set(card, s);
      }
      return s;
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
      last = now;
      for (const [card, s] of springs) {
        // semi-implicit Euler, two substeps: stable at this stiffness even on a slow frame
        for (let i = 0; i < 2; i++) {
          const h = dt / 2;
          s.vx += (STIFFNESS * (s.tx - s.x) - DAMPING * s.vx) * h;
          s.vy += (STIFFNESS * (s.ty - s.y) - DAMPING * s.vy) * h;
          s.x += s.vx * h;
          s.y += s.vy * h;
        }
        const still = Math.abs(s.x) < REST && Math.abs(s.y) < REST && Math.abs(s.vx) < REST && Math.abs(s.vy) < REST;
        if (card !== active && still) {
          s.face.style.transform = '';
          s.face.style.willChange = '';
          springs.delete(card);
          continue;
        }
        s.face.style.transform = `perspective(${PERSPECTIVE}px) rotateX(${s.x.toFixed(3)}deg) rotateY(${s.y.toFixed(3)}deg)`;
      }
      raf = springs.size ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };
    const run = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const release = () => {
      if (!active) return;
      const s = springs.get(active);
      if (s) s.tx = s.ty = 0;
      active.removeAttribute('data-tilting');
      active = null;
      run();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !gate.matches) return;
      const hit = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tilt]') : null;
      const card = hit && root.contains(hit) ? hit : null;
      if (card !== active) {
        release(); // left a card, or crossed the gap between two
        if (card) {
          active = card;
          card.setAttribute('data-tilting', '');
        }
      }
      if (!card) return;
      const s = springOf(card);
      if (!s) return;
      // the card element is never transformed, so its box is the true resting box (and follows scrolling)
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      // the side under the cursor sinks: right → rotateY > 0, bottom → rotateX < 0
      s.ty = 2 * nx * maxTilt(r.width);
      s.tx = -2 * ny * maxTilt(r.height);
      run();
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', release);
    return () => {
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', release);
      cancelAnimationFrame(raf);
      for (const s of springs.values()) {
        s.face.style.transform = '';
        s.face.style.willChange = '';
      }
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
