import type { Metadata } from 'next';
import { en } from '@/content/en';
import { pageMeta } from '@/lib/site';
import { LegalPage } from '@/components/sections/LegalPage';

export const metadata: Metadata = pageMeta('terms', en.legal.terms.meta);

export default function Page() {
  const l = en.legal;
  return <LegalPage title={l.terms.title} body={l.terms.body} note={l.draftNote} />;
}
