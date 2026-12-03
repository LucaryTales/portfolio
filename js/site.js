/* =========================================================
   Lee-Loup Robert · Portfolio · scripts
   ========================================================= */
(() => {
  const LANG = document.documentElement.lang.startsWith('en') ? 'en' : 'fr';
  const T = {
    fr: {
      cats: { all: 'Tout', design: 'Design & jeu', audiovisuel: 'Audiovisuel', com: 'Strat & com', dev: 'Web' },
      words: ['game designer', 'level designer', 'monteur vidéo', 'builder minecraft', 'doubleur', 'illustrateur', 'dev front-end'],
      faces: ['Projets', 'Savoir-faire', 'Outils', 'À propos', 'Parcours', 'Contact'],
      copied: '[ copié ✓ ]', copy: '[ copier ]', open: 'Voir le projet',
    },
    en: {
      cats: { all: 'All', design: 'Design & games', audiovisuel: 'Video & audio', com: 'Strategy & comms', dev: 'Web' },
      words: ['game designer', 'level designer', 'video editor', 'minecraft builder', 'voice actor', 'illustrator', 'front-end dev'],
      faces: ['Projects', 'Skills', 'Tools', 'About', 'Education', 'Contact'],
      copied: '[ copied ✓ ]', copy: '[ copy ]', open: 'View project',
    },
  }[LANG];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menu mobile ---------- */
  const burger = $('#burger');
  const setMenu = open => { document.body.classList.toggle('menu-open', open); document.body.classList.toggle('locked', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('.site-nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Changement de langue : garde la section ---------- */
  const lang = $('.lang');
  lang.addEventListener('click', () => { lang.href = lang.getAttribute('href').split('#')[0] + location.hash; });

  /* ---------- Barre de progression + scrollspy ---------- */
  const progress = $('#progress');
  const navLinks = $$('.site-nav a[href^="#"]');
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      ticking = false;
    });
  }, { passive: true });
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- Texte qui s'écrit ---------- */
  const tEl = $('#typing');
  if (tEl) {
    let wi = 0, ci = 0, del = false;
    const type = () => {
      const w = T.words[wi]; tEl.textContent = '> ' + w.slice(0, ci);
      if (!del && ci === w.length) { del = true; return setTimeout(type, 1500); }
      if (del && ci === 0) { del = false; wi = (wi + 1) % T.words.length; }
      ci += del ? -1 : 1; setTimeout(type, del ? 35 : 70);
    };
    reduced ? (tEl.textContent = '> ' + T.words[0]) : type();
  }

  /* ---------- Projets ---------- */
  const ORDER = [
    'gestion-devenement-en-ligne', 'experience-freelance-prestation', 'post-production-montage-strategie-video',
    'doublage-amateur-interpretation-mixage', 'court-metrage-last-night', 'podcast-radio-lia-face-a-lart',
    'creation-daffiche-a-lwest-fest', 'infographie-biodiversite-de-la-roche-jagu', 'site-web-pokedex',
    'audit-de-marque-diagnostic-digital', 'audit-festival-mmi', 'strategie-marketing-promotion-dune-ville',
    'simulation-dentreprise-serious-game', 'engagement-associatif-maison-des-lyceens',
  ];
  const all = window.PROJECTS[LANG];
  const projects = ORDER.map(id => all.find(p => p.id === id)).filter(Boolean)
    .concat(all.filter(p => !ORDER.includes(p.id)));

  const rows = $('#rows');
  rows.innerHTML = projects.map((p, i) => `
    <li class="row" data-cat="${p.category}">
      <button type="button" data-i="${i}" aria-haspopup="dialog">
        <span class="mono num">${String(i + 1).padStart(2, '0')}</span>
        <h3>${p.title}</h3>
        <span class="sub">${p.subtitle}</span>
        <span class="mono cat"><span class="tag">${T.cats[p.category]}</span></span>
        <span class="arrow" aria-hidden="true">→</span>
      </button>
    </li>`).join('');

  const statProjects = $('[data-count="projects"]');
  if (statProjects) statProjects.dataset.to = projects.length;

  const cats = ['all', ...new Set(projects.map(p => p.category))];
  const filters = $('#filters');
  filters.innerHTML = cats.map(c => `<button type="button" data-cat="${c}" aria-pressed="${c === 'all'}">${T.cats[c]}<sup>${c === 'all' ? projects.length : projects.filter(p => p.category === c).length}</sup></button>`).join('');
  filters.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', filters).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.row', rows).forEach(r => r.classList.toggle('is-hidden', b.dataset.cat !== 'all' && r.dataset.cat !== b.dataset.cat));
  });

  /* aperçu qui suit le curseur */
  const pv = $('#preview'), pvImg = $('img', pv);
  let px = 0, py = 0, tx = 0, ty = 0, raf = 0;
  const follow = () => { px += (tx - px) * .15; py += (ty - py) * .15; pv.style.left = px + 'px'; pv.style.top = py + 'px'; raf = pv.classList.contains('on') ? requestAnimationFrame(follow) : 0; };
  rows.addEventListener('mouseover', e => {
    const b = e.target.closest('button'); if (!b) return;
    const p = projects[b.dataset.i];
    if (pvImg.getAttribute('src') !== p.image) pvImg.src = p.image;
    if (!pv.classList.contains('on')) { px = tx; py = ty; pv.classList.add('on'); if (!raf) raf = requestAnimationFrame(follow); }
  });
  rows.addEventListener('mouseleave', () => pv.classList.remove('on'));
  addEventListener('mousemove', e => { tx = e.clientX + 190; ty = e.clientY; }, { passive: true });
  addEventListener('scroll', () => pv.classList.remove('on'), { passive: true });
  // précharge les images au survol de la liste
  rows.addEventListener('mouseenter', () => projects.forEach(p => { new Image().src = p.image; }), { once: true });

  /* fenêtre de détail */
  const dlg = $('#dialog'), bg = $('#dialogBg');
  let current = -1, lastFocus = null;
  const visibleIdx = () => $$('.row:not(.is-hidden) button', rows).map(b => +b.dataset.i);
  function openProject(i) {
    const p = projects[i]; current = i;
    $('#dImg').src = p.image; $('#dImg').alt = p.title;
    $('#dCat').textContent = T.cats[p.category];
    $('#dTitle').textContent = p.title;
    $('#dSub').textContent = p.subtitle;
    $('#dDesc').textContent = p.description;
    $('#dResult').textContent = p.bilan;
    $('#dTools').innerHTML = p.tools.split(',').map(t => `<li>${t.trim()}</li>`).join('');
    if (!dlg.classList.contains('open')) {
      lastFocus = document.activeElement;
      dlg.classList.add('open'); bg.classList.add('open'); document.body.classList.add('locked');
      dlg.removeAttribute('aria-hidden'); dlg.inert = false;
      setTimeout(() => $('#dClose').focus(), 50);
    }
    dlg.scrollTop = 0;
  }
  function closeProject() {
    if (!dlg.classList.contains('open')) return;
    dlg.classList.remove('open'); bg.classList.remove('open'); document.body.classList.remove('locked');
    dlg.setAttribute('aria-hidden', 'true'); dlg.inert = true;
    lastFocus && lastFocus.focus();
  }
  const step = d => { const v = visibleIdx(); const k = v.indexOf(current); openProject(v[(k + d + v.length) % v.length]); };
  rows.addEventListener('click', e => { const b = e.target.closest('button'); if (b) openProject(+b.dataset.i); });
  $('#dClose').addEventListener('click', closeProject);
  $('#dPrev').addEventListener('click', () => step(-1));
  $('#dNext').addEventListener('click', () => step(1));
  bg.addEventListener('click', closeProject);
  dlg.inert = true;

  /* ---------- Galerie ---------- */
  const tabs = $$('.tabs [role="tab"]');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  }));
  const lb = $('#lightbox');
  lb.inert = true;
  $$('.shot').forEach(s => s.addEventListener('click', () => {
    const img = $('img', s);
    $('#lbImg').src = img.src; $('#lbImg').alt = img.alt; $('#lbCap').textContent = $('span', s).textContent;
    lb.classList.add('open'); lb.removeAttribute('aria-hidden'); lb.inert = false; document.body.classList.add('locked'); lastFocus = s; $('#lbClose').focus();
  }));
  const closeLb = () => { if (!lb.classList.contains('open')) return; lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); lb.inert = true; document.body.classList.remove('locked'); lastFocus && lastFocus.focus(); };
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('#lbClose')) closeLb(); });

  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeProject(); closeLb(); setMenu(false); }
    if (dlg.classList.contains('open') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) step(e.key === 'ArrowRight' ? 1 : -1);
  });

  /* ---------- Copier l'adresse mail ---------- */
  const mail = $('#mail');
  mail.addEventListener('click', async () => {
    const hint = $('.mono', mail);
    try { await navigator.clipboard.writeText(mail.dataset.mail); hint.textContent = T.copied; }
    catch { location.href = 'mailto:' + mail.dataset.mail; }
    setTimeout(() => hint.textContent = T.copy, 1800);
  });

  /* ---------- Gros titre contact : lettres qui sautent ---------- */
  const big = $('#bigCta');
  big.innerHTML = big.innerHTML.split(/(<br>)/).map(s => s === '<br>' ? s : [...s].map(ch => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')).join('');
  big.addEventListener('mouseover', e => {
    if (e.target.tagName !== 'SPAN') return;
    e.target.style.transform = 'translateY(-14px)';
    setTimeout(() => e.target.style.transform = '', 260);
  });

  /* ---------- Apparitions + compteurs ---------- */
  const countUp = el => {
    const to = +el.dataset.to, suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = to + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const tick = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suffix; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-to]', e.target).forEach(countUp);
  }), { threshold: .15 });
  $$('.rv, .split').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

  /* ---------- Bloc 3D en fil de fer (canvas 2D, sans librairie) ---------- */
  const cv = $('#cube');
  if (!cv) return;
  const cx = cv.getContext('2d'), label = $('#faceLabel');
  const targets = ['#projets', '#savoir-faire', '#outils', '#apropos', '#parcours', '#contact'];
  const FACES = [[0, 0, 1], [1, 0, 0], [0, -1, 0], [-1, 0, 0], [0, 0, -1], [0, 1, 0]]
    .map((n, i) => ({ n, label: T.faces[i] + ' →', target: targets[i] }));
  const N = 3;
  let rx = -.5, ry = .7, vx = 0, vy = .004, drag = null, hover = -1, W = 0, H = 0, visible = true, mouse = [-1, -1], moved = 0;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const resize = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  resize(); addEventListener('resize', resize);
  const rot = ([x, y, z]) => {
    let c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c];
    return [x, y, z];
  };
  const proj = ([x, y, z]) => { const k = W * .25, f = 6 / (6 - z); return [W / 2 + x * k * f, H / 2 + y * k * f]; };
  const grids = FACES.map(({ n: [a, b, c] }) => {
    const u = a ? [0, 0, 1] : [1, 0, 0], v = a ? [0, 1, 0] : (b ? [0, 0, 1] : [0, 1, 0]), quads = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([di, dj]) => {
        const s = (i + di) / N * 2 - 1, t = (j + dj) / N * 2 - 1;
        return [a + u[0] * s + v[0] * t, b + u[1] * s + v[1] * t, c + u[2] * s + v[2] * t];
      });
      quads.push({ q, i, j });
    }
    return quads;
  });
  const inside = (pt, poly) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) r = !r; } return r; };
  function draw(t) {
    if (!visible) return;
    if (!drag && !reduced) { ry += vy; rx += vx; vx *= .95; vy += (.004 - vy) * .02; }
    cx.clearRect(0, 0, W, H);
    const order = FACES.map((f, i) => ({ i, z: rot(f.n)[2] })).sort((a, b) => a.z - b.z);
    let h = -1;
    for (const { i, z } of order) {
      const front = z > 0;
      for (const { q, i: gi, j: gj } of grids[i]) {
        const push = front && i === hover ? .06 + .05 * Math.sin(t / 200 + gi + gj) : 0;
        const pts = q.map(p => proj(rot(p.map((v, k) => v + FACES[i].n[k] * push))));
        cx.beginPath(); pts.forEach(([x, y], k) => k ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.closePath();
        cx.shadowBlur = 0;
        if (front) { cx.fillStyle = i === hover ? ((gi + gj) % 2 ? 'rgba(139,108,255,.85)' : 'rgba(94,231,255,.7)') : 'rgba(15,13,43,.88)'; cx.fill(); }
        cx.strokeStyle = front ? '#b9a8ff' : 'rgba(139,108,255,.25)';
        cx.lineWidth = front ? 1.3 : 1; cx.shadowColor = '#8b6cff'; cx.shadowBlur = front ? 10 : 0;
        cx.setLineDash(front ? [] : [3, 4]); cx.stroke();
        if (front && inside(mouse, pts)) h = i;
      }
      if (front) {
        cx.shadowBlur = 0; cx.fillStyle = '#5ee7ff';
        for (const { q } of grids[i]) for (const p of q) { const [x, y] = proj(rot(p)); cx.fillRect(x - 1.5, y - 1.5, 3, 3); }
      }
    }
    cx.setLineDash([]);
    if (h !== hover) {
      hover = h; label.style.opacity = h < 0 ? 0 : 1;
      if (h >= 0) label.textContent = FACES[h].label;
      cv.style.cursor = h >= 0 ? 'pointer' : 'grab';
    }
    requestAnimationFrame(draw);
  }
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) requestAnimationFrame(draw); }).observe(cv);
  requestAnimationFrame(draw);
  const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; moved = 0; mouse = local(e); });
  cv.addEventListener('pointermove', e => {
    mouse = local(e);
    if (!drag) return;
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 6 && !cv.hasPointerCapture(e.pointerId)) cv.setPointerCapture(e.pointerId);
    ry += dx * .01; rx += dy * .01; vy = dx * .002; vx = dy * .002; drag = [e.clientX, e.clientY];
  });
  cv.addEventListener('pointerup', e => {
    drag = null;
    if (moved < 6) {
      mouse = local(e);
      // au toucher, il n'y a pas de survol : on calcule la face sous le doigt à l'image suivante
      requestAnimationFrame(() => requestAnimationFrame(() => { if (hover >= 0) $(FACES[hover].target).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }));
    }
  });
  cv.addEventListener('pointerleave', () => { if (!drag) mouse = [-1, -1]; });
  cv.addEventListener('pointercancel', () => { drag = null; });
})();
