const FILMS = 'https://letterboxd.com/khimasia_/rss/';
const STREAMS = 'https://api.stats.fm/api/v1/users/31inkfp72xvozh2pk7wntg5ptwtm/streams/recent';
const LIMIT = 4;

function field(xml, tag) {
  const raw = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]?.trim() ?? '';
  if (raw.startsWith('<![CDATA[') && raw.endsWith(']]>')) return raw.slice(9, -3).trim();
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  return raw.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, (entity, key) => {
    if (key in entities) return entities[key];
    const code = key.startsWith('#x') ? parseInt(key.slice(2), 16) : Number(key.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });
}

async function loadFilms() {
  const response = await fetch(FILMS, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('Letterboxd feed unavailable');
  const xml = await response.text();
  if (!/<rss\b/i.test(xml)) throw new Error('Expected an RSS feed');
  const films = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => ({
    title: field(item, 'letterboxd:filmTitle'),
    year: field(item, 'letterboxd:filmYear'),
    watched: field(item, 'letterboxd:watchedDate'),
  })).filter(film => film.title && film.watched);
  return films.sort((a, b) => b.watched.localeCompare(a.watched)).slice(0, LIMIT)
    .map(({ title, year }) => ({ title: year ? `${title} (${year})` : title }));
}

async function loadAlbums() {
  const response = await fetch(STREAMS, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('stats.fm feed unavailable');
  const { items } = await response.json();
  if (!Array.isArray(items)) throw new Error('Expected a list of streams');

  const albums = new Map();
  for (const { track } of items) {
    const album = track?.albums?.[0] ?? track?.album;
    if (!album?.name) continue;
    const key = album.id ?? album.name;
    if (!albums.has(key)) albums.set(key, { title: album.name });
    if (albums.size === LIMIT) break;
  }
  if (items.length && !albums.size) throw new Error('No album metadata in stream response');
  return [...albums.values()];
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
