import { useEffect } from 'react';
import Nav from '../components/Nav';
import AnimatedFooter from '../components/AnimatedFooter';
import Reveal from '../components/Reveal';
import BookSpotlight, { SPOT_TITLE_SIZES } from '../components/BookSpotlight';
import TitleArt from '../components/TitleArt';
import { author, italicsToHtml } from '../content/site';
import { books, forthcoming } from '../content/books';

export default function Home() {
  useEffect(() => {
    document.title =
      'Andrew F. Sullivan | Author of Earth Filled with Blood and The Marigold';
  }, []);

  return (
    <div className="home page">
      <Nav />

      <main>
        {/* ----- Hero: the mark alone, full bleed; the field moves behind
                  it and the only way on is down ----- */}
        <section className="hero" aria-label="Andrew F. Sullivan">
          <h1 className="hero__logo-wrap">
            <img
              className="hero__logo"
              src="/images/brand/hero-logo.png"
              alt="Andrew F. Sullivan"
              decoding="async"
              fetchPriority="high"
            />
          </h1>
          <a className="hero__enter" href="#books" aria-label="Enter — go to the books">
            <span className="hero__enter-label">Enter</span>
            <span className="hero__enter-arrow" aria-hidden="true">↓</span>
          </a>
        </section>

        {/* ----- Book module: each book as a full-width spotlight; no
                  section label — the spotlights carry themselves ----- */}
        <section className="wall" id="books" aria-label="Books">
          <div className="spot-list">
            {/* Forthcoming — final jacket, publisher copy, pre-order link */}
            <Reveal>
              <div
                className="spot spot--forthcoming"
                aria-label={`${forthcoming.title} — forthcoming`}
              >
                <div className="spot__media">
                  <span className="framed">
                    <img
                      src={forthcoming.cover}
                      alt={`${forthcoming.title} — cover`}
                      loading="eager"
                      decoding="async"
                    />
                  </span>
                </div>
                <div className="spot__text">
                  <h2 className="spot__title">
                    <TitleArt
                      art={forthcoming.titleArt}
                      alt={forthcoming.title}
                      sizes={SPOT_TITLE_SIZES}
                      eager
                    />
                  </h2>
                  <p className="spot__facts">
                    {forthcoming.pubDate}. {forthcoming.publisher}.
                  </p>
                  <a
                    className="spot__enter spot__preorder"
                    href={forthcoming.preorder}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="spot__enter-label">Pre-order</span>
                    <span className="spot__enter-arrow" aria-hidden="true">
                      →
                    </span>
                  </a>
                  {forthcoming.blurb.map((para) => (
                    <p
                      key={para.slice(0, 24)}
                      className="spot__blurb"
                      dangerouslySetInnerHTML={{ __html: italicsToHtml(para) }}
                    />
                  ))}
                  <p className="spot__meta">
                    {forthcoming.pages} pages. ISBN {forthcoming.isbn}.
                  </p>
                </div>
              </div>
            </Reveal>

            {books.map((book, i) => (
              <Reveal key={book.slug} delay={(i + 1) * 80}>
                <BookSpotlight book={book} index={i + 1} />
              </Reveal>
            ))}

          </div>
        </section>

        {/* ----- Bio (verbatim); no section label ----- */}
        <section className="bio" id="bio" aria-label="About Andrew F. Sullivan">
          <Reveal className="bio__portrait">
            <span className="framed">
              <img
                src={author.headshot.src}
                alt={author.headshot.alt}
                loading="lazy"
                decoding="async"
              />
            </span>
            <p className="bio__credit">{author.headshot.credit}</p>
          </Reveal>
          <Reveal delay={80}>
            {author.bio.map((para) => (
              <p
                key={para.slice(0, 24)}
                className="bio__text"
                dangerouslySetInnerHTML={{ __html: italicsToHtml(para) }}
              />
            ))}
          </Reveal>
        </section>
      </main>

      <AnimatedFooter />
    </div>
  );
}
