// Effets visuels : jeu de la vie (contact) et pixels tramés sur les images de la galerie
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- Jeu de la vie de Conway, en fond de la section contact ---------- */
  const sec = document.querySelector('.contact');
  if (sec) {
    const cv = document.createElement('canvas');
    cv.className = 'life'; cv.setAttribute('aria-hidden', 'true');
    sec.prepend(cv);
    const cx = cv.getContext('2d'), C = 12;
    let cols = 0, rows = 0, grid, age, heat, W = 0, H = 0, run = false, last = 0;
    const idx = (x, y) => ((y + rows) % rows) * cols + ((x + cols) % cols);
    const seed = d => { for (let i = 0; i < grid.length; i++) if (Math.random() < d) grid[i] = 1; };
    const glider = (x, y) => {
      const f = Math.random() < .5 ? 1 : -1, g = Math.random() < .5 ? 1 : -1;
      [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]].forEach(([a, b]) => { grid[idx(x + a * f, y + b * g)] = 1; });
    };
    const resize = () => {
      const r = sec.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / C); rows = Math.ceil(H / C);
      grid = new Uint8Array(cols * rows); age = new Uint8Array(cols * rows); heat = new Float32Array(cols * rows);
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
    const PAL = [[94, 231, 255], [176, 108, 255], [109, 91, 255]];
    const render = () => {
      cx.clearRect(0, 0, W, H);
      for (let i = 0; i < grid.length; i++) {
        heat[i] += ((grid[i] ? 1 : 0) - heat[i]) * (grid[i] ? .09 : .045);
        const v = heat[i];
        if (v < .03) continue;
        const x = (i % cols) * C + C / 2, y = (i / cols | 0) * C + C / 2, s = (C - 3) * (.35 + .65 * v);
        const [r, g, b] = PAL[age[i] < 3 ? 0 : age[i] < 10 ? 1 : 2];
        cx.fillStyle = `rgba(${r},${g},${b},${v})`;
        cx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    };
    const loop = t => {
      if (!run) return;
      if (t - last > 280) { step(); last = t; }
      render(); requestAnimationFrame(loop);
    };
    resize(); render();
    new ResizeObserver(() => { const r = sec.getBoundingClientRect(); if (Math.abs(r.width - W) > 2 || Math.abs(r.height - H) > 40) { resize(); render(); } }).observe(sec);
    if (!reduced) new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) requestAnimationFrame(loop); }).observe(sec);
    // le curseur sème des cellules, un clic lance des planeurs
    let prev = -1;
    sec.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / C | 0, y = (e.clientY - r.top) / C | 0;
      if (idx(x, y) === prev) return; prev = idx(x, y); // seulement quand le curseur change de case
      for (let k = 0; k < 2; k++) { const i = idx(x + (Math.random() * 3 | 0) - 1, y + (Math.random() * 3 | 0) - 1); grid[i] = 1; age[i] = 0; }
    });
    sec.addEventListener('click', e => {
      if (e.target.closest('a, button')) return;
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / C | 0, y = (e.clientY - r.top) / C | 0;
      for (let k = 0; k < 4; k++) glider(x + (Math.random() * 10 | 0) - 5, y + (Math.random() * 10 | 0) - 5);
    });
  }

  /* ---------- Pixels tramés en haut et en bas des images (galerie) ---------- */
  const P = 4; // taille d'un pixel, en px CSS
  const shots = [...document.querySelectorAll('.shot')];
  const live = new Set();
  const init = s => {
    const img = s.querySelector('img'), r = s.getBoundingClientRect();
    if (!r.width || !img.complete || !img.naturalWidth) return false;
    let cv = s.querySelector('canvas.px');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'px'; cv.setAttribute('aria-hidden', 'true'); img.after(cv); }
    const cols = Math.ceil(r.width / P), rows = Math.ceil(r.height / P);
    // couleurs de l'image, échantillonnées à la résolution des pixels (même cadrage que object-fit: cover)
    const o = document.createElement('canvas'); o.width = cols; o.height = rows;
    const ox = o.getContext('2d', { willReadFrequently: true });
    const k = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
    ox.drawImage(img, (cols - img.naturalWidth * k) / 2, (rows - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    const data = ox.getImageData(0, 0, cols, rows).data;
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    const st = s._px || { hv: 0, hover: false };
    Object.assign(st, { cv, cx: cv.getContext('2d'), cols, rows, data, W: r.width, H: r.height });
    s._px = st;
    return true;
  };
  // la trame dépend de la position à l'écran : l'image se dissout en pixels près du haut
  // et du bas de la fenêtre, et redevient nette au milieu (comme un fondu de l'écran)
  const paint = (s, t) => {
    const st = s._px, { cx, cols, rows, data, W, H } = st;
    st.hv += ((st.hover ? 1 : 0) - st.hv) * (reduced ? 1 : .1);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    const top = s.getBoundingClientRect().top, vh = innerHeight, Z = Math.min(vh * .3, 280);
    if (top > Z && top + H < vh - Z) return; // entièrement dans la zone nette
    for (let y = 0; y < rows; y++) {
      const sy = top + y * P + P / 2;
      let d = Math.min(sy, vh - sy) / Z; // 0 au bord de l'écran, 1 à l'entrée de la zone nette
      if (d >= 1) continue;
      d = 1 - (1 - Math.max(d, 0)) * (1 - st.hv); // au survol, l'image se dévoile
      if (d > .995) continue;
      cx.fillStyle = '#07061a'; cx.fillRect(0, y * P, W, P);
      for (let x = 0; x < cols; x++) {
        const n = hash(x, y), tw = reduced ? 0 : .12 * Math.sin(t * .003 + n * 40);
        if (n + tw > d * d * 1.15) continue;
        const i = (y * cols + x) * 4;
        cx.fillStyle = `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`;
        cx.fillRect(x * P, y * P, P - 1, P - 1);
      }
    }
    return true;
  };
  let raf = 0;
  const tick = t => {
    raf = 0;
    for (const s of live) if (s._px) paint(s, t);
    if (live.size && !reduced) raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', wake, { passive: true });
  const io = new IntersectionObserver(es => es.forEach(e => {
    const s = e.target;
    if (e.isIntersecting && (s._px || init(s))) live.add(s);
    else live.delete(s);
    wake();
  }), { rootMargin: '100px' });
  shots.forEach(s => {
    const img = s.querySelector('img');
    if (!img.complete) img.addEventListener('load', () => { io.unobserve(s); io.observe(s); }, { once: true });
    io.observe(s);
    s.addEventListener('pointerenter', () => { if (s._px) s._px.hover = true; });
    s.addEventListener('pointerleave', () => { if (s._px) s._px.hover = false; });
    s.addEventListener('focus', () => { if (s._px) s._px.hover = true; });
    s.addEventListener('blur', () => { if (s._px) s._px.hover = false; });
  });
  // onglets de la galerie ou redimensionnement : on rééchantillonne à la bonne taille
  const ro = new ResizeObserver(es => es.forEach(e => {
    const s = e.target, w = e.contentRect.width;
    if (w && (!s._px || Math.abs(w - s._px.W) > 2) && init(s)) { io.unobserve(s); io.observe(s); }
  }));
  shots.forEach(s => ro.observe(s));

  /* ---------- Bandeaux d'outils : défilement continu, ralenti au survol, lancer à la main ---------- */
  document.querySelectorAll('.marquee').forEach(mq => {
    const track = mq.querySelector('.track'), items = [...track.children];
    const dir = mq.classList.contains('rev') ? 1 : -1, BASE = .45 * dir; // px par image
    const firstDup = items.find(el => el.getAttribute('aria-hidden') === 'true');
    let loop = 0, x = 0, v = reduced ? 0 : BASE, hover = false, drag = null, lastX = 0, lastT = 0, fling = 0, run = false;
    const measure = () => { loop = firstDup ? firstDup.offsetLeft - items[0].offsetLeft : track.scrollWidth / 2; };
    const wrap = () => { if (loop) { x %= loop; if (x > 0) x -= loop; } };
    const frame = () => {
      if (!run) return;
      if (!drag) {
        // la vitesse rejoint sa cible en douceur : arrêt progressif au survol, élan qui s'use après un lancer
        const target = reduced ? 0 : hover ? 0 : BASE;
        v += (target - v) * (Math.abs(v - target) > 2 ? .035 : .06);
        x += v;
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
      mq.setPointerCapture(e.pointerId); mq.classList.add('is-drag');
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
})();
