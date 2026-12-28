import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../storage/store';
import { useMagazineContext } from '../magazine/usePageProps';
import { PageCanvas } from '../templates/PageCanvas';
import '../styles/studio.css';

export function Print() {
  const project = useStore((s) => s.project);
  const urls = useStore((s) => s.urls);
  const pages = project.magazine?.pages ?? [];
  const ctx = useMagazineContext(project, pages, urls);
  if (!pages.length) return <Navigate to="/create/review" replace />;
  return (
    <div className="print-edition">
      <div className="print-bar">
        <Link className="link" to="/studio">← Studio</Link>
        <span>In the print window: destination “Save as PDF”, margins “None”, background graphics on.</span>
        <button className="btn small" onClick={async () => { await document.fonts.ready; window.print(); }}>Print</button>
      </div>
      {pages.map((page, i) => <div className="sheet-page" key={page.uid}><PageCanvas {...ctx} page={page} number={i + 1} /></div>)}
    </div>
  );
}
