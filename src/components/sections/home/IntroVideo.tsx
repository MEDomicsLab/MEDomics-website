import type { Dict } from '@/content/types';
import { links } from '@/content/links';
import { Section, SplitHeader, Lines } from '@/components/layout/Section';
import { TertiaryLink } from '@/components/ui/Button';
import { WindowFrame } from '@/components/ui/Shot';
import { YouTubeEmbed } from '@/components/ui/YouTubeEmbed';

/** The intro video, embedded from YouTube; the reader chooses whether to play it. */
export function IntroVideo({ dict }: { dict: Dict }) {
  const v = dict.video;
  return (
    <Section id="video" label={v.title.join(' ')}>
      <SplitHeader title={<Lines lines={v.title} />} intro={v.intro} />
      <div className="container-x mt-12">
        {/* as wide as the container, but never taller than the screen */}
        <div style={{ maxWidth: 'calc((100svh - var(--header-h) - 6rem) * 16 / 9)' }}>
          <WindowFrame title={v.frameTitle} rounded={false} className="reveal">
            <div className="aspect-video">
              <YouTubeEmbed src={links.introVideoEmbed} title={v.title.join(' ')} />
            </div>
          </WindowFrame>
        </div>
        <TertiaryLink href={links.introVideo} className="mt-6">
          {v.link}
        </TertiaryLink>
      </div>
    </Section>
  );
}
