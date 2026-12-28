import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from '../components/Modal';
import type { Page } from '../types';
import { exportPdf, exportPng, QUALITY, type ExportContext } from './pdf';

export function ExportDialog({ pages, current, ctx, name, onClose }: { pages: Page[]; current: number; ctx: ExportContext; name: string; onClose: () => void }) {
  const [quality, setQuality] = useState<keyof typeof QUALITY>('high');
  const [status, setStatus] = useState<{ busy: boolean; done?: number; total?: number; message?: string; error?: string }>({ busy: false });
  const abort = useRef<AbortController | null>(null);

  const run = async (fn: (signal: AbortSignal) => Promise<void>, success: string) => {
    abort.current = new AbortController();
    setStatus({ busy: true });
    try {
      await fn(abort.current.signal);
      setStatus({ busy: false, message: success });
    } catch (e) {
      if (abort.current.signal.aborted) return setStatus({ busy: false, message: 'Export cancelled.' });
      console.error(e);
      setStatus({ busy: false, error: 'The export failed. Try “Standard” quality, or use the print option below.' });
    }
  };
  const close = () => { abort.current?.abort(); onClose(); };
  const one = { page: pages[current], number: current + 1 };

  return (
    <Modal title="Send to print" onClose={close}>
      <p className="muted">A4 pages, with your typography, colors and photographs as they appear on screen.</p>
      <label className="select-row"><span className="eyebrow">Quality</span>
        <select className="input" value={quality} onChange={(e) => setQuality(e.target.value as keyof typeof QUALITY)} disabled={status.busy}>
          <option value="high">High — for printing</option>
          <option value="standard">Standard — smaller file</option>
        </select>
      </label>
      {status.busy ? (
        <div role="status">
          <p>{status.total ? `Printing page ${status.done} of ${status.total}…` : 'Preparing the press…'}</p>
          <div className="meter"><i style={{ width: `${status.total ? (status.done! / status.total) * 100 : 3}%` }} /></div>
          <button className="link danger" onClick={() => abort.current?.abort()}>Cancel</button>
        </div>
      ) : (
        <div className="export-actions">
          <button className="btn" onClick={() => run((signal) => exportPdf(pages.map((page, i) => ({ page, number: i + 1 })), ctx, name, { scale: QUALITY[quality], signal, onProgress: (done, total) => setStatus({ busy: true, done, total }) }), 'Your PDF has been downloaded.')}>
            Download full issue · {pages.length} pages
          </button>
          <button className="btn ghost" onClick={() => run(() => exportPdf([one], ctx, `${name}-page-${current + 1}`, { scale: QUALITY[quality] }), `Page ${current + 1} has been downloaded.`)}>Page {current + 1} as PDF</button>
          <button className="btn ghost" onClick={() => run(() => exportPng(one, ctx, `${name}-page-${current + 1}`), `Page ${current + 1} has been downloaded.`)}>Page {current + 1} as PNG</button>
        </div>
      )}
      {status.message && <p role="status">{status.message}</p>}
      {status.error && <p className="field-error" role="alert">{status.error}</p>}
      <p className="hint" style={{ marginTop: 24 }}>
        Prefer selectable, vector text? <Link to="/print">Open the print edition</Link> and choose “Save as PDF” in your browser’s print window.
      </p>
    </Modal>
  );
}
