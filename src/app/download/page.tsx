import type { Metadata } from 'next';
import { en } from '@/content/en';
import { pageMeta } from '@/lib/site';
import { appReleases, latest, version, formatDate } from '@/lib/releases';
import { fill } from '@/lib/fill';
import { links } from '@/content/links';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { DownloadCells, InstallTabs } from '@/components/sections/download/Downloads';
import { TertiaryLink } from '@/components/ui/Button';

// the latest release's version (from GitHub, at build time) goes into the page's description
export const metadata: Metadata = pageMeta('download', {
  ...en.download.meta,
  // (no release data: the gap the missing version leaves is closed)
  description: fill(en.download.meta.description, { version: version(latest) }).replace(/ {2,}/g, ' '),
});

export default function DownloadPage() {
  const d = en;
  const t = d.download;

  return (
    <>
      <Section id="installers">
        <SplitHeader as="h1" title={<Lines lines={t.title} />} intro={t.intro}>
          {latest && (
            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.9375rem]">
              <span>{fill(t.latestNote, { version: version(latest), date: formatDate(latest.date) })}</span>
              <TertiaryLink href={latest.url}>{t.releaseNotes}</TertiaryLink>
            </p>
          )}
        </SplitHeader>
        <div className="container-x mt-12">
          <DownloadCells dict={d} releases={appReleases} />
          <div className="mt-6 flex justify-end">
            <TertiaryLink href={links.releases}>{t.allReleases}</TertiaryLink>
          </div>
        </div>
      </Section>

      <Section id="requirements" label={t.reqTitle}>
        <SplitHeader title={t.reqTitle} />
        <div
          className="container-x mt-10 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label={`${t.reqTitle}: ${t.reqHead[1]} / ${t.reqHead[2]}`}
        >
          <table className="w-full min-w-[35rem] border border-fg text-left text-[0.9375rem]">
            <thead>
              <tr className="border-b border-fg">
                {t.reqHead.map((h, i) => (
                  <th key={i} scope="col" className="px-5 py-3 font-pixel text-[0.8125rem] font-normal uppercase tracking-wider">
                    {h || <span className="sr-only">{t.reqComponent}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.req.map((row) => (
                <tr key={row[0]} className="border-b border-dotted border-fg last:border-b-0">
                  <th scope="row" className="px-5 py-4 font-normal">
                    {row[0]}
                  </th>
                  <td className="px-5 py-4">{row[1]}</td>
                  <td className="px-5 py-4">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="install" label={t.stepsTitle}>
        <SplitHeader title={t.stepsTitle} />
        <div className="container-x mt-10">
          <InstallTabs dict={d} release={latest} />
          <p className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border border-dashed border-guide p-4 text-[0.875rem]">
            <span>{t.remoteMoved.text}</span>
            <TertiaryLink href="ongoing#remote" arrow="page">
              {t.remoteMoved.link}
            </TertiaryLink>
          </p>
        </div>
      </Section>
    </>
  );
}
