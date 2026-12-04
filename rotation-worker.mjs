const FILMS = 'https://letterboxd.com/khimasia_/rss/';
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
  const raw = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]?.trim() ?? '';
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

function spotifyAlbumUrl(album) {
  const catalogIds = album.externalIds?.spotify;
  const spotifyId = (Array.isArray(catalogIds) ? catalogIds.find(id => /^[a-zA-Z0-9]{22}$/.test(id)) : null)
    ?? SPOTIFY_ALBUM_IDS[album.id];
  return spotifyId ? `https://open.spotify.com/album/${spotifyId}` : null;
}

function filmEntry(item) {
  const description = field(item, 'description');
  const image = description.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
  const rating = Number(field(item, 'letterboxd:memberRating'));
  return {
    title: field(item, 'letterboxd:filmTitle'),
    year: field(item, 'letterboxd:filmYear'),
    watched: field(item, 'letterboxd:watchedDate'),
    image: image ? httpsUrl(decodeEntities(image)) : null,
    rating: rating >= 0.5 && rating <= 5 ? rating : null,
    url: letterboxdFilmUrl(field(item, 'link')),
  };
}

async function loadFilms() {
  const response = await fetch(FILMS, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('Letterboxd feed unavailable');
  const xml = await response.text();
  if (!/<rss\b/i.test(xml)) throw new Error('Expected an RSS feed');
  const films = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map(([, item]) => filmEntry(item)).filter(film => film.title && film.watched);
  return films.sort((a, b) => b.watched.localeCompare(a.watched)).slice(0, LIMIT)
    .map(({ title, year, image, rating, url }) => ({ title, subtitle: year, image, rating, url }));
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
