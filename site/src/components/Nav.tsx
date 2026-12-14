import { Link, useLocation } from 'react-router-dom';

export default function Nav() {
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const inBooks = pathname.startsWith('/books/');
  const onClippings = pathname === '/clippings';

  // Books and Bio live on the homepage; Contact (the footer) exists on
  // every page, so it always scrolls locally.
  const A = ({
    hash,
    current,
    children,
  }: {
    hash: string;
    current?: 'true';
    children: string;
  }) =>
    onHome ? (
      <a href={`#${hash}`} aria-current={current}>
        {children}
      </a>
    ) : (
      <Link to={`/#${hash}`} viewTransition aria-current={current}>
        {children}
      </Link>
    );

  return (
    <header className="nav">
      <Link className="nav__brand" to="/" viewTransition>
        <img
          className="nav__lockup"
          src="/images/brand/name-lockup.png"
          alt="Andrew F. Sullivan"
          decoding="async"
        />
      </Link>
      <nav className="nav__links" aria-label="Site">
        {/* the current section keeps its underline */}
        <A hash="books" current={inBooks ? 'true' : undefined}>
          Books
        </A>
        <A hash="bio">Bio</A>
        <Link
          to="/clippings"
          viewTransition
          aria-current={onClippings ? 'page' : undefined}
        >
          Clippings
        </Link>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}
