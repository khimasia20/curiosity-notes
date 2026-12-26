(() => {
  const destinations = {
    '#posts': 'posts/',
    '#about': 'about/',
    '#projects': 'projects/',
    '#what-makes-a-hit-song': 'projects/#what-makes-a-hit-song',
    '#spy-wheel-research': 'projects/#spy-wheel-research',
  };
  function followOldLink() {
    const destination = destinations[location.hash];
    if (destination) location.replace(destination);
  }
  window.addEventListener('hashchange', followOldLink);
  followOldLink();
})();
