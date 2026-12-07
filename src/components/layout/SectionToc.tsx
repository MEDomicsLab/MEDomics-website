'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { anchorFor } from '@/lib/lenis';

type Item = { label: string; anchor: string };

const TICKS = [24, 18, 12, 8, 6];
const PAD = 80;

export function SectionToc({ label, items }: { label: string; items: Item[] }) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    const sections = items.map((it) => document.getElementById(it.anchor));
    const footer = document.querySelector('footer');
    let frame = 0;
    let late = 0;

    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      const line = y + Math.min(window.innerHeight * 0.3, 260) - PAD;
      let index = -1;
      sections.forEach((s, i) => {
        if (!s) return;
        const start = anchorFor(s.id) ?? s.getBoundingClientRect().top + y - PAD;
        if (start <= line) index = i;
      });
      setActive(index);
      setShow(!footer || footer.getBoundingClientRect().top > window.innerHeight);

      const r = nav.getBoundingClientRect();
      const hit = document
        .elementsFromPoint(r.right - 4, r.top + r.height / 2)
        .find((el) => !nav.contains(el) && !el.closest('header, .preloader'));
      const zone = hit?.closest('[data-tone]');
      if (zone) {
        const cs = getComputedStyle(zone);
        nav.style.setProperty('--toc-fg', cs.color);
        nav.style.setProperty('--toc-bg', cs.backgroundColor);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const onTheme = () => {
      schedule();
      clearTimeout(late);
      late = window.setTimeout(schedule, 400);
    };

    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('md:pinned', schedule);
    window.addEventListener('md:theme', onTheme);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(late);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('md:pinned', schedule);
      window.removeEventListener('md:theme', onTheme);
    };
  }, [items]);

  return (
    <nav ref={ref} aria-label={label} className="toc" data-show={show || undefined}>
      <ul>
        {items.map((it, i) => (
          <li key={it.anchor}>
            <a
              href={`#${it.anchor}`}
              aria-current={i === active ? 'location' : undefined}
              style={
                {
                  '--tick': `${active < 0 ? TICKS.at(-1) : (TICKS[Math.abs(i - active)] ?? TICKS.at(-1))}px`,
                  '--i': i,
                } as CSSProperties
              }
            >
              <span className="toc-label">{it.label}</span>
              <span className="toc-tick" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
