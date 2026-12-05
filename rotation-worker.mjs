const FILMS = 'https://letterboxd.com/khimasia_/rss/';
const PROFILE_REVIEWS = 'https://letterboxd.com/khimasia_/reviews/';
const LIMIT = 10;
const TOP_ALBUMS = `https://api.stats.fm/api/v1/users/31inkfp72xvozh2pk7wntg5ptwtm/top/albums?range=weeks&limit=${LIMIT}`;
// Verified Spotify editions for releases whose stats.fm records omit a Spotify ID.
const SPOTIFY_ALBUM_IDS = {
  2320513: '6NZdnTrKIwCP2AgKtyWbaE', // Holy Roller
  63834549: '3M5cmrMP6IkqcrpHKOwO6e', // CTRL ESCAPE
  69779799: '3eHX7aYtV7VxxSZmWBEKPA', // Dream Fatigue
  70299304: '6xpcVVjSc8kUuddtdJtiY0', // HEELMATIC
};

function field(xml, tag) {
  const raw = xml.match(new RegExp(`<${tag}(?:\\s+[^>]*)?>([\\s\\S]*?)</${tag}>`))?.[1]?.trim() ?? '';
  if (raw.startsWith('<![CDATA[') && raw.endsWith(']]>')) return raw.slice(9, -3).trim();
  return decodeEntities(raw);
}

function decodeEntities(text) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  return text.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, (entity, key) => {
    if (key in entities) return entities[key];
    const code = key.startsWith('#x') ? parseInt(key.slice(2), 16) : Number(key.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });
}

function httpsUrl(value) {
  return typeof value === 'string' && value.startsWith('https://') ? value : null;
}

function letterboxdFilmUrl(link) {
  const slug = link.match(/^https:\/\/(?:www\.)?letterboxd\.com\/(?:[^/]+\/)?film\/([a-z0-9-]+)(?:\/|$)/i)?.[1];
  return slug ? `https://letterboxd.com/film/${slug}/` : null;
}

function memberReviewUrl(link) {
  const path = link.match(/^(?:https:\/\/letterboxd\.com)?(\/khimasia_\/film\/[a-z0-9-]+\/(?:\d+\/)?)$/i)?.[1];
  return path ? `https://letterboxd.com${path}` : null;
}

async function loadProfileReviews() {
  const response = await fetch(PROFILE_REVIEWS, { signal: AbortSignal.timeout(2500) });
  if (!response.ok) return [];
  const html = await response.text();
  return [...html.matchAll(/<h2\b[^>]*class="[^"]*\bprimaryname\b[^"]*"[^>]*>\s*<a\b[^>]*href="([^"]+)"/gi)]
    .map(([, link]) => memberReviewUrl(link)).filter(Boolean);
}

function spotifyAlbumUrl(album) {
  const catalogIds = album.externalIds?.spotify;
  const spotifyId = (Array.isArray(catalogIds) ? catalogIds.find(id => /^[a-zA-Z0-9]{22}$/.test(id)) : null)
    ?? SPOTIFY_ALBUM_IDS[album.id];
  return spotifyId ? `https://open.spotify.com/album/${spotifyId}` : null;
}

function filmEntry(item) {
  const description = field(item, 'description');
  const link = field(item, 'link');
  const image = description.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
  const rating = Number(field(item, 'letterboxd:memberRating'));
  return {
    title: field(item, 'letterboxd:filmTitle'),
    year: field(item, 'letterboxd:filmYear'),
    watched: field(item, 'letterboxd:watchedDate'),
    image: image ? httpsUrl(decodeEntities(image)) : null,
    rating: rating >= 0.5 && rating <= 5 ? rating : null,
    url: letterboxdFilmUrl(link),
    reviewUrl: /^letterboxd-review-\d+$/.test(field(item, 'guid')) ? memberReviewUrl(link) : null,
  };
}

async function loadFilms() {
  const [response, profileReviews] = await Promise.all([
    fetch(FILMS, { signal: AbortSignal.timeout(8000) }),
    loadProfileReviews().catch(() => []),
  ]);
  if (!response.ok) throw new Error('Letterboxd feed unavailable');
  const xml = await response.text();
  if (!/<rss\b/i.test(xml)) throw new Error('Expected an RSS feed');
  const entries = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => filmEntry(item));
  const reviews = new Map();
  for (const reviewUrl of [...profileReviews, ...entries.map(entry => entry.reviewUrl)].filter(Boolean)) {
    const filmUrl = letterboxdFilmUrl(reviewUrl);
    if (!reviews.has(filmUrl)) reviews.set(filmUrl, reviewUrl);
  }
  return entries.filter(film => film.title && film.watched).sort((a, b) => b.watched.localeCompare(a.watched))
    .slice(0, LIMIT).map(({ title, year, image, rating, url, reviewUrl }) => ({
      title, subtitle: year, image, rating, url, reviewUrl: reviewUrl ?? reviews.get(url) ?? null,
    }));
}

async function loadAlbums() {
  const response = await fetch(TOP_ALBUMS, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('stats.fm feed unavailable');
  const { items } = await response.json();
  if (!Array.isArray(items)) throw new Error('Expected a list of top albums');
  return items.filter(({ album }) => album?.name).slice(0, LIMIT).map(({ album }) => ({
    title: album.name,
    subtitle: (album.artists ?? []).map(artist => artist.name).filter(Boolean).join(', '),
    image: httpsUrl(album.image),
    url: spotifyAlbumUrl(album),
  }));
}

export default {
  async fetch(request) {
    if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
    const [films, albums] = await Promise.allSettled([loadFilms(), loadAlbums()]);
    return Response.json({ films: films.value ?? null, albums: albums.value ?? null }, {
      headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' },
    });
  },
};
