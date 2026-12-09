'use client';
import { useEffect, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { getLenis } from '@/lib/lenis';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import type { IconName } from '@/components/illustrations/pixel/icons';
import { PixelFill } from './PixelFill';

export function MediaDialog({
  label,
  icon,
  title,
  close,
  width,
  actions,
  children,
}: {
  label: ReactNode;
  icon: IconName;
  title: string;
  close: string;
  width: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    return () => getLenis()?.start();
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="btn btn-secondary">
        <PixelFill />
        <span className="btn-label">
          <PixelIcon name={icon} size={24} />
          {label}
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-[color-mix(in_srgb,#000_80%,transparent)]" />
        <Dialog.Content
          aria-describedby={undefined}
          data-tone="blue"
          className="dark-ink on-blue fixed left-1/2 top-1/2 z-[71] -translate-x-1/2 -translate-y-1/2 border border-fg bg-bg text-fg"
          style={{ width }}
        >
          <div className="flex h-11 items-center border-b border-fg pl-3 sm:pl-4">
            <Dialog.Title className="mr-2 flex-1 truncate font-pixel text-[0.8125rem] uppercase tracking-wider">{title}</Dialog.Title>
            {actions}
            <Dialog.Close
              aria-label={close}
              className="flex h-full w-11 flex-none items-center justify-center border-l border-fg hover:bg-fg hover:text-bg focus-visible:-outline-offset-2"
            >
              <span className="relative block size-4" aria-hidden>
                <span className="absolute left-0 top-1/2 h-px w-4 rotate-45 bg-current" />
                <span className="absolute left-0 top-1/2 h-px w-4 -rotate-45 bg-current" />
              </span>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
