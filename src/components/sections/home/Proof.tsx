import type { Dict } from '@/content/types';
import { links } from '@/content/links';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { Button, TertiaryLink } from '@/components/ui/Button';
import { SmartLink } from '@/components/ui/SmartLink';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { PlateArt, type Face } from '@/components/illustrations/iso/Iso';
import { TiltGroup } from '@/components/motion/TiltGroup';

const inline = 'underline decoration-1 underline-offset-4 hover:decoration-2';

/**
 * The proofs of concept, kept brief: one compact row of three cards (small type, a link to
 * each walkthrough) and a blue call to try them, instead of the large feature layout of V1.
 * The call floats beside the ruled cards and tilts under the cursor, like the contributor cards
 * on the About page.
 */
export function Proof({ dict }: { dict: Dict }) {
  const p = dict.proof;
  return (
    <Section id="proof" label={p.title.join(' ')}>
      <SplitHeader
        title={<Lines lines={p.title} />}
        intro={
          <>
            {p.intro.before}
            <SmartLink href={links.pocs} className={inline}>
              {p.intro.link}
            </SmartLink>
            {p.intro.after}
          </>
        }
      />
      <TiltGroup className="container-x mt-12 grid gap-3 lg:grid-cols-4">
        {/* the three proofs, ruled together; on two columns the last one takes the full row, so no cell is left empty.
            The rules are the cards' own borders, not the box showing through 1px gaps: at this fractional width a
            gap can round away to nothing. One column: a rule above each card but the first; two: the second card
            is ruled on its left, the third (full row) above; three: a rule left of each card but the first. */}
        <div className="grid border border-fg sm:grid-cols-2 lg:col-span-3 lg:grid-cols-3">
          {p.items.map((it) => (
            <article
              key={it.key}
              className="reveal flex flex-col border-fg bg-bg p-6 not-first:border-t sm:nth-2:border-t-0 sm:nth-2:border-l sm:last:col-span-2 lg:last:col-span-1 lg:not-first:border-t-0 lg:not-first:border-l"
            >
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
                    <SmartLink key={i} href={t.href} className={`${inline} text-fg`}>
                      {t.link}
                    </SmartLink>
                  ),
                )}
              </p>
              <TertiaryLink href={it.href} className="mt-auto pt-5 text-[0.8125rem]">
                {it.link}
              </TertiaryLink>
            </article>
          ))}
        </div>
        {/* the call to try them: the holder never moves (it is the hover target) and tilts its face (see TiltGroup) */}
        <div className="reveal">
          <div data-tilt className="h-full rounded-[12px]">
            <div data-tilt-face className="contrib-card on-blue flex h-full flex-col gap-5 rounded-[12px] p-6 text-fg" data-tone="blue">
              <PixelIcon name="flask" size={28} />
              <p className="text-h3">{p.cta.title}</p>
              <p className="text-[0.875rem] leading-[1.55]">{p.cta.text}</p>
              <div className="mt-auto flex flex-col gap-2">
                <Button href={links.pocs} className="btn-navy" icon={<PixelIcon name="book" size={24} />}>
                  {p.cta.button}
                </Button>
                <Button href="download" variant="secondary">
                  {p.cta.secondary}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </TiltGroup>
    </Section>
  );
}
