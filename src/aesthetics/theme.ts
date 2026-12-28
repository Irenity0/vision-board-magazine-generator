import type { CSSProperties } from 'react';
import type { ThemeOverrides } from '../types';
import { aestheticById, type Aesthetic } from './presets';

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** Whichever of near-white / near-black reads better on the colour. */
export const readableOn = (hex: string) => (contrast(hex, '#fbf8f2') >= contrast(hex, '#161412') ? '#fbf8f2' : '#161412');

export type Theme = Aesthetic;

export function resolveTheme(aestheticId: string, overrides: ThemeOverrides = {}): Theme {
  const base = aestheticById(aestheticId);
  const colors = { ...base.colors };
  if (overrides.bg) {
    colors.bg = overrides.bg;
    if (contrast(colors.bg, colors.ink) < 4.5) colors.ink = readableOn(colors.bg);
  }
  if (overrides.primary) colors.primary = overrides.primary;
  if (overrides.secondary) colors.secondary = overrides.secondary;
  if (overrides.accent) colors.accent = overrides.accent;
  return { ...base, colors, headingFont: overrides.headingFont ?? base.headingFont, bodyFont: overrides.bodyFont ?? base.bodyFont };
}

export function themeVars(t: Theme): CSSProperties {
  const c = t.colors;
  return {
    '--m-bg': c.bg,
    '--m-ink': c.ink,
    // Headlines fall back to ink when the chosen primary would disappear into the page.
    '--m-title': contrast(c.primary, c.bg) >= 2.6 ? c.primary : c.ink,
    '--m-primary': c.primary,
    '--m-on-primary': readableOn(c.primary),
    '--m-secondary': c.secondary,
    '--m-on-secondary': readableOn(c.secondary),
    '--m-accent': c.accent,
    '--m-head': `'${t.headingFont}', serif`,
    '--m-body': `'${t.bodyFont}', sans-serif`,
    '--m-script': `'${t.scriptFont}', cursive`,
    '--m-filter': t.filter,
    '--m-title-case': t.caps ? 'uppercase' : 'none',
    '--m-title-style': t.italic ? 'italic' : 'normal',
  } as CSSProperties;
}
