import localFont from 'next/font/local';

const ppnmtl = localFont({
  src: [
    { path: '../fonts/PPnMTL-Light.woff2', weight: '300', style: 'normal' },
    { path: '../fonts/PPnMTL-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/PPnMTL-Semibold.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-sans-face',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

export const pixel = localFont({
  src: '../fonts/GeistPixel-Square.woff2',
  variable: '--font-pixel-face',
  weight: '500',
  display: 'swap',
  preload: false,
  fallback: ['ui-monospace', 'monospace'],
});

export const code = localFont({
  src: '../fonts/GeistMono-Regular.woff2',
  variable: '--font-code-face',
  weight: '400',
  display: 'swap',
  preload: false,
  fallback: ['ui-monospace', 'monospace'],
});

export const fontVars = [ppnmtl.variable, pixel.variable, code.variable].join(' ');
