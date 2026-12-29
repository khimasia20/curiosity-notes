const rotation = document.querySelector('#rotation');

function connectCarousel(carousel) {
  const list = carousel.querySelector('ol');
  const buttons = [...carousel.querySelectorAll('[data-direction]')];
  let itemCount = 0;
  let settleTimer;

  function offsetBetween(first, second) {
    return list.children[second].getBoundingClientRect().left - list.children[first].getBoundingClientRect().left;
  }

  function recenter() {
    if (itemCount < 2 || carousel.hidden) return;
    const period = offsetBetween(0, itemCount);
    if (period <= 0) return;
    const left = list.scrollLeft;
    // The copies look identical, so move back to the matching spot in the middle set.
    if (left < period - 1 || left >= 2 * period - 1) {
      const middle = ((left + 1) % period) + period - 1;
      list.scrollTo({ left: middle, behavior: 'instant' });
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (itemCount < 2) return;
      recenter();
      list.scrollBy({
        left: offsetBetween(0, 1) * Number(button.dataset.direction),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    });
  }
  list.addEventListener('scroll', () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(recenter, 150);
  }, { passive: true });

  return function setItems(items, isFilm) {
    clearTimeout(settleTimer);
    itemCount = items.length;
    const tiles = items.map(item => rotationTile(item, isFilm));
    if (itemCount > 1) {
      const copyTiles = () => items.map(item => {
        const tile = rotationTile(item, isFilm);
        tile.setAttribute('aria-hidden', 'true');
        for (const link of tile.querySelectorAll('a')) link.tabIndex = -1;
        return tile;
      });
      list.replaceChildren(...copyTiles(), ...tiles, ...copyTiles());
    } else {
      list.replaceChildren(...tiles);
    }
    carousel.hidden = itemCount === 0;
    for (const button of buttons) button.disabled = itemCount < 2;
    list.scrollTo({ left: itemCount > 1 ? offsetBetween(0, itemCount) : 0, behavior: 'instant' });
  };
}

function ratingStars(rating) {
  const stars = document.createElement('span');
  stars.className = 'rotation-stars';
  stars.setAttribute('role', 'img');
  stars.setAttribute('aria-label', `${rating} out of 5 stars`);
  stars.textContent = '★★★★★';
  stars.style.setProperty('--fill', `${rating * 20}%`);
  return stars;
}

function rotationTile(item, isFilm) {
  const row = document.createElement('li');
  const searchFallback = !isFilm && !item.url;
  const tile = document.createElement(item.url || searchFallback ? 'a' : 'div');
  tile.className = 'rotation-tile';
  if (item.url) tile.href = item.url;
  if (searchFallback) {
    tile.href = `https://open.spotify.com/search/${encodeURIComponent([item.title, item.subtitle].filter(Boolean).join(' '))}`;
    tile.setAttribute('aria-label', `Search Spotify for ${[item.title, item.subtitle].filter(Boolean).join(' by ')}`);
  }

  const artwork = document.createElement('div');
  artwork.className = 'rotation-artwork';
  if (item.image) {
    const image = document.createElement('img');
    image.alt = '';
    image.src = item.image;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => image.remove(), { once: true });
    artwork.append(image);
  }
  tile.append(artwork);

  if (isFilm) {
    if (Number.isFinite(item.rating)) {
      tile.append(ratingStars(item.rating));
    } else {
      const unrated = document.createElement('span');
      unrated.className = 'rotation-meta';
      unrated.textContent = 'Unrated';
      tile.append(unrated);
    }
  }

  const title = document.createElement('strong');
  title.textContent = item.title;
  tile.append(title);
  if (item.subtitle) {
    const subtitle = document.createElement('span');
    subtitle.className = 'rotation-meta';
    subtitle.textContent = item.subtitle;
    tile.append(subtitle);
  }
  if (searchFallback) {
    const search = document.createElement('span');
    search.className = 'rotation-search';
    search.textContent = 'Search Spotify ↗';
    tile.append(search);
  }
  row.append(tile);
  if (isFilm && item.reviewUrl) {
    const review = document.createElement('a');
    review.className = 'rotation-review';
    review.href = item.reviewUrl;
    review.textContent = 'My Review';
    review.setAttribute('aria-label', `My Review of ${item.title}`);
    row.append(review);
  }
  return row;
}

function connectRotationCard(card) {
  const carousel = card.querySelector('.rotation-carousel');
  const browse = card.querySelector('.rotation-browse');
  const toggle = card.querySelector('.rotation-view');
  const jump = card.querySelector('.rotation-jump');
  const isFilm = card.dataset.feed === 'films';
  const category = isFilm ? 'films' : 'albums';
  const renderCarousel = connectCarousel(carousel);
  let items = [];

  function showBrowse(show) {
    browse.replaceChildren(...(show ? items.map(item => rotationTile(item, isFilm)) : []));
    browse.hidden = !show;
    if (jump) jump.hidden = !show;
    carousel.hidden = show || !items.length;
    toggle.hidden = items.length <= 4;
    toggle.setAttribute('aria-expanded', String(show));
    toggle.textContent = show ? 'Carousel view' : `See all ${items.length}`;
    toggle.setAttribute('aria-label', show ? `Carousel view for ${category}` : `See all ${items.length} ${category}`);
  }

  toggle.addEventListener('click', () => showBrowse(browse.hidden));
  return newItems => {
    items = newItems;
    const keepBrowseOpen = !browse.hidden && items.length > 4;
    renderCarousel(items, isFilm);
    showBrowse(keepBrowseOpen);
  };
}

function hasVisibleCards(card) {
  return !!card.querySelector('.rotation-carousel:not([hidden]), .rotation-browse:not([hidden])');
}

async function refreshRotation() {
  if (!rotation.dataset.endpoint) return;

  for (const card of renderCards.keys()) {
    if (hasVisibleCards(card)) continue;
    const skeleton = card.querySelector('.rotation-skeleton');
    const status = card.querySelector('[role="status"]');
    skeleton.replaceChildren(...Array.from({ length: 4 }, () => {
      const placeholder = document.createElement('div');
      placeholder.className = 'rotation-placeholder';
      const artwork = document.createElement('div');
      artwork.className = 'rotation-artwork';
      placeholder.append(artwork);
      return placeholder;
    }));
    card.setAttribute('data-loading', '');
    skeleton.hidden = false;
    status.hidden = false;
    status.textContent = card.dataset.feed === 'films' ? 'Loading recent films…' : 'Loading top albums…';
  }

  let feeds;
  try {
    const response = await fetch(rotation.dataset.endpoint, {
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });
    if (response.ok) feeds = await response.json();
  } catch {
    // The profile links remain available if the feed cannot be loaded.
  }

  for (const [card, render] of renderCards) {
    const status = card.querySelector('[role="status"]');
    const feed = feeds?.[card.dataset.feed];
    const items = Array.isArray(feed) ? feed.slice(0, 10) : [];
    if (!Array.isArray(feed) && hasVisibleCards(card)) continue;
    render(items);
    card.querySelector('.rotation-skeleton').hidden = true;
    status.hidden = items.length > 0;
    card.removeAttribute('data-loading');
    if (!status.hidden) {
      status.textContent = card.dataset.feed === 'films'
        ? (Array.isArray(feed) ? 'No recent films in the diary yet.' : 'Recent films couldn’t load. You can still visit the diary below.')
        : (Array.isArray(feed) ? 'No albums ranked in the past four weeks yet.' : 'Top albums couldn’t load. You can still visit the profile below.');
    }
  }
}

const renderCards = new Map([...rotation.querySelectorAll('[data-feed]')].map(card => [card, connectRotationCard(card)]));
refreshRotation();
window.addEventListener('pageshow', event => {
  if (event.persisted) refreshRotation();
});
