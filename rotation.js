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
        if (item.url) tile.firstElementChild.tabIndex = -1;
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
  const tile = document.createElement(item.url ? 'a' : 'div');
  tile.className = 'rotation-tile';
  if (item.url) tile.href = item.url;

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
  row.append(tile);
  return row;
}

async function refreshRotation() {
  if (!rotation.dataset.endpoint) return;

  const cards = [...rotation.querySelectorAll('[data-feed]')];
  for (const card of cards) {
    card.querySelector('[role="status"]').textContent = 'Loading…';
    card.querySelector('[role="status"]').hidden = false;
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

  for (const card of cards) {
    const status = card.querySelector('[role="status"]');
    const carousel = card.querySelector('.rotation-carousel');
    const feed = feeds?.[card.dataset.feed];
    const items = Array.isArray(feed) ? feed.slice(0, 10) : [];
    renderCarousels.get(carousel)(items, card.dataset.feed === 'films');
    status.hidden = !carousel.hidden;
    status.textContent = Array.isArray(feed) ? 'No recent activity yet.' : 'Activity is temporarily unavailable.';
  }
}

const renderCarousels = new Map([...rotation.querySelectorAll('.rotation-carousel')].map(carousel => [carousel, connectCarousel(carousel)]));
window.addEventListener('pageshow', refreshRotation);
