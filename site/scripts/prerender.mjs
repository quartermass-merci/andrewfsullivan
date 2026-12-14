// Prerender: turns the single-page app into one real HTML file per route.
//
// Runs after `vite build` and `vite build --ssr src/entry-server.tsx`. For
// each route it renders the React tree to HTML and writes a page with its
// own <title>, meta description, canonical URL, Open Graph / Twitter tags
// and schema.org JSON-LD. It also writes sitemap.xml, robots.txt and a
// 404.html. Every description is copy that already exists on the site
// (the bio, each book's homepage blurb); nothing editorial is invented.
//
// vercel.json sets cleanUrls, so dist/books/the-marigold.html is served at
// /books/the-marigold.

import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SSR = join(ROOT, 'dist-server', 'entry-server.js');
const SITE = 'https://www.andrewfsullivan.com';

const { render, books, forthcoming, author } = await import(pathToFileURL(SSR).href);
const template = readFileSync(join(DIST, 'index.html'), 'utf8');

// ---------- helpers ----------
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Strip the site's light markdown ([text](url) links, *italics*) to text.
const plain = (s) =>
  String(s)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

// Trim to roughly what Google shows, ending on a word.
const clip = (s, n = 300) => {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…';
};

const abs = (p) => (p.startsWith('http') ? p : SITE + p);
const jsonld = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

// ---------- shared entities ----------
const bioText = plain(author.bio[0]);
const personId = `${SITE}/#author`;
const person = {
  '@type': 'Person',
  '@id': personId,
  name: author.name,
  url: SITE + '/',
  image: abs(author.headshot.src),
  description: bioText,
  homeLocation: { '@type': 'Place', name: 'Hamilton, Ontario, Canada' },
  sameAs: author.socials.map((s) => s.href),
};

const bookLd = (b) => ({
  '@type': 'Book',
  '@id': `${SITE}/books/${b.slug}#book`,
  name: b.title,
  url: `${SITE}/books/${b.slug}`,
  image: abs(b.cover),
  author: b.coAuthor
    ? [{ '@id': personId }, { '@type': 'Person', name: b.coAuthor }]
    : { '@id': personId },
  publisher: { '@type': 'Organization', name: b.publisher },
  ...(b.year ? { datePublished: b.year } : {}),
  ...(b.isbn ? { isbn: b.isbn } : {}),
  // Only what the site itself states: AWWE is a short story collection
  ...(b.kind === 'Stories' ? { genre: 'Short stories' } : {}),
  description: plain(b.blurb),
  ...(b.awards?.length ? { award: b.awards } : {}),
});

// Earth Filled with Blood: forthcoming, with a known date, ISBN and pages
const forthcomingLd = {
  '@type': 'Book',
  '@id': `${SITE}/#earth-filled-with-blood`,
  name: forthcoming.title,
  image: abs(forthcoming.cover),
  author: { '@id': personId },
  publisher: { '@type': 'Organization', name: forthcoming.publisher },
  datePublished: '2027-06-15',
  isbn: forthcoming.isbn,
  numberOfPages: forthcoming.pages,
  description: plain(forthcoming.blurb[0]),
  sameAs: forthcoming.preorder,
};

// ---------- routes ----------
const homeTitle = `${author.name} | Author of ${forthcoming.title} and The Marigold`;
const routes = [
  {
    path: '/',
    file: 'index.html',
    title: homeTitle,
    description: clip(bioText, 220),
    image: abs(forthcoming.cover),
    type: 'profile',
    ld: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE + '/', name: author.name },
        { '@type': 'ProfilePage', '@id': `${SITE}/#profile`, url: SITE + '/', mainEntity: { '@id': personId } },
        person,
        forthcomingLd,
        ...books.map(bookLd),
      ],
    },
  },
  ...books.map((b) => ({
    path: `/books/${b.slug}`,
    file: `books/${b.slug}.html`,
    title: `${b.title} by ${author.name}${b.coAuthor ? ` and ${b.coAuthor}` : ''}`,
    description: clip(plain(b.blurb), 220),
    image: abs(b.cover),
    type: 'book',
    ld: {
      '@context': 'https://schema.org',
      '@graph': [
        bookLd(b),
        person,
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: author.name, item: SITE + '/' },
            { '@type': 'ListItem', position: 2, name: b.title, item: `${SITE}/books/${b.slug}` },
          ],
        },
      ],
    },
  })),
  {
    path: '/clippings',
    file: 'clippings.html',
    title: `Interviews and Podcasts | ${author.name}`,
    description: `Interviews and podcast appearances with ${author.name}.`,
    image: abs(forthcoming.cover),
    type: 'website',
    ld: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      url: `${SITE}/clippings`,
      name: `Interviews and Podcasts | ${author.name}`,
      about: { '@id': personId },
    },
  },
];

// ---------- page writer ----------
function headFor(r) {
  const url = SITE + (r.path === '/' ? '/' : r.path);
  return [
    `<title>${esc(r.title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${esc(author.name)}" />`,
    `<meta property="og:type" content="${r.type}" />`,
    `<meta property="og:title" content="${esc(r.title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${r.image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(r.title)}" />`,
    `<meta name="twitter:description" content="${esc(r.description)}" />`,
    `<meta name="twitter:image" content="${r.image}" />`,
    jsonld(r.ld),
  ].join('\n    ');
}

function page(r, body, extraHead = '') {
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace('<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      `<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    ${headFor(r)}${extraHead}`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return html;
}

let count = 0;
for (const r of routes) {
  const body = render(r.path);
  const out = join(DIST, r.file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, page(r, body));
  count++;
}

// 404: the app shell, marked noindex, served by Vercel with a 404 status
writeFileSync(
  join(DIST, '404.html'),
  template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>Page not found | ${esc(author.name)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '<meta name="robots" content="noindex" />'),
);

// sitemap.xml + robots.txt
const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    routes
      .map((r) => `  <url><loc>${SITE}${r.path === '/' ? '/' : r.path}</loc><lastmod>${today}</lastmod></url>`)
      .join('\n') +
    `\n</urlset>\n`,
);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

rmSync(join(ROOT, 'dist-server'), { recursive: true, force: true });
console.log(`prerendered ${count} pages + 404.html, sitemap.xml, robots.txt`);
