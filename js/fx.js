// Effets visuels : jeu de la vie (contact) et pixels tramés sur les images de la galerie
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const light = () => document.documentElement.dataset.theme === 'light';

  /* ---------- Jeu de la vie de Conway, en fond de la section contact ---------- */
  const sec = document.querySelector('.contact');
  if (sec) {
    const cv = document.createElement('canvas');
    cv.className = 'life'; cv.setAttribute('aria-hidden', 'true');
    sec.prepend(cv);
    const cx = cv.getContext('2d'), C = 12;
    let cols = 0, rows = 0, grid, age, heat, fade, W = 0, H = 0, run = false, last = 0;
    const idx = (x, y) => ((y + rows) % rows) * cols + ((x + cols) % cols);
    const seed = d => { for (let i = 0; i < grid.length; i++) if (Math.random() < d) grid[i] = 1; };
    const glider = (x, y) => {
      const f = Math.random() < .5 ? 1 : -1, g = Math.random() < .5 ? 1 : -1;
      [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]].forEach(([a, b]) => { grid[idx(x + a * f, y + b * g)] = 1; });
    };
    const resize = () => {
      // le canvas déborde de la colonne centrale pour couvrir toute la largeur de la fenêtre
      const r = sec.getBoundingClientRect(); W = document.documentElement.clientWidth; H = r.height;
      cv.style.left = -r.left + 'px'; cv.style.width = W + 'px';
      cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / C); rows = Math.ceil(H / C);
      grid = new Uint8Array(cols * rows); age = new Uint8Array(cols * rows); heat = new Float32Array(cols * rows);
      // fondu sur les bords et centre adouci, calculé une fois par case (bien moins coûteux qu'un masque CSS redessiné à chaque image)
      fade = new Float32Array(cols * rows);
      const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const nx = (x + .5) * C / W, ny = (y + .5) * C / H, d = Math.hypot((nx - .5) / .42, (ny - .58) / .58);
        const mid = d < .6 ? .1 + .25 * d / .6 : .35 + .65 * Math.min(1, (d - .6) / .4);
        fade[y * cols + x] = ss(0, .32, ny) * ss(1, .7, ny) * ss(0, .22, nx) * ss(1, .78, nx) * mid;
      }
      seed(.16);
    };
    const step = () => {
      const next = new Uint8Array(grid.length); let pop = 0;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += grid[idx(x + dx, y + dy)];
        const i = y * cols + x, a = grid[i];
        if (a ? n === 2 || n === 3 : n === 3) { next[i] = 1; age[i] = a ? Math.min(age[i] + 1, 255) : 0; pop++; }
      }
      grid = next;
      // population trop faible : on relance quelques planeurs pour que ça vive toujours
      if (pop < cols * rows * .02) for (let k = 0; k < 6; k++) glider(Math.random() * cols | 0, Math.random() * rows | 0);
    };
    // chaque cellule grandit à la naissance et rétrécit en mourant : pas de clignotement sec
    // couleurs selon l'âge de la cellule ; thème clair : roses et bruns
    const rgb = ([r, g, b]) => `rgb(${r},${g},${b})`;
    const COL_D = [[94, 231, 255], [176, 108, 255], [109, 91, 255]].map(rgb), COL_L = [[236, 128, 168], [244, 168, 196], [226, 112, 156]].map(rgb);
    let prevT = 0;
    const render = t => {
      // vitesse indépendante de la fréquence d'affichage (60, 120 ou 144 Hz)
      const k = Math.min(3, prevT ? (t - prevT) / 16.7 : 1); prevT = t || 0;
      const up = 1 - Math.pow(1 - .09, k), down = 1 - Math.pow(1 - .045, k);
      cx.clearRect(0, 0, W, H);
      let cur = -1;
      const COL = light() ? COL_L : COL_D;
      for (let i = 0; i < grid.length; i++) {
        heat[i] += ((grid[i] ? 1 : 0) - heat[i]) * (grid[i] ? up : down);
        const v = heat[i], a = v * fade[i];
        if (a < .02) continue;
        const x = (i % cols) * C + C / 2, y = (i / cols | 0) * C + C / 2, s = (C - 3) * (.35 + .65 * v);
        const p = age[i] < 3 ? 0 : age[i] < 10 ? 1 : 2;
        if (p !== cur) { cx.fillStyle = COL[p]; cur = p; }
        cx.globalAlpha = a; cx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      cx.globalAlpha = 1;
    };
    const loop = t => {
      if (!run) return;
      if (window.gaming) { requestAnimationFrame(loop); return; } // en pause sous un mini-jeu
      if (t - last > 280) { step(); last = t; }
      render(t); requestAnimationFrame(loop);
    };
    resize(); render();
    new ResizeObserver(() => { const r = sec.getBoundingClientRect(); if (Math.abs(document.documentElement.clientWidth - W) > 2 || Math.abs(r.height - H) > 40) { resize(); render(); } }).observe(sec);
    if (!reduced) new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) { prevT = 0; requestAnimationFrame(loop); } }).observe(sec);
    // le curseur sème des cellules, un clic lance des planeurs
    let prev = -1;
    // écoute sur toute la page : le canvas déborde de la section sur toute la largeur de l'écran
    const cell = e => { const r = cv.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom ? [(e.clientX - r.left) / C | 0, (e.clientY - r.top) / C | 0] : null; };
    addEventListener('pointermove', e => {
      if (!run) return;
      const c = cell(e); if (!c) return; const [x, y] = c;
      if (idx(x, y) === prev) return; prev = idx(x, y); // seulement quand le curseur change de case
      for (let k = 0; k < 2; k++) { const i = idx(x + (Math.random() * 3 | 0) - 1, y + (Math.random() * 3 | 0) - 1); grid[i] = 1; age[i] = 0; }
    });
    addEventListener('click', e => {
      if (!run || e.target.closest('a, button, input, textarea')) return;
      const c = cell(e); if (!c) return; const [x, y] = c;
      for (let k = 0; k < 4; k++) glider(x + (Math.random() * 10 | 0) - 5, y + (Math.random() * 10 | 0) - 5);
    });
  }

  /* ---------- Trame de pixels sur les images de la galerie ----------
     L'image est nette au centre de l'écran ; vers les bords et les coins, elle est remplacée
     par sa version tramée (matrice de Bayer 4x4, pixels de 2 px, teinte tirée de l'image).
     Le contour suit une ellipse centrée sur l'écran, rendue irrégulière par du bruit. */
  // pixels de 2 px environ, calés sur un nombre entier de pixels physiques de l'écran
  const DPR = devicePixelRatio || 1, PX = Math.max(1, Math.round(2 * DPR)) / DPR;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  // fond derrière la trame, en ABGR (ordre des octets d'ImageData) : #07061a, ou #fbf7f5 en thème clair
  const bgPx = () => light() ? 0xfff5f7fb : 0xff1a0607;
  const shots = [...document.querySelectorAll('.shot')];
  const live = new Set();
  const init = s => {
    const img = s.querySelector('img');
    if (!s.offsetWidth || !img.complete || !img.naturalWidth) return false;
    s._px?.cv.remove();
    const cols = Math.ceil(s.offsetWidth / PX), rows = Math.ceil(s.offsetHeight / PX);
    const cv = document.createElement('canvas');
    cv.className = 'px'; cv.setAttribute('aria-hidden', 'true');
    cv.width = cols; cv.height = rows; cv.style.width = cols * PX + 'px'; cv.style.height = rows * PX + 'px';
    img.after(cv);
    // image réduite à la grille de pixels, même cadrage qu'object-fit: cover
    const mk = () => { const c = document.createElement('canvas'); c.width = cols; c.height = rows; return [c, c.getContext('2d', { willReadFrequently: true })]; };
    const k = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
    const cover = (g, filter = 'none') => { g.filter = filter; g.drawImage(img, (cols - img.naturalWidth * k) / 2, (rows - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k); g.filter = 'none'; };
    const [D, dx] = mk(); // version tramée de l'image
    // teinte adoucie (80 %) pour que la trame reste discrète
    const t0 = s.dataset.tint || '#b9a8ff', DARK = bgPx(), dim = v => light() ? Math.round(parseInt(v, 16) * .45 + 255 * .55) : Math.round(parseInt(v, 16) * .8), tr = dim(t0.slice(1, 3)), tg = dim(t0.slice(3, 5)), tb = dim(t0.slice(5, 7));
    const hex = `rgb(${tr},${tg},${tb})`;
    try {
      // 1er choix : on lit les pixels ; trame d'une seule teinte (précalculée dans data-tint)
      const [o, ox] = mk(); cover(ox);
      const px = ox.getImageData(0, 0, cols, rows).data;
      const tint = 0xff000000 | tb << 16 | tg << 8 | tr;
      const out = dx.createImageData(cols, rows), buf = new Uint32Array(out.data.buffer);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = y * cols + x, lum = (px[i * 4] * .2126 + px[i * 4 + 1] * .7152 + px[i * 4 + 2] * .0722) / 255;
        buf[i] = (light() ? 1 - lum : lum) > BAYER[(y % 4) * 4 + x % 4] ? tint : DARK; // en clair : les ombres de l'image deviennent la trame
      }
      dx.putImageData(out, 0, 0);
    } catch {
      // page ouverte en file:// : lecture des pixels interdite, on trame par compositions de canvas
      const [B, bx] = mk(), bi = bx.createImageData(cols, rows), bb = new Uint32Array(bi.data.buffer);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const v = Math.round((1 - BAYER[(y % 4) * 4 + x % 4]) * 255); bb[y * cols + x] = 0xff000000 | v << 16 | v << 8 | v; }
      bx.putImageData(bi, 0, 0);
      const [M, mx] = mk();
      cover(mx, 'grayscale(1)');                                   // luminance
      mx.globalCompositeOperation = 'lighter'; mx.drawImage(B, 0, 0); // + (1 - seuil) : vaut 1 pile si lum > seuil
      mx.globalCompositeOperation = 'difference'; mx.fillStyle = '#fff'; mx.fillRect(0, 0, cols, rows); // allumé -> 0
      const [M2, m2] = mk();
      m2.filter = 'brightness(400)'; m2.drawImage(M, 0, 0); m2.filter = 'none';                         // éteint -> 1
      m2.globalCompositeOperation = 'difference'; m2.fillStyle = '#fff'; m2.fillRect(0, 0, cols, rows); // allumé = blanc
      dx.fillStyle = hex; dx.fillRect(0, 0, cols, rows);
      dx.globalCompositeOperation = 'multiply'; dx.drawImage(M2, 0, 0);
      dx.globalCompositeOperation = 'lighter'; dx.fillStyle = '#07061a'; dx.fillRect(0, 0, cols, rows);
      dx.globalCompositeOperation = 'source-over';
    }
    const [Mk, mkx] = mk(), mask = mkx.createImageData(cols, rows);
    s._px = { cv, cx: cv.getContext('2d'), D, Mk, mkx, mask, buf: new Uint32Array(mask.data.buffer), noise: Float32Array.from({ length: cols * rows }, Math.random), cols, rows, open: s._px?.open || 1, hover: s._px?.hover || false };
    return true;
  };
  // à chaque image : masque elliptique (nos propres données), appliqué à la version tramée
  const HEAD = document.querySelector('.site-header');
  const paint = s => {
    const st = s._px, { cols, rows, buf, noise, cx } = st;
    const r = s.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, wide = vw >= 768;
    // zone visible = sous l'en-tête fixe : on centre l'ellipse dessus pour un fondu égal en haut et en bas
    const top = HEAD ? HEAD.getBoundingClientRect().bottom : 0, vis = vh - top;
    const ax = wide ? .76 * vw : .56 * vw, ay = wide ? .43 * vis : .44 * vis, spread = wide ? .35 : .3;
    const x0 = (r.left - vw / 2) / ax, y0 = (r.top - (top + vis / 2)) / ay;
    // décalage pour que chaque pixel tombe pile sur la grille de l'écran (pas de pixels flous ou inégaux)
    const sx = Math.round(r.left * DPR) / DPR - r.left, sy = Math.round(r.top * DPR) / DPR - r.top, snap = `translate(${sx.toFixed(3)}px,${sy.toFixed(3)}px)`;
    if (st.snap !== snap) { st.cv.style.transform = snap; st.snap = snap; }
    for (let y = 0; y < rows; y++) {
      const dy = y0 + y * PX / ay, dy2 = dy * dy;
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x, dx = x0 + x * PX / ax;
        // opacité progressive : les pixels apparaissent transparents puis s'affirment vers le bord de l'écran
        const over = Math.sqrt(dx * dx + dy2) - st.open * (1 + noise[i] * spread);
        buf[i] = over > 0 ? ((Math.min(1, .3 + over * 2.2) * 255 | 0) << 24 | 0xffffff) >>> 0 : 0;
      }
    }
    st.mkx.putImageData(st.mask, 0, 0);
    cx.clearRect(0, 0, cols, rows);
    cx.drawImage(st.D, 0, 0);
    cx.globalCompositeOperation = 'destination-in'; cx.drawImage(st.Mk, 0, 0);
    cx.globalCompositeOperation = 'source-over';
  };
  let raf = 0;
  const tick = () => {
    raf = 0; let anim = false;
    for (const s of live) {
      const st = s._px; if (!st) continue;
      const target = st.hover ? 2.2 : 1;
      st.open += (target - st.open) * (reduced ? 1 : .12);
      if (Math.abs(target - st.open) > .003) anim = true; else st.open = target;
      paint(s);
    }
    if (anim) raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  const io = new IntersectionObserver(es => es.forEach(e => {
    const s = e.target;
    if (e.isIntersecting && (s._px || init(s))) live.add(s); else live.delete(s);
    wake();
  }), { rootMargin: '50px' });
  const hov = (s, on) => () => { if (s._px) { s._px.hover = on; wake(); } };
  shots.forEach(s => {
    const img = s.querySelector('img');
    if (!img.complete) img.addEventListener('load', () => { io.unobserve(s); io.observe(s); }, { once: true });
    io.observe(s);
    s.addEventListener('pointerenter', hov(s, true)); s.addEventListener('pointerleave', hov(s, false));
    s.addEventListener('focus', hov(s, true)); s.addEventListener('blur', hov(s, false));
  });
  // onglets de la galerie ou redimensionnement : on refait la trame à la bonne taille
  const ro = new ResizeObserver(es => es.forEach(e => {
    const s = e.target, w = e.contentRect.width;
    if (w && (!s._px || Math.abs(Math.ceil(s.offsetWidth / PX) - s._px.cols) > 1) && init(s)) { io.unobserve(s); io.observe(s); }
  }));
  shots.forEach(s => ro.observe(s));
  // changement de thème : la trame est refaite avec le nouveau fond
  addEventListener('themechange', () => { shots.forEach(s => { if (s._px && init(s)) { io.unobserve(s); io.observe(s); } }); wake(); });

  /* ---------- Bandeaux d'outils : défilement continu, ralenti au survol, lancer à la main ---------- */
  document.querySelectorAll('.marquee').forEach(mq => {
    const track = mq.querySelector('.track'), items = [...track.children];
    const dir = mq.classList.contains('rev') ? 1 : -1, BASE = (matchMedia('(max-width: 700px)').matches ? .22 : .45) * dir; // px par image à 60 i/s (plus lent sur téléphone)
    const firstDup = items.find(el => el.getAttribute('aria-hidden') === 'true');
    let loop = 0, x = 0, v = reduced ? 0 : BASE, hover = false, drag = null, lastX = 0, lastT = 0, fling = 0, run = false, prev = 0;
    const measure = () => { loop = firstDup ? firstDup.offsetLeft - items[0].offsetLeft : track.scrollWidth / 2; };
    const wrap = () => { if (loop) { x %= loop; if (x > 0) x -= loop; } };
    const frame = now => {
      if (!run) { prev = 0; return; }
      if (window.gaming) { prev = 0; requestAnimationFrame(frame); return; }
      // vitesse rapportée au temps : même allure sur un écran 60 Hz et sur un téléphone 120 Hz
      const k = prev ? Math.min(3, (now - prev) / 16.7) : 1; prev = now;
      if (!drag) {
        // la vitesse rejoint sa cible en douceur : arrêt progressif au survol, élan qui s'use après un lancer
        const target = reduced ? 0 : hover ? 0 : BASE;
        v += (target - v) * (1 - Math.pow(1 - (Math.abs(v - target) > 2 ? .035 : .06), k));
        x += v * k;
      }
      wrap(); track.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(frame);
    };
    measure(); addEventListener('resize', measure); if (document.fonts) document.fonts.ready.then(measure);
    new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) requestAnimationFrame(frame); }).observe(mq);
    mq.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    mq.addEventListener('pointerleave', () => { hover = false; });
    mq.addEventListener('pointerdown', e => {
      drag = e.clientX; lastX = e.clientX; lastT = performance.now(); fling = 0;
      try { mq.setPointerCapture(e.pointerId); } catch {} mq.classList.add('is-drag');
    });
    mq.addEventListener('pointermove', e => {
      if (drag === null) return;
      const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(now - lastT, 8);
      x += dx; fling = fling * .4 + dx * (16.7 / dt) * .6; lastX = e.clientX; lastT = now;
    });
    const release = () => {
      if (drag === null) return;
      drag = null; mq.classList.remove('is-drag');
      // relâché à l'arrêt : pas d'élan ; sinon on garde la vitesse du geste (plafonnée)
      v = performance.now() - lastT > 90 ? 0 : Math.max(-60, Math.min(60, fling));
    };
    mq.addEventListener('pointerup', release);
    mq.addEventListener('pointercancel', release);
  });

  /* ---------- Filaments lumineux qui filent derrière une section (galerie, parcours, contact) ----------
     Discrets, et encore plus quand on regarde les images (souris sur la grille). oneWay : tous de gauche à droite. */
  const filaments = (gal, oneWay, base = .5) => { // base : intensité au repos
    if (!gal) return;
    gal.classList.add('fil-host');
    const cv = document.createElement('canvas');
    cv.className = 'filaments'; cv.setAttribute('aria-hidden', 'true'); gal.prepend(cv);
    const cx = cv.getContext('2d'), cols = ['139,108,255', '94,231,255', '255,128,214'], colsL = ['236,128,168', '226,112,156', '244,168,196'];
    let W = 0, H = 0, run = false, last = 0, glow = base, want = base;
    gal.addEventListener('pointerover', e => { want = e.target.closest('.shots') ? .12 : base; });
    gal.addEventListener('pointerleave', () => { want = base; });
    const mk = (f, start) => Object.assign(f, {
      dir: oneWay || Math.random() < .5 ? 1 : -1, x: start ? Math.random() : 0, y: .04 + Math.random() * .92, len: .2 + Math.random() * .35, v: .02 + Math.random() * .035,
      amp: 10 + Math.random() * 30, fq: 1 + Math.random() * 2.5, ph: Math.random() * 6.3, w: .7 + Math.random() * .9, al: .3 + Math.random() * .35,
    });
    const F = Array.from({ length: 34 }, (_, k) => mk({ k: k % 3 }, true));
    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * d | 0; cv.height = H * d | 0; cx.setTransform(d, 0, 0, d, 0, 0);
    };
    const N = 36, fadeX = x => Math.max(0, Math.min(1, x / (W * .1), (W - x) / (W * .1)));
    const draw = t => {
      cx.clearRect(0, 0, W, H); cx.lineCap = 'round';
      const pal = light() ? colsL : cols;
      for (const f of F) {
        const c = pal[f.k];
        // dir = 1 : de gauche à droite ; dir = -1 : de droite à gauche (la traîne reste derrière la tête)
        const L = f.len * W, d = f.dir, head = d > 0 ? f.x * (W + L) : W - f.x * (W + L), al = f.al * glow;
        const yAt = x => f.y * H + Math.sin(x / W * f.fq * 6.283 + f.ph + t * .0005) * f.amp + Math.sin(x / W * 11 - t * .0009 + f.ph) * f.amp * .2;
        cx.lineWidth = f.w; cx.lineCap = "round";
        let px = head - d * L, py = yAt(px);
        for (let i = 1; i <= N; i++) {
          // la traîne s'efface vers l'arrière, la tête est la partie la plus lumineuse
          const k = i / N, x = head - d * L * (1 - k), y = yAt(x), a = al * k * k * fadeX(x);
          if (a > .004) { cx.strokeStyle = `rgba(${c},${a.toFixed(3)})`; cx.beginPath(); cx.moveTo(px, py); cx.lineTo(x, y); cx.stroke(); }
          px = x; py = y;
        }
        const a = al * 1.4 * fadeX(head);
        if (a > .01) { cx.fillStyle = `rgba(${c},${Math.min(1, a).toFixed(3)})`; cx.beginPath(); cx.arc(head, py, f.w + .6, 0, 6.283); cx.fill(); }
      }
    };
    const frame = now => {
      if (!run) return;
      if (window.gaming) { last = now; requestAnimationFrame(frame); return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      glow += (want - glow) * (1 - Math.exp(-dt * 4));
      for (const f of F) { f.x += f.v * dt; if (f.x > 1) mk(f, false); }
      draw(now); requestAnimationFrame(frame);
    };
    // la hauteur change avec l'onglet builds/dessins : on suit la taille de la galerie
    new ResizeObserver(() => { size(); if (!run) draw(performance.now()); }).observe(gal);
    if (reduced) return;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !run) { run = true; last = performance.now(); size(); requestAnimationFrame(frame); }
      else if (!e.isIntersecting) run = false;
    }).observe(gal);
  };
  window.filaments = filaments; // aussi pour l'écran de victoire (site.js)
  filaments(document.querySelector('.gallery'));
  filaments(document.querySelector('#parcours'), true);
  filaments(document.querySelector('#outils'));
  filaments(document.querySelector('.nf'), false, 1); // page 404 : presque vide, on peut les montrer plus

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const FR = document.documentElement.lang.startsWith('fr');
  const V = (document.currentScript?.src.split('?')[1]) || '';

  /* ---------- Traînée de pixels derrière la souris ---------- */
  if (fine && !reduced) {
    const cv = document.createElement('canvas');
    cv.className = 'trail'; cv.setAttribute('aria-hidden', 'true');
    document.body.append(cv);
    // nuances de bleu et de violet du dégradé ; rien sur les images ni sur le jeu de la vie
    const cx = cv.getContext('2d'), COLORS = ['#6d5bff', '#8b6cff', '#7d8bff', '#b06cff', '#5ee7ff'], COLORS_L = ['#f0a0be', '#ec86ab', '#f6b8ce', '#e4789f', '#f3aac4'], G = 4;
    const OFF = '.shot, img, video, canvas, .portrait, .contact, #preview, .lightbox, .dialog';
    const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const dots = [];
    let lx = null, ly = 0, acc = 0, run = false;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const x = e.clientX, y = e.clientY;
      if (e.target.closest?.(OFF)) { lx = null; return; }
      if (lx === null) { lx = x; ly = y; return; }
      const d = Math.hypot(x - lx, y - ly); acc += d;
      // un pixel tous les 10 px parcourus, posé au hasard autour du chemin, calé sur une grille de 4 px
      while (acc > 10) {
        acc -= 10;
        const k = Math.random();
        dots.push({
          x: Math.round((lx + (x - lx) * k + (Math.random() - .5) * 22) / G) * G,
          y: Math.round((ly + (y - ly) * k + (Math.random() - .5) * 22) / G) * G,
          c: (light() ? COLORS_L : COLORS)[Math.random() * 5 | 0],
          a: .22 + Math.random() * .2, b: performance.now(), l: 450 + Math.random() * 550,
        });
      }
      lx = x; ly = y;
      if (!run) { run = true; requestAnimationFrame(loop); }
    }, { passive: true });
    function loop(now) {
      cx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = dots.length - 1; i >= 0; i--) {
        const p = dots[i], t = (now - p.b) / p.l;
        if (t >= 1) { dots.splice(i, 1); continue; }
        // chaque pixel part de la même taille, puis rétrécit (sur son centre) en s'effaçant
        const sz = G * (1 - t);
        cx.globalAlpha = p.a * (1 - t); cx.fillStyle = p.c; cx.fillRect(p.x + (G - sz) / 2, p.y + (G - sz) / 2, sz, sz);
      }
      cx.globalAlpha = 1;
      if (dots.length) requestAnimationFrame(loop); else { run = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
    }
  }

  /* ---------- Titres de section : brouillés d'avance, ils se "décodent" dès qu'ils entrent à l'écran ---------- */
  if (!reduced) {
    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*/<>';
    const rnd = () => GLYPHS[Math.random() * GLYPHS.length | 0];
    const heads = [...document.querySelectorAll('.sh h2')];
    heads.forEach(h => {
      // le vrai texte reste dans le titre (Ctrl+F, traduction, Google) ; le brouillage n'est qu'un ::after CSS
      h.dataset.scr = [...h.textContent].map(c => c === ' ' ? c : rnd()).join('');
    });
    const decode = h => {
      const txt = h.textContent, t0 = performance.now();
      let swap = 0;
      const step = now => {
        if (!h.dataset.scr) return; // mode pioche : le titre est déjà en lettres
        if (now - swap < 60) { requestAnimationFrame(step); return; }
        swap = now;
        const t = now - t0;
        let out = '', done = true;
        for (let i = 0; i < txt.length; i++) {
          const c = txt[i];
          if (c === ' ' || t > 300 + i * 110) out += c;
          else { out += rnd(); done = false; }
        }
        h.dataset.scr = out;
        if (done) delete h.dataset.scr; else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { io.unobserve(e.target); decode(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    heads.forEach(h => io.observe(h));
  }

  /* ---------- Images de la galerie : elles penchent vers la souris ---------- */
  if (fine && !reduced) {
    document.querySelectorAll('.shot').forEach(s => {
      s.addEventListener('pointermove', e => {
        const r = s.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
        s.style.transform = `perspective(800px) rotateX(${(.5 - v) * 5}deg) rotateY(${(u - .5) * 7}deg)`;
      });
      s.addEventListener('pointerleave', () => { s.style.transform = ''; });
    });
  }

  /* ---------- Changement de langue : brouillage numérique ----------
     Le filtre SVG #glitch (dans la page) découpe le contenu en bandes horizontales décalées
     et sépare une copie violette d'une copie cyan ; des blocs de couleur clignotent par-dessus.
     La page suivante est préchargée au survol du lien, et commence déjà brouillée (classe posée dans le <head>). */
  const lang = document.querySelector('.lang');
  const f = document.getElementById('glitch');
  if (lang && f && !reduced) {
    const turb = f.querySelector('feTurbulence'), funcR = f.querySelector('feFuncR'), disp = f.querySelector('feDisplacementMap');
    const [offR, offC] = f.querySelectorAll('feOffset');
    const BLOCKS = ['#5ee7ff', '#b06cff', '#6d5bff', '#ece9ff'];
    const glitch = (ms, leaving) => {
      const g = document.createElement('div');
      g.className = 'glitch'; g.setAttribute('aria-hidden', 'true');
      document.body.append(g);
      document.documentElement.classList.add('glitching');
      const t0 = performance.now();
      let swap = 0;
      const step = now => {
        const t = (now - t0) / ms;
        if (t >= 1) { g.remove(); document.documentElement.classList.remove('glitching'); return; }
        if (now - swap > 45) {
          swap = now;
          // en partant : monte vite et reste fort jusqu'au changement de page ; en arrivant : retombe
          const k = leaving ? Math.min(1, t * 4) : (1 - t) * (1 - t);
          const stall = Math.random() < .2; // des images "figées" rendent le saut plus sec
          turb.setAttribute('seed', Math.random() * 1000 | 0);
          turb.setAttribute('baseFrequency', `0 ${.01 + Math.random() * .06}`);
          funcR.setAttribute('tableValues', Array.from({ length: 10 }, () => Math.random() < .55 ? .5 : Math.random().toFixed(2)).join(' '));
          disp.setAttribute('scale', stall ? 0 : (40 + Math.random() * 140) * k);
          const sp = (2 + Math.random() * 8) * k;
          offR.setAttribute('dx', sp); offC.setAttribute('dx', -sp);
          g.innerHTML = '';
          const n = stall ? 0 : 3 + Math.random() * 9 * k | 0;
          for (let i = 0; i < n; i++) {
            const b = document.createElement('i');
            b.style.cssText = `top:${Math.random() * 100}%;left:${Math.random() * 70}%;width:${8 + Math.random() * 45}%;height:${1 + Math.random() * (Math.random() < .15 ? 40 : 10)}px;background:${BLOCKS[Math.random() * BLOCKS.length | 0]}`;
            g.append(b);
          }
          g.style.opacity = .35 + .45 * k;
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    let pre = false;
    const prefetch = () => {
      if (pre) return; pre = true;
      const l = document.createElement('link'); l.rel = 'prefetch'; l.href = lang.getAttribute('href').split('#')[0];
      document.head.append(l);
    };
    lang.addEventListener('pointerenter', prefetch); lang.addEventListener('focus', prefetch);
    lang.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault(); glitch(2000, true);
      sessionStorage.setItem('glitch', '1');
      setTimeout(() => { location.href = lang.href; }, 320);
    });
    if (document.documentElement.classList.contains('glitch-in')) {
      sessionStorage.removeItem('glitch');
      document.documentElement.classList.remove('glitch-in');
      glitch(650, false);
    }
  } else document.documentElement.classList.remove('glitch-in');

  /* ---------- Thème clair : quelques pétales de cerisier qui tombent doucement ---------- */
  if (!reduced) {
    const cv = document.createElement('canvas');
    cv.className = 'petals'; cv.setAttribute('aria-hidden', 'true');
    const cx = cv.getContext('2d'), TINTS = ['#f2b8c9', '#eba3b9', '#f7cdd8', '#e6a0b4'];
    let W = 0, H = 0, run = false, last = 0, P = [];
    const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const petal = top => ({
      x: Math.random() * W, y: top ? -20 : Math.random() * H, s: 5 + Math.random() * 6, r: Math.random() * 6.3, vr: (Math.random() - .5) * 2,
      vy: 16 + Math.random() * 26, sway: 20 + Math.random() * 30, ph: Math.random() * 6.3, c: TINTS[Math.random() * 4 | 0], a: .45 + Math.random() * .35,
    });
    const frame = now => {
      if (!run) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      cx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.ph += dt; p.y += p.vy * dt; p.x += (Math.sin(p.ph * 1.3) * p.sway + 12) * dt; p.r += p.vr * dt;
        if (p.y > H + 20 || p.x > W + 20) Object.assign(p, petal(true));
        // un pétale : deux arcs qui se rejoignent en pointe, avec une petite encoche au bout
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(1, .55 + .45 * Math.abs(Math.sin(p.ph * 2)));
        cx.globalAlpha = p.a; cx.fillStyle = p.c; cx.beginPath();
        cx.moveTo(0, -p.s); cx.quadraticCurveTo(p.s * .9, -p.s * .2, 0, p.s); cx.quadraticCurveTo(-p.s * .9, -p.s * .2, 0, -p.s);
        cx.fill(); cx.restore();
      }
      cx.globalAlpha = 1;
      requestAnimationFrame(frame);
    };
    const sync = () => {
      if (light() && !run) {
        document.body.prepend(cv); size(); P = Array.from({ length: 16 }, () => petal(false));
        run = true; last = performance.now(); requestAnimationFrame(frame);
      } else if (!light() && run) { run = false; cv.remove(); }
    };
    addEventListener('resize', () => { if (run) size(); });
    addEventListener('themechange', sync);
    sync();
  }

  /* ---------- Secret : le logo, cliqué 5 fois, se casse en pixels comme un bloc ---------- */
  const logo = document.querySelector('.logo');
  if (logo) {
    logo.querySelector('span')?.setAttribute('data-hint', FR ? 'clic ×5' : 'click ×5');
    let hits = 0, hitT = 0, broken = false;
    logo.addEventListener('click', () => {
      const now = performance.now();
      hits = now - hitT < 700 ? hits + 1 : 1; hitT = now;
      if (broken) return;
      logo.classList.remove('knock'); void logo.offsetWidth; logo.classList.add('knock');
      logo.style.setProperty('--crack', Math.min(hits, 4) / 4);
      if (hits < 5) return;
      hits = 0; broken = true;
      const r = logo.getBoundingClientRect(), st = getComputedStyle(logo);
      // on redessine le texte du logo dans un canvas pour savoir où sont ses pixels
      const off = document.createElement('canvas'); off.width = Math.ceil(r.width); off.height = Math.ceil(r.height);
      const ox = off.getContext('2d'); ox.font = `${st.fontWeight} ${st.fontStretch === '62%' ? 'condensed ' : ''}${st.fontSize} ${st.fontFamily}`; ox.textBaseline = 'top';
      const lh = r.height / 2; ox.fillText('LEE', 0, 0); ox.fillText('LOUP.', 0, lh);
      const data = ox.getImageData(0, 0, off.width, off.height).data, STEP = 3, bits = [];
      const COLS = light() ? ['#ec86ab', '#f4a5c2', '#df7299', '#3a2b29'] : ['#6d5bff', '#b06cff', '#5ee7ff', '#ece9ff'];
      for (let y = 0; y < off.height; y += STEP) for (let x = 0; x < off.width; x += STEP) {
        if (data[(y * off.width + x) * 4 + 3] > 100) bits.push({ x: r.left + x, y: r.top + y, vx: (Math.random() - .5) * 260, vy: -80 - Math.random() * 260, c: COLS[Math.random() * COLS.length | 0] });
      }
      const cv = document.createElement('canvas'); cv.className = 'trail'; cv.setAttribute('aria-hidden', 'true');
      cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; document.body.append(cv);
      const cx = cv.getContext('2d'); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      logo.classList.add('broken');
      let last = performance.now(), t = 0;
      const frame = n => {
        const dt = Math.min(.05, (n - last) / 1000); last = n; t += dt;
        cx.clearRect(0, 0, innerWidth, innerHeight);
        cx.globalAlpha = Math.max(0, 1 - t / 1.6);
        for (const b of bits) { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; cx.fillStyle = b.c; cx.fillRect(b.x, b.y, STEP, STEP); }
        if (t < 1.6) requestAnimationFrame(frame);
        else { cv.remove(); logo.classList.remove('broken', 'knock'); logo.style.removeProperty('--crack'); broken = false; }
      };
      requestAnimationFrame(frame);
      window.secret?.('logo', FR ? 'Tu as cassé mon logo ! Pas de panique, il respawn.' : 'You broke my logo! Don’t panic, it’ll respawn.');
    });
  }

  /* ---------- Secret : le mode pioche ----------
     On l'obtient en tapant "minecraft" au clavier, ou en touchant le petit bloc en pixels à côté de
     "Builder Minecraft" dans À propos (l'indice). */
  const mcDd = [...document.querySelectorAll('#apropos dd')].find(d => /minecraft/i.test(d.textContent));
  if (mcDd) {
    const hint = document.createElement('button');
    hint.type = 'button'; hint.className = 'mc-hint';
    hint.dataset.hint = FR ? 'Tape le nom de mon jeu préféré… ou touche ce bloc' : 'Type my favourite game… or tap this block';
    hint.setAttribute('aria-label', hint.dataset.hint);
    // bloc d'herbe 8 x 8 en pixels, en nuances de la couleur du texte
    const OP = [.95, .75, .55, .4];
    let px = '';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const top = y < 2 || (y === 2 && (x * 7 + 3) % 3 === 0);
      px += `<rect x="${x}" y="${y}" width="1" height="1" fill-opacity="${top ? OP[(x + y) % 2] : OP[2 + (x * 5 + y * 3) % 2]}"/>`;
    }
    hint.innerHTML = `<svg viewBox="0 0 8 8" width="14" height="14" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${px}</svg>`;
    hint.addEventListener('click', () => pickaxe());
    mcDd.append(' ', hint);
  }
  const WORD = 'minecraft';
  let typed = '';
  addEventListener('keydown', e => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.egg')) return;
    typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
    if (typed === WORD) { typed = ''; pickaxe(); }
  });

  /* Pendant 30 s, maintenir le clic (ou le doigt) sur une carte, une photo ou une case la fissure petit à
     petit sous les coups de pioche ; elle éclate en pixels, lâche un objet qui file dans la barre d'objets,
     puis repousse quelques secondes plus tard. */
  const MINE = '.disc article, .tool, .shot, .facts > div, .stats > div, .chips li, .row, .timeline li, .mc-l, #bigCta span:not(.sp), .btn, .filters button, .tabs button, .row .tag, .portrait, .sh p, .intro, .lead, .mail, footer a, footer > span';
  // les lettres des gros titres deviennent des blocs à casser, une par une
  const letterize = () => document.querySelectorAll('.sh h2, h1 .line > span').forEach(h => {
    if (h.dataset.lettered) return; h.dataset.lettered = '1';
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const frag = document.createDocumentFragment(); [...c.textContent].forEach(ch => { if (ch.trim()) { const sp = document.createElement('span'); sp.className = 'mc-l'; sp.textContent = ch; frag.append(sp); } else frag.append(ch); }); c.replaceWith(frag); }
      else if (c.nodeType === 1) walk(c);
    });
    delete h.dataset.scr; // titre encore brouillé : on montre le vrai texte
    walk(h);
  });
  const DURATION = 30000;
  // pioche 16 x 16 dessinée en pixels : tête en arc aux deux pointes égales, manche en diagonale
  // (O contour, H/h/d tête claire, moyenne, pointes foncées, S/s manche)
  const PICK = [
    '.....OOOO.......',
    '....OHHHHOO.....',
    '...OdhhhhHHO....',
    '..OdOOOOOhhHO...',
    '...O.....OOhHO..',
    '.........OSOhHO.',
    '........OSsOhHO.',
    '.......OSsO.OhHO',
    '......OSsO..OhHO',
    '.....OSsO...OhHO',
    '....OSsO....OhHO',
    '...OSsO.....OdO.',
    '..OSsO.....OdO..',
    '.OSsO.......O...',
    '..OO............',
    '................',
  ];
  const pickSprite = (S) => {
    const c = document.createElement('canvas'); c.width = c.height = 16 * S;
    const x = c.getContext('2d'), L = light();
    const col = L ? { O: '#3a2b29', H: '#ffd6e4', h: '#f4a5c2', d: '#df7299', S: '#b3a19c', s: '#826d68' }
      : { O: '#07061a', H: '#dffbff', h: '#5ee7ff', d: '#2b9fd0', S: '#b7b0e8', s: '#6c64a8' };
    PICK.forEach((row, j) => [...row].forEach((ch, i) => { if (col[ch]) { x.fillStyle = col[ch]; x.fillRect(i * S, j * S, S, S); } }));
    return c;
  };
  // petits sons de chantier, très discrets
  let ac = null;
  const sfx = (kind) => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime, len = kind === 'break' ? .22 : kind === 'pop' ? .12 : .06;
      if (kind === 'pop') {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(1040, t + .1);
        g.gain.setValueAtTime(.035, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); return;
      }
      const buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf; f.type = 'bandpass'; f.frequency.value = kind === 'break' ? 500 : 1400 + Math.random() * 600; f.Q.value = 1.2;
      g.gain.value = kind === 'break' ? .09 : .05;
      src.connect(f).connect(g).connect(ac.destination); src.start(t);
    } catch {}
  };
  // l'objet lâché par un bloc : l'icône de la carte, le logo de l'outil, la miniature de la photo, ou un bloc
  const itemOf = el => {
    if (el.matches('.mc-l, #bigCta span:not(.sp)')) { const ch = el.textContent.trim().toUpperCase(); return { key: 'l:' + ch, html: `<b class="mi-letter">${ch}</b>` }; }
    const ico = el.querySelector('.ico');
    if (ico) return { key: 'i:' + ico.textContent, html: `<span class="ms">${ico.textContent}</span>` };
    const img = el.querySelector('img');
    if (img) return { key: 's:' + img.currentSrc, html: `<img src="${img.currentSrc || img.src}" alt="">` };
    return { key: 'block', html: '<b class="mi-block"></b>' };
  };

  let mining = false;
  function pickaxe() {
    window.secret?.('minecraft', FR ? 'Pioche en main ! Reste appuyé sur un truc pour le casser.' : 'Pickaxe in hand! Hold down on something to break it.');
    if (mining) return;
    mining = true; letterize();
    const root = document.documentElement; root.classList.add('mining');
    const cv = document.createElement('canvas'); cv.className = 'trail'; cv.setAttribute('aria-hidden', 'true');
    const cx = cv.getContext('2d');
    let W = 0, H = 0;
    const fit = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    document.body.append(cv); fit(); addEventListener('resize', fit);
    const pal = () => light()
      ? { crack: '58,43,41', bits: ['#ec86ab', '#f4a5c2', '#df7299', '#3a2b29', '#fff'], txt: '#df7299' }
      : { crack: '236,233,255', bits: ['#6d5bff', '#b06cff', '#5ee7ff', '#ece9ff', '#8b6cff'], txt: '#5ee7ff' };
    let sprite = pickSprite(4), spriteTheme = light();

    // barre d'objets : la pioche avec sa durabilité, puis les objets ramassés
    const bar = document.createElement('div');
    bar.className = 'hotbar'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div class="slot pick"><canvas width="48" height="48"></canvas><i class="dur"><b></b></i></div>' + '<div class="slot"></div>'.repeat(6);
    document.body.append(bar);
    const pickSlot = bar.querySelector('.pick canvas').getContext('2d');
    const paintSlot = () => { pickSlot.clearRect(0, 0, 48, 48); pickSlot.drawImage(pickSprite(3), 0, 0); };
    paintSlot();
    requestAnimationFrame(() => bar.classList.add('on'));
    const dur = bar.querySelector('.dur b'), slots = [...bar.querySelectorAll('.slot:not(.pick)')], stock = new Map();

    const CELL = 4, bits = [];
    let dig = null, mined = 0, end = performance.now() + DURATION, last = performance.now(), ptr = null, swing = 0;

    // fissure : des branches partent du point frappé, se divisent en chemin et finissent par couvrir tout le bloc ;
    // chaque case garde sa distance au point d'impact, donc la fissure pousse branche par branche à chaque palier
    const cracks = (w, h, ox, oy) => {
      const cells = [], cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL), seen = new Set();
      const max = Math.max(40, cols * rows * .3), reach = Math.hypot(cols, rows);
      const live = [];
      const arms = 4 + Math.random() * 3 | 0;
      for (let k = 0; k < arms; k++) live.push({ x: ox / CELL | 0, y: oy / CELL | 0, a: (k + Math.random() * .6) / arms * Math.PI * 2, n: 0, gen: 0 });
      let steps = max * 12;
      while (live.length && cells.length < max && steps--) {
        const br = live.shift();
        br.a += (Math.random() - .5) * 1.1;
        br.x += Math.round(Math.cos(br.a)); br.y += Math.round(Math.sin(br.a)); br.n++;
        if (br.x < 0 || br.y < 0 || br.x >= cols || br.y >= rows || br.n > reach * 1.2) continue;
        const key = br.x + ',' + br.y;
        if (seen.has(key)) { if (Math.random() < .5) continue; } // deux branches qui se croisent s'arrêtent souvent là
        else { seen.add(key); cells.push({ x: br.x, y: br.y, d: br.n + Math.random() * 2 }); }
        // une branche se divise de temps en temps, et les petites branches s'épuisent plus vite
        if (Math.random() < .09 && br.gen < 5) live.push({ ...br, a: br.a + (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * .7), gen: br.gen + 1 });
        if (br.gen && Math.random() < .015 * br.gen) continue;
        live.push(br);
      }
      return cells.sort((p, q) => p.d - q.d);
    };
    const start = e => {
      ptr = [e.clientX, e.clientY, e.pointerType];
      const el = e.target.closest(MINE);
      if (!el || el.dataset.mined) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      // les grands blocs sont plus durs ; la pioche s'use un peu à chaque bloc
      dig = { el, t: 0, need: Math.min(1.8, .55 + r.width * r.height / 200000), cells: cracks(r.width, r.height, e.clientX - r.left, e.clientY - r.top), hit: 0 };
    };
    const stop = () => { if (dig) { dig.el.style.translate = ''; dig.el.style.filter = ''; dig = null; } if (ptr && ptr[2] !== 'mouse') ptr = null; };
    const block = e => { if (e.target.closest(MINE)) { e.preventDefault(); e.stopPropagation(); } };
    const menu = e => { if (e.target.closest(MINE)) e.preventDefault(); };
    const move = e => {
      ptr = [e.clientX, e.clientY, e.pointerType];
      if (dig && !dig.el.contains(document.elementFromPoint(e.clientX, e.clientY))) stop();
    };
    addEventListener('pointerdown', start, true); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
    addEventListener('pointermove', move); addEventListener('click', block, true); addEventListener('contextmenu', menu);

    const collect = (el, x, y) => {
      const it = itemOf(el);
      let slot = stock.get(it.key)?.slot;
      if (!slot) { slot = slots.find(s => !s.dataset.k) || slots[slots.length - 1]; slot.dataset.k = it.key; slot.innerHTML = it.html + '<em></em>'; stock.set(it.key, { slot, n: 0 }); }
      const fly = document.createElement('div');
      fly.className = 'mine-item'; fly.innerHTML = it.html; document.body.append(fly);
      const to = slot.getBoundingClientRect(), tx = to.left + to.width / 2, ty = to.top + to.height / 2;
      // l'objet saute, flotte un instant en tournant, puis file vers sa case
      fly.animate([
        { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(.4)`, opacity: 0 },
        { transform: `translate(${x}px, ${y - 46}px) translate(-50%, -50%) scale(1.1) rotate(-8deg)`, opacity: 1, offset: .25 },
        { transform: `translate(${x}px, ${y - 30}px) translate(-50%, -50%) scale(1) rotate(6deg)`, opacity: 1, offset: .5 },
        { transform: `translate(${tx}px, ${ty}px) translate(-50%, -50%) scale(.7)`, opacity: 1 },
      ], { duration: 1000, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'both' }).onfinish = () => {
        fly.remove(); sfx('pop');
        const s = stock.get(it.key); s.n++; s.slot.querySelector('em').textContent = s.n;
        s.slot.classList.remove('bump'); void s.slot.offsetWidth; s.slot.classList.add('bump');
      };
    };
    // l'élément se casse en vrais morceaux : des copies découpées (clip-path) qui volent, tournent et tombent
    const shards = (el, r, hx, hy) => {
      const n = r.width * r.height < 6000 ? 2 : 3, parent = el.parentElement;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const c = el.cloneNode(true);
        c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
        c.setAttribute('aria-hidden', 'true'); c.removeAttribute('data-mined');
        Object.assign(c.style, { position: 'absolute', left: '0', top: '0', margin: '0', width: r.width + 'px', height: r.height + 'px', visibility: 'visible', translate: '', filter: '', pointerEvents: 'none', zIndex: 5, transition: 'none', boxSizing: 'border-box' });
        // découpe irrégulière : chaque morceau a des bords légèrement décalés
        const jit = () => (Math.random() - .5) * 8;
        const x0 = i / n * 100 + (i ? jit() : 0), x1 = (i + 1) / n * 100 + (i < n - 1 ? jit() : 0), y0 = j / n * 100 + (j ? jit() : 0), y1 = (j + 1) / n * 100 + (j < n - 1 ? jit() : 0);
        c.style.clipPath = `polygon(${x0}% ${y0}%, ${x1}% ${y0 + jit() / 2}%, ${x1}% ${y1}%, ${x0}% ${y1 + jit() / 2}%)`;
        parent.append(c);
        const r2 = c.getBoundingClientRect(), bx = r.left - r2.left, by = r.top - r2.top;
        // chaque morceau part à l'opposé du point frappé, avec un peu de hasard
        const cxp = r.left + (i + .5) / n * r.width, cyp = r.top + (j + .5) / n * r.height;
        const ang = Math.atan2(cyp - hy, cxp - hx), sp = 140 + Math.random() * 160;
        const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp - 260, rot = (Math.random() - .5) * 70;
        const ox = (i + .5) / n * 100, oy = (j + .5) / n * 100;
        c.style.transformOrigin = `${ox}% ${oy}%`;
        const keys = [];
        for (let k = 0; k <= 6; k++) {
          const t = k / 6 * .9;
          keys.push({ transform: `translate(${bx + vx * t}px, ${by + vy * t + 1100 * t * t}px) rotate(${rot * t / .9}deg) scale(${1 - t * .25})`, opacity: k > 3 ? 1 - (k - 3) / 3 : 1 });
        }
        c.animate(keys, { duration: 900, easing: 'linear', fill: 'both' }).onfinish = () => c.remove();
      }
    };
    const burst = el => {
      const r = el.getBoundingClientRect(), { bits: B } = pal(), n = Math.min(90, 20 + r.width * r.height / 2500 | 0);
      for (let i = 0; i < n; i++) {
        const x = r.left + Math.random() * r.width, y = r.top + Math.random() * r.height;
        bits.push({ x, y, vx: (x - (r.left + r.width / 2)) * (1.5 + Math.random() * 2), vy: -120 - Math.random() * 280, s: 2 + Math.random() * 4 | 0, c: B[Math.random() * B.length | 0], t: 0, l: .7 + Math.random() * .6 });
      }
      el.style.translate = ''; el.style.filter = ''; el.style.scale = '';
      shards(el, r, ptr ? ptr[0] : r.left + r.width / 2, ptr ? ptr[1] : r.top + r.height / 2);
      el.dataset.mined = '1'; el.style.visibility = 'hidden';
      sfx('break'); collect(el, r.left + r.width / 2, r.top + r.height / 2);
      setTimeout(() => {
        el.style.visibility = '';
        el.animate([{ scale: .5, opacity: 0 }, { scale: 1.04, opacity: 1, offset: .7 }, { scale: 1, opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)' }).onfinish = () => delete el.dataset.mined;
      }, 5000);
    };
    const finish = () => {
      mining = false; root.classList.remove('mining'); cv.remove(); stop();
      removeEventListener('pointerdown', start, true); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop);
      removeEventListener('pointermove', move); removeEventListener('click', block, true); removeEventListener('contextmenu', menu); removeEventListener('resize', fit);
      bar.classList.remove('on'); setTimeout(() => bar.remove(), 600);
      window.toast?.(FR ? 'Plus de pioche.' : 'Pickaxe’s done.', mined ? (FR ? `${mined} bloc${mined > 1 ? 's' : ''} cassé${mined > 1 ? 's' : ''}` : `${mined} block${mined > 1 ? 's' : ''} broken`) : '');
    };
    const frame = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (spriteTheme !== light()) { spriteTheme = light(); sprite = pickSprite(4); paintSlot(); }
      cx.clearRect(0, 0, W, H);
      const { crack, bits: B, txt } = pal();
      dur.style.transform = `scaleX(${Math.max(0, (end - now) / DURATION)})`;
      if (dig) {
        dig.t += dt; dig.hit += dt;
        if (dig.hit > .16) { // coup de pioche : le bloc tressaute, s'assombrit un peu et lâche des éclats
          dig.hit = 0; sfx('hit');
          dig.el.style.translate = `${(Math.random() - .5) * 4}px ${(Math.random() - .5) * 4}px`;
          dig.el.animate([{ scale: .975 }, { scale: 1 }], { duration: 120, easing: 'ease-out' });
          for (let i = 0; i < 5; i++) bits.push({ x: ptr[0], y: ptr[1], vx: (Math.random() - .5) * 240, vy: -90 - Math.random() * 170, s: 2 + Math.random() * 3 | 0, c: B[Math.random() * B.length | 0], t: 0, l: .55, spin: 0 });
        }
        const p = Math.min(1, dig.t / dig.need), stage = Math.floor(p * 10) / 10; // 10 paliers de fissure
        dig.el.style.filter = `brightness(${1 - stage * .18})`;
        const r = dig.el.getBoundingClientRect(), shown = Math.ceil(dig.cells.length * stage);
        cx.save(); cx.beginPath(); cx.roundRect(r.left, r.top, r.width, r.height, 7); cx.clip();
        cx.fillStyle = `rgba(${crack},.55)`;
        for (let i = 0; i < shown; i++) { const c = dig.cells[i]; cx.fillRect(r.left + c.x * CELL, r.top + c.y * CELL, CELL, CELL); }
        cx.restore();
        // barre de progression sous la pioche
        cx.fillStyle = `rgba(${crack},.25)`; cx.fillRect(ptr[0] - 22, ptr[1] + 26, 44, 4);
        cx.fillStyle = txt; cx.fillRect(ptr[0] - 22, ptr[1] + 26, 44 * p, 4);
        if (p >= 1) { burst(dig.el); mined++; dig = null; }
      }
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]; b.t += dt; if (b.t > b.l) { bits.splice(i, 1); continue; }
        b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        cx.globalAlpha = 1 - b.t / b.l; cx.fillStyle = b.c; cx.fillRect(b.x, b.y, b.s, b.s);
      }
      cx.globalAlpha = 1;
      // la pioche suit le pointeur et frappe pendant qu'on creuse (au doigt, elle n'apparaît que pendant le geste)
      if (ptr) {
        swing = dig ? (dig.hit / .16) : Math.max(0, swing - dt * 4);
        const ang = dig ? -.9 * Math.sin(Math.PI * Math.min(1, swing)) + .25 : -.15;
        cx.save(); cx.translate(ptr[0], ptr[1]); cx.rotate(ang); cx.imageSmoothingEnabled = false;
        cx.drawImage(sprite, -14, -14); // la pointe gauche de la tête touche le pointeur
        cx.restore();
      }
      if (now < end || bits.length || dig) requestAnimationFrame(frame); else finish();
    };
    requestAnimationFrame(frame);
  }

  /* ---------- Code Konami (↑ ↑ ↓ ↓ ← → ← → B A) : lance un mini-jeu caché ----------
     L'indice du pied de page s'allume touche après touche ; un clic dessus joue le code. */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  const keys = [...document.querySelectorAll('.konami .k')];
  let kpos = 0, playing = false;
  const feed = k => {
    kpos = k === KONAMI[kpos] ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
    keys.forEach((el, i) => el.classList.toggle('hit', i < kpos));
    if (kpos === KONAMI.length) { kpos = 0; setTimeout(() => keys.forEach(el => el.classList.remove('hit')), 600); launch(); window.secret?.('konami', FR ? '↑↑↓↓←→←→BA : tu connais tes classiques !' : '↑↑↓↓←→←→BA: you know your classics!'); }
  };
  addEventListener('keydown', e => { if (!playing && !document.querySelector('.egg')) feed(e.key.length === 1 ? e.key.toLowerCase() : e.key); });
  // un clic (ou un toucher) sur le code le joue tout seul, touche après touche, puis lance le jeu
  let auto = false;
  if (keys.length) keys[0].parentElement.addEventListener('click', () => {
    if (auto || playing) return; auto = true; kpos = 0;
    KONAMI.forEach((k, i) => setTimeout(() => { feed(k); if (i === KONAMI.length - 1) auto = false; }, 90 + i * 110));
  });
  // une lueur passe lentement de gauche à droite : toutes les 9 s, et quand la souris arrive dessus
  let sweeping = false;
  const sweep = () => {
    if (sweeping || document.hidden) return; sweeping = true;
    keys.forEach((el, i) => {
      setTimeout(() => el.classList.add('lit'), i * 230);
      setTimeout(() => el.classList.remove('lit'), i * 230 + 700);
    });
    setTimeout(() => { sweeping = false; }, keys.length * 230 + 700);
  };
  if (keys.length) {
    keys[0].parentElement.addEventListener('pointerenter', sweep);
    if (!reduced) setInterval(sweep, 9000);
  }
  function launch() {
    playing = true;
    const go = () => window.jeuKonami(FR, () => { playing = false; });
    if (window.jeuKonami) { go(); return; }
    const s = document.createElement('script');
    s.src = 'js/extras/jeu.js' + (V ? '?' + V : ''); s.onload = go; s.onerror = () => { playing = false; };
    document.body.append(s);
  }
})();
