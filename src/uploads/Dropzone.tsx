import { useRef, useState, type ReactNode } from 'react';
import { uploadFiles } from './upload';
import { ACCEPTED } from './process';

export function Dropzone({ onDone, section = null, category, compact, children }: {
  onDone?: (ids: string[]) => void;
  section?: string | null;
  category?: string;
  compact?: boolean;
  children?: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const take = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const r = await uploadFiles(Array.from(files), section, category);
    setBusy(false);
    setErrors(r.errors);
    if (r.ids.length) onDone?.(r.ids);
  };

  return (
    <div>
      <button
        type="button"
        className={`dropzone${over ? ' is-over' : ''}${compact ? ' is-compact' : ''}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files); }}
        disabled={busy}
      >
        {busy ? <span className="dropzone-title">Developing your photographs…</span> : (
          children ?? (<>
            <span className="dropzone-title">Drop photographs here</span>
            <span className="eyebrow">or browse · JPG, PNG, WebP</span>
          </>)
        )}
      </button>
      <input
        ref={input} type="file" multiple hidden accept={ACCEPTED.join(',')}
        onChange={(e) => { void take(e.target.files); e.target.value = ''; }}
      />
      {errors.map((m) => <p key={m} className="field-error" role="alert">{m}</p>)}
    </div>
  );
}
