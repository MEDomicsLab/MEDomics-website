import { cn } from '@/lib/cn';

/** YouTube's own embed iframe, filling its parent (give the parent its 16:9 box). */
export function YouTubeEmbed({
  src,
  title,
  eager = false,
  className,
}: {
  src: string;
  title: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <iframe
      width="560"
      height="315"
      src={src}
      title={title}
      frameBorder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      // off-screen, nothing is fetched from YouTube until the reader comes near
      loading={eager ? 'eager' : 'lazy'}
      className={cn('block h-full w-full', className)}
    />
  );
}
