import type { Metadata } from 'next';
import { en } from '@/content/en';
import { pageMeta } from '@/lib/site';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SmartLink } from '@/components/ui/SmartLink';
import { GitHubMark } from '@/components/illustrations/GitHubMark';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { PixelField } from '@/components/illustrations/PixelField';
import { TiltGroup } from '@/components/motion/TiltGroup';
import type { IconName } from '@/components/illustrations/pixel/icons';
import { Packages } from '@/components/sections/ecosystem/Packages';
import { HoverArrow } from '@/components/ui/HoverArrow';

export const metadata: Metadata = pageMeta('ecosystem', en.ecosystem.meta);

const TAG = 'border border-fg px-2 py-1 font-pixel text-[0.75rem] uppercase leading-none tracking-wider';

/**
 * What MEDomicsLab builds around MEDomics (packages, then plugins), and last the third-party tools
 * the platform integrates. Built to grow: each kind of building block is a list.
 */
export default function EcosystemPage() {
  const e = en.ecosystem;
  const pl = e.plugins;
  const t = e.tools;
  return (
    <>
      <Section>
        <SplitHeader as="h1" title={<Lines lines={e.title} />} intro={e.intro} />
        {/* the key: one cell per kind of building block, each jumping to its section */}
        <nav aria-label={e.kindsLabel} className="container-x mt-12">
          <ul className="grid gap-px border border-fg bg-fg md:grid-cols-3">
            {e.kinds.map((k, i) => (
              <li key={k.anchor} className="reveal bg-bg">
                <a
                  href={`#${k.anchor}`}
                  className="group flex h-full flex-col p-6 hover:bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)] lg:p-8"
                >
                  <span className="font-pixel text-[0.8125rem] text-muted">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mt-3 font-heading text-h3">
                    <span className="lines">{k.title}</span>
                  </span>
                  <span className="mt-3 text-body">{k.text}</span>
                  <span className="mt-auto flex items-center justify-between gap-3 pt-6">
                    <span className={TAG}>{k.by}</span>
                    <span aria-hidden className="font-pixel transition-transform duration-300 group-hover:translate-y-1">
                      ↓
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Section>

      <Packages content={e.packages} />

      <Section id="plugins" label={pl.title.join(' ')}>
        <SplitHeader title={<Lines lines={pl.title} />} intro={pl.intro} />
        {/* TiltGroup: the open slot tilts under the cursor, like the cards on the About page */}
        <TiltGroup className="container-x mt-12">
          <ul className="grid gap-6 lg:grid-cols-2">
            {pl.items.map((it) => (
              <li key={it.name} className="reveal flex flex-col border border-fg p-6 lg:p-8">
                <div className="flex flex-wrap items-center gap-3">
                  <PixelIcon name={it.icon as IconName} size={24} />
                  <h3 className="text-h3">{it.name}</h3>
                  <span className={TAG}>{it.badge}</span>
                </div>
                <p className="mt-4 text-body">{it.text}</p>
                <SmartLink href={it.paper.href} className="group mt-6 block border-t border-dashed border-guide pt-4">
                  <span className="block font-pixel text-[0.75rem] uppercase tracking-wider text-muted">{it.paper.label}</span>
                  <span className="mt-1.5 block">
                    <span className="lines">{it.paper.title}</span> <HoverArrow />
                  </span>
                </SmartLink>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-6">
                  <Button href={it.repo.href} icon={<GitHubMark size={13} />}>
                    {it.repo.label}
                  </Button>
                  <span className="font-pixel text-[0.8125rem] text-muted">{it.repo.note}</span>
                </div>
              </li>
            ))}
            {/* the open slot, as on the About page's contributors list: a dashed rounded outline on the page's
              own colour, with the footer's pixel field beside the text; the list is meant to grow.
              The holder never moves (it is the hover target) and tilts its face (see TiltGroup). */}
            <li className="reveal">
              <div data-tilt className="h-full rounded-[12px]">
                <div
                  data-tilt-face
                  className="flex h-full min-h-[4.5rem] overflow-hidden rounded-[12px] border border-dashed border-fg bg-bg"
                >
                  {/* the About tile mirrored: the field on the left (dense at the card's edge, thinning toward
                      the text), in its own box holding whole squares only (none in the rounded corners);
                      more rows than on About, since this slot can be as tall as a plugin card */}
                  <PixelField seed={21} rows={32} side="left" roundLeft className="pointer-events-none min-w-0 flex-1 text-fg" />
                  <div className="flex min-w-0 max-w-[22rem] flex-none basis-[60%] items-center p-5 pl-6">
                    <div className="min-w-0">
                      <h3 className="text-[1.0625rem]">{pl.next.title}</h3>
                      <p className="font-code text-[0.75rem] text-muted">{pl.next.text}</p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </TiltGroup>
      </Section>

      <Section id="tools" label={t.title}>
        <SplitHeader title={t.title} intro={t.intro} />
        <div className="container-x mt-10">
          <ul className="flex flex-wrap gap-2">
            {t.list.map((tool) => (
              <li key={tool.name}>
                <SmartLink
                  href={tool.href}
                  className="inline-flex items-center gap-1.5 border border-fg px-3 py-2 font-pixel text-[0.8125rem] transition-colors duration-200 hover:bg-fg hover:text-inv"
                >
                  {tool.name}
                  <HoverArrow />
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
