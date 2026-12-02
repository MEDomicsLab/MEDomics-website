import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { pageMeta } from '@/lib/site';
import { serverRelease, clientRelease, mb } from '@/lib/releases';
import { links } from '@/content/links';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { Button, TertiaryLink } from '@/components/ui/Button';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import type { IconName } from '@/components/illustrations/pixel/icons';
import { HospitalNet } from '@/components/illustrations/iso/Iso';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta(locale, 'ongoing', getDict(locale).ongoing.meta);
}

/** Work in progress: Remote MEDomics (moved from Download), features on their way, and the public project board. */
export default async function OngoingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const o = d.ongoing;
  const pkgs = [
    { label: o.remote.server, rel: serverRelease },
    { label: o.remote.client, rel: clientRelease },
  ].filter((p) => p.rel);

  return (
    <>
      <Section>
        <SplitHeader as="h1" title={<Lines lines={o.title} />} intro={o.intro}>
          <div className="mt-6">
            <Button href={links.projectBoard} locale={locale} variant="secondary" icon={<PixelIcon name="nodes" size={24} />}>
              {o.boardCta} ↗
            </Button>
          </div>
        </SplitHeader>
      </Section>

      <Section tone="blue" id="remote" label={o.remote.title}>
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-h2">{o.remote.title}</h2>
              <span className="border border-fg px-2 py-1 font-pixel text-[0.75rem] uppercase">{o.remote.badge}</span>
            </div>
            <p className="mt-5">{o.remote.text}</p>
            <ul className="mt-8 flex flex-col gap-3">
              {pkgs.map((p) => (
                <li key={p.label} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-dotted border-fg pb-3">
                  <span className="text-h4">{p.label}</span>
                  <span className="font-pixel text-[0.8125rem] text-muted">{p.rel!.tag}</span>
                  <span className="ml-auto flex flex-wrap gap-3">
                    {p.rel!.assets.map((a) => (
                      <a key={a.name} href={a.url} className="group text-[0.8125rem]" download>
                        <span className="lines">{a.os === 'mac' ? 'macOS' : a.os === 'linux' ? 'Linux' : 'Windows'}</span>{' '}
                        <span className="text-muted">({mb(a.size)})</span>
                      </a>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button href={links.remoteConnect} locale={locale} variant="secondary" icon={<PixelIcon name="book" size={24} />}>
                {o.remote.guide}
              </Button>
            </div>
          </div>
          {/* the links cross the blue section, not the ivory island: they keep the section's ivory */}
          <div className="off-blue reveal mx-auto w-full max-w-[40rem] text-fg [--link-stroke:var(--ivory)]">
            <HospitalNet className="h-auto w-full" />
          </div>
        </div>
      </Section>

      <Section id="in-progress" label={o.progressTitle}>
        <SplitHeader title={o.progressTitle} intro={o.progressIntro} />
        <div className="container-x mt-12">
          <ul className="grid gap-px border border-fg bg-fg lg:grid-cols-2">
            {o.progress.map((it) => (
              <li key={it.name} className="reveal flex flex-col bg-bg p-6 lg:p-8">
                <div className="flex flex-wrap items-center gap-3">
                  <PixelIcon name={it.icon as IconName} size={24} />
                  <h3 className="text-h3">{it.name}</h3>
                  <span className="border border-fg px-2 py-1 font-pixel text-[0.75rem] uppercase">{it.badge}</span>
                </div>
                <p className="mt-4 text-body">{it.text}</p>
                <TertiaryLink href={it.link.href} locale={locale} className="mt-auto pt-6">
                  {it.link.label}
                </TertiaryLink>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="blue" id="board" label={o.board.title}>
        <div className="container-x grid items-end gap-8 lg:grid-cols-12 lg:gap-0">
          <div className="lg:col-span-7 lg:pr-8">
            <h2 className="text-h2">{o.board.title}</h2>
            <p className="mt-5 max-w-[var(--container-reading)]">{o.board.text}</p>
          </div>
          <div className="flex flex-wrap gap-2 lg:col-span-5 lg:justify-end">
            <Button href={links.projectBoard} locale={locale} icon={<PixelIcon name="nodes" size={24} />}>
              {o.boardCta} ↗
            </Button>
            <Button href={links.collaboration} locale={locale} variant="secondary">
              {o.board.contribute} ↗
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
