import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { toCanvas } from 'html-to-image';
import { PageCanvas, PAGE_H, PAGE_W } from '../templates/PageCanvas';
import type { PageCtx } from '../templates/parts';
import type { Page } from '../types';

export type ExportContext = Omit<PageCtx, 'page' | 'number' | 'edit'>;
export const QUALITY = { standard: 1.75, high: 2.4 };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const toDataUrl = (blob: Blob) =>
  new Promise<string>((res, rej) => {
    const f = new FileReader();
    f.onload = () => res(f.result as string);
    f.onerror = () => rej(f.error);
    f.readAsDataURL(blob);
  });

const fontCache = new Map<string, Promise<string>>();
/** Inline just the @font-face rules this theme uses, so the capture has real type. */
async function fontCss(families: string[]) {
  const rules: CSSFontFaceRule[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let list: CSSRuleList;
    try { list = sheet.cssRules; } catch { continue; }
    for (const rule of Array.from(list)) {
      if (rule instanceof CSSFontFaceRule && families.includes(rule.style.getPropertyValue('font-family').replace(/["']/g, ''))) rules.push(rule);
    }
  }
  const out = await Promise.all(
    rules.map(async (rule) => {
      const src = rule.style.getPropertyValue('src');
      const url = /url\(["']?([^"')]+\.woff2[^"')]*)["']?\)/.exec(src)?.[1] ?? /url\(["']?([^"')]+)["']?\)/.exec(src)?.[1];
      if (!url) return '';
      const abs = new URL(url, rule.parentStyleSheet?.href ?? document.baseURI).href;
      let data = fontCache.get(abs);
      if (!data) {
        data = fetch(abs).then(async (r) => {
          if (!r.ok) throw new Error(`Font failed to load (${r.status})`);
          return toDataUrl(await r.blob());
        });
        fontCache.set(abs, data);
        data.catch(() => fontCache.delete(abs));
      }
      const s = rule.style;
      const range = s.getPropertyValue('unicode-range');
      return `@font-face{font-family:${s.getPropertyValue('font-family')};font-style:${s.getPropertyValue('font-style') || 'normal'};font-weight:${s.getPropertyValue('font-weight') || '400'};src:url(${await data}) format('woff2');${range ? `unicode-range:${range};` : ''}}`;
    }),
  );
  return out.join('\n');
}

/** Render pages off-screen at true size and hand each one over as a canvas. */
async function renderPages(
  pages: { page: Page; number: number }[],
  ctx: ExportContext,
  scale: number,
  each: (canvas: HTMLCanvasElement, index: number) => void | Promise<void>,
) {
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = `position:fixed;left:-20000px;top:0;width:${PAGE_W}px;height:${PAGE_H}px;`;
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    const { theme } = ctx;
    const families = [theme.headingFont, theme.bodyFont, theme.scriptFont];
    await Promise.all(families.map((f) => document.fonts.load(`400 16px "${f}"`)));
    const fontEmbedCSS = await fontCss(families);
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

    for (let i = 0; i < pages.length; i++) {
      const { page, number } = pages[i];
      flushSync(() => root.render(<PageCanvas key={page.uid} {...ctx} page={page} number={number} />));
      await document.fonts.ready;
      await Promise.all(Array.from(host.querySelectorAll('img'), (img) => img.decode().catch(() => undefined)));
      await wait(60); // let type-fitting settle
      const node = host.querySelector<HTMLElement>('.mag')!;
      const opts = { width: PAGE_W, height: PAGE_H, pixelRatio: scale, fontEmbedCSS, backgroundColor: theme.colors.bg };
      if (isSafari) await toCanvas(node, opts); // Safari paints images only from the second pass
      const canvas = await toCanvas(node, opts);
      await each(canvas, i);
      canvas.width = canvas.height = 0; // release memory between pages
    }
  } finally {
    root.unmount();
    host.remove();
  }
}

export const fileName = (s: string) => s.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'magazine';

export async function exportPdf(
  pages: { page: Page; number: number }[],
  ctx: ExportContext,
  name: string,
  opts: { scale?: number; onProgress?: (done: number, total: number) => void; signal?: AbortSignal } = {},
) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  pdf.setProperties({ title: name, creator: 'Atelier — Vision Board Magazine Studio' });
  await renderPages(pages, ctx, opts.scale ?? QUALITY.high, (canvas, i) => {
    opts.signal?.throwIfAborted();
    if (i) pdf.addPage();
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    opts.onProgress?.(i + 1, pages.length);
  });
  pdf.save(`${fileName(name)}.pdf`);
}

export async function exportPng(page: { page: Page; number: number }, ctx: ExportContext, name: string) {
  await renderPages([page], ctx, 3, async (canvas) => {
    const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not create image'))), 'image/png'));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${fileName(name)}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  });
}
