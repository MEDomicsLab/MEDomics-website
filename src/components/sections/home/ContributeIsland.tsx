'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Dict } from '@/content/types';
import { fill } from '@/lib/fill';
import { prefersReduced } from '@/lib/motion';
import { SmartLink } from '@/components/ui/SmartLink';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import type { IconName } from '@/components/illustrations/pixel/icons';
import { HoverArrow } from '@/components/ui/HoverArrow';

type Route = Dict['contributing']['route'];
type Nav = { i: number; from: number | null; dir: 1 | -1 };

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * One rolling slot: the outgoing content and the incoming one share a single grid cell inside a
 * clipped box, and pass its top and bottom edges like a slot machine (up going forward, down going
 * back: the root's --d). The outgoing layer is inert and hidden from screen readers; once rolled
 * out it stays out of sight, so nothing needs removing.
 */
function Roll({ nav, render, className }: { nav: Nav; render: (k: number) => ReactNode; className?: string }) {
  const { i, from } = nav;
  return (
    <span className={`isl-roll ${className ?? ''}`}>
      {from !== null && (
        <span key={`o${from}-${i}`} className="isl-out" aria-hidden inert>
          {render(from)}
        </span>
      )}
      <span key={`i${i}`} className={from !== null ? 'isl-in' : undefined}>
        {render(i)}
      </span>
    </span>
  );
}

/**
 * An outside contributor's route, one step at a time, in a floating island after the iPhone's
 * Dynamic Island: a capsule with arrows at both ends (centred on its half-circle ends), a step tile,
 * the step's number and title.
 * - Changing step: the island holds still; the number, title and the strip under it roll (≈0.24s),
 *   and the tile changes after them through a blocky wipe from the side being travelled to (≈0.3s).
 * - Opening: the first time it scrolls into view, it grows from a circle holding the tile
 *   to its full width, then the text, arrows and strip come in.
 * - Reduced motion: no opening, and every change is instant (globals.css).
 * Keyboard: ← and → anywhere inside it; the progress squares jump to a step.
 */
export function ContributeIsland({ route, className }: { route: Route; className?: string }) {
  const steps = route.steps;
  const n = steps.length;
  const [nav, setNav] = useState<Nav>({ i: 0, from: null, dir: 1 });
  const [copied, setCopied] = useState(-1);
  const root = useRef<HTMLDivElement>(null);

  const go = (to: number) => setNav((s) => (to < 0 || to >= n || to === s.i ? s : { i: to, from: s.i, dir: to > s.i ? 1 : -1 }));

  // ← and → while focus is inside the island
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const d = e.key === 'ArrowRight' ? 1 : -1;
      setNav((s) => {
        const to = s.i + d;
        return to < 0 || to >= n ? s : { i: to, from: s.i, dir: d };
      });
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [n]);

  // opening: closed (a circle) while below the fold, opened once it scrolls into view.
  // Open by default (static HTML, no JavaScript, reduced motion, or already on screen).
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReduced() || !('IntersectionObserver' in window)) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    el.dataset.state = 'closed';
    let done = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        // 'open' carries the opening's staggered delays; dropped once it has played, so later
        // transitions (hovering an arrow, say) start at once
        el.dataset.state = 'open';
        io.disconnect();
        done = window.setTimeout(() => delete el.dataset.state, 1400);
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(done);
    };
  }, []);

  const copy = async (text: string, k: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(k);
      window.setTimeout(() => setCopied((c) => (c === k ? -1 : c)), 1600);
    } catch {
      // clipboard refused (permissions, insecure context): the command stays selectable
    }
  };

  const s = steps[nav.i];
  const tile = (k: number) => (
    <span className="isl-tile-face" style={{ '--tone': `var(--acc-${steps[k].tone})` } as CSSProperties}>
      <PixelIcon name={steps[k].icon as IconName} size={24} />
    </span>
  );
  const first = (k: number) => {
    const st = steps[k];
    if (st.code) {
      return (
        <code className="isl-ellipsis">
          <span aria-hidden className="isl-dim">
            ${' '}
          </span>
          {st.code}
        </code>
      );
    }
    // a link; a status (the last step) sits at the box's top right instead, so every step keeps two lines
    return (
      <span className="isl-ellipsis">
        {st.link && (
          <SmartLink href={st.link.href} className="underline decoration-1 underline-offset-4 hover:decoration-2">
            {st.link.label} <HoverArrow />
          </SmartLink>
        )}
      </span>
    );
  };
  const note = (k: number) => {
    const st = steps[k];
    return (
      <span>
        {st.tip ? (
          <span className="isl-tip">{route.tip}</span>
        ) : (
          <span aria-hidden className="isl-dim">
            #{' '}
          </span>
        )}
        {st.note}
        {st.noteCode && (
          <>
            {' '}
            <span className="whitespace-nowrap">{st.noteCode}</span>
          </>
        )}
        {/* a step with a command can still point to a page: the link closes its note */}
        {st.code && st.link && (
          <>
            {' '}
            <SmartLink
              href={st.link.href}
              className="whitespace-nowrap text-fg underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              {st.link.label} <HoverArrow />
            </SmartLink>
          </>
        )}
      </span>
    );
  };

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription={route.roledescription}
      aria-label={route.label}
      className={`isl-root ${className ?? ''}`}
      style={{ '--d': nav.dir } as CSSProperties}
    >
      {/* the shadow sits on a wrapper: the island's own clip-path would cut it off */}
      <div className="isl-shadow">
        <div className="isl contrib-card">
          <button type="button" className="isl-btn isl-prev" onClick={() => go(nav.i - 1)} disabled={nav.i === 0} aria-label={route.prev}>
            <PixelIcon name="chevron" size={12} className="rotate-90" />
          </button>
          <Roll nav={nav} render={tile} className="isl-tile" />
          <span className="isl-text">
            <span className="isl-label">
              {route.step} <Roll nav={nav} render={(k) => pad(k + 1)} className="isl-num" /> / {pad(n)}
            </span>
            <Roll nav={nav} render={(k) => steps[k].title} className="isl-title" />
          </span>
          <button
            type="button"
            className="isl-btn isl-next"
            onClick={() => go(nav.i + 1)}
            disabled={nav.i === n - 1}
            aria-label={route.next}
          >
            <PixelIcon name="chevron" size={12} className="-rotate-90" />
          </button>
        </div>
      </div>

      <div className="isl-below">
        {/* the step's terminal line: a command (with a copy button), a link or a status, and a note */}
        {/* the right column holds the copy button (both lines tall) or a status (top line only, the
            note then running under it across the box), so every step's box is two lines tall */}
        <div className="isl-strip" data-aside={s.code ? 'copy' : s.status ? 'status' : undefined}>
          <Roll nav={nav} render={first} className="isl-line" />
          <Roll nav={nav} render={note} className="isl-line isl-note" />
          {s.status && (
            <span className="isl-status">
              <span aria-hidden className="isl-blink" />
              {s.status}
            </span>
          )}
          {s.code && (
            <button
              type="button"
              className="isl-copy"
              onClick={() => copy(s.code!, nav.i)}
              aria-label={copied === nav.i ? route.copied : route.copy}
              title={copied === nav.i ? route.copied : route.copy}
            >
              <PixelIcon name={copied === nav.i ? 'check' : 'copy'} size={14} />
            </button>
          )}
        </div>
        {/* progress: done steps filled, the current one in its colour, the rest outlined */}
        <ol className="isl-dots">
          {steps.map((st, k) => (
            <li key={st.title}>
              <button
                type="button"
                className="isl-dot"
                data-state={k < nav.i ? 'done' : k === nav.i ? 'current' : 'todo'}
                style={{ '--tone': `var(--acc-${st.tone})` } as CSSProperties}
                onClick={() => go(k)}
                aria-label={fill(route.goTo, { n: String(k + 1), title: st.title })}
                aria-current={k === nav.i ? 'step' : undefined}
              >
                <span />
              </button>
            </li>
          ))}
        </ol>
      </div>

      <p className="sr-only" aria-live="polite">
        {fill(route.status, { n: String(nav.i + 1), total: String(n), title: s.title })}
      </p>
    </div>
  );
}
