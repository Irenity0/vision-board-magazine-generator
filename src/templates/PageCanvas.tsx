import { memo } from 'react';
import { themeVars } from '../aesthetics/theme';
import { Ctx, type PageCtx } from './parts';
import { RENDERERS } from './renderers';

export const PAGE_W = 794;
export const PAGE_H = 1123; // A4 at 96dpi

const BARE = new Set(['cover', 'cover-framed', 'cover-minimal', 'divider', 'divider-split', 'full-bleed', 'title']);

/** One magazine page at its true size. Scaling is the caller's job. */
export const PageCanvas = memo(function PageCanvas(ctx: PageCtx) {
  const { page, theme, number, running } = ctx;
  const Layout = RENDERERS[page.layout] ?? RENDERERS.journal;
  return (
    <Ctx.Provider value={ctx}>
      <article className={`mag layout-${page.layout}`} data-frame={theme.frame} data-aesthetic={theme.id} data-side={number % 2 ? 'right' : 'left'} style={themeVars(theme)}>
        <div className={`texture texture-${theme.texture}`} />
        <Layout />
        {!BARE.has(page.layout) && (
          <footer className="folio">
            <span>{running}</span>
            <span className="folio-num">{number}</span>
          </footer>
        )}
      </article>
    </Ctx.Provider>
  );
});
