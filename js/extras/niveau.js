/* Puzzle de level design : un petit bonhomme avance tout seul, on pose un nombre limité de blocs pour l'amener
   au drapeau. Vue de côté, 8 niveaux, une étoile bonus sur la plupart. Chargé à la demande (console "niveau",
   icône de la case Game & level design, page 404) ; tourne aussi sans site.js (la 404 n'a que fx.js).
   Chaque niveau a été vérifié par un solveur : pas de solution avec moins de blocs que prévu. */
(() => {
  // . vide   # sol   ^ pics   T tremplin   * étoile   S départ   F drapeau   (16 colonnes x 9 lignes)
  const LEVELS = [
    { max: 2, map: ['................', '................', '................', '................', '........*.......', '................', '.S............F.', '#######..#######', '#######..#######'] },
    { max: 2, map: ['................', '................', '................', '................', '................', '........#..*....', '.S......#.....F.', '###########.####', '###########^####'] },
    { max: 4, map: ['................', '................', '................', '.F..............', '###.............', '................', '......S.........', '##########^^^^^^', '################'] },
    { max: 1, map: ['................', '................', '................', '................', '................', '................', '.S........*...F.', '###T#......#####', '####.......#####'] },
    { max: 3, map: ['................', '................', '..............F.', '...........#####', '...........#####', '...........#####', '.S.........#####', '################', '################'] },
    { max: 3, map: ['................', '................', '................', '................', '................', '............*...', '.F......S.......', '###.########^^##', '###.########^^##'] },
    { max: 2, map: ['................', '................', '................', '................', '..........*.....', '................', '.S............F.', '###T##^^^^^#####', '################'] },
    { max: 3, map: ['................', '.............F..', '..........#####.', '................', '................', '..*.............', '.S..............', '##.#T###^^^^####', '##.#############'] },
  ];
  const COLS = 16, ROWS = 9, TICK = .2, SOLID = '#B^T';

  // un tic du marcheur ; renvoie ce qui s'est passé (pour le son et les effets)
  const stepHero = (h, at) => {
    const solid = (x, y) => SOLID.includes(at(x, y)), nx = h.x + h.dir, inX = nx >= 0 && nx < COLS;
    h.px = h.x; h.py = h.y;
    if (at(h.x, h.y + 1) === '^') return 'die';
    if (h.up > 0) { // propulsé par un tremplin : monte en avançant
      h.up--;
      if (h.y > 0 && inX && !solid(nx, h.y) && !solid(nx, h.y - 1)) { h.x = nx; h.y--; return 'fly'; }
      if (h.y > 0 && !solid(h.x, h.y - 1)) { h.y--; return 'fly'; }
      h.up = 0;
    }
    if (!solid(h.x, h.y + 1)) { // il tombe (en avançant encore s'il vole)
      if (h.air && inX && !solid(nx, h.y)) { h.x = nx; if (solid(nx, h.y + 1)) return 'fall'; } // se pose sur le rebord
      h.y++; h.fall++;
      return h.y >= ROWS ? 'die' : 'fall';
    }
    const landed = h.fall > 0 || h.air; h.fall = 0; h.air = false;
    if (at(h.x, h.y + 1) === 'T') { h.up = 3; h.air = true; return 'boing'; }
    if (!inX) { h.dir *= -1; return 'turn'; }
    if (!solid(nx, h.y)) { h.x = nx; return landed ? 'land' : 'walk'; }
    if (h.y > 0 && !solid(nx, h.y - 1) && !solid(h.x, h.y - 1)) { h.x = nx; h.y--; return 'climb'; } // une marche
    h.dir *= -1; return 'turn'; // un mur : demi-tour
  };
  window.niveauRules = { LEVELS, stepHero, COLS, ROWS };

  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || '[]'); localStorage.setItem(k, JSON.stringify(v)); } catch { return []; } };

  window.niveau = (FR, onWin) => {
    if (document.querySelector('.lvl')) return;
    const N = LEVELS.length, STARS = LEVELS.filter(l => l.map.some(r => r.includes('*'))).length;
    const T = FR
      ? { names: ['Le trou', 'Le mur', 'Le détour', 'Le tremplin', 'L\'escalier', 'Demi-tour', 'Saut de puce', 'Le grand final'],
          tips: ['Il avance tout seul. Pose des blocs pour qu\'il arrive au drapeau.', 'Il grimpe une marche d\'un bloc, pas deux.', 'Attention aux pics. Il fait demi-tour contre un mur.', 'Un tremplin l\'envoie en l\'air. Prévois où il retombe.', 'Les blocs peuvent flotter dans le vide.', 'Le drapeau est derrière lui. Fais-le changer d\'avis.', 'Les pics, c\'est non. Prolonge son vol.', 'Tout ce que tu as appris, dans un seul niveau.'],
          blocks: 'Blocs', play: 'Lancer', stop: 'Stop', reset: 'Recommencer', clear: 'Retirer les blocs', fast: 'Vitesse ×2', close: 'Fermer', level: 'Niveau', locked: 'Niveau verrouillé',
          dead: ['Aïe.', 'Raté !', 'Presque.', 'Ouille.'], stuck: 'Il tourne en rond…', win: 'Niveau réussi !', star: 'Étoile !', starOk: 'avec l\'étoile', starNo: 'l\'étoile t\'attend encore',
          next: 'Niveau suivant', done: 'Tu es level designer !', doneSub: (s) => `Les ${N} niveaux sont bouclés · ★ ${s}/${STARS}`, again: 'Rejouer', keys: 'Clic : poser / retirer un bloc · Espace : lancer · R : recommencer · F : vitesse' }
      : { names: ['The gap', 'The wall', 'The detour', 'The springboard', 'The staircase', 'U-turn', 'Hop over', 'The finale'],
          tips: ['He walks on his own. Place blocks to get him to the flag.', 'He can climb a one-block step, not two.', 'Mind the spikes. He turns around at walls.', 'A springboard launches him. Plan where he lands.', 'Blocks can float in mid-air.', 'The flag is behind him. Make him change his mind.', 'Spikes are a no. Stretch his flight.', 'Everything you learned, in one level.'],
          blocks: 'Blocks', play: 'Play', stop: 'Stop', reset: 'Restart', clear: 'Remove blocks', fast: 'Speed ×2', close: 'Close', level: 'Level', locked: 'Locked level',
          dead: ['Ouch.', 'Missed!', 'Almost.', 'Oof.'], stuck: 'He’s going in circles…', win: 'Level complete!', star: 'Star!', starOk: 'with the star', starNo: 'the star is still out there',
          next: 'Next level', done: 'You’re a level designer!', doneSub: (s) => `All ${N} levels cleared · ★ ${s}/${STARS}`, again: 'Play again', keys: 'Click: place / remove a block · Space: play · R: restart · F: speed' };
    const LIGHT = document.documentElement.dataset.theme === 'light';
    const C = LIGHT
      ? { bg: '#fbf3f1', grid: 'rgba(217,106,151,.10)', ground: '#f6e3e6', edge: '#d96a97', top: '#ec7fa6', block: '#b06cff', spike: '#e0607a', flag: '#d96a97', hero: '#6d5bff', ink: '#3a2b29', spring: '#6d5bff', star: '#b06cff' }
      : { bg: '#07061a', grid: 'rgba(139,108,255,.08)', ground: '#141039', edge: '#6d5bff', top: '#8b6cff', block: '#5ee7ff', spike: '#ff80d6', flag: '#ff80d6', hero: '#5ee7ff', ink: '#ece9ff', spring: '#b06cff', star: '#ffffff' };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const box = document.createElement('div');
    box.className = 'egg lvl'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Level design');
    box.innerHTML = `<canvas aria-hidden="true"></canvas>
      <div class="lvl-top"><b class="lvl-name"></b><span class="lvl-tip"></span><nav class="lvl-dots" aria-label="${T.level}"></nav></div>
      <div class="lvl-bar">
        <span class="lvl-count"></span>
        <button type="button" class="lvl-play"></button>
        <button type="button" class="lvl-reset">${T.reset}</button>
        <button type="button" class="lvl-clear">${T.clear}</button>
        <button type="button" class="lvl-fast" aria-pressed="false">×2</button>
      </div>
      <p class="lvl-keys">${T.keys}</p>
      <div class="lvl-msg" hidden><strong></strong><span></span><button type="button"></button></div>
      <button type="button" class="lvl-x" aria-label="${T.close}">✕</button>`;
    document.body.append(box); document.body.classList.add('locked', 'gaming'); window.gaming = true;
    requestAnimationFrame(() => box.classList.add('on'));
    const q = s => box.querySelector(s), cv = q('canvas'), cx = cv.getContext('2d');
    const back = document.activeElement;
    q('.lvl-fast').title = T.fast; q('.lvl-fast').setAttribute('aria-label', T.fast);
    q('.lvl-play').focus();

    // ---------- son ----------
    let ac;
    const beep = (f, d = .08, type = 'square', v = .04, to) => { try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02);
    } catch {} };

    // ---------- progression (gardée d'une visite à l'autre) ----------
    const done = new Set(store('niveauFait')), stars = new Set(store('niveauEtoiles'));
    const open = n => n === 0 || done.has(n - 1) || done.has(n);
    const dots = () => {
      q('.lvl-dots').innerHTML = LEVELS.map((l, i) => `<button type="button" data-n="${i}" class="${i === L ? 'cur' : ''} ${done.has(i) ? 'ok' : ''}" ${open(i) ? '' : 'disabled'} aria-label="${open(i) ? `${T.level} ${i + 1} · ${T.names[i]}` : T.locked}"${i === L ? ' aria-current="step"' : ''}>${i + 1}${stars.has(i) ? '<i>★</i>' : ''}</button>`).join('');
    };
    q('.lvl-dots').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) load(+b.dataset.n); });

    // ---------- état ----------
    let L = 0, grid, start, flag, starAt, placed, hero, mode, acc, ticks, fx = [], msgT = 0, msg = '', hover = null, pop = new Map(), trail = [], lastTrail = [], fast = false, got = false, squash = 0;
    const at = (x, y) => (x < 0 || x >= COLS || y < 0 || y >= ROWS) ? '.' : grid[y][x];
    const solid = (x, y) => SOLID.includes(at(x, y));
    const load = n => {
      L = n; grid = LEVELS[n].map.map(r => [...r]); placed = 0; starAt = null; lastTrail = []; trail = [];
      grid.forEach((r, y) => r.forEach((c, x) => { if (c === 'S') { start = [x, y]; r[x] = '.'; } if (c === 'F') { flag = [x, y]; r[x] = '.'; } if (c === '*') starAt = [x, y]; }));
      q('.lvl-name').textContent = `${T.level} ${n + 1} · ${T.names[n]}`; q('.lvl-tip').textContent = T.tips[n];
      q('.lvl-msg').hidden = true; dots(); reset();
    };
    const reset = () => {
      if (trail.length > 1) lastTrail = trail; trail = [];
      if (starAt) grid[starAt[1]][starAt[0]] = '*'; got = false;
      hero = { x: start[0], y: start[1], px: start[0], py: start[1], dir: 1, fall: 0, up: 0, air: false }; mode = 'edit'; acc = 0; ticks = 0; ui();
    };
    const ui = () => {
      q('.lvl-count').textContent = `${T.blocks} ${LEVELS[L].max - placed}/${LEVELS[L].max}` + (starAt ? `  ${got ? '★' : '☆'}` : '');
      q('.lvl-play').textContent = mode === 'run' ? T.stop : T.play;
    };
    const burst = (x, y, c, n = 18) => { if (reduced) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 4; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, l: 1, c }); } };
    const say = s => { msg = s; msgT = 1.4; };
    const die = () => { mode = 'dead'; beep(220, .35, 'sawtooth', .05, 60); burst(hero.x + .5, Math.min(hero.y, ROWS - 1) + .5, C.spike, 26); say(T.dead[Math.random() * T.dead.length | 0]); setTimeout(() => mode === 'dead' && reset(), 1100); };
    // ---------- un tic ----------
    const step = () => {
      const h = hero, e = stepHero(h, at); ticks++;
      if (e === 'die') return die();
      trail.push([h.x, h.y]);
      if (e === 'fall') beep(300 - Math.min(h.fall, 6) * 30, .05, 'square', .02);
      else if (e === 'land') beep(110, .08, 'triangle', .05);
      else if (e === 'turn') beep(500, .04, 'square', .02);
      else if (e === 'climb') beep(620, .05, 'square', .025);
      else if (e === 'boing') { beep(180, .25, 'triangle', .06, 720); squash = 1; pop.set(h.x + ',' + (h.y + 1), 0); }
      else if (e === 'fly') beep(500 + h.up * 120, .05, 'sine', .03);
      if (at(h.x, h.y) === '*') { grid[h.y][h.x] = '.'; got = true; ui(); burst(h.x + .5, h.y + .5, C.star, 22); say(T.star); [988, 1319].forEach((f, i) => setTimeout(() => beep(f, .1, 'square', .04), i * 70)); }
      if (h.x === flag[0] && h.y === flag[1]) win();
      else if (ticks > 260) { say(T.stuck); setTimeout(() => mode === 'stuck' && reset(), 900); mode = 'stuck'; }
    };
    const win = () => {
      mode = 'win'; ui(); burst(flag[0] + .5, flag[1], C.flag, 40); burst(flag[0] + .5, flag[1], C.block, 30);
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .14, 'square', .05), i * 90));
      const first = done.size < N; done.add(L); if (got) stars.add(L);
      store('niveauFait', [...done]); store('niveauEtoiles', [...stars]); dots();
      const all = done.size === N, lastLvl = L === N - 1, m = q('.lvl-msg');
      const nextN = [...Array(N).keys()].find(i => i > L && !done.has(i)) ?? (lastLvl ? 0 : L + 1);
      m.querySelector('strong').textContent = all && first ? T.done : T.win;
      m.querySelector('span').textContent = all && first ? T.doneSub(stars.size)
        : (starAt ? (got ? `★ ${T.starOk} · ` : `☆ ${T.starNo} · `) : '') + `${T.level} ${nextN + 1} · ${T.names[nextN]}`;
      const b = m.querySelector('button'); b.textContent = all && first ? T.again : T.next;
      b.onclick = () => load(nextN);
      setTimeout(() => { m.hidden = false; b.focus(); }, 500);
      if (all) onWin?.();
    };
    const play = () => { if (mode === 'run') return reset(); if (mode !== 'edit') return; mode = 'run'; acc = 0; trail = [[hero.x, hero.y]]; ui(); beep(440, .08, 'square', .04, 880); };
    const setFast = v => { fast = v; q('.lvl-fast').setAttribute('aria-pressed', v); };

    // ---------- dessin ----------
    let W, H, S, ox, oy;
    const fit = () => {
      const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      S = Math.floor(Math.min((W - 24) / COLS, (H - 210) / ROWS)); ox = Math.round((W - S * COLS) / 2); oy = Math.round((H - S * ROWS) / 2 + 18);
    };
    fit(); addEventListener('resize', fit);
    const starPath = (X, Y, r) => { cx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; cx.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr); } cx.closePath(); };
    const tile = (x, y, kind, k = 1, now = 0) => {
      const X = ox + x * S, Y = oy + y * S;
      if (kind === '^') {
        cx.fillStyle = C.spike; cx.shadowColor = C.spike; cx.shadowBlur = 8;
        for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(X + i * S / 3, Y + S); cx.lineTo(X + (i + .5) * S / 3, Y + S * .45); cx.lineTo(X + (i + 1) * S / 3, Y + S); cx.fill(); }
        cx.shadowBlur = 0; return;
      }
      if (kind === '*') {
        const b = reduced ? 0 : Math.sin(now / 260) * S * .06;
        cx.fillStyle = C.star; cx.shadowColor = C.block; cx.shadowBlur = 14; starPath(X + S / 2, Y + S / 2 + b, S * .3); cx.fill(); cx.shadowBlur = 0; return;
      }
      if (kind === 'T') { // tremplin : socle + ressort + plateau qui s'écrase au rebond
        const sq = 1 - (k - 1) * 2.4;
        cx.fillStyle = C.ground; cx.fillRect(X, Y + S * .55, S, S * .45);
        cx.strokeStyle = C.spring; cx.lineWidth = 2; cx.beginPath();
        const top = Y + S * (.18 + (1 - sq) * .25), bot = Y + S * .55;
        for (let i = 0; i <= 4; i++) cx.lineTo(X + S * (i % 2 ? .3 : .7), top + (bot - top) * i / 4);
        cx.stroke();
        cx.fillStyle = C.spring; cx.shadowColor = C.spring; cx.shadowBlur = 10; cx.fillRect(X + S * .08, top - 4, S * .84, 5); cx.shadowBlur = 0;
        return;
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
      const dt = Math.min(.05, (now - last) / 1000), tick = fast ? TICK / 2 : TICK; last = now;
      if (mode === 'run') { acc += dt; while (acc >= tick && mode === 'run') { acc -= tick; step(); } }
      squash = Math.max(0, squash - dt * 4);
      cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
      // la grille de l'éditeur
      cx.strokeStyle = C.grid; cx.lineWidth = 1; cx.beginPath();
      for (let x = 0; x <= COLS; x++) { cx.moveTo(ox + x * S + .5, oy); cx.lineTo(ox + x * S + .5, oy + ROWS * S); }
      for (let y = 0; y <= ROWS; y++) { cx.moveTo(ox, oy + y * S + .5); cx.lineTo(ox + COLS * S, oy + y * S + .5); }
      cx.stroke();
      // trace de l'essai précédent : pour voir où ça a coincé
      if (mode === 'edit' && lastTrail.length > 1) {
        cx.fillStyle = C.hero; cx.globalAlpha = .28;
        lastTrail.forEach(([x, y], i) => { if (y < ROWS) { cx.beginPath(); cx.arc(ox + (x + .5) * S, oy + (y + .62) * S, Math.max(2, S * .07) * (.6 + .4 * i / lastTrail.length), 0, 7); cx.fill(); } });
        cx.globalAlpha = 1;
      }
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const c = grid[y][x]; if (c === '.') continue;
        let k = 1; const p = pop.get(x + ',' + y); if (p != null) { k = 1 + Math.sin(Math.min(1, p) * Math.PI) * .25 * (1 - p); pop.set(x + ',' + y, p + dt * 4); if (p > 1) pop.delete(x + ',' + y); }
        tile(x, y, c, k, now);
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
      // le bonhomme : glisse d'une case à l'autre, rebondit en marchant, s'étire en vol
      const k = mode === 'run' ? Math.min(1, acc / (fast ? TICK / 2 : TICK)) : 1, h = hero;
      if (mode !== 'dead') {
        const flying = h.up > 0 || h.air, st2 = flying ? 1.15 : 1 - squash * .3;
        const hx = ox + (h.px + (h.x - h.px) * k) * S, hy = oy + (h.py + (h.y - h.py) * k) * S, bob = mode === 'run' && !h.fall && !flying ? Math.abs(Math.sin(k * Math.PI)) * S * .08 : 0;
        const bw = S * .5 / Math.sqrt(st2), bh = S * .62 * st2, bx = hx + (S - bw) / 2, by = hy + S - bh - bob - S * .06;
        cx.fillStyle = C.hero; cx.shadowColor = C.hero; cx.shadowBlur = 12; cx.fillRect(bx, by, bw, bh); cx.shadowBlur = 0;
        cx.fillStyle = C.bg; const ex = bx + bw * (h.dir > 0 ? .55 : .15); cx.fillRect(ex, by + bh * .22, bw * .14, bh * .18); cx.fillRect(ex + bw * .2, by + bh * .22, bw * .14, bh * .18);
        // ses pieds
        cx.fillStyle = C.hero; const st = mode === 'run' && !flying ? Math.sin(k * Math.PI * 2) * S * .06 : 0;
        cx.fillRect(bx + bw * .1 + st, by + bh, bw * .25, S * .06); cx.fillRect(bx + bw * .65 - st, by + bh, bw * .25, S * .06);
      }
      // éclats
      for (let i = fx.length - 1; i >= 0; i--) { const p = fx[i]; p.l -= dt * 1.2; if (p.l <= 0) { fx.splice(i, 1); continue; } p.vy += 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = p.l; cx.fillStyle = p.c; cx.fillRect(ox + p.x * S - 3, oy + p.y * S - 3, 6, 6); }
      cx.globalAlpha = 1;
      // petite phrase au-dessus du bonhomme
      if (msgT > 0) { msgT -= dt; cx.globalAlpha = Math.min(1, msgT * 2); cx.font = `800 ${Math.max(14, S * .4)}px Archivo, sans-serif`; cx.textAlign = 'center'; cx.fillStyle = C.ink; cx.fillText(msg, ox + (hero.x + .5) * S, oy + Math.max(1, Math.min(hero.y, ROWS - 1)) * S - S * .3); cx.globalAlpha = 1; }
      requestAnimationFrame(frame);
    };

    // ---------- commandes ----------
    const cell = e => { const x = Math.floor((e.clientX - ox) / S), y = Math.floor((e.clientY - oy) / S); return x >= 0 && x < COLS && y >= 0 && y < ROWS ? [x, y] : null; };
    cv.addEventListener('pointermove', e => { hover = cell(e); });
    cv.addEventListener('pointerleave', () => { hover = null; });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointerdown', e => {
      const c = cell(e); if (!c || (mode !== 'edit' && mode !== 'run')) return;
      const [x, y] = c;
      if (grid[y][x] === 'B') { grid[y][x] = '.'; placed--; beep(330, .06, 'square', .035, 200); }
      else if (e.button !== 2 && grid[y][x] === '.' && placed < LEVELS[L].max && !(x === hero.x && y === hero.y) && !(x === flag[0] && y === flag[1])) { grid[y][x] = 'B'; placed++; pop.set(x + ',' + y, 0); beep(520, .06, 'square', .04, 780); }
      else { beep(140, .08, 'square', .03); return; }
      ui();
    });
    q('.lvl-play').addEventListener('click', play);
    q('.lvl-reset').addEventListener('click', reset);
    q('.lvl-clear').addEventListener('click', () => { grid.forEach(r => r.forEach((c, x) => { if (c === 'B') r[x] = '.'; })); placed = 0; lastTrail = []; trail = []; reset(); });
    q('.lvl-fast').addEventListener('click', () => setFast(!fast));
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); bye(); }
      else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(); }
      else if (e.key.toLowerCase() === 'r') reset();
      else if (e.key.toLowerCase() === 'f') setFast(!fast);
    };
    addEventListener('keydown', key);
    const bye = () => {
      alive = false; removeEventListener('keydown', key); removeEventListener('resize', fit);
      box.classList.remove('on'); document.body.classList.remove('locked', 'gaming'); window.gaming = false;
      setTimeout(() => box.remove(), 400); back?.focus?.({ preventScroll: true });
    };
    q('.lvl-x').addEventListener('click', bye);
    // on reprend au premier niveau pas encore fini
    load([...Array(N).keys()].find(i => !done.has(i)) ?? 0); requestAnimationFrame(frame);
  };
})();
