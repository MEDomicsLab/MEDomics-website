import type { Metadata } from 'next';
import { en } from '@/content/en';

export const SITE_URL = 'https://medomics.app';

/** Per-page metadata with its canonical URL. */
export function pageMeta(path: string, m: { title?: string; description: string }): Metadata {
  const url = `/${path ? `${path.replace(/^\/|\/$/g, '')}/` : ''}`;
  const title = m.title ? `${m.title} · MEDomics` : en.meta.title;
  return {
    title,
    description: m.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: m.description,
      url,
      siteName: 'MEDomics',
      type: 'website',
      images: [{ url: '/og/og-default.png', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description: m.description, images: ['/og/og-default.png'] },
  };
}
