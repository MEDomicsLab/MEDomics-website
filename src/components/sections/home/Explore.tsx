import type { Dict } from '@/content/types';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { SmartLink } from '@/components/ui/SmartLink';
import { RhombusTile } from '@/components/illustrations/RhombusTile';
import type { Face } from '@/components/illustrations/iso/Iso';

type Tone = 'blue' | 'green' | 'orange' | 'red' | 'yellow';

/**
 * The site's other pages, one card each: most visitors never open the header menus, so the
 * home page shows them what else there is. Each card is a single link to its page.
 */
export function Explore({ dict }: { dict: Dict }) {
  const e = dict.explore;
  const n = e.pages.length;
  return (
    <Section id="explore" label={e.title.join(' ')}>
      <SplitHeader title={<Lines lines={e.title} />} intro={e.intro} />
      {/* Each card spans six shared rows (tile, address, title, text, highlights, call to action) through
          subgrid, so every row is as tall as its tallest card and all five line up row by row. Cards are
          spaced by their bottom margin: a row gap would also open between the rows inside a card. */}
      <ul className="container-x mt-12 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {e.pages.map((p, i) => (
          <li key={p.path} className="reveal row-span-6 mb-6 grid grid-rows-subgrid">
            <SmartLink
              href={p.path}
              className="group row-span-6 grid grid-rows-subgrid border border-fg bg-bg transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="relative border-b border-fg">
                <RhombusTile tone={p.tone as Tone} face={p.face as Face} className="aspect-[4/3] w-full" />
                {/* page counter and address, like a tab label on the tile */}
                <span className="absolute left-0 top-0 border-r border-b border-fg bg-bg px-3 py-1.5 font-pixel text-[0.8125rem]">
                  {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                </span>
              </div>
              <p className="px-6 pt-6 font-code text-[0.75rem] text-muted">/{p.path}/</p>
              <h3 className="mt-2 px-6 text-h3">
                <span className="lines">{p.title}</span>
              </h3>
              <p className="mt-3 px-6 text-[0.9375rem]">{p.text}</p>
              <ul className="mx-6 mt-5 flex flex-col gap-1.5 border-t border-dashed border-guide pt-4 text-[0.875rem] text-muted">
                {p.highlights.map((h) => (
                  <li key={h} className="flex items-baseline gap-2">
                    <span aria-hidden className="font-pixel text-fg">
                      #
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
              <span className="flex items-end justify-between px-6 pb-6 pt-6 font-pixel text-[0.8125rem] uppercase tracking-wider">
                {e.visit}
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </Section>
  );
}
