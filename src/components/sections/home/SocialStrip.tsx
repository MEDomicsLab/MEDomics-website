import type { Dict } from '@/content/types';
import { links } from '@/content/links';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { PixelBoardStrip } from '@/components/illustrations/PixelBoardStrip';

/** The pixel strip and the GitHub, Discord and YouTube links: the last band of the home page, in the footer's blue. */
export function SocialStrip({ dict }: { dict: Dict }) {
  const s = dict.finalCta.social;
  const social = [
    { label: s.github, href: links.github, icon: 'github' as const },
    { label: s.discord, href: links.discord, icon: 'discord' as const },
    { label: s.youtube, href: links.youtube, icon: 'youtube' as const },
  ];
  return (
    <section id="community" data-tone="blue" aria-label={s.label} className="dark-navy on-blue relative bg-bg text-fg">
      <PixelBoardStrip accents className="h-[7.5rem] w-full text-fg sm:h-[10rem]" />
      {/* the hairline under the row is where the footer starts */}
      <ul className="container-x relative -mt-px grid grid-cols-3 border-y border-guide">
        {social.map((x, i) => (
          <li key={x.label} className={i > 0 ? 'border-l border-guide' : ''}>
            <a href={x.href} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center gap-4 py-8 sm:py-10">
              <span className="flex size-16 items-center justify-center rounded-full border border-fg transition-transform duration-300 group-hover:-translate-y-1 sm:size-20">
                <PixelIcon name={x.icon} size={36} />
              </span>
              <span className="lines text-[0.8125rem]">{x.label}</span>
              <span className="sr-only"> {dict.common.external}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
