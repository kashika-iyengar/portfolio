/* =====================================================================
   AJRAKH — motion and interaction layer (home page and project pages).
   1  one ajrakh block, drawn in code, reused as every border
   2  borders print block by block as they scroll in
   3  progress strip + nav star
   4  project numbers, steam corners
   5  intermission A: the steamer far too big (pinned, scrubbed)
   6  intermission B: the block builds itself; the field flips under the cursor
   7  jaali: screen between pages, portrait reveal
   8  small things: lotus full stop, hand-drawn ring, footer lotus
   ===================================================================== */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  const motion = hasGsap && !reduce;
  if (motion) document.documentElement.classList.add('ak-motion');
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];

  /* ---------------- 1  the block ---------------- */
  const star = (cx, cy, R, r = R * 0.765) => {
    let d = '';
    for (let i = 0; i < 16; i++) {
      const a = (i * 22.5 - 90) * Math.PI / 180, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2);
    }
    return d + 'Z';
  };
  const CORNERS = [[0, 0], [60, 0], [0, 60], [60, 60]];
  const lattice = () => {
    let d = '';
    for (const [x, y] of CORNERS) {              // diagonals: star tip to corner ring
      const sx = Math.sign(x - 30), sy = Math.sign(y - 30);
      d += `M${30 + sx * 12.02} ${30 + sy * 12.02}L${x - sx * 4.95} ${y - sy * 4.95}`;
    }
    d += 'M30 13V4M30 47V56M13 30H4M47 30H56';  // straights: star tip to edge diamond
    return d;
  };
  const diamonds = 'M26 0 30 4 34 0 30-4ZM26 60 30 56 34 60 30 64ZM0 26 4 30 0 34-4 30ZM60 26 56 30 60 34 64 30Z';
  const tile = ({ bg, line, accent, dot }) => {
    const rings = CORNERS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('');
    const dots = CORNERS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2"/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">` +
      (bg ? `<rect width="60" height="60" fill="${bg}"/>` : '') +
      `<g fill="none" stroke="${line}" stroke-width="1.4"><path d="${star(30, 30, 17)}"/>${rings}<path d="${lattice()}"/></g>` +
      `<g fill="${line}">${dots}<path d="${diamonds}"/></g>` +
      `<path d="${star(30, 30, 9)}" fill="${accent}"/><circle cx="30" cy="30" r="2.2" fill="${dot}"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
  const root = document.documentElement.style;
  root.setProperty('--ak-ink', tile({ line: '#202020', accent: '#8E3B23', dot: '#F1EADB' }));
  root.setProperty('--ak-light', tile({ bg: '#26335F', line: '#F1EADB', accent: '#8E3B23', dot: '#F1EADB' }));
  root.setProperty('--ak-kit', tile({ line: '#9C2823', accent: '#3D702D', dot: '#F5C736' }));

  /* ---------------- 1b  truck art: the print goes on the truck, not on a project ---------------- */
  const rigSvg = $('#rig svg');
  if (rigSvg) {
    const uri = tile({ bg: '#C4492F', line: '#F1EADB', accent: '#F5C736', dot: '#202020' }).slice(5, -2);
    rigSvg.insertAdjacentHTML('afterbegin', `<defs>
      <pattern id="akDeck" width="16" height="16" patternUnits="userSpaceOnUse"><image href="${uri}" width="16" height="16"/></pattern>
      <pattern id="akCab" width="22" height="22" patternUnits="userSpaceOnUse" y="298"><image href="${uri}" width="22" height="22"/></pattern></defs>`);
    rigSvg.insertAdjacentHTML('beforeend', `<g class="ak-truckart">
      <rect x="24" y="352" width="850" height="16" fill="url(#akDeck)"/>
      <rect x="884" y="298" width="262" height="22" fill="url(#akCab)"/>
      <path d="M884 296H1146M884 322H1146" stroke="#F5C736" stroke-width="2"/></g>`);
  }

  /* ---------------- 2  borders, printed block by block ---------------- */
  const pack = document.body.classList.contains('ak-case') ? null : $('#packaging');
  if (pack) pack.insertAdjacentHTML('beforeend', '<div class="ak-band" aria-hidden="true"></div>');
  const fillBand = band => {
    const size = parseFloat(getComputedStyle(band).height) - 10 || 36;
    const n = Math.ceil(band.clientWidth / size) + 1;
    band.innerHTML = '<i></i>'.repeat(n);
    return $$('i', band);
  };
  $$('.ak-band').forEach(band => {
    const tiles = fillBand(band);
    if (!motion) return;
    gsap.from(tiles, {
      opacity: 0, scale: 1.35, rotate: () => gsap.utils.random(-10, 10), duration: .45, ease: 'power3.out',
      stagger: { each: .022 },
      scrollTrigger: { trigger: band, start: 'top 92%', once: true },
    });
  });
  let bw = innerWidth;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - bw) < 40) return;
    bw = innerWidth;
    $$('.ak-band').forEach(fillBand);
  });

  /* ---------------- 3  progress strip + nav star ---------------- */
  const prog = $('#akProg');
  const navStar = $('#akNavStar');
  const nav = $('.nav');
  const navA = $$('.nav ul a'), byText = t => navA.find(a => a.textContent.trim().toLowerCase() === t);
  const links = { work: byText('work'), about: byText('about'), contact: byText('contact') };
  const isCase = document.body.classList.contains('ak-case');
  let current = '';
  const placeStar = key => {
    if (key === current || !navStar) return;
    current = key;
    if (!key) { navStar.style.opacity = 0; return; }
    const a = links[key]; if (!a) return;
    const nb = nav.getBoundingClientRect(), ab = a.getBoundingClientRect();
    const x = ab.left - nb.left + ab.width / 2 - 4.5;
    navStar.style.left = '0'; navStar.style.right = 'auto';
    if (motion) gsap.to(navStar, { x, opacity: 1, rotate: '+=90', duration: .6, ease: 'power3.out' });
    else { navStar.style.transform = `translateX(${x}px)`; navStar.style.opacity = 1; }
  };
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.setProperty('--p', (max > 0 ? scrollY / max * 100 : 0).toFixed(2) + '%');
    const mid = innerHeight * .5, top = id => $(id)?.getBoundingClientRect().top ?? 1e9;
    if (isCase) { placeStar('work'); return; }
    placeStar(top('#contact') < mid ? 'contact' : top('#about') < mid ? 'about' : top('#matrix') < mid ? 'work' : '');
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { current = ''; onScroll(); });
  onScroll();

  /* ---------------- 4  project numbers, steam corners ---------------- */
  const medal = `<svg viewBox="0 0 40 40"><path d="${star(20, 20, 19, 14.6)}"/></svg>`;
  if (!isCase) [['#inside-out', '01'], ['#form', '02'], ['#nail-cutter', '03'], ['#packaging', '04']].forEach(([id, n]) => {
    const sec = $(id); if (!sec) return;
    sec.insertAdjacentHTML('afterbegin', `<span class="ak-no" aria-hidden="true">${medal}${n}</span>`);
    if (motion) gsap.from($('.ak-no', sec), { rotate: -135, scale: .3, opacity: 0, duration: .9, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: sec, start: 'top 75%', once: true } });
  });
  // project pages: each chapter number sits in the same star
  $$('.ch-head .n').forEach(n => {
    const t = n.firstChild;
    if (!t || t.nodeType !== 3 || !/^\s*\d+\s*$/.test(t.textContent)) return;
    const num = t.textContent.trim();
    t.replaceWith(Object.assign(document.createElement('span'), { className: 'ak-cn', innerHTML: medal + num }));
    if (motion) gsap.from($('.ak-cn', n), { rotate: -135, scale: .3, opacity: 0, duration: .8, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: n, start: 'top 85%', once: true } });
  });
  const plate = $('.s2 .plate');
  if (plate) {
    const c = `<svg viewBox="0 0 30 30"><path d="M1 29V1h28"/><path d="${star(9, 9, 5)}"/><path d="M17 1v4M1 17h4"/></svg>`;
    plate.insertAdjacentHTML('beforeend', ['tl', 'tr', 'br', 'bl'].map(k => `<span class="ak-corner ${k}" aria-hidden="true">${c}</span>`).join(''));
    if (motion) gsap.from($$('.ak-corner', plate), { scale: 0, opacity: 0, duration: .6, ease: 'back.out(2)', stagger: .12,
      scrollTrigger: { trigger: plate, start: 'top 75%', once: true } });
  }

  /* ---------------- 5  intermission A: not to scale ---------------- */
  const float = $('#akFloat');
  if (float && motion) {
    const giant = $('.ak-giant', float), n1 = $('.n1', float);
    if (!phone) {
      gsap.timeline({ scrollTrigger: { trigger: float, start: 'top top', end: '+=170%', scrub: .7, pin: true, anticipatePin: 1 } })
        .fromTo(giant, { scale: .32, rotate: -24, xPercent: 55, yPercent: 10 }, { scale: 2.1, rotate: 9, xPercent: -25, yPercent: -6, ease: 'none', duration: 1 }, 0)
        .fromTo(n1, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .12 }, .12);
    } else {
      gsap.fromTo(giant, { scale: .7, rotate: -12 }, { scale: 1.2, rotate: 6, ease: 'none',
        scrollTrigger: { trigger: float, start: 'top bottom', end: 'bottom top', scrub: .5 } });
    }
  }

  /* ---------------- 5b  breather: in, out, then the star becomes the next section ---------------- */
  const breath = $('#akBreath');
  if (breath && motion && phone) {
    // phones: no scroll-tied scene, the star just breathes while it is on screen
    new IntersectionObserver(([e]) => breath.classList.toggle('live', e.isIntersecting), { threshold: .25 }).observe(breath);
  } else if (breath && motion) {
    const bstar = $('.ak-bstar', breath), bin = $('.ak-bt .in', breath), bout = $('.ak-bt .out', breath), bs = $('.ak-bs', breath);
    // how far the star must grow to cover the whole screen (its inner points must pass the corners)
    const cover = () => {
      const b = $('.ak-bwrap', breath).getBoundingClientRect();
      const sec = breath.getBoundingClientRect();           // stage sits at the section top while pinned
      const cx = b.left + b.width / 2, cy = b.top - sec.top + b.height / 2;
      const far = Math.max(...[[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]].map(([x, y]) => Math.hypot(x - cx, y - cy)));
      return far / (b.width * .363) * 1.06;                 // .363 = the star's inner radius as a share of its box
    };
    gsap.timeline({ scrollTrigger: { trigger: breath, start: 'top top', end: 'bottom bottom', scrub: .8, invalidateOnRefresh: true } })
      .to(bstar, { scale: 1.7, rotate: 45, ease: 'sine.inOut', duration: .3 }, 0)
      .to(bin, { opacity: 0, y: -10, duration: .06 }, .3)
      .fromTo(bout, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .06 }, .33)
      .to(bstar, { scale: .7, rotate: 0, ease: 'sine.inOut', duration: .27 }, .33)
      .to([bout, bs], { opacity: 0, duration: .06 }, .62)
      .to(bstar, { scale: cover, rotate: 90, ease: 'power2.in', duration: .38 }, .62)
      // whatever the screen, the stage itself ends in indigo, so the next section always follows on
      .to($('.ak-breath-stage', breath), { backgroundColor: '#26335F', ease: 'none', duration: .12 }, .88);
  }

  /* ---------------- 6  intermission B: the block, then the field ---------------- */
  const block = $('#akBlock');
  if (block) {
    const NS = 'http://www.w3.org/2000/svg';
    const add = (step, tag, attrs) => {
      const el = document.createElementNS(NS, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      el.setAttribute('data-step', step);
      if (!['fill', 'dot'].includes(attrs.class)) el.setAttribute('pathLength', '1');
      block.appendChild(el);
      return el;
    };
    add(-1, 'circle', { cx: 30, cy: 30, r: 17, class: 'guide' });
    add(-1, 'path', { d: 'M30 4V56M4 30H56', class: 'guide' });
    add(0, 'rect', { x: 18, y: 18, width: 24, height: 24 });
    add(1, 'rect', { x: 18, y: 18, width: 24, height: 24, transform: 'rotate(45 30 30)' });
    add(2, 'path', { d: star(30, 30, 17) });
    CORNERS.forEach(([x, y]) => add(3, 'circle', { cx: x, cy: y, r: 7 }));
    add(3, 'path', { d: lattice() });
    add(3, 'path', { d: diamonds });
    add(4, 'path', { d: star(30, 30, 9), class: 'fill' });
    add(4, 'circle', { cx: 30, cy: 30, r: 2.2, class: 'dot' });
    const caps = $$('.ak-block figcaption span');
    const steps = [0, 1, 2, 3, 4].map(n => $$(`[data-step="${n}"]`, block));
    if (motion) {
      steps.forEach((els, n) => els.forEach(el => {
        if (el.classList.contains('fill') || el.classList.contains('dot')) gsap.set(el, { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
        else gsap.set(el, { strokeDasharray: 1, strokeDashoffset: 1 });
      }));
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '#akField', start: 'top 70%', end: 'top 5%', scrub: .6,
          onUpdate: self => caps.forEach((c, i) => c.classList.toggle('on', self.progress >= i / 5 + .02)) },
      });
      steps.forEach((els, n) => els.forEach(el => {
        if (el.classList.contains('fill') || el.classList.contains('dot')) tl.to(el, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(2)' }, n);
        else tl.to(el, { strokeDashoffset: 0, duration: 1, ease: 'none' }, n);
      }));
    } else caps.forEach(c => c.classList.add('on'));
  }

  const grid = $('#akGrid');
  if (grid) {
    const cols = phone ? 8 : 16, rows = phone ? 5 : 5;
    grid.style.setProperty('--cols', cols);
    const n = cols * rows, lotusAt = Math.floor(n * .3 + Math.random() * n * .6);
    const lotus = $('.ak-dot .lotus')?.outerHTML || '';
    grid.innerHTML = Array.from({ length: n }, (_, i) =>
      i === lotusAt ? `<i class="lotus-tile"><b></b><u>${lotus}</u></i>` : '<i><b></b><u></u></i>').join('');
    const tiles = $$('i', grid), timers = new Map();
    const flip = (t, hold = 900) => {
      t.classList.add('on');
      clearTimeout(timers.get(t));
      timers.set(t, setTimeout(() => t.classList.remove('on'), t.classList.contains('lotus-tile') ? hold * 3 : hold));
    };
    grid.addEventListener('pointermove', e => {
      const reach = grid.clientWidth / cols * 1.05;
      for (const t of tiles) {
        const r = t.getBoundingClientRect();
        if (Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY) < reach) flip(t);
      }
    });
    grid.addEventListener('pointerdown', e => { const t = e.target.closest('i'); if (t) flip(t, 1600); });
    if (motion) gsap.from(tiles, { opacity: 0, scale: .4, duration: .5, ease: 'power3.out',
      stagger: { each: .012, grid: [rows, cols], from: 'center' },
      scrollTrigger: { trigger: grid, start: 'top 85%', once: true } });
  }

  /* ---------------- 7  jaali ---------------- */
  // A screen of colour with star-shaped holes. t = 0 closed, t = 1 fully open.
  // Holes open first near (ox, oy) and spread outwards, like light finding the perforations.
  const jaali = (ctx, w, h, t, { cell, color, ox = w / 2, oy = h / 2 }) => {
    ctx.clearRect(0, 0, w, h);
    if (t >= 1) return;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    if (t <= 0) return;
    const maxD = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
    const holes = [];
    for (let y = 0; y < h + cell; y += cell) for (let x = 0; x < w + cell; x += cell) {
      const cx = x + cell / 2, cy = y + cell / 2;
      const local = Math.min(1, Math.max(0, t * 1.6 - Math.hypot(cx - ox, cy - oy) / maxD * .6));
      if (local > 0) holes.push([cx, cy, local * cell * .95]);
    }
    ctx.globalCompositeOperation = 'destination-out';
    for (const [cx, cy, R] of holes) { ctx.fill(new Path2D(star(cx, cy, R))); }
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(241,234,219,.28)';
    ctx.lineWidth = 1;
    for (const [cx, cy, R] of holes) if (R < cell * .8) ctx.stroke(new Path2D(star(cx, cy, R + 3)));
  };
  const sizeCanvas = (cv, w, h) => {
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0);
    return ctx;
  };

  // between pages
  const screen = $('#akScreen');
  if (screen && motion) {
    let ctx = sizeCanvas(screen, innerWidth, innerHeight);
    const st = { t: 0 };
    const cell = phone ? 46 : 64;
    let origin = { ox: innerWidth / 2, oy: innerHeight * .45 };
    const draw = () => jaali(ctx, innerWidth, innerHeight, st.t, { cell, color: '#26335F', ...origin });
    draw();
    gsap.to(st, { t: 1, duration: 1.15, ease: 'power2.inOut', delay: .15, onUpdate: draw });
    // never leave the screen up if frames stall (background tab, slow device)
    setTimeout(() => { if (!screen.classList.contains('busy') && st.t < 1) { gsap.killTweensOf(st); st.t = 1; draw(); } }, 2500);
    addEventListener('resize', () => { ctx = sizeCanvas(screen, innerWidth, innerHeight); draw(); });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
      const url = new URL(a.href, location.href);
      if (!/\.html$/.test(url.pathname) || url.pathname === location.pathname) return;
      e.preventDefault();
      origin = { ox: e.clientX || innerWidth / 2, oy: e.clientY || innerHeight / 2 };
      screen.classList.add('busy');
      gsap.killTweensOf(st);
      gsap.to(st, { t: 0, duration: .75, ease: 'power2.in', onUpdate: draw, onComplete: () => { location.href = url.href; } });
    });
    addEventListener('pageshow', e => { if (e.persisted) { st.t = 1; draw(); screen.classList.remove('busy'); } });
  }

  // portrait, behind a jaali that opens as you reach it
  const portrait = $('.about .portrait');
  if (portrait && motion) {
    const wrap = document.createElement('div');
    wrap.className = 'ak-jw';
    portrait.before(wrap); wrap.appendChild(portrait);
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    wrap.appendChild(cv);
    const bg = getComputedStyle($('#about')).backgroundColor;
    const color = bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : '#F1EADB';
    let ctx, w, h;
    const st = { t: 0 };
    const draw = () => jaali(ctx, w, h, st.t, { cell: phone ? 26 : 34, color, ox: w / 2, oy: h * .4 });
    const size = () => { w = wrap.clientWidth; h = wrap.clientHeight; ctx = sizeCanvas(cv, w, h); draw(); };
    size();
    new ResizeObserver(size).observe(wrap);
    gsap.to(st, { t: 1, ease: 'none', onUpdate: draw,
      scrollTrigger: { trigger: wrap, start: 'top 88%', end: 'top 30%', scrub: .5 } });
  }

  /* ---------------- 8  small things ---------------- */
  if (motion) {
    const ring = $('.ak-ring path');
    if (ring) { ring.setAttribute('pathLength', '1'); gsap.to(ring, { strokeDashoffset: 0, duration: 1.2, delay: 1.3, ease: 'power2.inOut' }); }
    const end = $$('.ak-end .lotus path');
    end.forEach(p => p.setAttribute('pathLength', '1'));
    if (end.length) gsap.to(end, { strokeDashoffset: 0, duration: 1, ease: 'power2.out', stagger: .15,
      scrollTrigger: { trigger: '.ak-end', start: 'top 98%', once: true } });
  }

  // Images further down load late and make the page taller. Re-measure every scroll trigger when the
  // page height changes, or pinned scenes and the breather start and end in the wrong place (worst on phones).
  if (hasGsap) {
    addEventListener('load', () => ScrollTrigger.refresh());
    let lastH = document.body.scrollHeight, t;
    new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastH) < 2) return;
      lastH = h; clearTimeout(t);
      t = setTimeout(() => ScrollTrigger.refresh(), 200);
    }).observe(document.body);
  }
})();
