import { type CSSProperties } from 'react';

/** A book's title lettering from its jacket (supplied by PK, Dec 2026),
 *  trimmed to the ink and served at two widths from public/images/titles/. */
export type TitleArtData = {
  /** path without the -900.webp / -1800.webp suffix */
  src: string;
  /** trimmed pixel size of the original art, for the aspect ratio */
  width: number;
  height: number;
};

/**
 * Sizes every title by the square root of its aspect ratio, so a wide
 * two-line banner (All We Want is Everything) and a near-square block
 * (WASTE) carry about the same visual weight. The page sets the base
 * size through `--title-base`; `--title-k` is this title's multiplier.
 */
export default function TitleArt({
  art,
  alt,
  eager = false,
  sizes,
}: {
  art: TitleArtData;
  alt: string;
  eager?: boolean;
  sizes: string;
}) {
  const k = Math.sqrt(art.width / art.height).toFixed(3);
  return (
    <img
      className="title-art"
      src={`${art.src}-900.webp`}
      srcSet={`${art.src}-900.webp 900w, ${art.src}-1800.webp 1800w`}
      sizes={sizes}
      width={art.width}
      height={art.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      style={{ '--title-k': k } as CSSProperties}
    />
  );
}
