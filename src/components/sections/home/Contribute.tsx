import type { Dict } from '@/content/types';
import { links } from '@/content/links';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { Button, TertiaryLink } from '@/components/ui/Button';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import type { IconName } from '@/components/illustrations/pixel/icons';

/** How to contribute, after the documentation's Contributing page: the two routes in, then the six steps to a merge. */
export function Contribute({ dict }: { dict: Dict }) {
  const c = dict.contributing;
  return (
    <Section tone="blue" id="contribute" className="dark-navy" label={c.title.join(' ')}>
      <SplitHeader title={<Lines lines={c.title} />} intro={c.intro} />
      <div className="container-x mt-12">
        <h3 className="font-pixel text-[0.8125rem] uppercase tracking-wider text-muted">{c.pathsLabel}</h3>
        <div className="mt-4 grid gap-px border border-fg bg-fg lg:grid-cols-2">
          {c.paths.map((p) => (
            <div key={p.title} className="reveal flex flex-col gap-4 bg-bg p-6 lg:p-8">
              <div className="flex items-center gap-3">
                <PixelIcon name={p.icon as IconName} size={24} className="flex-none" />
                <h4 className="text-h4">{p.title}</h4>
              </div>
              <p className="text-body">{p.text}</p>
              {/* a terminal line, scrolling sideways on small screens rather than wrapping */}
              <pre className="mt-auto overflow-x-auto border border-guide px-4 py-3 font-code text-[0.8125rem]">
                <span aria-hidden className="mr-2 text-muted">
                  $
                </span>
                {p.code}
              </pre>
            </div>
          ))}
        </div>

        {/* the steps fold away (closed at first); a native toggle, so it works without JavaScript */}
        <details className="group mt-12">
          <summary className="flex w-fit cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
            <h3 className="font-pixel text-[0.8125rem] uppercase tracking-wider text-muted">{c.stepsLabel}</h3>
            <span aria-hidden className="flex size-6 items-center justify-center border border-fg">
              <svg
                className="size-[0.75rem] transition-transform duration-300 group-open:rotate-180"
                width="12"
                height="12"
                viewBox="0 0 10 10"
              >
                <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </span>
          </summary>
          <ol className="mt-4 grid gap-px border border-fg bg-fg sm:grid-cols-2 lg:grid-cols-3">
            {c.steps.map((s, i) => (
              <li key={s.title} className="reveal flex flex-col gap-3 bg-bg p-6">
                <span className="font-pixel text-[1.5rem] leading-none">0{i + 1}</span>
                <h4 className="text-h4">{s.title}</h4>
                <p className="text-[0.9375rem] text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </details>

        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button href={links.collaboration} icon={<PixelIcon name="book" size={24} />}>
            {c.primary}
          </Button>
          <Button href={links.codingStandards} variant="secondary">
            {c.standards}
          </Button>
          <TertiaryLink href={links.issues} className="sm:ml-4">
            {c.issues}
          </TertiaryLink>
        </div>
      </div>
    </Section>
  );
}
