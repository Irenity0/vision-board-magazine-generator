import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../storage/store';
import type { Basics as B } from '../types';

export function Basics() {
  const basics = useStore((s) => s.project.basics);
  const update = useStore((s) => s.update);
  const nav = useNavigate();
  const [tried, setTried] = useState(false);
  const set = <K extends keyof B>(k: K, v: B[K]) => update((p) => ({ ...p, basics: { ...p.basics, [k]: v } }));
  const yearOk = basics.year >= 2026 && basics.year <= 2100;
  const nameOk = basics.name.trim().length > 0;

  return (
    <main className="sheet fade-in">
      <div className="sheet-head">
        <div><span className="eyebrow">Before the first page</span><h1>Who is this issue about?</h1></div>
        <p>A few details for the masthead. Everything else can wait.</p>
      </div>
      <form className="narrow" noValidate onSubmit={(e) => { e.preventDefault(); setTried(true); if (nameOk && yearOk) nav('/create/aesthetic'); }}>
        <label className="field">
          <span className="label">Your name</span>
          <input className="input" value={basics.name} maxLength={40} onChange={(e) => set('name', e.target.value)} placeholder="As it should appear in print" aria-invalid={tried && !nameOk} />
          {tried && !nameOk && <span className="field-error" role="alert">Please add your name. It signs your magazine.</span>}
        </label>
        <label className="field">
          <span className="label">The year of this issue</span>
          <input className="input" type="number" value={basics.year || ''} onChange={(e) => set('year', Number(e.target.value))} aria-invalid={!yearOk} />
          {!yearOk && <span className="field-error" role="alert">Choose a year between 2026 and 2100.</span>}
        </label>
        <label className="field">
          <span className="label">Where you are writing from <span className="muted">(optional)</span></span>
          <input className="input" value={basics.location} maxLength={60} onChange={(e) => set('location', e.target.value)} placeholder="Lisbon" />
        </label>
        <label className="field">
          <span className="label">One intention, in a sentence <span className="muted">(optional)</span></span>
          <input className="input" value={basics.intention} maxLength={140} onChange={(e) => set('intention', e.target.value)} placeholder="To make more than I consume" />
        </label>
        <div className="pager"><span /><button className="btn" type="submit">Choose an aesthetic →</button></div>
      </form>
    </main>
  );
}
