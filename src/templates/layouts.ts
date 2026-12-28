import type { LayoutId } from '../types';

export const LAYOUTS: { id: LayoutId; name: string; slots: number }[] = [
  { id: 'cover', name: 'Cover · Full bleed', slots: 1 },
  { id: 'cover-framed', name: 'Cover · Framed', slots: 1 },
  { id: 'cover-minimal', name: 'Cover · Minimal', slots: 1 },
  { id: 'title', name: 'Title page', slots: 0 },
  { id: 'contents', name: 'Contents', slots: 0 },
  { id: 'divider', name: 'Section divider', slots: 1 },
  { id: 'divider-split', name: 'Divider · Split', slots: 1 },
  { id: 'full-bleed', name: 'Full-bleed photograph', slots: 1 },
  { id: 'feature', name: 'Editorial feature', slots: 1 },
  { id: 'letter', name: 'Letter', slots: 1 },
  { id: 'collage', name: 'Image collage', slots: 4 },
  { id: 'moodboard', name: 'Grid moodboard', slots: 6 },
  { id: 'typography', name: 'Typography', slots: 0 },
  { id: 'statement', name: 'Statement · Inverted', slots: 0 },
  { id: 'columns', name: 'Editorial columns', slots: 1 },
  { id: 'goals', name: 'Goal planning', slots: 0 },
  { id: 'journal', name: 'Journal', slots: 0 },
  { id: 'checklist', name: 'Checklist', slots: 1 },
  { id: 'timeline', name: 'Timeline', slots: 1 },
  { id: 'reflection', name: 'Reflection', slots: 0 },
  { id: 'gallery', name: 'Portfolio gallery', slots: 6 },
  { id: 'bingo', name: 'Bingo grid', slots: 0 },
  { id: 'months', name: 'Twelve-month tracker', slots: 12 },
  { id: 'balance', name: 'Balance chart', slots: 0 },
];
export const slotCount = (l: LayoutId) => LAYOUTS.find((x) => x.id === l)?.slots ?? 0;
