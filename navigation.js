(() => {
  const menu = document.getElementById('portfolio-menu');
  if (!menu) return;
  const header = menu.closest('header');
  const summary = menu.querySelector('summary');
  const compact = window.matchMedia('(max-width: 990px)');

  function closeMenu(restoreFocus = false) {
    if (!menu.open) return;
    menu.open = false;
    header.classList.remove('menu-expanded');
    if (restoreFocus) summary.focus();
  }

  menu.addEventListener('toggle', () => {
    header.classList.toggle('menu-expanded', menu.open && compact.matches);
  });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    closeMenu();
    if (!link.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({preventScroll:true});
    }
  });
  document.addEventListener('keydown', event => {
    if (!menu.open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
    }
  });
  // Leave keyboard users free to tab out of this nonmodal disclosure.
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('pointerdown', event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  compact.addEventListener('change', event => {
    if (event.matches) return;
    const focusedInMenu = menu.contains(document.activeElement);
    closeMenu();
    if (focusedInMenu) header.querySelector('.brand').focus();
  });
  window.addEventListener('pageshow', () => closeMenu());
})();
