import type { Dict } from '@/content/types';
import { links } from '@/content/links';
import { fill } from '@/lib/fill';
import { cn } from '@/lib/cn';
import { progress, progressDate } from '@/lib/progress';
import { appReleases, latest } from '@/lib/releases';
import { TiltGroup } from '@/components/motion/TiltGroup';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { SmartLink } from '@/components/ui/SmartLink';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import type { IconName } from '@/components/illustrations/pixel/icons';
import { HoverArrow } from '@/components/ui/HoverArrow';

type Stat = {
  /** the contributor cards' mesh in one of the molecule's accents, or GitHub's merged purple (globals.css, data-cc) */
  tone: 'green' | 'orange' | 'red' | 'purple' | 'blue' | 'yellow';
  icon: IconName;
  label: string;
  value: number;
  sub: string;
  href: string;
  /** the share done (0–1), drawn as a segmented bar */
  share?: number;
};

const SEGMENTS = 10;
const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** A share as ten pixel segments, and its percentage. */
function Bar({ share }: { share: number }) {
  const on = Math.round(share * SEGMENTS);
  return (
    <span className="mt-auto flex items-center gap-3 pt-5">
      <span aria-hidden className="flex flex-1 gap-[3px]">
        {Array.from({ length: SEGMENTS }, (_, k) => (
          <span key={k} className={cn('h-2 flex-1 border border-current', k < on && 'bg-current')} />
        ))}
      </span>
      <span className="font-pixel text-[0.6875rem] leading-none">{Math.round(share * 100)}%</span>
    </span>
  );
}

/**
 * Project progress (Ongoing, under the title): five counts from GitHub, read at build time
 * (scripts/fetch-progress.mjs, src/lib/progress.ts; releases from releases.json). Each is a floating
 * card in the contributor cards' style, one accent each (green for what is done, orange for open issues,
 * GitHub's merged purple for pull requests), tilting under the cursor; its number rolls in like an
 * odometer. Each card opens the matching list on GitHub. Left out when the counts were never fetched.
 * Desktop: one row of five; phones and tablets: two columns, the last card across both.
 */
export function ProgressStats({ stats, className }: { stats: Dict['ongoing']['stats']; className?: string }) {
  if (!progress) return null;
  const { issues, pulls, milestones } = progress;
  const opened = issues.open + issues.closed;
  const goals = milestones.reached + milestones.active;
  const items: Stat[] = [
    {
      tone: 'green',
      icon: 'check',
      label: stats.closed.label,
      value: issues.closed,
      sub: fill(stats.closed.sub, { total: opened.toLocaleString('en-US') }),
      href: links.issuesClosed,
      share: opened ? issues.closed / opened : undefined,
    },
    {
      tone: 'orange',
      icon: 'issue',
      label: stats.open.label,
      value: issues.open,
      sub: fill(stats.open.sub, { enhancements: String(issues.enhancements), bugs: String(issues.bugs) }),
      href: links.issues,
    },
    {
      tone: 'purple',
      icon: 'pr',
      label: stats.merged.label,
      value: pulls.merged,
      sub: fill(stats.merged.sub, { open: String(pulls.open) }),
      href: links.pullsMerged,
    },
    {
      tone: 'blue',
      icon: 'flag',
      label: stats.milestones.label,
      value: milestones.reached,
      sub: fill(stats.milestones.sub, { active: String(milestones.active) }),
      href: links.milestones,
      share: goals ? milestones.reached / goals : undefined,
    },
    {
      tone: 'yellow',
      icon: 'download',
      label: stats.releases.label,
      value: appReleases.length,
      sub: fill(stats.releases.sub, { tag: latest?.tag ?? '' }),
      href: links.releases,
    },
  ];

  return (
    <div className={cn('container-x', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-pixel text-[0.8125rem] uppercase tracking-wider">{stats.label}</h2>
        {progressDate && <p className="font-code text-[0.75rem] text-muted">{fill(stats.source, { date: DATE.format(progressDate) })}</p>}
      </div>
      <TiltGroup className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {items.map((s, i) => (
          <div key={s.label} className="reveal max-lg:last:col-span-2">
            <SmartLink href={s.href} data-tilt className="group block h-full rounded-[12px]">
              <span data-tilt-face data-cc={s.tone} className="contrib-card on-blue flex h-full flex-col rounded-[12px] p-4 text-fg sm:p-5">
                {/* phones: no arrow, so the labels keep to one line from 360px (they wrap, never cut, below) */}
                <span className="flex items-start gap-2 font-pixel text-[0.75rem] uppercase tracking-wider">
                  <PixelIcon name={s.icon} size={12} className="mt-[0.1em] flex-none" />
                  <span className="lines min-w-0">{s.label}</span>
                  <HoverArrow className="ml-auto max-sm:hidden" />
                </span>
                <RollingNumber value={s.value} delay={i * 90} className="mt-5 block font-pixel text-[2.5rem] leading-none sm:text-[3rem]" />
                <span className="mt-2 font-code text-[0.75rem] text-muted">{s.sub}</span>
                {s.share !== undefined && <Bar share={s.share} />}
              </span>
            </SmartLink>
          </div>
        ))}
      </TiltGroup>
    </div>
  );
}
