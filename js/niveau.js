/* Puzzle de level design : un petit bonhomme avance tout seul, on pose un nombre limité de blocs pour l'amener
   au drapeau. Vue de côté, 3 niveaux. Chargé à la demande (console "niveau", icône de la case Game & level design,
   page 404) ; tourne aussi sans site.js (la 404 n'a que fx.js). */
(() => {
  // . vide   # sol   ^ pics   S départ   F drapeau   (16 colonnes x 9 lignes)
  const LEVELS = [
    { max: 2, map: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '.S............F.',
      '#######..#######',
      '#######..#######'] },
    { max: 2, map: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '........#.......',
      '.S......#.....F.',
      '###########.####',
      '###########^####'] },
    { max: 4, map: [
      '................',
      '................',
      '................',
      '.F..............',
      '###.............',
      '................',
      '......S.........',
      '##########^^^^^^',
      '################'] },
  ];
  const COLS = 16, ROWS = 9, TICK = .2;

  window.niveau = (FR, onWin) => {
    if (document.querySelector('.lvl')) return;
    const T = FR
      ? { names: ['Le trou', 'Le mur', 'Le détour'], tips: ['Il avance tout seul. Pose des blocs pour qu\'il arrive au drapeau.', 'Il grimpe une marche d\'un bloc, pas deux.', 'Attention aux pics. Il fait demi-tour contre un mur.'], blocks: 'Blocs', play: 'Lancer', stop: 'Stop', reset: 'Recommencer', clear: 'Retirer les blocs', close: 'Fermer', level: 'Niveau', dead: ['Aïe.', 'Raté !', 'Presque.', 'Ouille.'], stuck: 'Il tourne en rond…', win: 'Niveau réussi !', next: 'Niveau suivant', done: 'Tu es level designer !', doneSub: 'Les 3 niveaux sont bouclés.', again: 'Rejouer', keys: 'Clic : poser / retirer un bloc · Espace : lancer · R : recommencer' }
      : { names: ['The gap', 'The wall', 'The detour'], tips: ['He walks on his own. Place blocks to get him to the flag.', 'He can climb a one-block step, not two.', 'Mind the spikes. He turns around at walls.'], blocks: 'Blocks', play: 'Play', stop: 'Stop', reset: 'Restart', clear: 'Remove blocks', close: 'Close', level: 'Level', dead: ['Ouch.', 'Missed!', 'Almost.', 'Oof.'], stuck: 'He’s going in circles…', win: 'Level complete!', next: 'Next level', done: 'You’re a level designer!', doneSub: 'All 3 levels cleared.', again: 'Play again', keys: 'Click: place / remove a block · Space: play · R: restart' };
    const LIGHT = document.documentElement.dataset.theme === 'light';
    const C = LIGHT
      ? { bg: '#fbf3f1', grid: 'rgba(217,106,151,.10)', ground: '#f6e3e6', edge: '#d96a97', top: '#ec7fa6', block: '#b06cff', spike: '#e0607a', flag: '#d96a97', hero: '#6d5bff', ink: '#3a2b29' }
      : { bg: '#07061a', grid: 'rgba(139,108,255,.08)', ground: '#141039', edge: '#6d5bff', top: '#8b6cff', block: '#5ee7ff', spike: '#ff80d6', flag: '#ff80d6', hero: '#5ee7ff', ink: '#ece9ff' };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const box = document.createElement('div');
    box.className = 'egg lvl'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Level design');
    box.innerHTML = `<canvas aria-hidden="true"></canvas>
      <div class="lvl-top"><b class="lvl-name"></b><span class="lvl-tip"></span></div>
      <div class="lvl-bar">
        <span class="lvl-count"></span>
        <button type="button" class="lvl-play"></button>
        <button type="button" class="lvl-reset">${T.reset}</button>
        <button type="button" class="lvl-clear">${T.clear}</button>
      </div>
      <p class="lvl-keys">${T.keys}</p>
      <div class="lvl-msg" hidden><strong></strong><span></span><button type="button"></button></div>
      <button type="button" class="lvl-x" aria-label="${T.close}">✕</button>`;
    document.body.append(box); document.body.classList.add('locked', 'gaming'); window.gaming = true;
    requestAnimationFrame(() => box.classList.add('on'));
    const q = s => box.querySelector(s), cv = q('canvas'), cx = cv.getContext('2d');
    const back = document.activeElement;
    q('.lvl-play').focus();

    // ---------- son ----------
    let ac;
    const beep = (f, d = .08, type = 'square', v = .04, to) => { try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02);
    } catch {} };

    // ---------- état ----------
    let L = 0, grid, start, flag, placed, hero, mode, acc, ticks, fx = [], msgT = 0, msg = '', hover = null, pop = new Map();
    const at = (x, y) => (x < 0 || x >= COLS || y < 0 || y >= ROWS) ? '.' : grid[y][x];
    const solid = (x, y) => '#B^'.includes(at(x, y));
    const load = n => {
      L = n; grid = LEVELS[n].map.map(r => [...r]); placed = 0;
      grid.forEach((r, y) => r.forEach((c, x) => { if (c === 'S') { start = [x, y]; r[x] = '.'; } if (c === 'F') { flag = [x, y]; r[x] = '.'; } }));
      q('.lvl-name').textContent = `${T.level} ${n + 1} · ${T.names[n]}`; q('.lvl-tip').textContent = T.tips[n];
      q('.lvl-msg').hidden = true; reset();
    };
    const reset = () => { hero = { x: start[0], y: start[1], px: start[0], py: start[1], dir: 1, fall: 0 }; mode = 'edit'; acc = 0; ticks = 0; ui(); };
    const ui = () => {
      q('.lvl-count').textContent = `${T.blocks} ${LEVELS[L].max - placed}/${LEVELS[L].max}`;
      q('.lvl-play').textContent = mode === 'run' ? T.stop : T.play;
    };
    const burst = (x, y, c, n = 18) => { if (reduced) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 4; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, l: 1, c }); } };
    const say = s => { msg = s; msgT = 1.4; };
    const die = () => { mode = 'dead'; beep(220, .35, 'sawtooth', .05, 60); burst(hero.x + .5, hero.y + .5, C.spike, 26); say(T.dead[Math.random() * T.dead.length | 0]); setTimeout(() => mode === 'dead' && reset(), 1100); };
    // ---------- règles du marcheur : une case par tic ----------
    const step = () => {
      const h = hero; h.px = h.x; h.py = h.y; ticks++;
      if (at(h.x, h.y + 1) === '^') return die();
      if (!solid(h.x, h.y + 1)) { // il tombe
        h.y++; h.fall++;
        if (h.y >= ROWS) return die();
        if (at(h.x, h.y + 1) === '^') return; // on le laisse atterrir avant de mourir
        beep(300 - h.fall * 30, .05, 'square', .02);
      } else {
        if (h.fall) beep(110, .08, 'triangle', .05);
        h.fall = 0;
        const nx = h.x + h.dir;
        if (nx < 0 || nx >= COLS) { h.dir *= -1; beep(500, .04, 'square', .02); }
        else if (!solid(nx, h.y)) h.x = nx;
        else if (!solid(nx, h.y - 1) && !solid(h.x, h.y - 1) && h.y > 0) { h.x = nx; h.y--; beep(620, .05, 'square', .025); } // une marche
        else { h.dir *= -1; beep(500, .04, 'square', .02); } // un mur : demi-tour
      }
      if (h.x === flag[0] && h.y === flag[1]) win();
      else if (ticks > 260) { say(T.stuck); setTimeout(() => mode === 'run' && reset(), 900); mode = 'stuck'; }
    };
    const win = () => {
      mode = 'win'; burst(flag[0] + .5, flag[1], C.flag, 40); burst(flag[0] + .5, flag[1], C.block, 30);
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .14, 'square', .05), i * 90));
      const last = L === LEVELS.length - 1, m = q('.lvl-msg');
      m.querySelector('strong').textContent = last ? T.done : T.win;
      m.querySelector('span').textContent = last ? T.doneSub : `${T.level} ${L + 2} · ${T.names[L + 1]}`;
      const b = m.querySelector('button'); b.textContent = last ? T.again : T.next;
      b.onclick = () => load(last ? 0 : L + 1);
      setTimeout(() => { m.hidden = false; b.focus(); }, 500);
      if (last) onWin?.();
    };
    const play = () => { if (mode === 'run') return reset(); if (mode !== 'edit') return; mode = 'run'; acc = 0; ui(); beep(440, .08, 'square', .04, 880); };

    // ---------- dessin ----------
    let W, H, S, ox, oy;
    const fit = () => {
      const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      S = Math.floor(Math.min((W - 24) / COLS, (H - 190) / ROWS)); ox = Math.round((W - S * COLS) / 2); oy = Math.round((H - S * ROWS) / 2 + 10);
    };
    fit(); addEventListener('resize', fit);
    const tile = (x, y, kind, k = 1) => {
      const X = ox + x * S, Y = oy + y * S;
      if (kind === '^') {
        cx.fillStyle = C.spike; cx.shadowColor = C.spike; cx.shadowBlur = 8;
        for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(X + i * S / 3, Y + S); cx.lineTo(X + (i + .5) * S / 3, Y + S * .45); cx.lineTo(X + (i + 1) * S / 3, Y + S); cx.fill(); }
        cx.shadowBlur = 0; return;
      }
      const m = S * (1 - k) / 2, s = S * k;
      if (kind === '#') {
        cx.fillStyle = C.ground; cx.fillRect(X, Y, S, S);
        cx.strokeStyle = C.edge; cx.lineWidth = 1; cx.globalAlpha = .5; cx.strokeRect(X + .5, Y + .5, S - 1, S - 1); cx.globalAlpha = 1;
        if (!solid(x, y - 1)) { cx.fillStyle = C.top; cx.shadowColor = C.top; cx.shadowBlur = 8; cx.fillRect(X, Y, S, 3); cx.shadowBlur = 0; }
      } else { // bloc posé
        cx.fillStyle = C.block + '26'; cx.fillRect(X + m, Y + m, s, s);
        cx.strokeStyle = C.block; cx.lineWidth = 2; cx.shadowColor = C.block; cx.shadowBlur = 10; cx.strokeRect(X + m + 1, Y + m + 1, s - 2, s - 2); cx.shadowBlur = 0;
        cx.globalAlpha = .5; cx.beginPath(); cx.moveTo(X + m + 4, Y + m + 4); cx.lineTo(X + m + s - 4, Y + m + s - 4); cx.moveTo(X + m + s - 4, Y + m + 4); cx.lineTo(X + m + 4, Y + m + s - 4); cx.stroke(); cx.globalAlpha = 1;
      }
    };
    let last = performance.now(), alive = true;
    const frame = now => {
      if (!alive) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (mode === 'run') { acc += dt; while (acc >= TICK && mode === 'run') { acc -= TICK; step(); } }
      cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
      // la grille de l'éditeur
      cx.strokeStyle = C.grid; cx.lineWidth = 1; cx.beginPath();
      for (let x = 0; x <= COLS; x++) { cx.moveTo(ox + x * S + .5, oy); cx.lineTo(ox + x * S + .5, oy + ROWS * S); }
      for (let y = 0; y <= ROWS; y++) { cx.moveTo(ox, oy + y * S + .5); cx.lineTo(ox + COLS * S, oy + y * S + .5); }
      cx.stroke();
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const c = grid[y][x]; if (c === '.') continue;
        let k = 1; const p = pop.get(x + ',' + y); if (p != null) { k = 1 + Math.sin(Math.min(1, p) * Math.PI) * .25 * (1 - p); pop.set(x + ',' + y, p + dt * 4); if (p > 1) pop.delete(x + ',' + y); }
        tile(x, y, c, k);
      }
      // aperçu du bloc sous le curseur
      if (hover && (mode === 'edit' || mode === 'run')) {
        const [hx, hy] = hover, c = grid[hy][hx], X = ox + hx * S, Y = oy + hy * S;
        if (c === '.' && placed < LEVELS[L].max && !(hx === hero.x && hy === hero.y) && !(hx === flag[0] && hy === flag[1])) { cx.strokeStyle = C.block; cx.globalAlpha = .45; cx.setLineDash([4, 4]); cx.strokeRect(X + 2, Y + 2, S - 4, S - 4); cx.setLineDash([]); cx.globalAlpha = 1; }
        else if (c === 'B') { cx.strokeStyle = C.spike; cx.lineWidth = 2; cx.strokeRect(X + 2, Y + 2, S - 4, S - 4); }
      }
      // drapeau qui flotte
      const fxp = ox + flag[0] * S, fyp = oy + flag[1] * S, wave = Math.sin(now / 200);
      cx.strokeStyle = C.ink; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(fxp + S * .3, fyp + S); cx.lineTo(fxp + S * .3, fyp + S * .1); cx.stroke();
      cx.fillStyle = C.flag; cx.shadowColor = C.flag; cx.shadowBlur = 10; cx.beginPath(); cx.moveTo(fxp + S * .3, fyp + S * .1); cx.quadraticCurveTo(fxp + S * .6, fyp + S * (.2 + wave * .05), fxp + S * .9, fyp + S * .25); cx.lineTo(fxp + S * .3, fyp + S * .45); cx.fill(); cx.shadowBlur = 0;
      // le bonhomme : glisse d'une case à l'autre, rebondit en marchant
      const k = mode === 'run' ? Math.min(1, acc / TICK) : 1, h = hero;
      if (mode !== 'dead') {
        const hx = ox + (h.px + (h.x - h.px) * k) * S, hy = oy + (h.py + (h.y - h.py) * k) * S, bob = mode === 'run' && !h.fall ? Math.abs(Math.sin(k * Math.PI)) * S * .08 : 0;
        const bw = S * .5, bh = S * .62, bx = hx + (S - bw) / 2, by = hy + S - bh - bob;
        cx.fillStyle = C.hero; cx.shadowColor = C.hero; cx.shadowBlur = 12; cx.fillRect(bx, by, bw, bh); cx.shadowBlur = 0;
        cx.fillStyle = C.bg; const ex = bx + bw * (h.dir > 0 ? .55 : .15); cx.fillRect(ex, by + bh * .22, bw * .14, bh * .18); cx.fillRect(ex + bw * .2, by + bh * .22, bw * .14, bh * .18);
        // ses pieds
        cx.fillStyle = C.hero; const st = mode === 'run' ? Math.sin(k * Math.PI * 2) * S * .06 : 0;
        cx.fillRect(bx + bw * .1 + st, by + bh, bw * .25, S * .06); cx.fillRect(bx + bw * .65 - st, by + bh, bw * .25, S * .06);
      }
      // éclats
      for (let i = fx.length - 1; i >= 0; i--) { const p = fx[i]; p.l -= dt * 1.2; if (p.l <= 0) { fx.splice(i, 1); continue; } p.vy += 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = p.l; cx.fillStyle = p.c; cx.fillRect(ox + p.x * S - 3, oy + p.y * S - 3, 6, 6); }
      cx.globalAlpha = 1;
      // petite phrase au-dessus du bonhomme
      if (msgT > 0) { msgT -= dt; cx.globalAlpha = Math.min(1, msgT * 2); cx.font = `800 ${Math.max(14, S * .4)}px Archivo, sans-serif`; cx.textAlign = 'center'; cx.fillStyle = C.ink; cx.fillText(msg, ox + (hero.x + .5) * S, oy + hero.y * S - S * .3); cx.globalAlpha = 1; }
      requestAnimationFrame(frame);
    };

    // ---------- commandes ----------
    const cell = e => { const x = Math.floor((e.clientX - ox) / S), y = Math.floor((e.clientY - oy) / S); return x >= 0 && x < COLS && y >= 0 && y < ROWS ? [x, y] : null; };
    cv.addEventListener('pointermove', e => { hover = cell(e); });
    cv.addEventListener('pointerleave', () => { hover = null; });
    cv.addEventListener('pointerdown', e => {
      const c = cell(e); if (!c || (mode !== 'edit' && mode !== 'run')) return;
      const [x, y] = c;
      if (grid[y][x] === 'B') { grid[y][x] = '.'; placed--; beep(330, .06, 'square', .035, 200); }
      else if (grid[y][x] === '.' && placed < LEVELS[L].max && !(x === hero.x && y === hero.y) && !(x === flag[0] && y === flag[1])) { grid[y][x] = 'B'; placed++; pop.set(x + ',' + y, 0); beep(520, .06, 'square', .04, 780); }
      else { beep(140, .08, 'square', .03); return; }
      ui();
    });
    q('.lvl-play').addEventListener('click', play);
    q('.lvl-reset').addEventListener('click', reset);
    q('.lvl-clear').addEventListener('click', () => { grid.forEach(r => r.forEach((c, x) => { if (c === 'B') r[x] = '.'; })); placed = 0; reset(); });
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); bye(); }
      else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(); }
      else if (e.key.toLowerCase() === 'r') reset();
    };
    addEventListener('keydown', key);
    const bye = () => {
      alive = false; removeEventListener('keydown', key); removeEventListener('resize', fit);
      box.classList.remove('on'); document.body.classList.remove('locked', 'gaming'); window.gaming = false;
      setTimeout(() => box.remove(), 400); back?.focus?.({ preventScroll: true });
    };
    q('.lvl-x').addEventListener('click', bye);
    load(0); requestAnimationFrame(frame);
  };
})();
