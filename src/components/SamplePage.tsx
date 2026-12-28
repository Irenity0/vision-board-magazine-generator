import { useMemo } from 'react';
import { resolveTheme } from '../aesthetics/theme';
import { PageView } from '../magazine/PageView';
import { ART, SAMPLE_PAGES } from '../magazine/sample';
import type { ThemeOverrides } from '../types';

export function SamplePage({ aesthetic, index, overrides, className = 'paper-shadow' }: { aesthetic: string; index: number; overrides?: ThemeOverrides; className?: string }) {
  const theme = useMemo(() => resolveTheme(aesthetic, overrides), [aesthetic, overrides]);
  const base = SAMPLE_PAGES[index];
  // Covers follow the aesthetic's preferred cover template.
  const page = useMemo(() => {
    if (index !== 0) return base;
    const art = theme.id === 'cyberpunk' || theme.id === 'futuristic' ? 'night' : theme.id === 'cottagecore' ? 'hill' : base.slots[0].imageId;
    return { ...base, layout: theme.cover, slots: [{ ...base.slots[0], imageId: art }] };
  }, [base, index, theme]);
  return <PageView lazy className={className} page={page} theme={theme} urls={ART} number={index + 2} running="Margaux — 2027" year={2027} toc={[]} />;
}
