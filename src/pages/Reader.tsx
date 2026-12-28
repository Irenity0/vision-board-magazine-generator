import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../storage/store';
import { useMagazineContext } from '../magazine/usePageProps';
import { PageView } from '../magazine/PageView';
import { PAGE_H, PAGE_W } from '../templates/PageCanvas';
import '../styles/studio.css';

export function Reader() {
  const project = useStore((s) => s.project);
  const urls = useStore((s) => s.urls);
  const pages = project.magazine?.pages ?? [];
  const ctx = useMagazineContext(project, pages, urls);
  const [spread, setSpread] = useState(() => window.innerWidth > 900);
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef(0);

  // In spread view the cover stands alone, then pages pair up: 2–3, 4–5…
  const views: number[][] = [];
  if (spread) {
    if (pages.length) views.push([0]);
    for (let i = 1; i < pages.length; i += 2) views.push(i + 1 < pages.length ? [i, i + 1] : [i]);
  } else pages.forEach((_, i) => views.push([i]));
  const at = Math.max(0, views.findIndex((v) => v.includes(index)));
  const view = views[at] ?? [];

  const go = useCallback((d: number) => {
    const next = views[Math.max(0, Math.min(views.length - 1, at + d))];
    if (next) setIndex(next[0]);
  }, [at, views.length, spread]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [pages.length]);

  if (!pages.length) return <Navigate to="/create/review" replace />;
  const pad = box.w < 600 ? 16 : 96;
  const width = Math.max(0, Math.min((box.w - pad * 2) / (spread ? 2 : 1), ((box.h - 24) * PAGE_W) / PAGE_H));

  return (
    <div className="reader">
      <header>
        <Link className="link" to="/studio">← Editor</Link>
        <span className="eyebrow">{ctx.running}</span>
        <div>
          <button className={`link${spread ? '' : ' active'}`} onClick={() => setSpread(false)}>Single</button>
          <button className={`link${spread ? ' active' : ''}`} onClick={() => setSpread(true)}>Spread</button>
          {document.fullscreenEnabled && <button className="link" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}>Full screen</button>}
        </div>
      </header>
      <div
        className="reader-stage" ref={stage}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); }}
      >
        <button className="turn prev" onClick={() => go(-1)} disabled={at === 0} aria-label="Previous page">‹</button>
        <div className={`reader-book${view.length === 2 ? ' is-spread' : ''}`} key={view.join()}>
          {width > 0 && view.map((i) => (
            <div key={pages[i].uid} style={{ width }}><PageView page={pages[i]} number={i + 1} {...ctx} /></div>
          ))}
        </div>
        <button className="turn next" onClick={() => go(1)} disabled={at >= views.length - 1} aria-label="Next page">›</button>
      </div>
      <footer>
        <input type="range" min={0} max={views.length - 1} value={at} onChange={(e) => setIndex(views[+e.target.value][0])} aria-label="Page" />
        <span className="eyebrow">{view.map((i) => i + 1).join('–')} / {pages.length}</span>
      </footer>
    </div>
  );
}
