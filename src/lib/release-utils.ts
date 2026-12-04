/** Pure release helpers (no JSON import), safe to use in client components. */
export type Asset = { name: string; url: string; size: number; os: 'windows' | 'linux' | 'mac' | 'other' };
export type Release = {
  tag: string;
  name: string;
  date: string;
  prerelease: boolean;
  url: string;
  channel: 'app' | 'client' | 'server';
  assets: Asset[];
};

export const version = (r?: Release) => (r ? r.tag.replace(/^v/, '') : '');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Deterministic (no Intl), so server and browser render the same string. */
export function formatDate(iso: string) {
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** A file's extension with its dot (".exe", ".deb"), or "" when it has none. */
export function extOf(name: string) {
  return name.match(/\.[a-z0-9]+$/i)?.[0].toLowerCase() ?? '';
}

export function mb(bytes: number) {
  return `${Math.round(bytes / 1048576)} MB`;
}

/** Preferred installer per OS for a release. */
export function installers(r: Release) {
  const pick = (os: Asset['os'], prefer: RegExp[]) => {
    const list = r.assets.filter((a) => a.os === os && !/PythonEnv|old|autoupdate/i.test(a.name));
    for (const re of prefer) {
      const hit = list.find((a) => re.test(a.name));
      if (hit) return hit;
    }
    return list[0];
  };
  return {
    windows: pick('windows', [/\.exe$/]),
    linux: pick('linux', [/ubuntu\.deb$/, /\.deb$/]),
    macPkg: pick('mac', [/\.pkg$/]),
    macDmg: pick('mac', [/\.dmg$/]),
  };
}
