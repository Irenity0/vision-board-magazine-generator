import { useMemo } from 'react';
import type { Page, Project } from '../types';
import { resolveTheme } from '../aesthetics/theme';
import { sectionById } from '../questionnaire/schema';
import { pageLabel } from './generate';
import type { TocEntry } from '../templates/parts';

/** Everything a PageCanvas needs besides the page itself. */
export function useMagazineContext(project: Project, pages: Page[], urls: Record<string, string>) {
  const theme = useMemo(() => resolveTheme(project.aestheticId, project.overrides), [project.aestheticId, project.overrides]);
  const tocKey = pages.map((p) => p.sectionId).join();
  const toc = useMemo(() => {
    const seen = new Set<string>();
    const out: TocEntry[] = [];
    pages.forEach((p, i) => {
      if (p.sectionId === 'cover' || seen.has(p.sectionId)) return;
      seen.add(p.sectionId);
      const sec = sectionById(p.sectionId);
      if (sec) out.push({ title: pageLabel(p), page: i + 1, phase: sec.phase });
    });
    return out;
  }, [tocKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const cover = pages.find((p) => p.sectionId === 'cover');
  const running = `${cover?.content.title || project.basics.name || 'Vision'} — ${project.basics.year}`;
  return { theme, toc, urls, running, year: project.basics.year };
}
