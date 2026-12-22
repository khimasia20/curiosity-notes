(() => {
  const vines = document.createElement('div');
  vines.className = 'vines';
  vines.setAttribute('aria-hidden', 'true');
  document.body.prepend(vines);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let previous = -1;
  function positionVines() {
    const progress = Math.max(0, Math.min(1, scrollY / (innerHeight * 1.35)));
    if (progress === previous) return;
    previous = progress;
    // Start gently, then clear the edges once the reader passes the opening.
    vines.style.setProperty('--progress', progress * progress);
  }

  function updateMotion() {
    if (reducedMotion.matches) {
      window.removeEventListener('scroll', positionVines);
      window.removeEventListener('resize', positionVines);
      vines.style.removeProperty('--progress');
      previous = -1;
    } else {
      window.addEventListener('scroll', positionVines, { passive: true });
      window.addEventListener('resize', positionVines);
      positionVines();
    }
  }

  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();
})();
