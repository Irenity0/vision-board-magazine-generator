import type { Responses, FieldValue } from '../types';
import { SECTIONS, type Section } from './schema';

export function hasValue(v: FieldValue | undefined): boolean {
  if (v === undefined) return false;
  if (typeof v === 'number') return v > 0;
  if (typeof v === 'string') return v.trim().length > 0;
  return v.some((x) => (typeof x === 'string' ? x.trim().length > 0 : Object.values(x).some((y) => hasValue(y as FieldValue))));
}

export const sectionStarted = (s: Section, r: Responses) => s.fields.some((f) => hasValue(r[s.id]?.[f.key]));

export const progress = (r: Responses) => {
  const done = SECTIONS.filter((s) => sectionStarted(s, r)).length;
  return { done, total: SECTIONS.length, pct: Math.round((done / SECTIONS.length) * 100) };
};
