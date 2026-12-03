'use client';
import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { cn } from '@/lib/cn';
import { getLenis } from '@/lib/lenis';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { PixelFill } from './PixelFill';
import { YouTubeEmbed } from './YouTubeEmbed';

/**
 * A secondary button that opens the video in a viewer over the page. The player exists only
 * while the viewer is open (nothing loads from YouTube before the click) and starts at once.
 */
export function VideoDialog({
  label,
  title,
  close,
  src,
  className,
}: {
  label: string;
  title: string;
  close: string;
  src: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const change = (v: boolean) => {
    setOpen(v);
    // the smooth scroll would otherwise move the page under the viewer
    if (v) getLenis()?.stop();
    else getLenis()?.start();
  };

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Trigger className={cn('btn btn-secondary', className)}>
        <PixelFill />
        <span className="btn-label">
          <PixelIcon name="play" size={24} />
          {label}
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-[color-mix(in_srgb,#000_80%,transparent)]" />
        <Dialog.Content
          aria-describedby={undefined}
          data-tone="blue"
          className="dark-navy on-blue fixed left-1/2 top-1/2 z-[71] -translate-x-1/2 -translate-y-1/2 border border-fg bg-bg text-fg"
          // as wide as the screen allows while the 16:9 player and its bar still fit its height
          style={{ width: 'min(92vw, calc((100svh - 8rem) * 16 / 9))' }}
        >
          <div className="flex h-11 items-center justify-between gap-4 border-b border-fg pl-4">
            <Dialog.Title className="truncate font-pixel text-[0.8125rem] uppercase tracking-wider">{title}</Dialog.Title>
            <Dialog.Close aria-label={close} className="flex h-full w-11 flex-none items-center justify-center border-l border-fg">
              <span className="relative block size-4" aria-hidden>
                <span className="absolute left-0 top-1/2 h-px w-4 rotate-45 bg-current" />
                <span className="absolute left-0 top-1/2 h-px w-4 -rotate-45 bg-current" />
              </span>
            </Dialog.Close>
          </div>
          <div className="aspect-video">
            <YouTubeEmbed src={`${src}&autoplay=1`} title={title} eager />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
