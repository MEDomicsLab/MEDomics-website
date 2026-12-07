import type { Metadata } from 'next';
import { en } from '@/content/en';
import { pageMeta, SITE_URL } from '@/lib/site';
import { latest, version, formatDate, installers } from '@/lib/releases';
import { links } from '@/content/links';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { SmartLink } from '@/components/ui/SmartLink';
import { UpdateToast } from '@/components/layout/UpdateToast';
import { HeroLayers } from '@/components/sections/home/HeroLayers';
import { Workflow } from '@/components/sections/home/Workflow';
import { Proof } from '@/components/sections/home/Proof';
import { ResourcesBento } from '@/components/sections/home/ResourcesBento';
import { FaqList } from '@/components/sections/home/Faq';
import { Contribute } from '@/components/sections/home/Contribute';
import { Explore } from '@/components/sections/home/Explore';
import { SocialStrip } from '@/components/sections/home/SocialStrip';
import { SectionToc } from '@/components/layout/SectionToc';

export const metadata: Metadata = pageMeta('', { description: en.meta.description });

export default function Home() {
  const d = en;
  const v = version(latest);
  const ins = latest ? installers(latest) : null;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'MEDomics',
    description: d.meta.description,
    url: `${SITE_URL}/`,
    applicationCategory: 'HealthApplication',
    applicationSubCategory: 'Machine learning for medical research',
    operatingSystem: 'Windows 10, Windows 11, Ubuntu 22.04, Ubuntu 24.04, macOS',
    softwareVersion: v,
    datePublished: latest?.date,
    downloadUrl: [ins?.windows?.url, ins?.linux?.url, ins?.macPkg?.url].filter(Boolean),
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    codeRepository: links.github,
  };

  return (
    <>
      <HeroLayers dict={d} release={{ version: v, date: latest ? formatDate(latest.date) : '', url: latest?.url ?? links.releases }} />
      <Workflow dict={d} />
      <Proof dict={d} />
      <ResourcesBento dict={d} />
      <Contribute dict={d} />
      <Explore dict={d} />
      <Section id="faq" label={d.faq.title.join(' ')}>
        <SplitHeader
          title={<Lines lines={d.faq.title} />}
          intro={
            <>
              {d.faq.intro.before}
              <SmartLink href={links.issues} className="underline decoration-1 underline-offset-4 hover:decoration-2">
                {d.faq.intro.link}
              </SmartLink>
              {d.faq.intro.after}
            </>
          }
        />
        <div className="container-x mt-12">
          <FaqList categories={d.faq.categories} />
        </div>
      </Section>
      <SocialStrip dict={d} />
      <SectionToc label={d.toc.label} items={d.toc.items} />
      {latest && <UpdateToast dict={d} version={v} date={latest.date} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
