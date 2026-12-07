import type { Dict } from '@/content/types';
import { isExternal } from '@/lib/url';
import { SmartLink } from '@/components/ui/SmartLink';
import { HoverArrow } from '@/components/ui/HoverArrow';
import { Logo } from '@/components/brand/Logo';
import { PixelStrip } from '@/components/illustrations/PixelStrip';

export function Footer({ dict }: { dict: Dict }) {
  const f = dict.footer;
  return (
    <footer data-tone="blue" className="site-footer dark-ink on-blue relative overflow-hidden bg-bg text-fg">
      <PixelStrip accents className="absolute inset-y-0 left-0 hidden w-[72px] sm:block lg:w-[96px]" seed={11} />
      <div className="container-x relative pt-10 pb-4 sm:pl-[calc(var(--gutter)+56px)] lg:pl-[calc(var(--gutter)+3.5rem)]">
        <div className="ft-grid grid grid-cols-2 gap-x-5 gap-y-10 pb-10 lg:grid-cols-[minmax(4.5rem,0.4fr)_1.35fr_repeat(4,1fr)] lg:gap-5">
          <div className="col-span-2 lg:col-span-1">
            <Logo sizes="96px" className="w-[4.5rem] lg:w-full lg:max-w-[6.5rem]" />
          </div>

          <div className="ft-col col-span-2 sm:col-span-1" style={{ '--ft-rise': '50px' } as React.CSSProperties}>
            <h2 className="ft-heading">{f.contactTitle}</h2>
            <div className="ft-list">
              <p>
                <SmartLink href={f.email.href} className="group whitespace-nowrap">
                  <span className="lines">{f.email.label}</span> <HoverArrow />
                </SmartLink>
              </p>
              <p className="mt-3">
                {f.lab.before}
                <SmartLink href={f.lab.href} className="group whitespace-nowrap">
                  <span className="lines">{f.lab.label}</span> <HoverArrow />
                </SmartLink>
              </p>
              <p className="text-muted">{f.location}</p>
            </div>
          </div>

          {f.columns.map((col, i) => (
            <nav
              key={col.title}
              aria-label={col.title}
              className="ft-col"
              style={{ '--ft-rise': `${[100, 170, 240, 300][i] ?? 300}px` } as React.CSSProperties}
            >
              <h2 className="ft-heading">{col.title}</h2>
              <ul className="ft-list">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <SmartLink href={l.href} className="group inline-flex items-baseline gap-1.5">
                      <span className="lines">{l.label}</span>
                      {isExternal(l.href) && <HoverArrow className="text-[0.8125rem] text-muted" />}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="ft-word" aria-hidden>
          <span>MEDomics</span>
        </div>

        <div className="flex flex-col gap-1 border-t border-fg pt-2.5 text-[0.8125rem] sm:flex-row sm:justify-between sm:gap-6">
          <p>
            {f.legal.copyright.before}
            <SmartLink href={f.legal.copyright.href} className="underline underline-offset-2">
              {f.legal.copyright.label}
            </SmartLink>
          </p>
          <p>{f.legal.license}</p>
        </div>
      </div>
    </footer>
  );
}
