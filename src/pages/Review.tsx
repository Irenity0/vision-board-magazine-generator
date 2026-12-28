import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../storage/store';
import { PHASES, SECTIONS, type Section } from '../questionnaire/schema';
import { hasValue, progress } from '../questionnaire/progress';
import { aestheticById } from '../aesthetics/presets';
import { regenerate } from '../magazine/generate';
import type { Responses } from '../types';
import { Modal } from '../components/Modal';

function excerpt(s: Section, r: Responses, ids: Set<string>) {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') { if (v.trim() && !ids.has(v)) out.push(v.trim()); }
    else if (typeof v === 'number') { if (v) out.push(`${v}/10`); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  s.fields.forEach((f) => hasValue(r[s.id]?.[f.key]) && walk(r[s.id][f.key]));
  return out.slice(0, 6).join(' · ');
}

export function Review() {
  const project = useStore((s) => s.project);
  const update = useStore((s) => s.update);
  const nav = useNavigate();
  const [composing, setComposing] = useState(false);
  const [ask, setAsk] = useState(false);
  const [error, setError] = useState('');
  const { basics, responses, images, magazine, includeBlank } = project;
  const p = progress(responses);
  const ids = new Set(images.map((i) => i.id));
  const edited = magazine?.pages.filter((x) => x.edited || x.key.startsWith('custom:')).length ?? 0;
  const ready = basics.name.trim() && (p.done > 0 || images.length > 0);

  const compose = (keep: boolean) => {
    setAsk(false);
    setComposing(true);
    setTimeout(() => {
      try {
        const pages = regenerate(useStore.getState().project, keep);
        update((x) => ({ ...x, magazine: { pages, generatedAt: Date.now() } }));
        nav('/studio');
      } catch (e) {
        console.error(e);
        setComposing(false);
        setError('The issue could not be composed. Your writing is safe; please try again.');
      }
    }, 1500);
  };

  return (
    <main className="sheet fade-in">
      <div className="sheet-head">
        <div><span className="eyebrow">The editorial meeting</span><h1>Before we go to print.</h1></div>
        <p>Read it over. You can edit any chapter now, and any page later.</p>
      </div>
      <div className="review-grid">
        <div>
          {PHASES.map((ph) => (
            <section className="review-phase" key={ph.number}>
              <h2>{ph.roman}. {ph.title}</h2>
              {SECTIONS.filter((s) => s.phase === ph.number).map((s) => {
                const text = excerpt(s, responses, ids);
                return (
                  <div className="review-row" key={s.id}>
                    <span className="eyebrow">{s.number}</span>
                    <span>{s.title}</span>
                    <span className={text ? '' : 'empty'}>{text || 'Left open'}</span>
                    <Link className="link" to={`/create/journal/${s.id}`}>Edit</Link>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
        <aside className="review-side">
          <span className="eyebrow">This issue</span>
          <ul className="facts">
            <li><span>Editor</span><b>{basics.name || <Link to="/create">Add name</Link>}</b></li>
            <li><span>Year</span><b>{basics.year}</b></li>
            <li><span>Aesthetic</span><b><Link to="/create/aesthetic">{aestheticById(project.aestheticId).name}</Link></b></li>
            <li><span>Chapters written</span><b>{p.done} of {p.total}</b></li>
            <li><span>Photographs</span><b><Link to="/create/images">{images.length}</Link></b></li>
          </ul>
          <label className="check">
            <input type="checkbox" checked={includeBlank} onChange={(e) => update((x) => ({ ...x, includeBlank: e.target.checked }))} />
            <span>Include unanswered chapters as blank journal pages, to write in during the year.</span>
          </label>
          {!ready && <p className="hint">Add your name, then write at least one chapter or add a photograph.</p>}
          {error && <p className="field-error" role="alert">{error}</p>}
          <button className="btn" disabled={!ready} onClick={() => (edited ? setAsk(true) : compose(false))}>{magazine ? 'Recompose the magazine' : 'Generate my magazine'}</button>
          {magazine && <Link className="btn ghost" to="/studio">Return to studio</Link>}
          <p style={{ marginTop: 26 }}>
            <button className="link danger" onClick={async () => { if (confirm('Erase this magazine, its writing and all photographs from this device? This cannot be undone.')) { await useStore.getState().reset(); nav('/'); } }}>Erase and start over</button>
          </p>
        </aside>
      </div>
      {ask && (
        <Modal title="Keep your studio edits?" onClose={() => setAsk(false)}>
          <p>You have {edited} hand-edited or added page{edited === 1 ? '' : 's'}. Keeping them preserves those pages as they are; other pages are rebuilt from your latest answers. Page order and deletions are reset either way.</p>
          <div className="pager">
            <button className="btn ghost" onClick={() => compose(false)}>Start fresh</button>
            <button className="btn" onClick={() => compose(true)}>Keep my edits</button>
          </div>
        </Modal>
      )}
      {composing && <div className="composing" role="status"><span className="eyebrow">Going to press</span><h2>Composing your issue…</h2><i /></div>}
    </main>
  );
}
