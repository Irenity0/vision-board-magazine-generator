import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PHASES, SECTIONS, sectionById } from '../questionnaire/schema';
import { progress, sectionStarted } from '../questionnaire/progress';
import { FieldEditor } from '../questionnaire/fields';
import { useStore } from '../storage/store';

export function Journal() {
  const { sectionId } = useParams();
  const responses = useStore((s) => s.project.responses);
  const last = useStore((s) => s.project.lastSection);
  const update = useStore((s) => s.update);
  const [open, setOpen] = useState(false);
  const section = sectionId ? sectionById(sectionId) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
    setOpen(false);
    if (section) update((p) => ({ ...p, lastSection: section.id }));
  }, [section?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!section) return <Navigate to={`/create/journal/${last && sectionById(last) ? last : SECTIONS[0].id}`} replace />;

  const i = SECTIONS.indexOf(section);
  const phase = PHASES[section.phase - 1];
  const prev = SECTIONS[i - 1];
  const next = SECTIONS[i + 1];
  const p = progress(responses);

  return (
    <div className="journal">
      <aside className={`journal-index${open ? ' open' : ''}`}>
        <div className="eyebrow" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>{p.done} of {p.total} chapters</span>
          <button className="link index-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close' : 'Contents'}</button>
        </div>
        <div className="meter" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Journal progress"><i style={{ width: `${p.pct}%` }} /></div>
        <nav className="index-list">
          {PHASES.map((ph) => (
            <div key={ph.number}>
              <h3><span>{ph.roman}.</span>{ph.title}</h3>
              <ol>
                {SECTIONS.filter((s) => s.phase === ph.number).map((s) => (
                  <li key={s.id}>
                    <Link to={`/create/journal/${s.id}`} className={s.id === section.id ? 'active' : ''}>
                      <span>{s.number}</span><span>{s.title}</span>{sectionStarted(s, responses) && <b aria-label="written" />}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </nav>
      </aside>
      <main className="journal-page fade-in" key={section.id}>
        {prev?.phase !== section.phase && (
          <div className="phase-intro"><span className="eyebrow">Part {phase.roman} — {phase.subtitle}</span><p>{phase.intro}</p></div>
        )}
        <header>
          <span className="chapter-no">{section.number}</span>
          <h1>{section.title}</h1>
          <p>{section.intro}</p>
        </header>
        {section.fields.map((f) => <FieldEditor key={f.key} section={section.id} field={f} />)}
        <div className="pager">
          {prev ? <Link className="btn ghost" to={`/create/journal/${prev.id}`}>← {prev.title}</Link> : <Link className="btn ghost" to="/create/aesthetic">← Aesthetic</Link>}
          {next ? <Link className="btn" to={`/create/journal/${next.id}`}>{sectionStarted(section, responses) ? 'Next chapter' : 'Skip for now'} →</Link> : <Link className="btn" to="/create/images">Add your images →</Link>}
        </div>
        <p className="center" style={{ marginTop: 28 }}><Link className="link" to="/create/images">Jump ahead to images</Link></p>
      </main>
    </div>
  );
}
