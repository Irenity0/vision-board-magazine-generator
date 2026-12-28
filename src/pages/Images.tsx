import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../storage/store';
import { Dropzone } from '../uploads/Dropzone';
import { CATEGORIES, ACCEPTED, processImage } from '../uploads/process';
import { SECTIONS, PHASES } from '../questionnaire/schema';

export function SectionOptions() {
  return (
    <>
      <option value="">Anywhere in the magazine</option>
      {PHASES.map((p) => (
        <optgroup key={p.number} label={p.title}>
          {SECTIONS.filter((s) => s.phase === p.number).map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </optgroup>
      ))}
    </>
  );
}

export function Images() {
  const images = useStore((s) => s.project.images);
  const urls = useStore((s) => s.urls);
  const { updateImage, removeImage, replaceImage } = useStore.getState();
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const target = useRef('');
  const shown = images.filter((m) => filter === 'All' || m.category === filter);

  return (
    <main className="sheet fade-in">
      <div className="sheet-head">
        <div><span className="eyebrow">The moodboard</span><h1>Your photographs.</h1></div>
        <p>Add as many as you like. File them, send them to a chapter, or let the layouts place them.</p>
      </div>
      <Dropzone category={filter === 'All' ? 'Moodboard' : filter} />
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="library-bar">
        {['All', ...CATEGORIES].map((c) => {
          const n = c === 'All' ? images.length : images.filter((m) => m.category === c).length;
          return <button key={c} className={`link${filter === c ? ' active' : ''}`} onClick={() => setFilter(c)}>{c}{n ? ` · ${n}` : ''}</button>;
        })}
      </div>
      {!shown.length && <p className="muted center">{images.length ? 'Nothing filed here yet.' : 'No photographs yet. Your magazine will still be composed, with type and color in their place.'}</p>}
      <div className="library">
        {shown.map((m) => (
          <figure className="print fade-in" key={m.id}>
            <img src={urls[m.id]} alt={m.name} loading="lazy" />
            <select aria-label="Category" value={m.category} onChange={(e) => updateImage(m.id, { category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select aria-label="Assign to chapter" value={m.section ?? ''} onChange={(e) => updateImage(m.id, { section: e.target.value || null })}>
              <SectionOptions />
            </select>
            <div className="print-actions">
              <button className="link" onClick={() => { target.current = m.id; file.current?.click(); }}>Replace</button>
              <button className="link danger" onClick={() => confirm(`Delete “${m.name}” from your library and magazine?`) && void removeImage(m.id)}>Delete</button>
            </div>
          </figure>
        ))}
      </div>
      <input
        ref={file} type="file" hidden accept={ACCEPTED.join(',')}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try {
            const { blob, ...meta } = await processImage(f);
            await replaceImage(target.current, blob, meta);
            setError('');
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not replace the image.');
          }
        }}
      />
      <p className="hint center">Crop and reposition each picture directly on the page, in the studio.</p>
      <div className="pager">
        <Link className="btn ghost" to="/create/journal">← Journal</Link>
        <Link className="btn" to="/create/review">Review your issue →</Link>
      </div>
    </main>
  );
}
