import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useStore } from './storage/store';
import { Landing } from './pages/Landing';
import { JourneyLayout } from './layouts/JourneyLayout';
import { Basics } from './pages/Basics';
import { AestheticPage } from './pages/AestheticPage';
import { Journal } from './pages/Journal';
import { Images } from './pages/Images';
import { Review } from './pages/Review';

const Studio = lazy(() => import('./editor/Studio').then((m) => ({ default: m.Studio })));
const Reader = lazy(() => import('./pages/Reader').then((m) => ({ default: m.Reader })));
const Print = lazy(() => import('./pages/Print').then((m) => ({ default: m.Print })));

const Loading = () => <p className="eyebrow center" style={{ marginTop: '40vh' }}>Opening the studio…</p>;

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="center" style={{ marginTop: '30vh', padding: 24 }}>
        <h1 style={{ fontSize: 48 }}>A page came loose.</h1>
        <p>Your work is saved on this device.</p>
        <button className="btn" onClick={() => location.assign('/')}>Return to the cover</button>
      </div>
    );
  }
}

export function App() {
  const ready = useStore((s) => s.ready);
  const loadError = useStore((s) => s.loadError);
  useEffect(() => void useStore.getState().hydrate(), []);
  if (!ready) return <Loading />;
  return (
    <Boundary>
      {loadError && <div className="banner" role="alert">{loadError}</div>}
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/create" element={<JourneyLayout />}>
              <Route index element={<Basics />} />
              <Route path="aesthetic" element={<AestheticPage />} />
              <Route path="journal" element={<Journal />} />
              <Route path="journal/:sectionId" element={<Journal />} />
              <Route path="images" element={<Images />} />
              <Route path="review" element={<Review />} />
            </Route>
            <Route path="/studio" element={<Studio />} />
            <Route path="/read" element={<Reader />} />
            <Route path="/print" element={<Print />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </Boundary>
  );
}
