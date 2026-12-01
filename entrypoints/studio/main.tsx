/**
 * [INPUT]: depends on ReactDOM, App from ./App, and Tailwind stylesheet from ../../src/styles/app.css
 * [OUTPUT]: mounts the InkCard poster studio application into #root
 * [POS]: React mount entrypoint for studio.html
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
