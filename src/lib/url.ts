export const isExternal = (h: string) => /^(https?:|mailto:)/.test(h);

/** 'platform#design' → '/platform/#design'; external URLs pass through. */
export function href(path = '') {
  if (isExternal(path)) return path;
  const [p, hash] = path.split('#');
  const clean = p.replace(/^\/+|\/+$/g, '');
  return `/${clean ? clean + '/' : ''}${hash ? '#' + hash : ''}`;
}
