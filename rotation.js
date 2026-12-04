const rotation = document.querySelector('#rotation');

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
    const list = card.querySelector('ol');
    const items = feeds?.[card.dataset.feed];
    list.replaceChildren();
    list.hidden = !items?.length;
    status.hidden = !list.hidden;
    status.textContent = Array.isArray(items) ? 'No recent activity yet.' : 'Activity is temporarily unavailable.';
    for (const { title } of items?.slice(0, 4) ?? []) {
      const row = document.createElement('li');
      row.textContent = title;
      list.append(row);
    }
  }
}

window.addEventListener('pageshow', refreshRotation);
