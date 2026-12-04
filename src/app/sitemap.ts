import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

const PAGES = ['', 'platform', 'ecosystem', 'download', 'ongoing', 'about', 'privacy', 'terms'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({
    url: `${SITE_URL}/${p ? p + '/' : ''}`,
    changeFrequency: p === 'download' ? 'weekly' : 'monthly',
    priority: p === '' ? 1 : p === 'download' ? 0.9 : 0.6,
  }));
}
