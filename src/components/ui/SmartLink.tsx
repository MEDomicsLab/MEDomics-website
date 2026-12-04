import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { href as toHref, isExternal } from '@/lib/url';

type Props = Omit<ComponentProps<'a'>, 'href'> & { href: string; children: ReactNode };

/** Internal paths become site URLs; external URLs open in a new tab with a screen-reader hint. */
export function SmartLink({ href, children, ...rest }: Props) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={toHref(href)} {...rest}>
      {children}
    </Link>
  );
}
