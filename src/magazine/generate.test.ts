import { describe, expect, it } from 'vitest';
import { generate, paginate, regenerate } from './generate';
import type { Project } from '../types';
import { SECTIONS } from '../questionnaire/schema';

const base = (over: Partial<Project> = {}): Project => ({
  version: 1, basics: { name: 'Ada', year: 2027, location: '', intention: '' },
  aestheticId: 'minimalist', overrides: {}, responses: {}, images: [], includeBlank: true, lastSection: null, magazine: null, ...over,
});
const img = (id: string, section: string | null = null) => ({ id, name: id, width: 10, height: 10, category: 'Moodboard', section, createdAt: 0 });
const used = (p: ReturnType<typeof generate>) => new Set(p.flatMap((x) => x.slots.map((s) => s.imageId)).filter(Boolean));

describe('generate', () => {
  it('includes every chapter in order when blanks are kept', () => {
    const pages = generate(base());
    const order = [...new Set(pages.map((p) => p.sectionId))];
    const expected = SECTIONS.filter((s) => s.id !== 'cover').map((s) => s.id);
    expect(order.filter((id) => expected.includes(id))).toEqual(expected);
    expect(pages[0].sectionId).toBe('cover');
    expect(new Set(pages.map((p) => p.key)).size).toBe(pages.length);
  });

  it('omits unanswered chapters when asked', () => {
    const pages = generate(base({ includeBlank: false, responses: { word: { word: 'Grace' } } }));
    expect(pages.map((p) => p.sectionId)).toEqual(['cover', 'title', 'contents', 'phase-2', 'word', 'closing']);
  });

  it('places every uploaded image, including surplus and unassigned ones', () => {
    const images = [...Array.from({ length: 20 }, (_, i) => img(`free${i}`)), ...Array.from({ length: 9 }, (_, i) => img(`m${i}`, 'money'))];
    for (const includeBlank of [true, false]) {
      expect(used(generate(base({ images, includeBlank }))).size).toBe(29);
    }
  });

  it('never prints sample or placeholder writing as the user’s own', () => {
    const text = JSON.stringify(generate(base()));
    expect(text).not.toContain('Margaux');
    expect(text).not.toContain('Devotion');
  });

  it('keeps hand edits and added pages on recompose', () => {
    const first = generate(base());
    first[1] = { ...first[1], edited: true, content: { ...first[1].content, title: 'Mine' } };
    first.splice(2, 0, { ...first[1], uid: 'x', key: 'custom:x' });
    const next = regenerate(base({ magazine: { pages: first, generatedAt: 0 } }), true);
    expect(next[1].content.title).toBe('Mine');
    expect(next[2].key).toBe('custom:x');
  });
});

describe('paginate', () => {
  it('splits long text without losing words or exceeding the limit', () => {
    const text = Array.from({ length: 300 }, (_, i) => `word${i}.`).join(' ');
    const pages = paginate(text, 400);
    expect(pages.every((p) => p.length <= 400)).toBe(true);
    expect(pages.join(' ').split(/\s+/)).toEqual(text.split(' '));
  });
});
