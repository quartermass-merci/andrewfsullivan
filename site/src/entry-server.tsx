// Build-time server entry. scripts/prerender.mjs imports this (after
// `vite build --ssr`) to render each route to static HTML, so search engines
// and link previews get real text and per-page tags without running
// JavaScript. The browser still boots normally from src/main.tsx.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';

export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}

export { books, forthcoming } from './content/books';
export { author } from './content/site';
