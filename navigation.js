(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  let anchorY = Math.max(0, window.scrollY);

  window.addEventListener('scroll', () => {
    const y = Math.max(0, window.scrollY);
    if (y <= header.offsetHeight) {
      header.classList.remove('is-hidden');
      anchorY = y;
    } else if (Math.abs(y - anchorY) >= 8) {
      if (y > anchorY && !header.contains(document.activeElement)) {
        header.classList.add('is-hidden');
      } else if (y < anchorY) {
        header.classList.remove('is-hidden');
      }
      anchorY = y;
    }
  }, { passive: true });

  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  window.addEventListener('pageshow', () => {
    anchorY = Math.max(0, window.scrollY);
    header.classList.remove('is-hidden');
  });
})();
