// Deux mini-jeux cachés, chargés seulement quand on les lance :
// "dash" : dans js/extras/dash.js, chargé à part (clin d'œil à Geometry Dash), lancé par le point bleu après mon nom ;
// "doom" : dans js/extras/doom.js, jeu de tir en vue subjective façon Doom / Wolfenstein, lancé par le code idkfa.
// "micro" : dans js/extras/micro.js, le menu de la cassette (Démolition, Golf cube et les jeux déjà découverts).
// Ce fichier garde le socle commun : fenêtre, son (bruitages Kenney CC0 + synthèse en secours), effets, commandes.
window.arcadeV = document.currentScript?.src.split('?')[1] || '';
window.arcade = (game, FR, onClose) => {
  if (!document.querySelector('link[data-pixel-font]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.pixelFont = '';
    l.href = 'css/pixel.css?v=1';
    document.head.append(l);
  }
  const PF = '"Silkscreen", monospace';
  const LIGHT = document.documentElement.dataset.theme === 'light';
  const C = LIGHT
    ? { bg: '#fbf3f1', bg2: '#f6e3e6', ink: '#3a2b29', soft: '#8f7a75', a: '#ec7fa6', b: '#d96a97', c: '#f5a8c4', hit: '#e0607a', gold: '#e8a33c', green: '#5fae63', wall: [236, 150, 182], fog: [251, 243, 241] }
    : { bg: '#07061a', bg2: '#141039', ink: '#ece9ff', soft: '#a9a4d4', a: '#5ee7ff', b: '#b06cff', c: '#6d5bff', hit: '#ff6cd9', gold: '#ffd34e', green: '#7dffb2', wall: [120, 96, 255], fog: [7, 6, 26] };
  const touchOnly = !matchMedia('(hover: hover)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const box = document.createElement('div');
  box.className = 'egg'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', game === 'dash' ? 'Dash' : game === 'micro' ? 'Arcade' : 'Doom');
  box.innerHTML = `<canvas aria-hidden="true"></canvas><button type="button" class="icon-btn egg-x" aria-label="${FR ? 'Fermer' : 'Close'}"><span class="ms" aria-hidden="true">close</span></button>`;
  document.body.append(box); document.body.classList.add('locked', 'gaming'); window.gaming = true; // le site s'arrête derrière le jeu
  requestAnimationFrame(() => box.classList.add('on'));
  const back = document.activeElement;
  const cv = box.querySelector('canvas'), cx = cv.getContext('2d'), btnX = box.querySelector('.egg-x');
  btnX.focus();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W, H;
  const resize = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); g?.resize?.(); };
  let g = null;
  resize();

  /* ---------- son : effets et musique synthétisés, coupés avec M ---------- */
  let ac = null, muted = localStorage.getItem('arcade.muted') === '1', master = null;
  const audio = () => {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } catch { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const beep = (f, d = .08, type = 'square', vol = .04, to, at = 0) => {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(master); o.start(t); o.stop(t + d + .02);
  };
  let noiseBuf = null;
  const noise = (d = .1, vol = .05, hp = 4000, at = 0) => {
    const a = audio(); if (!a) return;
    noiseBuf ??= (() => { const b = a.createBuffer(1, a.sampleRate * .5, a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; return b; })();
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at;
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + d + .02);
  };
  // bruitages enregistrés (Kenney, CC0) dans media/sons ; tant qu'un son n'est pas chargé, le jeu garde son bip synthétisé
  const bufs = {};
  const loadSfx = names => {
    const a = audio(); if (!a) return;
    for (const n of names) if (!(n in bufs)) {
      bufs[n] = null;
      fetch(`media/sons/${n}.ogg` + (window.arcadeV ? '?' + window.arcadeV : '')).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => a.decodeAudioData(b)).then(b => { bufs[n] = b; }).catch(() => {});
    }
  };
  const sfx = (n, vol = .5, rate = 1, at = 0) => {
    const b = bufs[n]; if (!b || !ac) return false;
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = b; s.playbackRate.value = rate * (.97 + Math.random() * .06); g.gain.value = vol;
    s.connect(g).connect(master); s.start(ac.currentTime + at);
    return true;
  };
  // musique : grosse caisse, charleston et basse, programmés un peu en avance sur l'horloge audio
  const music = (bpm, bass, lead) => {
    let next = 0, step = 0, t0 = 0;
    const st = 60 / bpm / 2; // croches
    return {
      tick() {
        const a = audio(); if (!a) return;
        if (!next) { next = a.currentTime + .05; t0 = next; }
        while (next < a.currentTime + .12) {
          const at = next - a.currentTime;
          if (step % 4 === 0) beep(150, .16, 'sine', .22, 40, at);
          if (step % 8 === 4) noise(.12, .06, 1500, at);
          if (step % 2 === 1) noise(.04, .025, 7000, at);
          const n = bass[step % bass.length]; if (n) beep(n, st * .9, 'triangle', .07, 0, at);
          const m = lead?.[step % lead.length]; if (m) beep(m, st * .7, 'square', .018, 0, at);
          next += st; step++;
        }
      },
      beat() { return ac && t0 ? ((ac.currentTime - t0) / (st * 2)) % 1 : 0; }, // 0 au temps, puis monte jusqu'au suivant
    };
  };

  /* ---------- outils partagés : texte, secousse, flash, textes qui sautent, éclats ---------- */
  const text = (s, x, y, size, col, align = 'center', glow = 0) => {
    cx.font = `700 ${size}px ${PF}`; cx.textAlign = align; cx.fillStyle = col;
    if (glow) { cx.shadowColor = col; cx.shadowBlur = glow; }
    cx.fillText(s, x, y); cx.shadowBlur = 0;
  };
  let shake = 0, flashA = 0, flashC = '#fff';
  const pops = [], parts = [];
  const pop = (s, x, y, col, size = 22) => pops.push({ s, x, y, col, size, t: 0 });
  const burst = (x, y, n, cols, sp = 420, life = .8, size = 6) => {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = sp * (.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, t: 0, l: life * (.6 + Math.random() * .6), c: cols[i % cols.length], s: size * (.5 + Math.random()) }); }
  };
  const fxUpdate = dt => {
    shake = Math.max(0, shake - dt * 2.5); flashA = Math.max(0, flashA - dt * 3);
    for (const p of parts) { p.t += dt; p.vy += 900 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > parts[i].l) parts.splice(i, 1);
    for (const p of pops) p.t += dt;
    for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t > 1.1) pops.splice(i, 1);
  };
  const fxDraw = () => {
    for (const p of parts) { cx.globalAlpha = Math.max(0, 1 - p.t / p.l); cx.fillStyle = p.c; cx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
    cx.globalAlpha = 1;
    for (const p of pops) {
      const k = p.t < .12 ? p.t / .12 * 1.35 : Math.max(1, 1.35 - (p.t - .12) * 2); // jaillit puis se pose
      cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, (1.1 - p.t) / .35));
      cx.translate(p.x, p.y - p.t * 36); cx.scale(k, k); text(p.s, 0, 0, p.size, p.col, 'center', 14); cx.restore();
    }
    if (flashA > 0) { cx.globalAlpha = flashA; cx.fillStyle = flashC; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
  };
  const keys = new Set();
  let paused = false;

  // outils partagés avec les jeux chargés à part (dash.js)
  const A = {
    exit: () => close(),
    FR, C, LIGHT, PF, cx, cv, touchOnly, reduced, keys, text, beep, noise, sfx, loadSfx, music, pop, burst, fxUpdate, fxDraw,
    get W() { return W; }, get H() { return H; },
    get shake() { return shake; }, set shake(v) { shake = v; },
    get flashA() { return flashA; }, set flashA(v) { flashA = v; },
    get flashC() { return flashC; }, set flashC(v) { flashC = v; },
  };
  // chaque jeu est dans son fichier (js/extras/dash.js, js/extras/doom.js), chargé à la première partie
  const fn = { dash: 'arcadeDash', micro: 'arcadeMicro' }[game] || 'arcadeDoom', go = () => { g = window[fn](A); };
  if (window[fn]) go();
  else { const sc = document.createElement('script'); sc.src = `js/extras/${game}.js` + (window.arcadeV ? '?' + window.arcadeV : ''); sc.onload = go; document.head.append(sc); }

  // commandes
  const onKey = e => {
    const k = e.key.toLowerCase();
    if (e.type === 'keydown') {
      if (k === 'escape') { if (document.pointerLockElement) return; close(); return; }
      if (k === 'p') paused = !paused;
      if (k === 'm') { muted = !muted; localStorage.setItem('arcade.muted', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 1; }
      if (!keys.has(k)) g?.key?.(k);
      keys.add(k);
    } else keys.delete(k);
    if ([' ', 'enter', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(k)) e.preventDefault(); // Entrée ou Espace fermeraient le jeu par le bouton ×
  };
  const down = e => { if (e.target === btnX || btnX.contains(e.target)) return; e.preventDefault(); audio(); if (game === 'dash' || e.pointerType === 'mouse') keys.add('pointer'); g?.tap?.(e); };
  const up = e => { keys.delete('pointer'); g?.tup?.(e); };
  const onBlur = () => { keys.clear(); paused = true; };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey); addEventListener('resize', resize); addEventListener('blur', onBlur);
  box.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  box.addEventListener('pointermove', e => g?.tmove?.(e));

  let raf = 0, last = performance.now(), fpsN = 0, fpsT = 0, fps = 0;
  const loop = now => {
    const raw = (now - last) / 1000, dt = Math.min(.033, raw); last = now;
    // images par seconde, moyennées sur une demi-seconde, affichées en haut à droite
    fpsN++; fpsT += raw; if (fpsT >= .5) { fps = Math.round(fpsN / fpsT); fpsN = 0; fpsT = 0; }
    if (!g) { cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H); text('…', W / 2, H / 2, 30, C.soft); raf = requestAnimationFrame(loop); return; }
    if (!paused) g.update(dt);
    g.draw();
    if (!touchOnly) text(FR ? (muted ? 'M : son coupé' : 'M : son') : (muted ? 'M: sound off' : 'M: sound'), W - 80, H - 14 - (g.barH || 0), 11, C.soft);
    if (fps) text(`${fps} FPS`, W - 20, 76, 12, fps >= 50 ? C.green : fps >= 30 ? C.gold : C.hit, 'right');
    if (paused) { cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillRect(0, 0, W, H); text('PAUSE', W / 2, H / 2, 44, '#fff', 'center', 16); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  const close = () => {
    cancelAnimationFrame(raf); g?.cleanup?.();
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('resize', resize); removeEventListener('blur', onBlur);
    removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    ac?.close?.();
    box.classList.remove('on'); document.body.classList.remove('locked', 'gaming'); window.gaming = false;
    setTimeout(() => box.remove(), 400);
    back?.focus?.({ preventScroll: true }); onClose?.();
  };
  btnX.addEventListener('click', close);
};
