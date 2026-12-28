import { createContext, useContext, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import type { Group, Page, Slot } from '../types';
import type { Theme } from '../aesthetics/theme';

export interface TocEntry { title: string; page: number; phase: number }

export interface PageCtx {
  page: Page;
  theme: Theme;
  urls: Record<string, string>;
  number: number;
  running: string;
  year: number;
  toc: TocEntry[];
  /** Editor only. Absent in reading and export. */
  edit?: {
    activeSlot: number | null;
    onSlot: (i: number) => void;
    onMove: (i: number, patch: Partial<Slot>) => void;
    onField: (field: string) => void;
  };
}

export const Ctx = createContext<PageCtx>(null!);
export const usePage = () => useContext(Ctx);
const clamp = (v: number) => Math.max(0, Math.min(100, v));

export function Frame({ i, className = '', label, style }: { i: number; className?: string; label?: string; style?: CSSProperties }) {
  const { page, urls, edit } = usePage();
  const slot = page.slots[i];
  const url = slot?.imageId ? urls[slot.imageId] : undefined;
  const drag = useRef<{ x: number; y: number; sx: number; sy: number; w: number; h: number; moved: boolean } | null>(null);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!edit) return;
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = { x: e.clientX, y: e.clientY, sx: slot?.x ?? 50, sy: slot?.y ?? 50, w: r.width, h: r.height, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || !url) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    edit!.onMove(i, { x: clamp(d.sx - (dx / d.w) * 100), y: clamp(d.sy - (dy / d.h) * 100) });
  };
  const up = () => {
    if (drag.current && !drag.current.moved) edit?.onSlot(i);
    drag.current = null;
  };

  return (
    <div
      className={`frame ${className}${url ? '' : ' is-empty'}${edit ? ' is-editable' : ''}${edit?.activeSlot === i ? ' is-active' : ''}`}
      style={style}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => (drag.current = null)}
      {...(edit ? { role: 'button', tabIndex: 0, 'aria-label': `Image ${i + 1}`, onKeyDown: (e) => e.key === 'Enter' && edit.onSlot(i) } : {})}
    >
      <div className="frame-clip">
        {url ? (
          <img src={url} alt="" draggable={false} style={{ objectPosition: `${slot.x}% ${slot.y}%`, transform: `scale(${slot.zoom})`, transformOrigin: `${slot.x}% ${slot.y}%` }} />
        ) : (
          <div className="frame-blank">
            <Ornament />
            {label && <span>{label}</span>}
            {edit && <em>Add photograph</em>}
          </div>
        )}
      </div>
    </div>
  );
}

/** Shrinks (or gently enlarges) type until the content fits its box. */
export function Fit({ children, className = '', max = 1.38 }: { children: ReactNode; className?: string; max?: number }) {
  const { page, theme } = usePage();
  const box = useRef<HTMLDivElement>(null);
  const [fontTick, setFontTick] = useState(0);

  useLayoutEffect(() => {
    let alive = true;
    const bump = () => alive && setFontTick((n) => n + 1);
    void document.fonts.ready.then(bump);
    document.fonts.addEventListener('loadingdone', bump);
    return () => { alive = false; document.fonts.removeEventListener('loadingdone', bump); };
  }, []);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el || !el.clientHeight) return;
    const over = () =>
      [el, ...el.querySelectorAll<HTMLElement>('[data-cell]')].some((n) => n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1);
    const set = (v: number) => el.style.setProperty('--fit', String(v));
    set(max);
    if (!over()) return;
    let lo = 0.5, hi = max;
    for (let k = 0; k < 7; k++) {
      const mid = (lo + hi) / 2;
      set(mid);
      if (over()) hi = mid; else lo = mid;
    }
    set(lo);
  }, [page, theme, fontTick, max]);

  return <div ref={box} className={`fit ${className}`}>{children}</div>;
}

/** Any editable piece of text; clicking it in the editor focuses its input. */
export function T({ f, as: Tag = 'div', className, children, style }: { f: string; as?: 'div' | 'h1' | 'h2' | 'h3' | 'p' | 'span'; className?: string; children: ReactNode; style?: CSSProperties }) {
  const { edit } = usePage();
  if (!children) return null;
  return (
    <Tag className={`${className ?? ''}${edit ? ' is-field' : ''}`} style={style} onClick={edit ? () => edit.onField(f) : undefined}>
      {children}
    </Tag>
  );
}

export function Ornament({ className = '' }: { className?: string }) {
  const kind = usePage().theme.ornament;
  const paths: Record<string, ReactNode> = {
    rule: <path d="M10 12H70" />,
    fleuron: <><path d="M4 12H28M52 12H76" /><path d="M40 4c4 4 8 6 8 8s-4 4-8 8c-4-4-8-6-8-8s4-4 8-8z" /></>,
    bow: <path d="M40 10c-6-8-20-10-20 0s14 8 20 0c6-8 20-10 20 0s-14 8-20 0zM38 12l-8 11M42 12l8 11" />,
    tape: <path d="M12 7l56-2-2 4 3 3-3 3 2 4-56 1 2-4-3-3 3-3z" />,
    bracket: <path d="M20 4h-8v16h8M60 4h8v16h-8M28 12h24M40 8v8" />,
    orbit: <><ellipse cx="40" cy="12" rx="30" ry="8" /><circle cx="40" cy="12" r="4" /></>,
    sprig: <path d="M14 14q26-6 52-2M28 12q-2-8 6-8 1 7-6 8zM44 11q0-8 8-8 0 7-8 8zM36 12q1 8 9 8-1-7-9-8z" />,
    dot: <path d="M34 12h.1M40 12h.1M46 12h.1" strokeWidth="3" strokeLinecap="round" />,
    none: null,
  };
  return <svg className={`ornament ornament-${kind} ${className}`} viewBox="0 0 80 24" aria-hidden="true">{paths[kind]}</svg>;
}

export const paragraphs = (s: string) => s.split(/\n+/).map((x) => x.trim()).filter(Boolean);

export const Body = ({ className = 'copy', text }: { className?: string; text?: string }) => {
  const { page } = usePage();
  const t = text ?? page.content.body;
  // A real element, not ::first-letter, so the drop capital survives PDF capture.
  const drop = className.split(' ').includes('drop');
  return t ? (
    <T f="body" className={className}>
      {paragraphs(t).map((p, i) => <p key={i}>{drop && i === 0 && /^\p{L}/u.test(p) ? <><span className="dropcap">{p[0]}</span>{p.slice(1)}</> : p}</p>)}
    </T>
  ) : null;
};

/** "Outcome — text" renders with a small-caps lead-in. */
export function Item({ text }: { text: string }) {
  const i = text.indexOf(' — ');
  if (i > 0 && i < 16) return <><b className="lead">{text.slice(0, i)}</b> {text.slice(i + 3)}</>;
  return <>{text}</>;
}

export const Lines = ({ n }: { n: number }) => <div className="lines">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>;

export function GroupBlock({ g, index, lines = 3, numbered, boxes }: { g: Group; index: number; lines?: number; numbered?: boolean; boxes?: boolean }) {
  return (
    <section className="block">
      {numbered && <span className="block-num">{String(index + 1).padStart(2, '0')}</span>}
      {g.label && <T f={`group.${index}`} as="h3">{g.label}</T>}
      {g.text && <T f={`group.${index}`} className="copy">{paragraphs(g.text).map((p, i) => <p key={i}>{p}</p>)}</T>}
      {g.items.length > 0 && (
        <T f={`group.${index}`} className={boxes ? 'checks' : 'entries'}>
          {g.items.map((x, i) => <p key={i}><Item text={x} /></p>)}
        </T>
      )}
      {!g.text && !g.items.length && <Lines n={lines} />}
    </section>
  );
}

export const Items = ({ boxes }: { boxes?: boolean }) => {
  const { items } = usePage().page.content;
  return items.length ? <T f="items" className={boxes ? 'checks' : 'entries'}>{items.map((x, i) => <p key={i}><Item text={x} /></p>)}</T> : null;
};

export function Heading({ size = 62, center }: { size?: number; center?: boolean }) {
  const { content: c } = usePage().page;
  return (
    <header className={`heading${center ? ' is-center' : ''}`}>
      <T f="kicker" className="kicker">{c.kicker}</T>
      <T f="title" as="h2" className="title" style={{ fontSize: titleSize(c.title, size) }}>{c.title}</T>
      <T f="subtitle" className="standfirst">{c.subtitle}</T>
    </header>
  );
}

/** Long titles and long words get smaller type so they never break the page. */
export function titleSize(title: string, base: number, width = 650) {
  const longest = Math.max(1, ...title.split(/\s+/).map((w) => w.length));
  const byWord = width / (longest * 0.7);
  const byLength = title.length > 40 ? base * 0.66 : title.length > 22 ? base * 0.82 : base;
  return Math.round(Math.min(byWord, byLength));
}
