import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { SiteHeader } from './SiteHeader';
import { SaveStatus } from '../components/SaveStatus';
import { useStore } from '../storage/store';
import '../styles/journal.css';

const STEPS = [
  ['/create', 'i', 'Details'], ['/create/aesthetic', 'ii', 'Aesthetic'], ['/create/journal', 'iii', 'Journal'],
  ['/create/images', 'iv', 'Images'], ['/create/review', 'v', 'Review'],
];

export function JourneyLayout() {
  const { pathname } = useLocation();
  const magazine = useStore((s) => s.project.magazine);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <SiteHeader left={<SaveStatus />} right={magazine ? <Link className="link" to="/studio">Open studio</Link> : <Link className="link" to="/">Save & leave</Link>} />
      <nav className="steps" aria-label="Progress">
        {STEPS.map(([to, n, label]) => <NavLink key={to} to={to} end={to === '/create'}><i>{n}.</i>{label}</NavLink>)}
      </nav>
      <Outlet />
    </>
  );
}
