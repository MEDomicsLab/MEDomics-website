'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { Dict } from '@/content/types';
import type { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FULL_MOTION } from '@/lib/motion';
import { anchorFor, getLenis, scrollToY, setAnchor } from '@/lib/lenis';
import { fill } from '@/lib/fill';
import { dissolve, recolorDissolve, resetDissolve } from '@/lib/dissolve';
import { RollingText } from '@/components/motion/RollingText';
import { MaskLines, MaskWords, indexLines } from '@/components/motion/Masks';
import { FallingBlocks } from '@/components/canvas/FallingBlocks';
import { Button, TertiaryLink } from '@/components/ui/Button';
import { MediaDialog } from '@/components/ui/MediaDialog';
import { WindowFrame } from '@/components/ui/Shot';
import { YouTubeEmbed } from '@/components/ui/YouTubeEmbed';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { IsoStack, PlateArt, STACK_PITCH, type Face } from '@/components/illustrations/iso/Iso';
import { SPLIT_GRID, SPLIT_TITLE, SPLIT_INTRO } from '@/components/layout/Section';
import { links } from '@/content/links';
import { PipelineScene } from './PipelineScene';
import { HeroFlow } from './HeroFlow';

const FACES: Face[] = ['table', 'canvas', 'network', 'form'];
const VISION_POSTER = '/images/medomics-vision-poster.avif';

/*
 * Scroll budget, in viewport heights from the start of the pin:
 *   0 → 1    hero exit, scrubbed and linear (the corner travels to the top-left);
 *   1        handover: the layers heading, accordion box and stack play in (timed);
 *   + HOLD   a short hold, then the pin releases and the layers scroll on with the page.
 * The layers themselves are not scroll-driven: hovering (or clicking) a row opens it.
 */
const EXIT = 1;
const HOLD = 0.3;
const TOTAL = EXIT + HOLD;
const seg = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));

/**
 * Hero split + "three layers" scene. On capable desktops the hero exit is a pinned
 * ScrollTrigger that hands over to the layers (see the scroll budget above). Everywhere else
 * they are two plain stacked sections. Either way the layers are a hover/click accordion, all
 * closed at first; the open one stays open until another is chosen, and the stack follows it.
 */
export function HeroLayers({ dict, release }: { dict: Dict; release: { version: string; date: string; url: string } }) {
  const h = dict.hero;
  const l = dict.layers;
  const root = useRef<HTMLDivElement>(null);
  const inRef = useRef(false);
  const [active, setActive] = useState(-1);
  const [entered, setEntered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const steps = l.steps.length;

  // GSAP is fetched only when the full-motion gate matches (capable desktops).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mq = window.matchMedia(FULL_MOTION);
    let teardown: (() => void) | null = null;
    let loading = false;
    let alive = true;

    const setup = async () => {
      loading = true;
      const { ScrollTrigger } = await import('@/lib/gsap');
      loading = false;
      if (!alive || !mq.matches || teardown) return;

      const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
      const band = q('.hl-band');
      const board = q('.hl-board');
      const col = q('.hl-col');
      const cell = q('.hl-cell');
      const cellIn = q('.hl-cell > div');
      const dzCard = q('.hl-dz-card');
      const dzArrow = q('.hl-dz-arrow');
      const blocks = q('.hl-blocks');
      const box = q('.layer-box');
      const pin = q('.hl-pin');
      const stackSvg = el.querySelector<SVGSVGElement>('.hl-stack svg');
      let ext = -1;

      // geometry at p = 0, re-measured on every refresh (resize, fonts)
      let bandH = 0;
      let x0 = 0;
      let cellH = 0;
      let lastP = -1;

      const measure = () => {
        bandH = band.offsetHeight;
        el.style.setProperty('--band-h', `${bandH}px`);
        col.style.left = '';
        x0 = col.offsetLeft;
        cellH = cellIn.offsetHeight;
        // the blocks keep the size of their corner at p = 0, so the widening column never re-lays them out
        el.style.setProperty('--hl-blocks-h', `${Math.max(0, pin.offsetHeight - bandH - cellH)}px`);
        indexLines(el);
        lastP = -1;
        // The layers reach lowest with every plate landed, or with the tallest layer open (hover
        // opens any of them). Where that runs past the pinned screen (short viewports), the blue
        // continues below the pin (.hl-ext) by as much, plus a margin, so the next section never cuts it.
        // Sized for the worst case once, so hovering never moves the page below.
        const plate0 = stackSvg?.querySelector<SVGGElement>('.iso-plate');
        if (stackSvg && plate0) {
          const top = pin.getBoundingClientRect().top;
          const r = stackSvg.getBoundingClientRect();
          const bb = plate0.getBBox();
          const shift = ((steps - 1) * STACK_PITCH) / 2 + 10;
          const bodies = Array.from(box.querySelectorAll<HTMLElement>('.layer-body > div'));
          const shown = bodies.reduce((s, b) => s + b.offsetHeight, 0);
          const tallest = Math.max(...bodies.map((b) => b.scrollHeight));
          const bottom = Math.max(
            r.top - top + (bb.y + bb.height + shift + 66) * (r.height / 336),
            box.getBoundingClientRect().bottom - top - shown + tallest,
          );
          const next = Math.max(0, Math.ceil(bottom + 48 - pin.offsetHeight));
          if (next !== ext) {
            const first = ext < 0;
            ext = next;
            el.style.setProperty('--hl-ext', `${ext}px`);
            // the page below moved: later triggers re-measure (not on the first pass, before any exist)
            if (!first) requestAnimationFrame(() => alive && ScrollTrigger.refresh());
          }
        }
      };

      /*
       * The single scrubbed variable: the corner where the right column's left border meets
       * the rule under its top cell. It travels linearly from (x0, bandH + cellH) to (0, 0).
       * - vertical edge: column `left`; the board slides left by the same amount (pushed, not scaled);
       * - horizontal edge: first collapses the top cell, then pushes the ivory band up under the header.
       */
      const paint = (p: number) => {
        if (p === lastP) return;
        lastP = p;
        const X = x0 * (1 - p);
        const Y = (bandH + cellH) * (1 - p);
        const top = Math.min(bandH, Y);
        band.style.transform = `translate3d(0,${top - bandH}px,0)`;
        board.style.transform = `translate3d(${X - x0}px,0,0)`;
        col.style.left = `${X}px`;
        col.style.top = `${top}px`;
        cell.style.height = `${Y - top}px`;
        dissolve(dzCard, seg(p, 0.05, 0.27), { biasY: 0.35, seed: 11 });
        dissolve(dzArrow, seg(p, 0.48, 0.62), { cell: 6, run: 1, seed: 5 });
        dissolve(blocks, seg(p, 0.08, 0.4), { biasY: 0.3, seed: 31 });
      };

      const update = (self: ScrollTrigger) => {
        const d = self.progress * TOTAL; // viewport heights scrolled into the pin
        paint(Math.min(1, d / EXIT));
        const isIn = d >= EXIT - 0.002;
        if (isIn !== inRef.current) {
          inRef.current = isIn;
          setEntered(isIn);
        }
      };

      el.classList.add('is-pinned');
      setPinned(true);
      measure();
      paint(0);

      const trigger = ScrollTrigger.create({
        trigger: q('.hl-pin'),
        start: () => `top ${document.querySelector('header')?.offsetHeight ?? 44}px`,
        end: () => `+=${Math.round(window.innerHeight * TOTAL)}`,
        pin: true,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          measure();
          update(self);
        },
        onUpdate: update,
      });
      update(trigger);
      // #layers lands just past the handover, where the layers show (the section's own top is the hero)
      setAnchor('layers', () => trigger.start + ((EXIT + 0.05) / TOTAL) * (trigger.end - trigger.start));
      // the pin spacer now exists: a #hash landing (e.g. /#faq) can realign to its target
      window.dispatchEvent(new Event('md:pinned'));

      const offLenis = getLenis()?.on('scroll', ScrollTrigger.update);
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener('md:refresh', refresh);
      const recolor = () => [dzCard, dzArrow, blocks].forEach(recolorDissolve);
      window.addEventListener('md:theme', recolor);
      document.fonts?.ready.then(() => alive && refresh());

      teardown = () => {
        window.removeEventListener('md:refresh', refresh);
        window.removeEventListener('md:theme', recolor);
        offLenis?.();
        setAnchor('layers', null);
        trigger.kill();
        for (const n of [band, board, col, cell]) n.removeAttribute('style');
        for (const n of [dzCard, dzArrow, blocks]) resetDissolve(n);
        el.style.removeProperty('--band-h');
        el.style.removeProperty('--hl-ext');
        el.style.removeProperty('--hl-blocks-h');
        el.classList.remove('is-pinned');
        inRef.current = false;
        setPinned(false);
        setEntered(false);
      };
    };

    const apply = () => {
      if (mq.matches && !teardown && !loading) setup();
      else if (!mq.matches && teardown) {
        teardown();
        teardown = null;
      }
    };
    apply();
    mq.addEventListener('change', apply);
    return () => {
      alive = false;
      mq.removeEventListener('change', apply);
      teardown?.();
    };
  }, [steps]);

  // the scroll cue: glide to where the layers show (the pinned scene registers that position)
  const toLayers = () => {
    const target = document.getElementById('layers');
    const header = document.querySelector('header')?.offsetHeight ?? 0;
    const y = anchorFor('layers') ?? (target ? target.getBoundingClientRect().top + window.scrollY - header : 0);
    scrollToY(y);
  };

  return (
    <div ref={root} className="hl relative" data-in={entered}>
      <div className="hl-pin relative">
        {/* ── Hero ── */}
        <div className="hl-hero flex flex-col">
          <div className="hl-band bg-bg text-fg" data-tone="ivory">
            {/* a compact opening row: the pipeline scene below is the hero's centrepiece */}
            <div className="container-x grid gap-5 pt-8 pb-7 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end lg:gap-16 lg:pt-8 lg:pb-8">
              <RollingText lines={h.title} id="hero-title" className="text-h1" />
              <div>
                <p className="text-body">{h.text}</p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:mt-4">
                  <MediaDialog
                    label={h.video}
                    icon="play"
                    title={dict.video.title}
                    close={dict.video.close}
                    width="min(92vw, calc((100svh - 8rem) * 16 / 9))"
                  >
                    <div className="aspect-video">
                      <YouTubeEmbed src={links.introVideoEmbed} title={dict.video.title} eager />
                    </div>
                  </MediaDialog>
                  <MediaDialog
                    label={
                      <span>
                        {dict.poster.label} <span className="ml-0.5 text-caption opacity-85">{dict.poster.format}</span>
                      </span>
                    }
                    icon="poster"
                    title={dict.poster.title}
                    close={dict.poster.close}
                    width="min(92vw, max(18rem, calc((100svh - 5rem) * 3 / 4)))"
                    actions={
                      <a
                        href={VISION_POSTER}
                        download
                        className="flex h-full shrink-0 items-center gap-2 border-l border-fg px-2 text-control hover:bg-fg hover:text-bg focus-visible:-outline-offset-2 sm:px-3"
                      >
                        <PixelIcon name="download" size={16} />
                        {dict.poster.download}
                      </a>
                    }
                  >
                    <Image
                      src={VISION_POSTER}
                      alt={dict.poster.alt}
                      width={3600}
                      height={4800}
                      loading="eager"
                      className="block h-auto max-h-[calc(100svh-5rem)] w-full object-contain"
                    />
                  </MediaDialog>
                </div>
              </div>
            </div>
          </div>

          <div className="hl-field dark-ink on-blue relative flex-1 bg-bg text-fg" data-tone="blue">
            <div className="hl-grid grid h-full lg:grid-cols-[minmax(0,1fr)_var(--hero-aside)]">
              <div className="hl-board relative order-2 lg:order-1 lg:h-auto">
                <div className="hl-scene container-x py-8 lg:h-full lg:py-6">
                  <div className="hl-scene-box flex flex-col gap-6 lg:h-full lg:flex-row lg:items-center lg:justify-center">
                    <WindowFrame title={h.sceneTitle} rounded={false} className="hl-scene-frame min-w-0 lg:flex-1">
                      <PipelineScene label={h.sceneLabel} />
                    </WindowFrame>
                    <div className="flex flex-col gap-6 lg:flex-none lg:gap-8">
                      <HeroFlow label={h.flow.label} steps={h.flow.steps} />
                      <div className="flex flex-col gap-2 sm:grid sm:grid-cols-2 lg:flex lg:flex-col">
                        <Button href="download" icon={<PixelIcon name="download" size={24} />}>
                          {h.cta}
                        </Button>
                        <Button href={links.docs} variant="secondary">
                          {h.docs}
                        </Button>
                        <Button href={links.pocs} variant="secondary">
                          {h.pocs}
                        </Button>
                        <Button href={links.youtube} variant="secondary">
                          {h.tutorials}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="hl-col order-1 flex flex-col border-guide bg-bg lg:order-2 lg:border-l">
                <div className="hl-cell border-b border-guide">
                  <div className="hl-dz-card relative p-5 lg:p-6">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-pixel text-[0.8125rem] uppercase tracking-wider text-muted">{h.releaseLabel}</p>
                          <p className="mt-2 font-heading text-h3">{fill(h.releaseTitle, { version: release.version })}</p>
                        </div>
                        <span className="border border-fg px-2 py-1 font-pixel text-[0.8125rem]">v{release.version}</span>
                      </div>
                      <p className="mt-3 text-[0.8125rem] text-muted">{fill(h.releaseNote, { date: release.date })}</p>
                      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-pixel text-[0.8125rem]" aria-label="Platforms">
                        <li>Windows</li>
                        <li aria-hidden>·</li>
                        <li>Ubuntu</li>
                        <li aria-hidden>·</li>
                        <li>macOS</li>
                      </ul>
                      <TertiaryLink href={release.url} className="mt-4">
                        {h.releaseLink}
                      </TertiaryLink>
                    </div>
                    <canvas aria-hidden className="dz-canvas text-bg" />
                  </div>
                </div>
                <div className="relative hidden flex-1 lg:block">
                  {/* falling blocks fill the corner under the scroll cue, rising to the right and never touching it; a new layout each browser session */}
                  <div className="hl-blocks absolute inset-0">
                    <FallingBlocks
                      className="absolute inset-0 h-full w-full text-fg"
                      waitFor="hero-title"
                      seed="session"
                      rise="right"
                      avoid=".hl-dz-arrow"
                      allColors
                      jitter={3.5}
                      floor={1}
                    />
                    <canvas aria-hidden className="dz-canvas text-bg" />
                  </div>
                  {/* scroll cue: the pinned hero plays on scroll, so say so; three pixel chevrons light up in
                      steps, top to bottom. A plain wrapper carries the dissolve, as for the release card, so the
                      cue breaks up as the hero exits. 1.6rem right of the split, 1.5rem under the rule */}
                  <div className="hl-dz-arrow absolute left-[1.6rem] top-[1.5rem]">
                    <button
                      type="button"
                      onClick={toLayers}
                      aria-label={h.scrollLabel}
                      className="hl-scroll group flex flex-col items-center gap-3 p-2 outline-offset-2 outline-fg focus-visible:outline"
                    >
                      <span className="hl-scroll-label lines font-pixel text-[0.8125rem] uppercase tracking-wider">{h.scroll}</span>
                      <span className="flex flex-col items-center gap-[3px]" aria-hidden>
                        {[0, 1, 2].map((i) => (
                          <span key={i} className="hl-scroll-chev block" style={{ '--i': i } as React.CSSProperties}>
                            <PixelIcon name="chevron" size={20} className="block" />
                          </span>
                        ))}
                      </span>
                    </button>
                    <canvas aria-hidden className="dz-canvas text-bg" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Layers ── */}
        <section id="layers" className="hl-layers dark-ink on-blue bg-bg text-fg" data-tone="blue" aria-labelledby="layers-title">
          <div className="hl-head container-x py-16 lg:py-10">
            <div className={SPLIT_GRID}>
              <h2 id="layers-title" className={`text-h2 ${SPLIT_TITLE}`}>
                <MaskLines lines={l.title} />
              </h2>
              <p className={`hl-intro text-body ${SPLIT_INTRO}`}>
                <MaskWords text={l.intro} />
              </p>
            </div>
          </div>
          <div className="container-x grid gap-10 pb-16 lg:grid-cols-[minmax(0,46%)_1fr] lg:gap-16 lg:pb-0">
            <ol className="layer-box flex flex-col self-start" data-drawn={entered}>
              {l.steps.map((s, i) => {
                const open = i === active;
                return (
                  <li
                    key={s.key}
                    className="layer-item relative"
                    data-on={open}
                    data-state={open ? 'open' : 'closed'}
                    // pointermove, not mouseenter: rows shift as one folds and the next unfolds, and only a
                    // real move of the mouse may pick the next row (a resting cursor would cascade down the list)
                    onPointerMove={(e) => e.pointerType === 'mouse' && setActive(i)}
                  >
                    {i > 0 && <span aria-hidden className="layer-rule" />}
                    <div className="layer-row">
                      <div>
                        <h3>
                          <button
                            type="button"
                            onClick={() => setActive(i)}
                            aria-expanded={open}
                            className="flex w-full items-center gap-4 px-5 py-5 text-left lg:min-h-[4.75rem] lg:px-9"
                          >
                            <span className="font-pixel text-[0.8125rem] text-muted">0{i + 1}</span>
                            <span className="font-pixel text-[0.8125rem] uppercase tracking-wider">{s.tag}</span>
                            <span className="layer-rowtitle ml-auto hidden text-h4 lg:inline">{s.title}</span>
                          </button>
                        </h3>
                        <div className="layer-body" inert={pinned && !open}>
                          <div>
                            <div className="px-5 pb-6 lg:px-9 lg:pb-9">
                              <div className="off-blue mb-6 border border-fg bg-bg p-4 text-fg lg:hidden">
                                <PlateArt face={FACES[i]} className="mx-auto h-auto w-full max-w-[20rem]" />
                              </div>
                              <p className="text-h3">
                                <MaskWords text={s.title} />
                              </p>
                              {s.text && (
                                <p className="mt-4 text-body">
                                  <MaskWords text={s.text} delay={0.08} />
                                </p>
                              )}
                              <ul className="mt-4 flex flex-col gap-2 text-body">
                                {s.modules.map((m, k) => (
                                  <li key={m.name}>
                                    {/* the pixel face has one weight and no italic: used as is, never synthesized */}
                                    <span className="font-pixel">
                                      <MaskWords text={`${m.name}:`} delay={0.08 + k * 0.06} />
                                    </span>{' '}
                                    <MaskWords text={m.text} delay={0.1 + k * 0.06} />
                                  </li>
                                ))}
                              </ul>
                              <div className="layer-btns mt-6 flex flex-col gap-2 sm:flex-row">
                                <Button href={s.primary.href}>{s.primary.label}</Button>
                                <Button href={s.secondary.href} variant="secondary">
                                  {s.secondary.label}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="hidden items-start justify-center lg:flex">
              <div className="hl-stack w-full max-w-[36rem] text-fg">
                <IsoStack faces={FACES} active={active} className="h-auto w-full" />
              </div>
            </div>
          </div>
        </section>
      </div>
      {/* pinned scene only: the blue runs on under the pin as far as the stack reaches (--hl-ext) */}
      <div aria-hidden className="hl-ext dark-ink on-blue border-l border-guide bg-bg" />
    </div>
  );
}
