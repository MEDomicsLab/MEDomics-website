import type { CSSProperties, ReactNode } from 'react';

const ICONS: ReactNode[] = [
  <>
    <rect x="2.5" y="13" width="6" height="6" rx="1.5" />
    <rect x="13" y="4.5" width="6" height="6" rx="1.5" />
    <rect x="13" y="21.5" width="6" height="6" rx="1.5" />
    <rect x="23.5" y="13" width="6" height="6" rx="1.5" />
    <path d="M8.5 16c2.5 0 2-8.5 4.5-8.5M8.5 16c2.5 0 2 8.5 4.5 8.5M19 7.5c2.5 0 2 8.5 4.5 8.5M19 24.5c2.5 0 2-8.5 4.5-8.5" />
  </>,
  <>
    <rect x="7.5" y="3.5" width="17" height="25" rx="2" />
    <path d="M7.5 8.5h17M11 13h8M11 17h10M11 21h6" />
  </>,
  <>
    <circle cx="16" cy="16" r="11.5" />
    <ellipse cx="16" cy="16" rx="5" ry="11.5" />
    <path d="M4.5 16h23M6.3 10h19.4M6.3 22h19.4" />
  </>,
];

export function HeroFlow({ label, steps, className = '' }: { label: string; steps: readonly string[]; className?: string }) {
  return (
    <ol aria-label={label} className={`hf ${className}`}>
      {steps.map((name, i) => (
        <li key={name} className="hf-step" style={{ '--i': i } as CSSProperties}>
          <div className="flex items-center">
            <span className="hf-icon" aria-hidden>
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                {ICONS[i]}
              </svg>
            </span>
            {i < steps.length - 1 && (
              <span className="hf-link" aria-hidden>
                {[0, 1, 2].map((k) => (
                  <span key={k} className="hf-drop" style={{ '--k': k } as CSSProperties}>
                    <i />
                  </span>
                ))}
              </span>
            )}
          </div>
          <p className="hf-name font-pixel">
            <span className="hf-num">0{i + 1}</span>
            <span className="sr-only"> </span>
            <span className="block">{name}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}
