import type { Metadata } from 'next';
import { en } from '@/content/en';
import { pageMeta } from '@/lib/site';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SmartLink } from '@/components/ui/SmartLink';
import { GitHubMark } from '@/components/illustrations/GitHubMark';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import type { IconName } from '@/components/illustrations/pixel/icons';
import { Packages } from '@/components/sections/ecosystem/Packages';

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
        <ul className="container-x mt-12 grid gap-6 lg:grid-cols-2">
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
                  <span className="lines">{it.paper.title}</span> <span aria-hidden>↗</span>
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
          {/* an empty slot drawn in dashes: the list is meant to grow */}
          <li className="flex flex-col justify-center border border-dashed border-guide p-6 text-muted lg:p-8">
            <span aria-hidden className="font-pixel text-[1.5rem] leading-none text-fg">
              +
            </span>
            <h3 className="mt-4 text-h4 text-fg">{pl.next.title}</h3>
            <p className="mt-2 text-body">{pl.next.text}</p>
          </li>
        </ul>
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
                  <span aria-hidden>↗</span>
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
