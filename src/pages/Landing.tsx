import { Link } from 'react-router-dom';
import { SiteHeader } from '../layouts/SiteHeader';
import { SamplePage } from '../components/SamplePage';
import { AESTHETICS } from '../aesthetics/presets';
import { useStore } from '../storage/store';
import '../styles/landing.css';

const STEPS = [
  ['i.', 'Reflect', 'A guided creative journal: thirty short chapters about where you are and where you are going.'],
  ['ii.', 'Curate', 'Bring your own photographs and choose an art direction that feels like you.'],
  ['iii.', 'Compose', 'Your words and pictures are set into editorial layouts, ready for you to refine.'],
  ['iv.', 'Publish', 'Read it as a magazine, then export a print-ready PDF to keep.'],
];

export function Landing() {
  const { basics, magazine } = useStore((s) => s.project);
  const started = Boolean(basics.name);
  const next = magazine ? '/studio' : started ? '/create/review' : '/create';
  const cta = magazine ? 'Return to your issue' : started ? 'Continue your issue' : 'Begin your issue';
  return (
    <>
      <SiteHeader
        left={<><a className="link" href="#inside" onClick={(e) => { e.preventDefault(); document.getElementById('inside')?.scrollIntoView({ behavior: 'smooth' }); }}>Inside</a><a className="link" href="#styles" onClick={(e) => { e.preventDefault(); document.getElementById('styles')?.scrollIntoView({ behavior: 'smooth' }); }}>Aesthetics</a></>}
        right={<Link className="link" to={next}>{magazine ? 'Studio' : 'Create'}</Link>}
      />
      <main>
        <section className="hero">
          <div className="hero-copy fade-in">
            <span className="eyebrow">A vision board, published · Edition 2027</span>
            <h1>The year,<em>in your</em>own words.</h1>
            <div className="hero-foot">
              <p>Turn your hopes, plans and photographs into a magazine about the most interesting subject of all: the life you are making next.</p>
              <div className="hero-actions">
                <Link className="btn" to={next}>{cta} <span aria-hidden>→</span></Link>
                <span className="eyebrow">Private · saved on this device</span>
              </div>
            </div>
          </div>
          <div className="hero-art">
            <div className="stack">
              <SamplePage aesthetic="old-money" index={1} />
              <SamplePage aesthetic="editorial-luxury" index={0} />
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">The method</span>
            <h2>Less a questionnaire, more an editorial meeting with yourself.</h2>
            <p>Take an afternoon or a month. Every word is saved as you write.</p>
          </div>
          <div className="process">
            {STEPS.map(([n, t, d]) => <div key={t}><b>{n}</b><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </section>

        <section className="section" id="inside">
          <div className="section-head">
            <span className="eyebrow">Inside the issue</span>
            <h2>Pages worth returning to.</h2>
            <p>Letters, features, timelines and collages. These samples are illustrative; yours is made only from what you give it.</p>
          </div>
          <div className="spreads">
            {([['editorial-luxury', 1, 'The editor’s letter'], ['light-academia', 2, 'World building'], ['minimalist', 3, 'Word of the year'], ['soft-minimalism', 4, 'A day in my life'], ['cottagecore', 5, 'Season openers']] as const).map(([a, i, label], n) => (
              <figure key={label} className={`s${n}`}>
                <SamplePage aesthetic={a} index={i} />
                <figcaption className="eyebrow"><span>{label}</span><span>{String(n + 1).padStart(2, '0')}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="section dark" id="styles">
          <div className="section-head">
            <span className="eyebrow">Art direction</span>
            <h2>Twelve ways to look like yourself.</h2>
            <p>Each has its own palette, typography and image treatment, and each can be made your own.</p>
          </div>
          <div className="styles-rail">
            {AESTHETICS.map((a) => (
              <div key={a.id}>
                <SamplePage aesthetic={a.id} index={0} />
                <h3>{a.name}</h3>
                <p>{a.tagline}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section finale">
          <span className="eyebrow">Your issue is waiting</span>
          <h2>Make next year<br /><em>worth printing.</em></h2>
          <Link className="btn" to={next}>{cta} <span aria-hidden>→</span></Link>
        </section>
      </main>
      <footer className="colophon-foot eyebrow"><span>Atelier — Vision Board Magazine Studio</span><span>Your words and images never leave this browser</span></footer>
    </>
  );
}
