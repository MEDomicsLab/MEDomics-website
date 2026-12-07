import type { Dict } from '@/content/types';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { WindowFrame } from '@/components/ui/Shot';
import { GitHubMark } from '@/components/illustrations/GitHubMark';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import type { IconName } from '@/components/illustrations/pixel/icons';
import { TreePulses } from '@/components/motion/TreePulses';
import { TiltGroup } from '@/components/motion/TiltGroup';
import { Logo } from '@/components/brand/Logo';
import { cn } from '@/lib/cn';

type Content = Dict['ecosystem']['packages'];
type App = Content['platform'] | Content['items'][number];

/*
 * Tree geometry. Every level uses the same step: an item's icon sits ROW_PAD right of its trunk,
 * and its branch (BRANCH wide) stops 0.5rem short of the icon. The daughter list hangs from the
 * centre of the mother's 24px icon, so daughters (titles and cards alike) are indented by
 * ROW_PAD + 12px relative to MEDomics.
 */
const ROW_PAD = 'pl-8 lg:pl-12';
const ROW_GRID = 'grid gap-4 pt-6 lg:grid-cols-[16.25rem_1fr] lg:gap-10';
const BRANCH = 'absolute right-[calc(100%+0.5rem)] top-1/2 w-6 border-t border-dashed border-fg lg:w-10 lg:border-dotted';
const TRUNK = 'absolute border-l border-dashed border-fg lg:border-dotted';
const TRUNK_TO_ICON = 'left-[-2rem] lg:left-[-3rem]'; // from the title cell back to its trunk
const ICON = 24; // px; the stem and CHILD_INDENT use its half (12px), in px since the root font size is fluid
const CHILD_INDENT = 'ml-[calc(2rem+12px)] lg:ml-[calc(3rem+12px)]'; // ROW_PAD + half the icon

/** The ecosystem tree inside a browser-window mock, on blue: the MEDomics platform (mother) and its packages (daughters). */
export function Packages({ content: o }: { content: Content }) {
  const p = o.platform;
  const last = o.items.length - 1;
  return (
    <Section tone="blue" id="packages" label={o.title.join(' ')}>
      <SplitHeader title={<Lines lines={o.title} />} intro={o.intro} />
      <div className="container-x mt-12">
        <WindowFrame shadow className="reveal" title="github.com/MEDomicsLab">
          <div className="p-5 sm:p-8 lg:p-10">
            <div className="flex items-center gap-3">
              <Logo sizes="40px" className="w-[2.4rem]" />
              <span className="font-pixel text-[clamp(1.25rem,2vw,1.625rem)]">{o.root}</span>
            </div>
            <div className="relative mt-4 ml-[0.875rem]">
              <ul>
                {/* the mother app: the root's only child */}
                <li>
                  {/* the title cell stretches to the row's height on desktop, so its connectors can be pinned to its edges */}
                  <div className={cn('relative', ROW_GRID, ROW_PAD)}>
                    <div className="relative flex items-center gap-3">
                      <span aria-hidden data-branch className={BRANCH} />
                      {/* trunk from the root down to this branch */}
                      <span aria-hidden className={cn(TRUNK, TRUNK_TO_ICON, '-top-6 bottom-1/2')} />
                      {/* stem from under the icon down to the daughters' trunk (desktop: the card sits beside it, not under it) */}
                      <span aria-hidden data-stem className={cn(TRUNK, 'left-[12px] bottom-0 top-[calc(50%+1.25rem)] hidden lg:block')} />
                      <PixelIcon name={p.icon as IconName} size={ICON} />
                      <h3 className="text-h3">{p.name}</h3>
                    </div>
                    {/* the one solid card in the tree: blue, floating and tilting under the cursor like the
                        contributor cards on the About page; the holder never moves (it is the hover target)
                        and tilts its face (see TiltGroup) */}
                    <TiltGroup>
                      <div data-tilt className="h-full rounded-[12px]">
                        <div data-tilt-face className="contrib-card on-blue h-full rounded-[12px] text-fg">
                          <Card app={p} bare className="h-full lg:px-5 lg:py-6" />
                        </div>
                      </div>
                    </TiltGroup>
                  </div>

                  {/* the daughter apps */}
                  <ul className={CHILD_INDENT}>
                    {o.items.map((it, i) => (
                      <li key={it.name} className={cn('relative overflow-hidden lg:items-center', ROW_GRID, ROW_PAD)}>
                        {/* trunk: runs the full height of every item but the last, which stops at its branch */}
                        {i < last && <span aria-hidden className={cn(TRUNK, 'inset-y-0 left-0')} />}
                        <div className="relative flex items-center gap-3">
                          {/* branch, anchored to the icon + title row so it stays on their centre line */}
                          <span aria-hidden data-branch className={BRANCH} />
                          {i === last && <span aria-hidden className={cn(TRUNK, TRUNK_TO_ICON, 'bottom-1/2 h-[100vh]')} />}
                          <PixelIcon name={it.icon as IconName} size={ICON} />
                          <h4 className="text-h4">{it.name}</h4>
                        </div>
                        <Card app={it} className="lg:p-5" />
                      </li>
                    ))}
                  </ul>
                </li>
              </ul>
              <TreePulses />
            </div>
          </div>
        </WindowFrame>
      </div>
    </Section>
  );
}

/**
 * One width for every card button, so GitHub and website buttons match across the tree and line up
 * in columns. 8rem fits the longest label (med3pa.app, 7.83rem with padding); widen it if a longer
 * label is added. On phones the buttons share the card's width instead, in equal columns.
 */
const CARD_BTN = 'w-full sm:w-32';

/**
 * A card's text, its optional pixel tag above it ("Core platform", "In progress"…), and its buttons.
 * `bare`: no outline, for a card laid on a face that carries its own look.
 */
function Card({ app, className, bare = false }: { app: App; className?: string; bare?: boolean }) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between',
        !bare && 'border border-fg',
        className,
      )}
    >
      <div className="flex flex-col gap-3">
        {app.tag && (
          <span className="self-start border border-fg px-2 py-1 font-pixel text-[0.75rem] uppercase leading-none tracking-wider">
            {app.tag}
          </span>
        )}
        <p className="text-body">{app.text}</p>
      </div>
      <div className="grid flex-none auto-cols-fr grid-flow-col gap-2 sm:flex sm:flex-wrap">
        <Button href={app.primary.href} icon={<GitHubMark size={13} />} className={CARD_BTN}>
          {app.primary.label}
        </Button>
        {app.secondary && (
          <Button href={app.secondary.href} variant="secondary" className={CARD_BTN}>
            {app.secondary.label}
          </Button>
        )}
      </div>
    </div>
  );
}
