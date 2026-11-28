(() => {
  const header = document.querySelector('.site-header');
  const menu = header.querySelector('.main-nav');
  const toggle = header.querySelector('.menu-toggle');
  const tours = menu.querySelector('.nav-tours');

  function setMenuOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    if (!open) tours.open = false;
  }

  if (!header.classList.contains('detail-header')) {
    const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 28);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  toggle.addEventListener('click', () => setMenuOpen(!menu.classList.contains('open')));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) setMenuOpen(false);
    else if (!tours.contains(event.target)) tours.open = false;
  });
  header.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (tours.open) {
      tours.open = false;
      tours.querySelector('summary').focus();
    } else if (menu.classList.contains('open')) {
      setMenuOpen(false);
      toggle.focus();
    }
  });
  window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenuOpen(false));
})();
