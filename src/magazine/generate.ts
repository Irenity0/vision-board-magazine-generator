/**
 * Template-based assembly: questionnaire answers + aesthetic + images → pages.
 * Pure and deterministic. An AI-assisted generator could later produce the same
 * Page[] shape without touching templates or the editor.
 */
import type { GroupValue, Group, LayoutId, Page, PageContent, Project } from '../types';
import { MONTHS, PHASES, SECTIONS, SEMESTERS, SEMESTER_SPANS, sectionById } from '../questionnaire/schema';
import { sectionStarted } from '../questionnaire/progress';
import { resolveTheme } from '../aesthetics/theme';
import { slotCount } from '../templates/layouts';

export const emptyContent = (c: Partial<PageContent> = {}): PageContent => ({
  kicker: '', title: '', subtitle: '', body: '', quote: '', caption: '', items: [], groups: [], ...c,
});
export const emptySlot = (imageId: string | null = null) => ({ imageId, x: 50, y: 50, zoom: 1 });
export const padSlots = (slots: Page['slots'], layout: LayoutId) =>
  slots.length >= slotCount(layout) ? slots : [...slots, ...Array.from({ length: slotCount(layout) - slots.length }, () => emptySlot())];

/** Split long writing across pages at paragraph, then sentence, boundaries. */
export function paginate(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const units = text.split(/\n+/).flatMap((p) => {
    const parts = p.length > max ? (p.match(/[^.!?]+[.!?]*\s*/g) ?? [p]) : [p];
    return parts
      .flatMap((s) => (s.length > max ? (s.match(new RegExp(`.{1,${max}}(\\s|$)|.{1,${max}}`, 'g')) ?? [s]) : [s]))
      .map((s, i) => ({ s: s.trim(), br: i === 0 }));
  });
  const pages: string[] = [];
  let cur = '';
  for (const { s, br } of units) {
    if (!s) continue;
    if (cur && cur.length + s.length + 1 > max) { pages.push(cur); cur = s; }
    else cur = cur ? cur + (br ? '\n' : ' ') + s : s;
  }
  if (cur) pages.push(cur);
  return pages;
}

const chunk = <X,>(a: X[], n: number): X[][] => {
  const out: X[][] = [];
  for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n));
  return out.length ? out : [[]];
};

export function generate(project: Project): Page[] {
  const { responses: r, images, basics, includeBlank } = project;
  const theme = resolveTheme(project.aestheticId, project.overrides);
  const exists = new Set(images.map((i) => i.id));

  const str = (s: string, k: string) => String(r[s]?.[k] ?? '').trim();
  const lst = (s: string, k: string) => ((r[s]?.[k] as string[] | undefined) ?? []).map((x) => String(x).trim()).filter(Boolean);
  const grp = (s: string, k: string) => (r[s]?.[k] as GroupValue[] | undefined) ?? [];
  const g = (v: GroupValue | undefined, k: string) => String(v?.[k] ?? '').trim();
  const gl = (v: GroupValue | undefined, k: string) => ((v?.[k] as string[] | undefined) ?? []).map((x) => x.trim()).filter(Boolean);
  const filled = (v: GroupValue) => Object.values(v).some((x) => (Array.isArray(x) ? x.some((y) => y.trim()) : x.trim()));
  const group = (label: string, text = '', items: string[] = []): Group => ({ label, text, items });

  /* ---- image allocation ---- */
  // Pictures chosen inside a question belong to that question.
  const explicit = new Set<string>();
  for (const sec of SECTIONS) {
    for (const f of sec.fields) {
      if (f.type === 'image') { const v = str(sec.id, f.key); if (v) explicit.add(v); }
      if (f.type === 'group') for (const e of grp(sec.id, f.key)) for (const sf of f.fields) if (sf.type === 'image' && g(e, sf.key)) explicit.add(g(e, sf.key));
    }
  }
  const assigned: Record<string, string[]> = {};
  const free: string[] = [];
  for (const im of images) {
    if (explicit.has(im.id)) continue;
    if (im.section) (assigned[im.section] ??= []).push(im.id);
    else free.push(im.id);
  }
  const used = new Set<string>();
  const use = (id: string | undefined | null) => {
    if (!id || !exists.has(id)) return null;
    used.add(id);
    return id;
  };
  /** Images assigned to the section first, then (optionally) unassigned ones. */
  const take = (section: string, n: number, fill = true) => {
    const out: string[] = [];
    while (out.length < n && assigned[section]?.length) out.push(assigned[section].shift()!);
    while (fill && out.length < n && free.length) out.push(free.shift()!);
    out.forEach((id) => used.add(id));
    return out;
  };

  const pages: Page[] = [];
  const counts: Record<string, number> = {};
  const add = (sectionId: string, layout: LayoutId, content: Partial<PageContent>, slotIds: (string | null)[] = []) => {
    const n = (counts[sectionId] = (counts[sectionId] ?? 0) + 1);
    pages.push({
      uid: `${sectionId}-${n}`,
      key: `${sectionId}:${n}`,
      sectionId,
      layout,
      content: emptyContent(content),
      slots: padSlots(slotIds.map((id) => emptySlot(id)), layout),
      edited: false,
    });
  };

  const name = basics.name.trim();
  const year = basics.year;
  const theme_ = str('cover', 'theme');
  const magTitle = str('cover', 'title') || (name ? name.split(/\s+/)[0] : 'Vision');

  /* ---- front matter ---- */
  const coverImage = use(str('cover', 'image')) ?? take('cover', 1)[0] ?? use(images[0]?.id);
  add('cover', theme.cover, {
    title: magTitle,
    kicker: theme_ ? `The year of ${theme_}` : `The ${year} issue`,
    quote: str('cover', 'headline') || (str('word', 'word') ? `In pursuit of ${str('word', 'word').toLowerCase()}` : 'The year ahead'),
    subtitle: str('cover', 'subtitle'),
    caption: name ? `Edited by ${name}` : '',
  }, [coverImage]);

  add('title', 'title', {
    kicker: `A vision board magazine · ${year}`,
    title: magTitle,
    subtitle: basics.intention.trim() || str('cover', 'headline'),
    quote: theme_,
    body: [name && `Written and edited by ${name}`, basics.location.trim(), `Volume ${year}`].filter(Boolean).join('\n'),
  });
  add('contents', 'contents', { kicker: 'In this issue', title: 'Contents' });

  const started = (id: string) => sectionStarted(sectionById(id)!, r);

  /* ---- one builder per questionnaire section ---- */
  const build: Record<string, (kicker: string, title: string) => void> = {
    reset: (kicker, title) => {
      add('reset', 'full-bleed', { kicker, title, subtitle: 'An honest inventory of where I stand.' }, take('reset', 1));
      const parts = [['Where I am', 'now'], ['What is working', 'working'], ['What is not', 'not'], ['What will change', 'change']];
      const long = parts.reduce((n, [, k]) => n + str('reset', k).length, 0) > 1800;
      for (const set of long ? chunk(parts, 2) : [parts])
        add('reset', 'columns', { kicker, title: 'Before & after', groups: set.map(([l, k]) => group(l, str('reset', k))) }, take('reset', 1, false));
    },
    'brain-dump': (kicker, title) => {
      const parts = [['Thoughts', 'thoughts'], ['Ideas', 'ideas'], ['Worries', 'worries'], ['Aspirations', 'aspirations']];
      const long = parts.some(([, k]) => str('brain-dump', k).length > 520);
      for (const set of long ? chunk(parts, 2) : [parts])
        add('brain-dump', 'journal', { kicker, title, groups: set.map(([l, k]) => group(l, str('brain-dump', k))) });
    },
    'stop-start': (kicker, title) =>
      add('stop-start', 'checklist', { kicker, title, groups: [['Stop', 'stop'], ['Start', 'start'], ['Continue', 'continue']].map(([l, k]) => group(l, '', lst('stop-start', k))) }, take('stop-start', 1, false)),
    interests: (kicker, title) => {
      const pics = take('interests', 6);
      add('interests', pics.length || !started('interests') ? 'moodboard' : 'columns', {
        kicker, title,
        groups: [['Inspirations', 'inspirations'], ['Interests', 'interests'], ['Values', 'values'], ['Joy', 'joy'], ['Strengths', 'strengths'], ['Dreams', 'dreams']].map(([l, k]) => group(l, '', lst('interests', k))),
      }, pics);
    },
    'three-selves': (kicker, title) =>
      add('three-selves', 'columns', { kicker, title, groups: [['The ideal self', 'ideal'], ['The probable self', 'probable'], ['The feared self', 'feared']].map(([l, k]) => group(l, str('three-selves', k))) }, take('three-selves', 1, false)),
    'anti-vision': (kicker, title) =>
      add('anti-vision', 'statement', { kicker, title, body: str('anti-vision', 'life'), items: lst('anti-vision', 'never').map((x) => `Never — ${x}`) }),
    woop: (kicker, title) => {
      const goals = grp('woop', 'goals').filter(filled);
      chunk(goals.length ? goals : [{} as GroupValue, {} as GroupValue], goals.length === 3 ? 3 : 2).forEach((set) =>
        add('woop', 'goals', {
          kicker, title,
          groups: set.map((w) => group(g(w, 'wish') || 'My wish', '', [['Outcome', g(w, 'outcome')], ['Obstacle', g(w, 'obstacle')], ['Plan', g(w, 'plan')]].filter(([, v]) => v).map(([l, v]) => `${l} — ${v}`))),
        }));
    },
    'semester-covers': (kicker) => {
      const covers = grp('semester-covers', 'semesters');
      SEMESTERS.forEach((label, i) => {
        const c = covers[i];
        add('semester-covers', i % 2 ? 'divider-split' : 'full-bleed', {
          kicker: `${label} · ${SEMESTER_SPANS[i]}`,
          title: g(c, 'theme') || label,
          subtitle: g(c, 'line'),
          quote: ['I', 'II', 'III', 'IV'][i],
          caption: `${kicker} · ${year}`,
        }, [use(g(c, 'image')) ?? take('semester-covers', 1)[0]]);
      });
    },
    letter: (kicker, title) =>
      paginate(str('letter', 'letter'), 1700).forEach((body, i, all) =>
        add('letter', 'letter', {
          kicker, title: i ? 'Continued' : title, body,
          subtitle: i ? '' : str('letter', 'greeting') || (name ? `Dear ${name.split(/\s+/)[0]},` : 'Dear you,'),
          quote: i === all.length - 1 ? [str('letter', 'signoff'), name].filter(Boolean).join('\n') : '',
          caption: i ? '' : `To be reread in ${year + 1}`,
        }, i ? [] : take('letter', 1))),
    word: (kicker, title) =>
      add('word', 'typography', {
        kicker, title: str('word', 'word') || title, subtitle: str('word', 'question'),
        groups: [group('What it means', str('word', 'meaning')), group('How I will live it daily', str('word', 'daily'))],
      }),
    feelings: (kicker, title) => {
      const f = grp('feelings', 'feelings');
      add('feelings', 'columns', {
        kicker, title,
        groups: [
          ...[0, 1, 2].map((i) => group(g(f[i], 'feeling') || `Feeling ${i + 1}`, '', gl(f[i], 'behaviours'))),
          group('More of', '', lst('feelings', 'more')),
          group('Less of', '', lst('feelings', 'less')),
        ],
      }, take('feelings', 1));
    },
    world: (kicker, title) => {
      const parts = [['Environment', 'environment'], ['Lifestyle', 'lifestyle'], ['Spaces', 'spaces'], ['Experiences', 'experiences']].map(([l, k]) => group(l, str('world', k)));
      const atmosphere = str('world', 'atmosphere');
      const total = parts.reduce((n, p) => n + p.text.length, 0);
      const pics = take('world', 4);
      // Short writing sits beside the pictures; longer writing gets its own page.
      const long = total > 320 || !pics.length;
      if (pics.length) {
        add('world', 'collage', {
          kicker, title, caption: long ? '' : atmosphere,
          body: long ? atmosphere : '',
          groups: long ? [] : parts.filter((p) => p.text),
        }, pics);
      }
      if (long && (total || !pics.length))
        add('world', 'columns', { kicker, title: pics.length ? 'The setting' : title, subtitle: pics.length ? '' : atmosphere, groups: parts }, take('world', 1, false));
    },
    day: (kicker, title) => {
      const moments = grp('day', 'moments').filter(filled);
      chunk(moments, moments.length <= 6 ? 6 : 4).forEach((set, i) =>
        add('day', 'timeline', {
          kicker, title: i ? 'Continued' : title,
          subtitle: i ? '' : 'Written in the present tense, because it is already happening.',
          groups: set.map((m) => group(g(m, 'time'), g(m, 'moment'))),
        }, take('day', 1)));
    },
    identity: (kicker, title) => {
      const st = grp('identity', 'statements').filter(filled);
      chunk(st.length ? st : [{}, {}, {}] as GroupValue[], 3).forEach((set) =>
        add('identity', 'goals', {
          kicker, title, subtitle: 'I’m becoming the kind of person who…',
          groups: set.map((s) => group(g(s, 'identity') ? `…${g(s, 'identity')}` : '…', '', [['System', g(s, 'system')], ['Routine', g(s, 'routine')], ['Habit', g(s, 'habit')]].filter(([, v]) => v).map(([l, v]) => `${l} — ${v}`))),
        }));
    },
    balance: (kicker, title) =>
      add('balance', 'balance', {
        kicker, title,
        groups: ['Body', 'Mind', 'Money', 'Work', 'Life'].map((a) => group(a, str('balance', `${a.toLowerCase()}Note`), [String(r.balance?.[a.toLowerCase()] ?? '')])),
      }),
    goals: (kicker) => {
      const all = lst('goals', 'goals');
      const top = lst('goals', 'top').filter((t) => all.includes(t));
      add('goals', 'goals', {
        kicker, title: 'The final five',
        subtitle: all.length ? `Chosen from ${all.length}. Everything else can wait.` : 'List twenty-five, then keep five.',
        groups: Array.from({ length: 5 }, (_, i) => group(top[i] ?? '', '', [])),
      });
    },
    'semester-plans': (kicker) => {
      const plans = grp('semester-plans', 'semesters');
      SEMESTERS.forEach((label, i) => {
        const p = plans[i];
        const has = p && filled(p);
        if (!has && !includeBlank && i > 0) return;
        const w = [['Wish', g(p, 'wish')], ['Outcome', g(p, 'outcome')], ['Obstacle', g(p, 'obstacle')], ['Plan', g(p, 'plan')]].filter(([, v]) => v).map(([l, v]) => `${l} — ${v}`);
        add('semester-plans', 'goals', {
          kicker: `${kicker} · ${SEMESTER_SPANS[i]}`, title: label,
          subtitle: i && !has ? 'Left open, on purpose.' : '',
          groups: [group('Major goals', '', gl(p, 'major')), group('Minor goals', '', gl(p, 'minor')), group('WOOP', '', w)],
        });
      });
    },
    foundations: (kicker, title) => {
      const stacks = grp('foundations', 'stacks').filter(filled).map((s) => `After I ${g(s, 'after')}, I will ${g(s, 'will')}`);
      add('foundations', 'checklist', { kicker, title, groups: [group('Habits', '', lst('foundations', 'habits')), group('Routines', '', lst('foundations', 'routines')), group('Habit stacks', '', stacks)] }, take('foundations', 1, false));
    },
    syllabus: (kicker, title) => {
      const sem = grp('syllabus', 'semesters');
      const groups = SEMESTERS.map((label, i) => group(label, '', [['Book', 'books'], ['Film', 'films'], ['Course', 'courses'], ['Skill', 'skills']].flatMap(([l, k]) => gl(sem[i], k).map((x) => `${l} — ${x}`))));
      const big = groups.reduce((n, x) => n + x.items.length, 0) > 18;
      for (const set of big ? chunk(groups, 2) : [groups]) add('syllabus', 'columns', { kicker, title, groups: set }, take('syllabus', 1, false));
    },
    bingo: (_k, title) => {
      const cells = (r.bingo?.cells as string[] | undefined) ?? [];
      add('bingo', 'bingo', { kicker: `${year} · Five in a row`, title: 'Bingo', items: Array.from({ length: 25 }, (_, i) => cells[i] ?? ''), body: title === 'Bingo' ? title : '' });
    },
    months: (kicker) => {
      const m = grp('months', 'months');
      add('months', 'months', { kicker, title: 'The year in pictures', groups: MONTHS.map((label, i) => group(label, g(m[i], 'theme'))) },
        MONTHS.map((_, i) => use(g(m[i], 'image')) ?? take('months', 1, false)[0] ?? null));
    },
    money: (kicker, title) =>
      add('money', 'columns', { kicker, title, groups: [['Financial goals', 'goals'], ['Spending intentions', 'spending'], ['Savings goals', 'savings'], ['Money habits', 'habits']].map(([l, k]) => group(l, '', lst('money', k))) }, take('money', 1)),
    waitlist: (kicker, title) => {
      const top = new Set(lst('goals', 'top'));
      const items = [...new Set([...lst('goals', 'goals').filter((x) => !top.has(x)), ...lst('waitlist', 'items')])];
      chunk(items, 30).forEach((set, i) => add('waitlist', 'checklist', { kicker, title, subtitle: i ? '' : 'Important, just not yet.', items: set }, take('waitlist', 1, false)));
    },
    unexpected: (kicker, title) => {
      const e = grp('unexpected', 'entries').filter(filled);
      chunk(e, 4).forEach((set) => add('unexpected', set.length ? 'timeline' : 'journal', { kicker, title, subtitle: 'What arrived without an invitation.', groups: set.map((x) => group(g(x, 'when'), g(x, 'what'))) }, take('unexpected', 1, false)));
    },
    thanks: (kicker, title) => {
      const n = grp('thanks', 'notes').filter(filled);
      chunk(n.length ? n : [{}, {}, {}, {}] as GroupValue[], 4).forEach((set) =>
        add('thanks', 'columns', { kicker, title, groups: set.map((x) => group(`Dear ${g(x, 'to')}`.trim() + (g(x, 'to') ? ',' : ' …'), g(x, 'note'))) }, take('thanks', 1)));
    },
    exam: (kicker, title) =>
      add('exam', 'reflection', { kicker, title, groups: [['What happened?', 'happened'], ['What did I make?', 'made'], ['What did I learn?', 'learned'], ['What comes next?', 'next']].map(([l, k]) => group(l, str('exam', k))) }),
    portfolio: (kicker, title) => {
      const works = grp('portfolio', 'works').filter(filled);
      chunk(works, 6).forEach((set) =>
        add('portfolio', 'gallery', { kicker, title, groups: set.map((w) => group(g(w, 'title'), g(w, 'note'))) },
          Array.from({ length: 6 }, (_, i) => use(g(set[i], 'image')) ?? take('portfolio', 1, false)[0] ?? null)));
    },
    ritual: (kicker, title) =>
      add('ritual', 'reflection', {
        kicker, title,
        groups: [group('Opening ritual', '', lst('ritual', 'ritual')), group('Weekly review', str('ritual', 'when')), group('I will ask myself', '', lst('ritual', 'review'))],
      }),
    'never-twice': (kicker, title) =>
      add('never-twice', 'feature', {
        kicker, title, subtitle: str('never-twice', 'promise'),
        groups: [group('Signs I am drifting', '', lst('never-twice', 'signs')), group('How I return', '', lst('never-twice', 'steps'))],
      }, take('never-twice', 1)),
  };

  /* ---- phases in order ---- */
  const included = SECTIONS.filter((s) => s.id !== 'cover' && (includeBlank || sectionStarted(s, r)
    || (s.id === 'waitlist' && lst('goals', 'goals').length > lst('goals', 'top').length)
    || assigned[s.id]?.length));

  for (const phase of PHASES) {
    const secs = included.filter((s) => s.phase === phase.number);
    if (!secs.length) continue;
    add(`phase-${phase.number}`, theme.divider, {
      kicker: `Part ${phase.roman} · ${phase.subtitle}`, title: phase.title, quote: phase.roman, body: phase.intro,
    }, theme.divider === 'divider' ? take(`phase-${phase.number}`, 1) : take(`phase-${phase.number}`, 1));
    for (const sec of secs) {
      const before = pages.length;
      build[sec.id]?.(`No. ${String(sec.number).padStart(2, '0')}`, sec.title);
      // Sections that only have entries (day, portfolio…) still get a page to write on.
      if (pages.length === before) {
        const layout: LayoutId = sec.id === 'day' ? 'timeline' : sec.id === 'portfolio' ? 'gallery' : 'journal';
        add(sec.id, layout, { kicker: `No. ${String(sec.number).padStart(2, '0')}`, title: sec.title, subtitle: sec.intro }, take(sec.id, slotCount(layout), false));
      }
      // Every picture assigned to a section appears, even beyond the template's slots.
      const rest = assigned[sec.id]?.splice(0) ?? [];
      chunk(rest, 4).filter((c) => c.length).forEach((c) =>
        add(sec.id, c.length === 1 ? 'full-bleed' : 'collage', { kicker: sec.title, title: c.length === 1 ? sec.title : 'In pictures' }, c.map((id) => use(id))));
    }
  }

  /* ---- leftovers become a visual diary ---- */
  const leftovers = images.map((i) => i.id).filter((id) => !used.has(id));
  chunk(leftovers, 6).filter((c) => c.length).forEach((c) =>
    add('diary', c.length === 1 ? 'full-bleed' : c.length <= 4 ? 'collage' : 'moodboard', { kicker: 'Visual diary', title: 'Seen & saved' }, c));

  add('closing', 'statement', {
    kicker: 'Until next issue', title: str('word', 'word') || theme_ || 'To be continued',
    body: str('never-twice', 'promise') || 'The rest is written by living it.',
    quote: name,
  });

  return pages;
}

/** Fresh layouts from the latest answers, keeping pages the user has hand-edited or added. */
export function regenerate(project: Project, keepEdits: boolean): Page[] {
  const fresh = generate(project);
  const old = project.magazine?.pages ?? [];
  if (!keepEdits || !old.length) return fresh;
  const edited = new Map(old.filter((p) => p.edited).map((p) => [p.key, p]));
  const out = fresh.map((p) => edited.get(p.key) ?? p);
  old.forEach((p, i) => {
    if (!p.key.startsWith('custom:')) return;
    const prev = old[i - 1];
    const at = prev ? out.findIndex((x) => x.key === prev.key) : -1;
    out.splice(at >= 0 ? at + 1 : out.length, 0, p);
  });
  return out;
}

export const pageLabel = (p: Page) =>
  (p.sectionId === 'cover' ? 'Cover' : sectionById(p.sectionId)?.title) ??
  (p.sectionId.startsWith('phase-') ? `Part ${PHASES[+p.sectionId.slice(6) - 1].roman}` :
    ({ title: 'Title page', contents: 'Contents', diary: 'Visual diary', closing: 'Closing', custom: 'New page' } as Record<string, string>)[p.sectionId] ?? 'Page');
