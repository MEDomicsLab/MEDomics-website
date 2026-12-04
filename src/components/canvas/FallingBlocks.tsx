'use client';
import { useEffect, useRef } from 'react';
import { rng } from '@/lib/rng';
import { accentPicker, LOGO_ACCENTS } from '@/lib/accents';
import { canFullMotion } from '@/lib/motion';

type Cell = { c: number; r: number; y: number; target: number; start: number; done: boolean; fill?: string };

type Seed = number | 'session';

/** One random seed per browser session (sessionStorage), or a fresh one when storage is unavailable. */
function sessionSeed() {
  const key = 'md-blocks-seed';
  try {
    const kept = Number(sessionStorage.getItem(key));
    if (kept) return kept;
    const fresh = 1 + Math.floor(Math.random() * 1e9);
    sessionStorage.setItem(key, String(fresh));
    return fresh;
  } catch {
    return 1 + Math.floor(Math.random() * 1e9);
  }
}

/**
 * Hero board: ink cells drop one by one (constant speed, 0.9s per 20 cells) and lock into
 * a seeded skyline rising toward the bottom-left, like rows accumulating into a dataset.
 * Starts when the element with `waitFor` id reports `roll:done`. Static on touch/reduced motion.
 * `rise: 'right'` mirrors the skyline (tallest at the right). `avoid` is a selector for an element
 * laid over the board: the columns under it stop short of it, so no block ever touches it.
 * `allColors` makes sure each of the five logo colours lands on at least one block.
 * `seed: 'session'` draws a new random layout for each browser session (kept for the session, so
 * the board does not reshuffle on every page view). `jitter` is how far (in cells) a column may
 * stray from the skyline; `floor` is the fewest blocks any column holds, so the board spans its width.
 */
export function FallingBlocks({
  className,
  waitFor,
  seed = 42,
  rise = 'left',
  avoid,
  allColors = false,
  jitter = 2.2,
  floor = 0,
}: {
  className?: string;
  waitFor?: string;
  seed?: Seed;
  rise?: 'left' | 'right';
  avoid?: string;
  allColors?: boolean;
  jitter?: number;
  floor?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const s = seed === 'session' ? sessionSeed() : seed;

    let cells: Cell[] = [];
    let size = 58;
    let cols = 0;
    let rows = 0;
    let w = 0;
    let h = 0;
    let raf = 0;
    let t0 = 0;
    let running = false;
    let visible = true;
    let finished = false;
    const animate = canFullMotion();

    const color = () => getComputedStyle(canvas).color;

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // column count adapts to the board's aspect ratio (16…40)
      cols = Math.max(8, Math.min(40, Math.round(w / 58 / 4) * 4 || 8));
      size = w / cols;
      rows = Math.ceil(h / size);
      const r = rng(s);
      const heights = Array.from({ length: cols }, (_, c) => {
        const k = rise === 'right' ? cols - 1 - c : c;
        const base = Math.pow(1 - k / cols, 1.5) * rows * 0.72;
        return Math.min(rows, Math.max(floor, Math.round(base + (r() - 0.5) * jitter)));
      });
      // columns under the `avoid` element end at least half a cell below it
      const box = avoid ? document.querySelector(avoid)?.getBoundingClientRect() : undefined;
      if (box && box.width) {
        const gap = size / 2;
        const left = box.left - rect.left - gap;
        const right = box.right - rect.left + gap;
        const free = Math.max(0, Math.floor((h - (box.bottom - rect.top + gap)) / size));
        for (let c = 0; c < cols; c++) {
          if ((c + 1) * size > left && c * size < right) heights[c] = Math.min(heights[c], free);
        }
      }
      // fill order: bottom row first, random column order inside a row
      const order: Cell[] = [];
      for (let row = 0; row < rows; row++) {
        const inRow: Cell[] = [];
        for (let c = 0; c < cols; c++) {
          if (heights[c] > row) inRow.push({ c, r: row, y: -size * 2, target: h - (row + 1) * size, start: 0, done: false });
        }
        inRow.sort(() => r() - 0.5);
        order.push(...inRow);
      }
      // few pieces in flight at once, so it reads as stacking rather than rain
      const gap = Math.max(60, 4200 / Math.max(order.length, 1));
      order.forEach((cell, i) => (cell.start = i * gap));
      // about one block in seven takes a logo colour (CSS tokens resolved once: canvas needs real colours)
      const accent = accentPicker(s);
      const css = getComputedStyle(canvas);
      const tokens = order.map(() => accent());
      if (allColors) {
        // any logo colour the random pick missed goes to a seeded random block that is still ink
        const pick = rng(s * 31 + 5);
        for (const t of LOGO_ACCENTS) {
          if (tokens.includes(t)) continue;
          const ink = tokens.flatMap((x, i) => (x ? [] : [i]));
          if (!ink.length) break;
          tokens[ink[Math.floor(pick() * ink.length)]] = t;
        }
      }
      order.forEach((cell, i) => {
        const token = tokens[i];
        cell.fill = token && css.getPropertyValue(token.slice(4, -1)).trim();
      });
      cells = order;
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const ink = color();
      const pad = size * 0.025; // squares drawn at 95% of the cell: a 2–3px blue gap between them
      const speed = (20 * size) / 600; // px per ms: 20 cells in 0.6s
      let all = true;
      for (const cell of cells) {
        let y = cell.target;
        if (!finished) {
          const t = now - t0 - cell.start;
          if (t < 0) {
            all = false;
            continue;
          }
          y = Math.min(cell.target, -size + t * speed);
          if (y < cell.target) all = false;
        }
        ctx.fillStyle = cell.fill || ink;
        ctx.fillRect(cell.c * size + pad, y + pad, size - pad * 2, size - pad * 2);
      }
      return all;
    };

    const loop = (now: number) => {
      if (!visible) {
        running = false;
        return;
      }
      if (draw(now)) {
        finished = true;
        running = false;
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (finished || running) return;
      if (!t0) t0 = performance.now();
      running = true;
      raf = requestAnimationFrame(loop);
    };

    layout();
    if (!animate) {
      finished = true;
      draw(0);
    } else {
      ctx.clearRect(0, 0, w, h); // empty board until the headline settles
    }

    const target = waitFor ? document.getElementById(waitFor) : null;
    const onDone = () => start();
    if (animate) {
      if (!target || target.dataset.state === 'done') start();
      else target.addEventListener('roll:done', onDone, { once: true });
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && t0 && !finished) start();
    });
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      if (Math.abs(rect.width - w) < 2 && Math.abs(rect.height - h) < 2) return;
      layout();
      finished = finished || !animate;
      if (finished) draw(0);
    });
    ro.observe(canvas);

    // repaint when the section palette changes (theme toggle); a running drop picks it up per frame
    const onTheme = () => finished && draw(0);
    window.addEventListener('md:theme', onTheme);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      target?.removeEventListener('roll:done', onDone);
      window.removeEventListener('md:theme', onTheme);
    };
  }, [seed, waitFor, rise, avoid, allColors, jitter, floor]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
