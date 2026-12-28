import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './aesthetics/fonts';
import './styles/app.css';
import './styles/magazine.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
