import { useEffect } from 'react';
import Nav from '../components/Nav';
import AnimatedFooter from '../components/AnimatedFooter';
import ClippingsList from '../components/ClippingsList';

export default function Clippings() {
  useEffect(() => {
    document.title = 'Interviews and Podcasts | Andrew F. Sullivan';
  }, []);

  return (
    <div className="press page">
      <Nav />

      <main className="press__main">
        {/* No visible title (PK, Dec 2026); heading kept for screen readers */}
        <h1 className="sr-only">
          Interviews and podcast appearances
        </h1>
        <ClippingsList />
      </main>

      <AnimatedFooter />
    </div>
  );
}
