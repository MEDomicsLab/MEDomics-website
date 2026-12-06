import type { Metadata } from 'next';
import { en } from '@/content/en';
import { pageMeta } from '@/lib/site';
import { contributors } from '@/lib/contributors';
import { links } from '@/content/links';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { Button, TertiaryLink } from '@/components/ui/Button';
import { SmartLink } from '@/components/ui/SmartLink';
import { Shot } from '@/components/ui/Shot';
import { Logo } from '@/components/brand/Logo';
import { GitHubMark } from '@/components/illustrations/GitHubMark';
import { PixelField } from '@/components/illustrations/PixelField';
import { TiltGroup } from '@/components/motion/TiltGroup';

export const metadata: Metadata = pageMeta('about', en.about.meta);

/**
 * Columns the closing tile spans so the contributors grid ends on a full row (2, 3 and 4 columns
 * from sm, lg and xl): whatever the last row leaves free, or a whole row of its own when it is full.
 * Literal class names, so Tailwind keeps them.
 */
const SPAN = {
  sm: ['', 'sm:col-span-1', 'sm:col-span-2'],
  lg: ['', 'lg:col-span-1', 'lg:col-span-2', 'lg:col-span-3'],
  xl: ['', 'xl:col-span-1', 'xl:col-span-2', 'xl:col-span-3', 'xl:col-span-4'],
} as const;
const free = (n: number, cols: number) => cols - (n % cols); // = cols when the last row is full
function closingSpan(n: number) {
  return `${SPAN.sm[free(n, 2)]} ${SPAN.lg[free(n, 3)]} ${SPAN.xl[free(n, 4)]}`;
}

type Person = { name: string; role: string; href?: string };

/** A titled list of names and roles, ruled like a credits table; names with a link open it. */
function People({ title, list }: { title: string; list: readonly Person[] }) {
  return (
    <div>
      <h2 className="text-h2">{title}</h2>
      <ul className="mt-8 border-t border-fg">
        {list.map((p) => (
          <li key={p.name} className="reveal flex flex-wrap items-baseline justify-between gap-2 border-b border-dotted border-fg py-5">
            {p.href ? (
              <SmartLink href={p.href} className="group text-h4">
                <span className="lines">{p.name}</span> <span aria-hidden>↗</span>
              </SmartLink>
            ) : (
              <span className="text-h4">{p.name}</span>
            )}
            <span className="font-pixel text-[0.8125rem] text-muted">{p.role}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AboutPage() {
  const d = en;
  const a = d.about;
  return (
    <>
      <Section>
        <SplitHeader as="h1" title={<Lines lines={a.title} />} intro={a.intro} />
      </Section>

      <Section id="history" label={a.historyTitle}>
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="grid grid-cols-2 gap-px border border-fg bg-fg">
            <div className="bg-bg p-6">
              <Shot name="lab-logo" sizes="300px" className="mx-auto max-w-[16rem]" />
              <p className="mt-3 text-center font-pixel text-[0.8125rem] text-muted">2024 · MEDomicsLab</p>
            </div>
            <div className="bg-bg p-6">
              <Logo variant="full" sizes="256px" label="MEDomics logo" className="mx-auto block w-full max-w-[16rem]" />
              <p className="mt-3 text-center font-pixel text-[0.8125rem] text-muted">Today · MEDomics</p>
            </div>
          </div>
          <div>
            <h2 className="text-h2">{a.historyTitle}</h2>
            <p className="mt-5">{a.history}</p>
            <h2 className="mt-12 text-h3">{a.labTitle}</h2>
            <p className="mt-4">{a.labText}</p>
            <div className="mt-6">
              <Button href={links.lab} variant="secondary">
                {a.labCta} ↗
              </Button>
            </div>
            <h2 className="mt-12 text-h3">{a.contactTitle}</h2>
            <p className="mt-4 font-code">{a.contact}</p>
          </div>
        </div>
      </Section>

      <Section tone="blue" id="team" label={a.leadsTitle}>
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-12">
            <People title={a.leadsTitle} list={a.leads} />
            <div>
              <People title={a.devsTitle} list={a.devs} />
              <p className="reveal mt-6 font-pixel text-body">
                {a.thanks.before}
                {a.thanks.people.map((p, i) => (
                  <span key={p.name}>
                    {i > 0 && a.thanks.and}
                    <SmartLink href={p.href} className="underline decoration-1 underline-offset-4 hover:decoration-2">
                      {p.name}
                    </SmartLink>
                  </span>
                ))}
                {a.thanks.after}
              </p>
            </div>
          </div>
          <People title={a.supportTitle} list={a.support} />
        </div>
      </Section>

      <Section id="contributors" label={a.contributorsTitle}>
        <SplitHeader title={a.contributorsTitle} intro={a.contributorsIntro} />
        <div className="container-x mt-10">
          {/* floating cards that tilt under the cursor: each link holds still (it is the hover target)
              and tilts its face, which carries the look (see TiltGroup) */}
          <TiltGroup>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {contributors.map((c) => (
                <li key={c.login} className="reveal">
                  <SmartLink href={`https://github.com/${c.login}`} data-tilt className="group block h-full rounded-[12px]">
                    <span data-tilt-face className="contrib-card on-blue flex h-full items-center gap-3 rounded-[12px] p-5 text-fg">
                      <GitHubMark size={18} className="flex-none" />
                      <span className="min-w-0">
                        <span className="lines block truncate text-[1.0625rem]">{c.name}</span>
                        {c.name !== c.login && <span className="block truncate font-code text-[0.75rem] text-muted">@{c.login}</span>}
                      </span>
                    </span>
                  </SmartLink>
                </li>
              ))}
              {/* the open slot, kept distinct: a dashed outline on the page's own colour, with the footer's
                pixel field, asking who is missing */}
              <li className={`reveal ${closingSpan(contributors.length)}`}>
                <SmartLink href={links.collaboration} data-tilt className="group block h-full rounded-[12px]">
                  <span
                    data-tilt-face
                    className="flex h-full min-h-[4.5rem] overflow-hidden rounded-[12px] border border-dashed border-fg bg-bg"
                  >
                    <span className="flex min-w-0 items-center gap-3 p-5 pr-6">
                      <span
                        aria-hidden
                        className="flex size-[18px] flex-none items-center justify-center border border-dashed border-fg font-pixel text-[0.75rem] leading-none"
                      >
                        ?
                      </span>
                      <span className="min-w-0">
                        <span className="lines block truncate text-[1.0625rem]">{a.contributorsCta.title}</span>
                        <span className="flex items-center gap-1.5 font-code text-[0.75rem] text-muted">
                          {a.contributorsCta.text}
                          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                            →
                          </span>
                        </span>
                      </span>
                    </span>
                    {/* its own box beside the text, holding whole squares only (none in the rounded corners) */}
                    <PixelField seed={13} roundRight className="pointer-events-none min-w-0 flex-1 text-fg" />
                  </span>
                </SmartLink>
              </li>
            </ul>
          </TiltGroup>
          <div className="mt-6 flex justify-end">
            <TertiaryLink href={links.contributors}>{a.contributorsLink}</TertiaryLink>
          </div>
        </div>
      </Section>
    </>
  );
}
