// Mini-jeu caché, lancé par le code Konami : un jeu de tir où les ennemis sont des motifs du jeu de la vie.
// Abattus, ils éclatent en étincelles et en cellules qui vivent quelques secondes ; des filaments filent sur les côtés.
window.jeuKonami = (FR, onClose) => {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const TXT = FR
    ? { title: 'Code secret trouvé', help: '← → ou Q D pour bouger · Espace pour tirer · M pour le son · Échap pour quitter', touch: 'Glisse le doigt pour bouger, le tir est automatique', over: 'Partie terminée', again: 'Entrée ou clic pour rejouer · Échap pour quitter', wave: 'Vague', best: 'Record', record: 'Nouveau record !', close: 'Fermer le jeu', triple: 'Tir triple !', rapid: 'Tir rapide !', shield: 'Bouclier !', combo: 'Combo', muted: 'M · son coupé' }
    : { title: 'Secret code found', help: '← → or A D to move · Space to shoot · M for sound · Esc to quit', touch: 'Drag to move, shooting is automatic', over: 'Game over', again: 'Enter or click to play again · Esc to quit', wave: 'Wave', best: 'Best', record: 'New record!', close: 'Close the game', triple: 'Triple shot!', rapid: 'Rapid fire!', shield: 'Shield!', combo: 'Combo', muted: 'M · muted' };
  const touchOnly = !matchMedia('(hover: hover)').matches;
  const FONT = 'Archivo, "Segoe UI", sans-serif';
  const CYAN = '#5ee7ff', VIOLET = '#b06cff', INDIGO = '#6d5bff', INK = '#ece9ff';

  const box = document.createElement('div');
  box.className = 'egg'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', TXT.title);
  box.innerHTML = '<canvas aria-hidden="true"></canvas><div class="egg-ui"><strong></strong><span class="mono"></span></div>'
    + `<button type="button" class="icon-btn egg-x" aria-label="${TXT.close}"><span class="ms" aria-hidden="true">close</span></button>`;
  document.body.append(box);
  document.body.classList.add('locked');
  const back = document.activeElement;
  const cv = box.querySelector('canvas'), cx = cv.getContext('2d');
  const ui = box.querySelector('.egg-ui'), uiTitle = ui.querySelector('strong'), uiText = ui.querySelector('span');
  const btnX = box.querySelector('.egg-x');
  btnX.focus();

  /* --- sons synthétisés (aucun fichier), coupés avec M --- */
  let ac = null, muted = localStorage.getItem('jeuKonami.muted') === '1';
  const audio = () => (ac ??= new (window.AudioContext || window.webkitAudioContext)());
  const tone = (f0, f1, dur, type = 'square', vol = .035) => {
    if (muted) return;
    const a = audio(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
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
  const SFX = {
    shoot: () => tone(1200, 500, .07, 'square', .02),
    ping: () => tone(900, 700, .04, 'square', .02),
    kill: c => { noise(.18, .05); tone(420 + c * 60, 90, .2, 'triangle', .05); },
    hit: () => { noise(.35, .09); tone(160, 40, .4, 'sawtooth', .05); },
    block: () => tone(600, 200, .2, 'triangle', .05),
    power: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, f * 1.01, .1, 'square', .03), i * 60)),
    wave: () => [392, 523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, f, .12, 'triangle', .05), i * 90)),
    boss: () => tone(220, 880, .5, 'sawtooth', .025),
  };

  let W, H, SIDE, grad, cols, rows, life, born, stars;
  const C = 6, LIFE_MS = 3200;
  const resize = () => {
    W = innerWidth; H = innerHeight; SIDE = Math.max(36, W * .1);
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    grad = cx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, INDIGO); grad.addColorStop(.55, VIOLET); grad.addColorStop(1, CYAN);
    cols = Math.ceil(W / C); rows = Math.ceil(H / C);
    life = new Uint8Array(cols * rows); born = new Float64Array(cols * rows);
    stars = Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() }));
  };
  resize();

  /* --- cellules du jeu de la vie : chaque cellule hérite de la date de l'explosion, et meurt passé LIFE_MS --- */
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
    cx.fillStyle = grad;
    for (let k = 0; k < life.length; k++) {
      if (!life[k]) continue;
      cx.globalAlpha = .3 * (1 - (now - born[k]) / LIFE_MS);
      cx.fillRect((k % cols) * C, (k / cols | 0) * C, C - 1, C - 1);
    }
    cx.globalAlpha = 1;
  };

  /* --- décor : étoiles qui défilent, filaments verticaux sur les bords --- */
  const starDraw = dt => {
    for (const s of stars) {
      s.y += (12 + s.z * 50) * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; }
      cx.globalAlpha = .15 + s.z * .45; cx.fillStyle = s.z > .8 ? CYAN : INK;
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
      g.addColorStop(0, 'rgba(94, 231, 255, 0)'); g.addColorStop(1, `rgba(${f.side ? '94, 231, 255' : '176, 108, 255'}, ${f.a})`);
      cx.strokeStyle = g; cx.beginPath(); cx.moveTo(x, tail); cx.lineTo(x, f.y); cx.stroke();
      cx.fillStyle = `rgba(255, 255, 255, ${f.a})`; cx.fillRect(x - 1, f.y - 1, 2, 2);
    }
  };

  /* --- sprites en pixels --- */
  const grid = rs => rs.map(r => [...r].map(c => c === '#' ? 1 : 0));
  const SHAPES = [
    grid(['.#####.', '##.#.##', '#######', '.#...#.', '#.....#']),
    grid(['.###.', '#.#.#', '#####', '.#.#.']),
    grid(['.#.', '..#', '###']),
    grid(['###', '#.#', '###']),
  ];
  const SHIP = grid(['....#....', '...###...', '...###...', '.#######.', '#########', '##.#.#.##']);
  const BOSS = grid(['...#####...', '.#########.', '##.##.##.##', '###########', '.#.#...#.#.']);
  const P = 6, SP = 4;
  const drawGrid = (g, x, y, s, mirror) => {
    for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) {
      if (g[j][mirror ? g[j].length - 1 - i : i]) cx.fillRect(x + i * s, y + j * s, s - 1, s - 1);
    }
  };

  /* --- état de la partie --- */
  const ECOLS = 9, EROWS = 4, GAPX = 62, GAPY = 48;
  let best = +localStorage.getItem('jeuKonami.best') || 0;
  let enemies, fx, fdir, drop, eShots, shots, parts, texts, pickups, boss, bossT;
  let player, lives, score, wave, state, stateT, flip, flipT, fireT, inv, shake, freeze, combo, comboT, power, powerT, shield, banner;
  const newWave = () => {
    enemies = [];
    for (let r = 0; r < EROWS; r++) for (let c = 0; c < ECOLS; c++) {
      const s = SHAPES[r];
      enemies.push({ r, c, s, w: s[0].length * P, h: s.length * P, alive: true, hp: r === 0 ? 2 : 1, flash: 0 });
    }
    fx = 0; fdir = 1; drop = 0; eShots = []; shots = [];
    banner = { text: `${TXT.wave} ${wave}`, t: 0 };
    if (wave > 1) SFX.wave();
  };
  const reset = () => {
    player = { x: W / 2, w: SHIP[0].length * SP, h: SHIP.length * SP };
    lives = 3; score = 0; wave = 1; inv = 0; flip = 0; flipT = 0; fireT = 1.2; shake = 0; freeze = 0;
    combo = 0; comboT = 0; power = null; powerT = 0; shield = false; parts = []; texts = []; pickups = []; boss = null; bossT = 14;
    newWave(); state = 'intro'; stateT = 0;
    uiTitle.textContent = TXT.title; uiText.textContent = touchOnly ? TXT.touch : TXT.help; ui.hidden = false;
  };

  const sparks = (x, y, n, color, speed = 260) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (.3 + Math.random() * .7);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: .35 + Math.random() * .45, c: color, s: Math.random() < .3 ? 3 : 2 });
    }
  };
  const popText = (x, y, text, color = INK, size = 16) => texts.push({ x, y, text, color, size, t: 0 });

  const keys = new Set();
  let touchX = null, cool = 0;
  const onKey = e => {
    if (e.key === 'Escape') { close(); return; }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    const k = e.key.toLowerCase();
    if (e.type === 'keydown') {
      if (k === 'm' && !e.repeat) { muted = !muted; localStorage.setItem('jeuKonami.muted', muted ? '1' : '0'); }
      keys.add(k);
      if (state === 'over' && e.key === 'Enter' && stateT > .6) reset();
    } else keys.delete(k);
  };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  cv.addEventListener('pointerdown', e => {
    if (state === 'over') { if (stateT > .6) reset(); return; }
    touchX = e.clientX; cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => { if (touchX !== null) touchX = e.clientX; });
  cv.addEventListener('pointerup', () => { touchX = null; });
  btnX.addEventListener('click', () => close());
  addEventListener('resize', resize);

  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const PY = () => H - 70;

  const kill = (e, now) => {
    combo++; comboT = 1.6;
    const mult = 1 + Math.floor(combo / 4), pts = (EROWS - e.r) * 10 * mult;
    score += pts;
    const mx = e.x + e.w / 2, my = e.y + e.h / 2;
    sparks(mx, my, 14 + e.r * 2, [CYAN, VIOLET, INK][Math.random() * 3 | 0]);
    cells(mx, my, 6, now);
    popText(mx, my, `+${pts}`, mult > 1 ? CYAN : INK, 14 + mult * 2);
    if (combo % 4 === 0) popText(W / 2, H * .42, `${TXT.combo} x${mult}`, VIOLET, 30);
    shake = Math.min(14, shake + 3); freeze = .03;
    SFX.kill(Math.min(combo, 10));
    if (Math.random() < .1) {
      const type = ['triple', 'rapid', 'shield'][Math.random() * 3 | 0];
      pickups.push({ x: mx - 9, y: my, w: 18, h: 18, type });
    }
  };
  const gameOver = () => {
    state = 'over'; stateT = 0;
    const rec = score > best;
    if (rec) { best = score; localStorage.setItem('jeuKonami.best', best); }
    uiTitle.textContent = `${TXT.over} · ${score}`;
    uiText.textContent = (rec ? TXT.record : `${TXT.best} ${best}`) + ' · ' + TXT.again;
    ui.hidden = false;
  };

  const update = (dt, now) => {
    const alive = enemies.filter(e => e.alive);
    const left = keys.has('arrowleft') || keys.has('q') || keys.has('a'), right = keys.has('arrowright') || keys.has('d');
    if (touchX !== null) player.x += Math.max(-1, Math.min(1, (touchX - player.x) / 30)) * 460 * dt;
    else player.x += ((right ? 1 : 0) - (left ? 1 : 0)) * 460 * dt;
    player.x = Math.max(SIDE + player.w / 2, Math.min(W - SIDE - player.w / 2, player.x));
    cool -= dt;
    powerT -= dt; if (powerT <= 0) power = null;
    if ((keys.has(' ') || keys.has('arrowup') || touchX !== null) && cool <= 0) {
      cool = power === 'rapid' ? .11 : .28;
      const y = PY() - 10, x = player.x - 1.5;
      shots.push({ x, y, w: 3, h: 14, vx: 0 });
      if (power === 'triple') shots.push({ x, y, w: 3, h: 14, vx: -160 }, { x, y, w: 3, h: 14, vx: 160 });
      SFX.shoot();
    }

    // formation : avance de côté, descend au bord, accélère quand il reste peu d'ennemis
    const ratio = alive.length / enemies.length;
    fx += fdir * (34 + wave * 9) * (1 + (1 - ratio) * 3) * dt;
    let minX = Infinity, maxX = -Infinity, maxY = 0;
    for (const e of alive) { minX = Math.min(minX, e.x); maxX = Math.max(maxX, e.x + e.w); maxY = Math.max(maxY, e.y + e.h); }
    if ((fdir > 0 && maxX > W - SIDE - 8) || (fdir < 0 && minX < SIDE + 8)) { fdir *= -1; drop += 16; }
    flipT += dt; if (flipT > Math.max(.12, .6 - (1 - ratio) * .45)) { flipT = 0; flip ^= 1; }

    // tirs ennemis : le plus bas d'une colonne au hasard
    fireT -= dt;
    if (fireT <= 0 && alive.length) {
      fireT = Math.max(.3, 1.1 - wave * .12) * (.6 + Math.random() * .8);
      const c = alive[Math.random() * alive.length | 0].c;
      const low = alive.filter(e => e.c === c).sort((a, b) => b.y - a.y)[0];
      eShots.push({ x: low.x + low.w / 2 - 3, y: low.y + low.h, w: 6, h: 6 });
    }

    // vaisseau mystère qui traverse le haut de l'écran
    bossT -= dt;
    if (!boss && bossT <= 0) {
      const dir = Math.random() < .5 ? 1 : -1, w = BOSS[0].length * 5;
      boss = { x: dir > 0 ? -w : W, y: 46, w, h: BOSS.length * 5, v: dir * (150 + wave * 15), hp: 3, flash: 0 };
      SFX.boss();
    }
    if (boss) {
      boss.x += boss.v * dt;
      if (boss.x > W + 20 || boss.x + boss.w < -20) { boss = null; bossT = 16 + Math.random() * 10; }
    }

    for (const s of shots) { s.y -= 680 * dt; s.x += s.vx * dt; }
    for (const s of eShots) s.y += (230 + wave * 20) * dt;
    for (const p of pickups) p.y += 120 * dt;

    for (const s of shots) {
      for (const e of alive) {
        if (!e.alive || !hit(s, e)) continue;
        s.dead = true;
        if (--e.hp > 0) { e.flash = .1; sparks(s.x, s.y, 5, INK, 140); SFX.ping(); }
        else { e.alive = false; kill(e, now); }
        break;
      }
      if (!s.dead && boss && hit(s, boss)) {
        s.dead = true; boss.flash = .1;
        if (--boss.hp > 0) { sparks(s.x, s.y, 6, VIOLET, 160); continue; }
        const pts = (1 + Math.random() * 3 | 0) * 100, bx = boss.x + boss.w / 2, by = boss.y + boss.h / 2;
        score += pts; sparks(bx, by, 40, CYAN, 340); cells(bx, by, 10, now);
        popText(bx, by + 30, `+${pts}`, CYAN, 26);
        shake = 16; freeze = .08; noise(.5, .08); SFX.power();
        boss = null; bossT = 16 + Math.random() * 10;
      }
    }

    inv -= dt;
    const pBox = { x: player.x - player.w / 2, y: PY(), w: player.w, h: player.h };
    for (const p of pickups) {
      if (p.dead || !hit(p, pBox)) continue;
      p.dead = true; SFX.power(); sparks(p.x + 9, p.y + 9, 16, CYAN, 200);
      if (p.type === 'shield') shield = true; else { power = p.type; powerT = 8; }
      popText(player.x, PY() - 24, TXT[p.type], CYAN, 20);
    }
    for (const s of eShots) {
      if (s.dead || inv > 0 || !hit(s, pBox)) continue;
      s.dead = true;
      if (shield) { shield = false; inv = .6; sparks(player.x, PY() + 10, 20, CYAN, 220); SFX.block(); continue; }
      lives--; inv = 1.6; combo = 0; power = null;
      sparks(player.x, PY() + 10, 30, VIOLET, 320); cells(player.x, PY() + 10, 7, now);
      shake = 20; freeze = .12; SFX.hit();
      if (!lives) { gameOver(); return; }
    }
    if (maxY > PY() - 6) { sparks(player.x, PY(), 40, VIOLET, 320); cells(player.x, PY(), 9, now); shake = 22; lives = 0; SFX.hit(); gameOver(); return; }
    comboT -= dt; if (comboT <= 0) combo = 0;
    shots = shots.filter(s => !s.dead && s.y > -20 && s.x > 0 && s.x < W);
    eShots = eShots.filter(s => !s.dead && s.y < H + 20);
    pickups = pickups.filter(p => !p.dead && p.y < H + 20);
    if (!enemies.some(e => e.alive)) { wave++; newWave(); }
  };

  const draw = (dt, now) => {
    cx.shadowColor = VIOLET; cx.shadowBlur = 10;
    for (const e of enemies) {
      if (!e.alive || e.x === undefined) continue;
      e.flash = Math.max(0, e.flash - dt);
      cx.fillStyle = e.flash ? '#fff' : grad;
      drawGrid(e.s, e.x, e.y + (flip && e.r % 2 ? 2 : 0), P, flip);
    }
    if (boss) {
      boss.flash = Math.max(0, boss.flash - dt);
      cx.shadowColor = CYAN; cx.fillStyle = boss.flash ? '#fff' : CYAN;
      drawGrid(BOSS, boss.x, boss.y, 5, false);
    }
    if (state !== 'over' && (inv <= 0 || (now / 80 | 0) % 2)) {
      const px = player.x - player.w / 2, py = PY();
      cx.shadowColor = CYAN; cx.fillStyle = grad; drawGrid(SHIP, px, py, SP, false);
      // flamme du réacteur
      cx.shadowBlur = 0; cx.fillStyle = Math.random() < .5 ? CYAN : VIOLET;
      cx.fillRect(player.x - 5, py + player.h + 1, 3, 3 + Math.random() * 7);
      cx.fillRect(player.x + 2, py + player.h + 1, 3, 3 + Math.random() * 7);
      if (shield) {
        cx.strokeStyle = `rgba(94, 231, 255, ${.5 + .3 * Math.sin(now / 120)})`; cx.lineWidth = 2;
        cx.beginPath(); cx.arc(player.x, py + player.h / 2, player.w * .75, 0, Math.PI * 2); cx.stroke();
      }
    }
    cx.shadowBlur = 12;
    cx.shadowColor = CYAN; cx.fillStyle = CYAN;
    for (const s of shots) cx.fillRect(s.x, s.y, s.w, s.h);
    cx.shadowColor = VIOLET; cx.fillStyle = VIOLET;
    for (const s of eShots) { cx.save(); cx.translate(s.x + 3, s.y + 3); cx.rotate(Math.PI / 4 + now / 150); cx.fillRect(-3, -3, 6, 6); cx.restore(); }
    cx.font = `700 12px ${FONT}`; cx.textAlign = 'center';
    for (const p of pickups) {
      cx.shadowColor = CYAN; cx.shadowBlur = 12; cx.strokeStyle = CYAN; cx.lineWidth = 2; cx.strokeRect(p.x, p.y, p.w, p.h);
      cx.shadowBlur = 0; cx.fillStyle = INK;
      cx.fillText(p.type === 'triple' ? '3' : p.type === 'rapid' ? '»' : '◆', p.x + 9, p.y + 13);
    }
    cx.shadowBlur = 0;

    for (const p of parts) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy *= .96;
      cx.globalAlpha = Math.max(0, 1 - p.t / p.l); cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.s, p.s);
    }
    parts = parts.filter(p => p.t < p.l);
    for (const t of texts) {
      t.t += dt; const k = t.t / .9;
      cx.globalAlpha = Math.max(0, 1 - k); cx.fillStyle = t.color;
      cx.font = `900 ${t.size * (1 + Math.max(0, .3 - t.t) * 1.5)}px ${FONT}`;
      cx.fillText(t.text, t.x, t.y - k * 30);
    }
    texts = texts.filter(t => t.t < .9);
    if (state === 'play' && banner.t < 1.4) {
      banner.t += dt; const k = banner.t / 1.4;
      cx.globalAlpha = Math.min(1, (1 - k) * 2); cx.fillStyle = grad;
      cx.font = `900 ${56 + k * 20}px ${FONT}`; cx.fillText(banner.text.toUpperCase(), W / 2, H * .5);
    }
    cx.globalAlpha = 1;

    // interface
    cx.font = `600 13px ${FONT}`; cx.textAlign = 'left'; cx.fillStyle = '#a9a4d4';
    cx.fillText(`SCORE ${score}   ${TXT.wave.toUpperCase()} ${wave}   ${TXT.best.toUpperCase()} ${Math.max(best, score)}`, SIDE + 6, 30);
    let y = 50;
    if (combo >= 4) { cx.fillStyle = VIOLET; cx.fillText(`${TXT.combo.toUpperCase()} x${1 + Math.floor(combo / 4)}`, SIDE + 6, y); y += 20; }
    if (power) { cx.fillStyle = CYAN; cx.fillText(`${TXT[power].replace(/ ?!$/, '').toUpperCase()} ${Math.ceil(powerT)} s`, SIDE + 6, y); }
    cx.fillStyle = grad; for (let i = 0; i < lives; i++) drawGrid(SHIP, W - SIDE - 44 - i * 42, 20, 4, false);
    if (!touchOnly) { cx.fillStyle = muted ? '#7d78a8' : '#a9a4d4'; cx.textAlign = 'right'; cx.fillText(muted ? TXT.muted : 'M · ♪', W - SIDE - 6, H - 16); }
  };

  let run = true, last = performance.now();
  const frame = now => {
    if (!run) return;
    let dt = Math.min(.05, (now - last) / 1000); last = now;
    if (freeze > 0) { freeze -= dt; dt = 0; } // court arrêt sur image à l'impact
    stateT += dt;

    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    shake = Math.max(0, shake - 40 * dt);
    if (shake) cx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);

    starDraw(dt);
    if (now - lifeT > 90) { lifeT = now; lifeStep(now); }
    lifeDraw(now);
    filDraw(dt);

    if (state === 'intro' && stateT > 1.8) { state = 'play'; ui.hidden = true; }
    const x0 = (W - (ECOLS - 1) * GAPX) / 2, y0 = 90 + Math.min(wave - 1, 4) * 14;
    for (const e of enemies) if (e.alive) { e.x = x0 + e.c * GAPX + fx - e.w / 2; e.y = y0 + e.r * GAPY + drop; }
    if (state === 'play' && dt) update(dt, now);
    draw(dt, now);
    requestAnimationFrame(frame);
  };
  reset();
  requestAnimationFrame(t => { last = t; box.classList.add('on'); frame(t); });

  function close() {
    run = false;
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('resize', resize);
    document.body.classList.remove('locked');
    box.classList.remove('on'); setTimeout(() => box.remove(), 400);
    ac?.close();
    back?.focus?.();
    onClose();
  }
};
