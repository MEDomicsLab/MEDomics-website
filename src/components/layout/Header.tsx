'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import * as Dialog from '@radix-ui/react-dialog';
import * as Accordion from '@radix-ui/react-accordion';
import type { Dict } from '@/content/types';
import { links } from '@/content/links';
import { href } from '@/lib/url';
import { scrollToY } from '@/lib/lenis';
import { Logo } from '@/components/brand/Logo';
import { HoverArrow } from '@/components/ui/HoverArrow';
import { toggleTheme, followSystemTheme } from '@/lib/theme';
import { GitHubMark } from '@/components/illustrations/GitHubMark';
import { GitBookMark } from '@/components/illustrations/GitBookMark';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import type { IconName } from '@/components/illustrations/pixel/icons';
import { PixelMosaic } from '@/components/illustrations/PixelMosaic';
import { PixelFill } from '@/components/ui/PixelFill';
import { VideoViewer } from '@/components/ui/VideoDialog';

function Chevron() {
  return (
    <svg className="chev size-[0.75rem]" width="12" height="12" viewBox="0 0 10 10" aria-hidden>
      <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function Brand() {
  return (
    <span className="inline-flex items-center gap-[0.45rem]">
      <Logo sizes="40px" priority className="w-[2rem]" />
      <span className="font-heading text-[1.3rem] leading-none tracking-[-0.03em]">MEDomics</span>
    </span>
  );
}

function useBarHighlight() {
  const bar = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLSpanElement>(null);
  const lit = useRef<HTMLElement | null>(null);
  const spot = (cell: HTMLElement | null) => {
    const b = block.current;
    const host = bar.current;
    if (!b || !host || !cell || cell === lit.current) return;
    const snap = !lit.current;
    lit.current = cell;
    const r = cell.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    b.toggleAttribute('data-snap', snap);
    b.style.setProperty('--hl-x', `${r.left - h.left}px`);
    b.style.setProperty('--hl-w', `${r.width}px`);
    if (snap) void b.offsetWidth;
    b.removeAttribute('data-snap');
    b.setAttribute('data-on', '');
  };
  const unspot = () => {
    lit.current = null;
    block.current?.removeAttribute('data-on');
  };
  const cellOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('.nav-cell') : null);
  const handlers = {
    onPointerOver: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') spot(cellOf(e.target));
    },
    onPointerLeave: unspot,
    onFocus: (e: React.FocusEvent) => {
      if (e.target instanceof Element && e.target.matches(':focus-visible')) spot(cellOf(e.target));
    },
    onBlur: (e: React.FocusEvent) => {
      if (!cellOf(e.relatedTarget)) unspot();
    },
  };
  return { bar, block, handlers };
}

/** Header palette follows whatever section sits under its bottom edge (pin-proof hit test). */
function useNavSwap(ref: React.RefObject<HTMLElement | null>, pathname: string, forceIvory: boolean) {
  useEffect(() => {
    const header = ref.current;
    const html = document.documentElement;
    if (!header) return;
    let raf = 0;
    let settle = 0; // trailing re-check: pinned scenes move layers in the same frame as the scroll event
    const check = () => {
      raf = 0;
      if (forceIvory) {
        html.removeAttribute('data-nav-on-blue');
        return;
      }
      const y = header.getBoundingClientRect().bottom + 1;
      // skip the header itself and the first-visit preloader overlay, so the page beneath decides
      const hit = document.elementsFromPoint(window.innerWidth / 2, y).find((el) => !header.contains(el) && !el.closest('.preloader'));
      const zone = hit?.closest('[data-tone]');
      // blue sections marked .dark-ink turn ink in the dark theme, so the header treats them as ivory
      const tone = html.dataset.theme === 'dark' && zone?.classList.contains('dark-ink') ? 'ivory' : zone?.getAttribute('data-tone');
      if (tone === 'blue') html.setAttribute('data-nav-on-blue', '');
      else html.removeAttribute('data-nav-on-blue');
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
      clearTimeout(settle);
      settle = window.setTimeout(check, 120);
    };
    html.setAttribute('data-nav-instant', '');
    check();
    const t = window.setTimeout(() => html.removeAttribute('data-nav-instant'), 120);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('md:theme', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('md:theme', onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(t);
      clearTimeout(settle);
    };
  }, [ref, pathname, forceIvory]);
}

type Kind = 'section' | 'page' | 'external';
/** One marker per destination type, used in every menu: same page section, site page, external site. */
const MARK: Record<Kind, string> = { section: '#', page: '→', external: '↗' };

/** Panel widths in rem, so each panel can be kept inside the viewport before it renders. */
const PANEL_REM: Record<string, number> = { overview: 52, platform: 60, ecosystem: 52, resources: 54, more: 50 };

function Mark({ kind, label, className = '' }: { kind: Kind; label: string; className?: string }) {
  if (kind !== 'section') return <HoverArrow kind={kind} className={`text-[0.875rem] text-muted ${className}`} />;
  return (
    <span aria-hidden title={label} className={`font-pixel text-[0.875rem] leading-none text-muted ${className}`}>
      {MARK[kind]}
    </span>
  );
}

/** The intro column of a dropdown: what the menu holds, a legend of the markers, a pixel mosaic. */
function MenuIntro({
  title,
  text,
  kinds,
  seed,
  legend,
  children,
  footer,
}: {
  title: string;
  text: string;
  kinds: Dict['nav']['kinds'];
  seed: number;
  legend: Kind[];
  children?: React.ReactNode;
  /** takes the place of the pixel mosaic at the bottom of the column */
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between border-r border-guide p-6">
      <div>
        <p className="font-heading text-h4">{title}</p>
        <p className="mt-2 text-[0.875rem] text-muted">{text}</p>
        <ul className="mt-5 flex flex-col gap-1.5 text-[0.75rem] text-muted">
          {legend.map((k) => (
            <li key={k} className="flex items-center gap-2">
              <span aria-hidden className="inline-flex w-4 justify-center font-pixel text-[0.875rem] text-fg">
                {k === 'section' ? MARK[k] : <HoverArrow kind={k} />}
              </span>
              {kinds[k]}
            </li>
          ))}
        </ul>
        {children}
      </div>
      {footer ?? <PixelMosaic className="mt-6 h-[4rem] w-full" seed={seed} />}
    </div>
  );
}

type Entry = { kind: Kind; title: string; text?: string; to: string; icon?: string; current?: boolean };

/** One menu link: icon (optional), title and line of text, then the destination marker. */
function MenuLink({ e, dict, compact = false }: { e: Entry; dict: Dict; compact?: boolean }) {
  const external = e.kind === 'external';
  const cls = `group flex h-full items-start gap-4 ${compact ? 'px-5 py-3' : 'px-5 py-4'} hover:bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)]`;
  const inner = (
    <>
      {e.icon && <PixelIcon name={e.icon as IconName} size={22} className="mt-0.5 flex-none" />}
      <span className="min-w-0 flex-1">
        <span className={`lines font-heading ${compact ? 'text-[1rem]' : 'text-[1.0625rem]'}`}>{e.title}</span>
        {e.text && <span className="mt-1 block text-[0.8125rem] text-muted">{e.text}</span>}
      </span>
      <Mark kind={e.kind} label={dict.nav.kinds[e.kind]} className="mt-1" />
      {external && <span className="sr-only"> {dict.common.external}</span>}
    </>
  );
  return (
    <NavigationMenu.Link asChild active={e.current}>
      {external ? (
        <a href={e.to} target="_blank" rel="noopener noreferrer" className={cls}>
          {inner}
        </a>
      ) : (
        <Link href={e.to} className={cls} aria-current={e.current ? 'page' : undefined}>
          {inner}
        </Link>
      )}
    </NavigationMenu.Link>
  );
}

/**
 * A small banner for the intro video, drawn in Figma ("Website banners" page) and exported as a PNG.
 * It is a self-contained blue card, so it reads on the ivory, blue and navy menu backgrounds alike.
 */
function VideoBanner({ label, title, onOpen }: { label: string; title: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${label}: ${title}`}
      className="mt-6 block w-full outline-offset-2 outline-fg transition-transform duration-200 hover:-translate-y-0.5 hover:outline focus-visible:outline motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <picture>
        <img
          src="/images/nav/intro-video-banner@2x.png"
          srcSet="/images/nav/intro-video-banner@2x.png 2x, /images/nav/intro-video-banner@3x.png 3x"
          alt=""
          width={224}
          height={96}
          decoding="async"
          className="block h-auto w-full"
        />
      </picture>
    </button>
  );
}

/** Two-column list of entries separated by dashed hairlines. */
function EntryGrid({ entries, dict }: { entries: Entry[]; dict: Dict }) {
  const rows = Math.ceil(entries.length / 2);
  return (
    <ul className="grid grid-cols-2 content-start">
      {entries.map((e, i) => (
        <li
          key={e.title}
          className={`${i % 2 === 0 ? 'border-r border-dashed border-guide' : ''} ${Math.floor(i / 2) < rows - 1 ? 'border-b border-dashed border-guide' : ''}`}
        >
          <MenuLink e={e} dict={dict} />
        </li>
      ))}
    </ul>
  );
}

export function Header({ dict }: { dict: Dict }) {
  const n = dict.nav;
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState('');
  const [video, setVideo] = useState(false);
  const [offset, setOffset] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  // Resources sits on the right, in a menu of its own
  const [rMenu, setRMenu] = useState('');
  const [rOffset, setROffset] = useState(0);
  const rRootRef = useRef<HTMLElement>(null);
  useNavSwap(ref, pathname, open);
  const { bar: barRef, block: hlRef, handlers: hlHandlers } = useBarHighlight();
  useEffect(() => followSystemTheme(), []);

  // close the mobile sheet when the route changes (adjusting state during render, not in an effect)
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpen(false);
  }

  // the dropdown panel opens under its trigger cell and glides between them, kept inside the viewport
  const onMenuChange = (v: string) => {
    setMenu(v);
    const trigger = listRef.current?.querySelector<HTMLElement>(`[data-menu="${v}"]`);
    const root = rootRef.current;
    if (!trigger || !root) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const left = root.getBoundingClientRect().left;
    const width = Math.min((PANEL_REM[v] ?? 50) * rem, window.innerWidth);
    setOffset(Math.max(-left, Math.min(trigger.offsetLeft, window.innerWidth - left - width)));
  };

  // its panel opens right-aligned under the trigger, moved right only as far as needed to stay on screen
  const onRMenuChange = (v: string) => {
    setRMenu(v);
    const root = rRootRef.current;
    if (!v || !root) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const width = Math.min(PANEL_REM.resources * rem, window.innerWidth);
    const r = root.getBoundingClientRect();
    setROffset(Math.max(-r.left, r.width - width));
  };

  const on = (path: string) => pathname.replace(/\/$/, '') === href(path).replace(/\/$/, '');

  /* Every destination, once: the desktop menus and the phone sheet are both built from these. */
  const overview: Entry[] = n.overviewItems.map((it) => ({
    kind: 'section',
    title: it.title,
    text: it.text,
    to: href(`#${it.anchor}`),
  }));
  const platform: Entry[] = [
    {
      kind: 'page',
      title: n.platformPage.title,
      text: n.platformPage.text,
      to: href(`platform#${n.platformPage.anchor}`),
      current: on('platform'),
    },
    ...n.platformItems.map((it) => ({
      kind: 'section' as const,
      title: it.title,
      text: it.text,
      to: href(`platform#${it.anchor}`),
    })),
  ];
  const ecosystem: Entry[] = [
    { kind: 'page', title: n.ecosystemPage.title, text: n.ecosystemPage.text, to: href('ecosystem'), current: on('ecosystem') },
    ...n.ecosystemItems.map((it) => ({
      kind: 'section' as const,
      title: it.title,
      text: it.text,
      to: href(`ecosystem#${it.anchor}`),
    })),
  ];
  const resources: Entry[] = n.resourcesItems.map((it) => ({
    kind: 'external',
    title: it.title,
    text: it.text,
    to: it.href,
    icon: it.icon,
  }));
  const pages = n.morePages.map((pg) => ({
    path: pg.path,
    page: { kind: 'page' as const, title: pg.title, to: href(pg.path), current: on(pg.path) },
    sections: pg.sections.map((sec) => ({ kind: 'section' as const, title: sec.title, to: href(`${pg.path}#${sec.anchor}`) })),
  }));
  // About has its own link in the bar, before More; the phone sheet still lists every page
  const morePanel = pages.filter((pg) => pg.path !== 'about');

  // rem: the header grows with the fluid root size like the rest of the page
  const cell = 'nav-cell flex h-full items-center border-r border-guide px-[0.8rem] text-[0.875rem] xl:px-[1.1rem] xl:text-[0.9375rem]';

  return (
    <header ref={ref} className="nav-surface sticky top-0 z-50 h-[var(--header-h)] border-b border-guide bg-bg text-fg">
      <a href="#main" className="sr-only-focusable absolute left-2 top-2 z-[60] bg-fg px-3 py-2 text-inv">
        {n.skip}
      </a>
      <div ref={barRef} className="nav-bar relative flex h-full" {...hlHandlers}>
        <span ref={hlRef} aria-hidden className="nav-hl" />
        <Link
          href={href()}
          aria-label={n.home}
          // already home: Next would do nothing, so glide back to the top instead
          onClick={(e) => {
            if (!on('') || e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            scrollToY(0);
          }}
          className="nav-cell flex h-full items-center border-r border-guide px-[1.1rem] lg:pr-[1.4rem]"
        >
          <Brand />
        </Link>

        <NavigationMenu.Root ref={rootRef} value={menu} onValueChange={onMenuChange} className="relative hidden lg:flex" delayDuration={80}>
          <NavigationMenu.List ref={listRef} className="flex h-full">
            <NavigationMenu.Item value="overview">
              <NavigationMenu.Trigger data-menu="overview" className={`${cell} group gap-[0.5rem]`}>
                <span className="lines">{n.overview}</span>
                <Chevron />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content className="nm-content w-[52rem] max-w-[100vw]">
                <div className="grid grid-cols-[17rem_1fr]">
                  {/* the intro video banner sits at the bottom, in place of the pixel mosaic */}
                  <MenuIntro
                    {...n.overviewIntro}
                    kinds={n.kinds}
                    seed={5}
                    legend={['section']}
                    footer={
                      <VideoBanner
                        {...n.videoBanner}
                        onOpen={() => {
                          setMenu('');
                          setVideo(true);
                        }}
                      />
                    }
                  />
                  <EntryGrid entries={overview} dict={dict} />
                </div>
              </NavigationMenu.Content>
            </NavigationMenu.Item>

            <NavigationMenu.Item value="platform">
              <NavigationMenu.Trigger data-menu="platform" className={`${cell} group gap-[0.5rem]`}>
                <span className="lines">{n.platform}</span>
                <Chevron />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content className="nm-content w-[60rem] max-w-[100vw]">
                <div className="grid grid-cols-[17rem_1fr]">
                  <MenuIntro {...n.platformIntro} kinds={n.kinds} seed={7} legend={['page', 'section']} />
                  <div>
                    <div className="border-b border-guide">
                      <MenuLink e={platform[0]} dict={dict} />
                    </div>
                    <EntryGrid entries={platform.slice(1)} dict={dict} />
                  </div>
                </div>
              </NavigationMenu.Content>
            </NavigationMenu.Item>

            <NavigationMenu.Item value="ecosystem">
              <NavigationMenu.Trigger data-menu="ecosystem" className={`${cell} group gap-[0.5rem]`}>
                <span className="lines">{n.ecosystem}</span>
                <Chevron />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content className="nm-content w-[52rem] max-w-[100vw]">
                <div className="grid grid-cols-[17rem_1fr]">
                  <MenuIntro {...n.ecosystemIntro} kinds={n.kinds} seed={11} legend={['page', 'section']} />
                  <EntryGrid entries={ecosystem} dict={dict} />
                </div>
              </NavigationMenu.Content>
            </NavigationMenu.Item>

            <NavigationMenu.Item>
              <NavigationMenu.Link asChild active={on('about')}>
                <Link href={href('about')} className={`${cell} group`} aria-current={on('about') ? 'page' : undefined}>
                  <span className="lines">{n.about}</span>
                </Link>
              </NavigationMenu.Link>
            </NavigationMenu.Item>

            <NavigationMenu.Item value="more">
              <NavigationMenu.Trigger data-menu="more" className={`${cell} group gap-[0.5rem]`}>
                <span className="lines">{n.more}</span>
                <Chevron />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content className="nm-content w-[50rem] max-w-[100vw]">
                <div className="grid grid-cols-[17rem_1fr]">
                  <MenuIntro {...n.moreIntro} kinds={n.kinds} seed={13} legend={['page', 'section']} />
                  <div className="grid" style={{ gridTemplateColumns: `repeat(${morePanel.length}, minmax(0, 1fr))` }}>
                    {morePanel.map((pg, i) => (
                      <div key={pg.page.title} className={i < morePanel.length - 1 ? 'border-r border-dashed border-guide' : ''}>
                        <div className="border-b border-dashed border-guide">
                          <MenuLink e={pg.page} dict={dict} />
                        </div>
                        <ul className="py-2">
                          {pg.sections.map((e) => (
                            <li key={e.title}>
                              <MenuLink e={e} dict={dict} compact />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          </NavigationMenu.List>

          {/* overflow-hidden clips the slide-down so the panel never passes over its own
              trigger (which would make Radix see a pointer-leave and close the menu) */}
          <div className="nm-dock absolute top-full z-50 overflow-hidden" style={{ left: offset } as CSSProperties}>
            <NavigationMenu.Viewport className="nm-viewport -ml-px overflow-hidden border border-t-0 border-guide bg-bg" />
          </div>
        </NavigationMenu.Root>

        <div className="flex-1" />

        <NavigationMenu.Root
          ref={rRootRef}
          value={rMenu}
          onValueChange={onRMenuChange}
          className="relative hidden lg:flex"
          delayDuration={80}
        >
          <NavigationMenu.List className="flex h-full">
            <NavigationMenu.Item value="resources">
              <NavigationMenu.Trigger data-menu="resources" className={`${cell.replace('border-r', 'border-l')} group gap-[0.5rem]`}>
                <span className="lines">{n.resources}</span>
                <Chevron />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content className="nm-content w-[54rem] max-w-[100vw]">
                <div className="grid grid-cols-[17rem_1fr]">
                  <MenuIntro {...n.resourcesIntro} kinds={n.kinds} seed={3} legend={['external']} />
                  <EntryGrid entries={resources} dict={dict} />
                </div>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          </NavigationMenu.List>
          <div className="nm-dock absolute top-full z-50 overflow-hidden" style={{ left: rOffset } as CSSProperties}>
            <NavigationMenu.Viewport className="nm-viewport -ml-px overflow-hidden border border-t-0 border-guide bg-bg" />
          </div>
        </NavigationMenu.Root>

        <a
          href={links.github}
          target="_blank"
          rel="noopener noreferrer"
          className={`${cell} group hidden gap-[0.5rem] border-l sm:flex lg:hidden xl:flex`}
        >
          <GitHubMark size={18} className="h-auto w-[1.15rem]" />
          <span className="lines">{n.github}</span>
          <span className="sr-only"> {dict.common.external}</span>
        </a>
        <a href={links.docs} target="_blank" rel="noopener noreferrer" className={`${cell} group hidden gap-[0.5rem] border-l md:flex`}>
          <GitBookMark size={18} className="h-auto w-[1.15rem]" />
          <span className="lines">{n.docs}</span>
          <span className="sr-only"> {dict.common.external}</span>
        </a>
        <Link
          href={href('download')}
          className="btn nav-cta hidden h-full min-h-0 border-0 border-l px-[1.6rem] sm:inline-flex max-[23rem]:hidden!"
          aria-current={on('download') ? 'page' : undefined}
        >
          <PixelFill />
          <span className="btn-label">{n.download}</span>
        </Link>

        {/* far right on desktop; on phones the menu button stays last */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={n.theme}
          title={n.theme}
          className="nav-cell flex h-full w-[48px] items-center justify-center border-l border-guide max-[23rem]:hidden"
        >
          <PixelIcon name="moon" size={16} className="theme-moon" />
          <PixelIcon name="sun" size={16} className="theme-sun" />
        </button>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger
            className="nav-cell flex h-full w-[56px] items-center justify-center border-l border-guide lg:hidden"
            aria-label={open ? n.close : n.menu}
          >
            <span className="relative block h-3 w-5" aria-hidden>
              <span className={`burger-line absolute left-0 h-px w-5 bg-current ${open ? 'top-1.5 rotate-45' : 'top-0.5'}`} />
              <span className={`burger-line absolute left-0 h-px w-5 bg-current ${open ? 'top-1.5 -rotate-45' : 'top-2.5'}`} />
            </span>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Content
              data-tone="ivory"
              className="sheet fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 overflow-y-auto bg-bg text-fg lg:hidden"
              aria-describedby={undefined}
            >
              <Dialog.Title className="sr-only">{n.menu}</Dialog.Title>
              <nav className="flex min-h-full flex-col">
                <p className="flex flex-wrap gap-x-4 gap-y-1 border-b border-guide px-5 py-3 text-[0.75rem] text-muted">
                  {(['section', 'page', 'external'] as const).map((k) => (
                    <span key={k} className="inline-flex items-center gap-1.5">
                      <span aria-hidden className="inline-flex font-pixel text-fg">
                        {k === 'section' ? MARK[k] : <HoverArrow kind={k} />}
                      </span>
                      {n.kinds[k]}
                    </span>
                  ))}
                </p>
                <Accordion.Root type="single" collapsible>
                  {[
                    { key: 'overview', label: n.overview, items: overview },
                    { key: 'platform', label: n.platform, items: platform },
                    { key: 'ecosystem', label: n.ecosystem, items: ecosystem },
                    { key: 'resources', label: n.resources, items: resources },
                    ...pages.map((pg) => ({ key: pg.page.to, label: pg.page.title, items: [pg.page, ...pg.sections] as Entry[] })),
                  ].map((g, gi) => (
                    <Accordion.Item
                      key={g.key}
                      value={g.key}
                      className="sheet-row border-b border-guide"
                      style={{ '--i': gi } as CSSProperties}
                    >
                      <Accordion.Header>
                        <Accordion.Trigger className="flex w-full items-center justify-between px-5 py-4 text-[15px]">
                          {g.label}
                          <Chevron />
                        </Accordion.Trigger>
                      </Accordion.Header>
                      <Accordion.Content className="acc-content">
                        <ul className="pb-3">
                          {g.items.map((it) => (
                            <li key={it.title}>
                              <a
                                href={it.to}
                                className="mx-5 flex items-center justify-between gap-3 border-l border-dashed border-guide py-2.5 pl-4 text-[15px] text-muted"
                                aria-current={it.current ? 'page' : undefined}
                                {...(it.kind === 'external' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                              >
                                <span>
                                  {it.title}
                                  {it.kind === 'external' && <span className="sr-only"> {dict.common.external}</span>}
                                </span>
                                <Mark kind={it.kind} label={n.kinds[it.kind]} />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </Accordion.Content>
                    </Accordion.Item>
                  ))}
                </Accordion.Root>
                {[
                  { label: n.docs, to: links.docs, kind: 'external' as const },
                  { label: n.github, to: links.github, kind: 'external' as const },
                ].map((r, i) => (
                  <a
                    key={r.label}
                    href={r.to}
                    className="sheet-row flex items-center justify-between border-b border-guide px-5 py-4 text-[15px]"
                    // after the 4 menu groups and one group per page
                    style={{ '--i': i + 4 + pages.length } as CSSProperties}
                    {...(r.kind === 'external' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <span>
                      {r.label}
                      {r.kind === 'external' && <span className="sr-only"> {dict.common.external}</span>}
                    </span>
                    <Mark kind={r.kind} label={n.kinds[r.kind]} />
                  </a>
                ))}
                <div className="mt-auto p-5 sheet-row" style={{ '--i': 6 + pages.length } as CSSProperties}>
                  <Link href={href('download')} className="btn w-full">
                    <span className="btn-label">{n.download}</span>
                  </Link>
                </div>
              </nav>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
      {/* outside the menu, which closes as the viewer opens */}
      <VideoViewer open={video} onOpenChange={setVideo} title={dict.video.title} close={dict.video.close} src={links.introVideoEmbed} />
    </header>
  );
}
