'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { Dict } from '@/content/types';
import { cn } from '@/lib/cn';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { MediaDialog } from '@/components/ui/MediaDialog';

const POSTER = '/images/medomics-vision-poster.avif';
/** Width over height. */
const RATIO = 3 / 4;
/** Nearly the screen's width, so the poster reads like a page in a PDF reader (wider than the video dialog's 16:9). */
const DIALOG_WIDTH = 'min(96vw, calc((100svh - 8rem) * 2))';
/** The screen's height, less the dialog's title and zoom bars (2.75rem each) and a margin. */
const VIEW_HEIGHT = 'calc(100svh - 7rem)';
/** Zoom steps on the way to "fit width", as multiples of "fit page" (the whole poster in view). */
const STEPS = [1.25, 1.5, 2, 3];
/** Past "fit width" (needed on narrow screens, where the two fits meet): multiples of it. */
const BEYOND = [1.5, 2, 3];

/** 'page': the whole poster in view; 'width': as wide as the view, read by scrolling down; a number: times 'page'. */
type Zoom = 'page' | 'width' | number;

const ZOOM_CONTROL =
  'grid h-11 min-w-11 place-items-center px-3 hover:bg-fg hover:text-bg focus-visible:-outline-offset-2 aria-disabled:opacity-45 aria-disabled:hover:bg-transparent aria-disabled:hover:text-fg aria-pressed:bg-fg aria-pressed:text-bg';

function PosterViewer({ copy }: { copy: Dict['poster'] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState<Zoom>('page');
  /** The point that stays put through a zoom: the view's centre, or its top edge for "fit width". */
  const anchor = useRef({ x: 0.5, y: 0.5, top: false });
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  // The fits follow the view's size. The scrollbar gutter is reserved on both sides, so the
  // scrollbar that appears once the poster overflows never narrows the view (or nudges the fits).
  useLayoutEffect(() => {
    const view = viewport.current;
    if (!view) return;
    const measure = () => setBox({ w: view.clientWidth, h: view.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    return () => observer.disconnect();
  }, []);

  const page = Math.min(box.w, box.h * RATIO);
  const fitWidth = page > 0 ? box.w / page : 1;
  // on narrow screens the poster already fills the width when it fits the page: the two fits are one
  const twoFits = fitWidth > 1.05;
  const scale = zoom === 'page' ? 1 : zoom === 'width' ? fitWidth : zoom;
  const levels: Zoom[] = [
    'page',
    ...STEPS.filter((s) => s < fitWidth * 0.95),
    ...(twoFits ? (['width'] as const) : []),
    ...BEYOND.map((b) => b * fitWidth),
  ];
  const valueOf = (z: Zoom) => (z === 'page' ? 1 : z === 'width' ? fitWidth : z);
  const below = levels.filter((z) => valueOf(z) < scale - 0.01);
  const above = levels.filter((z) => valueOf(z) > scale + 0.01);
  const overflows = scale > 1.01;

  function zoomTo(next: Zoom | undefined, top = false) {
    const view = viewport.current;
    if (!view || next === undefined || next === zoom) return;
    anchor.current = {
      x: (view.scrollLeft + view.clientWidth / 2) / view.scrollWidth,
      y: (view.scrollTop + (top ? 0 : view.clientHeight / 2)) / view.scrollHeight,
      top,
    };
    setZoom(next);
  }

  useLayoutEffect(() => {
    const view = viewport.current;
    if (!view) return;
    const { x, y, top } = anchor.current;
    view.scrollLeft = x * view.scrollWidth - view.clientWidth / 2;
    view.scrollTop = y * view.scrollHeight - (top ? 0 : view.clientHeight / 2);
  }, [zoom]);

  return (
    <div>
      <div
        ref={viewport}
        role="region"
        aria-label={copy.preview}
        data-lenis-prevent
        tabIndex={overflows ? 0 : -1}
        className={cn(
          'overflow-auto overscroll-contain [scrollbar-gutter:stable_both-edges] focus-visible:-outline-offset-2',
          overflows && 'cursor-grab active:cursor-grabbing',
        )}
        style={{ height: VIEW_HEIGHT }}
        onPointerDown={(event) => {
          if (!overflows || event.pointerType !== 'mouse' || event.button !== 0) return;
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
        {/* centred while it fits, scrolled once it does not */}
        <div className="grid min-h-full w-max min-w-full place-items-center">
          <Image
            src={POSTER}
            alt={copy.alt}
            width={3600}
            height={4800}
            loading="eager"
            draggable={false}
            className="block h-auto max-w-none select-none"
            style={{ width: Math.floor(page * scale) }}
          />
        </div>
      </div>
      <div role="group" aria-label={copy.zoom} className="flex justify-center border-t border-fg">
        <div className="flex items-center divide-x divide-fg border-x border-fg font-pixel text-control">
          <button
            type="button"
            aria-label={copy.zoomOut}
            aria-disabled={below.length === 0}
            className={ZOOM_CONTROL}
            onClick={() => zoomTo(below.at(-1))}
          >
            <span aria-hidden className="block h-0.5 w-3.5 bg-current" />
          </button>
          <output aria-label={copy.zoom} className="grid h-11 w-16 place-items-center font-tabular">
            {Math.round(scale * 100)}%
          </output>
          <button
            type="button"
            aria-label={copy.zoomIn}
            aria-disabled={above.length === 0}
            className={ZOOM_CONTROL}
            onClick={() => zoomTo(above[0])}
          >
            <span aria-hidden className="relative block h-0.5 w-3.5 bg-current">
              <span className="absolute inset-0 rotate-90 bg-current" />
            </span>
          </button>
          <button
            type="button"
            aria-label={copy.fitPage}
            aria-pressed={zoom === 'page'}
            className={ZOOM_CONTROL}
            onClick={() => zoomTo('page')}
          >
            {copy.fitPageLabel}
          </button>
          <button
            type="button"
            aria-label={copy.fitWidth}
            aria-pressed={twoFits && zoom === 'width'}
            aria-disabled={!twoFits}
            className={ZOOM_CONTROL}
            onClick={() => twoFits && zoomTo('width', true)}
          >
            {copy.fitWidthLabel}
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
      width={DIALOG_WIDTH}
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
