// The release notes' controls that need JavaScript: each version's Copy link, the rail's mark
// on the version in view, and the menu of versions that takes the rail's place on narrow
// screens. Without JavaScript, the rail's links and each heading's link still go to a version.
(() => {

  for (const button of document.querySelectorAll('.copy-link')) {
    if (!navigator.clipboard) break;
    button.hidden = false;
    button.addEventListener('click', () => {
      const url = location.origin + location.pathname + '#' + button.dataset.version;
      navigator.clipboard.writeText(url).then(() => {
        button.textContent = 'Link copied';
        setTimeout(() => { button.textContent = 'Copy link'; }, 1600);
      }, () => {});
    });
  }

  const jump = document.querySelector('.release-jump');
  const menu = jump && jump.querySelector('select');
  if (menu) {
    jump.hidden = false;
    menu.addEventListener('change', () => { location.hash = menu.value; });
  }

  const links = document.querySelectorAll('.release-rail a[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const mark = version => {
    for (const link of links) link.toggleAttribute('aria-current', link.getAttribute('href') === '#' + version);
    if (menu) menu.value = version;
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) mark(entry.target.id);
  }, { rootMargin: '-15% 0px -75% 0px' });
  for (const release of document.querySelectorAll('.release')) observer.observe(release);
})();
