import { Link } from 'react-router-dom';
import { AESTHETICS } from '../aesthetics/presets';
import { StyleControls } from '../aesthetics/StyleControls';
import { SamplePage } from '../components/SamplePage';
import { useStore } from '../storage/store';

export function AestheticPage() {
  const { aestheticId, overrides } = useStore((s) => s.project);
  const update = useStore((s) => s.update);
  return (
    <main className="sheet fade-in">
      <div className="sheet-head">
        <div><span className="eyebrow">Art direction</span><h1>Choose your aesthetic.</h1></div>
        <p>It sets the palette, the typefaces and the way your photographs are framed. You can change it whenever you like.</p>
      </div>
      <div className="aesthetic-grid">
        {AESTHETICS.map((a) => (
          <button key={a.id} className="aesthetic" aria-pressed={a.id === aestheticId} onClick={() => update((p) => (p.aestheticId === a.id ? p : { ...p, aestheticId: a.id, overrides: {} }))}>
            <div className="cover-wrap"><SamplePage aesthetic={a.id} index={0} /></div>
            <h3>{a.name}<span aria-hidden>{a.id === aestheticId ? '●' : ''}</span></h3>
            <p>{a.tagline}</p>
            <div className="swatches">{Object.values(a.colors).map((c, i) => <i key={i} style={{ background: c }} />)}</div>
          </button>
        ))}
      </div>
      <section className="tailor">
        <div>
          <h2 style={{ fontSize: 46, marginBottom: 8 }}>Make it yours</h2>
          <p className="muted">Fine-tune colors and type. The preview updates as you go.</p>
          <StyleControls />
        </div>
        <div className="tailor-preview">
          <SamplePage aesthetic={aestheticId} overrides={overrides} index={0} />
          <SamplePage aesthetic={aestheticId} overrides={overrides} index={1} />
        </div>
      </section>
      <div className="pager">
        <Link className="btn ghost" to="/create">← Details</Link>
        <Link className="btn" to="/create/journal">Open the journal →</Link>
      </div>
    </main>
  );
}
