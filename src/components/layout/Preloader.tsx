'use client';
import { useEffect, useRef } from 'react';
import { Box } from '@/components/illustrations/iso/Iso';

const PLATES = [0, 30, 60];
const TOTAL_MS = 2150;

export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const lockup = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = ref.current;
    const wordmark = lockup.current;
    if (!el || !wordmark || html.dataset.preloader !== 'on') return;

    const target = document.querySelector<HTMLElement>('[data-nav-wordmark]');
    const align = () => {
      if (!target) return;
      const destination = target.getBoundingClientRect();
      const targetStyle = getComputedStyle(target);
      const scale = parseFloat(targetStyle.fontSize) / parseFloat(getComputedStyle(wordmark).fontSize);
      wordmark.style.setProperty('--pl-left', `${destination.left}px`);
      wordmark.style.setProperty('--pl-y', `${destination.top - wordmark.offsetTop}px`);
      wordmark.style.setProperty('--pl-scale', `${scale}`);
      wordmark.style.setProperty('--pl-color', targetStyle.color);
    };

    try {
      sessionStorage.setItem('md-pre', '1');
    } catch {}
    align();
    window.addEventListener('resize', align);
    el.classList.add('is-run');
    const t = window.setTimeout(() => {
      window.removeEventListener('resize', align);
      html.dataset.preloader = 'off';
      window.dispatchEvent(new Event('preloader:done'));
    }, TOTAL_MS);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', align);
    };
  }, []);

  return (
    <div ref={ref} className="preloader fixed inset-0 z-[100]" aria-hidden>
      <div className="pl-curtain on-blue absolute inset-0 flex items-center justify-center bg-bg text-fg">
        <svg viewBox="-110 -110 220 200" className="w-[180px] overflow-visible sm:w-[220px]">
          {PLATES.map((z) => (
            <g key={`g${z}`} opacity={0.4}>
              <Box o={[0, 0, z]} w={90} d={90} h={14} fill="transparent" />
            </g>
          ))}
          {PLATES.map((z, i) => (
            <g key={`s${z}`} className="pl-solid off-blue text-fg" style={{ animationDelay: `${i * 260}ms` }}>
              <Box o={[0, 0, z]} w={90} d={90} h={14} hatch />
            </g>
          ))}
        </svg>
      </div>
      <div
        ref={lockup}
        className="pl-lockup absolute bottom-6 origin-top-left overflow-hidden font-heading text-[clamp(40px,7vw,88px)] leading-none tracking-[-0.03em] text-ivory sm:bottom-10"
      >
        <span className="pl-word block">MEDomics</span>
      </div>
    </div>
  );
}
