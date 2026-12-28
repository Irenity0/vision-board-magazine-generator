import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../storage/store';
import { useMagazineContext } from '../magazine/usePageProps';
import { PageView } from '../magazine/PageView';
import { emptyContent, padSlots, pageLabel } from '../magazine/generate';
import { LAYOUTS } from '../templates/layouts';
import { PAGE_H, PAGE_W } from '../templates/PageCanvas';
import type { PageCtx } from '../templates/parts';
import type { LayoutId, Page } from '../types';
import { SiteHeader } from '../layouts/SiteHeader';
import { SaveStatus } from '../components/SaveStatus';
import { Modal } from '../components/Modal';
import { uid } from '../components/uid';
import { ExportDialog } from '../export/ExportDialog';
import { Inspector, type Focus, type Tab } from './Inspector';
import '../styles/journal.css';
import '../styles/studio.css';

export function Studio() {
  const project = useStore((s) => s.project);
  const urls = useStore((s) => s.urls);
  const { updatePages, updatePage } = useStore.getState();
  const pages = project.magazine?.pages ?? [];
  const ctx = useMagazineContext(project, pages, urls);

  const [selected, setSelected] = useState(() => pages[0]?.uid ?? '');
  const [tab, setTab] = useState<Tab>('text');
  const [focus, setFocus] = useState<Focus | null>(null);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [removed, setRemoved] = useState<{ page: Page; at: number } | null>(null);
  const dragId = useRef('');
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const [width, setWidth] = useState(500);

  const index = Math.max(0, pages.findIndex((p) => p.uid === selected));
  const page = pages[index];

  useEffect(() => {
    setActiveSlot(null);
  }, [selected]);
  useEffect(() => {
    rail.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selected, index]);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => {
      const wide = window.innerWidth > 1100;
      const byWidth = el.clientWidth - (wide ? 72 : 32);
      const byHeight = wide ? ((el.clientHeight - 110) * PAGE_W) / PAGE_H : 560;
      setWidth(Math.max(240, Math.min(byWidth, byHeight, PAGE_W)));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    fit();
    return () => ro.disconnect();
  }, [pages.length > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const edit = useMemo<PageCtx['edit']>(() => page && {
    activeSlot,
    onSlot: (i) => { setActiveSlot(i); setTab('images'); },
    onMove: (i, patch) => updatePage(page.uid, (p) => ({ ...p, slots: padSlots(p.slots, p.layout).map((s, k) => (k === i ? { ...s, ...patch } : s)) })),
    onField: (field) => { setTab('text'); setFocus((f) => ({ field, n: (f?.n ?? 0) + 1 })); },
  }, [page?.uid, activeSlot]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!page) return <Navigate to="/create/review" replace />;

  const move = (from: number, to: number) => {
    if (to < 0 || to >= pages.length || from === to) return;
    updatePages((ps) => {
      const next = [...ps];
      const [p] = next.splice(from, 1);
      next.splice(to, 0, p);
      return next;
    });
  };
  const insert = (p: Page, at: number) => {
    updatePages((ps) => [...ps.slice(0, at), p, ...ps.slice(at)]);
    setSelected(p.uid);
  };
  const duplicate = () => {
    const id = uid();
    insert({ ...structuredClone(page), uid: id, key: `custom:${id}`, edited: true }, index + 1);
  };
  const remove = () => {
    if (pages.length === 1) return;
    setRemoved({ page, at: index });
    setSelected((pages[index + 1] ?? pages[index - 1]).uid);
    updatePages((ps) => ps.filter((p) => p.uid !== page.uid));
  };
  const addPage = (layout: LayoutId) => {
    const id = uid();
    insert({ uid: id, key: `custom:${id}`, sectionId: 'custom', layout, edited: true, slots: padSlots([], layout), content: emptyContent({ kicker: 'New page', title: 'Untitled' }) }, index + 1);
    setAdding(false);
    setTab('text');
  };

  return (
    <div className="studio">
      <SiteHeader
        left={<><Link className="link" to="/create/review">← Answers</Link><SaveStatus /></>}
        right={<><Link className="link" to="/read">Read</Link><button className="btn small" onClick={() => setExporting(true)}>Export</button></>}
      />
      <div className="studio-body">
        <ol className="rail" ref={rail} aria-label="Pages">
          {pages.map((p, i) => (
            <li
              key={p.uid} draggable aria-current={p.uid === page.uid}
              onDragStart={(e) => { dragId.current = p.uid; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', p.uid); }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); const from = pages.findIndex((x) => x.uid === dragId.current); if (from >= 0) move(from, i); dragId.current = ''; }}
            >
              <button onClick={() => setSelected(p.uid)} aria-label={`Page ${i + 1}, ${pageLabel(p)}`}>
                <PageView lazy {...ctx} page={p} number={i + 1} />
                <span><b>{i + 1}</b>{pageLabel(p)}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="stage" ref={stage}>
          <div className="stage-tools">
            <button className="link" onClick={() => setSelected(pages[index - 1].uid)} disabled={index === 0} aria-label="Previous page">‹ Prev</button>
            <span className="eyebrow">Page {index + 1} of {pages.length}</span>
            <button className="link" onClick={() => setSelected(pages[index + 1].uid)} disabled={index === pages.length - 1} aria-label="Next page">Next ›</button>
          </div>
          <div className="stage-page" style={{ width }}>
            <PageView {...ctx} page={page} number={index + 1} edit={edit} className="paper-shadow" />
          </div>
          <div className="stage-tools">
            <button className="link" onClick={() => move(index, index - 1)} disabled={index === 0}>Move earlier</button>
            <button className="link" onClick={() => move(index, index + 1)} disabled={index === pages.length - 1}>Move later</button>
            <button className="link" onClick={duplicate}>Duplicate</button>
            <button className="link" onClick={() => setAdding(true)}>Add page</button>
            <button className="link danger" onClick={remove} disabled={pages.length === 1}>Delete</button>
          </div>
          {removed && (
            <div className="undo" role="status">
              Page removed.
              <button className="link" onClick={() => { insert(removed.page, removed.at); setRemoved(null); }}>Undo</button>
              <button className="x" aria-label="Dismiss" onClick={() => setRemoved(null)}>×</button>
            </div>
          )}
        </div>

        <Inspector tab={tab} setTab={setTab} page={page} number={index + 1} ctx={ctx} focus={focus} activeSlot={activeSlot} setActiveSlot={setActiveSlot} />
      </div>

      {adding && (
        <Modal title="Add a page" onClose={() => setAdding(false)}>
          <div className="layout-grid wide">
            {LAYOUTS.filter((l) => l.id !== 'contents').map((l) => (
              <button key={l.id} onClick={() => addPage(l.id)}>
                <PageView lazy {...ctx} number={index + 2} page={{ uid: l.id, key: l.id, sectionId: 'custom', layout: l.id, edited: false, slots: padSlots([], l.id), content: emptyContent({ kicker: 'New page', title: 'Untitled' }) }} />
                <span>{l.name}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {exporting && <ExportDialog pages={pages} current={index} ctx={ctx} name={`${ctx.running.replace(' — ', ' ')}`} onClose={() => setExporting(false)} />}
    </div>
  );
}
