import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { SmartLink } from './SmartLink';
import { PixelFill } from './PixelFill';
import { HoverArrow } from '@/components/ui/HoverArrow';

type Variant = 'primary' | 'secondary';

export function Button({
  href,
  children,
  variant = 'primary',
  className,
  icon,
  download,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  icon?: ReactNode;
  download?: boolean;
}) {
  return (
    <SmartLink
      href={href}
      className={cn('btn', variant === 'secondary' && 'btn-secondary', className)}
      {...(download ? { download: '' } : {})}
    >
      <PixelFill />
      <span className="btn-label">
        {icon}
        {children}
      </span>
    </SmartLink>
  );
}

export function TertiaryLink({
  href,
  children,
  className,
  arrow = 'external',
}: {
  href: string;
  children: ReactNode;
  className?: string;
  arrow?: 'external' | 'page';
}) {
  return (
    <SmartLink href={href} className={cn('link-tertiary', className)}>
      {children}
      <HoverArrow kind={arrow} />
    </SmartLink>
  );
}
