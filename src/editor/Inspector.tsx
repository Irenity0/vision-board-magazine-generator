import { useEffect, useRef, useState } from 'react';
import type { LayoutId, Page, PageContent, Slot } from '../types';
import { useStore } from '../storage/store';
import { LAYOUTS, slotCount } from '../templates/layouts';
import { emptySlot, padSlots } from '../magazine/generate';
import { PageView } from '../magazine/PageView';
import type { ExportContext } from '../export/pdf';
import { AESTHETICS } from '../aesthetics/presets';
import { StyleControls } from '../aesthetics/StyleControls';
import { ImagePicker } from '../uploads/ImagePicker';

export type Tab = 'text' | 'images' | 'layout' | 'style';
export interface Focus { field: string; n: number }

const SIMPLE: [keyof PageContent & string, string, boolean][] = [
  ['kicker', 'Kicker', false], ['title', 'Title', false], ['subtitle', 'Subtitle / standfirst', false],
  ['body', 'Body text', true], ['quote', 'Pull line', true], ['caption', 'Caption', false],
];
const lines = (s: string) => (s === '' ? [] : s.split('\n'));

function TextPanel({ page, focus }: { page: Page; focus: Focus | null }) {
  const updatePage = useStore((s) => s.updatePage);
  const ref = useRef<HTMLDivElement>(null);
  const set = (patch: Partial<PageContent>) => updatePage(page.uid, (p) => ({ ...p, content: { ...p.content, ...patch } }));
  const c = page.content;

  useEffect(() => {
    if (!focus) return;
    const el = ref.current?.querySelector<HTMLElement>(`[data-f="${focus.field}"]`);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [focus]);

  return (
    <div ref={ref}>
      {page.layout === 'contents' && <p className="hint">The list of chapters updates itself as you reorder pages.</p>}
      {SIMPLE.map(([k, label, multi]) => (
        <label className="ed-field" key={k}>
          <span className="eyebrow">{label}</span>
          {multi
            ? <textarea data-f={k} rows={k === 'body' ? 5 : 2} value={c[k] as string} onChange={(e) => set({ [k]: e.target.value })} />
            : <input data-f={k} value={c[k] as string} onChange={(e) => set({ [k]: e.target.value })} />}
        </label>
      ))}
      <label className="ed-field">
        <span className="eyebrow">{page.layout === 'bingo' ? 'Squares · one per line' : 'List · one per line'}</span>
        <textarea data-f="items" rows={page.layout === 'bingo' ? 10 : 3} value={c.items.join('\n')} onChange={(e) => set({ items: lines(e.target.value) })} />
      </label>
      {c.groups.map((g, i) => {
        const setG = (patch: Partial<typeof g>) => set({ groups: c.groups.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
        return (
          <fieldset className="ed-group" key={i}>
            <legend className="eyebrow">Block {i + 1}</legend>
            <input data-f={`group.${i}`} value={g.label} placeholder="Heading" aria-label={`Block ${i + 1} heading`} onChange={(e) => setG({ label: e.target.value })} />
            {page.layout === 'balance' ? (
              <input type="number" min={0} max={10} value={g.items[0] ?? ''} placeholder="Score /10" aria-label="Score" onChange={(e) => setG({ items: [e.target.value] })} />
            ) : (
              <textarea rows={2} value={g.items.join('\n')} placeholder="List, one per line" aria-label={`Block ${i + 1} list`} onChange={(e) => setG({ items: lines(e.target.value) })} />
            )}
            <textarea rows={2} value={g.text} placeholder="Text" aria-label={`Block ${i + 1} text`} onChange={(e) => setG({ text: e.target.value })} />
            <button className="link danger" onClick={() => set({ groups: c.groups.filter((_, k) => k !== i) })}>Remove block</button>
          </fieldset>
        );
      })}
      <button className="link" onClick={() => set({ groups: [...c.groups, { label: 'Heading', text: '', items: [] }] })}>+ Add text block</button>
    </div>
  );
}

function ImagesPanel({ page, active, setActive }: { page: Page; active: number | null; setActive: (i: number | null) => void }) {
  const updatePage = useStore((s) => s.updatePage);
  const urls = useStore((s) => s.urls);
  const [picking, setPicking] = useState<number | null>(null);
  const n = slotCount(page.layout);
  const setSlot = (i: number, patch: Partial<Slot>) =>
    updatePage(page.uid, (p) => ({ ...p, slots: padSlots(p.slots, p.layout).map((s, k) => (k === i ? { ...s, ...patch } : s)) }));
  if (!n) return <p className="hint">This layout is typographic. Pick another in the Layout tab to add photographs.</p>;
  return (
    <div>
      <p className="hint">Drag a picture on the page to reposition it.</p>
      {Array.from({ length: n }, (_, i) => {
        const s = page.slots[i] ?? emptySlot();
        const url = s.imageId ? urls[s.imageId] : undefined;
        return (
          <div className={`ed-slot${active === i ? ' active' : ''}`} key={i}>
            <button className="image-well" onClick={() => { setActive(i); setPicking(i); }} aria-label={`Choose image ${i + 1}`}>
              {url ? <img src={url} alt="" /> : '+'}
            </button>
            <div>
              <span className="eyebrow">Image {i + 1}</span>
              <div className="row">
                <button className="link" onClick={() => { setActive(i); setPicking(i); }}>{url ? 'Replace' : 'Add'}</button>
                {url && <button className="link danger" onClick={() => setSlot(i, emptySlot())}>Remove</button>}
              </div>
              {url && (
                <>
                  <label>Zoom <input type="range" min={1} max={3} step={0.02} value={s.zoom} onFocus={() => setActive(i)} onChange={(e) => setSlot(i, { zoom: +e.target.value })} /></label>
                  <label>Across <input type="range" min={0} max={100} value={s.x} onFocus={() => setActive(i)} onChange={(e) => setSlot(i, { x: +e.target.value })} /></label>
                  <label>Down <input type="range" min={0} max={100} value={s.y} onFocus={() => setActive(i)} onChange={(e) => setSlot(i, { y: +e.target.value })} /></label>
                </>
              )}
            </div>
          </div>
        );
      })}
      {picking !== null && (
        <ImagePicker onClose={() => setPicking(null)} onPick={(id) => { setSlot(picking, { ...emptySlot(id) }); setPicking(null); }} />
      )}
    </div>
  );
}

function LayoutPanel({ page, number, ctx }: { page: Page; number: number; ctx: ExportContext }) {
  const updatePage = useStore((s) => s.updatePage);
  return (
    <div className="layout-grid">
      {LAYOUTS.map((l) => (
        <button
          key={l.id} aria-pressed={page.layout === l.id}
          onClick={() => updatePage(page.uid, (p) => ({ ...p, layout: l.id as LayoutId, slots: padSlots(p.slots, l.id) }))}
        >
          <PageView lazy {...ctx} number={number} page={{ ...page, layout: l.id, slots: padSlots(page.slots, l.id) }} />
          <span>{l.name}</span>
        </button>
      ))}
    </div>
  );
}

function StylePanel() {
  const aestheticId = useStore((s) => s.project.aestheticId);
  const update = useStore((s) => s.update);
  return (
    <div>
      <p className="hint">Applies to every page.</p>
      <label className="select-row"><span className="eyebrow">Aesthetic</span>
        <select className="input" value={aestheticId} onChange={(e) => update((p) => ({ ...p, aestheticId: e.target.value, overrides: {} }))}>
          {AESTHETICS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </label>
      <StyleControls />
    </div>
  );
}

export function Inspector({ tab, setTab, page, number, ctx, focus, activeSlot, setActiveSlot }: {
  tab: Tab; setTab: (t: Tab) => void; page: Page; number: number; ctx: ExportContext;
  focus: Focus | null; activeSlot: number | null; setActiveSlot: (i: number | null) => void;
}) {
  return (
    <aside className="inspector">
      <div className="tabs" role="tablist">
        {(['text', 'images', 'layout', 'style'] as Tab[]).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      <div className="inspector-body" key={`${tab}-${page.uid}`}>
        {tab === 'text' && <TextPanel page={page} focus={focus} />}
        {tab === 'images' && <ImagesPanel page={page} active={activeSlot} setActive={setActiveSlot} />}
        {tab === 'layout' && <LayoutPanel page={page} number={number} ctx={ctx} />}
        {tab === 'style' && <StylePanel />}
      </div>
    </aside>
  );
}
