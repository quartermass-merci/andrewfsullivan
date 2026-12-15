import { type CSSProperties } from 'react';
import { books, type Book } from '../content/books';
import { interviews, podcasts, type PressGroupData } from '../content/press';

/**
 * Interviews and podcast appearances, filed as two groups (interviews first).
 * Each entry links out. Set like the review walls on each book page: plain
 * columns with hairline rules, no containers. The headline comes first, like
 * a quote; beneath it the outlet in the wordmark Didone, then the facts in
 * muted italic after a comma, like a reviewer's role.
 * No tracked caps, no dashes. This replaced the taped sticky-note wall
 * (EvidenceWall) on PK's note, Dec 2026.
 */

type Kind = 'interview' | 'podcast';
type Entry = {
  url: string;
  outlet: string;
  title: string;
  date?: string;
  book: Book;
};

function flatten(src: PressGroupData[]): Entry[] {
  const out: Entry[] = [];
  for (const book of books) {
    const items = src.find((g) => g.slug === book.slug)?.items ?? [];
    for (const it of items) out.push({ ...it, book });
  }
  return out;
}

function Group({ entries, kind }: { entries: Entry[]; kind: Kind }) {
  const noun = kind === 'podcast' ? 'Podcast' : 'Interview';
  return (
    <ul className="clist">
      {entries.map((c) => (
        <li key={c.url} className="clist__item">
          <a
            className="clist__link"
            href={c.url}
            target="_blank"
            rel="noopener noreferrer"
            style={
              {
                '--bk-accent': c.book.theme.accent,
                '--bk-accent-text': c.book.theme.accentText ?? c.book.theme.accent,
              } as CSSProperties
            }
          >
            <span className="clist__title">{c.title}</span>
            <span className="clist__source">
              {c.outlet}
              <span className="clist__meta">
                {`, ${noun}, `}
                <em>{c.book.title}</em>
                {c.date ? `, ${c.date}` : ''}
                <span className="clist__go" aria-hidden="true">
                  {' '}
                  ↗
                </span>
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function ClippingsList() {
  return (
    <div className="clippings">
      <section className="clippings__group" aria-label="Interviews">
        <Group entries={flatten(interviews)} kind="interview" />
      </section>
      <section className="clippings__group" aria-label="Podcasts">
        <Group entries={flatten(podcasts)} kind="podcast" />
      </section>
    </div>
  );
}
