// Mini-jeu caché, lancé par le code Konami : un jeu de tir où les ennemis sont des motifs du jeu de la vie.
// Vagues en formations variées, ennemis qui plongent, mini-boss, boss, bonus en pixel art.
// Abattus, les ennemis éclatent en étincelles et en cellules qui vivent quelques secondes.
window.jeuKonami = (FR, onClose) => {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (!document.querySelector('link[data-pixel-font]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.pixelFont = '';
    l.href = 'https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&display=swap';
    document.head.append(l);
  }
  const PF = '"Silkscreen", monospace';
  const TXT = FR
    ? { title: 'Code secret trouvé', help: 'Flèches ou Q D : bouger · Espace : tirer · P : pause · M : son · Échap : quitter', touch: 'Glisse le doigt pour bouger, le tir est automatique', over: 'Partie terminée', again: 'Entrée ou clic pour rejouer · Échap pour quitter', wave: 'Vague', best: 'Record', record: 'Nouveau record !', close: 'Fermer le jeu', combo: 'Combo', muted: 'son coupé', sound: 'son', pause: 'Pause', resume: 'P ou Espace pour reprendre', resumeTouch: 'Touche l’écran pour reprendre', hint: 'P : pause', ready: 'Prêt ?', go: 'Feu !', streak: 'Série', perfect: 'Vague parfaite', alert: 'Alerte boss', mini: 'Mini-boss', down: 'Boss vaincu',
      triple: 'Tir triple', rapid: 'Tir rapide', shield: 'Bouclier', laser: 'Laser', missile: 'Missiles', bomb: 'Bombe', life: 'Vie en plus', slow: 'Ralenti', x2: 'Points x2' }
    : { title: 'Secret code found', help: 'Arrows or A D: move · Space: shoot · P: pause · M: sound · Esc: quit', touch: 'Drag to move, shooting is automatic', over: 'Game over', again: 'Enter or click to play again · Esc to quit', wave: 'Wave', best: 'Best', record: 'New record!', close: 'Close the game', combo: 'Combo', muted: 'muted', sound: 'sound', pause: 'Paused', resume: 'P or Space to resume', resumeTouch: 'Tap the screen to resume', hint: 'P: pause', ready: 'Ready?', go: 'Fire!', streak: 'Streak', perfect: 'Perfect wave', alert: 'Boss alert', mini: 'Mini-boss', down: 'Boss defeated',
      triple: 'Triple shot', rapid: 'Rapid fire', shield: 'Shield', laser: 'Laser', missile: 'Missiles', bomb: 'Bomb', life: 'Extra life', slow: 'Slow-mo', x2: 'Double points' };
  const touchOnly = !matchMedia('(hover: hover)').matches;
  // thème clair : tout en roses sur fond blanc rosé, le texte en brun foncé comme sur le site
  const LIGHT = document.documentElement.dataset.theme === 'light';
  const [CYAN, VIOLET, INDIGO, INK, SOFT, PINK, GREEN] = LIGHT
    ? ['#ec7fa6', '#d96a97', '#f5a8c4', '#3a2b29', '#8f7a75', '#e0607a', '#6fb05e']
    : ['#5ee7ff', '#b06cff', '#6d5bff', '#ece9ff', '#a9a4d4', '#ff6cd9', '#7dffb2'];
  const SHADE = LIGHT ? '251, 243, 241' : '7, 6, 26';

  const box = document.createElement('div');
  box.className = 'egg'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', TXT.title);
  box.innerHTML = '<canvas aria-hidden="true"></canvas><div class="egg-ui"><strong></strong><span></span></div>'
    + `<button type="button" class="icon-btn egg-x" aria-label="${TXT.close}"><span class="ms" aria-hidden="true">close</span></button>`;
  document.body.append(box);
  document.body.classList.add('locked');
  const back = document.activeElement;
  const cv = box.querySelector('canvas'), cx = cv.getContext('2d');
  const ui = box.querySelector('.egg-ui'), uiTitle = ui.querySelector('strong'), uiText = ui.querySelector('span');
  const btnX = box.querySelector('.egg-x');
  btnX.focus();

  /* ---------- sons synthétisés (aucun fichier), coupés avec M ---------- */
  let ac = null, muted = localStorage.getItem('jeuKonami.muted') === '1';
  const audio = () => (ac ??= new (window.AudioContext || window.webkitAudioContext)());
  const tone = (f0, f1, dur, type = 'square', vol = .035, delay = 0) => {
    if (muted) return;
    const a = audio(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
  };
  const noise = (dur, vol = .05) => {
    if (muted) return;
    const a = audio(), n = a.sampleRate * dur | 0, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = a.createBufferSource(), g = a.createGain();
    s.buffer = buf; g.gain.value = vol; s.connect(g).connect(a.destination); s.start();
  };
  const arp = (notes, step, type = 'square', vol = .03) => notes.forEach((f, i) => tone(f, f * 1.01, step * 1.4, type, vol, i * step));
  const SFX = {
    shoot: () => tone(1200, 500, .06, 'square', .016),
    missile: () => tone(300, 900, .12, 'sawtooth', .012),
    ping: () => tone(900, 700, .04, 'square', .02),
    kill: c => { noise(.16, .045); tone(420 + c * 50, 90, .18, 'triangle', .045); },
    hit: () => { noise(.4, .09); tone(160, 40, .45, 'sawtooth', .05); },
    block: () => tone(600, 200, .2, 'triangle', .05),
    power: () => arp([523, 659, 784, 1047], .06),
    life: () => arp([523, 784, 1047, 1319, 1568], .07, 'triangle', .05),
    wave: () => arp([392, 523, 659, 784, 1047], .09, 'triangle', .05),
    streak: () => arp([784, 988, 1175, 1568], .05, 'square', .03),
    bomb: () => { noise(.9, .12); tone(120, 30, .9, 'sawtooth', .07); },
    alarm: () => [0, .5, 1].forEach(d => tone(440, 880, .35, 'sawtooth', .03, d)),
    saucer: () => tone(220, 880, .5, 'sawtooth', .02),
    boom: () => { noise(.6, .1); tone(200, 40, .6, 'triangle', .07); },
  };

  /* ---------- écran, décor ---------- */
  let W, H, SIDE, FK, EK, cols, rows, life, born, stars;
  const C = 6, LIFE_MS = 3200;
  const resize = () => {
    W = innerWidth; H = innerHeight; SIDE = Math.max(36, W * .1);
    EK = W < 700 ? 1.35 : 1; // écran étroit et haut : tirs ennemis plus vifs, sinon on a trop de temps pour esquiver
    FK = Math.min(1, (W - 2 * SIDE) / 620); // petits écrans : formations et ennemis rétrécis pour tenir dans la zone de jeu
    cv.width = W * dpr; cv.height = H * dpr;
    cols = Math.ceil(W / C); rows = Math.ceil(H / C);
    life = new Uint8Array(cols * rows); born = new Float64Array(cols * rows);
    stars = Array.from({ length: 150 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() }));
  };
  resize();
  const bg = (() => { // dégradé du site, pour les cellules
    const g = cx.createLinearGradient(0, 0, 1600, 900);
    g.addColorStop(0, INDIGO); g.addColorStop(.55, VIOLET); g.addColorStop(1, CYAN);
    return g;
  })();

  // cellules du jeu de la vie : chaque cellule hérite de la date de l'explosion, et meurt passé LIFE_MS
  const at = (x, y) => ((y + rows) % rows) * cols + ((x + cols) % cols);
  const cells = (px, py, r, now) => {
    const gx = px / C | 0, gy = py / C | 0;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (x * x + y * y > r * r || Math.random() > .5) continue;
      const i = at(gx + x, gy + y); life[i] = 1; born[i] = now;
    }
  };
  let lifeT = 0;
  const lifeStep = now => {
    const next = new Uint8Array(life.length), nb = new Float64Array(life.length);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let n = 0, b = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        if (!i && !j) continue;
        const k = at(x + i, y + j);
        if (life[k]) { n++; if (born[k] > b) b = born[k]; }
      }
      const k = y * cols + x, alive = life[k] ? n === 2 || n === 3 : n === 3;
      const t = life[k] ? born[k] : b;
      if (alive && now - t < LIFE_MS) { next[k] = 1; nb[k] = t; }
    }
    life = next; born = nb;
  };
  const lifeDraw = now => {
    cx.fillStyle = bg;
    for (let k = 0; k < life.length; k++) {
      if (!life[k]) continue;
      cx.globalAlpha = .28 * (1 - (now - born[k]) / LIFE_MS);
      cx.fillRect((k % cols) * C, (k / cols | 0) * C, C - 1, C - 1);
    }
    cx.globalAlpha = 1;
  };
  const starDraw = dt => {
    for (const s of stars) {
      s.y += (12 + s.z * 60) * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; }
      cx.globalAlpha = .15 + s.z * .45; cx.fillStyle = s.z > .85 ? CYAN : INK;
      const sz = s.z > .7 ? 2 : 1;
      cx.fillRect(s.x | 0, s.y | 0, sz, sz);
    }
    cx.globalAlpha = 1;
  };
  const fils = Array.from({ length: 28 }, (_, i) => ({
    side: i % 2, u: Math.random(), y: Math.random() * innerHeight, len: 60 + Math.random() * 180,
    v: (60 + Math.random() * 160) * (Math.random() < .5 ? 1 : -1), a: .35 + Math.random() * .4,
  }));
  const filDraw = dt => {
    cx.lineWidth = 1.5;
    for (const f of fils) {
      f.y += f.v * dt;
      if (f.v > 0 && f.y - f.len > H) f.y = -10;
      if (f.v < 0 && f.y + f.len < 0) f.y = H + 10;
      const x = (f.side ? W - SIDE : 0) + 6 + f.u * (SIDE - 12), tail = f.y - Math.sign(f.v) * f.len;
      const g = cx.createLinearGradient(0, tail, 0, f.y);
      g.addColorStop(0, LIGHT ? 'rgba(236, 127, 166, 0)' : 'rgba(94, 231, 255, 0)'); g.addColorStop(1, `rgba(${LIGHT ? (f.side ? '236, 127, 166' : '217, 106, 151') : f.side ? '94, 231, 255' : '176, 108, 255'}, ${f.a})`);
      cx.strokeStyle = g; cx.beginPath(); cx.moveTo(x, tail); cx.lineTo(x, f.y); cx.stroke();
      cx.fillStyle = `rgba(255, 255, 255, ${f.a})`; cx.fillRect(x - 1, f.y - 1, 2, 2);
    }
  };

  /* ---------- sprites en pixels, dessinés une fois avec leur lueur puis réutilisés ---------- */
  const grid = rs => rs.map(r => [...r].map(c => c === '#' ? 1 : 0));
  const mirror = g => g.map(r => [...r].reverse());
  const SPR = {
    e0: grid(['.#####.', '##.#.##', '#######', '.#...#.', '#.....#']),
    e1: grid(['.###.', '#.#.#', '#####', '.#.#.']),
    e2: grid(['.#.', '..#', '###']),
    e3: grid(['###', '#.#', '###']),
    ship: grid(['....#....', '...###...', '...###...', '.#######.', '#########', '##.#.#.##']),
    saucer: grid(['...#####...', '.#########.', '##.##.##.##', '###########', '.#.#...#.#.']),
    mini: grid(['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...']),
    boss: grid([
      '....#######....', '..###########..', '.##.##...##.##.', '###############', '#.###.###.###.#',
      '###############', '..##.#####.##..', '.##.........##.', '##..#.....#..##', '#..#.......#..#']),
  };
  const ICON = {
    triple: grid(['#..#..#', '#..#..#', '.#.#.#.', '.#.#.#.', '..###..', '...#...', '...#...']),
    rapid: grid(['...#...', '..#.#..', '.#...#.', '...#...', '..#.#..', '.#...#.', '#.....#']),
    shield: grid(['#######', '#.....#', '#.###.#', '#.###.#', '.#.#.#.', '..#.#..', '...#...']),
    laser: grid(['..###..', '...#...', '...#...', '..###..', '...#...', '...#...', '..###..']),
    missile: grid(['...#...', '..###..', '..###..', '..###..', '.#####.', '#.#.#.#', '..#.#..']),
    bomb: grid(['.....#.', '....#..', '..###..', '.#####.', '.##.##.', '.#####.', '..###..']),
    life: grid(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...', '.......']),
    slow: grid(['#######', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#######']),
    x2: grid(['#.#.###', '#.#...#', '.#..###', '#.#.#..', '#.#.###']),
  };
  const PCOL = { triple: CYAN, rapid: GREEN, shield: CYAN, laser: PINK, missile: VIOLET, bomb: '#ff9b5e', life: PINK, slow: '#7d8bff', x2: LIGHT ? '#d99a1e' : '#ffe066' };
  const cache = new Map();
  // sprite en dégradé (ou couleur unie) avec un halo, mis en cache
  const sprite = (g, s, fill, glow = 8) => {
    const key = `${SPR_KEY(g)}|${s}|${fill}|${glow}`;
    let c = cache.get(key);
    if (c) return c;
    const w = g[0].length * s, h = g.length * s, pad = glow * 2;
    c = document.createElement('canvas'); c.width = (w + pad * 2) * dpr; c.height = (h + pad * 2) * dpr;
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    let style = fill;
    if (fill === 'grad') {
      // dégradé doux en diagonale, surtout violet, qui ne finit que sur un bleu lavande
      style = x.createLinearGradient(pad, pad, pad + w, pad + h);
      const st = LIGHT ? ['#f7b3cb', '#ec86ab', '#df7099'] : ['#7a63ff', '#a46cff', '#9a9cff'];
      style.addColorStop(0, st[0]); style.addColorStop(.6, st[1]); style.addColorStop(1, st[2]);
    }
    x.fillStyle = style;
    if (glow) { x.shadowColor = fill === 'grad' || fill === '#fff' ? VIOLET : fill; x.shadowBlur = glow; }
    for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) if (g[j][i]) x.fillRect(pad + i * s, pad + j * s, s - (s > 2 ? 1 : 0), s - (s > 2 ? 1 : 0));
    c.pad = pad; c.w = w; c.h = h;
    cache.set(key, c);
    return c;
  };
  const ids = new WeakMap(); let idN = 0;
  const SPR_KEY = g => { if (!ids.has(g)) ids.set(g, ++idN); return ids.get(g); };
  const blit = (c, x, y) => cx.drawImage(c, x - c.pad, y - c.pad, c.width / dpr, c.height / dpr);
  const MIRROR = {};
  for (const k of ['e0', 'e1', 'e2', 'e3', 'mini', 'boss']) MIRROR[k] = mirror(SPR[k]);

  // bouclier : un anneau de pixels qui tourne
  const RING = (() => {
    const pts = [], R = 9, seen = new Set();
    for (let a = 0; a < 360; a += 3) {
      const x = Math.round(Math.cos(a * Math.PI / 180) * R), y = Math.round(Math.sin(a * Math.PI / 180) * R * .8);
      const k = x + ',' + y; if (!seen.has(k)) { seen.add(k); pts.push([x, y, a]); }
    }
    return pts;
  })();

  // texte en police pixel, avec une ombre décalée
  const text = (str, x, y, size, color, align = 'center', alpha = 1) => {
    cx.globalAlpha = alpha; cx.font = `700 ${size}px ${PF}`; cx.textAlign = align;
    cx.fillStyle = `rgba(${SHADE}, .9)`; cx.fillText(str, x + 2, y + 2);
    cx.fillStyle = color; cx.fillText(str, x, y);
    cx.globalAlpha = 1;
  };

  /* ---------- formations ---------- */
  const FORMS = {
    grid: () => { const s = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) s.push({ dx: (c - 4) * 60, dy: r * 48, t: r }); return s; },
    v: () => {
      const s = [];
      for (let k = 0; k < 8; k++) for (const side of k ? [-1, 1] : [1]) s.push({ dx: side * k * 46, dy: k * 30, t: Math.min(3, k >> 1) });
      for (let k = 0; k < 5; k++) for (const side of k ? [-1, 1] : [1]) s.push({ dx: side * k * 46, dy: k * 30 + 70, t: 2 });
      return s;
    },
    diamond: () => { const s = []; for (let r = -4; r <= 4; r++) { const w = 5 - Math.abs(r); for (let c = -(w - 1); c <= w - 1; c += 2) s.push({ dx: c * 36, dy: (r + 4) * 34, t: Math.min(3, Math.abs(r)) }); } return s; },
    ring: () => {
      const s = [{ dx: 0, dy: 0, t: 0, ring: 0 }];
      for (let i = 0; i < 8; i++) s.push({ a: i / 8 * Math.PI * 2, R: 80, t: 1, ring: 1 });
      for (let i = 0; i < 14; i++) s.push({ a: i / 14 * Math.PI * 2, R: 150, t: 2, ring: 2 });
      return s;
    },
    wave: () => { const s = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) s.push({ dx: (c - 4.5) * 56, dy: r * 50, t: r + 1, sine: 1 }); return s; },
    pincer: () => { const s = []; for (const side of [-1, 1]) for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s.push({ dx: side * (W * .2) + (c - 1.5) * 52, dy: r * 46, t: r }); return s; },
    escort: () => { const s = []; for (let i = 0; i < 10; i++) s.push({ a: i / 10 * Math.PI * 2, R: 120, t: 2, ring: 2 }); return s; },
  };
  const ORDER = ['grid', 'v', 'wave', 'diamond', 'ring', 'pincer'];

  /* ---------- état de la partie ---------- */
  let best = +localStorage.getItem('jeuKonami.best') || 0;
  let enemies, form, fx, fdir, drop, rot, eShots, shots, parts, texts, pickups, saucer, saucerT, boss, booms;
  let player, lives, score, shown, wave, state, stateT, flipT, flip, fireT, diveT, inv, shake, freeze, flash;
  let combo, comboT, streak, pw, shield, banner, hurtThisWave, missT, paused;
  const NEW_PW = () => ({ triple: 0, rapid: 0, laser: 0, missile: 0, slow: 0, x2: 0 });

  const spawnEnemy = (slot, i, n) => {
    const t = Math.min(3, slot.t), g = SPR['e' + t], s = Math.max(3, Math.round(6 * FK));
    return { slot, t, g, s, m: MIRROR['e' + t], w: g[0].length * s, h: g.length * s, hp: t === 0 ? 2 : 1, flash: 0, alive: true,
      state: 'enter', delay: i * .035 + Math.random() * .2, x: W / 2 + (Math.random() - .5) * W * .8, y: -60 - Math.random() * 120, fired: false, n };
  };
  const newWave = () => {
    const isBoss = wave % 5 === 0, isMini = wave % 5 === 3;
    form = isBoss ? 'escort' : ORDER[(wave - 1) % ORDER.length];
    if (isMini) form = 'pincer';
    const slots = FORMS[form]();
    enemies = slots.map((s, i) => spawnEnemy(s, i, slots.length));
    fx = 0; fdir = 1; drop = 0; rot = 0; eShots = []; hurtThisWave = false;
    boss = null;
    if (isBoss || isMini) {
      const g = isBoss ? SPR.boss : SPR.mini, s = isBoss ? 7 : 6;
      const hp = isBoss ? 90 + wave * 8 : 28 + wave * 3;
      boss = { kind: isBoss ? 'boss' : 'mini', g, s, w: g[0].length * s, h: g.length * s, x: W / 2, y: -200, hp, max: hp, flash: 0, t: 0, fireT: 2, pat: 0, patT: 0, enter: true };
      banner = { text: isBoss ? TXT.alert : TXT.mini, t: 0, color: PINK, blink: true };
      SFX.alarm();
    } else {
      banner = { text: `${TXT.wave} ${wave}`, t: 0, color: 'grad' };
      if (wave > 1) SFX.wave();
    }
  };
  const reset = () => {
    player = { x: W / 2, w: SPR.ship[0].length * 4, h: SPR.ship.length * 4 };
    lives = 3; score = 0; shown = 0; wave = 1; inv = 0; flip = 0; flipT = 0; fireT = 2; diveT = 5; shake = 0; freeze = 0; flash = 0;
    combo = 0; comboT = 0; streak = 0; pw = NEW_PW(); shield = 0; missT = 0; paused = false;
    shots = []; parts = []; texts = []; pickups = []; booms = []; saucer = null; saucerT = 14;
    newWave(); state = 'intro'; stateT = 0;
    uiTitle.textContent = TXT.title; uiText.textContent = touchOnly ? TXT.touch : TXT.help; ui.hidden = false;
  };

  const sparks = (x, y, n, color, speed = 260) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (.3 + Math.random() * .7);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: .35 + Math.random() * .5, c: color, s: Math.random() < .3 ? 4 : 2 });
    }
  };
  const pop = (x, y, str, color = INK, size = 14, life = .9) => texts.push({ x, y, str, color, size, t: 0, life });
  const mult = () => (1 + Math.floor(combo / 5)) * (pw.x2 > 0 ? 2 : 1);

  const drop_ = (x, y) => {
    const pool = ['triple', 'triple', 'rapid', 'rapid', 'shield', 'laser', 'laser', 'missile', 'missile', 'bomb', 'slow', 'x2', 'x2'];
    if (lives < 6) pool.push('life');
    pickups.push({ x: x - 13, y, w: 26, h: 26, type: pool[Math.random() * pool.length | 0], t: 0 });
  };
  const STREAKS = [10, 25, 50, 75, 100, 150, 200, 300];
  const kill = (e, now) => {
    e.alive = false; combo++; comboT = 2; streak++;
    const pts = (4 - e.t) * 10 * mult() * (e.state === 'dive' ? 2 : 1);
    score += pts;
    const mx = e.x + e.w / 2, my = e.y + e.h / 2;
    sparks(mx, my, 14 + (3 - e.t) * 3, [CYAN, VIOLET, INK][Math.random() * 3 | 0]);
    cells(mx, my, 6, now);
    pop(mx, my, `+${pts}`, mult() > 1 ? CYAN : INK, 12 + Math.min(10, mult() * 2));
    if (combo % 5 === 0) { pop(W / 2, H * .42, `${TXT.combo} x${mult()}`, VIOLET, 28, 1.1); tone(660 + combo * 10, 990 + combo * 10, .15, 'square', .03); }
    if (STREAKS.includes(streak)) { pop(W / 2, H * .34, `${TXT.streak} ${streak} !`, PINK, 34, 1.4); SFX.streak(); flash = .25; }
    shake = Math.min(12, shake + 3); freeze = .025;
    SFX.kill(Math.min(combo, 12));
    if (Math.random() < .11 + Math.min(.08, wave * .01)) drop_(mx, my);
  };
  const damageBoss = (dmg, x, y, now) => {
    boss.hp -= dmg; boss.flash = .07; sparks(x, y, 4, INK, 160);
    if (boss.hp > 0) return;
    const big = boss.kind === 'boss', bx = boss.x, by = boss.y + boss.h / 2;
    const pts = (big ? 1500 : 400) * Math.ceil(wave / 5) * (pw.x2 > 0 ? 2 : 1);
    score += pts;
    for (let i = 0; i < (big ? 10 : 5); i++) booms.push({ t: -i * .09, x: bx + (Math.random() - .5) * boss.w, y: by + (Math.random() - .5) * boss.h });
    pop(bx, by, `+${pts}`, CYAN, 34, 1.6);
    banner = { text: TXT.down, t: 0, color: 'grad' };
    for (let i = 0; i < (big ? 3 : 1); i++) drop_(bx + (i - 1) * 60, by);
    shake = 24; freeze = .15; flash = .6; SFX.boom(); setTimeout(SFX.life, 300);
    for (const s of eShots) s.dead = true;
    boss = null;
  };
  const hurt = now => {
    if (inv > 0) return;
    if (shield) { shield--; inv = .7; sparks(player.x, PY() + 10, 24, CYAN, 240); SFX.block(); return; }
    lives--; inv = 1.8; combo = 0; streak = 0; hurtThisWave = true;
    for (const k in pw) pw[k] = Math.min(pw[k], 0);
    sparks(player.x, PY() + 10, 34, VIOLET, 320); cells(player.x, PY() + 10, 7, now);
    shake = 22; freeze = .14; flash = .35; SFX.hit();
    if (!lives) gameOver();
  };
  const collect = p => {
    p.dead = true; sparks(p.x + 13, p.y + 13, 20, PCOL[p.type], 220);
    pop(player.x, PY() - 28, TXT[p.type] + ' !', PCOL[p.type], 18, 1.2);
    switch (p.type) {
      case 'shield': shield = Math.min(2, shield + 1); SFX.power(); break;
      case 'life': lives = Math.min(6, lives + 1); SFX.life(); break;
      case 'bomb':
        SFX.bomb(); flash = .9; shake = 26; freeze = .1;
        for (const s of eShots) { s.dead = true; sparks(s.x, s.y, 3, VIOLET, 120); }
        for (const e of enemies) if (e.alive && e.state !== 'enter') { e.hp -= 2; if (e.hp <= 0) kill(e, performance.now()); }
        if (boss && !boss.enter) damageBoss(boss.max * .15, boss.x, boss.y + boss.h / 2, performance.now());
        break;
      default: pw[p.type] = p.type === 'slow' ? 6 : p.type === 'x2' ? 10 : 9; SFX.power();
    }
  };
  const gameOver = () => {
    state = 'over'; stateT = 0;
    const rec = score > best;
    if (rec) { best = score; localStorage.setItem('jeuKonami.best', best); }
    uiTitle.textContent = `${TXT.over} · ${score}`;
    uiText.textContent = `${rec ? TXT.record : `${TXT.best} ${best}`} · ${TXT.wave} ${wave} · ${TXT.again}`;
    ui.hidden = false;
  };

  /* ---------- commandes ---------- */
  const keys = new Set();
  let touchX = null, cool = 0;
  const onKey = e => {
    if (e.key === 'Escape') { close(); return; }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    const k = e.key.toLowerCase();
    if (e.type === 'keydown') {
      if (k === 'm' && !e.repeat) { muted = !muted; localStorage.setItem('jeuKonami.muted', muted ? '1' : '0'); }
      if (k === 'p' && !e.repeat && state === 'play') paused = !paused;
      else if (k === ' ' && paused) paused = false;
      keys.add(k);
      if (state === 'over' && e.key === 'Enter' && stateT > .8) reset();
    } else keys.delete(k);
  };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  cv.addEventListener('pointerdown', e => {
    if (state === 'over') { if (stateT > .8) reset(); return; }
    if (paused) { paused = false; return; }
    touchX = e.clientX; cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => { if (touchX !== null) touchX = e.clientX; });
  cv.addEventListener('pointerup', () => { touchX = null; });
  btnX.addEventListener('click', () => close());
  addEventListener('resize', resize);
  const onBlur = () => { if (state === 'play') paused = true; keys.clear(); };
  addEventListener('blur', onBlur);

  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const PY = () => H - 74;
  const aimAt = (x, y, speed, spread = 0) => {
    const a = Math.atan2(PY() + 10 - y, player.x - x) + spread;
    return { vx: Math.cos(a) * speed, vy: Math.sin(a) * speed };
  };
  const fire = (x, y, vx, vy, big) => eShots.push({ x: x - 4, y, w: big ? 10 : 8, h: big ? 10 : 8, vx: vx * EK, vy: vy * EK, big });

  // position d'un ennemi dans sa formation
  const slotPos = (e, t) => {
    const s = e.slot, top = 90 + drop + Math.min(wave - 1, 6) * 8 + (boss ? 90 : 0);
    if (s.ring !== undefined) {
      if (!s.ring) return [W / 2 + fx - e.w / 2, top + 130 * FK - e.h / 2];
      const a = s.a + rot * (s.ring === 1 ? -1 : 1);
      return [W / 2 + fx + Math.cos(a) * s.R * FK - e.w / 2, top + (130 + Math.sin(a) * s.R * .62) * FK - e.h / 2];
    }
    return [W / 2 + fx + s.dx * FK - e.w / 2, top + s.dy * FK + (s.sine ? Math.sin(t * 2.2 + s.dx * .02) * 18 * FK : 0)];
  };

  /* ---------- logique ---------- */
  const update = (dt, now, t) => {
    const k = pw.slow > 0 ? .45 : 1, edt = dt * k; // les ennemis ralentissent, pas le joueur
    for (const p in pw) if (pw[p] > 0) pw[p] -= dt;
    const live = enemies.filter(e => e.alive);

    // joueur
    const left = keys.has('arrowleft') || keys.has('q') || keys.has('a'), right = keys.has('arrowright') || keys.has('d');
    if (touchX !== null) player.x += Math.max(-1, Math.min(1, (touchX - player.x) / 30)) * 480 * Math.max(.6, Math.min(1, W / 900)) * dt;
    else player.x += ((right ? 1 : 0) - (left ? 1 : 0)) * 480 * dt;
    player.x = Math.max(SIDE + player.w / 2, Math.min(W - SIDE - player.w / 2, player.x));
    cool -= dt; missT -= dt;
    if ((keys.has(' ') || keys.has('arrowup') || touchX !== null)) {
      if (cool <= 0) {
        cool = pw.rapid > 0 ? .1 : .25;
        const y = PY() - 12, x = player.x;
        const base = pw.laser > 0 ? { w: 4, h: 26, pierce: 3, laser: true } : { w: 3, h: 14, pierce: 0 };
        shots.push({ ...base, x: x - base.w / 2, y, vx: 0, vy: -700 });
        if (pw.triple > 0) for (const v of [-190, 190]) shots.push({ ...base, x: x - base.w / 2, y, vx: v, vy: -680 });
        SFX.shoot();
      }
      if (pw.missile > 0 && missT <= 0) {
        missT = .5;
        for (const side of [-1, 1]) shots.push({ x: player.x + side * 14, y: PY(), w: 4, h: 8, vx: side * 120, vy: -160, missile: true, pierce: 0 });
        SFX.missile();
      }
    }

    // formation
    rot += edt * .5;
    // les bords se calculent sur les places de tous les ennemis vivants (même ceux qui plongent ou reviennent),
    // sinon la formation peut filer hors de l'écran quand plus personne n'est à sa place
    let minX = Infinity, maxX = -Infinity, maxY = 0;
    for (const e of live) {
      const [tx, ty] = slotPos(e, t);
      minX = Math.min(minX, tx); maxX = Math.max(maxX, tx + e.w);
      if (e.state === 'form') maxY = Math.max(maxY, ty + e.h);
    }
    const ratio = live.length / Math.max(1, enemies.length);
    fx += fdir * (30 + wave * 6) * (1 + (1 - ratio) * 2.2) * edt;
    if (fdir > 0 && maxX > W - SIDE - 8) { fdir = -1; drop += boss ? 0 : 10; }
    else if (fdir < 0 && minX < SIDE + 8) { fdir = 1; drop += boss ? 0 : 10; }
    // garde-fou : si la formation est sortie de la zone de jeu, elle y revient
    if (live.length && (maxX < SIDE || minX > W - SIDE)) fx *= .9;
    flipT += edt; if (flipT > Math.max(.14, .55 - (1 - ratio) * .4)) { flipT = 0; flip ^= 1; }

    for (const e of live) {
      const [tx, ty] = slotPos(e, t);
      if (e.state === 'enter') { e.delay -= edt; if (e.delay > 0) continue; e.state = 'return'; }
      if (e.state === 'return') {
        const q = Math.min(1, edt * 3.2); e.x += (tx - e.x) * q; e.y += (ty - e.y) * q;
        if (Math.abs(tx - e.x) + Math.abs(ty - e.y) < 3) e.state = 'form';
      } else if (e.state === 'form') { e.x = tx; e.y = ty; }
      else if (e.state === 'dive') {
        e.dt += edt;
        e.y += (190 + wave * 10) * EK * edt;
        e.x += (Math.sin(e.dt * 3.5) * 220 + (player.x - e.x - e.w / 2) * 1.1) * edt;
        if (!e.fired && e.dt > .55) { e.fired = true; const v = aimAt(e.x + e.w / 2, e.y + e.h, 260); fire(e.x + e.w / 2, e.y + e.h, v.vx, v.vy); }
        if (e.y > H + 30) { e.state = 'return'; e.y = -50; e.fired = false; }
      }
    }

    // plongeons : un ennemi quitte la formation et fonce vers le joueur
    diveT -= edt;
    if (diveT <= 0) {
      diveT = Math.max(1, 4.2 - wave * .3) * (.7 + Math.random() * .6);
      const ready = live.filter(e => e.state === 'form');
      const n = wave > 6 ? 2 : 1;
      for (let i = 0; i < n && ready.length; i++) {
        const e = ready.splice(Math.random() * ready.length | 0, 1)[0];
        e.state = 'dive'; e.dt = 0; tone(700, 300, .25, 'triangle', .02);
      }
    }

    // tirs de la formation
    fireT -= edt;
    if (fireT <= 0 && live.length) {
      fireT = Math.max(.28, 1.05 - wave * .08) * (.6 + Math.random() * .8) / EK;
      const shooters = live.filter(e => e.state === 'form');
      if (shooters.length) {
        const e = shooters[Math.random() * shooters.length | 0], x = e.x + e.w / 2, y = e.y + e.h;
        if (wave > 3 && Math.random() < .4) { const v = aimAt(x, y, 240); fire(x, y, v.vx, v.vy); } else fire(x, y, 0, 230 + wave * 12);
      }
    }

    // boss et mini-boss
    if (boss) {
      boss.t += edt; boss.flash = Math.max(0, boss.flash - dt);
      const ty = boss.kind === 'boss' ? 64 : 70;
      if (boss.enter) { boss.y += (ty - boss.y) * Math.min(1, edt * 1.5); if (Math.abs(ty - boss.y) < 2) boss.enter = false; }
      const angry = boss.hp < boss.max / 2;
      boss.x = W / 2 + Math.sin(boss.t * (angry ? .9 : .6)) * (W / 2 - SIDE - boss.w / 2 - 20);
      if (!boss.enter) {
        boss.fireT -= edt;
        const bx = boss.x, by = boss.y + boss.h;
        if (boss.kind === 'mini' && boss.fireT <= 0) {
          boss.fireT = angry ? .8 : 1.2;
          for (const sp of [-.25, 0, .25]) { const v = aimAt(bx, by, 250, sp); fire(bx, by, v.vx, v.vy, true); }
          tone(300, 150, .15, 'square', .025);
        }
        if (boss.kind === 'boss') {
          boss.patT -= edt;
          if (boss.patT <= 0) { boss.pat = (boss.pat + 1) % 3; boss.patT = 3.2; boss.fireT = 0; boss.sub = 0; }
          if (boss.fireT <= 0) {
            if (boss.pat === 0) { // éventail
              boss.fireT = angry ? .7 : 1;
              for (let i = -6; i <= 6; i++) { const a = Math.PI / 2 + i * .13; fire(bx, by, Math.cos(a) * 220, Math.sin(a) * 220, true); }
              tone(200, 100, .2, 'sawtooth', .03);
            } else if (boss.pat === 1) { // rafale visée
              boss.fireT = boss.sub++ % 6 === 5 ? .7 : .1;
              const v = aimAt(bx, by, 330); fire(bx, by, v.vx, v.vy);
              tone(500, 400, .05, 'square', .02);
            } else { // spirale
              boss.fireT = angry ? .06 : .09;
              const a = boss.t * 5;
              for (const o of [0, Math.PI]) fire(bx, boss.y + boss.h / 2, Math.cos(a + o) * 190, Math.abs(Math.sin(a + o)) * 190 + 40);
            }
          }
          // enragé : appelle des renforts qui plongent
          if (angry && Math.random() < edt * .35) {
            const e = spawnEnemy({ dx: 0, dy: 0, t: 2, ring: 2, a: Math.random() * 6.28, R: 120 }, 0, 1);
            e.x = bx - e.w / 2; e.y = boss.y + boss.h / 2; e.state = 'dive'; e.dt = 0; e.delay = 0; enemies.push(e);
          }
        }
      }
    }

    // soucoupe bonus
    saucerT -= dt;
    if (!saucer && saucerT <= 0 && !boss) {
      const dir = Math.random() < .5 ? 1 : -1, w = SPR.saucer[0].length * 5;
      saucer = { x: dir > 0 ? -w : W, y: 40, w, h: SPR.saucer.length * 5, v: dir * (160 + wave * 12), hp: 3, flash: 0 };
      SFX.saucer();
    }
    if (saucer) {
      saucer.x += saucer.v * edt; saucer.flash = Math.max(0, saucer.flash - dt);
      if (saucer.x > W + 20 || saucer.x + saucer.w < -20) { saucer = null; saucerT = 15 + Math.random() * 10; }
    }

    // projectiles
    for (const s of shots) {
      if (s.missile) {
        // missile à tête chercheuse : vise l'ennemi le plus proche
        let tgt = null, d = Infinity;
        for (const e of live) { if (!e.alive || e.state === 'enter') continue; const q = Math.hypot(e.x + e.w / 2 - s.x, e.y + e.h / 2 - s.y); if (q < d) { d = q; tgt = e; } }
        if (boss && !boss.enter) { const q = Math.hypot(boss.x - s.x, boss.y + boss.h / 2 - s.y); if (q < d) tgt = { x: boss.x - 1, y: boss.y, w: 2, h: boss.h }; }
        if (tgt) {
          const a = Math.atan2(tgt.y + tgt.h / 2 - s.y, tgt.x + tgt.w / 2 - s.x), sp = Math.min(560, Math.hypot(s.vx, s.vy) + 900 * dt);
          s.vx += (Math.cos(a) * sp - s.vx) * Math.min(1, dt * 6); s.vy += (Math.sin(a) * sp - s.vy) * Math.min(1, dt * 6);
        } else s.vy -= 600 * dt;
        if (Math.random() < .6) parts.push({ x: s.x, y: s.y + 6, vx: 0, vy: 30, t: 0, l: .3, c: VIOLET, s: 2 });
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
    }
    for (const s of eShots) { s.x += s.vx * edt; s.y += s.vy * edt; }
    for (const p of pickups) { p.t += dt; p.y += 95 * dt; p.x += Math.sin(p.t * 3) * 25 * dt; }

    for (const s of shots) {
      for (const e of live) {
        if (!e.alive || e.state === 'enter' || !hit(s, e) || s.hits?.includes(e)) continue;
        (s.hits ??= []).push(e);
        if (--e.hp > 0) { e.flash = .08; sparks(s.x, s.y, 5, INK, 140); SFX.ping(); } else kill(e, now);
        if (s.pierce-- <= 0) { s.dead = true; break; }
      }
      if (s.dead) continue;
      if (boss && !boss.enter && hit(s, { x: boss.x - boss.w / 2, y: boss.y, w: boss.w, h: boss.h })) { s.dead = true; damageBoss(s.missile ? 3 : s.laser ? 2 : 1, s.x, s.y, now); continue; }
      if (saucer && hit(s, saucer)) {
        s.dead = true; saucer.flash = .08;
        if (--saucer.hp <= 0) {
          const pts = (1 + Math.random() * 3 | 0) * 100 * (pw.x2 > 0 ? 2 : 1), bx = saucer.x + saucer.w / 2, by = saucer.y + saucer.h / 2;
          score += pts; sparks(bx, by, 40, CYAN, 340); cells(bx, by, 10, now); pop(bx, by + 30, `+${pts}`, CYAN, 26, 1.3);
          drop_(bx, by); shake = 16; freeze = .08; SFX.boom(); saucer = null; saucerT = 15 + Math.random() * 10;
        } else sparks(s.x, s.y, 6, VIOLET, 160);
      }
    }

    inv -= dt;
    const pBox = { x: player.x - player.w / 2 + 4, y: PY() + 4, w: player.w - 8, h: player.h - 4 };
    for (const p of pickups) if (!p.dead && hit(p, { x: pBox.x - 8, y: pBox.y - 8, w: pBox.w + 16, h: pBox.h + 16 })) collect(p);
    for (const s of eShots) if (!s.dead && hit(s, pBox)) { s.dead = true; hurt(now); if (state !== 'play') return; }
    for (const e of live) if (e.alive && e.state === 'dive' && hit(e, pBox)) { kill(e, now); hurt(now); if (state !== 'play') return; }
    if (!boss && maxY > PY() - 8) { sparks(player.x, PY(), 40, VIOLET, 320); cells(player.x, PY(), 9, now); shake = 22; lives = 0; SFX.hit(); gameOver(); return; }

    comboT -= dt; if (comboT <= 0) combo = 0;
    shots = shots.filter(s => !s.dead && s.y > -30 && s.y < H + 30 && s.x > -30 && s.x < W + 30);
    eShots = eShots.filter(s => !s.dead && s.y < H + 20 && s.y > -40 && s.x > -20 && s.x < W + 20);
    pickups = pickups.filter(p => !p.dead && p.y < H + 30);
    enemies = enemies.filter(e => e.alive);
    if (!enemies.some(e => e.alive) && !boss && !booms.length) {
      if (!hurtThisWave) { const b = 250 * wave * (pw.x2 > 0 ? 2 : 1); score += b; pop(W / 2, H * .38, `${TXT.perfect} +${b}`, CYAN, 26, 1.6); SFX.streak(); }
      wave++; newWave();
    }
  };

  /* ---------- dessin ---------- */
  const draw = (dt, now) => {
    if (pw.slow > 0) { cx.fillStyle = 'rgba(125, 139, 255, .05)'; cx.fillRect(0, 0, W, H); }
    for (const e of enemies) {
      if (!e.alive) continue;
      e.flash = Math.max(0, e.flash - dt);
      const g = flip ? e.m : e.g;
      blit(sprite(g, e.s, e.flash ? '#fff' : e.state === 'dive' ? PINK : 'grad'), e.x, e.y + (flip && e.t % 2 ? 2 : 0));
    }
    if (boss) {
      const g = flip ? MIRROR[boss.kind] : boss.g;
      blit(sprite(g, boss.s, boss.flash ? '#fff' : boss.hp < boss.max / 2 ? PINK : 'grad', 14), boss.x - boss.w / 2, boss.y);
      // barre de vie en pixels
      const bw = Math.min(420, W - SIDE * 2 - 40), segs = 30, sw = bw / segs, filled = Math.ceil(boss.hp / boss.max * segs);
      text(boss.kind === 'boss' ? 'BOSS' : TXT.mini.toUpperCase(), W / 2, 22, 12, PINK);
      for (let i = 0; i < segs; i++) { cx.fillStyle = i < filled ? (filled < segs * .3 ? PINK : CYAN) : (LIGHT ? 'rgba(58, 43, 41, .12)' : 'rgba(169, 164, 212, .15)'); cx.fillRect(W / 2 - bw / 2 + i * sw, 30, sw - 2, 8); }
    }
    if (saucer) blit(sprite(SPR.saucer, 5, saucer.flash ? '#fff' : CYAN, 10), saucer.x, saucer.y);

    // joueur, flamme du réacteur et bouclier
    if (state !== 'over' && (inv <= 0 || (now / 80 | 0) % 2)) {
      const px = player.x - player.w / 2, py = PY();
      blit(sprite(SPR.ship, 4, 'grad', 10), px, py);
      cx.fillStyle = Math.random() < .5 ? CYAN : VIOLET;
      for (const o of [-5, 2]) { const h = 4 + Math.random() * 8; cx.fillRect(player.x + o, py + player.h + 1, 3, h); }
      if (shield) {
        const cy = py + player.h / 2;
        for (const [x, y, a] of RING) {
          const k = (Math.sin(a * Math.PI / 180 * 3 - now / 120) + 1) / 2;
          cx.globalAlpha = .35 + k * .6; cx.fillStyle = k > .7 ? INK : shield > 1 ? VIOLET : CYAN;
          cx.fillRect(player.x + x * 4 - 2, cy + y * 4 - 2, 3, 3);
        }
        cx.globalAlpha = 1;
      }
    }

    // tirs
    for (const s of shots) {
      if (s.missile) { cx.fillStyle = VIOLET; cx.fillRect(s.x - 2, s.y - 4, 4, 8); cx.fillStyle = INK; cx.fillRect(s.x - 1, s.y - 4, 2, 3); continue; }
      cx.globalAlpha = .3; cx.fillStyle = s.laser ? PINK : CYAN; cx.fillRect(s.x - 2, s.y - 2, s.w + 4, s.h + 4);
      cx.globalAlpha = 1; cx.fillStyle = s.laser ? '#fff' : CYAN; cx.fillRect(s.x, s.y, s.w, s.h);
    }
    for (const s of eShots) {
      const c = s.x + s.w / 2, m = s.y + s.h / 2, r = s.w / 2;
      cx.globalAlpha = .3; cx.fillStyle = VIOLET; cx.fillRect(c - r - 2, m - r - 2, s.w + 4, s.h + 4); cx.globalAlpha = 1;
      cx.fillStyle = (now / 100 | 0) % 2 ? VIOLET : PINK;
      cx.fillRect(c - r, m - 2, s.w, 4); cx.fillRect(c - 2, m - r, 4, s.h);
    }
    // bonus : une capsule en pixels qui clignote doucement
    for (const p of pickups) {
      const col = PCOL[p.type], glow = .5 + .5 * Math.sin(p.t * 6);
      cx.globalAlpha = .15 + glow * .2; cx.fillStyle = col; cx.fillRect(p.x - 3, p.y - 3, p.w + 6, p.h + 6);
      cx.globalAlpha = 1; cx.fillStyle = col;
      cx.fillRect(p.x, p.y, p.w, 2); cx.fillRect(p.x, p.y + p.h - 2, p.w, 2); cx.fillRect(p.x, p.y, 2, p.h); cx.fillRect(p.x + p.w - 2, p.y, 2, p.h);
      const ic = ICON[p.type];
      blit(sprite(ic, 2, col, 0), p.x + (p.w - ic[0].length * 2) / 2, p.y + (p.h - ic.length * 2) / 2);
    }

    for (const p of parts) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy *= .96;
      const k = 1 - p.t / p.l;
      cx.globalAlpha = Math.max(0, k); cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.s, p.s);
    }
    cx.globalAlpha = 1;
    parts = parts.filter(p => p.t < p.l);
    for (const tx of texts) {
      tx.t += dt; const k = tx.t / tx.life;
      text(tx.str, tx.x, tx.y - k * 34, Math.round(tx.size * (1 + Math.max(0, .25 - tx.t) * 2)), tx.color, 'center', Math.max(0, Math.min(1, (1 - k) * 2)));
    }
    texts = texts.filter(tx => tx.t < tx.life);
    if (banner && state === 'play' && banner.t < 1.8) {
      banner.t += dt; const k = banner.t / 1.8;
      if (!banner.blink || (now / 150 | 0) % 2) text(banner.text.toUpperCase(), W / 2, H * .5, Math.round(44 + k * 10), banner.color === 'grad' ? CYAN : banner.color, 'center', Math.min(1, (1 - k) * 2.5));
    }

    // interface
    shown += (score - shown) * Math.min(1, dt * 10); if (Math.abs(score - shown) < 1) shown = score;
    text(`SCORE ${Math.round(shown)}`, SIDE + 6, 30, 16, INK, 'left');
    text(`${TXT.wave.toUpperCase()} ${wave}   ${TXT.best.toUpperCase()} ${Math.max(best, score)}`, SIDE + 6, 50, 11, SOFT, 'left');
    let y = 74;
    if (combo >= 5) {
      text(`${TXT.combo.toUpperCase()} x${mult()}`, SIDE + 6, y, 14, VIOLET, 'left');
      cx.fillStyle = VIOLET; cx.fillRect(SIDE + 6, y + 5, 90 * Math.max(0, comboT / 2), 3); y += 26;
    }
    for (const p in pw) {
      if (pw[p] <= 0) continue;
      const col = PCOL[p], max = p === 'slow' ? 6 : p === 'x2' ? 10 : 9;
      blit(sprite(ICON[p], 2, col, 0), SIDE + 6, y - 11);
      text(TXT[p].toUpperCase(), SIDE + 26, y, 10, col, 'left');
      cx.fillStyle = col; cx.fillRect(SIDE + 26, y + 4, 70 * pw[p] / max, 2);
      y += 22;
    }
    for (let i = 0; i < lives; i++) blit(sprite(SPR.ship, 3, 'grad', 0), W - SIDE - 34 - i * 32, 18);
    if (!touchOnly) text(muted ? `M · ${TXT.muted}` : `M · ${TXT.sound}`, W - SIDE - 6, H - 12, 10, muted ? (LIGHT ? '#b3a19c' : '#7d78a8') : SOFT, 'right');
    if (paused) {
      cx.fillStyle = `rgba(${SHADE}, .8)`; cx.fillRect(0, 0, W, H);
      text(TXT.pause.toUpperCase(), W / 2, H / 2 - 20, 40, CYAN);
      text(touchOnly ? TXT.resumeTouch : TXT.resume, W / 2, H / 2 + 22, 14, INK);
      if (!touchOnly) text(TXT.help, W / 2, H / 2 + 52, 11, SOFT);
    }
    if (state === 'play' && !paused && !touchOnly) text(TXT.hint, SIDE + 6, H - 12, 10, SOFT, 'left');
    if (flash > 0) { cx.fillStyle = `rgba(236, 233, 255, ${Math.min(.5, flash)})`; cx.fillRect(0, 0, W, H); }
  };

  let run = true, last = performance.now(), clock = 0;
  const frame = now => {
    if (!run) return;
    const real = Math.min(.05, (now - last) / 1000); last = now;
    let dt = paused ? 0 : real;
    if (freeze > 0) { freeze -= real; dt = 0; } // court arrêt sur image à l'impact
    stateT += dt; clock += dt; flash = Math.max(0, flash - dt * 2.5);

    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    shake = Math.max(0, shake - 40 * dt);
    if (shake) cx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);

    starDraw(dt);
    if (!paused && now - lifeT > 90) { lifeT = now; lifeStep(now); }
    lifeDraw(now);
    filDraw(dt);

    for (const b of booms) {
      b.t += dt;
      if (b.t >= 0 && !b.done) { b.done = true; sparks(b.x, b.y, 26, [CYAN, VIOLET, PINK, INK][Math.random() * 4 | 0], 360); cells(b.x, b.y, 8, now); noise(.25, .07); shake = Math.min(26, shake + 6); }
    }
    booms = booms.filter(b => !b.done);

    if (state === 'intro') {
      if (stateT > 4.5) { state = 'play'; stateT = 0; ui.hidden = true; pop(W / 2, H * .62, TXT.go.toUpperCase(), CYAN, 40, 1); SFX.wave(); }
      else if (stateT > 3.2) { ui.hidden = true; text(TXT.ready.toUpperCase(), W / 2, H * .5, 40, VIOLET, 'center', (now / 200 | 0) % 2 ? 1 : .4); }
    }
    if (state === 'play' && dt) update(dt, now, clock);
    draw(dt, now);
    requestAnimationFrame(frame);
  };
  reset();
  requestAnimationFrame(t => { last = t; box.classList.add('on'); frame(t); });

  function close() {
    run = false;
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('resize', resize); removeEventListener('blur', onBlur);
    document.body.classList.remove('locked');
    box.classList.remove('on'); setTimeout(() => box.remove(), 400);
    ac?.close();
    back?.focus?.();
    onClose();
  }
};
