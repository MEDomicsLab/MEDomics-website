'use client';
import { useEffect, useRef, type CSSProperties } from 'react';
import { prefersReduced } from '@/lib/motion';
import { cn } from '@/lib/cn';

const DIGITS = '0123456789';

/**
 * A number that rolls into place like an odometer the first time it scrolls into view, on the
 * headline's reels (RollingText, globals.css): each digit is a clipped strip counting up from 0 to
 * that digit, the lower places spinning through more full turns first, so every digit lands at
 * about the same time. Separators (1,587) stay still. The value is read once, as plain text.
 * Reduced motion: the final number, at once. No JavaScript: it shows after the reels' 4s failsafe.
 */
export function RollingNumber({ value, delay = 0, className }: { value: number; delay?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = value.toLocaleString('en-US');
  const digits = [...text].filter((ch) => DIGITS.includes(ch)).length;

  let place = digits; // places left to the right of (and including) the current digit
  let total = 0;
  const reels = [...text].map((ch, i) => {
    if (!DIGITS.includes(ch)) return <span key={i}>{ch}</span>;
    place--;
    const strip = [...DIGITS.repeat(place), ...DIGITS.slice(0, Number(ch) + 1)];
    const t = 900 + place * 160;
    total = Math.max(total, delay + t);
    const style = { '--d': `${delay}ms`, '--t': `${t}ms`, '--x1': 0.3, '--n': strip.length } as CSSProperties;
    return (
      <span className="reel" key={i} style={style}>
        <span className="reel-size">{ch}</span>
        <span className="reel-strip">
          {strip.map((g, gi) => (
            <span key={gi}>{g}</span>
          ))}
        </span>
      </span>
    );
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      el.dataset.state = 'done';
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        el.dataset.state = 'run';
        timer = window.setTimeout(() => {
          el.dataset.state = 'done';
        }, total + 60);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [total]);

  return (
    <span ref={ref} className={cn('roll', className)} data-state="idle">
      <span className="sr-only">{text}</span>
      <span aria-hidden>{reels}</span>
    </span>
  );
}
