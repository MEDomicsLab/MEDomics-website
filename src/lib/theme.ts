export const THEME_KEY = 'md-theme';
type Theme = 'light' | 'dark';

const system = (): Theme => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

function forced(): Theme | null {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'dark' || t === 'light' ? t : null;
  } catch {
    return null;
  }
}

function apply(theme: Theme) {
  const html = document.documentElement;
  if (html.dataset.theme === theme) return;
  html.dataset.theme = theme;
  window.dispatchEvent(new Event('md:theme'));
}

export function toggleTheme() {
  const next: Theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    if (next === system()) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, next);
  } catch {}
  apply(next);
}

export function followSystemTheme() {
  const media = matchMedia('(prefers-color-scheme: dark)');
  const sync = () => apply(forced() ?? system());
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) sync();
  };
  media.addEventListener('change', sync);
  window.addEventListener('storage', onStorage);
  return () => {
    media.removeEventListener('change', sync);
    window.removeEventListener('storage', onStorage);
  };
}
