'use client';
import { useEffect, useRef, type CSSProperties } from 'react';
import { rng } from '@/lib/rng';
import { accentPicker } from '@/lib/accents';

/** Share of cells drawn at distance t from the dense edge (0 = that edge, 1 = the far one): dense, thinning to a scatter. */
function density(t: number) {
  return t < 0.2 ? 0.9 : 0.9 - ((t - 0.2) / 0.8) * 0.72;
}

/**
 * Field of ink squares, the footer strip turned on its side: dense at the right edge, thinning to a
 * light scatter at the left. About one cell in seven takes a logo colour.
 *
 * Edge to edge: on layout, the box is divided into the whole number of rows and columns closest to
 * 1rem cells (the footer's size), so the squares are whole, very nearly square and flush with all
 * four sides, with a gutter only between them; the thinning follows the columns that fit, and the
 * leftmost column always keeps a square. The grid runs right to left; cells past the fitted grid
 * are hidden, so they add no tracks. Every cell has a seeded rank, so the server render (a CSS
 * approximation) and the fitted one draw the same pattern. In a box with rounded right corners
 * (`roundRight`), the two corner cells stay empty, so the rounding never cuts a square; likewise
 * on the left (`roundLeft`).
 *
 * `side: 'left'` mirrors the field: dense at the left edge, thinning to the right, the grid running
 * left to right.
 */
export function PixelField({
  className,
  seed = 1,
  cols = 40,
  rows = 8,
  side = 'right',
  roundRight = false,
  roundLeft = false,
}: {
  className?: string;
  seed?: number;
  cols?: number;
  rows?: number;
  side?: 'right' | 'left';
  roundRight?: boolean;
  roundLeft?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const { width: w, height: h } = el.getBoundingClientRect();
      if (!w || !h) return;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const nRows = Math.max(1, Math.min(rows, Math.round(h / rem)));
      const nCols = Math.max(1, Math.min(cols, Math.round(w / (h / nRows))));
      el.style.gridTemplateRows = `repeat(${nRows}, 1fr)`;
      el.style.gridTemplateColumns = `repeat(${nCols}, 1fr)`;
      // each edge (left and right columns, top and bottom rows) keeps a square: if one ends up
      // empty, its best-ranked cell is shown, so the field always meets all four sides
      const edges = [
        (col: number) => col === nCols,
        (col: number) => col === 1,
        (_: number, row: number) => row === 1,
        (_: number, row: number) => row === nRows,
      ].map((on) => ({ on, best: null as HTMLElement | null, shown: false }));
      for (const c of Array.from(el.children) as HTMLElement[]) {
        const col = Number(c.dataset.c);
        const row = Number(c.dataset.r);
        const rank = Number(c.dataset.v);
        // column 1 is the dense edge (the grid runs from it); the end cells of a rounded edge sit in its corners
        const rightCol = side === 'right' ? 1 : nCols;
        const leftCol = side === 'left' ? 1 : nCols;
        const corner = (row === 1 || row === nRows) && ((roundRight && col === rightCol) || (roundLeft && col === leftCol));
        const inside = col <= nCols && row <= nRows && !corner;
        c.hidden = !inside || rank >= density(nCols > 1 ? (col - 1) / (nCols - 1) : 0);
        if (!inside) continue;
        for (const e of edges) {
          if (!e.on(col, row)) continue;
          if (!c.hidden) e.shown = true;
          if (!e.best || rank < Number(e.best.dataset.v)) e.best = c;
        }
      }
      for (const e of edges) if (!e.shown && e.best) e.best.hidden = false;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cols, rows, side, roundRight, roundLeft]);

  const roundDense = side === 'right' ? roundRight : roundLeft;
  const r = rng(seed);
  const accent = accentPicker(seed);
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let d = 0; d < cols; d++) {
      // d: distance from the dense edge, in columns (the grid runs from it)
      const rank = r();
      const colour = accent(); // undefined: the ink colour (bg-current)
      cells.push(
        <span
          key={`${d}-${y}`}
          data-c={d + 1}
          data-r={y + 1}
          data-v={rank.toFixed(4)}
          // server render: as if 26 columns fit (and the dense edge's top corner kept empty when rounded)
          hidden={rank >= density(d / 25) || (roundDense && d === 0 && y === 0)}
          className="bg-current"
          style={{ gridColumn: d + 1, gridRow: y + 1, ...(colour ? { backgroundColor: colour } : null) }}
        />,
      );
    }
  }
  return (
    <div
      ref={ref}
      aria-hidden
      className={className}
      style={
        {
          display: 'grid',
          direction: side === 'right' ? 'rtl' : 'ltr',
          gap: '0.08rem',
          // replaced on layout by an exact division of the box (see above)
          gridTemplateColumns: 'repeat(auto-fill, minmax(1rem, 1fr))',
          gridTemplateRows: 'repeat(auto-fill, minmax(1rem, 1fr))',
          gridAutoColumns: 0,
          gridAutoRows: 0,
          overflow: 'hidden',
        } as CSSProperties
      }
    >
      {cells}
    </div>
  );
}
