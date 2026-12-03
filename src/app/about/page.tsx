import type { Metadata } from 'next';
import { en } from '@/content/en';
import { pageMeta } from '@/lib/site';
import { links } from '@/content/links';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { Button, TertiaryLink } from '@/components/ui/Button';
import { SmartLink } from '@/components/ui/SmartLink';
import { Shot } from '@/components/ui/Shot';
import { GitHubMark } from '@/components/illustrations/GitHubMark';

export const metadata: Metadata = pageMeta('about', en.about.meta);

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
              <Shot name="logo" sizes="300px" className="mx-auto max-w-[16rem]" />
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
          <ul className="grid gap-px border border-fg bg-fg sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {a.contributors.map((c) => (
              <li key={c.login} className="reveal bg-bg">
                <SmartLink href={`https://github.com/${c.login}`} className="group flex h-full items-center gap-3 p-5">
                  <GitHubMark size={18} className="flex-none" />
                  <span className="min-w-0">
                    <span className="lines block truncate text-[1.0625rem]">{c.name}</span>
                    {c.name !== c.login && <span className="block truncate font-code text-[0.75rem] text-muted">@{c.login}</span>}
                  </span>
                </SmartLink>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex justify-end">
            <TertiaryLink href={links.contributors}>{a.contributorsLink}</TertiaryLink>
          </div>
        </div>
      </Section>

      <Section id="tools" label={a.toolsTitle}>
        <SplitHeader title={a.toolsTitle} intro={a.toolsIntro} />
        <div className="container-x mt-10">
          <ul className="flex flex-wrap gap-2">
            {a.tools.map((t) => (
              <li key={t} className="border border-fg px-3 py-2 font-pixel text-[0.8125rem]">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <Button href={links.collaboration} icon={<GitHubMark size={13} />}>
              {a.contribute}
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
