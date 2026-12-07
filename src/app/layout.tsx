import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import 'lenis/dist/lenis.css';
import '@/styles/globals.css';
import { fontVars } from '@/lib/fonts';
import { en } from '@/content/en';
import { SITE_URL } from '@/lib/site';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { Preloader } from '@/components/layout/Preloader';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: en.meta.title,
  description: en.meta.description,
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F4F2E8' },
    { media: '(prefers-color-scheme: dark)', color: '#1A1A1A' },
  ],
  width: 'device-width',
  initialScale: 1,
};

/**
 * Runs before paint: picks the theme (a forced choice, else the system setting; see lib/theme.ts)
 * and decides whether the first-visit preloader plays (home page only, once per session, never with
 * reduced motion).
 */
const PRELOADER_GATE = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem('md-theme')}catch(e){}d.setAttribute('data-theme',t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');try{var home=location.pathname==='/';var seen=sessionStorage.getItem('md-pre');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;d.setAttribute('data-preloader',(home&&!seen&&!rm)?'on':'off');}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const dict = en;
  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_GATE }} />
      </head>
      {/* Browser extensions (Grammarly, ColorZilla, LanguageTool…) inject attributes on <body>
          before React hydrates. This only silences attribute diffs on <body> itself, not its children. */}
      <body suppressHydrationWarning>
        <SmoothScroll />
        <Preloader />
        <Header dict={dict} />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer dict={dict} />
        {process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  );
}
