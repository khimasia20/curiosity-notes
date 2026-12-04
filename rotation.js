const rotation = document.querySelector('#rotation');

function connectCarousel(carousel) {
  const list = carousel.querySelector('ol');
  const buttons = [...carousel.querySelectorAll('[data-direction]')];

  function updateArrows() {
    const remaining = list.scrollWidth - list.clientWidth - list.scrollLeft;
    buttons[0].disabled = list.scrollLeft <= 1;
    buttons[1].disabled = remaining <= 1;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const tiles = list.children;
      if (tiles.length < 2) return;
      const step = tiles[1].offsetLeft - tiles[0].offsetLeft;
      list.scrollBy({
        left: step * Number(button.dataset.direction),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    });
  }
  list.addEventListener('scroll', updateArrows, { passive: true });
  new ResizeObserver(updateArrows).observe(list);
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
    const list = carousel.querySelector('ol');
    const feed = feeds?.[card.dataset.feed];
    const items = Array.isArray(feed) ? feed.slice(0, 10) : [];
    list.replaceChildren(...items.map(item => rotationTile(item, card.dataset.feed === 'films')));
    carousel.hidden = !items.length;
    status.hidden = !carousel.hidden;
    status.textContent = Array.isArray(feed) ? 'No recent activity yet.' : 'Activity is temporarily unavailable.';
  }
}

rotation.querySelectorAll('.rotation-carousel').forEach(connectCarousel);
window.addEventListener('pageshow', refreshRotation);
