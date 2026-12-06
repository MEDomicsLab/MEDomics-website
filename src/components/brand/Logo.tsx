import { cn } from '@/lib/cn';

const AVIF =
  '/images/brand/medomics-mark-96.avif 96w, /images/brand/medomics-mark-192.avif 192w, /images/brand/medomics-mark-384.avif 384w, /images/brand/medomics-mark-768.avif 768w';
const WEBP =
  '/images/brand/medomics-mark-96.webp 96w, /images/brand/medomics-mark-192.webp 192w, /images/brand/medomics-mark-384.webp 384w, /images/brand/medomics-mark-768.webp 768w';

const MED =
  'M44.9414 88.2407H35.2185V54.8804C35.2185 53.123 35.4202 50.6743 35.8235 47.5342L27.0945 82.0613H21.9521L13.1799 47.5342C13.5833 50.7319 13.7849 53.1807 13.7849 54.8804V88.2407H4.06201V20.6125H13.6121L24.2424 57.9917C24.3577 58.395 24.4441 59.4177 24.5017 61.0598C24.5017 60.3396 24.5881 59.3169 24.761 57.9917L35.3914 20.6125H44.9414V88.2407ZM81.0674 88.2407H53.0222V20.6125H80.8081V29.5576H63.134V49.3059H78.345V58.0781H63.134V79.2957H81.0674V88.2407ZM121.688 75.4929C121.688 79.4685 120.506 82.587 118.144 84.8485C115.782 87.11 112.598 88.2407 108.594 88.2407H87.9814V20.6125H108.594C112.598 20.6125 115.782 21.7577 118.144 24.048C120.506 26.3383 121.688 29.4712 121.688 33.4468V75.4929ZM111.532 73.8076V34.9592C111.532 31.1853 109.559 29.2983 105.612 29.2983H98.0933V79.5549H105.353C109.473 79.5549 111.532 77.6392 111.532 73.8076Z';
const OMICS =
  'M29.2188 74.8828C29.2188 78.138 27.5651 79.7656 24.2578 79.7656H8.24219C4.88281 79.7656 3.20312 78.138 3.20312 74.8828V45.1953C3.20312 41.9401 4.88281 40.3125 8.24219 40.3125H24.2578C27.5651 40.3125 29.2188 41.9401 29.2188 45.1953V74.8828ZM20.4688 72.3438V47.7734H11.9922V72.3438H20.4688ZM79.1797 79.7656H70.3125V47.7734L61.9141 47.9297V79.7656H53.0078V47.7734L44.6094 47.9297V79.7656H35.6641V40.3125H44.6094V41.7578C46.6927 41.4193 48.763 41.0807 50.8203 40.7422C53.3464 40.3516 55.4427 40.1562 57.1094 40.1562C59.1667 40.1562 60.4948 40.7422 61.0938 41.9141C63.2812 41.5755 65.4688 41.224 67.6562 40.8594C70.5469 40.3906 72.7604 40.1562 74.2969 40.1562C77.5521 40.1562 79.1797 41.7578 79.1797 44.9609V79.7656ZM94.6875 34.6484H85.7422V25.4297H94.6875V34.6484ZM94.6094 79.7656H85.8203V40.3125H94.6094V79.7656ZM126.758 74.8828C126.758 78.138 125.104 79.7656 121.797 79.7656H106.289C102.93 79.7656 101.25 78.138 101.25 74.8828V45.1953C101.25 41.9401 102.93 40.3125 106.289 40.3125H121.797C125.104 40.3125 126.758 41.9401 126.758 45.1953V54.5703H118.047V47.7734H110.039V72.3438H118.047V64.8047H126.758V74.8828ZM157.969 74.8828C157.969 78.138 156.315 79.7656 153.008 79.7656H137.969C134.661 79.7656 133.008 78.138 133.008 74.8828V66.4062H141.562V73.0469H149.414V66.7969L135.703 58.7109C133.906 57.6432 133.008 56.2109 133.008 54.4141V45.1953C133.008 41.9401 134.688 40.3125 138.047 40.3125H152.93C156.237 40.3125 157.891 41.9401 157.891 45.1953V53.125H149.414V47.0312H141.562V52.7344L155.234 60.7422C157.057 61.7839 157.969 63.2422 157.969 65.1172V74.8828Z';

function Molecule({ sizes, priority }: { sizes: string; priority?: boolean }) {
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={AVIF} sizes={sizes} />
      <img
        src="/images/brand/medomics-mark-192.webp"
        srcSet={WEBP}
        sizes={sizes}
        alt=""
        width={500}
        height={500}
        decoding="async"
        loading={priority ? 'eager' : 'lazy'}
        className="block h-auto w-full select-none"
        draggable={false}
      />
    </picture>
  );
}

export function Logo({
  variant = 'mark',
  sizes = '48px',
  priority = false,
  label,
  className,
}: {
  variant?: 'mark' | 'full';
  sizes?: string;
  priority?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn('relative inline-block flex-none', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <Molecule sizes={sizes} priority={priority} />
      {variant === 'full' && (
        <svg viewBox="0 0 500 500" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <path transform="translate(42.87 247.28)" d={MED} fill="currentColor" />
          <path transform="translate(309.19 249.28)" d={OMICS} fill="currentColor" />
        </svg>
      )}
    </span>
  );
}
