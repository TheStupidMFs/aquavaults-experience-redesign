// Shared by the five standalone pool mockups.
(() => {
  const dropdown = document.querySelector('.nav-dropdown');
  const trigger = dropdown.querySelector('.nav-dropdown-toggle');
  const drawer = document.getElementById('mobileDrawer');
  const overlay = document.getElementById('mobileOverlay');
  const hamburger = document.getElementById('mobileHamburger');
  const close = drawer.querySelector('.mobile-close');

  function showPages(open) {
    dropdown.classList.toggle('open', open);
    trigger.setAttribute('aria-expanded', String(open));
  }
  let hoverOnly = false;
  dropdown.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !dropdown.classList.contains('open')) {
      hoverOnly = true;
      showPages(true);
    }
  });
  dropdown.addEventListener('pointerleave', () => {
    if (!dropdown.contains(document.activeElement)) showPages(false);
  });
  trigger.addEventListener('click', () => {
    showPages(hoverOnly || !dropdown.classList.contains('open'));
    hoverOnly = false;
  });
  dropdown.addEventListener('focusout', event => {
    if (!dropdown.contains(event.relatedTarget)) showPages(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!dropdown.contains(event.target)) showPages(false);
  });

  function showDrawer(open) {
    const wasOpen = drawer.classList.contains('open');
    [drawer, overlay, hamburger].forEach(el => el.classList.toggle('open', open));
    drawer.inert = !open;
    hamburger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) close.focus({preventScroll:true});
    else if (wasOpen && hamburger.offsetWidth) hamburger.focus({preventScroll:true});
  }
  hamburger.addEventListener('click', () => showDrawer(true));
  overlay.addEventListener('click', () => showDrawer(false));
  drawer.addEventListener('click', event => {
    if (event.target.closest('a, .mobile-close')) showDrawer(false);
  });
  document.addEventListener('keydown', event => {
    if (drawer.classList.contains('open')) {
      if (event.key === 'Escape') showDrawer(false);
      if (event.key !== 'Tab') return;
      const links = drawer.querySelectorAll('a[href]');
      const last = links[links.length - 1];
      if (event.shiftKey && document.activeElement === close) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        close.focus();
      }
    } else if (event.key === 'Escape' && dropdown.classList.contains('open')) {
      showPages(false);
      trigger.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (!hamburger.offsetWidth && drawer.classList.contains('open')) showDrawer(false);
    if (!trigger.offsetWidth) showPages(false);
  });
})();
