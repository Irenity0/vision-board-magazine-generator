import { useState } from 'react';
import type { FieldValue, GroupValue } from '../types';
import type { Field, SubField } from './schema';
import { useStore } from '../storage/store';
import { ImagePicker } from '../uploads/ImagePicker';
import { hasValue } from './progress';

const SHORT = 160;
const LONG = 3000;

function TextInput({ value, onChange, long, placeholder, max, label }: { value: string; onChange: (v: string) => void; long?: boolean; placeholder?: string; max?: number; label: string }) {
  const limit = max ?? (long ? LONG : SHORT);
  const Tag = long ? 'textarea' : 'input';
  return (
    <>
      <Tag className="input" value={value} placeholder={placeholder} maxLength={limit} aria-label={label} onChange={(e) => onChange(e.target.value)} />
      {value.length > limit * 0.8 && <span className="count">{value.length} / {limit}</span>}
    </>
  );
}

function ListInput({ value, onChange, placeholder, max = 12, label }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string; max?: number; label: string }) {
  const rows = value.length ? value : [''];
  const set = (i: number, v: string) => onChange(rows.map((x, k) => (k === i ? v : x)));
  return (
    <div className="list-field">
      <ol>
        {rows.map((x, i) => (
          <li key={i}>
            <input
              className="input" value={x} maxLength={100} aria-label={`${label}, item ${i + 1}`}
              placeholder={i === 0 ? placeholder : ''} autoFocus={i > 0 && i === rows.length - 1 && !x}
              onChange={(e) => set(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && x.trim() && rows.length < max) { e.preventDefault(); onChange([...rows.slice(0, i + 1), '', ...rows.slice(i + 1)]); }
              }}
            />
            {rows.length > 1 && <button type="button" className="x" aria-label="Remove line" onClick={() => onChange(rows.filter((_, k) => k !== i))}>×</button>}
          </li>
        ))}
      </ol>
      {rows.length < max && <button type="button" className="link" onClick={() => onChange([...rows, ''])}>+ Add a line</button>}
    </div>
  );
}

function ImageInput({ value, onChange, section }: { value: string; onChange: (v: string) => void; section: string }) {
  const [open, setOpen] = useState(false);
  const url = useStore((s) => s.urls[value]);
  return (
    <div className="image-field">
      <button type="button" className="image-well" onClick={() => setOpen(true)} aria-label={url ? 'Change image' : 'Add image'}>
        {url ? <img src={url} alt="" /> : '+'}
      </button>
      <div>
        <button type="button" className="link" onClick={() => setOpen(true)}>{url ? 'Replace' : 'Choose a photograph'}</button>
        {url && <><br /><button type="button" className="link danger" onClick={() => onChange('')}>Remove</button></>}
      </div>
      {open && <ImagePicker section={section} onClose={() => setOpen(false)} onPick={(id) => { onChange(id); setOpen(false); }} />}
    </div>
  );
}

function Sub({ field, value, onChange, section }: { field: SubField; value: string | string[] | undefined; onChange: (v: string | string[]) => void; section: string }) {
  return (
    <div className="field">
      <span className="field-label">{field.label}</span>
      {field.type === 'list' ? <ListInput value={(value as string[]) ?? []} onChange={onChange} placeholder={field.placeholder} max={field.max} label={field.label} />
        : field.type === 'image' ? <ImageInput value={(value as string) ?? ''} onChange={onChange} section={section} />
          : <TextInput long={field.type === 'long'} value={(value as string) ?? ''} onChange={onChange} placeholder={field.placeholder} label={field.label} max={field.type === 'long' ? 900 : undefined} />}
    </div>
  );
}

function Group({ field, value, onChange, section }: { field: Extract<Field, { type: 'group' }>; value: GroupValue[]; onChange: (v: GroupValue[]) => void; section: string }) {
  const fixed = field.entries;
  const count = fixed ? fixed.length : Math.max(1, value.length);
  const entries = Array.from({ length: count }, (_, i) => value[i] ?? {});
  const set = (i: number, key: string, v: string | string[]) => onChange(entries.map((e, k) => (k === i ? { ...e, [key]: v } : e)));
  const collapsible = Boolean(fixed && fixed.length > 3);
  const body = (i: number) => field.fields.map((f) => <Sub key={f.key} field={f} section={section} value={entries[i][f.key]} onChange={(v) => set(i, f.key, v)} />);
  return (
    <div>
      {entries.map((entry, i) =>
        collapsible ? (
          <details className="entry" key={i} open={i === 0 ? true : undefined}>
            <summary>
              <h3>{fixed![i]}</h3>
              <span className="eyebrow">{hasValue([entry]) ? 'Written' : ''}</span>
            </summary>
            {body(i)}
          </details>
        ) : (
          <div className="entry" key={i}>
            <header>
              <h3>{fixed ? fixed[i] : `No. ${i + 1}`}</h3>
              {!fixed && entries.length > 1 && <button type="button" className="link danger" onClick={() => onChange(entries.filter((_, k) => k !== i))}>Remove</button>}
            </header>
            {body(i)}
          </div>
        ),
      )}
      {!fixed && entries.length < (field.max ?? 8) && <button type="button" className="btn ghost small" onClick={() => onChange([...entries, {}])}>+ {field.addLabel ?? 'Add'}</button>}
    </div>
  );
}

function Goals25({ section }: { section: string }) {
  const r = useStore((s) => s.project.responses[section]);
  const setResponse = useStore((s) => s.setResponse);
  const goals = (r?.goals as string[] | undefined) ?? [];
  const top = (r?.top as string[] | undefined) ?? [];
  const rows = Array.from({ length: 25 }, (_, i) => goals[i] ?? '');
  const written = rows.filter((x) => x.trim()).length;
  const chosen = top.filter((t) => rows.some((x) => x.trim() === t));

  const edit = (i: number, v: string) => {
    const before = rows[i].trim();
    setResponse(section, 'goals', rows.map((x, k) => (k === i ? v : x)));
    // A star stays attached to its goal while the goal is being reworded.
    if (before && top.includes(before)) setResponse(section, 'top', top.map((t) => (t === before ? v.trim() : t)).filter(Boolean));
  };
  return (
    <div>
      <div className="tally eyebrow"><span>{written} of 25 written</span><span>{chosen.length} of 5 chosen</span></div>
      <ol className="goals25">
        {rows.map((x, i) => {
          const on = Boolean(x.trim()) && top.includes(x.trim());
          return (
            <li key={i}>
              <span>{i + 1}</span>
              <input className="input" value={x} maxLength={90} aria-label={`Goal ${i + 1}`} onChange={(e) => edit(i, e.target.value)} />
              <button
                type="button" className={`star${on ? ' on' : ''}`} aria-pressed={on} aria-label={`Make goal ${i + 1} a top five`}
                disabled={!x.trim() || (!on && chosen.length >= 5)}
                onClick={() => setResponse(section, 'top', on ? chosen.filter((t) => t !== x.trim()) : [...chosen, x.trim()])}
              >★</button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function FieldEditor({ section, field }: { section: string; field: Field }) {
  const value = useStore((s) => s.project.responses[section]?.[field.key]);
  const setResponse = useStore((s) => s.setResponse);
  const set = (v: FieldValue) => setResponse(section, field.key, v);
  const head = <><span className="field-label">{field.label}</span>{'hint' in field && field.hint && <span className="hint">{field.hint}</span>}</>;

  switch (field.type) {
    case 'group':
      return <div className="field"><Group field={field} section={section} value={(value as GroupValue[]) ?? []} onChange={set} /></div>;
    case 'goals25':
      return <div className="field">{head}<Goals25 section={section} /></div>;
    case 'bingo': {
      const cells = Array.from({ length: 25 }, (_, i) => (value as string[] | undefined)?.[i] ?? '');
      return (
        <div className="field">
          {head}
          <div className="bingo-edit">
            {cells.map((c, i) => <textarea key={i} value={c} maxLength={40} aria-label={`Square ${i + 1}`} onChange={(e) => set(cells.map((x, k) => (k === i ? e.target.value : x)))} />)}
          </div>
        </div>
      );
    }
    case 'rating':
      return (
        <div className="field">
          {head}
          <div className="rating" role="radiogroup" aria-label={field.label}>
            {Array.from({ length: 10 }, (_, i) => (
              <button type="button" role="radio" aria-checked={value === i + 1} key={i} className={typeof value === 'number' && i < value ? 'on' : ''} onClick={() => set(value === i + 1 ? 0 : i + 1)}>{i + 1}</button>
            ))}
          </div>
        </div>
      );
    case 'list':
      return <div className="field">{head}<ListInput value={(value as string[]) ?? []} onChange={set} placeholder={field.placeholder} max={field.max} label={field.label} /></div>;
    case 'image':
      return <div className="field">{head}<ImageInput section={section} value={(value as string) ?? ''} onChange={set} /></div>;
    default:
      return (
        <div className="field">
          {head}
          <TextInput long={field.type === 'long'} max={field.key === 'letter' ? 8000 : undefined} value={(value as string) ?? ''} onChange={set} placeholder={field.placeholder} label={field.label} />
        </div>
      );
  }
}
