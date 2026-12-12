/**
 * Ambrea design tokens for TypeScript (PDF export, canvas drawing, tests).
 * Destination in the repo: src/ui/brand/tokens.ts
 * Keep in sync with tokens.css: tests/unit/design-tokens.test.ts compares both.
 */
export const color = {
  amber: '#E8A33D',
  amberHover: '#D9922C',
  amberSoft: '#FBEFD9',
  amberLight: '#F7D58C',
  amberDeep: '#B8741F',
  resin: '#7A4A1E',
  ink: '#2B2420',
  white: '#FDFDFC',
  mist: '#F4F3F1',
  mistStrong: '#ECEAE6',
  line: '#E7E4E0',
  stone: '#6B6560',
  success: '#3F7A52',
  warning: '#A15C07',
  danger: '#B3261E',
} as const;

export const font = {
  display: "'Fraunces Variable', Georgia, serif",
  ui: "'Inter Variable', Arial, sans-serif",
} as const;

export const brand = {
  name: 'Ambrea',
  /** Never translated: same string in fr.json and en.json. */
  tagline: 'Every moment, forever.',
  /** Optional colophon on the last printed page; user can turn it off per album. */
  colophon: 'Made with Ambrea',
} as const;

export type ColorToken = keyof typeof color;
