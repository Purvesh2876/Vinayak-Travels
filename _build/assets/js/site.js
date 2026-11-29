/* Shared by every page: phone menu, sticky header, floating WhatsApp button. */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const menu = $('#menu'), burger = $('#burger');
  const setMenu = open => {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open);
    (open ? $('#closeMenu') : burger).focus();
  };
  burger.addEventListener('click', () => setMenu(true));
  $('#closeMenu').addEventListener('click', () => setMenu(false));
  $$('a', menu).forEach(a => a.addEventListener('click', () => { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  // Observers only: nothing runs on scroll.
  const header = $('#top'), sentinel = document.createElement('i');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:30px;pointer-events:none';
  document.body.append(sentinel);
  new IntersectionObserver(([e]) => header.classList.toggle('stuck', !e.isIntersecting)).observe(sentinel);

  // The floating button steps aside wherever a section already has its own WhatsApp button.
  const fab = $('#fab'), seen = new Map();
  const watch = new IntersectionObserver(es => {
    es.forEach(e => seen.set(e.target, e.isIntersecting));
    fab.classList.toggle('off', [...seen.values()].some(Boolean));
  });
  const phone = matchMedia('(max-width: 820px)').matches;
  $$('[data-fab-hide]').forEach(el => { if (el.dataset.fabHide !== 'phone' || phone) watch.observe(el); });
})();
