import type { LayoutId } from '../types';

export interface Aesthetic {
  id: string;
  name: string;
  tagline: string;
  colors: { bg: string; ink: string; primary: string; secondary: string; accent: string };
  headingFont: string;
  bodyFont: string;
  scriptFont: string;
  texture: 'none' | 'grain' | 'paper' | 'linen' | 'grid' | 'stars' | 'gingham' | 'glow';
  frame: 'clean' | 'matte' | 'hairline' | 'polaroid' | 'arch' | 'round';
  filter: string;
  ornament: 'rule' | 'fleuron' | 'bow' | 'tape' | 'bracket' | 'orbit' | 'sprig' | 'dot' | 'none';
  caps: boolean;
  italic: boolean;
  cover: LayoutId;
  divider: LayoutId;
}

type A = Aesthetic;
const a = (id: string, name: string, tagline: string, c: [string, string, string, string, string], fonts: [string, string, string], rest: Omit<A, 'id' | 'name' | 'tagline' | 'colors' | 'headingFont' | 'bodyFont' | 'scriptFont'>): A => ({
  id, name, tagline,
  colors: { bg: c[0], ink: c[1], primary: c[2], secondary: c[3], accent: c[4] },
  headingFont: fonts[0], bodyFont: fonts[1], scriptFont: fonts[2],
  ...rest,
});

export const AESTHETICS: Aesthetic[] = [
  a('editorial-luxury', 'Editorial Luxury', 'Ivory, ink and a single flash of vermilion.', ['#f4f0e8', '#171513', '#171513', '#d9d0c1', '#a8432a'], ['Bodoni Moda', 'Jost', 'Pinyon Script'],
    { texture: 'none', frame: 'clean', filter: 'contrast(1.04) saturate(0.92)', ornament: 'rule', caps: false, italic: false, cover: 'cover', divider: 'divider' }),
  a('dark-academia', 'Dark Academia', 'Candlelit libraries, oxblood and old gold.', ['#1d1814', '#e9ddc7', '#e9ddc7', '#3a2d23', '#b08d57'], ['EB Garamond', 'EB Garamond', 'Pinyon Script'],
    { texture: 'grain', frame: 'hairline', filter: 'sepia(0.25) contrast(1.05) brightness(0.92)', ornament: 'fleuron', caps: false, italic: true, cover: 'cover-framed', divider: 'divider' }),
  a('light-academia', 'Light Academia', 'Parchment, marble and afternoon sun.', ['#f3ecdd', '#3f3528', '#5c4a33', '#e2d5bb', '#9a7b4f'], ['Cormorant Garamond', 'EB Garamond', 'Pinyon Script'],
    { texture: 'paper', frame: 'matte', filter: 'sepia(0.15) brightness(1.04) saturate(0.9)', ornament: 'fleuron', caps: false, italic: true, cover: 'cover-framed', divider: 'divider-split' }),
  a('minimalist', 'Minimalist', 'White space as the main ingredient.', ['#fbfbf9', '#141414', '#141414', '#e8e8e4', '#141414'], ['Inter', 'Inter', 'Cormorant Garamond'],
    { texture: 'none', frame: 'clean', filter: 'saturate(0.85)', ornament: 'none', caps: false, italic: false, cover: 'cover-minimal', divider: 'divider-split' }),
  a('old-money', 'Old Money', 'Racing green, cream linen, quiet inheritance.', ['#efe9da', '#20271f', '#1f3a2d', '#d8ccb0', '#8a6d3b'], ['Playfair Display', 'Lato', 'Pinyon Script'],
    { texture: 'linen', frame: 'matte', filter: 'saturate(0.82) contrast(1.02) sepia(0.08)', ornament: 'rule', caps: true, italic: false, cover: 'cover-framed', divider: 'divider' }),
  a('coquette', 'Coquette', 'Ribbons, blush silk and love letters.', ['#fbefee', '#4a2a30', '#8e3b4f', '#f2d3d6', '#c7727f'], ['Italiana', 'Karla', 'Pinyon Script'],
    { texture: 'gingham', frame: 'arch', filter: 'brightness(1.05) saturate(0.92)', ornament: 'bow', caps: false, italic: false, cover: 'cover-framed', divider: 'divider-split' }),
  a('vintage-scrapbook', 'Vintage Scrapbook', 'Kraft paper, tape and typewritten notes.', ['#e8dcc3', '#33281c', '#6b3f22', '#d3bd93', '#b4532a'], ['DM Serif Display', 'Special Elite', 'Caveat'],
    { texture: 'paper', frame: 'polaroid', filter: 'sepia(0.3) contrast(0.96)', ornament: 'tape', caps: false, italic: false, cover: 'cover-framed', divider: 'divider-split' }),
  a('soft-minimalism', 'Soft Minimalism', 'Oat, clay and a long exhale.', ['#efeae3', '#453f38', '#6d5f51', '#ddd3c6', '#b08a73'], ['Fraunces', 'Karla', 'Caveat'],
    { texture: 'grain', frame: 'round', filter: 'saturate(0.8) brightness(1.03)', ornament: 'dot', caps: false, italic: false, cover: 'cover-minimal', divider: 'divider' }),
  a('cyberpunk', 'Cyberpunk', 'Midnight neon and wet asphalt.', ['#0c0a14', '#e8e6f5', '#3ff2e0', '#1d1834', '#ff3d8b'], ['Chakra Petch', 'Space Grotesk', 'Chakra Petch'],
    { texture: 'grid', frame: 'hairline', filter: 'contrast(1.15) saturate(1.25)', ornament: 'bracket', caps: true, italic: false, cover: 'cover', divider: 'divider-split' }),
  a('futuristic', 'Futuristic', 'Chrome, cobalt and weightless grids.', ['#e9edf2', '#101828', '#1b2fbf', '#cfd8e6', '#6d6af0'], ['Syne', 'Space Grotesk', 'Syne'],
    { texture: 'glow', frame: 'round', filter: 'saturate(0.9) hue-rotate(-6deg) contrast(1.06)', ornament: 'orbit', caps: true, italic: false, cover: 'cover-minimal', divider: 'divider' }),
  a('cottagecore', 'Cottagecore', 'Meadow sage, wildflowers, bread in the oven.', ['#f2eedd', '#38402c', '#4f6338', '#d9dcbc', '#b5653f'], ['Fraunces', 'Lato', 'Caveat'],
    { texture: 'linen', frame: 'arch', filter: 'sepia(0.12) saturate(1.02) brightness(1.03)', ornament: 'sprig', caps: false, italic: true, cover: 'cover', divider: 'divider-split' }),
  a('custom', 'Custom', 'A blank atelier. Choose every color and face yourself.', ['#f7f5f0', '#1c1c1c', '#2d3a5a', '#e3dfd5', '#c2623f'], ['Cormorant Garamond', 'Inter', 'Caveat'],
    { texture: 'none', frame: 'clean', filter: 'none', ornament: 'rule', caps: false, italic: false, cover: 'cover', divider: 'divider' }),
];

export const aestheticById = (id: string) => AESTHETICS.find((x) => x.id === id) ?? AESTHETICS[0];
