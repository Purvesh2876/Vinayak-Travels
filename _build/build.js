// Builds the whole website as plain HTML, CSS and JS.
//
//   npm run build      writes the finished site into the repository root, which GitHub Pages
//                      publishes at https://travelvinayak.com
//
// The same layout as our other sites: finished HTML at the root, the build in _build/
// (GitHub Pages does not publish folders whose names start with "_").
// Every page lives at /<name>/index.html, so addresses work without ".html".
// Links are relative, so the site works on its own domain or in any sub-folder.

const fs = require('fs');
const path = require('path');
const packages = require('./data/packages');
const site = require('./data/site');
const credits = require('./data/photo-credits.json');

const SRC = __dirname;
const OUT = path.resolve(SRC, '..', process.env.OUT || '.');
const SITE_URL = (process.env.SITE_URL || 'https://travelvinayak.com').replace(/\/$/, '');
const VERSION = Date.now().toString(36);   // fresh CSS and JS after every build

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = text => `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent('Namaste Vinayak Travels, ' + text)}`;
const icon = '<svg class="icon" aria-hidden="true"><use href="#wa"></use></svg>';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CATEGORY = { india: 'India holidays', pilgrimage: 'Pilgrimage', international: 'International' };
const length = p => `${p.nights} nights · ${p.days} days`;
const months = p => (p.dates ? Object.keys(p.dates) : []);
const monthsText = p => {
  const m = months(p).map(x => x.slice(0, 3));
  return m.length ? (m.length > 2 ? `${m[0]} to ${m[m.length - 1]}` : m.join(' and ')) : 'On request';
};

// ---------- shared page frame ----------
const NAV = [['', 'Home'], ['about/', 'About Us'], ['services/', 'Services'], ['tour-packages/', 'Tour Packages'], ['vehicle-on-hire/', 'Vehicle on Hire'], ['contact/', 'Contact Us']];

function page({ file, title, description, body, current = '', scripts = '', preload = '', schema = [], fullTitle = false }) {
  const depth = file.split('/').length - 1;
  const root = '../'.repeat(depth);
  const url = SITE_URL && `${SITE_URL}/${file.replace(/index\.html$/, '')}`;
  const nav = cls => NAV.map(([href, label]) => `<a href="${root + href || './'}"${href === current ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const ld = [{
    '@context': 'https://schema.org', '@type': 'TravelAgency', name: 'Vinayak Travels', foundingDate: '1999',
    telephone: site.phone.display, address: { '@type': 'PostalAddress', streetAddress: site.address.street, addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', addressCountry: 'IN' },
    sameAs: [site.instagram], ...(SITE_URL ? { url: SITE_URL + '/', logo: `${SITE_URL}/assets/img/logo-640.webp` } : {}),
  }, ...schema];
  const html = `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(fullTitle ? title : `${title} | Vinayak Travels, Ahmedabad`)}</title>
<meta name="description" content="${esc(description)}">
${url ? `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="Vinayak Travels">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta name="theme-color" content="#f4f3f8">
<link rel="icon" type="image/png" href="${root}assets/img/favicon.png">
<link rel="apple-touch-icon" href="${root}assets/img/apple-touch-icon.png">
${preload.replaceAll('{{ROOT}}', root)}<link rel="stylesheet" href="${root}assets/site.css?v=${VERSION}">
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script>
</head>
<body data-img="${root}assets/img/">
<a class="skip" href="#main">Skip to content</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <symbol id="wa" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"></path><path d="M16.600 14.100c-.300-.100-1.500-.700-1.700-.800-.200-.100-.400-.100-.600.100l-.800 1c-.100.200-.300.200-.500.100a6.700 6.700 0 0 1-3.300-2.900c-.300-.400.200-.400.700-1.300.100-.200 0-.300 0-.400L9.600 7.700c-.200-.500-.400-.400-.600-.400h-.500c-.200 0-.400.100-.700.300-.900.900-1.100 2.100-.2 3.700 1.800 2.700 3.600 4.100 5.900 4.800 1.500.500 2.300.3 3.200-.400.400-.400.400-1.100.3-1.300z"></path></symbol>
    <symbol id="plane" viewBox="0 0 24 24"><path d="M22 12c0-.9-.8-1.500-2-1.500h-5L10 3H8l2.500 7.500H5.500L4 8.500H2.500L3.500 12l-1 3.500H4l1.500-2h5L8 21h2l5-7.500h5c1.200 0 2-.6 2-1.500z"></path></symbol>
  </defs>
</svg>
<header class="top pad" id="top">
  <a class="brand" href="${root || './'}">
    <span class="seal"><img src="${root}assets/img/logo-192.webp" srcset="${root}assets/img/logo-132.webp 132w, ${root}assets/img/logo-192.webp 192w" sizes="(max-width:820px) 66px, 96px" width="96" height="96" alt=""></span>
    <span><b>Vinayak Travels</b><small>Ahmedabad, since 1999</small></span>
  </a>
  <nav class="links" aria-label="Main">${nav()}</nav>
  <div class="right">
    <a class="call" href="tel:${site.phone.tel}">${site.phone.display}</a>
    <a class="btn" target="_blank" rel="noopener" href="${wa('I would like to plan a trip.')}">${icon}WhatsApp us</a>
    <button class="burger" id="burger" aria-expanded="false" aria-controls="menu">Menu</button>
  </div>
</header>
<nav class="menu pad dark" id="menu" aria-label="Phone menu" hidden><button id="closeMenu">Close</button>${nav()}</nav>
<main id="main">
${body.replaceAll('{{ROOT}}', root).replaceAll('{{IMG}}', root + 'assets/img/')}
</main>
<footer class="end pad dark" id="contact" data-fab-hide>
  <div class="farewell">
    <img src="${root}assets/img/logo-420.webp" width="420" height="420" loading="lazy" decoding="async" alt="Vinayak Travels">
    <p lang="gu">શુભ યાત્રા</p>
  </div>
  <div class="info">
    <div><small>Visit the office</small><a target="_blank" rel="noopener" href="${site.address.map}">${site.address.full}</a></div>
    <div><small>WhatsApp</small><a target="_blank" rel="noopener" href="${wa('I would like to plan a trip.')}">${site.whatsapp.display}</a></div>
    <div><small>Call</small><a href="tel:${site.phone.tel}">${site.phone.display}</a><br><a href="tel:${site.phone2.tel}">${site.phone2.display}</a></div>
    <div><small>Follow</small><a target="_blank" rel="noopener" href="${site.instagram}">Instagram</a></div>
  </div>
  <div class="foot-links">
    <nav aria-label="Footer">${NAV.map(([href, label]) => `<a href="${root + href || './'}">${label}</a>`).join('')}<a href="${root}photo-credits/">Photo credits</a></nav>
    <span>© ${new Date().getFullYear()} Vinayak Travels, Ahmedabad</span>
  </div>
</footer>
<a class="btn fab off" id="fab" target="_blank" rel="noopener" href="${wa('I would like to plan a trip.')}">${icon}WhatsApp</a>
<script src="${root}assets/site.js?v=${VERSION}" defer></script>
${scripts.replaceAll('{{ROOT}}', root)}
</body>
</html>
`;
  write(file, html);
}

function write(file, text) {
  const to = path.join(OUT, file);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, text);
}

const crumbs = (...items) => `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([href, label], i) => (i < items.length - 1 ? `<a href="${href}">${label}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${label}</span>`)).join('')}</nav>`;
const intro = ({ trail, kicker = '', title, lead = '', extra = '' }) => `<section class="intro pad">${trail}${kicker ? `<p class="kicker">${kicker}</p>` : ''}<h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${extra}</section>`;
const img = (name, sizes, alt = '', lazy = true, wide = false) => {
  const a = wide ? ['w800', 800, 'w1600', 1600, 1600, 700] : ['p440', 440, 'p760', 760, 440, 373];
  return `<img src="{{IMG}}${name}-${a[0]}.webp" srcset="{{IMG}}${name}-${a[0]}.webp ${a[1]}w, {{IMG}}${name}-${a[2]}.webp ${a[3]}w" sizes="${sizes}" width="${a[4]}" height="${a[5]}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async" alt="${esc(alt)}">`;
};
const card = p => `<article class="tcard" data-cat="${p.category}" data-months="${months(p).join(' ')}" data-text="${esc([p.name, p.region, ...p.route].join(' ').toLowerCase())}">
  <span class="pic">${img(p.image, '(max-width:820px) 92vw, 420px', '')}<span>${CATEGORY[p.category]}</span></span>
  <h3><a href="{{ROOT}}tour-packages/${p.slug}/">${esc(p.name)}</a></h3>
  <p class="len">${length(p)}</p>
  <p class="tc-route">${p.route.map(esc).join(' · ')}</p>
  <p class="months" aria-label="Departures">${months(p).length ? months(p).map(m => `<i>${m.slice(0, 3)}</i>`).join('') : '<i>Dates on request</i>'}</p>
  <a class="ask" target="_blank" rel="noopener" href="${wa(`I am interested in the ${p.name} tour (${length(p)}). Please share the dates and price.`)}">${icon}Ask on WhatsApp</a>
</article>`;

// ---------- Home ----------
function home() {
  const order = { india: [], pilgrimage: [], international: [] };
  packages.forEach(p => order[p.category].push(p));
  const row = p => [p.name, p.image, p.route.join(' · '), `tour-packages/${p.slug}/`, length(p)];
  const tours = { india: order.india.map(row), yatra: order.pilgrimage.map(row), world: order.international.map(row) };
  const first = order.india[0];
  const YATRA = [['char-dham-yatra', 'ચાર ધામ', '33% 50%'], ['ayodhya-kashi-gaya', 'અયોધ્યા', '50% 50%'], ['champaranya-puri-kolkata', 'જગન્નાથ પુરી', '55% 50%'], ['south-india-tirupati', 'તિરુપતિ', '50% 30%'], ['nepal-muktinath-kashi', 'મુક્તિનાથ', '60% 50%']]
    .map(([slug, gu, pos]) => { const p = packages.find(x => x.slug === slug); return [gu, p.name, p.image, pos, `tour-packages/${slug}/`]; });
  let body = fs.readFileSync(path.join(SRC, 'pages/home.html'), 'utf8')
    .replace('{{FIRST_NAME}}', esc(first.name)).replace('{{FIRST_ROUTE}}', esc(first.route.join(' · ')))
    .replace('{{FIRST_META}}', `${length(first)} · Price on request`).replace('{{FIRST_PAGE}}', `{{ROOT}}tour-packages/${first.slug}/`)
    .replace('{{WA_FIRST}}', wa(`I am interested in the ${first.name} tour. Please share the itinerary, dates and price.`))
    .replaceAll('{{WA_TALK}}', wa('I would like to plan a trip.')).replace('{{COUNT}}', packages.length);
  // tour links from the slider are relative to the homepage
  const fleet = FLEET.map(({ key, name, seats, ask, models, pick }) => ({ key, name, seats, ask, models, pick }));
  const data = `<script>window.VT_TOURS=${JSON.stringify(tours)};window.VT_YATRA=${JSON.stringify(YATRA)};window.VT_FLEET=${JSON.stringify(fleet)};</script>`;
  const sedan = FLEET[0];
  // a coach seen from above: one seat beside the driver, eleven rows of four, five across the back
  const coachSeats = Array.from({ length: 50 }, (_, i) => {
    const col = i === 0 ? 1 : i < 45 ? 2 + Math.floor((i - 1) / 4) : 13;
    const row = i === 0 ? 1 : i < 45 ? [1, 2, 4, 5][(i - 1) % 4] : i - 44;
    return `<i data-n="${i + 1}"${i < sedan.pick ? ' class="sit"' : ''} style="grid-area:${row}/${col};--i:${i}"></i>`;
  }).join('');
  const chip = { sedan: 'Sedan', suv: 'SUV', luxury: 'Luxury', tempo: 'Tempo', coach: 'Coach' };
  body = body.replace('{{VEHICLES}}', `<section class="ride dark" id="vehicles" data-fab-hide aria-labelledby="h-ride">
  <div class="ride-in">
    <div class="ride-head">
      <h2 class="ride-plate" id="h-ride"><i aria-hidden="true">IND</i><span>Vehicle on Hire</span></h2>
      <p>Sedans, SUVs, luxury cars, Tempo Travellers and coaches, from Ahmedabad.</p>
    </div>
    <div class="ride-stage">
      <div class="ride-photo">${FLEET.map((f, i) => `<img class="${i ? '' : 'on'}" src="{{IMG}}${f.key}-p760.webp" width="760" height="644" loading="lazy" decoding="async" alt="${f.name}">`).join('')}
        <div class="ride-cap"><p class="ride-seats" id="rSeats">${sedan.seats}</p>
          <p class="ride-name" id="rName">${sedan.name}</p>
          <p class="ride-models" id="rModels">${sedan.models.join(' · ')}</p></div>
      </div>
      <div class="ride-panel">
        <div class="ride-ask"><h3>How many are <em>travelling?</em></h3>
          <div class="count"><button type="button" id="minus" aria-label="One person fewer">−</button><output id="rCount" aria-label="Travellers">${sedan.pick}</output><button type="button" id="plus" aria-label="One person more">+</button></div></div>
        <div class="bus" id="bus" aria-hidden="true">${coachSeats}<b></b></div>
        <p class="bus-hint">Tap or slide across the seats</p>
        <div class="chips" role="group" aria-label="Or choose a vehicle">${FLEET.map((f, i) => `<button type="button" class="chip" data-key="${f.key}" aria-pressed="${i === 0}">${chip[f.key]}</button>`).join('')}</div>
        <div class="btns"><a class="btn wa" id="rAsk" target="_blank" rel="noopener" href="${wa(`I need ${sedan.ask} on hire for ${sedan.pick} people. Please share the options and price.`)}">${icon}<span id="rAskText">Ask for ${sedan.ask}</span></a><a class="ride-all" href="{{ROOT}}vehicle-on-hire/">See all vehicles →</a></div>
      </div>
    </div>
  </div>
</section>`);
  page({
    file: 'index.html', current: '', fullTitle: true,
    title: 'Vinayak Travels, Ahmedabad | Tours, Pilgrimages, Flights, Hotels and Vehicles on Hire',
    description: 'Vinayak Travels, Ahmedabad, since 1999. Group tours across India with Gujarati and Jain meals, pilgrimages such as Char Dham, trips to Nepal and Bhutan, flight and hotel bookings, and cars, Tempo Travellers and coaches on hire. Plan on WhatsApp.',
    preload: '<link rel="preload" as="image" href="{{ROOT}}assets/img/wing-h480.webp" imagesrcset="{{ROOT}}assets/img/wing-h480.webp 480w, {{ROOT}}assets/img/wing-h760.webp 760w" imagesizes="(max-width:820px) 62vw, 380px" fetchpriority="high">\n',
    body, scripts: `${data}\n<script src="{{ROOT}}assets/home.js?v=${VERSION}" defer></script>`,
  });
}

// ---------- Tour Packages ----------
function listing() {
  const counts = Object.fromEntries(Object.keys(CATEGORY).map(k => [k, packages.filter(p => p.category === k).length]));
  const body = `${intro({
    trail: crumbs(['{{ROOT}}', 'Home'], ['', 'Tour Packages']),
    kicker: 'Fixed departures from Ahmedabad', title: 'Every tour, <em>one page.</em>',
    lead: `${packages.length} group tours across India, to the great pilgrimages, and to Nepal and Bhutan. Every tour has Gujarati and Jain meals, hand-picked hotels and fixed departure dates. Prices are shared on WhatsApp.`,
  })}
<section class="section pad" aria-labelledby="all">
  <h2 class="sr" id="all">All tours</h2>
  <form class="finder" id="finder" role="search" onsubmit="return false">
    <div class="filters" id="cats" role="group" aria-label="Type of tour"><button type="button" class="on" data-k="all" aria-pressed="true">All ${packages.length}</button>${Object.entries(CATEGORY).map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="false">${l} (${counts[k]})</button>`).join('')}</div>
    <label for="month">Travelling in<select id="month"><option value="">Any month</option>${MONTHS.map(m => `<option>${m}</option>`).join('')}</select></label>
    <label for="q">Find a place<input id="q" type="search" placeholder="Kedarnath, Kerala, Nepal…" autocomplete="off"></label>
  </form>
  <p class="found" id="found" aria-live="polite">Showing all ${packages.length} tours.</p>
  <div class="grid" id="tours">${packages.map(card).join('\n')}</div>
  <p class="empty" id="none" hidden>No tour matches that yet. <a target="_blank" rel="noopener" href="${wa('I am looking for a tour that is not on your website.')}">Ask us on WhatsApp</a> and we will plan it with you.</p>
</section>
${askBand('Not sure which tour suits your family?', 'Tell us who is travelling and when. We will suggest the right tour and share its dates and price.')}`;
  page({
    file: 'tour-packages/index.html', current: 'tour-packages/',
    title: 'Tour Packages', description: `${packages.length} tours from Ahmedabad: Kashmir, Kerala, Himachal, Sikkim, the North-East, Char Dham, Ayodhya and Kashi, Jagannath Puri, Nepal and Bhutan. Gujarati and Jain meals, fixed departures.`,
    body, scripts: `<script>${LISTING_JS}</script>`,
  });
}

const LISTING_JS = `(()=>{const $=s=>document.querySelector(s),cards=[...document.querySelectorAll('.tcard')];let cat='all';
const run=()=>{const m=$('#month').value,q=$('#q').value.trim().toLowerCase();let n=0;
cards.forEach(c=>{const ok=(cat==='all'||c.dataset.cat===cat)&&(!m||c.dataset.months.split(' ').includes(m))&&(!q||c.dataset.text.includes(q));c.hidden=!ok;if(ok)n++});
$('#found').textContent=n===cards.length?'Showing all '+n+' tours.':'Showing '+n+' of '+cards.length+' tours'+(m?' departing in '+m:'')+'.';$('#none').hidden=n>0};
document.querySelectorAll('#cats button').forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.k;document.querySelectorAll('#cats button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});run()}));
$('#month').addEventListener('change',run);$('#q').addEventListener('input',run);
const want=new URLSearchParams(location.search).get('type');if(want){const b=document.querySelector('#cats [data-k="'+want+'"]');if(b)b.click()}})();`;

const askBand = (title, text) => `<section class="plan pad" data-fab-hide>
  <h2>${title}</h2>
  <p class="letter" style="font-size:clamp(24px,2.6vw,40px)">${text}</p>
  <div class="send"><a class="btn" target="_blank" rel="noopener" href="${wa('I would like help choosing a tour.')}">${icon}Ask on WhatsApp</a><span>Or call <a href="tel:${site.phone.tel}">${site.phone.display}</a></span></div>
</section>`;

// ---------- One tour ----------
function tour(p) {
  const base = `I am interested in the ${p.name} tour (${length(p)}).`;
  const related = packages.filter(x => x !== p && x.category === p.category).slice(0, 3);
  const more = related.length < 3 ? related.concat(packages.filter(x => x !== p && !related.includes(x)).slice(0, 3 - related.length)) : related;
  const dates = p.dates ? Object.entries(p.dates) : [];
  const body = `<section class="intro pad tour-top-wrap">
  ${crumbs(['{{ROOT}}', 'Home'], ['{{ROOT}}tour-packages/', 'Tour Packages'], ['', esc(p.name)])}
  <div class="tour-top">
    <div>
      <p class="kicker">${CATEGORY[p.category]} · ${esc(p.region)}</p>
      <h1>${esc(p.name)}</h1>
      <p class="guj" lang="gu">${esc(p.gu)}</p>
      <p class="lead">${esc(p.summary)}</p>
      <div class="facts"><span><b>${p.nights}</b> nights</span><span><b>${p.days}</b> days</span><span>Gujarati and Jain meals</span><span>Departures ${monthsText(p)}</span></div>
      <div class="btns"><a class="btn wa" target="_blank" rel="noopener" href="${wa(base + ' Please share the dates and price.')}">${icon}Ask for dates and price</a><a class="btn line" href="#itinerary">See the itinerary</a></div>
    </div>
    <div class="frame-photo">${img(p.image, '(max-width:820px) 92vw, 52vw', p.name, false, true)}</div>
  </div>
</section>
<div class="section pad tour-body">
  <div>
    <section id="itinerary" aria-labelledby="h-days">
      <p class="kicker">Day by day</p><h2 id="h-days">The itinerary</h2>
      <ol class="stops" aria-label="Route">${p.route.map(r => `<li>${esc(r)}</li>`).join('')}</ol>
      <ol class="days" style="margin-top:28px">${p.itinerary.map(([t, d], i) => `<li><span class="n"><span>Day<b>${i + 1}</b></span></span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol>
    </section>
    ${p.hotels.length ? `<section aria-labelledby="h-hotels"><p class="kicker">Where you stay</p><h2 id="h-hotels">Hotels</h2>
      <table class="hotels"><tbody>${p.hotels.map(([c, h]) => `<tr><th scope="row">${esc(c)}</th><td>${esc(h)}</td></tr>`).join('')}</tbody></table>
      <p class="small">Hotels are subject to change, to one of a similar standard.</p></section>` : ''}
    <section aria-labelledby="h-incl"><p class="kicker">Clear from the start</p><h2 id="h-incl">What the tour includes</h2>
      <div class="lists"><div><h3>Included</h3><ul class="ticks">${p.included.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>Not included</h3><ul class="ticks no">${p.excluded.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div></section>
    <section aria-labelledby="h-dates"><p class="kicker">Fixed group departures</p><h2 id="h-dates">Departure dates</h2>
      ${dates.length ? `<dl class="dates">${dates.map(([m, ds]) => `<div><dt>${m}</dt><dd>${ds.map(d => `<button type="button" data-date="${d} ${m}" aria-pressed="false">${d}</button>`).join('')}</dd></div>`).join('')}</dl>
      <p class="small">Pick a date to add it to your WhatsApp message. Private trips on other dates are quoted separately.</p>` : `<p class="pending">${esc(p.pending || 'Dates are shared on request.')}</p>`}</section>
    <section aria-labelledby="h-notes"><p class="kicker">Good to know</p><h2 id="h-notes">Before you travel</h2>
      <ul class="notes">${p.notes.concat(packages.groupNote).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
  </div>
  <aside class="side" aria-label="Enquire" data-fab-hide>
    <p class="kicker">Price on request</p>
    <h2>${esc(p.name)}</h2>
    <p>Send one message and we will reply with the price, the next dates and any help you need.</p>
    ${dates.length ? `<label for="date">Departure<select id="date"><option value="">I am flexible</option>${dates.map(([m, ds]) => ds.map(d => `<option>${d} ${m}</option>`).join('')).join('')}</select></label>` : ''}
    <label for="pax">Travellers<select id="pax"><option>2 people</option><option>1 person</option><option>3 people</option><option>4 people</option><option>5 to 8 people</option><option>A group of more than 8</option></select></label>
    <a class="btn wa" id="ask" target="_blank" rel="noopener" href="${wa(base + ' Travellers: 2 people. Please share the price and dates.')}">${icon}Ask on WhatsApp</a>
    <a class="call" href="tel:${site.phone.tel}">Or call ${site.phone.display}</a>
    <hr><dl><dt>Length</dt><dd>${length(p)}</dd><dt>Route</dt><dd>${p.route.map(esc).join(', ')}</dd><dt>Meals</dt><dd>Gujarati and Jain</dd></dl>
  </aside>
</div>
<section class="section pad cream" aria-labelledby="h-more"><div class="head"><h2 class="h2" id="h-more">You may also like</h2><a class="btn line" href="{{ROOT}}tour-packages/">All ${packages.length} tours</a></div>
  <div class="grid">${more.map(card).join('')}</div></section>`;
  const schema = {
    '@context': 'https://schema.org', '@type': 'TouristTrip', name: `${p.name} (${length(p)})`, description: p.summary,
    touristType: CATEGORY[p.category], provider: { '@type': 'TravelAgency', name: 'Vinayak Travels' },
    itinerary: { '@type': 'ItemList', itemListElement: p.itinerary.map(([t], i) => ({ '@type': 'ListItem', position: i + 1, name: `Day ${i + 1}: ${t}` })) },
  };
  page({
    file: `tour-packages/${p.slug}/index.html`, current: 'tour-packages/',
    title: `${p.name} Tour, ${length(p)}`, description: `${p.name}: ${p.summary} ${length(p)} from Ahmedabad with Vinayak Travels. Itinerary, hotels, inclusions and departure dates.`,
    body, schema: [schema], scripts: `<script>${TOUR_JS(base)}</script>`,
  });
}

const TOUR_JS = base => `(()=>{const $=s=>document.querySelector(s),date=$('#date'),pax=$('#pax'),ask=$('#ask'),btns=[...document.querySelectorAll('.dates button')];
const go=()=>{ask.href='https://wa.me/${site.whatsapp.number}?text='+encodeURIComponent('Namaste Vinayak Travels, ${base.replace(/'/g, "\\'")}'+(date&&date.value?' Departure: '+date.value+'.':'')+' Travellers: '+pax.value+'. Please share the price and dates.');btns.forEach(b=>b.setAttribute('aria-pressed',!!date&&b.dataset.date===date.value))};
btns.forEach(b=>b.addEventListener('click',()=>{date.value=b.dataset.date;go();ask.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}));
date&&date.addEventListener('change',go);pax.addEventListener('change',go)})();`;

// ---------- About ----------
function about() {
  const pil = packages.filter(p => p.category === 'pilgrimage').length;
  const body = `${intro({
    trail: crumbs(['{{ROOT}}', 'Home'], ['', 'About Us']), kicker: 'Since 1999',
    title: 'We carry his name. <em>We care for your journey.</em>',
    lead: 'Vinayak is the one we remember before every new beginning. For more than 25 years, families from Ahmedabad have begun their journeys with us, from a first darshan to a long-awaited holiday.',
  })}
<section class="about pad" style="padding-top:clamp(60px,6vw,100px)">
  <div class="hang"><div class="luggage">
    <img src="{{IMG}}logo-420.webp" srcset="{{IMG}}logo-420.webp 420w, {{IMG}}logo-640.webp 640w" sizes="(max-width:820px) 64vw, 344px" width="420" height="420" loading="lazy" decoding="async" alt="Vinayak Travels logo: Shri Ganesha above a coach, a globe and an aeroplane">
    <dl><div><dt>Owner</dt><dd>Vipul R. Oza</dd></div><div><dt>Travelling since</dt><dd>1999</dd></div></dl>
  </div></div>
  <div class="story">
    <p class="guj" lang="gu">॥ શ્રી ગણેશાય નમઃ ॥</p>
    <h2 class="h2">A family name for family journeys.</h2>
    <div class="prose"><p>Vinayak Travels is run by Vipul R. Oza from our office at Gangotri Circle, Nikol, Ahmedabad. We plan group tours across India, pilgrimages to the great dhams, and journeys to Nepal and Bhutan, and we book flights and hotels and arrange vehicles on hire, from a sedan to a 50-seat coach.</p>
    <p>Our tours are built for Gujarati families: pure Gujarati and Jain meals, hotels named in advance, and fixed departure dates throughout the season, so you can plan around school holidays and festivals.</p></div>
    <a class="btn wa" target="_blank" rel="noopener" href="${wa('I would like to talk to you about a trip.')}">${icon}Talk to Vinayak Travels</a>
  </div>
</section>
<section class="section pad" aria-labelledby="h-why"><div class="head"><h2 class="h2" id="h-why">Why families travel with us</h2><p>What every Vinayak tour includes, in writing, before you book.</p></div>
  <div class="values">
    <div><b>Gujarati and Jain meals</b><p>Pure vegetarian Gujarati and Jain food on our group tours, wherever the road goes.</p></div>
    <div><b>Hotels named in advance</b><p>Each tour page lists the hotels we use in every town, so you know where you will stay.</p></div>
    <div><b>Fixed departures</b><p>Dates are published for the whole season. Pick one, and travel with a group of fellow travellers.</p></div>
    <div><b>Pilgrimages, planned with care</b><p>${pil} pilgrimage tours, from Char Dham to Jagannath Puri, with the permits and documents you need explained before you go.</p></div>
  </div>
</section>
<section class="section pad wall" aria-labelledby="h-office"><div class="office">
  <div class="frame-photo" style="aspect-ratio:1.3">${img('kashmir', '(max-width:820px) 92vw, 46vw', 'Shikaras on Dal Lake, Kashmir', true, true)}</div>
  <div><p class="kicker">Come and meet us</p><h2 class="h2" id="h-office">Visit the office</h2>
    <dl style="margin-top:28px"><div><dt>Address</dt><dd>${site.address.full}</dd></div><div><dt>Call</dt><dd><a href="tel:${site.phone.tel}">${site.phone.display}</a> · <a href="tel:${site.phone2.tel}">${site.phone2.display}</a></dd></div><div><dt>WhatsApp</dt><dd>${site.whatsapp.display}</dd></div></dl>
    <div class="btns"><a class="btn" target="_blank" rel="noopener" href="${site.address.map}">Open in Google Maps</a><a class="btn line" href="{{ROOT}}contact/">All ways to reach us</a></div></div>
</div></section>`;
  page({ file: 'about/index.html', current: 'about/', title: 'About Us', description: 'Vinayak Travels has planned journeys for families from Ahmedabad since 1999. Owner Vipul R. Oza. Group tours with Gujarati and Jain meals, pilgrimages, flight and hotel bookings, and vehicles on hire.', body });
}

// ---------- Services ----------
function services() {
  const pick = s => packages.filter(p => p.category === s).map(p => p.name);
  const rows = [
    ['kedarnath', 'Group tours across India', 'Holidays and pilgrimages', `Fixed-departure group tours with Gujarati and Jain meals, hand-picked hotels and AC travel to suit the group. Choose from ${packages.filter(p => p.category !== 'international').length} tours across India.`, ['Kashmir, Himachal, Uttarakhand, Kerala, the South and the North-East', `Pilgrimages: ${pick('pilgrimage').join(', ')}`], '{{ROOT}}tour-packages/', 'See the tours', 'a group tour'],
    ['nepal', 'Nepal and Bhutan', 'Journeys abroad', 'Tours to Nepal by road, with Pashupatinath, Pokhara and Muktinath, and a special tour of Bhutan with an English-speaking guide.', pick('international'), '{{ROOT}}tour-packages/?type=international', 'See international tours', 'a tour to Nepal or Bhutan'],
    ['wing', 'Flight tickets', 'Within India and abroad', 'Tell us where and when, and we will find the right flight and book it for you.', ['Domestic and international flights', 'Help with changes and timings'], null, null, 'flight tickets from Ahmedabad'],
    ['tempo', 'Vehicle on hire', 'Cars, Tempo Travellers and coaches', 'From a sedan for an airport drop to a 50-seat coach for a yatra or a wedding. Tell us how many are travelling and where, and we arrange the right vehicle.', ['Sedans, SUVs and luxury cars', 'Tempo Travellers with 9 to 26 seats', 'Minibuses and coaches with 19 to 50 seats'], '{{ROOT}}vehicle-on-hire/', 'See the vehicles', 'a vehicle on hire'],
    ['pool', 'Hotel booking', 'A good room, where you need it', 'Hotels for pilgrimages, holidays and work trips, close to where you need to be.', ['Rooms for families and groups', 'Near temples, stations and sights'], null, null, 'a hotel booking'],
  ];
  const photo = (name, alt) => (name === 'wing' || name === 'pool'
    ? `<img src="{{IMG}}${name}-h760.webp" width="760" height="${name === 'pool' ? 950 : 975}" loading="lazy" decoding="async" alt="${alt}">`
    : img(name, '(max-width:820px) 92vw, 46vw', alt, true, true));
  const body = `${intro({
    trail: crumbs(['{{ROOT}}', 'Home'], ['', 'Services']), kicker: 'One desk for every journey',
    title: 'Tours, flights, hotels and vehicles, <em>all in one place.</em>',
    lead: 'Take a complete tour, or just the booking you need. Every service starts with one WhatsApp message.',
  })}
<section class="section pad" aria-label="Our services">
${rows.map(([pic, h, k, text, items, link, label, need]) => `<div class="svc-row"><div class="frame-photo">${photo(pic, h)}</div><div><p class="kicker">${k}</p><h2>${h}</h2><p>${text}</p><ul class="ticks">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
  <div class="btns">${link ? `<a class="btn" href="${link}">${label}</a>` : ''}<a class="btn wa" target="_blank" rel="noopener" href="${wa(`I need ${need}. Please share the options.`)}">${icon}Ask on WhatsApp</a></div></div></div>`).join('\n')}
</section>
<section class="section pad dark" style="background:var(--night);color:#fff" aria-labelledby="h-how"><p class="kicker">How it works</p><h2 class="h2" id="h-how" style="margin-bottom:40px">Three steps, no forms.</h2>
  <ol class="steps"><li><b>Send one message</b><p>Tell us where, when and who is travelling, on WhatsApp or by phone.</p></li><li><b>Get the plan and price</b><p>We reply with dates, hotels, the itinerary and the price.</p></li><li><b>Confirm and travel</b><p>Confirm with us, and we look after the rest. Shubh yatra.</p></li></ol>
</section>`;
  page({ file: 'services/index.html', current: 'services/', title: 'Services', description: 'Group tours across India, pilgrimages, Nepal and Bhutan tours, flight and hotel bookings, and vehicles on hire from Vinayak Travels, Ahmedabad. Start with one WhatsApp message.', body });
}

// ---------- Vehicle on Hire ----------
// From the client's list. The exact model depends on what is free on the date.
const FLEET = [
  { key: 'sedan', pick: 4, plate: 'SEDAN', name: 'Sedan', ask: 'a sedan', seats: '4 to 5 seats', min: 1, max: 4, models: ['Maruti Suzuki Dzire', 'Toyota Etios', 'Honda City', 'Hyundai Aura', 'Maruti Suzuki Ciaz'], use: 'Airport and station transfers, city trips and short drives out of town.' },
  { key: 'suv', pick: 7, plate: 'SUV', name: 'SUV and MPV', ask: 'an SUV or MPV', seats: '6 to 8 seats', min: 5, max: 7, models: ['Toyota Innova Crysta', 'Toyota Innova Hycross', 'Maruti Suzuki Ertiga', 'Kia Carens', 'Toyota Fortuner'], use: 'Families with luggage, and long drives in comfort.' },
  { key: 'luxury', pick: 4, plate: 'LUXURY', name: 'Luxury car', ask: 'a luxury car', seats: 'Premium', min: 1, max: 7, models: ['Mercedes-Benz E-Class, S-Class and GLS', 'BMW 5 Series', 'Toyota Vellfire', 'Kia Carnival'], use: 'Weddings, special guests and occasions that deserve something more.' },
  { key: 'tempo', pick: 12, plate: 'TEMPO', name: 'Tempo Traveller', ask: 'a Tempo Traveller', seats: '9 to 26 seats', min: 8, max: 26, models: ['Force Traveller', 'Force Urbania', '14, 17, 20 and 26-seater AC Tempo Travellers'], use: 'Group trips, yatras and family functions.' },
  { key: 'coach', pick: 40, plate: 'COACH', name: 'Minibus and coach', ask: 'a minibus or coach', seats: '19 to 50 seats', min: 18, max: 50, models: ['19-seater minibuses', '27 to 49-seater AC and non-AC tourist buses', 'Volvo coaches', 'BharatBenz buses'], use: 'Large groups, yatras, weddings and company trips.' },
];
const GROUPS = [['1 to 4', 1, 4], ['5 to 7', 5, 7], ['8 to 17', 8, 17], ['18 to 26', 18, 26], ['27 to 50', 27, 50]];

function vehicles() {
  const fits = (f, lo, hi) => f.min <= hi && f.max >= lo;
  const body = `${intro({
    trail: crumbs(['{{ROOT}}', 'Home'], ['', 'Vehicle on Hire']), kicker: 'Vehicle on hire',
    title: 'From a sedan to a <em>50-seat coach.</em>',
    lead: 'Cars, Tempo Travellers and coaches for airport drops, family trips, yatras and weddings. Tell us how many are travelling and where, and we will suggest the right vehicle and send a quote on WhatsApp.',
  })}
<section class="section pad" aria-labelledby="h-fleet">
  <div class="head"><h2 class="h2" id="h-fleet">Choose your vehicle</h2>
    <div class="seat-pick"><p id="pickLabel">How many are travelling?</p><div class="filters" role="group" aria-labelledby="pickLabel">${GROUPS.map(([l, lo, hi]) => `<button type="button" data-fit="${FLEET.filter(f => fits(f, lo, hi)).map(f => f.key).join(' ')}" data-pax="${l} people" aria-pressed="false">${l}</button>`).join('')}</div></div></div>
  <div class="grid fleet" id="fleet">${FLEET.map(f => `<article class="tcard" data-key="${f.key}">
    <span class="pic">${img(f.key, '(max-width:820px) 92vw, 420px', f.name)}<span>${f.seats}</span></span>
    <h3>${f.name}</h3>
    <p class="len">${f.use}</p>
    <ul class="models">${f.models.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
    <a class="ask" target="_blank" rel="noopener" href="${wa(`I need ${f.ask} on hire. Please share the options and price.`)}">${icon}Ask for ${f.ask}</a>
  </article>`).join('\n')}</div>
  <p class="small">The exact model depends on what is available on your date. Tell us your preference and we will do our best.</p>
</section>
<section class="plan pad" data-fab-hide>
  <h2>Book a vehicle in one sentence.</h2>
  <p class="letter">Namaste, I am <input id="vName" aria-label="Your name" placeholder="your name" autocomplete="given-name">. I need <select id="vType" aria-label="Vehicle">${FLEET.map(f => `<option value="${f.key}">${f.ask}</option>`).join('')}<option value="">a vehicle you suggest</option></select> for <select id="vPax" aria-label="Number of travellers">${GROUPS.map(([l]) => `<option>${l} people</option>`).join('')}</select>, from <input id="vFrom" aria-label="Pickup place" placeholder="pickup"> to <input id="vTo" aria-label="Destination" placeholder="destination"> on <input id="vDate" aria-label="Date" placeholder="date">.</p>
  <div class="send"><a class="btn" id="vSend" target="_blank" rel="noopener" href="${wa('I need a vehicle on hire.')}">${icon}Send it on WhatsApp</a><span>The sentence becomes your message.</span></div>
</section>`;
  const js = `(()=>{const $=s=>document.querySelector(s),cards=[...document.querySelectorAll('#fleet .tcard')],btns=[...document.querySelectorAll('.seat-pick button')];
const w=()=>{const t=$('#vType'),n=$('#vName').value.trim(),f=$('#vFrom').value.trim(),to=$('#vTo').value.trim(),d=$('#vDate').value.trim();
$('#vSend').href='https://wa.me/${site.whatsapp.number}?text='+encodeURIComponent('Namaste Vinayak Travels, '+(n?'I am '+n+'. ':'')+'I need '+t.options[t.selectedIndex].text+' on hire for '+$('#vPax').value+(f?', from '+f:'')+(to?' to '+to:'')+(d?' on '+d:'')+'. Please share the options and price.')};
document.querySelectorAll('.letter input,.letter select').forEach(e=>{e.addEventListener('input',w);e.addEventListener('change',w)});
btns.forEach(b=>b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true',fit=b.dataset.fit.split(' ');
btns.forEach(x=>{x.classList.toggle('on',on&&x===b);x.setAttribute('aria-pressed',on&&x===b)});
cards.forEach(c=>c.classList.toggle('dim',on&&!fit.includes(c.dataset.key)));
if(on){$('#vPax').value=b.dataset.pax;$('#vType').value=fit.filter(k=>k!=='luxury')[0]||fit[0];w();if(matchMedia('(max-width: 820px)').matches){const c=cards.find(c=>!c.classList.contains('dim'));c&&c.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}}));w()})();`;
  const schema = { '@context': 'https://schema.org', '@type': 'Service', serviceType: 'Vehicle hire', provider: { '@type': 'TravelAgency', name: 'Vinayak Travels' }, areaServed: 'Ahmedabad', hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Vehicles on hire', itemListElement: FLEET.map(f => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: `${f.name} (${f.seats})` } })) } };
  page({ file: 'vehicle-on-hire/index.html', current: 'vehicle-on-hire/', title: 'Vehicle on Hire', description: 'Sedans, SUVs, luxury cars, Tempo Travellers (9 to 26 seats) and coaches (19 to 50 seats) on hire from Vinayak Travels, Ahmedabad. Ask on WhatsApp.', body, schema: [schema], scripts: `<script>${js}</script>` });
}

// ---------- Contact ----------
function contact() {
  const faq = [
    ['Do your tours have Gujarati and Jain food?', 'Yes. Our group tours include pure Gujarati and Jain meals. Each tour page lists exactly which meals are included.'],
    ['How do I know the price of a tour?', 'Send us a WhatsApp message or call. We share the price for your group, room sharing and travel date.'],
    ['What documents do I need?', 'Every traveller needs photo ID and address proof. Some tours need more, such as permits for Char Dham, Sikkim and Arunachal, or a passport or voter ID for Bhutan. Each tour page lists what is needed.'],
    ['Are air and train tickets included?', 'No, tours start and end at the town named in the itinerary. We can book your flights, and arrange a vehicle to take you there.'],
    ['Do you have vehicles on hire?', 'Yes: sedans, SUVs, luxury cars, Tempo Travellers with 9 to 26 seats, and minibuses and coaches with 19 to 50 seats. See the Vehicle on Hire page, or tell us how many are travelling.'],
    ['Can you plan a private trip?', 'Yes. Private travel and private vehicles are quoted separately, on the dates you choose.'],
  ];
  const body = `${intro({
    trail: crumbs(['{{ROOT}}', 'Home'], ['', 'Contact Us']), kicker: 'We reply on WhatsApp',
    title: 'Let’s plan your <em>next journey.</em>', lead: 'No email and no forms. Send a WhatsApp message, call, or visit the office at Gangotri Circle.',
  })}
<section class="section pad" aria-label="Ways to reach us"><div class="ways">
  <div class="way main" data-fab-hide><small>WhatsApp</small><b>${site.whatsapp.display}</b><p>The quickest way to reach us. Tell us where and when.</p><a class="btn" style="background:#fff;color:var(--wa)" target="_blank" rel="noopener" href="${wa('I would like to plan a trip.')}">${icon}Start a chat</a></div>
  <div class="way"><small>Call</small><b><a href="tel:${site.phone.tel}">${site.phone.display}</a></b><b><a href="tel:${site.phone2.tel}">${site.phone2.display}</a></b><p>Talk to us about tours and bookings.</p></div>
  <div class="way"><small>Visit</small><b>Gangotri Circle, Nikol</b><p>${site.address.full}</p><a target="_blank" rel="noopener" href="${site.address.map}">Open in Google Maps →</a></div>
  <div class="way"><small>Follow</small><b>@vinayaktravels99</b><p>Tour photos and new departures on Instagram.</p><a target="_blank" rel="noopener" href="${site.instagram}">Open Instagram →</a></div>
</div></section>
<section class="plan pad" data-fab-hide>
  <h2>Tell us in one sentence.</h2>
  <p class="letter">Namaste, I am <input id="fName" aria-label="Your name" placeholder="your name" autocomplete="given-name">. I need <select id="fWhat" aria-label="What you need"><option>a holiday package</option><option>a pilgrimage package</option><option>a tour to Nepal or Bhutan</option><option>flight tickets</option><option>a hotel room</option><option>a vehicle on hire</option><option>some advice</option></select> for <input id="fWhere" aria-label="Destination" placeholder="place"> in <select id="fWhen" aria-label="Month"><option>any month</option>${MONTHS.map(m => `<option>${m}</option>`).join('')}</select>, for <select id="fWho" aria-label="Number of travellers"><option>2 people</option><option>1 person</option><option>3 to 5 people</option><option>6 to 10 people</option><option>more than 10</option></select>.</p>
  <div class="send"><a class="btn" id="send" target="_blank" rel="noopener" href="${wa('I would like to plan a trip.')}">${icon}Send it on WhatsApp</a><span>The sentence becomes your message.</span></div>
</section>
<section class="section pad faq" aria-labelledby="h-faq"><div class="head"><h2 class="h2" id="h-faq">Questions families ask</h2></div>
  ${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
</section>`;
  const js = `(()=>{const $=s=>document.querySelector(s),w=()=>{const n=$('#fName').value.trim(),p=$('#fWhere').value.trim();$('#send').href='https://wa.me/${site.whatsapp.number}?text='+encodeURIComponent('Namaste Vinayak Travels, '+(n?'I am '+n+'. ':'')+'I need '+$('#fWhat').value+(p?' for '+p:'')+' in '+$('#fWhen').value+', for '+$('#fWho').value+'. Please share the options and price.')};document.querySelectorAll('.letter input,.letter select').forEach(e=>{e.addEventListener('input',w);e.addEventListener('change',w)})})();`;
  const schema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  page({ file: 'contact/index.html', current: 'contact/', title: 'Contact Us', description: `Contact Vinayak Travels, Ahmedabad: WhatsApp ${site.whatsapp.display}, call ${site.phone.display}, or visit ${site.address.full}.`, body, schema: [schema], scripts: `<script>${js}</script>` });
}

// ---------- Photo credits and 404 ----------
function photoCredits() {
  const body = `${intro({ trail: crumbs(['{{ROOT}}', 'Home'], ['', 'Photo credits']), title: 'Photo credits', lead: 'Photographs on this website come from Wikimedia Commons, used under the licences below. They have been cropped, resized and in some cases colour-adjusted.' })}
<section class="section pad"><ul class="credits">${Object.values(credits).map(c => `<li><a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.title)}</a>, by ${esc(c.by)}, ${esc(c.lic)}</li>`).join('')}</ul></section>`;
  page({ file: 'photo-credits/index.html', title: 'Photo credits', description: 'Sources and licences of the photographs used on the Vinayak Travels website.', body });
}
function notFound() {
  // 404 pages are served at any depth, so this one links from the site root.
  const body = `${intro({ trail: '', kicker: 'Page not found', title: 'This road doesn’t <em>go anywhere.</em>', lead: 'The page may have moved. Every tour is on the Tour Packages page.', extra: `<div class="btns"><a class="btn" href="/tour-packages/">See all tours</a><a class="btn line" href="/">Go home</a></div>` })}`;
  page({ file: '404.html', title: 'Page not found', description: 'This page could not be found.', body });
  const f = path.join(OUT, '404.html');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/(href|src|srcset)="(?!\/|https?:|tel:|#|data:)/g, '$1="/').replace(/, (?=assets\/)/g, ', /'));
}

// ---------- assets ----------
function assets() {
  const css = ['fonts.css', 'base.css', 'pages.css'].map(f => fs.readFileSync(path.join(SRC, 'assets/css', f), 'utf8')).join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n').replace(/\n+/g, '\n')
    + '[hidden]{display:none!important}img{max-width:100%}:root{color-scheme:light}\n'
    + '.skip{position:absolute;left:-9999px;top:8px;z-index:60;padding:10px 18px;border-radius:30px;background:var(--indigo);color:#fff}.skip:focus{left:8px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\n';
  write('assets/site.css', css);
  write('assets/site.js', fs.readFileSync(path.join(SRC, 'assets/js/site.js'), 'utf8'));
  write('assets/home.js', fs.readFileSync(path.join(SRC, 'assets/js/home.js'), 'utf8'));
  const from = path.join(SRC, 'assets/img');
  fs.mkdirSync(path.join(OUT, 'assets/img'), { recursive: true });
  for (const f of fs.readdirSync(from)) fs.copyFileSync(path.join(from, f), path.join(OUT, 'assets/img', f));
  if (SITE_URL) {
    const urls = ['', 'about/', 'services/', 'tour-packages/', 'vehicle-on-hire/', 'contact/', ...packages.map(p => `tour-packages/${p.slug}/`)];
    write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE_URL}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
    write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  }
}

assets();
home();
listing();
packages.forEach(tour);
about();
services();
vehicles();
contact();
photoCredits();
notFound();
console.log(`Built ${packages.length + 8} pages into ${path.relative(process.cwd(), OUT) || '.'}${SITE_URL ? ` for ${SITE_URL}` : ''}`);
