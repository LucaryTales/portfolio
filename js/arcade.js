// Deux mini-jeux cachés, chargés seulement quand on les lance :
// « dash » : un cube qui saute en rythme par-dessus des pics (clin d'œil à Geometry Dash), lancé par le point bleu après mon nom ;
// « doom » : un petit jeu de tir en vue subjective dans un labyrinthe (raycasting), lancé par le code idkfa.
// Tout est dessiné et joué ici : pas d'image ni de fichier son, la musique est synthétisée en direct.
window.arcade = (game, FR, onClose) => {
  if (!document.querySelector('link[data-pixel-font]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.pixelFont = '';
    l.href = 'https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&display=swap';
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
  box.setAttribute('aria-label', game === 'dash' ? 'Dash' : 'Doom');
  box.innerHTML = `<canvas aria-hidden="true"></canvas><button type="button" class="icon-btn egg-x" aria-label="${FR ? 'Fermer' : 'Close'}"><span class="ms" aria-hidden="true">close</span></button>`;
  document.body.append(box); document.body.classList.add('locked');
  requestAnimationFrame(() => box.classList.add('on'));
  const back = document.activeElement;
  const cv = box.querySelector('canvas'), cx = cv.getContext('2d'), btnX = box.querySelector('.egg-x');
  btnX.focus();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W, H;
  const resize = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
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

  /* ================= DASH ================= */
  const dash = () => {
    const T = FR ? { help: touchOnly ? 'Touche l\'écran pour sauter · maintiens pour enchaîner' : 'Espace, ↑ ou clic : sauter · maintiens pour enchaîner', attempt: 'Essai', done: 'Niveau terminé !', lvl: 'Niveau', best: 'Record', newBest: 'Nouveau record !', coins: 'Étoiles' }
      : { help: touchOnly ? 'Tap to jump · hold to keep jumping' : 'Space, ↑ or click: jump · hold to keep jumping', attempt: 'Attempt', done: 'Level complete!', lvl: 'Level', best: 'Best', newBest: 'New best!', coins: 'Stars' };
    const S = 38, G = 3400, V0 = 780, PADV = V0 * 1.45, LEN = 10000;
    // motifs : [type, décalage en cubes, étage] ; s pic, b bloc, p tremplin, o anneau de saut, c étoile à ramasser
    const PAT = [
      [['s', 0, 0], ['c', 0, 3]],
      [['s', 0, 0], ['s', 1, 0], ['c', .5, 3]],
      [['b', 0, 0], ['b', 1, 0], ['b', 2, 0], ['c', 1, 2], ['s', 6, 0]],
      [['p', 0, 0], ['s', 2, 0], ['s', 3, 0], ['s', 4, 0], ['c', 2.5, 4]],
      [['b', 0, 0], ['s', 1, 0], ['s', 2, 0], ['b', 3, 0], ['c', 2, 2]],
      [['s', 0, 0], ['s', 1, 0], ['s', 2, 0], ['c', 1, 3]],
      [['b', 0, 0], ['b', 1, 0], ['b', 3, 1], ['b', 4, 1], ['c', 4, 3]],
      [['s', 0, 0], ['b', 3, 0], ['b', 4, 0], ['b', 5, 0], ['b', 6, 0], ['s', 6, 1], ['c', 5, 3]],
      [['s', 0, 0], ['s', 1, 0], ['o', 3, 2], ['s', 3, 0], ['s', 4, 0], ['s', 5, 0], ['s', 6, 0], ['c', 5, 4]],
      [['b', 0, 0], ['b', 1, 0], ['b', 2, 0], ['b', 2, 1], ['b', 3, 0], ['b', 3, 1], ['s', 5, 0], ['s', 6, 0], ['c', 3, 3]],
    ];
    const BASS = [55, 0, 55, 0, 65.4, 0, 73.4, 0, 55, 0, 55, 0, 82.4, 0, 73.4, 65.4];
    const LEAD = [440, 0, 523, 0, 659, 523, 0, 440, 0, 587, 0, 523, 494, 0, 440, 0];
    const mus = music(132, BASS, LEAD);
    let level = 1, attempt = 0, best = +localStorage.getItem('dash.best') || 0, stars = 0, totalStars = +localStorage.getItem('dash.stars') || 0;
    let dist, y, vy, rot, onGround, obs, dead, deadT, won, wonT, seed, introT = 3.5, squash, trail, mile, combo, comboT, bestShown;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let zones = [], hueR = 0, deco = [];
    const build = () => {
      // un nouveau parcours à chaque essai : motifs, écarts, zones rapides et couleurs tirés au hasard
      seed = (Math.random() * 2147483645 | 0) + 1; obs = []; zones = [];
      hueR = rnd() * 360;
      deco = Array.from({ length: 12 }, () => ({ s: 70 + rnd() * 140, x: rnd(), y: rnd(), r: rnd() * 6, w: 50 + rnd() * 90, h: 70 + rnd() * 200 }));
      let x = 1000, zoneEnd = 0;
      while (x < LEN - 300) {
        const p = PAT[Math.min(PAT.length, 4 + level * 2) * rnd() | 0];
        if (x > zoneEnd + 1500 && x < LEN - 2500 && rnd() < .22) { zoneEnd = x + 1600 + rnd() * 1400; zones.push({ from: x - S * 4, to: zoneEnd, hit: 0 }); }
        const fast = x < zoneEnd ? 1.3 : 1;
        for (const [t, dx, lv] of p) obs.push({ t, x: x + dx * S * fast, lv, got: false, used: false });
        x += ((Math.max(...p.map(q => q[1])) + 1) * S + (5 + rnd() * 7) * S) * fast;
      }
    };
    const restart = () => { attempt++; dist = 0; y = 0; vy = 0; rot = 0; onGround = true; dead = false; deadT = 0; won = false; squash = 0; trail = []; mile = 0; stars = 0; combo = 0; comboT = 0; bestShown = false; build(); };
    restart();
    const inZone = () => zones.some(z => dist >= z.from && dist < z.to);
    const speed = () => (430 + level * 30) * (inZone() ? 1.3 : 1);
    const g0 = () => Math.round(H * .7), PX = () => Math.round(W * .25);
    const hue = () => hueR;
    const die = () => {
      dead = true; deadT = 0; shake = .6; flashA = .5; flashC = C.hit;
      beep(160, .45, 'sawtooth', .08, 35); noise(.3, .08, 600);
      burst(PX() + S / 2, g0() - y - S / 2, 46, [C.a, C.b, C.c, C.ink], 620, 1, 9);
      const pc = Math.floor(dist / LEN * 100);
      pop(pc + '%', PX() + S / 2, g0() - y - S * 2, C.ink, 30);
      if (pc > best) { best = pc; localStorage.setItem('dash.best', best); }
    };
    const jump = (v = V0) => { vy = v; onGround = false; squash = -.25; beep(520, .07, 'square', .035, 860); };
    let buf = 0, air = 0; // appui mémorisé un court instant, et temps passé en l'air (on peut encore sauter juste après le bord)
    return {
      key: k => { if (k === ' ' || k === 'arrowup' || k === 'z' || k === 'w') buf = .12; },
      tap: () => { buf = .12; },
      update(dt) {
        introT -= dt; mus.tick(); fxUpdate(dt);
        squash += (0 - squash) * Math.min(1, dt * 14); comboT -= dt; if (comboT <= 0) combo = 0;
        if (dead) { deadT += dt; if (deadT > .8) restart(); buf = 0; return; }
        if (won) { wonT += dt; if (Math.random() < .5) burst(Math.random() * W, -10, 3, [C.a, C.b, C.gold, C.hit], 200, 2, 8); if (wonT > 3) { level++; attempt = 0; restart(); } return; }
        const hold = keys.has(' ') || keys.has('arrowup') || keys.has('pointer');
        const prev = y; buf -= dt;
        dist += speed() * dt;
        vy -= G * dt; y += vy * dt; // y : hauteur du bas du cube au-dessus du sol
        let ground = false;
        if (y <= 0) { y = 0; vy = 0; ground = true; }
        for (const o of obs) {
          if (o.x > dist + S * 1.5 || o.x + S * 1.5 < dist) continue;
          const bot = o.lv * S, top = bot + S, over = dist + S > o.x + 3 && dist < o.x + S - 3;
          if (o.t === 'b' && over) {
            if (prev >= top - 2 && y <= top) { y = top; vy = 0; ground = true; }
            else if (y < top - 6 && y + S > bot + 4) return die();
          } else if (o.t === 's' && dist + S > o.x + S * .3 && dist < o.x + S * .7 && y < top - S * .45 && y + S > bot) return die();
          else if (o.t === 'p' && over && y < S * .5 && !o.used) { o.used = true; jump(Math.max(vy, PADV)); ground = false; air = 1; burst(PX() + S / 2, g0(), 16, [C.gold], 300, .5, 5); beep(330, .2, 'square', .05, 990); }
          else if (o.t === 'o' && !o.used && Math.abs(dist + S / 2 - (o.x + S / 2)) < S * .9 && Math.abs(y + S / 2 - (bot + S / 2)) < S * 1.1 && (buf > 0 || hold)) {
            o.used = true; buf = 0; jump(V0 * 1.05); air = 1; burst(o.x - dist + PX() + S / 2, g0() - bot - S / 2, 22, [C.gold, C.ink], 380, .6, 6); beep(660, .15, 'square', .05, 1320);
          } else if (o.t === 'c' && !o.got && Math.abs(dist + S / 2 - (o.x + S / 2)) < S * .8 && Math.abs(y + S / 2 - (bot + S / 2)) < S * .9) {
            o.got = true; stars++; combo++; comboT = 1.6;
            const sx = o.x - dist + PX() + S / 2, sy = g0() - bot - S / 2;
            burst(sx, sy, 18, [C.gold, '#fff'], 300, .6, 5);
            pop(combo > 1 ? `+${combo}` : '+1', sx, sy - 20, C.gold, 18 + Math.min(combo, 6) * 3);
            [0, 4, 7].forEach((st, i) => beep(880 * 2 ** ((st + combo) / 12), .09, 'square', .03, 0, i * .05)); // arpège qui monte avec le combo
          }
        }
        if (ground && !onGround) { squash = .3; burst(PX() + S / 2, g0() - y, 6, [C.soft], 160, .35, 4); }
        onGround = ground; air = ground ? 0 : air + dt;
        // maintenir = sauter dès qu'on retouche le sol ; un appui un peu tôt ou juste après le bord compte aussi
        if ((ground || (air < .08 && vy <= 0)) && (hold || buf > 0)) { jump(); buf = 0; air = 1; }
        if (onGround) rot += (Math.round(rot / (Math.PI / 2)) * (Math.PI / 2) - rot) * Math.min(1, dt * 20);
        else rot += Math.PI * dt / .46;
        trail.unshift({ x: PX(), y: g0() - y - S / 2, r: rot }); trail.length = Math.min(trail.length, 8);
        for (const z of zones) if (!z.hit && dist >= z.from) { z.hit = 1; pop(FR ? 'Vitesse x1,3 !' : 'Speed x1.3!', W / 2, H * .3, C.gold, 30); beep(440, .25, 'sawtooth', .04, 1760); }
        const pc = dist / LEN * 100;
        if (pc >= (mile + 1) * 25 && mile < 3) { mile++; pop(`${mile * 25}%`, W / 2, H * .32, C.a, 46); beep(784, .12, 'square', .04); beep(1047, .2, 'square', .04, 0, .1); }
        if (!bestShown && best > 5 && pc > best && attempt > 1) { bestShown = true; pop(T.newBest, W / 2, H * .22, C.gold, 26); }
        if (dist >= LEN) {
          won = true; wonT = 0; best = Math.max(best, 100); localStorage.setItem('dash.best', best);
          totalStars += stars; localStorage.setItem('dash.stars', totalStars);
          burst(W / 2, H / 2, 140, [C.a, C.b, C.gold, C.hit, '#fff'], 900, 2, 10); flashA = .6; flashC = '#fff';
          [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, .22, 'square', .05, 0, i * .1));
        }
      },
      draw() {
        const g = g0(), px = PX(), b = mus.beat(), pulse = reduced ? 0 : Math.max(0, 1 - b * 3);
        cx.save();
        if (shake && !reduced) cx.translate((Math.random() - .5) * shake * 26, (Math.random() - .5) * shake * 26);
        // ciel : dégradé qui change de couleur à chaque niveau et respire sur le tempo
        const sky = cx.createLinearGradient(0, 0, 0, g);
        const h = hue(), L = LIGHT ? 92 : 9;
        sky.addColorStop(0, `hsl(${h + (LIGHT ? 330 : 250)} ${LIGHT ? 60 : 70}% ${L + pulse * (LIGHT ? 2 : 5)}%)`);
        sky.addColorStop(1, `hsl(${h + (LIGHT ? 345 : 280)} ${LIGHT ? 70 : 60}% ${(LIGHT ? 86 : 16) + pulse * (LIGHT ? 3 : 6)}%)`);
        cx.fillStyle = sky; cx.fillRect(-30, -30, W + 60, g + 30);
        // décor lointain : grands carrés qui tournent doucement
        cx.strokeStyle = C.c; cx.lineWidth = 3;
        deco.forEach((d, i) => {
          const x = ((d.x * (W + 400) - dist * .12) % (W + 400) + W + 400) % (W + 400) - 200, yy = 60 + d.y * Math.max(60, g - 240);
          cx.globalAlpha = .1 + pulse * .1; cx.save(); cx.translate(x, yy); cx.rotate(dist * .0004 * (i % 2 ? 1 : -1) + d.r); cx.strokeRect(-d.s / 2, -d.s / 2, d.s, d.s); cx.restore();
        });
        // décor proche : piliers en silhouette
        cx.globalAlpha = LIGHT ? .25 : .45; cx.fillStyle = C.bg2;
        deco.forEach(d => { const x = ((d.x * 2.3 * (W + 300) - dist * .45) % (W + 300) + W + 300) % (W + 300) - 150; cx.fillRect(x, g - d.h, d.w, d.h); });
        cx.globalAlpha = 1;
        // sol : dalles qui défilent et ligne lumineuse qui pulse
        const gr = cx.createLinearGradient(0, g, 0, H); gr.addColorStop(0, C.bg2); gr.addColorStop(1, C.bg);
        cx.fillStyle = gr; cx.fillRect(-30, g, W + 60, H - g + 30);
        cx.strokeStyle = C.c; cx.globalAlpha = .35; cx.lineWidth = 2;
        const tile = S * 2, off = dist % tile;
        for (let x = -off; x < W; x += tile) cx.strokeRect(x + 2, g + 4, tile - 4, tile - 4);
        cx.globalAlpha = 1;
        cx.shadowColor = C.a; cx.shadowBlur = 12 + pulse * 18; cx.fillStyle = C.a; cx.fillRect(-30, g, W + 60, 3); cx.shadowBlur = 0;
        // « Essai n », écrit dans le décor comme dans le jeu d'origine
        text(`${T.attempt} ${attempt}`, W * .6 - dist, g - 220, 38, C.ink, 'center', 10);
        // obstacles
        const t = performance.now() / 1000;
        for (const o of obs) {
          const sx = o.x - dist + px; if (sx < -S * 2 || sx > W + S * 2) continue;
          const bot = g - o.lv * S;
          if (o.t === 'b') {
            cx.fillStyle = C.bg2; cx.fillRect(sx, bot - S, S, S);
            cx.shadowColor = C.b; cx.shadowBlur = 8 + pulse * 10;
            cx.strokeStyle = C.b; cx.lineWidth = 2.5; cx.strokeRect(sx + 1.5, bot - S + 1.5, S - 3, S - 3);
            cx.shadowBlur = 0; cx.strokeStyle = C.c; cx.lineWidth = 2; cx.strokeRect(sx + 10, bot - S + 10, S - 20, S - 20);
          } else if (o.t === 's') {
            cx.shadowColor = C.hit; cx.shadowBlur = 10 + pulse * 12;
            cx.fillStyle = C.ink; cx.beginPath(); cx.moveTo(sx + 2, bot); cx.lineTo(sx + S / 2, bot - S + 4); cx.lineTo(sx + S - 2, bot); cx.closePath(); cx.fill();
            cx.strokeStyle = C.hit; cx.lineWidth = 2.5; cx.stroke(); cx.shadowBlur = 0;
          } else if (o.t === 'p') {
            cx.shadowColor = C.gold; cx.shadowBlur = 16; cx.fillStyle = C.gold;
            cx.beginPath(); cx.ellipse(sx + S / 2, bot - 4, S / 2, 6 + (o.used ? 0 : Math.sin(t * 10) * 2), 0, Math.PI, 0); cx.fill(); cx.shadowBlur = 0;
            if (!o.used) { cx.strokeStyle = C.gold; cx.lineWidth = 3; for (let k = 0; k < 3; k++) { const cy = bot - 16 - ((t * 60 + k * 16) % 48); cx.globalAlpha = .7 * (1 - (bot - 16 - cy) / 48); cx.beginPath(); cx.moveTo(sx + 10, cy + 7); cx.lineTo(sx + S / 2, cy); cx.lineTo(sx + S - 10, cy + 7); cx.stroke(); } cx.globalAlpha = 1; }
          } else if (o.t === 'o') {
            if (o.used) continue;
            const r = S * .42 + Math.sin(t * 8) * 3;
            cx.shadowColor = C.gold; cx.shadowBlur = 18; cx.strokeStyle = C.gold; cx.lineWidth = 4;
            cx.beginPath(); cx.arc(sx + S / 2, bot - S / 2, r, 0, Math.PI * 2); cx.stroke(); cx.shadowBlur = 0;
          } else if (o.t === 'c' && !o.got) {
            const cyy = bot - S / 2 + Math.sin(t * 4 + o.x) * 5;
            cx.save(); cx.translate(sx + S / 2, cyy); cx.rotate(t * 2); cx.shadowColor = C.gold; cx.shadowBlur = 16; cx.fillStyle = C.gold;
            cx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 14, a = k * Math.PI / 5; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath(); cx.fill(); cx.restore(); cx.shadowBlur = 0;
          }
        }
        // portails : entrée (doré) et sortie (bleu) des zones rapides
        for (const z of zones) for (const [zx, col] of [[z.from, C.gold], [z.to, C.a]]) {
          const sx = zx - dist + px; if (sx < -60 || sx > W + 60) continue;
          cx.shadowColor = col; cx.shadowBlur = 20; cx.strokeStyle = col; cx.lineWidth = 5;
          cx.beginPath(); cx.ellipse(sx, g - S * 1.6, S * .45, S * 1.6, 0, 0, Math.PI * 2); cx.stroke(); cx.shadowBlur = 0;
        }
        // ligne d'arrivée
        const fx = LEN - dist + px;
        if (fx < W + 10) { for (let k = 0; k < g; k += 24) { cx.fillStyle = (k / 24) % 2 ? C.ink : C.a; cx.fillRect(fx, k, 10, 12); } }
        // le cube, sa traînée et ses ombres
        if (!dead && !won) {
          trail.forEach((p, i) => { cx.globalAlpha = (1 - i / trail.length) * .3; cx.save(); cx.translate(p.x + S / 2 - i * 9, p.y); cx.rotate(p.r); cx.fillStyle = C.a; cx.fillRect(-S / 2, -S / 2, S, S); cx.restore(); });
          cx.globalAlpha = 1;
          const sqx = 1 + squash * .6, sqy = 1 - squash * .6;
          cx.save(); cx.translate(px + S / 2, g - y - S / 2 + (S * (1 - sqy)) / 2); cx.rotate(rot); cx.scale(sqx, sqy);
          cx.shadowColor = C.a; cx.shadowBlur = 20 + pulse * 16;
          const cg = cx.createLinearGradient(-S / 2, -S / 2, S / 2, S / 2); cg.addColorStop(0, C.a); cg.addColorStop(1, C.b);
          cx.fillStyle = cg; cx.fillRect(-S / 2, -S / 2, S, S); cx.shadowBlur = 0;
          cx.strokeStyle = C.ink; cx.lineWidth = 3; cx.strokeRect(-S / 2 + 1.5, -S / 2 + 1.5, S - 3, S - 3);
          cx.fillStyle = C.ink; cx.fillRect(-11, -9, 7, 7); cx.fillRect(4, -9, 7, 7); cx.fillRect(-11, 6, 22, 4);
          cx.restore();
        }
        fxDraw();
        cx.restore();
        // barre de progression et compteurs
        // sur écran étroit, la barre passe en haut à gauche et les compteurs dessous
        const pc = Math.min(100, Math.floor(dist / LEN * 100)), narrow = W < 700;
        const bw = narrow ? W - 140 : Math.min(360, W * .5), bx = narrow ? 24 : W / 2 - bw / 2, ly = narrow ? 64 : 34;
        cx.fillStyle = 'rgba(0,0,0,.25)'; cx.fillRect(bx, 22, bw, 12);
        const pg = cx.createLinearGradient(bx, 0, bx + bw, 0); pg.addColorStop(0, C.a); pg.addColorStop(1, C.b);
        cx.fillStyle = pg; cx.fillRect(bx, 22, bw * pc / 100, 12);
        if (best) { cx.fillStyle = C.gold; cx.fillRect(bx + bw * best / 100 - 1, 18, 3, 20); }
        text(pc + '%', bx + bw + 12, 34, 15, C.ink, 'left');
        text(`${T.lvl} ${level} · ${T.best} ${best}%`, 24, ly, 13, C.soft, 'left');
        text(`★ ${stars}`, 24, ly + 26, 16, C.gold, 'left', 8);
        if (combo > 1) text(`x${combo}`, 24, ly + 52, 14 + Math.min(combo, 8) * 2, C.gold, 'left', 12);
        if (introT > 0) { cx.globalAlpha = Math.min(1, introT); text(T.help, W / 2, H * .22, Math.min(15, W / 48), C.ink); cx.globalAlpha = 1; }
        if (won) { text(T.done, W / 2, H * .38, 44, C.a, 'center', 24); text(`★ ${stars}`, W / 2, H * .38 + 50, 24, C.gold, 'center', 12); }
      },
    };
  };

  /* ================= DOOM ================= */
  const doom = () => {
    const T = FR
      ? { help: touchOnly ? 'Pouce gauche : avancer · pouce droit : regarder · le tir est automatique' : 'ZQSD / WASD : bouger · ← → ou souris : tourner · Espace ou clic : tirer', hp: 'Vie', kills: 'Monstres', score: 'Score', dead: 'Tu es mort', again: touchOnly ? 'Touche pour recommencer' : 'Entrée ou clic pour recommencer', clear: 'Zone nettoyée !', lvl: 'Niveau', streak: ['', '', 'Doublé !', 'Triplé !', 'Carnage !', 'Inarrêtable !'], heal: '+20 vie' }
      : { help: touchOnly ? 'Left thumb: move · right thumb: look · shooting is automatic' : 'WASD / ZQSD: move · ← → or mouse: turn · Space or click: shoot', hp: 'Health', kills: 'Monsters', score: 'Score', dead: 'You died', again: touchOnly ? 'Tap to restart' : 'Enter or click to restart', clear: 'Area cleared!', lvl: 'Level', streak: ['', '', 'Double kill!', 'Triple kill!', 'Rampage!', 'Unstoppable!'], heal: '+20 health' };
    // labyrinthe tiré au hasard à chaque niveau : couloirs creusés en profondeur, puis des boucles et quelques salles
    let MAP = [];
    const genMap = () => {
      const N = 6 + Math.min(4, level), M = N * 2 + 1;
      const g = Array.from({ length: M }, () => Array(M).fill('#'));
      const st = [[1, 1]]; g[1][1] = '.';
      while (st.length) {
        const [x, y] = st[st.length - 1];
        const nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dy]) => [x + dx, y + dy, x + dx / 2, y + dy / 2]).filter(([nx, ny]) => nx > 0 && ny > 0 && nx < M - 1 && ny < M - 1 && g[ny][nx] === '#');
        if (!nb.length) { st.pop(); continue; }
        const [nx, ny, wx, wy] = nb[Math.random() * nb.length | 0];
        g[wy][wx] = g[ny][nx] = '.'; st.push([nx, ny]);
      }
      for (let i = 0; i < M * 2; i++) {
        const x = 1 + Math.random() * (M - 2) | 0, y = 1 + Math.random() * (M - 2) | 0;
        if (g[y][x] === '#' && ((g[y][x - 1] === '.' && g[y][x + 1] === '.') || (g[y - 1][x] === '.' && g[y + 1][x] === '.'))) g[y][x] = '.';
      }
      for (let r = 0; r < 2 + level % 3; r++) {
        const w = 2 + Math.random() * 3 | 0, h = 2 + Math.random() * 3 | 0, x0 = 1 + Math.random() * (M - w - 2) | 0, y0 = 1 + Math.random() * (M - h - 2) | 0;
        for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) g[y][x] = '.';
      }
      return g.map(r => r.join(''));
    };
    const wall = (x, y) => MAP[y | 0]?.[x | 0] !== '.';
    const RW = 320, RH = 200, TX = 16, off = document.createElement('canvas'); off.width = RW; off.height = RH;
    const oc = off.getContext('2d'), zbuf = new Float32Array(RW);
    // texture de briques 16 x 16 : 1 = joint, 0 = brique, avec un peu de grain
    const BRICK = Array.from({ length: TX * TX }, (_, i) => {
      const x = i % TX, y = i / TX | 0, row = y >> 2;
      return (y % 4 === 3 || (x + (row % 2) * 8) % 16 === 15) ? .55 : .9 + ((x * 7 + y * 13) % 5) * .03;
    });
    // monstres en pixels : 1 corps, 2 yeux, 3 bouche, 4 cornes
    const MON = [['4......4', '.111111.', '11211211', '11111111', '11333311', '11111111', '.11..11.', '.1....1.'],
      ['..1111..', '.111111.', '12222221', '12.22.21', '11111111', '.133331.', '..1..1..', '.11..11.']];
    const GUN = ['....11....', '...1221...', '...1221...', '...1221...', '..133331..', '.13333331.', '1333333331', '1334444331', '1333333331', '.11111111.'];
    const BASS = [41.2, 0, 41.2, 41.2, 0, 41.2, 49, 0, 41.2, 0, 41.2, 41.2, 0, 55, 49, 46.2];
    const mus = music(150, BASS, null);
    let p, foes, shots, items, rapid = 0, level = 1, kills, score = 0, best = +localStorage.getItem('doom.best') || 0, fireT, bob, introT = 4, over, hitT, streak, streakT, recoil, muzzle;
    const reset = keepScore => {
      foes = []; shots = []; items = []; rapid = 0; kills = 0; fireT = 0; bob = 0; over = false; hitT = 0; streak = 0; streakT = 0; recoil = 0; muzzle = 0;
      if (!keepScore) score = 0;
      MAP = genMap();
      p = { x: 1.5, y: 1.5, a: MAP[1][2] === '.' ? 0 : Math.PI / 2, hp: p?.hp && keepScore ? p.hp : 100 };
      // cases libres loin du joueur, mélangées
      const free = [];
      MAP.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.' && Math.hypot(x - 1, y - 1) > 4) free.push([x + .5, y + .5]); }));
      free.sort(() => Math.random() - .5);
      // 0 marcheur, 1 tireur, 2 coureur (petit et rapide), 3 brute (lente et solide) ; les plus durs arrivent avec les niveaux
      const pool = [0, 0, 0, 1, 2, ...(level > 1 ? [1, 3] : []), ...(level > 2 ? [2, 3] : [])];
      const HP = [3, 2, 1, 8];
      for (let i = 0; i < Math.min(free.length - 3, 5 + level * 2, 18); i++) {
        const [x, y] = free.pop(), kind = pool[Math.random() * pool.length | 0];
        foes.push({ x, y, hp: HP[kind] + level, kind, cool: 1 + Math.random(), hit: 0, alive: true, ph: Math.random() * 6, sx: -1, sy: 0, ss: 0 });
      }
      for (const type of ['hp', 'hp', 'rapid']) if (free.length) { const [x, y] = free.pop(); items.push({ x, y, t: 0, type }); }
    };
    reset();
    const see = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d * 8); for (let i = 1; i < n; i++) if (wall(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
    const move = (dx, dy) => { if (!wall(p.x + dx + Math.sign(dx) * .2, p.y)) p.x += dx; if (!wall(p.x, p.y + dy + Math.sign(dy) * .2)) p.y += dy; };
    const restart = () => { level = 1; p = null; reset(); };
    // la cible : le monstre le plus proche dans l'axe, s'il n'y a pas de mur devant (visée un peu plus large au doigt)
    const target = () => {
      let best = null;
      for (const f of foes) {
        if (!f.alive) continue;
        const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy);
        let da = Math.atan2(dy, dx) - p.a; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < Math.atan((touchOnly ? .55 : .38) / d) && see(p.x, p.y, f.x, f.y) && (!best || d < best.d)) best = { f, d };
      }
      return best;
    };
    const shoot = () => {
      if (over) { restart(); return; }
      if (fireT > 0) return;
      fireT = rapid > 0 ? .09 : .28; muzzle = .07; recoil = 1; shake = Math.max(shake, .12);
      beep(220, .14, 'sawtooth', .07, 50); noise(.12, .09, 900);
      const best = target();
      if (!best) return;
      const f = best.f; f.hp--; f.hit = .12; hitT = .15; beep(110, .08, 'square', .06);
      if (f.ss) burst(f.sx, f.sy, 8, [C.hit, '#fff'], 260, .4, 6);
      if (f.hp > 0) return;
      f.alive = false; kills++; streak++; streakT = 1.6;
      const pts = [100, 150, 120, 300][f.kind] * streak;
      score += pts;
      if (f.ss) { burst(f.sx, f.sy, 40, [C.hit, C.b, C.ink, '#fff'], 560, .9, 9); pop(`+${pts}`, f.sx, f.sy - f.ss * .4, C.gold, 20 + streak * 3); }
      if (T.streak[Math.min(streak, 5)]) pop(T.streak[Math.min(streak, 5)], W / 2, H * .3, C.hit, 34);
      [0, 5, 9].forEach((s, i) => beep(330 * 2 ** ((s + streak * 2) / 12), .1, 'square', .04, 0, i * .05));
      if (Math.random() < .35) items.push({ x: f.x, y: f.y, t: 0, type: Math.random() < .75 ? 'hp' : 'rapid' }); // trousse de soin ou tir rapide
    };
    // souris : on garde le pointeur pour tourner, comme dans un vrai jeu de tir
    let stick = null, look = null; // tactile : stick virtuel à gauche, zone pour regarder à droite
    const onMouse = e => { if (document.pointerLockElement === cv) p.a += e.movementX * .0032; };
    addEventListener('mousemove', onMouse);
    // projection d'un point du monde sur l'écran (pour les monstres, tirs et trousses)
    const project = (wx, wy, dx, dy, plx, ply) => {
      const inv = 1 / (plx * dy - dx * ply), ex = wx - p.x, ey = wy - p.y;
      const tx = inv * (dy * ex - dx * ey), ty = inv * (-ply * ex + plx * ey);
      return { ty, sx: (RW / 2) * (1 + tx / ty) };
    };
    return {
      key: k => { if (k === ' ') shoot(); if (k === 'enter' && over) restart(); },
      tap: e => {
        if (e.pointerType === 'mouse') { if (document.pointerLockElement !== cv && !over) cv.requestPointerLock?.(); shoot(); return; }
        if (over) { restart(); return; }
        if (e.clientX < W / 2) stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
        else look = { id: e.pointerId, x: e.clientX, moved: 0 };
      },
      tmove: e => {
        if (stick?.id === e.pointerId) { stick.dx = e.clientX - stick.x; stick.dy = e.clientY - stick.y; }
        if (look?.id === e.pointerId) { const d = e.clientX - look.x; p.a += d * .007; look.x = e.clientX; look.moved += Math.abs(d); }
      },
      tup: e => {
        if (look?.id === e?.pointerId) { if (look.moved < 8) shoot(); look = null; }
        if (stick?.id === e?.pointerId) stick = null;
      },
      cleanup: () => { removeEventListener('mousemove', onMouse); if (document.pointerLockElement === cv) document.exitPointerLock(); },
      update(dt) {
        introT -= dt; fireT -= dt; rapid -= dt; muzzle -= dt; hitT -= dt; streakT -= dt; recoil = Math.max(0, recoil - dt * 6);
        if (streakT <= 0) streak = 0;
        mus.tick(); fxUpdate(dt);
        if (over) return;
        const f = (keys.has('z') || keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
        const st = (keys.has('d') ? 1 : 0) - (keys.has('q') || keys.has('a') ? 1 : 0);
        p.a += ((keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0)) * 2.6 * dt;
        let fw = f, sw = st;
        if (stick) { fw += Math.max(-1, Math.min(1, -stick.dy / 50)); sw += Math.max(-1, Math.min(1, stick.dx / 50)); }
        const sp = 3 * dt, ca = Math.cos(p.a), sa = Math.sin(p.a);
        move((ca * fw - sa * sw) * sp, (sa * fw + ca * sw) * sp);
        if (fw || sw) bob += dt * 11;
        if (keys.has(' ') || keys.has('pointer') || (touchOnly && target())) shoot();
        const hurt = n => { p.hp -= n; flashA = .45; flashC = C.hit; shake = Math.max(shake, .35); beep(70, .25, 'sawtooth', .09); if (p.hp <= 0) { p.hp = 0; over = true; document.exitPointerLock?.(); best = Math.max(best, score); localStorage.setItem('doom.best', best); } };
        for (const e of foes) {
          if (!e.alive) continue;
          e.hit -= dt; e.cool -= dt; e.ph += dt * 5;
          const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
          if (d < 10 && see(e.x, e.y, p.x, p.y)) {
            const keep = e.kind === 1 ? 3 : .8; // les tireurs gardent leurs distances
            if (d > keep) { const v = (1.15 + level * .15) * [1, 1, 2.1, .65][e.kind] * dt; const nx = e.x + dx / d * v, ny = e.y + dy / d * v; if (!wall(nx, e.y)) e.x = nx; if (!wall(e.x, ny)) e.y = ny; }
            if (e.kind === 1 && e.cool <= 0) { e.cool = 1.8 - Math.min(.8, level * .1); shots.push({ x: e.x, y: e.y, vx: dx / d * 4, vy: dy / d * 4 }); beep(500, .15, 'square', .025, 200); }
            else if (e.kind !== 1 && d <= .9 && e.cool <= 0) { e.cool = e.kind === 2 ? .6 : .9; hurt([8, 0, 5, 18][e.kind] + level * 2); }
          }
        }
        for (const s of shots) {
          s.x += s.vx * dt; s.y += s.vy * dt;
          if (wall(s.x, s.y)) s.dead = true;
          else if (Math.hypot(s.x - p.x, s.y - p.y) < .35) { s.dead = true; hurt(10 + level * 2); }
        }
        shots = shots.filter(s => !s.dead);
        for (const it of items) {
          it.t += dt;
          if (it.got || Math.hypot(it.x - p.x, it.y - p.y) > .5) continue;
          if (it.type === 'rapid') { it.got = true; rapid = 7; pop(FR ? 'Tir rapide !' : 'Rapid fire!', W / 2, H * .62, C.gold, 26); beep(523, .1, 'square', .05); beep(1047, .2, 'square', .05, 0, .08); flashA = .25; flashC = C.gold; }
          else if (p.hp < 100) { it.got = true; p.hp = Math.min(100, p.hp + 20); pop(T.heal, W / 2, H * .62, C.green, 22); beep(660, .1, 'triangle', .06, 990); flashA = .25; flashC = C.green; }
        }
        items = items.filter(it => !it.got);
        if (foes.every(e => !e.alive)) {
          level++; introT = 0; score += 500;
          pop(T.clear, W / 2, H * .4, C.a, 40); burst(W / 2, H / 2, 90, [C.a, C.b, C.gold, '#fff'], 800, 1.5, 9);
          [523, 659, 784, 1047].forEach((f, i) => beep(f, .2, 'square', .05, 0, i * .1));
          reset(true); p.hp = Math.min(100, p.hp + 30);
        }
      },
      draw() {
        const [fr, fg, fb] = C.fog, dx = Math.cos(p.a), dy = Math.sin(p.a), plx = -dy * .66, ply = dx * .66;
        const light = 1 + Math.max(0, muzzle) * 6; // le tir éclaire les murs
        // plafond et sol, avec un brouillard vers l'horizon
        const cg = oc.createLinearGradient(0, 0, 0, RH);
        cg.addColorStop(0, LIGHT ? '#f3dfe4' : '#0d0b26'); cg.addColorStop(.5, `rgb(${fr},${fg},${fb})`); cg.addColorStop(1, LIGHT ? '#ead2d8' : '#1a1440');
        oc.fillStyle = cg; oc.fillRect(0, 0, RW, RH);
        // lignes du sol qui défilent quand on avance
        oc.fillStyle = LIGHT ? 'rgba(217,106,151,.18)' : 'rgba(110,90,255,.18)';
        for (let r = 1; r < 12; r++) { const yy = RH / 2 + RH / 2 / (r * .55 + ((p.x + p.y) * 2 % 1)) ; if (yy < RH) oc.fillRect(0, yy | 0, RW, 1); }
        for (let col = 0; col < RW; col++) {
          const cam = 2 * col / RW - 1, rx = dx + plx * cam, ry = dy + ply * cam;
          let mx = p.x | 0, my = p.y | 0;
          const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry), sx = rx < 0 ? -1 : 1, sy = ry < 0 ? -1 : 1;
          let sdx = (rx < 0 ? p.x - mx : mx + 1 - p.x) * ddx, sdy = (ry < 0 ? p.y - my : my + 1 - p.y) * ddy, side = 0;
          for (let n = 0; n < 64; n++) { if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; } if (wall(mx, my)) break; }
          const pd = Math.max(.05, side ? sdy - ddy : sdx - ddx); zbuf[col] = pd;
          const h = RH / pd, top = (RH - h) / 2;
          let wx = side ? p.x + pd * rx : p.y + pd * ry; wx -= Math.floor(wx);
          const tx = wx * TX | 0, fog = Math.min(1, pd / 10), shade = (side ? .72 : 1) * light;
          const [r, g, b] = C.wall, step = h / TX;
          for (let ty = 0; ty < TX; ty++) {
            const k = Math.min(1.4, BRICK[ty * TX + tx] * shade);
            const R = r * k * (1 - fog) + fr * fog, G = g * k * (1 - fog) + fg * fog, B = b * k * (1 - fog) + fb * fog;
            oc.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`;
            oc.fillRect(col, top + ty * step, 1, step + 1);
          }
        }
        // objets du monde, du plus loin au plus proche, cachés par les murs
        const things = [
          ...foes.filter(e => e.alive).map(e => ({ e, kind: 'foe', x: e.x, y: e.y })),
          ...shots.map(s => ({ kind: 'shot', x: s.x, y: s.y })),
          ...items.map(it => ({ it, kind: 'item', x: it.x, y: it.y })),
        ].map(o => ({ ...o, d: (o.x - p.x) ** 2 + (o.y - p.y) ** 2 })).sort((a, b) => b.d - a.d);
        const sc = Math.max(W / RW, H / RH), ox = (W - RW * sc) / 2, oy = (H - RH * sc) / 2;
        for (const o of things) {
          const { ty, sx: sxc } = project(o.x, o.y, dx, dy, plx, ply);
          if (ty <= .15) { if (o.e) o.e.ss = 0; continue; }
          const fog = Math.min(.85, Math.sqrt(o.d) / 11);
          if (o.kind === 'foe') {
            const e = o.e, hh = Math.abs(RH / ty), size = hh * [.72, .72, .48, .95][e.kind], x0 = sxc - size / 2, y0 = RH / 2 + hh * .5 - size + Math.sin(e.ph * (e.kind === 2 ? 2 : 1)) * size * .05, px = size / 8, spr = MON[e.kind === 1 ? 1 : 0];
            e.sx = ox + sxc * sc; e.sy = oy + (RH / 2 + size * .2) * sc; e.ss = size * sc;
            for (let c = 0; c < 8; c++) {
              const c0 = Math.floor(x0 + c * px), c1 = Math.ceil(x0 + (c + 1) * px);
              for (let col = Math.max(0, c0); col < Math.min(RW, c1); col++) {
                if (ty >= zbuf[col]) continue;
                for (let r = 0; r < 8; r++) {
                  const ch = spr[r][c]; if (ch === '.') continue;
                  oc.globalAlpha = 1 - fog * .6;
                  oc.fillStyle = e.hit > 0 ? '#fff' : ch === '2' ? (e.kind === 3 ? C.hit : e.kind ? C.gold : C.ink) : ch === '3' ? C.bg : ch === '4' ? (e.kind === 3 ? C.hit : C.gold) : [C.hit, C.b, C.gold, C.c][e.kind];
                  oc.fillRect(col, Math.floor(y0 + r * px), 1, Math.ceil(px));
                }
              }
            }
            oc.globalAlpha = 1;
          } else {
            const size = Math.abs(RH / ty) * (o.kind === 'shot' ? .18 : .26), cxp = sxc, cyp = RH / 2 + (o.kind === 'item' ? RH / ty * .3 : 0);
            const col = Math.round(cxp); if (col < 0 || col >= RW || ty >= zbuf[col]) continue;
            if (o.kind === 'shot') { oc.fillStyle = C.gold; oc.beginPath(); oc.arc(cxp, cyp, size / 2, 0, Math.PI * 2); oc.fill(); oc.fillStyle = '#fff'; oc.beginPath(); oc.arc(cxp, cyp, size / 4, 0, Math.PI * 2); oc.fill(); }
            else { const s = size, bob2 = Math.sin(o.it.t * 4) * s * .15; oc.fillStyle = o.it.type === 'rapid' ? C.gold : C.green; oc.fillRect(cxp - s / 2, cyp - s / 2 + bob2, s, s); oc.fillStyle = '#fff'; oc.fillRect(cxp - s / 8, cyp - s * .35 + bob2, s / 4, s * .7); oc.fillRect(cxp - s * .35, cyp - s / 8 + bob2, s * .7, s / 4); }
          }
        }
        cx.save();
        if (shake && !reduced) cx.translate((Math.random() - .5) * shake * 30, (Math.random() - .5) * shake * 30);
        cx.imageSmoothingEnabled = false;
        cx.drawImage(off, ox, oy, RW * sc, RH * sc);
        // arme en pixels : balance en marchant, recule et crache une flamme au tir
        const u = Math.max(6, Math.round(Math.min(W, H) / 70)), gw = GUN[0].length * u;
        const gx = W / 2 - gw / 2 + Math.sin(bob) * u * 1.6, gy = H - 50 - GUN.length * u + u * 2 + Math.abs(Math.cos(bob)) * u + recoil * u * 2.4;
        if (muzzle > 0) {
          const rg = cx.createRadialGradient(W / 2, gy, 0, W / 2, gy, u * 10); rg.addColorStop(0, '#fff'); rg.addColorStop(.3, C.gold); rg.addColorStop(1, 'rgba(0,0,0,0)');
          cx.fillStyle = rg; cx.fillRect(W / 2 - u * 10, gy - u * 10, u * 20, u * 20);
        }
        GUN.forEach((row, r) => [...row].forEach((ch, c) => {
          if (ch === '.') return;
          cx.fillStyle = ch === '1' ? C.ink : ch === '2' ? C.a : ch === '3' ? C.b : C.c;
          cx.fillRect(gx + c * u, gy + r * u, u, u);
        }));
        fxDraw();
        cx.restore();
        // viseur qui grossit et rougit quand on touche
        const ch = hitT > 0 ? 14 : 9; cx.fillStyle = hitT > 0 ? C.hit : C.a;
        cx.fillRect(W / 2 - 1, H / 2 - ch, 2, ch * .6); cx.fillRect(W / 2 - 1, H / 2 + ch * .4, 2, ch * .6);
        cx.fillRect(W / 2 - ch, H / 2 - 1, ch * .6, 2); cx.fillRect(W / 2 + ch * .4, H / 2 - 1, ch * .6, 2);
        // mini-carte
        const ms = Math.max(4, Math.min(7, W / 180)), mx0 = 16, my0 = 60;
        cx.globalAlpha = .75;
        MAP.forEach((r, y) => [...r].forEach((c, x) => { if (wall(x, y)) { cx.fillStyle = C.c; cx.fillRect(mx0 + x * ms, my0 + y * ms, ms, ms); } }));
        foes.forEach(e => { if (e.alive) { cx.fillStyle = [C.hit, C.b, C.gold, C.c][e.kind]; cx.fillRect(mx0 + e.x * ms - 2, my0 + e.y * ms - 2, 4, 4); } });
        cx.fillStyle = C.a; cx.beginPath(); cx.arc(mx0 + p.x * ms, my0 + p.y * ms, 3, 0, Math.PI * 2); cx.fill();
        cx.strokeStyle = C.a; cx.beginPath(); cx.moveTo(mx0 + p.x * ms, my0 + p.y * ms); cx.lineTo(mx0 + (p.x + dx * 1.2) * ms, my0 + (p.y + dy * 1.2) * ms); cx.stroke();
        cx.globalAlpha = 1;
        // barre du bas, façon statut des vieux jeux de tir
        cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillRect(0, H - 50, W, 50);
        const hw = Math.min(220, W * .3);
        cx.fillStyle = 'rgba(255,255,255,.12)'; cx.fillRect(24, H - 32, hw, 12);
        cx.fillStyle = p.hp > 30 ? C.green : C.hit; cx.fillRect(24, H - 32, hw * p.hp / 100, 12);
        text(`${p.hp}`, 32 + hw, H - 21, 16, '#fff', 'left');
        text(`${T.score} ${score}`, W / 2, W < 560 ? 40 : H - 19, 18, C.gold, 'center', 10);
        text(`${T.kills} ${kills}/${foes.length}`, W - 24, H - 19, 15, '#fff', 'right');
        text(`${T.lvl} ${level}`, 16, 40, 14, C.soft, 'left');
        if (rapid > 0) text(`${FR ? 'Tir rapide' : 'Rapid fire'} ${Math.ceil(rapid)}`, W / 2, H - 62, 14, C.gold, 'center', 10);
        if (streak > 1) text(`x${streak}`, W / 2, H / 2 + 60, 18 + streak * 3, C.hit, 'center', 14);
        // stick virtuel : là où le doigt s'est posé, sinon un rappel discret en bas à gauche
        if (touchOnly && !over) {
          const sx = stick ? stick.x : 80, sy = stick ? stick.y : H - 130, k = stick ? Math.min(1, 50 / (Math.hypot(stick.dx, stick.dy) || 1)) : 0;
          cx.globalAlpha = stick ? .5 : .2; cx.strokeStyle = '#fff'; cx.lineWidth = 3;
          cx.beginPath(); cx.arc(sx, sy, 50, 0, Math.PI * 2); cx.stroke();
          cx.fillStyle = C.a; cx.beginPath(); cx.arc(sx + (stick ? stick.dx * k : 0), sy + (stick ? stick.dy * k : 0), 22, 0, Math.PI * 2); cx.fill();
          cx.globalAlpha = 1;
        }
        if (introT > 0) { cx.globalAlpha = Math.min(1, introT); (W < 700 ? T.help.split(' · ') : [T.help]).forEach((l, n) => text(l, W / 2, H * .22 + n * 24, 14, LIGHT ? C.ink : '#fff', 'center', LIGHT ? 0 : 8)); cx.globalAlpha = 1; }
        if (over) {
          cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(0, 0, W, H);
          text(T.dead, W / 2, H / 2 - 20, 48, C.hit, 'center', 24);
          text(`${T.score} ${score} · Record ${best}`, W / 2, H / 2 + 22, 16, C.gold);
          text(T.again, W / 2, H / 2 + 56, 14, '#fff');
        }
      },
    };
  };

  const g = game === 'dash' ? dash() : doom();

  // commandes
  const onKey = e => {
    const k = e.key.toLowerCase();
    if (e.type === 'keydown') {
      if (k === 'escape') { if (document.pointerLockElement) return; close(); return; }
      if (k === 'p') paused = !paused;
      if (k === 'm') { muted = !muted; localStorage.setItem('arcade.muted', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 1; }
      if (!keys.has(k)) g.key?.(k);
      keys.add(k);
    } else keys.delete(k);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  };
  const down = e => { if (e.target === btnX || btnX.contains(e.target)) return; e.preventDefault(); audio(); if (game === 'dash' || e.pointerType === 'mouse') keys.add('pointer'); g.tap?.(e); };
  const up = e => { keys.delete('pointer'); g.tup?.(e); };
  const onBlur = () => { keys.clear(); paused = true; };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey); addEventListener('resize', resize); addEventListener('blur', onBlur);
  box.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  box.addEventListener('pointermove', e => g.tmove?.(e));

  let raf = 0, last = performance.now();
  const loop = now => {
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    if (!paused) g.update(dt);
    g.draw();
    if (!touchOnly) text(FR ? (muted ? 'M : son coupé' : 'M : son') : (muted ? 'M: sound off' : 'M: sound'), W - 80, H - 14 - (game === 'doom' ? 50 : 0), 11, C.soft);
    if (paused) { cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillRect(0, 0, W, H); text('PAUSE', W / 2, H / 2, 44, '#fff', 'center', 16); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  const close = () => {
    cancelAnimationFrame(raf); g.cleanup?.();
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('resize', resize); removeEventListener('blur', onBlur);
    removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    ac?.close?.();
    box.classList.remove('on'); document.body.classList.remove('locked');
    setTimeout(() => box.remove(), 400);
    back?.focus?.({ preventScroll: true }); onClose?.();
  };
  btnX.addEventListener('click', close);
};
