'use client';
import { useState, useSyncExternalStore } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import type { Dict } from '@/content/types';
import { installers, mb, formatDate, extOf, type Release } from '@/lib/release-utils';
import { fill } from '@/lib/fill';
import { Button } from '@/components/ui/Button';
import { PixelIcon } from '@/components/illustrations/pixel/PixelIcon';
import { TiltGroup } from '@/components/motion/TiltGroup';

type OS = 'windows' | 'linux' | 'mac';
const OSES: OS[] = ['windows', 'linux', 'mac'];

/** The visitor's desktop OS, or null (phones and tablets, unknown systems): no installer is singled out then. */
function detectOS(): OS | null {
  const n = navigator as Navigator & { userAgentData?: { platform?: string } };
  const ua = n.userAgent.toLowerCase();
  const p = (n.userAgentData?.platform ?? '').toLowerCase();
  // iPadOS reports itself as a Mac: a touch screen gives it away
  if (/android|iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && n.maxTouchPoints > 1)) return null;
  if (p.startsWith('win') || ua.includes('windows')) return 'windows';
  if (p.startsWith('mac') || ua.includes('macintosh')) return 'mac';
  if (p.includes('linux') || ua.includes('linux') || ua.includes('x11')) return 'linux';
  return null;
}
const noSubscribe = () => () => {};
/** Client-only value: the static HTML renders the default order, the browser then puts the visitor's OS first. */
const useDetectedOS = () => useSyncExternalStore(noSubscribe, detectOS, () => null);

/** Version picker + per-OS download cells (data from releases.json, generated at build time). */
export function DownloadCells({ dict, releases }: { dict: Dict; releases: Release[] }) {
  const t = dict.download;
  const [tag, setTag] = useState(releases[0]?.tag ?? '');
  const detected = useDetectedOS();
  const rel = releases.find((r) => r.tag === tag) ?? releases[0];
  if (!rel) return null;
  const ins = installers(rel);

  /** One installer's contents: name, note, then its download buttons (or the missing-file note). */
  const body = (os: OS) => {
    const meta = t.os[os];
    const files = os === 'windows' ? [ins.windows] : os === 'linux' ? [ins.linux] : [ins.macPkg, ins.macDmg];
    const labels = os === 'mac' ? [t.os.mac.button, t.os.mac.button2] : [meta.button];
    const mine = os === detected;
    const muted = detected !== null && !mine;
    return (
      <>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-h3">{meta.name}</h2>
          {mine && <span className="border border-fg px-2 py-1 font-pixel text-[0.75rem] uppercase">{t.detected}</span>}
        </div>
        <p className="mt-2 text-[0.8125rem] text-muted">{meta.note}</p>
        <div className="mt-auto flex flex-col gap-2 pt-8">
          {files.map((f, i) =>
            f ? (
              <div key={f.name} className="flex flex-col gap-1">
                <Button
                  href={f.url}
                  variant={i === 0 && !muted ? 'primary' : 'secondary'}
                  icon={<PixelIcon name="download" size={12} />}
                  className="w-full"
                  download
                >
                  {fill(labels[i], { ext: extOf(f.name) })}
                </Button>
                <span className="font-pixel text-[0.75rem] text-muted">
                  {f.name} · {mb(f.size)}
                </span>
              </div>
            ) : (
              <p key={i} className="border border-dashed border-guide p-3 text-[0.8125rem] text-muted">
                {t.unavailable}
              </p>
            ),
          )}
        </div>
      </>
    );
  };

  // a ruled cell; once an OS is detected, the others step back (raised surface, outline buttons)
  const cell = (os: OS) => (
    <div key={os} className={`flex flex-col p-6 ${detected ? 'bg-raised' : 'bg-bg'}`}>
      {body(os)}
    </div>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <label htmlFor="version" className="font-pixel text-[0.8125rem] uppercase tracking-wider">
          {t.versionLabel}
        </label>
        <div className="relative">
          <select
            id="version"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            className="h-10 appearance-none border border-fg bg-bg pl-3 pr-9 font-pixel text-[0.875rem] text-fg"
          >
            {releases.map((r, i) => (
              <option key={r.tag} value={r.tag}>
                {r.tag}
                {i === 0 ? ` (${t.latestTag})` : ''} · {formatDate(r.date)}
              </option>
            ))}
          </select>
          <svg
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
            width="10"
            height="10"
            viewBox="0 0 10 10"
            aria-hidden
          >
            <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </div>
      </div>
      {detected ? (
        // the visitor's OS floats out of the table as a blue card that tilts under the cursor, like the
        // contributor cards on the About page: the holder never moves (it is the hover target) and tilts
        // its face (see TiltGroup); the other systems stay ruled cells, side by side in their own box
        <TiltGroup className="mt-6">
          <div className="grid gap-3 md:grid-cols-3" aria-live="polite">
            <div data-tilt className="h-full rounded-[12px]">
              <div data-tilt-face className="contrib-card on-blue flex h-full flex-col rounded-[12px] p-6 text-fg">
                {body(detected)}
              </div>
            </div>
            <div className="grid gap-px border border-fg bg-fg md:col-span-2 md:grid-cols-2">
              {OSES.filter((o) => o !== detected).map(cell)}
            </div>
          </div>
        </TiltGroup>
      ) : (
        <div className="mt-6 grid gap-px border border-fg bg-fg md:grid-cols-3" aria-live="polite">
          {OSES.map(cell)}
        </div>
      )}
    </div>
  );
}

/** Install and uninstall steps per OS; the install steps name the installers of `release` (the latest). */
export function InstallTabs({ dict, release }: { dict: Dict; release?: Release }) {
  const t = dict.download;
  const oses = OSES;
  const ins = release ? installers(release) : null;
  // the steps' {file}, {pkg} and {dmg}: the latest installers' file names (the bare formats if a release lacks one)
  const files: Record<OS, Record<string, string>> = {
    windows: { file: ins?.windows?.name ?? '.exe' },
    linux: { file: ins?.linux?.name ?? '.deb' },
    mac: { pkg: ins?.macPkg?.name ?? '.pkg', dmg: ins?.macDmg?.name ?? '.dmg' },
  };
  return (
    <Tabs.Root defaultValue="windows">
      <Tabs.List className="flex border-b border-fg" aria-label={t.stepsTitle}>
        {oses.map((os) => (
          <Tabs.Trigger
            key={os}
            value={os}
            className="-mb-px border border-transparent px-5 py-3 text-[0.8125rem] data-[state=active]:border-fg data-[state=active]:border-b-[var(--background)] data-[state=active]:bg-bg"
          >
            {t.os[os].name}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {oses.map((os) => (
        <Tabs.Content key={os} value={os} className="grid gap-px border border-t-0 border-fg bg-fg md:grid-cols-2">
          {(['install', 'uninstall'] as const).map((k) => (
            <div key={k} className="bg-bg p-6">
              <h3 className="text-h4">{k === 'install' ? t.installLabel : t.uninstallLabel}</h3>
              <ol className="mt-4 flex flex-col gap-3">
                {t.steps[os][k].map((step, i) => {
                  const s = fill(step, files[os]);
                  return (
                    <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-2 text-[0.9375rem] leading-6">
                      <span className="font-pixel text-[0.8125rem] leading-6 text-muted">0{i + 1}</span>
                      <span>{s.includes(': sudo') || s.includes('with: sudo') ? renderCode(s) : s}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

function renderCode(s: string) {
  const [before, cmd] = s.split(/: (?=sudo)/);
  return (
    <>
      {before}: <code className="mt-1 block overflow-x-auto border border-guide px-2 py-1 font-code text-[0.8125rem]">{cmd}</code>
    </>
  );
}
