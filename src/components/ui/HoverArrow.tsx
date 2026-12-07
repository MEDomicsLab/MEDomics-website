import { cn } from '@/lib/cn';

export function HoverArrow({ kind = 'external', className }: { kind?: 'external' | 'page'; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      data-kind={kind}
      className={cn('hover-arrow inline-block size-[0.95em] flex-none align-[-0.1em]', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="square"
    >
      {kind === 'external' ? <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" /> : <path d="M2.5 8h10M8.5 4l4 4-4 4" />}
    </svg>
  );
}
