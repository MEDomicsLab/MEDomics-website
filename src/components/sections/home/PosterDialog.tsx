'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { Dict } from '@/content/types';
import { cn } from '@/lib/cn';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { MediaDialog } from '@/components/ui/MediaDialog';

const POSTER = '/images/medomics-vision-poster.avif';
const POSTER_HEIGHT = 'calc(100svh - 7rem)';
const ZOOM_LEVELS = [100, 150, 200, 300, 400, 600];
const ZOOM_CONTROL =
  'grid h-11 min-w-11 place-items-center px-3 hover:bg-fg hover:text-bg focus-visible:-outline-offset-2 aria-disabled:opacity-45 aria-disabled:hover:bg-transparent aria-disabled:hover:text-fg';

function PosterViewer({ copy }: { copy: Dict['poster'] }) {
  const [level, setLevel] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  const center = useRef({ x: 0.5, y: 0.5 });
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const zoomed = level > 0;
  const percent = ZOOM_LEVELS[level];

  function zoomTo(nextLevel: number) {
    const view = viewport.current;
    if (!view || nextLevel < 0 || nextLevel >= ZOOM_LEVELS.length || nextLevel === level) return;
    center.current = {
      x: (view.scrollLeft + view.clientWidth / 2) / view.scrollWidth,
      y: (view.scrollTop + view.clientHeight / 2) / view.scrollHeight,
    };
    setLevel(nextLevel);
  }

  useLayoutEffect(() => {
    const view = viewport.current;
    if (!view) return;
    const { x, y } = center.current;
    view.scrollLeft = x * view.scrollWidth - view.clientWidth / 2;
    view.scrollTop = y * view.scrollHeight - view.clientHeight / 2;
  }, [level]);

  return (
    <div className="@container">
      <div
        ref={viewport}
        role="region"
        aria-label={copy.preview}
        data-lenis-prevent
        tabIndex={zoomed ? 0 : -1}
        className={cn(
          'overscroll-contain focus-visible:-outline-offset-2',
          zoomed ? 'cursor-grab overflow-auto active:cursor-grabbing' : 'overflow-hidden',
        )}
        style={{ height: `min(${POSTER_HEIGHT}, 100cqw * 4 / 3)` }}
        onPointerDown={(event) => {
          if (!zoomed || event.pointerType !== 'mouse' || event.button !== 0) return;
          const view = event.currentTarget;
          drag.current = { x: event.clientX, y: event.clientY, left: view.scrollLeft, top: view.scrollTop };
          view.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start) return;
          event.currentTarget.scrollLeft = start.left + start.x - event.clientX;
          event.currentTarget.scrollTop = start.top + start.y - event.clientY;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div className="w-max min-w-full">
          <Image
            src={POSTER}
            alt={copy.alt}
            width={3600}
            height={4800}
            loading="eager"
            draggable={false}
            className="mx-auto block h-auto max-w-none select-none"
            style={{ width: `calc(min(100cqw, ${POSTER_HEIGHT} * 3 / 4) * ${percent / 100})` }}
          />
        </div>
      </div>
      <div role="group" aria-label={copy.zoom} className="flex justify-center border-t border-fg">
        <div className="flex items-center divide-x divide-fg border-x border-fg font-pixel text-control">
          <button
            type="button"
            aria-label={copy.zoomOut}
            aria-disabled={!zoomed}
            className={ZOOM_CONTROL}
            onClick={() => zoomTo(level - 1)}
          >
            <span aria-hidden className="block h-0.5 w-3.5 bg-current" />
          </button>
          <output aria-label={copy.zoom} className="grid h-11 w-16 place-items-center font-tabular">
            {percent}%
          </output>
          <button
            type="button"
            aria-label={copy.zoomIn}
            aria-disabled={level === ZOOM_LEVELS.length - 1}
            className={ZOOM_CONTROL}
            onClick={() => zoomTo(level + 1)}
          >
            <span aria-hidden className="relative block h-0.5 w-3.5 bg-current">
              <span className="absolute inset-0 rotate-90 bg-current" />
            </span>
          </button>
          <button type="button" aria-label={copy.fit} aria-disabled={!zoomed} className={ZOOM_CONTROL} onClick={() => zoomTo(0)}>
            {copy.fitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PosterDialog({ copy }: { copy: Dict['poster'] }) {
  return (
    <MediaDialog
      label={
        <span>
          {copy.label} <span className="ml-0.5 text-caption opacity-85">{copy.format}</span>
        </span>
      }
      icon="poster"
      title={copy.title}
      close={copy.close}
      width={`min(92vw, max(18rem, calc(${POSTER_HEIGHT} * 3 / 4 + 2px)))`}
      actions={
        <a
          href={POSTER}
          download
          className="flex h-full shrink-0 items-center gap-2 border-l border-fg px-2 text-control hover:bg-fg hover:text-bg focus-visible:-outline-offset-2 sm:px-3"
        >
          <PixelIcon name="download" size={16} />
          {copy.download}
        </a>
      }
    >
      <PosterViewer copy={copy} />
    </MediaDialog>
  );
}
