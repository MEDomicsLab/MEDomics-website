import type { Dict } from '@/content/types';
import { links } from '@/content/links';
import { fill } from '@/lib/fill';
import { Section } from '@/components/layout/Section';
import { RollingText } from '@/components/motion/RollingText';
import { Button } from '@/components/ui/Button';
import { WindowFrame } from '@/components/ui/Shot';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { PipelineScene } from './PipelineScene';

export function FinalCta({ dict, version }: { dict: Dict; version: string }) {
  const f = dict.finalCta;
  return (
    <Section tone="blue" id="get-started" className="dark-navy" label={f.title.join(' ')}>
      {/* the scene takes the wider column so its app-sized text stays legible */}
      <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 [&>*]:min-w-0">
        <div>
          <RollingText lines={f.title} as="h2" trigger="view" className="text-display" />
          <div className="mt-8 flex flex-col gap-2 sm:flex-row">
            <Button href="download" icon={<PixelIcon name="download" size={12} />}>
              {fill(f.primary, { version })}
            </Button>
            <Button href={links.docs} variant="secondary">
              {f.secondary}
            </Button>
          </div>
        </div>
        <WindowFrame title={f.sceneTitle} rounded={false} className="reveal self-start">
          <PipelineScene label={f.sceneLabel} />
        </WindowFrame>
      </div>
    </Section>
  );
}
