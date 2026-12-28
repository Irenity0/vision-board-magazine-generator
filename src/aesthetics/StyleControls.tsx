import { useStore } from '../storage/store';
import { BODY_FONTS, HEADING_FONTS } from './fonts';
import { resolveTheme, contrast } from './theme';
import type { ThemeOverrides } from '../types';

const COLORS = [['bg', 'Background'], ['primary', 'Primary'], ['secondary', 'Secondary'], ['accent', 'Accent']] as const;

export function StyleControls() {
  const { aestheticId, overrides } = useStore((s) => s.project);
  const update = useStore((s) => s.update);
  const t = resolveTheme(aestheticId, overrides);
  const set = (patch: ThemeOverrides) => update((p) => ({ ...p, overrides: { ...p.overrides, ...patch } }));
  return (
    <div className="style-controls">
      <div className="colors">
        {COLORS.map(([k, label]) => (
          <label className="color" key={k}>
            <input type="color" value={t.colors[k]} onChange={(e) => set({ [k]: e.target.value })} />
            {label}
          </label>
        ))}
      </div>
      {contrast(t.colors.primary, t.colors.bg) < 2.6 && <p className="hint">The primary color is faint on this background, so headlines use the text color.</p>}
      <label className="select-row"><span className="eyebrow">Heading font</span>
        <select className="input" value={t.headingFont} onChange={(e) => set({ headingFont: e.target.value })}>{HEADING_FONTS.map((f) => <option key={f}>{f}</option>)}</select>
      </label>
      <label className="select-row"><span className="eyebrow">Body font</span>
        <select className="input" value={t.bodyFont} onChange={(e) => set({ bodyFont: e.target.value })}>{BODY_FONTS.map((f) => <option key={f}>{f}</option>)}</select>
      </label>
      <button type="button" className="link" disabled={!Object.keys(overrides).length} onClick={() => update((p) => ({ ...p, overrides: {} }))}>Restore the preset</button>
    </div>
  );
}
