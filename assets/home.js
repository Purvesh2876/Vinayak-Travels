(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 820px)');
  const IMG = document.body.dataset.img;   // the site's image folder, relative to this page
  const wa = text => 'https://wa.me/919375066266?text=' + encodeURIComponent('Namaste Vinayak Travels, ' + text);
  const icon = '<svg class="icon" aria-hidden="true"><use href="#wa"></use></svg>';
  const MONTHS = ['December', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November'];
  const options = (el, list) => { el.innerHTML = list.map(x => `<option>${x}</option>`).join(''); };

  /* The window and the planner are one control */
  const SERVICES = {
    holidays: ['Holiday from Ahmedabad to', 'Kashmir, Kerala, Goa…', 'a holiday package'],
    pilgrimage: ['Yatra from Ahmedabad to', 'Char Dham, Dwarka, Kashi…', 'a pilgrimage package'],
    flights: ['Flying from Ahmedabad to', 'Delhi, Goa, Dubai…', 'flight tickets from Ahmedabad'],
    vehicles: ['A vehicle from Ahmedabad to', 'The airport, Somnath, Udaipur…', 'a vehicle on hire'],
    hotels: ['A hotel in', 'Udaipur, Goa, Somnath…', 'a hotel room']
  };
  const ORDER = ['flights', 'vehicles', 'holidays', 'hotels', 'pilgrimage'];
  const win = $('#window'), planner = $('#planner'), tabs = $$('.tab'), where = $('#where'), when = $('#when'), pax = $('#pax');
  let current = 'flights', timers = [], held = false;

  options(when, ['Flexible', ...MONTHS]);
  options(pax, ['1 person', '2 people', '3 to 5 people', '6 to 10 people', 'More than 10']);
  pax.selectedIndex = 1;

  function link() {
    const to = where.value.trim();
    $('#go').href = wa(`I need ${SERVICES[current][2]}${to ? (current === 'hotels' ? ' in ' : ' to ') + to : ''}. When: ${when.value}. Travellers: ${pax.value}. Please share the options and price.`);
  }
  function load(key) {
    $$(`.s-${key} img[data-pic]${key === 'vehicles' ? ', .mirror img[data-pic]' : ''}`, win).forEach(img => {
      const p = img.dataset.pic;
      img.sizes = '(max-width:820px) 62vw, 440px';
      img.srcset = `${IMG}${p}-h480.webp 480w, ${IMG}${p}-h760.webp 760w`;
      img.removeAttribute('data-pic');
    });
  }
  function choose(key) {
    if (key === current) return;
    current = key;
    tabs.forEach(t => { t.classList.toggle('on', t.dataset.k === key); t.setAttribute('aria-pressed', t.dataset.k === key); });
    $('#whereLabel').textContent = SERVICES[key][0];
    where.placeholder = SERVICES[key][1];
    link();
    load(key);
    timers.forEach(clearTimeout);
    if (still) { win.dataset.scene = key; return; }
    // close what is open, change shape, open the new one in its own way
    win.classList.add('shut');
    timers = [setTimeout(() => { win.dataset.scene = key; }, 520), setTimeout(() => win.classList.remove('shut'), 1080)];
  }
  function hold(on) {
    held = on;
    planner.classList.toggle('paused', on);
    const b = $('#pause');
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', on ? 'Play the changing window' : 'Pause the changing window');
    $('#pauseIcon').setAttribute('d', on ? 'M8 5l11 7-11 7z' : 'M7 5h3v14H7zM14 5h3v14h-3z');
  }
  tabs.forEach(t => {
    t.addEventListener('pointerenter', () => load(t.dataset.k));
    t.addEventListener('click', () => { hold(true); choose(t.dataset.k); });
    t.addEventListener('animationend', e => { if (e.animationName === 'progress' && !held) choose(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]); });
  });
  $('#pause').addEventListener('click', () => hold(!held));
  [where, when, pax].forEach(el => {
    el.addEventListener('focus', () => hold(true));
    el.addEventListener('input', link);
    el.addEventListener('change', link);
  });
  link();

  /* Moving your head at a real window changes what you see */
  if (!still && matchMedia('(pointer: fine)').matches) {
    const tilt = $('#tilt'), views = $$('.view', win), hero = $('#home');
    let queued = false, px = 0, py = 0;
    hero.addEventListener('pointermove', e => {
      px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        tilt.style.transform = `rotateY(${px * 9}deg) rotateX(${-py * 6}deg)`;
        views.forEach(v => { v.style.transform = `translate(${-px * 22}px,${-py * 18}px)`; });
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tilt.style.transform = ''; views.forEach(v => { v.style.transform = ''; }); });
  }

  /* Packages */
  // Built from src/data/packages.js: [name, image, route, page, nights and days]
  const TOURS = window.VT_TOURS;
  const orb = $('#orb'), cardsBox = $('#cards'), RAD = 180 / Math.PI / 2200;
  let list, cards, loop, pos = 0, at = 0, cw = 0, swap = 0, moved = false, shown = '';
  const wrap = d => { const n = list.length; return loop ? d - Math.round(d / n) * n : d; };
  const index = v => { const n = list.length; return loop ? ((Math.round(v) % n) + n) % n : Math.min(n - 1, Math.max(0, Math.round(v))); };

  function arrange() {
    cards.forEach((c, i) => {
      const d = wrap(i - pos), a = Math.abs(d), far = a > 3.4;
      // the middle window is full size, so the first step along the path is a little longer
      const along = Math.min(a, 1) * (cw * .91 + 22) + Math.max(0, a - 1) * (cw * .82 + 22);
      const jump = c.last !== undefined && Math.abs(d - c.last) > list.length / 2;
      c.last = d;
      if (jump) c.el.style.transition = 'none';
      c.el.style.transform = `rotate(${Math.sign(d) * along * RAD}deg)`;
      c.el.style.opacity = far ? 0 : 1;
      c.el.style.visibility = far ? 'hidden' : '';
      c.el.style.zIndex = 10 - Math.min(9, Math.round(a));
      c.el.style.setProperty('--n', Math.min(4, Math.round(a)));
      c.inner.style.transform = `scale(${1 - Math.min(a, 1) * .18})`;
      c.el.classList.toggle('mid', a < .5);
      if (jump) { void c.el.offsetWidth; c.el.style.transition = ''; }
      if (!far && !c.img.hasAttribute('src')) {
        c.img.sizes = '(max-width:820px) 72vw, 440px';
        c.img.srcset = `${IMG}${list[i][1]}-p440.webp 440w, ${IMG}${list[i][1]}-p760.webp 760w`;
        c.img.src = `${IMG}${list[i][1]}-p440.webp`;
      }
    });
    const i = index(pos), [name, , route, page, length] = list[i];
    if (shown === name) return;
    if (shown && !still) $('#dName').animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.16,1,.3,1)' });
    shown = name;
    $('#dName').textContent = name; $('#dRoute').textContent = route; $('#dMeta').textContent = length + ' · Price on request';
    $('#dView').href = page;
    $('#dAsk').href = wa(`I am interested in the ${name} tour. Please share the itinerary, dates and price.`);
    $('#trail').style.transform = `translateX(${list.length > 1 ? i / (list.length - 1) * 100 : 0}%)`;
    $('#prev').disabled = !loop && i === 0;
    $('#next').disabled = !loop && i === list.length - 1;
  }
  function go(to) {
    at = loop ? Math.round(to) : index(to);
    pos = at;
    arrange();
  }
  function draw(key) {
    list = TOURS[key];
    loop = list.length >= 9;   // long lists go round and round; short ones sit centred with every card in view
    at = pos = loop ? 0 : Math.floor((list.length - 1) / 2);
    cardsBox.innerHTML = list.map(([name]) => `<button class="card" aria-label="Show ${name}"><span class="card-in"><img width="440" height="373" loading="lazy" decoding="async" draggable="false" alt=""><span class="label" aria-hidden="true">${name}</span><i class="lid"></i></span></button>`).join('');
    cards = $$('.card', cardsBox).map(el => ({ el, inner: el.firstElementChild, img: $('img', el) }));
    cards.forEach((c, i) => c.el.addEventListener('click', e => { if (moved && e.detail) return; go(at + wrap(i - at)); }));
    cw = cards[0].el.offsetWidth;
    shown = '';
    orb.classList.add('dragging');   // place without animating
    arrange();
    void orb.offsetWidth;
    orb.classList.remove('dragging');
  }
  function lift() {
    if (still) return;
    orb.classList.remove('lift');
    void orb.offsetWidth;
    orb.classList.add('lift');
  }
  $$('#filters button').forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('on')) return;
    $$('#filters button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    clearTimeout(swap);
    const change = () => { draw(b.dataset.k); orb.classList.remove('closing'); lift(); };
    if (still) return change();
    orb.classList.remove('lift');
    orb.classList.add('closing');
    swap = setTimeout(change, 360);
  }));

  // drag and swipe follow the finger along the curve, then settle on the nearest window
  let drag = null;
  orb.addEventListener('pointerdown', e => {
    moved = false;
    if (e.button === 0) drag = { x: e.clientX, from: at, t: e.timeStamp, id: e.pointerId };
  });
  orb.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!moved) {
      if (Math.abs(dx) < 7) return;
      moved = true;
      orb.classList.add('dragging');
      orb.setPointerCapture(e.pointerId);
    }
    const p = drag.from - dx / (cw * .91 + 22);
    pos = loop ? p : Math.min(list.length - .65, Math.max(-.35, p));
    arrange();
  });
  const release = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, quick = e.timeStamp - drag.t < 350, from = drag.from;
    drag = null;
    if (!moved) return;
    orb.classList.remove('dragging');
    let to = Math.round(pos);
    if (e.type === 'pointerup' && quick && Math.abs(dx) > 28 && to === from) to = from - Math.sign(dx);
    go(to);
  };
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, release));
  orb.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(at + (e.key === 'ArrowRight' ? 1 : -1));
    cards[index(at)].el.focus({ preventScroll: true });
  });
  $('#prev').addEventListener('click', () => go(at - 1));
  $('#next').addEventListener('click', () => go(at + 1));
  addEventListener('resize', () => { cw = cards[0].el.offsetWidth; arrange(); });
  draw('india');

  /* Pilgrimage */
  const YATRA = window.VT_YATRA;   // [Gujarati name, English name, image, focus, page]
  $('#panels').innerHTML = YATRA.map(([gu, en, img, pos, page], i) => `<a class="panel${i ? '' : ' on'}" href="${page}"><img src="${IMG}${img}-p440.webp" srcset="${IMG}${img}-p440.webp 440w, ${IMG}${img}-p760.webp 760w" sizes="(max-width:820px) 76vw, 420px" style="object-position:${pos}" width="440" height="373" loading="lazy" decoding="async" alt=""><span><b lang="gu">${gu}</b><small>${en}</small><em>View the yatra →</em></span></a>`).join('');
  const panels = $$('.panel');
  panels.forEach(p => ['pointerenter', 'focus'].forEach(ev => p.addEventListener(ev, () => panels.forEach(x => x.classList.toggle('on', x === p)))));

  /* Tickets: AMD is Ahmedabad's airport code, GJ 01 its vehicle registration code */
  const TICKETS = [
    ['Boarding pass', 'AMD', 'Ahmedabad to anywhere, in India or abroad.', 'Flight', 'flight tickets from Ahmedabad'],
    ['Vehicle on hire', 'GJ 01', 'Cars, Tempo Travellers and coaches, from Ahmedabad.', 'Vehicle', 'a vehicle on hire'],
    ['Room key', '101', 'A good room, close to where you need to be.', 'Hotel', 'a hotel room']
  ];
  $('#deck').innerHTML = TICKETS.map(([kind, code, text, stub, need]) => `<a class="ticket" target="_blank" rel="noopener" href="${wa(`I need ${need}. Please share the options.`)}"><span><span class="kind">${kind}</span><span class="code">${code}</span><span class="fine">${text}</span></span><span class="stub"><span class="turned">Book ${stub}</span>${icon}</span></a>`).join('');

  /* Sentence */
  options($('#fWhat'), ['a holiday package', 'a pilgrimage package', 'flight tickets', 'a hotel room', 'a vehicle on hire', 'some advice']);
  options($('#fWhen'), ['any month', ...MONTHS]);
  options($('#fWho'), ['1 person', '2 people', '3 to 5 people', '6 to 10 people', 'more than 10']);
  $('#fWho').selectedIndex = 1;
  const write = () => {
    const n = $('#fName').value.trim(), p = $('#fWhere').value.trim();
    $('#send').href = wa(`${n ? `I am ${n}. ` : ''}I need ${$('#fWhat').value}${p ? ' for ' + p : ''} in ${$('#fWhen').value}, for ${$('#fWho').value}. Please share the options and price.`);
  };
  $$('.letter input, .letter select').forEach(el => { el.addEventListener('input', write); el.addEventListener('change', write); });
  write();

  // menu, sticky header and the floating WhatsApp button live in site.js

  new IntersectionObserver(([e]) => planner.classList.toggle('paused', held || !e.isIntersecting)).observe(win);

  if (!still) {
    const once = (el, fn, threshold) => {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold });
      io.observe(el);
    };
    // the ring is parked two windows along and rolls into place as it arrives
    orb.classList.add('dragging'); pos = at = 2; arrange(); void orb.offsetWidth; orb.classList.remove('dragging');
    once(orb, () => { if (!moved && at === 2 && loop) go(0); }, .45);
    once($('#deck'), () => $$('.ticket').forEach((t, i) => t.animate(
      [{ transform: `translateX(${(1 - i) * 55}%) rotate(${(i - 1) * 8}deg)` }, { transform: 'none' }],
      { duration: 1300, easing: 'cubic-bezier(.16,1,.3,1)' })), .3);
    // the window begins to change only after the page has fully settled
    const start = () => setTimeout(() => planner.classList.add('cycling'), 1800);
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  }

  /* Vehicle on hire: seats fill up in the coach, and the number chooses the vehicle */
  const FLEET = window.VT_FLEET, bus = $('#bus');
  if (bus && FLEET) {
    const byCount = n => (n <= 4 ? 'sedan' : n <= 7 ? 'suv' : n <= 26 ? 'tempo' : 'coach');
    const imgs = $$('.ride-photo img'), chips = $$('.chip'), places = $$('i', bus);
    let count = places.filter(s => s.classList.contains('sit')).length;
    const show = (n, key) => {
      count = n = Math.max(1, Math.min(50, n));
      const f = FLEET.find(x => x.key === (key || byCount(n)));
      $('#rCount').textContent = n;
      places.forEach(s => s.classList.toggle('sit', +s.dataset.n <= n));
      imgs.forEach((im, i) => im.classList.toggle('on', FLEET[i].key === f.key));
      chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.key === f.key));
      const changed = $('#rName').textContent !== f.name;
      $('#rName').textContent = f.name; $('#rSeats').textContent = f.seats; $('#rModels').textContent = f.models.join(' · ');
      $('#rAskText').textContent = `Ask for ${f.ask}`;
      $('#rAsk').href = wa(`I need ${f.ask} on hire for ${n} ${n === 1 ? 'person' : 'people'}. Please share the options and price.`);
      if (changed && !still) $('#rName').animate([{ transform: 'translateY(30%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
    // tap a seat, or slide a finger or mouse across the coach
    const pick = e => {
      const seat = document.elementFromPoint(e.clientX, e.clientY);
      if (seat && seat.parentNode === bus && seat.dataset.n && +seat.dataset.n !== count) show(+seat.dataset.n);
    };
    let held = false;
    bus.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { held = true; pick(e); } else held = true; });
    bus.addEventListener('pointermove', e => { if (held) pick(e); });
    bus.addEventListener('click', pick);
    ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { held = false; }));
    $('#minus').addEventListener('click', () => show(count - 1));
    $('#plus').addEventListener('click', () => show(count + 1));
    chips.forEach(c => c.addEventListener('click', () => {
      const f = FLEET.find(x => x.key === c.dataset.key);
      show(f.pick, f.key);
    }));
    // the first passengers take their seats as the section arrives
    if (!still) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        places.slice(0, count).forEach((s, i) => s.animate(
          [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.04)', opacity: 1 }],
          { duration: 600, delay: 250 + i * 130, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
        $('.ride-plate').animate([{ transform: 'rotate(-9deg) translateY(-18px)' }, { transform: 'rotate(-1.2deg)' }],
          { duration: 900, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      }, { threshold: .35 });
      io.observe($('.ride-stage'));
    }
  }
})();
