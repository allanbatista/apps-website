import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/inter';
import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { canonicalizePathname } from '@/lib/paths';

const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
const canonical = canonicalizePathname(current);
if (canonical !== current) {
  window.history.replaceState(window.history.state, '', canonical);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
