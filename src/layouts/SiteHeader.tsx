import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function SiteHeader({ left, right }: { left?: ReactNode; right?: ReactNode }) {
  return (
    <header className="site-head">
      <nav>{left}</nav>
      <Link className="brand" to="/">ATELIER</Link>
      <nav>{right}</nav>
    </header>
  );
}
