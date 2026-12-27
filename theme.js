(function () {
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let saved = null;
  try { saved = localStorage.getItem('curiosity-theme'); } catch (_) {}
  if (saved !== 'dark' && saved !== 'light') saved = null;
  function apply() {
    const dark = saved ? saved === 'dark' : preference.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    const button = document.querySelector('.theme-toggle');
    if (button) {
      button.textContent = dark ? '☀ Light' : '☾ Dark';
      button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }
  apply();
  preference.addEventListener('change', () => { if (!saved) apply(); });
  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('.site-header nav');
    if (!nav) return;
    const button = document.createElement('button');
    button.className = 'theme-toggle';
    button.type = 'button';
    button.addEventListener('click', () => {
      saved = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('curiosity-theme', saved); } catch (_) {}
      apply();
    });
    nav.append(button);
    apply();
  });
})();
