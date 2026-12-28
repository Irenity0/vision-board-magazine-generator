import { useEffect, useRef, useState } from 'react';
import { PageCanvas, PAGE_H, PAGE_W } from '../templates/PageCanvas';
import type { PageCtx } from '../templates/parts';

/** A page scaled to its container's width, keeping exact editorial proportions. */
export function PageView({ lazy, className = '', ...ctx }: PageCtx & { lazy?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [seen, setSeen] = useState(!lazy);

  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (seen) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: '400px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [seen]);

  return (
    <div ref={ref} className={`page-view ${className}`} style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }}>
      {seen && width > 0 && (
        <div style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${width / PAGE_W})`, transformOrigin: '0 0' }}>
          <PageCanvas {...ctx} />
        </div>
      )}
    </div>
  );
}
