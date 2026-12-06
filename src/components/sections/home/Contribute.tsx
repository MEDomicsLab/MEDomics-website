import type { Dict } from '@/content/types';
import { links } from '@/content/links';
import { Section, Lines, SPLIT_GRID, SPLIT_INTRO, SPLIT_TITLE } from '@/components/layout/Section';
import { Button, TertiaryLink } from '@/components/ui/Button';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { ContributeIsland } from '@/components/sections/home/ContributeIsland';
import { cn } from '@/lib/cn';

/**
 * How to contribute, after the documentation's Contributing page: the split header (title, intro),
 * with an outside contributor's steps in an island under the intro and, under the title, the
 * toggle for the six steps from setup to merge, then the buttons.
 *
 * Desktop grid: the title takes row 1 alone (auto), the intro and island span both rows, and the
 * actions sit at the bottom of row 2 (1fr, so the island's height grows row 2, never row 1), level
 * with the island's last line. Phones: title, intro, island, actions, one after the other.
 * The six steps open below everything, full width: the native toggle stays a <details> (it works
 * without JavaScript) and its list, kept outside it, shows while it is open (globals.css).
 */
export function Contribute({ dict }: { dict: Dict }) {
  const c = dict.contributing;
  return (
    <Section tone="blue" id="contribute" className="dark-navy" label={c.title.join(' ')}>
      <div className={cn('container-x lg:grid-rows-[auto_1fr]', SPLIT_GRID)}>
        <h2 className={cn('text-h2 lg:col-start-1 lg:row-start-1', SPLIT_TITLE)}>
          <Lines lines={c.title} />
        </h2>
        <div className={cn('lg:col-start-8 lg:row-span-2 lg:row-start-1', SPLIT_INTRO)}>
          <p className="text-body">{c.intro}</p>
          <ContributeIsland route={c.route} className="mt-10" />
        </div>
        <div className={cn('mt-6 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:self-end', SPLIT_TITLE)}>
          <details className="contrib-toggle group">
            <summary className="flex w-fit cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
              <h3 className="font-pixel text-[0.8125rem] uppercase tracking-wider text-muted">{c.stepsLabel}</h3>
              <span aria-hidden className="flex size-6 items-center justify-center border border-fg">
                <svg
                  className="size-[0.75rem] transition-transform duration-300 group-open:rotate-180"
                  width="12"
                  height="12"
                  viewBox="0 0 10 10"
                >
                  <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </span>
            </summary>
          </details>
          <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button href={links.collaboration} icon={<PixelIcon name="book" size={24} />}>
              {c.primary}
            </Button>
            <Button href={links.codingStandards} variant="secondary">
              {c.standards}
            </Button>
            <TertiaryLink href={links.issues} className="sm:ml-4">
              {c.issues}
            </TertiaryLink>
          </div>
        </div>
      </div>

      {/* the six steps, shown while the toggle above is open */}
      <div className="contrib-steps container-x mt-10">
        <ol className="grid gap-px border border-fg bg-fg sm:grid-cols-2 lg:grid-cols-3">
          {c.steps.map((s, i) => (
            <li key={s.title} className="reveal flex flex-col gap-3 bg-bg p-6">
              <span className="font-pixel text-[1.5rem] leading-none">0{i + 1}</span>
              <h4 className="text-h4">{s.title}</h4>
              <p className="text-[0.9375rem] text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
