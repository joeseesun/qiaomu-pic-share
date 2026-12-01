/**
 * [INPUT]: depends on ReactDOM, App from ./App, and Tailwind CSS from ../../src/styles/app.css
 * [OUTPUT]: mounts popup UI into #root
 * [POS]: React mount entrypoint for browser action popup
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/styles/app.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
