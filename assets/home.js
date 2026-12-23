/* Bona Construction home. DEMO: neither form sends anything (no request leaves the page). */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches, DESK = w.matchMedia('(min-width: 1000px)'), FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = w.gsap, ST = w.ScrollTrigger, motion = !!(G && ST) && !RM, lenis = null;
  if (motion) { root.classList.add('motion'); G.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }

  /* ---------- the level line: corner x, line y, slope left/right, wall height at corner, growth left/right, reach ---------- */
  var P = 'assets/img/st-', KG = [.63, .578, .162, .135, .325, .633, .39, 1.75], FLAT = [.5, .535, 0, 0, 1, 0, 0, .62];
  var SC = {
    'kitchen-0': { src: P + 'kitchen-0', geo: KG }, 'kitchen-1': { src: P + 'kitchen-1', geo: KG }, 'kitchen-2': { src: P + 'kitchen-2', geo: KG },
    'deck-a': { src: P + 'deck-a', geo: FLAT }, 'deck-b': { src: P + 'deck-b', geo: FLAT }, 'deck-0': { src: P + 'deck-0', geo: FLAT }, 'deck-1': { src: P + 'deck-1', geo: FLAT }, 'deck-2': { src: P + 'deck-2', geo: FLAT },
    'bath-0': { src: P + 'bath-0', geo: [.36, .60, .16, .20, .55, .5, .3, 1.5] },
    'basement-0': { src: P + 'basement-0', big: 1200, geo: [.72, .22, .02, .35, .5, .25, .9, 1.7] }, 'basement-1': { src: P + 'basement-1', geo: [.28, .33, .16, 0, .36, .95, 0, 2] },
    'floor-0': { src: P + 'floor-0', geo: [.5, .36, 0, 0, .7, 0, 0, 1] }, 'floor-1': { src: P + 'floor-1', geo: [.5, .30, 0, 0, .7, 0, 0, 1.05] },
    'other-0': { src: P + 'other-0', big: 1184, geo: [.5, .58, .03, .05, .62, .3, .4, 1.2] }
  };
  var JOBS = {
    'kitchen-remodel': { n: 'Kitchen', t: 'Boxford, MA', s: ['kitchen-0', 'kitchen-1', 'kitchen-2'], l: ['Measured', 'Cabinets', 'Finished'] },
    'bathroom-remodel': { n: 'Bathroom', t: 'Boxford, MA', s: ['bath-0'], l: [] },
    'deck': { n: 'Front porch', t: 'Boxford, MA', s: ['deck-0', 'deck-1', 'deck-2'], l: ['Framed', 'Built', 'Finished'] },
    'basement-remodeling': { n: 'Basement', t: 'Peabody, MA', s: ['basement-0', 'basement-1'], l: ['Before', 'Finished'] },
    'flooring': { n: 'Oak floors', t: 'Boxford, MA', s: ['floor-0', 'floor-1'], l: ['Before', 'Finished'] },
    'other': { n: 'Living room', t: 'Weston, MA', s: ['other-0'], l: [] }
  };
  var heroEl = $('#heroStage'), hero = new w.BonaStage(heroEl, { side: true, fx: .5, fy: .5, scenes: SC });
  if (!hero.ok) heroEl.classList.add('no-gl');
  var job = 'kitchen-remodel', runId = 0, ticks = $('[data-ticks]');
  function cap(k) {
    var j = JOBS[k]; job = k; $('[data-cap-name]').textContent = j.n; $('[data-cap-town]').textContent = j.t; ticks.textContent = '';
    j.l.forEach(function (t, i) { var b = d.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { runId++; hero.go(j.s[i], { ms: 1300 }); mark(i); }); ticks.appendChild(b); });
  }
  function mark(i) { $$('button', ticks).forEach(function (b, n) { b.setAttribute('aria-pressed', String(n === i)); }); }
  /* build a job in front of the visitor: every real stage, in order */
  function build(k, from) {
    var j = JOBS[k], id = ++runId, i = from || 0; if (k !== job || !ticks.children.length) cap(k);
    if (RM || !hero.ok) { mark(j.s.length - 1); return hero.set(j.s[j.s.length - 1]); }
    var next = function () {
      if (id !== runId || i >= j.s.length) return; var last = i === j.s.length - 1; mark(i);
      return hero.go(j.s[i], { ms: i === 0 && !from ? 900 : (last ? 1900 : 1300), hold: !last }).then(function (ok) { i++; if (ok) return next(); });
    };
    return next();
  }
  cap('kitchen-remodel');
  if (RM || !hero.ok) { hero.set('kitchen-2'); mark(2); }
  else {
    hero.u.V = 0;
    hero.set('kitchen-0').then(function () { mark(0); hero.tween('V', 1, 900, 'out'); hero.load('kitchen-1'); hero.load('kitchen-2'); return hero.laser(1100); }).then(function () { if (runId === 0) build('kitchen-remodel', 1); });
  }
  if (FINE && !RM) $('.hero').addEventListener('pointermove', function (e) { hero.point(e.clientX / w.innerWidth * 2 - 1, e.clientY / w.innerHeight * 2 - 1); });

  /* ---------- form ---------- */
  var form = $('[data-cs-form]'), steps = {}; $$('[data-cs-step]', form).forEach(function (s) { steps[s.getAttribute('data-cs-step')] = s; });
  var live = $('[data-cs-live]', form), bar = $('[data-bar]', form), step = '1', out = $('[data-cs-out-of-area]', form), isOut = false;
  var TOWNS = { '01960': 'Peabody', '01961': 'Peabody', '02445': 'Brookline', '02446': 'Brookline', '02447': 'Brookline', '02493': 'Weston', '02021': 'Canton', '02148': 'Malden', '01880': 'Wakefield', '01876': 'Tewksbury', '01969': 'Rowley' };
  function town(z) { var n = +z; return TOWNS[z] || ((n >= 2108 && n <= 2137) || [2163, 2199, 2203, 2210, 2215].indexOf(n) > -1 ? 'Boston' : ''); }
  function near(z) { return ['018', '019', '020', '021', '022', '024'].indexOf(z.slice(0, 3)) > -1; }
  function err(n, on, f) { var e = $('[data-cs-error-for="' + n + '"]', form); if (e) e.hidden = !on; if (f) { if (on) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); } }
  function show(n) {
    n = String(n); step = n; $('.hero').setAttribute('data-step', n); Object.keys(steps).forEach(function (k) { steps[k].hidden = k !== n; });
    live.textContent = n === 'done' ? 'Received' : 'Step ' + n + ' of 2'; bar.style.transform = 'scaleX(' + (n === 'done' ? 1 : n / 2) + ')';
    if (motion) G.fromTo(steps[n].children, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, ease: 'power3.out', clearProps: 'transform,opacity' });
    var f = n === 'done' ? steps.done : n === '1' ? $('input[name=service]:checked', form) || $('input[name=service]', form) : $('#f-name');
    if (f) f.focus({ preventScroll: true });
    if (!DESK.matches) { var t = form.getBoundingClientRect().top; if (t < 60) go(t + w.scrollY - 76); if (motion) setTimeout(function () { ST.refresh(); }, 60); }
  }
  var zip = $('#f-zip'), zt = $('#zip-town');
  zip.addEventListener('input', function () { var v = zip.value.replace(/\D/g, '').slice(0, 5); if (v !== zip.value) zip.value = v; var ok = v.length === 5; zt.textContent = ok ? town(v) : ''; isOut = ok && !near(v); out.hidden = !isOut; if (ok) { err('zip', false, zip); say('s_zip', v); } });
  function one() { var c = $('input[name=service]:checked', form); if (!c) { err('service', true); return; } pick(c.value); show(2); build(c.value); }
  $('[data-cs-next]', form).addEventListener('click', one);
  $$('[data-cs-back]', form).forEach(function (b) { b.addEventListener('click', function () { show(1); }); });
  function pick(k) { err('service', false); var r = $('input[name=service][value="' + k + '"]', form); if (r) r.checked = true; say('s_service', k); }
  var ptr = 0;
  $$('.tile', form).forEach(function (t) {
    var r = $('input', t); t.addEventListener('pointerdown', function () { ptr = Date.now(); });
    r.addEventListener('click', function (e) { if (e.detail > 0 || Date.now() - ptr < 1500) { ptr = 0; pick(r.value); show(2); build(r.value); } });
    r.addEventListener('change', function () { pick(r.value); });
    r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(r.value); show(2); build(r.value); } });
  });
  var dg = function (v) { var x = v.replace(/\D/g, ''); return x.length === 11 && x[0] === '1' ? x.slice(1) : x; }, telOk = function (v) { var x = dg(v); return x.length === 10 && /[2-9]/.test(x[0]); };
  var mask = function (f) { f.addEventListener('blur', function () { var x = dg(f.value); if (x.length === 10) f.value = '(' + x.slice(0, 3) + ') ' + x.slice(3, 6) + '-' + x.slice(6); }); };
  var nm = $('#f-name'), ph = $('#f-phone'), em = $('#f-email'); mask(ph);
  [[nm, 'name', function () { return nm.value.trim().length > 1; }], [ph, 'phone', function () { return telOk(ph.value); }], [zip, 'zip', function () { return /^\d{5}$/.test(zip.value); }], [em, 'email', function () { return !em.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim()); }]].forEach(function (c) { c[0].addEventListener('input', function () { if (c[2]()) err(c[1], false, c[0]); }); c[0]._ok = c[2]; c[0]._n = c[1]; });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (step === '1') return one(); if (step !== '2') return;
    var bad = [nm, ph, zip, em].filter(function (f) { var ok = f._ok(); err(f._n, !ok, f); return !ok; }); if (bad.length) { bad[0].focus(); return; }
    if (form.elements.company_website.value) return;
    var b = $('button[type=submit]', form), t = b.textContent; b.disabled = true; b.textContent = b.getAttribute('data-cs-loading-label');
    setTimeout(function () { b.disabled = false; b.textContent = t; $('[data-done=in]', form).hidden = isOut; $('[data-done=out]', form).hidden = !isOut; show('done'); }, 800);
  });

  /* closing sentence: another way to ask, already filled with what the visitor told us */
  var sf = $('[data-say]'), touched = {};
  function say(n, v) { var f = sf.elements[n]; if (f && !touched[n]) f.value = v; }
  ['s_name', 's_service', 's_zip', 's_phone'].forEach(function (n) { sf.elements[n].addEventListener('input', function () { touched[n] = 1; }); }); mask(sf.elements.s_phone);
  sf.addEventListener('submit', function (e) {
    e.preventDefault(); var x = sf.elements, m = $('[data-say-err]'), q = [[x.s_name, x.s_name.value.trim().length > 1, 'Please enter your full name.'], [x.s_service, !!x.s_service.value, 'Please pick the project closest to yours.'], [x.s_zip, /^\d{5}$/.test(x.s_zip.value), 'Please enter a 5-digit ZIP code.'], [x.s_phone, telOk(x.s_phone.value), 'Please enter a 10-digit phone number so we can reach you.']].filter(function (r) { return !r[1]; })[0];
    m.hidden = !q; if (q) { m.textContent = q[2]; q[0].focus(); return; } var ok = $('[data-say-ok]'); ok.hidden = false; $('button', sf).hidden = true; ok.focus();
  });

  /* ---------- scrolling ---------- */
  function go(y) { if (lenis) lenis.scrollTo(y, { duration: 1.3 }); else w.scrollTo({ top: Math.max(0, y), behavior: RM ? 'auto' : 'smooth' }); }
  if (motion && FINE && w.Lenis && DESK.matches) { lenis = new w.Lenis({ duration: 1.1, smoothWheel: true }); lenis.on('scroll', ST.update); G.ticker.add(function (t) { lenis.raf(t * 1000); }); G.ticker.lagSmoothing(0); }
  var menuB = $('.top__menu'), menu = $('#menu');
  function menuSet(on) { menuB.setAttribute('aria-expanded', String(on)); menu.hidden = !on; d.body.style.overflow = on ? 'hidden' : ''; if (on && motion) G.from('#menu nav a', { y: 30, opacity: 0, stagger: .04, duration: .5, ease: 'power3.out' }); }
  menuB.addEventListener('click', function () { menuSet(menu.hidden); }); d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { menuSet(false); menuB.focus(); } });
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return; var id = a.getAttribute('href'), t = $(id); if (!t) return; e.preventDefault(); if (!menu.hidden) menuSet(false);
    if (id === '#estimate') { var k = a.getAttribute('data-service'); if (k) { pick(k); setTimeout(function () { build(k); }, 700); if (step === '1') show(2); } go(DESK.matches ? 0 : form.getBoundingClientRect().top + w.scrollY - 76); setTimeout(function () { var f = step === '2' ? nm : null; if (f) f.focus({ preventScroll: true }); }, RM ? 0 : 1300); return; }
    if (a.hasAttribute('data-try')) { var o = $('input[name=see][value=grey]'); setTimeout(function () { o.checked = true; o.dispatchEvent(new Event('change', { bubbles: true })); }, 1300); t = $('.see__box'); }
    go(id === '#hero' ? 0 : t.getBoundingClientRect().top + w.scrollY - (a.hasAttribute('data-try') ? 110 : 40));
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); t.style.outline = 'none';
  });
  var top = $('[data-top]'), dock = $('[data-dock]');
  var onS = function () { top.classList.toggle('is-on', w.scrollY > (DESK.matches ? w.innerHeight * .7 : 20)); }; w.addEventListener('scroll', onS, { passive: true }); onS();
  if (w.IntersectionObserver) { var vis = {}; var io = new IntersectionObserver(function (r) { r.forEach(function (x) { vis[x.target.id] = x.isIntersecting; }); dock.classList.toggle('is-on', !vis.estimate && !vis.talk && w.scrollY > 300); }); io.observe(form); io.observe($('#talk')); }

  /* ---------- reviews ---------- */
  var qs = $$('.quote'), qi = 0; $$('[data-q]').forEach(function (b) { b.addEventListener('click', function () { qs[qi].classList.remove('is-on'); qi = (qi + +b.getAttribute('data-q') + qs.length) % qs.length; qs[qi].classList.add('is-on'); $('[data-qn]').textContent = (qi + 1) + ' / ' + qs.length; }); });

  /* ---------- see it before we start ---------- */
  var SG = [.24, .60, .30, .02, .55, .5, .2, 1.6], seeEl = $('#seeStage'), see = null, seeImg = $('img', seeEl), seeTag = $('[data-see-tag]');
  var SS = { before: { src: 'assets/img/pv-before-1140', one: 1, geo: SG }, golden: { src: 'assets/img/pv-golden-1140', one: 1, geo: SG }, grey: { src: 'assets/img/pv-grey-1140', one: 1, geo: SG } };
  function when(el, fn, m) { if (!w.IntersectionObserver) return fn(); var o = new IntersectionObserver(function (r) { if (r[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: m || '600px 0px' }); o.observe(el); }
  /* the room shows how it works once, by itself, then it belongs to the visitor */
  var seeR = $$('input[name=see]'), seeBox = $('.see__box'), seeT = 0, seeMine = false;
  function lay(k, ms) { seeR.forEach(function (r) { r.checked = r.value === k; }); seeTag.textContent = k === 'before' ? 'Real photo' : 'Illustrative preview'; if (see && see.ok) see.go(k, { ms: ms || 1300 }); else seeImg.src = SS[k].src + '.webp'; }
  function mine() { seeMine = true; clearTimeout(seeT); seeBox.classList.remove('is-demo'); }
  function demo(list) { if (seeMine || !list.length) { seeBox.classList.remove('is-demo'); return; } seeBox.classList.toggle('is-demo', list.length > 1); lay(list[0], 1700); seeT = setTimeout(function () { demo(list.slice(1)); }, 4200); }
  when(seeEl, function () { see = new w.BonaStage(seeEl, { ratio: 1140 / 495, fy: .8, scenes: SS }); if (!see.ok) return; if (RM) { see.set('golden'); return; } lay('before'); see.set('before').then(function () { see.load('golden'); see.load('grey'); when(seeEl, function () { seeT = setTimeout(function () { demo(['golden', 'grey', 'golden']); }, 900); }, '-35% 0px'); }); });
  seeR.forEach(function (r) { r.addEventListener('change', function () { if (!r.checked) return; mine(); lay(r.value); }); });
  $('[data-see-next]').addEventListener('click', function () { var on = seeR.filter(function (r) { return r.checked; })[0]; mine(); lay(on && on.value === 'golden' ? 'grey' : 'golden'); });
  seeEl.addEventListener('click', function (e) { if (!e.target.closest('button')) $('[data-see-next]').click(); });

  /* ---------- process: one porch, four moments ---------- */
  var cur = 0, pr = null, prEl = $('#procStage'), mv = $$('[data-moves] li'), pc = $('[data-proc-cap]');
  when(prEl, function () { pr = new w.BonaStage(prEl, { scenes: SC, fy: .62 }); if (pr.ok) { pr.set('deck-' + (cur ? mv[cur].getAttribute('data-img') : 'a')); ['deck-b', 'deck-0', 'deck-2'].forEach(function (k) { pr.load(k); }); } });
  function move(i) { if (i === cur) return; cur = i; pc.textContent = mv[i].getAttribute('data-cap'); if (pr) pr.go('deck-' + mv[i].getAttribute('data-img'), { ms: 1300 }); }
  /* which item sits on the reading line right now (works for slow scroll and for jumps) */
  function centre(list, fn) { var q = 0, f = function () { q = 0; var y = w.innerHeight * (DESK.matches ? .52 : .64), n = 0; list.forEach(function (l, i) { if (l.getBoundingClientRect().top < y) n = i; }); fn(n); }; w.addEventListener('scroll', function () { if (!q) q = requestAnimationFrame(f); }, { passive: true }); f(); }
  centre(mv, move);

  /* ---------- the estimate, part by part ---------- */
  var ep = $('[data-est]'), parts = $$('[data-part]'); parts[0].classList.add('is-on'); when(ep, function () { ep.classList.add('is-in'); }, '-30% 0px');
  var pi = -1; centre(parts, function (i) { if (i === pi) return; pi = i; ep.setAttribute('data-est', parts[i].getAttribute('data-part')); parts.forEach(function (p, n) { p.classList.toggle('is-on', n === i); }); });

  /* ---------- vinyl: planks slide in and click ---------- */
  var fl = $('[data-floor]'), all = [];
  for (var c = 0; c < 12; c++) { var col = d.createElement('div'); col.className = 'floor__c'; col.style.marginTop = -(c * 37 % 46) + '%'; for (var r = 0; r < 4; r++) { var pk = d.createElement('i'); pk.style.backgroundPosition = ((c * 53 + r * 31) % 100) + '% ' + ((c * 29 + r * 47) % 100) + '%'; pk.style.filter = 'brightness(' + (.94 + ((c * 7 + r * 5) % 9) / 80) + ')'; col.appendChild(pk); all.push([pk, r, c]); } fl.appendChild(col); }
  when(fl, function () { all.forEach(function (a) { a[0].style.backgroundImage = 'url(assets/img/tx-' + (a[2] < 6 ? 'golden' : 'grey') + '-1000.webp)'; }); }, '1400px 0px');

  /* the rail moves sideways: fetch its photos before it arrives */
  when($('#projects'), function () { $$('#projects img[loading]').forEach(function (i) { i.loading = 'eager'; }); }, '1200px 0px');

  /* ---------- video: only when on screen ---------- */
  if (!RM && w.IntersectionObserver) { var vo = new IntersectionObserver(function (r) { r.forEach(function (x) { var v = x.target; if (x.isIntersecting) { if (!v.src) v.src = v.getAttribute('data-src'); var p = v.play(); if (p) p.catch(function () { }); } else if (v.src) v.pause(); }); }, { threshold: .15 }); $$('.job__v video,.clip').forEach(function (v) { vo.observe(v); }); }
  if (FINE && !RM) $$('.card').forEach(function (k) { var v = $('video', k), m = $('.card__m', k); if (!v) return; k.addEventListener('pointerenter', function () { if (!v.src) v.src = v.getAttribute('data-src'); var p = v.play(); if (p) p.then(function () { m.classList.add('is-play'); }).catch(function () { }); }); k.addEventListener('pointerleave', function () { m.classList.remove('is-play'); v.pause(); }); });

  /* phones and tablets: one canvas draws the same floor (48 tilted layers flickered on real phones) */
  var FQ = [[0,2,-16,28,113,28,-183,766,-411,766],[0,3,109,38,239,38,40,783,-190,783],[1,3,-190,783,40,783,-1455,6374,-2433,6374],[0,4,236,48,368,48,268,801,35,801],[1,4,35,801,268,801,-484,6421,-1468,6421],[0,5,367,59,500,59,500,819,265,819],[1,5,265,819,500,819,500,6468,-490,6468],[0,6,500,17,628,17,725,748,500,748],[1,6,500,748,725,748,1465,6279,500,6279],[0,7,629,27,758,27,955,764,727,764],[1,7,727,764,955,764,2441,6323,1471,6323],[0,8,760,37,891,37,1189,782,960,782],[1,8,960,782,1189,782,3431,6370,2454,6370],[0,9,895,47,1026,47,1428,799,1196,799]];
  var fcv = d.createElement('canvas'), fcx = fcv.getContext('2d'), fim = null, fs = { t: 1 }, fEnd = 0;
  FQ.forEach(function (k) { k.at = k[0] * 1.5 + (k[1] < 6 ? k[1] - 2 : 9 - k[1]) * .4; fEnd = Math.max(fEnd, k.at + 1);
    if (k[1] === (k[0] ? 3 : 2)) k[2] = k[8] = -4000; if (k[1] === (k[0] ? 8 : 9)) k[4] = k[6] = 5000; }); /* outer planks also cover the corners */
  fl.parentNode.insertBefore(fcv, fl);
  function drawFloor() {
    if (DESK.matches || !fim) return;
    var W = fcv.clientWidth, H = fcv.clientHeight, r = Math.min(w.devicePixelRatio || 1, 2), pw = Math.round(W * r), ph = Math.round(H * r);
    if (fcv.width !== pw || fcv.height !== ph) { fcv.width = pw; fcv.height = ph; }
    var z = Math.max(pw / fim.width, ph / fim.height), iw = fim.width * z, ih = fim.height * z, ox = (pw - iw) / 2, t = fs.t * (fEnd + .8);
    fcx.setTransform(1, 0, 0, 1, 0, 0); fcx.globalAlpha = 1; fcx.clearRect(0, 0, pw, ph);
    if (fs.t >= 1) { fcx.drawImage(fim, ox, 0, iw, ih); return; }
    FQ.forEach(function (k) {
      var p = Math.max(0, Math.min(1, t - k.at)); if (!p) return; p = 1 - (1 - p) * (1 - p);
      fcx.save(); fcx.globalAlpha = p; fcx.translate(ox, (1 - p) * ph * .7); fcx.beginPath();
      for (var i = 2; i < 10; i += 2) fcx[i > 2 ? 'lineTo' : 'moveTo'](k[i] / 1000 * iw, k[i + 1] / 1000 * ih);
      fcx.closePath(); fcx.clip(); fcx.drawImage(fim, 0, 0, iw, ih); fcx.restore();
    });
    if (t > fEnd) { fcx.globalAlpha = Math.min(1, (t - fEnd) / .8); fcx.drawImage(fim, ox, 0, iw, ih); }
  }
  function loadFloor() { if (DESK.matches || loadFloor.on) return; loadFloor.on = 1; var i = new Image(); i.onload = function () { fim = i; drawFloor(); }; i.src = 'assets/img/floor-m.webp'; }
  when(fcv.parentNode, loadFloor, '1200px 0px'); w.addEventListener('resize', function () { if (fcv.clientWidth) { loadFloor(); drawFloor(); } });

  /* ---------- area ---------- */
  $('[data-azip]').addEventListener('submit', function (e) { e.preventDefault(); var i = $('#a-zip'), v = i.value.replace(/\D/g, ''), o = $('[data-azip-r]'); $$('.map__on').forEach(function (p) { p.classList.remove('is-hit'); }); if (v.length !== 5) { o.textContent = 'Please enter a 5-digit ZIP code.'; i.focus(); return; } var t = town(v); if (t) { var h = $('.map__on[data-town="' + t + '"]'); if (h) h.classList.add('is-hit'); } o.textContent = t ? 'Yes, we work in ' + t + '.' : near(v) ? 'That’s close to the towns we work in.' : 'That ZIP is a little outside the towns we usually work in.'; var a = d.createElement('a'); a.href = '#estimate'; a.textContent = ' Continue with this ZIP'; o.appendChild(a); zip.value = v; zip.dispatchEvent(new Event('input')); });

  /* ---------- open now ---------- */
  (function () { try { var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()), g = function (t) { return f.filter(function (x) { return x.type === t; })[0].value; }, D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], F = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], i = D.indexOf(g('weekday')), m = +g('hour') * 60 + +g('minute'), H = [null, [8, 17], [8, 17], [8, 17], [8, 17], [8, 17], [9, 14]], o = $('[data-open]'), h12 = function (h) { return (h > 12 ? h - 12 : h) + (h >= 12 ? ' PM' : ' AM'); }, t = H[i]; if (t && m >= t[0] * 60 && m < t[1] * 60) { o.textContent = 'Open now · until ' + h12(t[1]) + ' in Peabody'; o.classList.add('is-open'); return; } for (var k = (t && m < t[0] * 60) ? 0 : 1; k < 8; k++) { var n = (i + k) % 7; if (H[n]) { o.textContent = 'Opens ' + (k === 0 ? 'today' : F[n]) + ' at ' + h12(H[n][0]); return; } } } catch (e) { } })();

  if (!motion) return;
  /* ---------- motion ---------- */
  function split(el) { if (el._w) return el._w; var o = []; (function walk(n) { Array.prototype.slice.call(n.childNodes).forEach(function (c) { if (c.nodeType === 3) { var f = d.createDocumentFragment(); c.textContent.split(/([ \n]+)/).forEach(function (t) { if (!t) return; if (/^[ \n]+$/.test(t)) { f.appendChild(d.createTextNode(' ')); return; } t.split('\u00a0').forEach(function (u, i) { if (i) f.appendChild(d.createTextNode('\u00a0')); var a = d.createElement('span'), b = d.createElement('span'); a.className = 'w'; b.textContent = u; a.appendChild(b); f.appendChild(a); o.push(b); }); }); n.replaceChild(f, c); } else if (c.nodeType === 1) walk(c); }); })(el); return (el._w = o); }
  function start() {
    $$('[data-split]').forEach(function (h) { var ws = split(h), isH = h.classList.contains('hero__h1'); G.from(ws, { yPercent: 112, duration: isH ? 1.1 : .95, stagger: isH ? .075 : .045, ease: 'power4.out', delay: isH ? .1 : 0, scrollTrigger: isH ? null : { trigger: h, start: 'top 86%' } }); });
    G.from('.hero__eye,.hero__sub,.hero__also,.hero__trust', { y: 18, opacity: 0, duration: .8, stagger: .1, delay: .45, ease: 'power3.out' }); G.from('.slab', { yPercent: 14, duration: 1, delay: .25, ease: 'power4.out', clearProps: 'transform' });
    $$('[data-ink]').forEach(function (b) { var ws = split(b); G.fromTo(ws, { opacity: .24 }, { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: b, start: 'top 82%', end: 'bottom 58%', scrub: true } }); });
    var mm = G.matchMedia();
    mm.add('(min-width: 1000px)', function () {
      var rail = $('[data-rail]'), dist = function () { return rail.scrollWidth - root.clientWidth; }, jn = $('[data-jn]'), jobs = $$('.job');
      G.to(rail, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: '[data-pin]', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 }, onUpdate: function () { var x = w.innerWidth * .3, n = 0; jobs.forEach(function (j, i) { if (j.getBoundingClientRect().left < x) n = i; }); if (this.progress() > .97) n = jobs.length - 1; jn.textContent = n + 1; } });
      G.to('[data-level]', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '[data-pin]', start: 'top top', end: function () { return '+=' + dist(); }, scrub: .6 } });
      
      G.to('.hero__copy', { y: -90, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      G.fromTo('.fam__p img', { scale: 1.08 }, { scale: 1, ease: 'none', transformOrigin: '50% 30%', scrollTrigger: { trigger: '.fam', start: 'top bottom', end: 'top top', scrub: true } });
    });
    G.to('[data-par]', { yPercent: -15, ease: 'none', scrollTrigger: { trigger: '.crew', start: 'top bottom', end: 'bottom top', scrub: true } });
    /* planks: the scroll lays the floor, and scrolling back lifts it */
    /* sticky, not a GSAP pin: the section holds without any jump when it locks and lets go */
    var vin = $('.vin'), run = document.createElement('div'); vin.parentNode.insertBefore(run, vin); run.appendChild(vin);
    var hold = function () { var on = DESK.matches, h = vin.offsetHeight; run.style.height = on ? h + w.innerHeight * 1.3 + 'px' : ''; vin.style.position = on ? 'sticky' : ''; vin.style.top = on ? Math.min(0, w.innerHeight - h) + 'px' : ''; };
    hold(); ST.addEventListener('refreshInit', hold);
    var laidM = function () {
      fs.t = 0; drawFloor();
      var tl = G.timeline({ scrollTrigger: { trigger: '.floor', start: 'top 88%', end: 'top 18%', scrub: .4 } });
      tl.to(fs, { t: 1, duration: 1, ease: 'none', onUpdate: drawFloor }).fromTo('.floor__n', { opacity: 0 }, { opacity: 1, duration: .15 }, .85).to({}, { duration: .12 });
      return function () { fs.t = 1; };
    };
    var laid = function () {
      var tl = G.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: run, start: function () { return 'top top-=' + Math.max(0, vin.offsetHeight - w.innerHeight); }, end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true } });
      all.forEach(function (a) { var at = a[1] * 1.15 + (a[2] < 6 ? a[2] : 11 - a[2]) * .3; tl.fromTo(a[0], { y: 420, opacity: 0 }, { y: 0, opacity: 1, duration: .9 }, at); });
      tl.fromTo('.floor__n', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8 }, '>-.4'); tl.to({}, { duration: .7 });
    };
    mm.add('(min-width: 1000px)', laid); mm.add('(max-width: 999px)', laidM);
    G.from('.map__ray', { opacity: 0, stagger: .07, duration: .5, scrollTrigger: { trigger: '.map', start: 'top 60%' } }); G.from('.map__pt', { opacity: 0, scale: .4, transformOrigin: '50% 50%', stagger: .07, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: '.map', start: 'top 62%' } });
    $$('.serv__more li,.why li,.faq details').forEach(function (e) { G.from(e, { y: 28, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 94%' } }); });
    w.addEventListener('load', function () { ST.refresh(); });
  }
  if (d.fonts && d.fonts.ready) { var st = false, s1 = function () { if (!st) { st = true; start(); } }; d.fonts.ready.then(s1); setTimeout(s1, 900); } else start();
})();
