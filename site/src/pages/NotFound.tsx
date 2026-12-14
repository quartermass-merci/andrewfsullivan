import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Nav from '../components/Nav';
import AnimatedFooter from '../components/AnimatedFooter';
import { books } from '../content/books';

/**
 * A real "not found" page for unknown and mistyped addresses, in place of a
 * silent bounce to the homepage. Vercel serves dist/404.html (written by
 * scripts/prerender.mjs) with a 404 status; this renders inside it.
 * UI labels only: the heading and the existing book titles.
 */
export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found | Andrew F. Sullivan';
  }, []);

  return (
    <div className="notfound page">
      <Nav />
      <main className="notfound__main">
        <h1 className="section-head" data-text="Page not found">
          Page not found
        </h1>
        <ul className="notfound__list">
          {books.map((b) => (
            <li key={b.slug}>
              <Link
                to={`/books/${b.slug}`}
                className="notfound__book display"
                viewTransition
              >
                {b.title}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/clippings" className="notfound__more" viewTransition>
              Clippings
            </Link>
          </li>
        </ul>
      </main>
      <AnimatedFooter />
    </div>
  );
}
