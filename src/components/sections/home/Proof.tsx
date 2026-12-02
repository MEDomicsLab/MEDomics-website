import type { Dict } from '@/content/types';
import { links } from '@/content/links';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { Button, TertiaryLink } from '@/components/ui/Button';
import { SmartLink } from '@/components/ui/SmartLink';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { PlateArt, type Face } from '@/components/illustrations/iso/Iso';

const inline = 'underline decoration-1 underline-offset-4 hover:decoration-2';

/**
 * The proofs of concept, kept brief: one compact row of three cards (small type, a link to
 * each walkthrough) and a blue call to try them, instead of the large feature layout of V1.
 */
export function Proof({ dict, locale }: { dict: Dict; locale: string }) {
  const p = dict.proof;
  return (
    <Section id="proof" label={p.title.join(' ')}>
      <SplitHeader
        title={<Lines lines={p.title} />}
        intro={
          <>
            {p.intro.before}
            <SmartLink href={links.pocs} locale={locale} className={inline}>
              {p.intro.link}
            </SmartLink>
            {p.intro.after}
          </>
        }
      />
      <div className="container-x mt-12">
        <div className="grid gap-px border border-fg bg-fg sm:grid-cols-2 lg:grid-cols-4">
          {p.items.map((it) => (
            <article key={it.key} className="reveal flex flex-col bg-bg p-6">
              <div className="flex h-[7.5rem] items-center justify-center" aria-hidden>
                <PlateArt face={it.art as Face} className="h-full w-auto" />
              </div>
              <p className="mt-6 font-pixel text-[0.75rem] uppercase tracking-wider text-muted">{it.label}</p>
              <h3 className="mt-2 text-h4">{it.name}</h3>
              <p className="mt-3 text-[0.8125rem] leading-[1.55] text-muted">
                {it.text.map((t, i) =>
                  typeof t === 'string' ? (
                    t
                  ) : (
                    <SmartLink key={i} href={t.href} locale={locale} className={`${inline} text-fg`}>
                      {t.link}
                    </SmartLink>
                  ),
                )}
              </p>
              <TertiaryLink href={it.href} locale={locale} className="mt-auto pt-5 text-[0.8125rem]">
                {it.link}
              </TertiaryLink>
            </article>
          ))}
          <div className="on-blue flex flex-col gap-5 bg-bg p-6 text-fg sm:col-span-2 lg:col-span-1" data-tone="blue">
            <PixelIcon name="flask" size={28} />
            <p className="text-h3">{p.cta.title}</p>
            <p className="text-[0.875rem] leading-[1.55]">{p.cta.text}</p>
            <div className="mt-auto flex flex-col gap-2">
              <Button href={links.pocs} locale={locale} className="btn-navy" icon={<PixelIcon name="book" size={24} />}>
                {p.cta.button}
              </Button>
              <Button href="download" locale={locale} variant="secondary">
                {p.cta.secondary}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
