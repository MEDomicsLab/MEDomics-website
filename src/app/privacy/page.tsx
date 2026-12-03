import type { Metadata } from 'next';
import { en } from '@/content/en';
import { pageMeta } from '@/lib/site';
import { LegalPage } from '@/components/sections/LegalPage';

export const metadata: Metadata = pageMeta('privacy', en.legal.privacy.meta);

export default function Page() {
  const l = en.legal;
  return <LegalPage title={l.privacy.title} body={l.privacy.body} note={l.draftNote} />;
}
