// Doom : jeu de tir en vue subjective (raycasting façon Wolfenstein / Doom), lancé par le code idkfa.
// Trois niveaux dessinés à la main, puis des secteurs générés : salles, portes, cartes d'accès,
// murs secrets à pousser, interrupteur de sortie et écran de bilan. Tout est dessiné ici, sans image.
// La partie cartes n'utilise pas le DOM : Node peut vérifier que chaque niveau se finit.
(() => {
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ================= cartes ================= */
  // murs : # tech, B brique, N néon, T écran (jeu de la vie), M herbe (secret), C affiche du cube, E sortie
  // portes : D normale, ! cyan, @ rose, $ or ; murs secrets à pousser : s (aspect tech), m (aspect brique)
  // sol : . intérieur, , dehors (ciel) ; X départ
  // monstres : g glitch, i sentinelle, r planeur, k bloc, Z le bug
  // objets : h soin, + stim, a armure, c balles, e cartouches, l cellules, S fusil à pompe, P plasma, K Q Y cartes
  // décor : o baril, L lampe, j colonne, t cerisier
  const WALL = '#BNTMCE', DOORS = 'D!@$', PUSH = 'sm', MON = 'girkZ', ITEM = 'h+acelSPKQY', DECO = 'oLjt';
  const isFloorCh = c => c === '.' || c === ',' || c === 'X' || MON.includes(c) || ITEM.includes(c) || DECO.includes(c);

  const builder = (W, H) => {
    const g = Array.from({ length: H }, () => Array(W).fill(' '));
    const b = {
      box(x, y, w, h, wall = '#', floor = '.') { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = i === x || j === y || i === x + w - 1 || j === y + h - 1 ? wall : floor; return b; },
      put(...l) { for (let i = 0; i < l.length; i += 3) g[l[i + 1]][l[i]] = l[i + 2]; return b; },
      rows: () => g.map(r => r.join('')),
    };
    return b;
  };

  const L1 = [
    '############################',
    '#X..c....#.......#....o....#',
    '#........D...g...#.........#',
    '#..L.....#..o....D....g....#',
    '####.#####...L...#....h....#',
    '   #.#   #..g....#####!#####',
    '   #.#   ##s######   #.#    ',
    '   #.#   #a.S#       #.#    ',
    '####D######.##   #####.#####',
    '#........#####   #....e....#',
    '#..g.....#       #...r.....#',
    '#..a.....#       #.........#',
    '#...K....#       #..o.L....E',
    '#..h.....#       #....i....#',
    '##########       ###########',
  ];
  const L2 = (() => {
    const b = builder(32, 21);
    b.box(12, 15, 8, 6, 'M').box(0, 0, 9, 7, '#').box(8, 0, 16, 16, 'B', ',').box(0, 6, 9, 10, '#').box(23, 0, 9, 10, 'N').box(23, 9, 9, 9, '#');
    b.put(8, 3, 'D', 8, 10, 'D', 23, 5, '@', 27, 9, '!', 31, 14, 'E', 15, 15, 'm', 15, 16, '.');
    b.put(0, 9, 'T', 0, 10, 'T', 0, 11, 'T', 0, 12, 'T', 2, 15, 'T', 3, 15, 'T', 4, 15, 'T', 5, 15, 'T', 26, 0, 'C', 31, 4, 'C');
    b.put(2, 2, 'X', 5, 4, 'c', 6, 1, 'L', 1, 5, 'h');
    b.put(11, 4, 't', 19, 4, 't', 11, 11, 't', 19, 11, 't', 15, 3, 'g', 16, 10, 'g', 13, 7, 'i', 20, 8, 'i', 21, 13, 'r', 10, 13, 'h', 21, 2, 'e', 14, 12, 'o', 17, 12, 'o', 16, 7, 'c');
    b.put(3, 12, 'Q', 5, 9, 'r', 2, 10, 'r', 6, 13, 'g', 1, 7, 'L', 6, 8, 'h', 1, 14, 'c');
    b.put(29, 2, 'K', 27, 4, 'k', 25, 7, 'i', 25, 2, 'S', 29, 7, 'e', 30, 7, 'e', 24, 1, 'o', 30, 1, 'L');
    b.put(25, 12, 'g', 28, 15, 'g', 29, 11, 'i', 24, 16, 'L', 26, 15, 'a', 30, 10, 'h', 24, 10, 'c');
    b.put(13, 17, 'P', 17, 17, 'l', 18, 18, 'l', 14, 19, 'a', 17, 19, 'h');
    return b.rows();
  })();
  const L3 = (() => {
    const b = builder(32, 32);
    b.box(1, 26, 7, 5, 'M').box(12, 26, 8, 6, '#').box(6, 0, 20, 15, 'N').box(8, 14, 16, 13, '#').box(0, 14, 9, 13, 'B').box(23, 14, 9, 13, '#');
    b.put(15, 26, 'D', 8, 20, 'D', 23, 20, '!', 15, 14, '$', 4, 26, 'm', 15, 0, 'E');
    for (let y = 17; y <= 23; y += 2) b.put(31, y, 'T');
    b.put(6, 0, 'C', 25, 0, 'C', 8, 26, 'T', 23, 26, 'T');
    b.put(15, 29, 'X', 13, 28, 'c', 18, 28, 'h');
    b.put(11, 17, 'j', 20, 17, 'j', 11, 23, 'j', 20, 23, 'j', 12, 20, 'g', 19, 20, 'g', 15, 18, 'i', 10, 24, 'r', 21, 24, 'r', 13, 16, 'o', 18, 16, 'o', 9, 15, 'L', 22, 15, 'L', 15, 22, 'e');
    b.put(2, 16, 'K', 4, 20, 'k', 6, 17, 'r', 2, 23, 'r', 6, 24, 'g', 1, 25, 'L', 7, 15, 'a', 5, 22, 'e');
    b.put(29, 20, 'Y', 26, 16, 'i', 28, 24, 'i', 27, 20, 'k', 25, 22, 'g', 30, 15, 'L', 24, 25, 'l', 30, 25, 'h');
    b.put(15, 5, 'Z', 10, 4, 'j', 20, 4, 'j', 10, 10, 'j', 20, 10, 'j', 8, 2, 'o', 23, 2, 'o', 8, 12, 'o', 23, 12, 'o', 7, 7, 'h', 24, 7, 'h', 12, 12, 'l', 19, 12, 'l', 7, 1, 'L', 24, 1, 'L', 15, 12, 'e');
    b.put(2, 27, 'a', 6, 27, 'l', 2, 29, 'h', 6, 29, 'e');
    return b.rows();
  })();

  // secteurs générés : une chaîne de salles sur une grille 5 x 5, quelques salles annexes, une porte cyan et un secret
  const genMap = (level, seed) => {
    const r = rng(seed), N = 5, CS = 8, MW = N * CS + 1, pick = a => a[r() * a.length | 0];
    const g = Array.from({ length: MW }, () => Array(MW).fill(' '));
    const rooms = new Map(), key = (x, y) => y * N + x;
    let cx = r() * N | 0, cy = r() * N | 0;
    const chain = [[cx, cy]]; rooms.set(key(cx, cy), 1);
    const len = 5 + Math.min(3, level - 4);
    const nb = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !rooms.has(key(a, b)));
    while (chain.length < len) { const n = nb(cx, cy); if (!n.length) return null; [cx, cy] = pick(n); chain.push([cx, cy]); rooms.set(key(cx, cy), 1); }
    const side = [];
    for (let i = 1; i < chain.length - 1 && side.length < 3; i++) { const n = nb(...chain[i]); if (n.length && r() < .6) { const s = pick(n); side.push({ c: s, parent: i }); rooms.set(key(...s), 1); } }
    const R = {};
    const mkRoom = ([x, y]) => {
      const w = 6 + (r() * 3 | 0), h = 6 + (r() * 3 | 0), ox = x * CS + (r() * (CS + 1 - w + 1) | 0), oy = y * CS + (r() * (CS + 1 - h + 1) | 0);
      const out = r() < .2, wall = pick(['#', '#', 'B', 'N']);
      for (let j = oy; j < oy + h; j++) for (let i = ox; i < ox + w; i++) g[j][i] = i === ox || j === oy || i === ox + w - 1 || j === oy + h - 1 ? wall : out ? ',' : '.';
      return R[key(x, y)] = { x: ox, y: oy, w, h, cx: ox + (w >> 1), cy: oy + (h >> 1), out, wall };
    };
    chain.forEach(mkRoom); side.forEach(s => mkRoom(s.c));
    const inRoom = (rm, i, j) => i > rm.x && j > rm.y && i < rm.x + rm.w - 1 && j < rm.y + rm.h - 1;
    const onWall = (rm, i, j) => i >= rm.x && j >= rm.y && i < rm.x + rm.w && j < rm.y + rm.h && !inRoom(rm, i, j);
    const link = (A, Bm, door) => {
      const path = [];
      for (let i = A.cx; i !== Bm.cx; i += Math.sign(Bm.cx - A.cx)) path.push([i, A.cy]);
      for (let j = A.cy; j !== Bm.cy + Math.sign(Bm.cy - A.cy || 1); j += Math.sign(Bm.cy - A.cy || 1)) path.push([Bm.cx, j]);
      let placed = false;
      for (const [i, j] of path) {
        if (inRoom(A, i, j) || inRoom(Bm, i, j)) continue;
        if (onWall(Bm, i, j) && !placed) { g[j][i] = door; placed = true; continue; }
        if (onWall(A, i, j) || onWall(Bm, i, j)) { g[j][i] = '.'; continue; }
        g[j][i] = '.';
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (g[j + b]?.[i + a] === ' ') g[j + b][i + a] = '#';
      }
      return placed;
    };
    const lock = chain.length - 2;
    for (let i = 1; i < chain.length; i++) if (!link(R[key(...chain[i - 1])], R[key(...chain[i])], i === lock ? '!' : 'D')) return null;
    for (const s of side) link(R[key(...chain[s.parent])], R[key(...s.c)], 'D');
    // sortie sur un mur de la dernière salle
    const last = R[key(...chain[chain.length - 1])], first = R[key(...chain[0])];
    const exits = [];
    for (let i = last.x + 1; i < last.x + last.w - 1; i++) exits.push([i, last.y, 0, 1], [i, last.y + last.h - 1, 0, -1]);
    for (let j = last.y + 1; j < last.y + last.h - 1; j++) exits.push([last.x, j, 1, 0], [last.x + last.w - 1, j, -1, 0]);
    const ex = exits.filter(([i, j, a, b]) => WALL.includes(g[j][i]) && isFloorCh(g[j + b][i + a]));
    if (!ex.length) return null;
    const [exx, exy] = pick(ex); g[exy][exx] = 'E';
    // contenu des salles
    const free = rm => { const l = []; for (let j = rm.y + 2; j < rm.y + rm.h - 2; j++) for (let i = rm.x + 2; i < rm.x + rm.w - 2; i++) if (g[j][i] === '.' || g[j][i] === ',') l.push([i, j]); return l.sort(() => r() - .5); };
    g[first.cy][first.cx] = 'X';
    const keyRoom = side.find(s => s.parent < lock) ? R[key(...side.find(s => s.parent < lock).c)] : R[key(...chain[Math.max(1, lock - 1)])];
    const all = [...chain.map(c => R[key(...c)]), ...side.map(s => R[key(...s.c)])];
    const mons = ['g', 'g', 'g', 'i', 'r', 'r', ...(level > 4 ? ['i', 'k'] : []), ...(level > 6 ? ['k', 'i'] : [])];
    for (const rm of all) {
      const f = free(rm), put = ch => { const p = f.pop(); if (p) g[p[1]][p[0]] = ch; };
      if (rm === keyRoom) put('K');
      if (rm !== first) for (let n = 0; n < 2 + Math.min(4, level >> 1) && f.length > 3; n++) put(pick(mons));
      put(pick(['h', 'c', 'e', 'c', 'l', 'a', '+']));
      if (r() < .5) put(pick(['c', 'e', 'l', 'h']));
      if (r() < .5) put(rm.out ? 't' : pick(['o', 'L', 'j']));
      if (rm.w > 7 && rm.h > 7 && !rm.out) { g[rm.y + 2][rm.x + 2] = g[rm.y + 2][rm.x + 2] === '.' ? 'j' : g[rm.y + 2][rm.x + 2]; }
      if (!rm.out && r() < .5) { const wx = rm.x + 1 + (r() * (rm.w - 2) | 0); if (WALL.includes(g[rm.y][wx])) g[rm.y][wx] = pick(['T', 'C', 'N']); }
    }
    if (level % 3 === 0) { const f = free(last); if (f.length) g[f[0][1]][f[0][0]] = 'k'; }
    // secret : un mur qu'on pousse, un couloir, une niche avec des bonus
    for (const rm of all.sort(() => r() - .5)) {
      const cand = [];
      for (let i = rm.x + 2; i < rm.x + rm.w - 2; i++) cand.push([i, rm.y, 0, -1], [i, rm.y + rm.h - 1, 0, 1]);
      for (let j = rm.y + 2; j < rm.y + rm.h - 2; j++) cand.push([rm.x, j, -1, 0], [rm.x + rm.w - 1, j, 1, 0]);
      const ok = cand.find(([i, j, a, b]) => {
        if (!WALL.includes(g[j][i]) || g[j][i] === 'E' || !isFloorCh(g[j - b][i - a])) return false;
        for (let k = 1; k <= 3; k++) for (let p = -2; p <= 2; p++) { const x = i + a * k + b * p, y = j + b * k + a * p; if (g[y]?.[x] !== ' ') return false; }
        return true;
      });
      if (!ok) continue;
      const [i, j, a, b] = ok;
      g[j][i] = rm.wall === 'B' ? 'm' : 's';
      for (let k = 1; k <= 3; k++) for (let p = -2; p <= 2; p++) { const x = i + a * k + b * p, y = j + b * k + a * p; g[y][x] = 'M'; }
      g[j + b][i + a] = '.'; g[j + b * 2][i + a * 2] = '.';
      g[j + b + a][i + a + b] = pick(['a', 'h', 'l']); g[j + b - a][i + a - b] = pick(['e', 'P', 'S', 'h']);
      break;
    }
    return g.map(row => row.join(''));
  };

  // vérifie qu'un niveau se finit : départ, cartes, portes, interrupteur de sortie atteignables
  const validate = rows => {
    const H = rows.length, W = rows[0].length, at = (x, y) => rows[y]?.[x] ?? ' ';
    let sx = -1, sy = -1;
    rows.forEach((r, y) => { const x = r.indexOf('X'); if (x >= 0) { sx = x; sy = y; } });
    if (sx < 0) return false;
    const keys = new Set();
    for (let pass = 0; pass < 5; pass++) {
      const seen = new Set([sy * W + sx]), q = [[sx, sy]];
      let exit = false;
      while (q.length) {
        const [x, y] = q.pop();
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + a, ny = y + b, c = at(nx, ny), id = ny * W + nx;
          if (c === 'E') exit = true;
          if (seen.has(id)) continue;
          const ok = isFloorCh(c) || c === 'D' || PUSH.includes(c) || (c === '!' && keys.has('K')) || (c === '@' && keys.has('Q')) || (c === '$' && keys.has('Y'));
          if (!ok) continue;
          if ('KQY'.includes(c)) keys.add(c);
          seen.add(id); q.push([nx, ny]);
        }
      }
      if (exit) return true;
    }
    return false;
  };
  const levelRows = (level, seed) => {
    if (level === 1) return L1; if (level === 2) return L2; if (level === 3) return L3;
    for (let k = 0; k < 60; k++) { const m = genMap(level, seed + k * 7919); if (m && validate(m)) return m; }
    return L1;
  };
  const core = { L1, L2, L3, genMap, validate, levelRows };
  if (typeof module === 'object') { module.exports = core; return; }

  /* ================= jeu ================= */
  window.arcadeDoom = A => {
    const { FR, LIGHT, cx, text, beep, noise, sfx, pop, music, keys, reduced, touchOnly, PF } = A;
    A.loadSfx(['punch', 'pistol', 'shotgun', 'plasma', 'dooropen', 'doorclose', 'secret', 'wake', 'pain', 'mdie', 'mshot', 'hurt', 'dead', 'boom', 'pickup', 'weapon', 'key', 'locked', 'switch', 'swap', 'cheat', 'win', 'star']);
    const T = FR ? {
      help: touchOnly ? 'Pouce gauche : avancer · pouce droit : viser · touche la barre pour changer d\'arme' : 'ZQSD : bouger · souris : viser · clic : tirer · E : utiliser · 1-4 : armes · Tab : carte',
      names: ['Hangar 01', 'Jardin suspendu', 'Le noyau'], sector: 'Secteur', lvl: 'Niveau',
      ammo: 'Munitions', health: 'Vie', armor: 'Armure', arms: 'Armes', keys: 'Cartes',
      dead: 'Tu es mort', again: touchOnly ? 'Touche pour recommencer le niveau' : 'Clic ou Entrée pour recommencer le niveau',
      done: 'Niveau terminé', kills: 'Monstres', items: 'Objets', secrets: 'Secrets', time: 'Temps', par: 'Par', next: touchOnly ? 'Touche pour continuer' : 'Clic ou Entrée pour continuer',
      need: c => `Il te faut la carte ${c}`, cols: { K: 'cyan', Q: 'rose', Y: 'dorée' }, secret: 'Tu as trouvé un secret !', boss: 'Le Bug bloque encore la sortie',
      got: { h: 'Trousse de soin', '+': 'Stimpack', a: 'Armure', c: 'Chargeur', e: 'Cartouches', l: 'Cellules d\'énergie', S: 'Fusil à pompe !', P: 'Fusil plasma !', K: 'Carte d\'accès cyan', Q: 'Carte d\'accès rose', Y: 'Carte d\'accès dorée' },
      god: 'Mode dieu', godOff: 'Mode dieu désactivé', kfa: 'Toutes les armes, toutes les clés', ammoLow: 'Plus de munitions',
    } : {
      help: touchOnly ? 'Left thumb: move · right thumb: aim · tap the bar to switch weapon' : 'WASD: move · mouse: aim · click: shoot · E: use · 1-4: weapons · Tab: map',
      names: ['Hangar 01', 'Hanging garden', 'The core'], sector: 'Sector', lvl: 'Level',
      ammo: 'Ammo', health: 'Health', armor: 'Armor', arms: 'Arms', keys: 'Keys',
      dead: 'You died', again: touchOnly ? 'Tap to restart the level' : 'Click or Enter to restart the level',
      done: 'Level complete', kills: 'Kills', items: 'Items', secrets: 'Secrets', time: 'Time', par: 'Par', next: touchOnly ? 'Tap to continue' : 'Click or Enter to continue',
      need: c => `You need the ${c} keycard`, cols: { K: 'cyan', Q: 'pink', Y: 'gold' }, secret: 'You found a secret!', boss: 'The Bug still blocks the exit',
      got: { h: 'Medikit', '+': 'Stimpack', a: 'Armor', c: 'Clip', e: 'Shells', l: 'Energy cells', S: 'Shotgun!', P: 'Plasma rifle!', K: 'Cyan keycard', Q: 'Pink keycard', Y: 'Gold keycard' },
      god: 'God mode', godOff: 'God mode off', kfa: 'All weapons, all keys', ammoLow: 'Out of ammo',
    };
    const CY = [94, 231, 255], VI = [176, 108, 255], PK = [255, 108, 217], GO = [255, 211, 78], GR = [125, 255, 178];
    const FOG = LIGHT ? [244, 230, 232] : [6, 5, 16];
    // musique : riff de basse lourd et original, grosse caisse en double croche
    const mus = music(152, [41.2, 41.2, 82.4, 41.2, 41.2, 73.4, 41.2, 41.2, 65.4, 41.2, 41.2, 58.3, 41.2, 41.2, 55, 61.7], null);
    const pack = (r, g, b) => (255 << 24 | (b & 255) << 16 | (g & 255) << 8 | (r & 255)) >>> 0;
    const cl = v => v < 0 ? 0 : v > 255 ? 255 : v;

    /* ---------- textures 32 x 32, ombrées d'avance en NL niveaux de lumière (comme la table de couleurs de Doom) ---------- */
    const TS = 32, NL = 24;
    const hash = (x, y, s = 0) => { let h = x * 374761393 + y * 668265263 + s * 982451653; h = (h ^ h >>> 13) * 1274126177; return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const TP = LIGHT
      ? { met: [196, 178, 190], metD: [150, 128, 144], brk: [222, 196, 196], mor: [176, 150, 156], flo: [206, 186, 194], cei: [232, 220, 226], dark: [90, 70, 92] }
      : { met: [58, 52, 92], metD: [30, 26, 54], brk: [74, 42, 84], mor: [24, 16, 34], flo: [42, 38, 66], cei: [30, 28, 52], dark: [12, 10, 26] };
    const texPx = [], texEm = [], LUT = [];
    const paint = (i, fn) => {
      const px = new Uint32Array(TS * TS), em = new Uint8Array(TS * TS);
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const [r, g, b, e] = fn(x, y); px[y * TS + x] = pack(cl(r), cl(g), cl(b)); em[y * TS + x] = e ? 1 : 0; }
      texPx[i] = px; texEm[i] = em; bake(i);
    };
    const bake = i => {
      const px = texPx[i], em = texEm[i], out = LUT[i] || (LUT[i] = new Uint32Array(TS * TS * NL));
      for (let l = 0; l < NL; l++) {
        const f = Math.min(1.15, l / (NL - 1) * 1.15);
        for (let k = 0; k < TS * TS; k++) {
          const c = px[k], ff = em[k] ? Math.max(f, 1) : f;
          const r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255;
          out[l * TS * TS + k] = pack(cl(FOG[0] + (r - FOG[0]) * ff), cl(FOG[1] + (g - FOG[1]) * ff), cl(FOG[2] + (b - FOG[2]) * ff));
        }
      }
    };
    const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const panel = (x, y, s = 16) => { const u = x % s, v = y % s; return u === 0 || v === 0 ? .55 : u === s - 1 || v === s - 1 ? .75 : u === 1 || v === 1 ? 1.25 : 1; };
    const TX = { tech: 0, brick: 1, neon: 2, screen: 3, grass: 4, cube: 5, exit: 6, exitOn: 7, door: 8, doorK: 9, doorQ: 10, doorY: 11, floor: 12, ceil: 13, turf: 14, jamb: 15, ceilLit: 16 };
    paint(TX.tech, (x, y) => {
      const k = panel(x, y) * (.9 + hash(x, y) * .15), rv = (x % 16 === 3 || x % 16 === 12) && (y % 16 === 3 || y % 16 === 12);
      if (y === 24 || y === 25) return x % 16 > 2 && x % 16 < 14 ? [...(y === 24 ? CY : sh(CY, .6)), 1] : sh(TP.metD, 1);
      return rv ? sh(TP.met, 1.6) : sh(TP.met, k);
    });
    paint(TX.brick, (x, y) => {
      const row = y >> 3, bx = (x + (row % 2) * 8) % 16;
      if (y % 8 === 7 || bx === 15) return TP.mor;
      const n = .85 + hash(x >> 1, y >> 1, 3) * .25 + (y % 8 === 0 ? .15 : 0);
      return sh(TP.brk, n);
    });
    paint(TX.neon, (x, y) => {
      const k = panel(x, y, 32);
      const line = (x === 6 && y > 4 && y < 20) || (y === 20 && x >= 6 && x < 22) || (x === 22 && y > 20 && y < 28) || (y === 10 && x > 14 && x < 28) || (x === 14 && y > 10 && y < 16);
      const dot = (x === 6 && y === 4) || (x === 28 && y === 10) || (x === 22 && y === 28);
      if (dot) return [255, 255, 255, 1];
      if (line) return [...(y < 16 ? CY : VI), 1];
      return sh(TP.metD, k * (.9 + hash(x, y, 5) * .1));
    });
    paint(TX.grass, (x, y) => {
      const X = x >> 1, Y = y >> 1, n = hash(X, Y, 9);
      const top = Y < 3 || (Y === 3 && n > .45) || (Y === 4 && n > .8);
      if (top) return [[96, 160, 60], [120, 186, 70], [84, 140, 52]][n * 3 | 0];
      return [[134, 96, 66], [150, 108, 74], [112, 80, 54], [96, 96, 96]][n * 4 | 0];
    });
    paint(TX.cube, (x, y) => {
      const k = panel(x, y, 32), cx2 = x - 15.5, cy2 = y - 15.5;
      if (Math.abs(cx2) < 9 && Math.abs(cy2) < 9) {
        if (Math.abs(cx2) > 7.5 || Math.abs(cy2) > 7.5) return [255, 255, 255, 1];
        const t = (x + y - 14) / 20, c = [CY[0] + (VI[0] - CY[0]) * t, CY[1] + (VI[1] - CY[1]) * t, CY[2] + (VI[2] - CY[2]) * t];
        if ((y === 13 || y === 14) && (x === 12 || x === 13 || x === 18 || x === 19)) return [20, 16, 40, 1];
        if (y === 19 && x > 11 && x < 20) return [20, 16, 40, 1];
        return [...c, 1];
      }
      return sh(TP.metD, k);
    });
    const exitTex = on => (x, y) => {
      const k = panel(x, y, 32);
      if (x > 8 && x < 23 && y > 6 && y < 26) {
        if (x === 9 || x === 22 || y === 7 || y === 25) return sh(TP.met, 1.4);
        if (y > 9 && y < 14 && x > 10 && x < 21) { const L = 'EXIT'; const cxl = (x - 11) >> 2, gx = (x - 11) % 4, gy = y - 10; const m = { E: [7, 4, 7, 4, 7], X: [5, 2, 5, 5, 5], I: [2, 2, 2, 2, 2], T: [7, 2, 2, 2, 2] }[L[cxl]]; return m && gx < 3 && (m[gy] >> (2 - gx)) & 1 ? [...(on ? GR : PK), 1] : [20, 16, 30]; }
        const lev = on ? y > 15 && y < 24 && Math.abs(x - 16 - (24 - y) * .5) < 1.2 : y > 15 && y < 24 && Math.abs(x - 16 + (24 - y) * .5) < 1.2;
        if (lev) return [230, 230, 240];
        if (y === 22 && (x === 12 || x === 20)) return [...(on ? GR : [255, 80, 80]), 1];
        return sh(TP.dark, 1.2);
      }
      return sh(TP.met, k * .85);
    };
    paint(TX.exit, exitTex(false)); paint(TX.exitOn, exitTex(true));
    const doorTex = col => (x, y) => {
      if (y > 27) return ((x + y) >> 2) % 2 ? [255, 200, 40] : [24, 20, 30];
      if (x === 15 || x === 16) return sh(TP.metD, .8);
      if (col && y > 3 && y < 7) return [...col, 1];
      if (y > 8 && y < 15 && x > 11 && x < 20 && x !== 15 && x !== 16) return [...sh(col || CY, .35), 0];
      return sh(TP.met, panel(x, y, 8) * 1.1);
    };
    paint(TX.door, doorTex(null)); paint(TX.doorK, doorTex(CY)); paint(TX.doorQ, doorTex(PK)); paint(TX.doorY, doorTex(GO));
    paint(TX.floor, (x, y) => { const k = panel(x, y, 16) * (.85 + hash(x, y, 7) * .2); return (x % 16 === 8 && y % 16 === 8) ? sh(VI, .6) : sh(TP.flo, k); });
    paint(TX.ceil, (x, y) => sh(TP.cei, panel(x, y, 16) * (.9 + hash(x, y, 8) * .1)));
    paint(TX.ceilLit, (x, y) => (x > 6 && x < 26 && y > 12 && y < 20) ? (LIGHT ? [255, 250, 240, 1] : [220, 240, 255, 1]) : sh(TP.cei, panel(x, y, 32)));
    paint(TX.turf, (x, y) => { const n = hash(x >> 1, y >> 1, 11); if (n > .965) return [255, 168, 200]; return LIGHT ? [170 + n * 30, 200 + n * 30, 150] : [40 + n * 30, 70 + n * 40, 52 + n * 20]; });
    paint(TX.jamb, (x, y) => sh(TP.metD, x % 8 === 0 ? .6 : 1.1 - (x % 8) * .03));
    // écran : le jeu de la vie du site, qui tourne en vrai sur les terminaux
    const LW = 24, LH = 18; let life = new Uint8Array(LW * LH).map(() => Math.random() < .3 ? 1 : 0);
    const screenTex = () => paint(TX.screen, (x, y) => {
      if (x < 4 || x > 27 || y < 5 || y > 22) return sh(TP.met, panel(x, y, 32) * .9);
      const v = life[(y - 5) * LW + (x - 4)];
      return v ? [...(LIGHT ? PK : GR), 1] : (y % 2 ? [6, 18, 22, 1] : [10, 26, 30, 1]);
    });
    const lifeStep = () => {
      const n = new Uint8Array(LW * LH); let p = 0;
      for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { let c = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) c += life[((y + j + LH) % LH) * LW + (x + i + LW) % LW]; const v = c === 3 || (c === 2 && life[y * LW + x]) ? 1 : 0; n[y * LW + x] = v; p += v; }
      life = p < 20 ? n.map(() => Math.random() < .3 ? 1 : 0) : n;
    };
    screenTex();
    const WALLTEX = { '#': TX.tech, B: TX.brick, N: TX.neon, T: TX.screen, M: TX.grass, C: TX.cube, E: TX.exit, D: TX.door, '!': TX.doorK, '@': TX.doorQ, $: TX.doorY, s: TX.tech, m: TX.brick };

    // ciel des cours extérieures : dégradé synthwave, soleil rayé et étoiles (rappel du mini-jeu Dash)
    const SKW = 1024, SKH = 128, sky = new Uint32Array(SKW * SKH);
    for (let y = 0; y < SKH; y++) for (let x = 0; x < SKW; x++) {
      const t = y / SKH, top = LIGHT ? [255, 240, 246] : [10, 6, 30], bot = LIGHT ? [248, 196, 214] : [70, 20, 90];
      let c = [top[0] + (bot[0] - top[0]) * t, top[1] + (bot[1] - top[1]) * t, top[2] + (bot[2] - top[2]) * t];
      const dx = ((x - 300 + SKW) % SKW) - 0, d = Math.hypot(Math.min(dx, SKW - dx), (y - 100) * 1.1);
      if (d < 46 && !(y > 92 && (y % 6) < (y - 88) / 8)) { const k = (y - 54) / 46; c = [255, 226 - k * 120, 122 - k * 20]; }
      else if (!LIGHT && hash(x, y, 21) > .995) c = [255, 255, 255];
      const m = 106 + Math.sin(x / SKW * Math.PI * 8) * 8 + Math.sin(x / SKW * Math.PI * 22) * 5;
      if (y > m) c = LIGHT ? [226, 170, 196] : [30, 12, 50];
      sky[y * SKW + x] = pack(c[0], c[1], c[2]);
    }

    /* ---------- sprites dessinés au canvas puis lus en pixels (un pixel très lumineux reste allumé dans le noir) ---------- */
    const spr = (w, h, fn, ol) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); fn(g, w, h);
      const d = g.getImageData(0, 0, w, h).data; let px = new Uint32Array(w * h); const em = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 110) { px[i] = pack(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); em[i] = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 236 ? 1 : 0; }
      // contour d'un pixel sombre : la silhouette se lit même sur un mur chargé, comme les sprites de Doom
      if (ol) {
        const o = new Uint32Array(px), D = pack(14, 6, 26);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!px[i] && ((x && px[i - 1]) || (x < w - 1 && px[i + 1]) || (y && px[i - w]) || (y < h - 1 && px[i + w]))) o[i] = D; }
        px = o;
      }
      return { w, h, px, em };
    };
    // un monstre : dessiné une fois sur un canevas, avec son contour ; ab ajoute un décalage rose et cyan (glitch)
    const mon = (w, h, fn, ab) => spr(w + 2, h, g => {
      const t = document.createElement('canvas'); t.width = w; t.height = h; fn(t.getContext('2d'), w, h);
      if (ab) for (const [dx, col] of [[-1, '#ff3d9a'], [1, '#3de8ff']]) {
        const k = document.createElement('canvas'); k.width = w; k.height = h; const kg = k.getContext('2d');
        kg.drawImage(t, 0, 0); kg.globalCompositeOperation = 'source-in'; kg.fillStyle = col; kg.fillRect(0, 0, w, h);
        g.drawImage(k, 1 + dx, 0);
      }
      g.drawImage(t, 1, 0);
    }, true);
    const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    const lg = (g, x0, y0, x1, y1, a, b) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
    // glitch : soldat violet à visière cyan
    const glitch = (pose) => mon(40, 48, g => {
      const lean = pose === 'd1' ? .3 : pose === 'd2' ? 1.2 : 0;
      if (pose === 'd3') { g.fillStyle = '#3b2466'; g.fillRect(4, 38, 32, 8); g.fillStyle = '#6d3fc0'; g.fillRect(8, 36, 12, 5); g.fillRect(22, 39, 10, 4); g.fillStyle = '#5ee7ff'; g.fillRect(14, 37, 6, 2); g.fillStyle = '#ff6cd9'; [[6, 35], [26, 36], [33, 40], [18, 34]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); return; }
      g.translate(20, 46); g.rotate(lean); g.translate(-20, -46);
      const step = pose === 'w1' ? 3 : pose === 'w2' ? -3 : 0;
      g.fillStyle = '#24163f'; g.fillRect(12 + step, 32, 6, 14); g.fillRect(22 - step, 32, 6, 14);
      g.fillStyle = '#1a1030'; g.fillRect(11 + step, 44, 8, 3); g.fillRect(21 - step, 44, 8, 3);
      g.fillStyle = lg(g, 0, 14, 0, 34, '#8a55e6', '#3e2378'); g.beginPath(); g.moveTo(9, 16); g.lineTo(31, 16); g.lineTo(28, 34); g.lineTo(12, 34); g.fill();
      g.fillStyle = '#b48cff'; g.fillRect(7, 15, 7, 6); g.fillRect(26, 15, 7, 6);
      g.fillStyle = '#ff6cd9'; g.fillRect(18, 22, 4, 4);
      g.fillStyle = '#4a2d8a'; g.fillRect(14, 4, 12, 12); g.fillStyle = '#2a1850'; g.fillRect(14, 13, 12, 3);
      g.fillStyle = pose === 'pain' ? '#ffffff' : '#5ee7ff'; g.fillRect(15, 8, 10, 3); g.fillStyle = '#ffffff'; g.fillRect(16, 8, 3, 1);
      const arm = pose === 'atk' ? -10 : 0;
      g.fillStyle = '#6d3fc0'; g.fillRect(6, 20 + arm * .2, 5, 12); g.fillRect(29, 20, 5, 12);
      g.fillStyle = '#2a2a3a'; g.fillRect(28, 26 + arm, 9, 4);
      if (pose === 'atk') { g.fillStyle = '#ffd34e'; g.beginPath(); g.arc(38, 18, 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(37, 17, 2, 2); }
    }, true);
    // sentinelle : œil flottant, rose, qui crache des boules d'énergie
    const sentinel = pose => mon(40, 40, g => {
      if (pose === 'd3') { g.fillStyle = '#7a1f5c'; g.beginPath(); g.ellipse(20, 35, 16, 4, 0, 0, 7); g.fill(); g.fillStyle = '#5ee7ff'; g.fillRect(17, 33, 5, 3); return; }
      const R = pose === 'd2' ? 12 : 15, cy = pose === 'd2' ? 26 : pose === 'd1' ? 22 : 20;
      g.fillStyle = '#c23d9a'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(20 + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(20 + Math.cos(a + .2) * (R + 5), cy + Math.sin(a + .2) * (R + 5)); g.lineTo(20 + Math.cos(a + .4) * R, cy + Math.sin(a + .4) * R); g.fill(); }
      const rg = g.createRadialGradient(15, cy - 5, 2, 20, cy, R); rg.addColorStop(0, '#ff9ce4'); rg.addColorStop(1, '#8a1f6a'); g.fillStyle = rg; g.beginPath(); g.arc(20, cy, R, 0, 7); g.fill();
      if (pose === 'd1' || pose === 'd2') { g.strokeStyle = '#2a0820'; g.lineWidth = 2; g.beginPath(); g.moveTo(10, cy - 6); g.lineTo(18, cy); g.lineTo(14, cy + 8); g.stroke(); }
      g.fillStyle = pose === 'pain' ? '#ffffff' : '#f4f0ff'; g.beginPath(); g.ellipse(20, cy, 8, 6.5, 0, 0, 7); g.fill();
      g.fillStyle = pose === 'atk' ? '#ffd34e' : '#5ee7ff'; g.beginPath(); g.arc(20, cy, 4, 0, 7); g.fill();
      g.fillStyle = '#0a0418'; g.fillRect(19, cy - 2, 2, 4);
      if (pose === 'atk') { g.fillStyle = '#fff6a0'; g.beginPath(); g.arc(20, cy + 11, 3, 0, 7); g.fill(); }
    });
    // planeur : le motif du jeu de la vie, cinq cubes lumineux qui changent de phase en avançant
    const GL = [[[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 1], [2, 1], [1, 2], [2, 2], [1, 3]], [[2, 1], [0, 2], [2, 2], [1, 3], [2, 3]], [[1, 1], [2, 2], [3, 2], [1, 3], [2, 3]]];
    const glider = pose => mon(40, 40, g => {
      const ph = pose === 'w1' ? 0 : pose === 'w2' ? 1 : pose === 'atk' ? 2 : 3;
      const cells = pose.startsWith('d') ? [[0, 3], [3, 3], [1, 3], [2, 3.4], [4, 3.2]].slice(0, pose === 'd3' ? 3 : 5) : GL[ph];
      for (const [x, y] of cells) {
        const X = 2 + x * 9, Y = 2 + y * 9;
        g.fillStyle = pose === 'pain' ? '#ffffff' : '#2fb37a'; g.fillRect(X, Y, 9, 9);
        g.fillStyle = '#7dffb2'; g.fillRect(X, Y, 9, 2); g.fillRect(X, Y, 2, 9);
        g.fillStyle = '#ffffff'; g.fillRect(X + 3, Y + 3, 3, 3);
      }
    });
    // bloc : le cube du site devenu méchant, qui chauffe et crache des braises
    const bloc = pose => mon(48, 52, g => {
      if (pose === 'd3') { for (let k = 0; k < 14; k++) { g.fillStyle = k % 3 ? '#6d5bff' : '#ff8a3d'; g.fillRect(4 + (k * 13) % 40, 40 + (k * 7) % 10, 6, 6); } return; }
      const sink = pose === 'd2' ? 14 : pose === 'd1' ? 5 : 0, hot = pose === 'atk' || pose === 'd1' || pose === 'd2';
      g.fillStyle = '#ffd34e'; g.beginPath(); g.moveTo(8, 12 + sink); g.lineTo(4, 2 + sink); g.lineTo(14, 10 + sink); g.fill(); g.beginPath(); g.moveTo(40, 12 + sink); g.lineTo(44, 2 + sink); g.lineTo(34, 10 + sink); g.fill();
      g.fillStyle = lg(g, 6, 10, 42, 50, hot ? '#ff8a3d' : '#5ee7ff', hot ? '#ff3d6c' : '#6d5bff'); g.fillRect(6, 10 + sink, 36, 38 - sink);
      g.strokeStyle = pose === 'pain' ? '#ffffff' : '#ece9ff'; g.lineWidth = 2; g.strokeRect(7, 11 + sink, 34, 36 - sink);
      g.fillStyle = '#120c33'; g.fillRect(12, 16 + sink, 24, 26 - sink);
      g.fillStyle = hot ? '#ffd34e' : '#ff6cd9'; g.beginPath(); g.moveTo(14, 20 + sink); g.lineTo(22, 24 + sink); g.lineTo(14, 26 + sink); g.fill(); g.beginPath(); g.moveTo(34, 20 + sink); g.lineTo(26, 24 + sink); g.lineTo(34, 26 + sink); g.fill();
      g.fillStyle = pose === 'atk' ? '#ff8a3d' : '#ece9ff'; g.fillRect(15, 32 + sink * .5, 18, pose === 'atk' ? 7 : 3);
      if (pose === 'atk') { g.fillStyle = '#fff6a0'; g.fillRect(19, 34, 10, 3); }
      g.fillStyle = '#ff8a3d'; [[3, 30], [44, 22], [41, 40], [2, 44]].forEach(([x, y]) => g.fillRect(x, y - sink * .3, 3, 3));
    });
    // le Bug : le boss, un insecte géant en aberration chromatique
    const bug = pose => mon(64, 64, g => {
      if (pose === 'd3') { g.fillStyle = '#3a1450'; g.fillRect(4, 52, 56, 10); g.fillStyle = '#ff6cd9'; for (let k = 0; k < 20; k++) g.fillRect((k * 23) % 60, 48 + (k * 5) % 12, 3, 3); return; }
      const sink = pose === 'd2' ? 16 : pose === 'd1' ? 6 : 0, st = pose === 'w1' ? 2 : pose === 'w2' ? -2 : 0;
      g.strokeStyle = '#2a1640'; g.lineWidth = 3;
      for (let k = 0; k < 3; k++) { const y = 34 + k * 8 + sink; g.beginPath(); g.moveTo(20, y); g.lineTo(6, y + 8 + (k % 2 ? st : -st)); g.lineTo(4, y + 18); g.stroke(); g.beginPath(); g.moveTo(44, y); g.lineTo(58, y + 8 + (k % 2 ? -st : st)); g.lineTo(60, y + 18); g.stroke(); }
      const body = (dx, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(32 + dx, 36 + sink, 18, 20 - sink * .4, 0, 0, 7); g.fill(); };
      body(-2, 'rgba(255,0,90,.8)'); body(2, 'rgba(0,220,255,.8)'); body(0, '#3a1f66');
      g.fillStyle = lg(g, 0, 20, 0, 56, '#8a4fe0', '#2a1250'); g.beginPath(); g.ellipse(32, 38 + sink, 14, 16 - sink * .4, 0, 0, 7); g.fill();
      g.strokeStyle = '#5ee7ff'; g.lineWidth = 1; g.beginPath(); g.moveTo(32, 24 + sink); g.lineTo(32, 54); g.stroke();
      g.fillStyle = '#2a1640'; g.beginPath(); g.ellipse(32, 18 + sink, 12, 9, 0, 0, 7); g.fill();
      const eye = pose === 'atk' ? '#ffd34e' : pose === 'pain' ? '#ffffff' : '#ff6cd9';
      g.fillStyle = eye; [[25, 16], [32, 13], [39, 16], [28, 21], [36, 21]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y + sink, 2.6, 0, 7); g.fill(); });
      g.strokeStyle = '#ffd34e'; g.lineWidth = 2; g.beginPath(); g.moveTo(26, 10 + sink); g.lineTo(18, 2); g.moveTo(38, 10 + sink); g.lineTo(46, 2); g.stroke();
      if (pose === 'atk') { g.fillStyle = '#fff6a0'; g.beginPath(); g.arc(32, 28, 5, 0, 7); g.fill(); }
    }, true);
    const FR_N = ['w1', 'w2', 'atk', 'pain', 'd1', 'd2', 'd3'];
    const mkSet = f => Object.fromEntries(FR_N.map(n => [n, f(n)]));
    const ESPR = [mkSet(glitch), mkSet(sentinel), mkSet(glider), mkSet(bloc), mkSet(bug)];
    const item = (w, h, fn) => spr(w, h, fn);
    const ISPR = {
      h: item(24, 18, g => { g.fillStyle = '#f4f0ff'; g.fillRect(2, 4, 20, 14); g.fillStyle = '#c9c2e8'; g.fillRect(2, 15, 20, 3); g.fillStyle = '#ff3d7f'; g.fillRect(10, 6, 4, 10); g.fillRect(7, 9, 10, 4); }),
      '+': item(16, 12, g => { g.fillStyle = '#f4f0ff'; g.fillRect(2, 2, 12, 10); g.fillStyle = '#ff3d7f'; g.fillRect(7, 3, 2, 8); g.fillRect(4, 6, 8, 2); }),
      a: item(28, 24, g => { g.fillStyle = '#1e8a9a'; g.beginPath(); g.moveTo(4, 4); g.lineTo(10, 2); g.lineTo(14, 6); g.lineTo(18, 2); g.lineTo(24, 4); g.lineTo(24, 22); g.lineTo(4, 22); g.fill(); g.fillStyle = '#5ee7ff'; g.fillRect(6, 10, 16, 3); g.fillRect(12, 14, 4, 6); g.fillStyle = '#ffffff'; g.fillRect(12, 10, 4, 3); }),
      c: item(16, 10, g => { g.fillStyle = '#8a6a20'; g.fillRect(2, 2, 12, 8); g.fillStyle = '#ffd34e'; g.fillRect(3, 3, 10, 2); }),
      e: item(20, 12, g => { g.fillStyle = '#5a1d2a'; g.fillRect(1, 3, 18, 9); g.fillStyle = '#ff4d6d'; for (let k = 0; k < 4; k++) g.fillRect(3 + k * 4, 0, 3, 6); g.fillStyle = '#ffd34e'; for (let k = 0; k < 4; k++) g.fillRect(3 + k * 4, 5, 3, 1); }),
      l: item(18, 14, g => { g.fillStyle = '#20304a'; g.fillRect(2, 2, 14, 12); g.fillStyle = '#5ee7ff'; g.fillRect(4, 4, 10, 3); g.fillStyle = '#ffffff'; g.fillRect(5, 4, 3, 2); g.fillStyle = '#7dffb2'; g.fillRect(4, 9, 10, 3); }),
      S: item(40, 12, g => { g.fillStyle = '#2a2638'; g.fillRect(0, 3, 30, 4); g.fillRect(0, 7, 30, 2); g.fillStyle = '#6d4a2a'; g.fillRect(26, 4, 14, 7); g.fillStyle = '#b06cff'; g.fillRect(10, 8, 8, 3); g.fillStyle = '#ece9ff'; g.fillRect(0, 3, 30, 1); }),
      P: item(40, 14, g => { g.fillStyle = '#2a2a4a'; g.fillRect(2, 4, 34, 7); g.fillStyle = '#5ee7ff'; for (let k = 0; k < 5; k++) g.fillRect(8 + k * 5, 5, 2, 5); g.fillStyle = '#ffffff'; g.fillRect(0, 6, 4, 3); g.fillStyle = '#6d5bff'; g.fillRect(26, 10, 8, 4); }),
      o: item(22, 30, g => { g.fillStyle = lg(g, 2, 0, 20, 0, '#3a3a52', '#14141e'); g.fillRect(2, 2, 18, 28); g.fillStyle = '#5a5a7a'; g.fillRect(2, 2, 18, 2); g.fillRect(2, 14, 18, 2); g.fillRect(2, 27, 18, 2); g.fillStyle = '#7dffb2'; g.fillRect(4, 5, 14, 3); g.fillStyle = '#eaffef'; g.fillRect(6, 6, 6, 1); }),
      L: item(16, 60, g => { g.fillStyle = '#2a2640'; g.fillRect(6, 14, 4, 44); g.fillRect(2, 56, 12, 4); g.fillStyle = LIGHT ? '#ffe9b0' : '#e0f7ff'; g.beginPath(); g.arc(8, 8, 7, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(8, 8, 4, 0, 7); g.fill(); }),
      j: item(24, 64, g => { g.fillStyle = lg(g, 0, 0, 24, 0, '#4a4478', '#1a1636'); g.fillRect(4, 4, 16, 58); g.fillStyle = '#6d5bff'; g.fillRect(2, 0, 20, 6); g.fillRect(2, 58, 20, 6); g.fillStyle = '#5ee7ff'; g.fillRect(11, 10, 2, 44); g.fillStyle = '#ffffff'; g.fillRect(11, 12, 2, 4); }),
      t: item(56, 72, g => { g.fillStyle = '#4a2a2a'; g.fillRect(25, 34, 6, 38); g.fillRect(20, 44, 6, 3); g.fillRect(30, 40, 8, 3); for (let k = 0; k < 70; k++) { const a = hash(k, 1, 31) * 7, r = hash(k, 2, 31) * 22; g.fillStyle = ['#f7a1c4', '#ffc4dc', '#ec7fa6', '#ffffff'][k % 4]; g.beginPath(); g.arc(28 + Math.cos(a) * r, 24 + Math.sin(a) * r * .7, 3 + hash(k, 3, 31) * 3, 0, 7); g.fill(); } }),
      ball: item(16, 16, g => { const rg = g.createRadialGradient(8, 8, 1, 8, 8, 8); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.4, '#ffd34e'); rg.addColorStop(1, 'rgba(255,108,217,0)'); g.fillStyle = rg; g.fillRect(0, 0, 16, 16); }),
      plasma: item(16, 16, g => { const rg = g.createRadialGradient(8, 8, 1, 8, 8, 8); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.45, '#5ee7ff'); rg.addColorStop(1, 'rgba(109,91,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 16, 16); }),
      puff: item(10, 10, g => { g.fillStyle = '#ffffff'; g.fillRect(3, 3, 4, 4); g.fillStyle = '#ffd34e'; g.fillRect(1, 4, 8, 2); g.fillRect(4, 1, 2, 8); }),
    };
    const keyCard = c => item(14, 18, g => { g.fillStyle = css(c); g.fillRect(2, 2, 10, 15); g.fillStyle = '#ffffff'; g.fillRect(4, 4, 6, 3); g.fillStyle = '#14101e'; g.fillRect(4, 11, 6, 2); });
    ISPR.K = keyCard(CY); ISPR.Q = keyCard(PK); ISPR.Y = keyCard(GO);
    const GIB = ['#b48cff', '#5ee7ff', '#ff6cd9', '#7dffb2', '#ff8a3d', '#ffd34e'].map(c => item(4, 4, g => { g.fillStyle = c; g.fillRect(0, 0, 4, 4); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 2, 2); }));
    const BOOM = [0, 1, 2].map(k => item(40, 40, g => { const R = 8 + k * 7; const rg = g.createRadialGradient(20, 20, 1, 20, 20, R); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.35, k < 2 ? '#ffd34e' : '#ff8a3d'); rg.addColorStop(.8, '#ff3d7f'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 40, 40); }));
    // taille dans le monde (hauteur en murs) et altitude des objets
    const ISZ = { h: .28, '+': .2, a: .38, c: .16, e: .2, l: .22, S: .2, P: .22, K: .26, Q: .26, Y: .26, o: .55, L: 1, j: 1, t: 1.3, ball: .3, plasma: .3, puff: .16 };
    ISZ.gib = .028;
    const ESZ = [.82, .6, .5, 1.05, 1.55], EZ = [0, .3, 0, 0, 0];

    /* ---------- état du niveau ---------- */
    const WEP = [
      { ammo: null, rate: .42, dmg: [10, 20], n: 1, sp: 0, range: 1.2 },
      { ammo: 'bul', rate: .3, dmg: [8, 14], n: 1, sp: .015 },
      { ammo: 'shl', rate: .85, dmg: [6, 10], n: 7, sp: .085 },
      { ammo: 'cel', rate: .09, dmg: [8, 12], n: 1, sp: .02, proj: true },
    ];
    const EN = [
      { hp: 25, sp: 1.6, r: .3, melee: 8, shot: 'hit', cool: 1.6 },
      { hp: 45, sp: 1.25, r: .3, shot: 'ball', dmg: 12, cool: 1.8, keep: 3.5 },
      { hp: 14, sp: 3.3, r: .25, melee: 6 },
      { hp: 150, sp: 1.1, r: .4, melee: 22, shot: 'ball', dmg: 20, cool: 2.4 },
      { hp: 1300, sp: 1.0, r: .6, melee: 30, shot: 'triple', dmg: 18, cool: 1.5 },
    ];
    let run;
    try { run = JSON.parse(localStorage.getItem('doom.run')); } catch { }
    if (!run?.level) run = { level: 1, seed: 1 + (Math.random() * 1e9 | 0) };
    const freshInv = () => ({ hp: 100, armor: 0, ammo: { bul: 50, shl: 0, cel: 0 }, wep: [1, 1, 0, 0], cur: 1 });
    run.inv ??= freshInv();
    const save = () => localStorage.setItem('doom.run', JSON.stringify(run));

    let MW, MH, map, doors, pushes, things, mons, projs, fx, light, lightC, seen, flow, flowT, p, inv, keysGot, stats, msgs, state, stateT, levelT, god = false, exitOn = false, cheat = '', auto = false;
    let hitT = 0, killHit = false, dmgAcc = 0, streak = 0, streakT = 0, stopT = 0;
    let fireT = 0, wepAnim = 0, wepSwap = 0, bob = 0, flash = 0, hurtA = 0, pickA = 0, faceLook = 0, faceT = 0, faceMood = '', pushT = 0, pushCell = -1, lastNeed = 0, lifeT = 0, boss = null, buzz = 0;
    const idx = (x, y) => y * MW + x;
    const ch = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? ' ' : map[idx(x, y)];

    const load = () => {
      const rows = core.levelRows(run.level, run.seed);
      MH = rows.length; MW = Math.max(...rows.map(r => r.length));
      map = []; doors = new Map(); pushes = new Map(); things = []; mons = []; projs = []; fx = [];
      inv = JSON.parse(JSON.stringify(run.inv)); keysGot = new Set(); msgs = []; boss = null; exitOn = false;
      stats = { kills: 0, items: 0, secrets: 0, tk: 0, ti: 0, ts: 0 };
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
        let c = rows[y][x] ?? ' ';
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => rows[y + b]?.[x + a] === ',');
        const fl = near ? ',' : '.';
        if (c === 'X') { p = { x: x + .5, y: y + .5, a: 0 }; c = fl; }
        else if (MON.includes(c)) { const k = MON.indexOf(c), e = { k, x: x + .5, y: y + .5, hp: EN[k].hp, st: 'idle', t: 0, cool: 1 + Math.random(), anim: Math.random() * 4, deadT: 0, pain: 0 }; mons.push(e); if (k === 4) boss = e; stats.tk++; c = fl; }
        else if (ITEM.includes(c) || DECO.includes(c)) { things.push({ t: c, x: x + .5, y: y + .5, hp: c === 'o' ? 20 : 0 }); if ('h+aSPKQYcel'.includes(c) && !'cel'.includes(c)) stats.ti++; c = fl; }
        if (DOORS.includes(c)) doors.set(idx(x, y), { x, y, o: 0, st: 0, t: 0, key: { '!': 'K', '@': 'Q', $: 'Y' }[c] || null, h: WALL.includes(rows[y][x - 1] ?? ' ') || DOORS.includes(rows[y][x - 1] ?? ' ') });
        if (PUSH.includes(c)) { pushes.set(idx(x, y), { x, y, look: c === 'm' ? 'B' : '#', p: 0, dx: 0, dy: 0, mv: false }); stats.ts++; }
        map.push(c);
      }
      // orientation de départ : vers la première case libre
      for (const [a, ang] of [[[1, 0], 0], [[0, 1], Math.PI / 2], [[-1, 0], Math.PI], [[0, -1], -Math.PI / 2]]) if (isFloorCh(ch((p.x | 0) + a[0], (p.y | 0) + a[1]))) { p.a = ang; break; }
      seen = new Uint8Array(MW * MH); flow = new Int16Array(MW * MH); flowT = 0;
      computeLight();
      state = 'play'; stateT = 0; levelT = 0; pushT = 0;
      title = 2.6;
    };
    let title = 0;
    const levelName = () => run.level <= 3 ? T.names[run.level - 1] : `${T.sector} ${run.level - 3}`;

    // lumière par case : pénombre de base, lampes, murs lumineux, dehors en plein jour ; lissée aux coins pour un dégradé doux
    const computeLight = () => {
      light = new Float32Array(MW * MH);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) light[idx(x, y)] = ch(x, y) === ',' ? .95 : .42;
      const add = (lx, ly, pw, rad) => {
        for (let y = Math.max(0, ly - rad | 0); y <= Math.min(MH - 1, ly + rad); y++) for (let x = Math.max(0, lx - rad | 0); x <= Math.min(MW - 1, lx + rad); x++) {
          const d = Math.hypot(x + .5 - lx, y + .5 - ly); if (d > rad) continue;
          if (!losGrid(lx, ly, x + .5, y + .5)) continue;
          light[idx(x, y)] += pw * (1 - d / rad);
        }
      };
      for (const t of things) if (t.t === 'L') add(t.x, t.y, .75, 5.5);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const c = ch(x, y); if (c === 'N' || c === 'T' || c === 'E' || c === 'C') for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isFloorCh(ch(x + a, y + b))) light[idx(x + a, y + b)] += .16; }
      lightC = new Float32Array((MW + 1) * (MH + 1));
      for (let y = 0; y <= MH; y++) for (let x = 0; x <= MW; x++) {
        let s = 0, n = 0;
        for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < MW && Y < MH && isFloorCh(ch(X, Y))) { s += light[idx(X, Y)]; n++; } }
        lightC[y * (MW + 1) + x] = n ? Math.min(1.3, s / n) : .3;
      }
    };
    const lightAt = (x, y) => {
      const X = Math.max(0, Math.min(MW - 1, x | 0)), Y = Math.max(0, Math.min(MH - 1, y | 0)), fx2 = x - X, fy2 = y - Y, w = MW + 1, o = Y * w + X;
      const a = lightC[o], b = lightC[o + 1], c = lightC[o + w], d = lightC[o + w + 1];
      return (a + (b - a) * fx2) * (1 - fy2) + (c + (d - c) * fx2) * fy2;
    };

    // solidité : murs, portes pas assez ouvertes, murs secrets, décor plein
    const solidCell = (x, y) => {
      const c = ch(x, y);
      if (c === '.' || c === ',') return false;
      if (DOORS.includes(c)) return doors.get(idx(x, y)).o < .85;
      return true;
    };
    const blocked = (x, y, r = .26) => {
      for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (solidCell(Math.floor(x + a), Math.floor(y + b))) return true;
      for (const t of things) if ((t.t === 'L' || t.t === 'j' || t.t === 't' || (t.t === 'o' && !t.dead)) && Math.abs(t.x - x) < .3 + r && Math.abs(t.y - y) < .3 + r) return true;
      return false;
    };
    const opaque = (x, y) => { const c = ch(x, y); if (c === '.' || c === ',') return false; if (DOORS.includes(c)) return doors.get(idx(x, y)).o < .5; return true; };
    function losGrid(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d * 4); for (let i = 1; i < n; i++) { const t = i / n; if (opaque(Math.floor(x0 + (x1 - x0) * t), Math.floor(y0 + (y1 - y0) * t))) return false; } return true; }

    const say = s => { msgs.unshift({ s, t: 3.2 }); msgs.length = Math.min(msgs.length, 3); };

    /* ---------- rendu 3D dans un petit tampon de pixels ---------- */
    let RW = 320, RH = 200, buf, img, off, octx, zbuf, skyU, F = 0, barH = 64;
    const sizeView = () => {
      barH = Math.round(Math.max(52, Math.min(96, A.H * .12)));
      const vw = A.W, vh = A.H - barH;
      RH = 200; RW = Math.max(160, Math.min(440, Math.round(RH * vw / vh)));
      off = document.createElement('canvas'); off.width = RW; off.height = RH; octx = off.getContext('2d');
      img = octx.createImageData(RW, RH); buf = new Uint32Array(img.data.buffer); zbuf = new Float32Array(RW); skyU = new Int32Array(RW);
    };
    sizeView();

    const castWall = (rx, ry, col) => {
      let mx = p.x | 0, my = p.y | 0;
      const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry), sx = rx < 0 ? -1 : 1, sy = ry < 0 ? -1 : 1;
      let sdx = (rx < 0 ? p.x - mx : mx + 1 - p.x) * ddx, sdy = (ry < 0 ? p.y - my : my + 1 - p.y) * ddy, side = 0, pmx = mx, pmy = my;
      for (let n = 0; n < 80; n++) {
        pmx = mx; pmy = my;
        if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; }
        if (mx < 0 || my < 0 || mx >= MW || my >= MH) return null;
        const c = map[idx(mx, my)];
        seen[idx(mx, my)] = 1;
        if (c === '.' || c === ',') continue;
        if (DOORS.includes(c)) {
          const d = doors.get(idx(mx, my));
          // porte : un panneau au milieu de la case, qui coulisse sur le côté
          if (d.h) { const t = (my + .5 - p.y) / ry, hx = p.x + t * rx; if ((hx | 0) === mx && hx - mx >= d.o) return { d: t, tex: WALLTEX[c], u: hx - mx - d.o, side: 1, lx: hx, ly: my + .5 - sy * .05 }; }
          else { const t = (mx + .5 - p.x) / rx, hy = p.y + t * ry; if ((hy | 0) === my && hy - my >= d.o) return { d: t, tex: WALLTEX[c], u: hy - my - d.o, side: 0, lx: mx + .5 - sx * .05, ly: hy }; }
          continue;
        }
        const pw = pushes.get(idx(mx, my));
        if (pw && pw.mv) {
          if (pw.dx) { const fx2 = pw.dx > 0 ? mx + pw.p : mx + 1 - pw.p, t = (fx2 - p.x) / rx, hy = p.y + t * ry; if ((hy | 0) === my && t > 0) return { d: t, tex: WALLTEX[pw.look], u: hy - my, side: 0, lx: fx2 - sx * .05, ly: hy }; }
          else { const fy2 = pw.dy > 0 ? my + pw.p : my + 1 - pw.p, t = (fy2 - p.y) / ry, hx = p.x + t * rx; if ((hx | 0) === mx && t > 0) return { d: t, tex: WALLTEX[pw.look], u: hx - mx, side: 1, lx: hx, ly: fy2 - sy * .05 }; }
          continue;
        }
        const pd = side ? sdy - ddy : sdx - ddx;
        let u = side ? p.x + pd * rx : p.y + pd * ry; u -= Math.floor(u);
        if ((side === 0 && rx < 0) || (side === 1 && ry > 0)) u = 1 - u;
        let tex = pw ? WALLTEX[pw.look] : WALLTEX[c] ?? TX.tech;
        if (c === 'E' && exitOn) tex = TX.exitOn;
        if (DOORS.includes(map[idx(pmx, pmy)])) tex = TX.jamb;
        return { d: pd, tex, u, side, lx: pmx + .5 + (mx - pmx) * .45, ly: pmy + .5 + (my - pmy) * .45 };
      }
      return null;
    };

    const render = () => {
      const dx = Math.cos(p.a), dy = Math.sin(p.a), pl = .66 * (RW / RH) / 1.6, plx = -dy * pl, ply = dx * pl;
      F = RW / (2 * pl);
      const hz = RH / 2 | 0, fl = flash;
      // sol et plafond projetés ligne par ligne, avec la lumière lissée des cases
      const lx0 = dx - plx, ly0 = dy - ply, lx1 = dx + plx, ly1 = dy + ply;
      const ang0 = Math.atan2(ly0, lx0); let dA = Math.atan2(ly1, lx1) - ang0; dA = Math.atan2(Math.sin(dA), Math.cos(dA));
      for (let x = 0; x < RW; x++) skyU[x] = ((((ang0 + dA * x / RW) / (Math.PI * 2)) * SKW) % SKW + SKW) % SKW | 0;
      for (let y = hz + 1; y < RH; y++) {
        const rd = F * .5 / (y - hz), stx = rd * (lx1 - lx0) / RW, sty = rd * (ly1 - ly0) / RW;
        let fx2 = p.x + rd * lx0, fy2 = p.y + rd * ly0;
        const att = Math.max(0, 1.3 - rd * .085), yc = RH - 1 - y, rowF = y * RW, rowC = yc * RW;
        const skyV = Math.min(SKH - 1, Math.max(0, (yc / hz) * SKH | 0));
        for (let x = 0; x < RW; x++, fx2 += stx, fy2 += sty) {
          const cxi = fx2 | 0, cyi = fy2 | 0;
          if (cxi < 0 || cyi < 0 || cxi >= MW || cyi >= MH) { buf[rowF + x] = buf[rowC + x] = 0xff000000; continue; }
          const c = map[cyi * MW + cxi], out = c === ',';
          let lv = (lightAt(fx2, fy2) * att + fl) * (NL - 1) | 0; if (lv > NL - 1) lv = NL - 1;
          const tu = (fx2 - cxi) * TS | 0, tv = (fy2 - cyi) * TS | 0, ti = tv * TS + tu, base = lv * TS * TS;
          buf[rowF + x] = LUT[out ? TX.turf : TX.floor][base + ti];
          if (out) buf[rowC + x] = sky[skyV * SKW + skyU[x]];
          else buf[rowC + x] = LUT[(cxi + cyi * 3) % 5 === 0 ? TX.ceilLit : TX.ceil][base + ti];
        }
      }
      // murs
      for (let col = 0; col < RW; col++) {
        const cam = 2 * col / RW - 1, rx = dx + plx * cam, ry = dy + ply * cam;
        const h = castWall(rx, ry, col);
        if (!h) { zbuf[col] = 1e9; continue; }
        const pd = Math.max(.02, h.d); zbuf[col] = pd;
        const lh = F / pd, top = hz - lh / 2, y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(RH, Math.ceil(hz + lh / 2));
        let lv = (lightAt(h.lx, h.ly) * Math.max(0, 1.3 - pd * .085) * (h.side ? .82 : 1) + fl) * (NL - 1) | 0; if (lv > NL - 1) lv = NL - 1; if (lv < 0) lv = 0;
        const lut = LUT[h.tex], tu = Math.min(TS - 1, h.u * TS | 0), base = lv * TS * TS + tu, st = TS / lh;
        let tv = (y0 - top) * st;
        for (let y = y0; y < y1; y++, tv += st) buf[y * RW + col] = lut[base + (Math.min(TS - 1, tv | 0) << 5)];
      }
      // sprites, du plus loin au plus proche
      const list = [];
      const addS = (x, y, s, size, z, full, flip) => { const ex = x - p.x, ey = y - p.y, inv2 = 1 / (plx * dy - dx * ply), tx = inv2 * (dy * ex - dx * ey), ty = inv2 * (-ply * ex + plx * ey); if (ty > .12) list.push({ s, tx, ty, size, z, full, x, y, flip }); };
      for (const t of things) { if (t.got) continue; if (t.t === 'o' && t.dead) continue; const pick = !'oLjt'.includes(t.t); addS(t.x, t.y, ISPR[t.t], ISZ[t.t], pick ? .04 + Math.sin(levelT * 3 + t.x * 2 + t.y) * .03 : 0, t.t === 'L' || pick); }
      for (const e of mons) {
        let fr;
        if (e.hp <= 0) fr = e.deadT < .15 ? 'd1' : e.deadT < .3 ? 'd2' : 'd3';
        else if (e.pain > 0) fr = 'pain';
        else if (e.atk > 0) fr = 'atk';
        else fr = e.st === 'idle' ? 'w1' : (e.anim | 0) % 2 ? 'w2' : 'w1';
        addS(e.x, e.y, ESPR[e.k][fr], ESZ[e.k], e.hp > 0 ? EZ[e.k] + (e.k === 1 ? Math.sin(e.anim * 2) * .04 : 0) : 0, false);
      }
      for (const q of projs) addS(q.x, q.y, ISPR[q.pl ? 'plasma' : 'ball'], ISZ.ball, .32, true);
      for (const f of fx) { if (f.t < 0) continue; // explosions en attente (mort du boss) : rien à dessiner avant leur tour
        if (f.gib !== undefined) { addS(f.x, f.y, GIB[f.gib], ISZ.gib, Math.max(0, f.z), true); continue; } addS(f.x, f.y, f.boom ? BOOM[Math.min(2, f.t / .12 | 0)] : ISPR.puff, f.boom ? 1.2 : .16, f.boom ? 0 : f.z ?? .45, true); }
      list.sort((a, b) => b.ty - a.ty);
      for (const o of list) {
        const s = o.s, hpx = F * o.size / o.ty, wpx = hpx * s.w / s.h, scx = RW / 2 * (1 + o.tx / o.ty) | 0;
        const bot = hz + F * .5 / o.ty - F * o.z / o.ty, top = bot - hpx, x0 = scx - wpx / 2;
        const xs = Math.max(0, Math.ceil(x0)), xe = Math.min(RW, Math.ceil(x0 + wpx)), ys = Math.max(0, Math.ceil(top)), ye = Math.min(RH, Math.ceil(bot));
        if (xs >= xe || ys >= ye) continue;
        let k = Math.min(1.15, lightAt(o.x, o.y) * Math.max(0, 1.3 - o.ty * .085) + fl);
        if (o.full) k = 1;
        const kx = s.w / wpx, ky = s.h / hpx;
        for (let x = xs; x < xe; x++) {
          if (o.ty >= zbuf[x]) continue;
          const sx2 = Math.min(s.w - 1, (x - x0) * kx | 0);
          for (let y = ys; y < ye; y++) {
            const si = Math.min(s.h - 1, (y - top) * ky | 0) * s.w + sx2, c = s.px[si];
            if (!c) continue;
            if (s.em[si] || k >= .999) { buf[y * RW + x] = c; continue; }
            const r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255;
            buf[y * RW + x] = pack(FOG[0] + (r - FOG[0]) * k, FOG[1] + (g - FOG[1]) * k, FOG[2] + (b - FOG[2]) * k);
          }
        }
      }
      octx.putImageData(img, 0, 0);
    };

    /* ---------- monstres : champ de distances jusqu'au joueur, recalculé régulièrement ---------- */
    const computeFlow = () => {
      flow.fill(-1);
      const q = new Int32Array(MW * MH); let h = 0, t = 0;
      const s0 = idx(p.x | 0, p.y | 0); flow[s0] = 0; q[t++] = s0;
      while (h < t) {
        const i = q[h++], x = i % MW, y = i / MW | 0;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + a, ny = y + b, j = idx(nx, ny), c = ch(nx, ny);
          if (flow[j] >= 0) continue;
          const ok = c === '.' || c === ',' || c === 'D' || (DOORS.includes(c) && doors.get(j).o > .85);
          if (!ok) continue;
          flow[j] = flow[i] + 1; q[t++] = j;
        }
      }
    };
    // bruit d'un tir : réveille les monstres à portée d'oreille, à travers les portes ouvertes seulement
    const alert = rad => {
      const d = new Int16Array(MW * MH).fill(-1), q = [idx(p.x | 0, p.y | 0)]; d[q[0]] = 0;
      while (q.length) { const i = q.shift(), x = i % MW, y = i / MW | 0; if (d[i] >= rad) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = idx(x + a, y + b); if (d[j] < 0 && !opaque(x + a, y + b)) { d[j] = d[i] + 1; q.push(j); } } }
      for (const e of mons) if (e.hp > 0 && e.st === 'idle' && d[idx(e.x | 0, e.y | 0)] >= 0) e.st = 'chase';
    };

    // volume selon la distance au joueur (un monstre, un objet ou une position x, y)
    const near = (x, y) => { if (typeof x === 'object') ({ x, y } = x); return Math.max(.12, 1 - Math.hypot(x - p.x, y - p.y) / 18); };
    const hurt = (n, fromX, fromY) => {
      if (god || state !== 'play') return;
      if (inv.armor > 0) { const a = Math.min(inv.armor, Math.round(n / 3)); inv.armor -= a; n -= a; }
      inv.hp -= n; hurtA = Math.min(.6, hurtA + n / 40); A.shake = Math.max(A.shake, .25);
      faceMood = 'ouch'; faceT = .5;
      if (fromX !== undefined) { let da = Math.atan2(fromY - p.y, fromX - p.x) - p.a; da = Math.atan2(Math.sin(da), Math.cos(da)); faceLook = da > .4 ? 1 : da < -.4 ? -1 : 0; }
      sfx('hurt', .5) || beep(90, .2, 'sawtooth', .08, 50);
      if (inv.hp <= 0) { inv.hp = 0; state = 'dead'; stateT = 0; document.exitPointerLock?.(); if (!sfx('dead', .6)) { beep(200, .8, 'sawtooth', .08, 30); noise(.6, .1, 300); } }
    };
    const killMon = e => {
      e.hp = 0; e.deadT = 0; stats.kills++;
      // éclats, série de victimes, arrêt sur image : chaque monstre tombé doit se sentir
      const gc = [[0, 1, 2], [2, 1, 5], [3, 1, 3], [4, 5, 1], [2, 1, 0]][e.k];
      for (let i = 0; i < (e.k === 4 ? 40 : 12); i++) { const a = Math.random() * 6.28, v = .8 + Math.random() * 2.2; fx.push({ gib: gc[i % 3], x: e.x, y: e.y, z: .3 + Math.random() * .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: .6 + Math.random() * 1.4, t: 0 }); }
      hitT = .25; killHit = true; stopT = e.k >= 3 ? .12 : .05;
      streak = streakT > 0 ? streak + 1 : 1; streakT = 2.2;
      if (streak > 1) { const words = FR ? ['', '', 'DOUBLÉ !', 'TRIPLÉ !', 'QUADRUPLÉ !'] : ['', '', 'DOUBLE!', 'TRIPLE!', 'QUAD!']; pop(words[streak] || (FR ? `CARNAGE ×${streak} !` : `MAYHEM ×${streak}!`), A.W / 2, (A.H - barH) * .3, css(streak > 3 ? PK : GO), 24 + Math.min(streak, 6) * 4); sfx('star', .45, 2 ** (Math.min(streak, 8) / 12)); }
      if (Math.random() < .2) things.push({ t: '+', x: e.x - .1, y: e.y + .1, drop: 1 });
      if (!sfx('mdie', .5 * near(e), [1.3, 1, 1.6, .8, .6][e.k])) { beep([300, 500, 900, 120, 80][e.k], .3, 'square', .05, 60); noise(.2, .06, 1200); }
      if (e.k === 0 && Math.random() < .5) things.push({ t: 'c', x: e.x, y: e.y, drop: 1 });
      if (e.k === 3) things.push({ t: 'e', x: e.x + .1, y: e.y, drop: 1 });
      if (e.k === 4) { say(FR ? 'Le Bug est corrigé !' : 'The Bug is fixed!'); exitOn = false; for (let k = 0; k < 6; k++) fx.push({ x: e.x + (Math.random() - .5), y: e.y + (Math.random() - .5), t: -k * .15, boom: 1 }); }
      faceMood = 'grin'; faceT = 1;
    };
    const damageMon = (e, n) => {
      if (e.hp <= 0) return;
      hitT = Math.max(hitT, .12); killHit = false; dmgAcc += n;
      e.hp -= n; e.st = 'chase';
      if (e.hp <= 0) return killMon(e);
      if (Math.random() < (e.k === 4 ? .08 : e.k === 3 ? .2 : .5)) { e.pain = .18; sfx('pain', .4 * near(e), 1.4 - e.k * .15) || beep(160 + e.k * 40, .08, 'square', .04); }
    };
    const explode = b => {
      b.dead = true; fx.push({ x: b.x, y: b.y, t: 0, boom: 1 }); A.shake = Math.max(A.shake, .5); flash = .25;
      if (!sfx('boom', .7 * near(b))) { noise(.6, .14, 200); beep(60, .5, 'sawtooth', .09, 30); }
      for (const e of mons) { const d = Math.hypot(e.x - b.x, e.y - b.y); if (d < 2.2 && losGrid(b.x, b.y, e.x, e.y)) damageMon(e, 90 * (1 - d / 2.2)); }
      const dp = Math.hypot(p.x - b.x, p.y - b.y); if (dp < 2.2 && losGrid(b.x, b.y, p.x, p.y)) hurt(60 * (1 - dp / 2.2) | 0, b.x, b.y);
      for (const o of things) if (o.t === 'o' && !o.dead && o !== b && Math.hypot(o.x - b.x, o.y - b.y) < 2) setTimeout(() => !o.dead && explode(o), 160);
    };
    // distance jusqu'au mur dans une direction (pour les tirs instantanés)
    const rayWall = (a, max = 40) => { const c = Math.cos(a), s = Math.sin(a); for (let d = 0; d < max; d += .05) if (opaque(Math.floor(p.x + c * d), Math.floor(p.y + s * d))) return d; return max; };
    const hitscan = (a, dmg, range = 40) => {
      const c = Math.cos(a), s = Math.sin(a), wd = Math.min(range, rayWall(a));
      let best = null, bd = wd;
      const test = (o, rad) => { const ex = o.x - p.x, ey = o.y - p.y, t = ex * c + ey * s; if (t <= 0 || t >= bd) return; if (Math.abs(ex * s - ey * c) < rad) { bd = t; best = o; } };
      for (const e of mons) if (e.hp > 0) test(e, EN[e.k].r + (touchOnly ? .1 : 0));
      for (const o of things) if (o.t === 'o' && !o.dead) test(o, .3);
      if (best?.k !== undefined) { damageMon(best, dmg); fx.push({ x: p.x + c * (bd - .1), y: p.y + s * (bd - .1), t: 0, z: .4 }); }
      else if (best) { best.hp -= dmg; if (best.hp <= 0) explode(best); }
      else if (wd < range) fx.push({ x: p.x + c * (wd - .05), y: p.y + s * (wd - .05), t: 0, z: .45 + (Math.random() - .5) * .1 });
      return best;
    };
    // cible sous le viseur (pour le tir automatique au doigt)
    const aimed = () => { const c = Math.cos(p.a), s = Math.sin(p.a), wd = rayWall(p.a); return mons.some(e => { if (e.hp <= 0) return false; const ex = e.x - p.x, ey = e.y - p.y, t = ex * c + ey * s; return t > 0 && t < wd && t < 14 && Math.abs(ex * s - ey * c) < EN[e.k].r + .15; }); };

    // nombre de dégâts qui saute du viseur après un tir
    const showDmg = () => { if (dmgAcc >= 1) pop(String(dmgAcc | 0), A.W / 2 + (Math.random() - .5) * 60, (A.H - barH) / 2 - 30, killHit ? css(PK) : '#ffffff', 14 + Math.min(14, dmgAcc / 6)); dmgAcc = 0; };
    const shoot = () => {
      if (state !== 'play' || fireT > 0 || wepSwap > 0) return;
      const w = WEP[inv.cur];
      if (w.ammo && inv.ammo[w.ammo] <= 0) { const nx = [3, 2, 1, 0].find(i => inv.wep[i] && (!WEP[i].ammo || inv.ammo[WEP[i].ammo] > 0)); if (nx !== inv.cur) { inv.cur = nx; wepSwap = .3; } return; }
      fireT = w.rate; wepAnim = 1;
      if (w.ammo) inv.ammo[w.ammo]--;
      if (inv.cur === 0) {
        const hit = hitscan(p.a, w.dmg[0] + Math.random() * (w.dmg[1] - w.dmg[0]), w.range);
        if (hit) { showDmg(); sfx('punch', .5) || noise(.08, .08, 800); A.shake = Math.max(A.shake, .15); }
        return;
      }
      flash = inv.cur === 3 ? .12 : .3; A.shake = Math.max(A.shake, inv.cur === 2 ? .35 : .12);
      if (inv.cur === 1 && !sfx('pistol', .4)) { beep(300, .1, 'square', .06, 90); noise(.1, .08, 1500); }
      if (inv.cur === 2 && !sfx('shotgun', .55)) { noise(.35, .16, 400); beep(80, .3, 'sawtooth', .08, 40); }
      if (inv.cur === 3) { sfx('plasma', .3) || beep(900, .09, 'sawtooth', .035, 300); projs.push({ x: p.x + Math.cos(p.a) * .3, y: p.y + Math.sin(p.a) * .3, vx: Math.cos(p.a) * 15, vy: Math.sin(p.a) * 15, dmg: 10 + Math.random() * 4, pl: 1 }); }
      else for (let i = 0; i < w.n; i++) hitscan(p.a + (Math.random() - .5) * 2 * w.sp, w.dmg[0] + Math.random() * (w.dmg[1] - w.dmg[0]));
      showDmg(); alert(14);
    };
    const giveAll = () => { inv.wep = [1, 1, 1, 1]; inv.ammo = { bul: 200, shl: 50, cel: 300 }; inv.armor = 200; keysGot = new Set(['K', 'Q', 'Y']); say(T.kfa); };

    // utiliser : porte, mur secret, interrupteur de sortie, dans la case juste devant
    const use = (cell) => {
      const x = cell % MW, y = cell / MW | 0, c = map[cell];
      if (DOORS.includes(c)) {
        const d = doors.get(cell);
        if (d.key && !keysGot.has(d.key)) { if (levelT - lastNeed > 1.2) { lastNeed = levelT; say(T.need(T.cols[d.key])); sfx('locked', .45) || beep(120, .2, 'square', .05); } return; }
        if (d.st === 0 || d.st === 3) { d.st = 1; if (!sfx('dooropen', .45 * near(d.x + .5, d.y + .5))) { noise(.5, .05, 300); beep(70, .4, 'triangle', .05, 110); } }
        return;
      }
      const pw = pushes.get(cell);
      if (pw && !pw.mv && !pw.done) {
        const ax = x + .5 - p.x, ay = y + .5 - p.y;
        if (Math.abs(ax) > Math.abs(ay)) { pw.dx = Math.sign(ax); pw.dy = 0; } else { pw.dx = 0; pw.dy = Math.sign(ay); }
        if (solidCell(x + pw.dx, y + pw.dy)) { pw.dx = pw.dy = 0; return; }
        pw.mv = true; pw.done = true; stats.secrets++; say(T.secret);
        if (!sfx('secret', .5)) { noise(1.2, .07, 150); beep(55, 1.2, 'sawtooth', .05, 45); }
        [523, 659, 784].forEach((f, i) => beep(f, .15, 'square', .04, 0, .3 + i * .1));
        return;
      }
      if (c === 'E' && !exitOn) {
        if (boss && boss.hp > 0) { if (levelT - lastNeed > 1.2) { lastNeed = levelT; say(T.boss); } return; }
        exitOn = true; if (!sfx('switch', .5)) { beep(440, .2, 'square', .05, 880); beep(880, .3, 'square', .05, 0, .15); } sfx('win', .45, 1, .25);
        state = 'done'; stateT = 0; document.exitPointerLock?.();
      }
    };
    const frontCell = () => { const c = Math.cos(p.a), s = Math.sin(p.a); for (let d = .2; d < 1.3; d += .1) { const x = Math.floor(p.x + c * d), y = Math.floor(p.y + s * d); if (!(ch(x, y) === '.' || ch(x, y) === ',')) return idx(x, y); } return -1; };

    const nextLevel = () => { run.level++; run.seed = 1 + (Math.random() * 1e9 | 0); run.inv = { hp: inv.hp, armor: inv.armor, ammo: { ...inv.ammo }, wep: [...inv.wep], cur: inv.cur }; save(); load(); };
    const restartLevel = () => { load(); };
    load();

    let stick = null, look = null;
    const onMouse = e => { if (document.pointerLockElement === A.cv) p.a += e.movementX * .0028; };
    addEventListener('mousemove', onMouse);
    const onWheel = e => { if (state === 'play') cycle(Math.sign(e.deltaY)); };
    addEventListener('wheel', onWheel, { passive: true });
    const cycle = d => { for (let k = 1; k <= 4; k++) { const i = (inv.cur + d * k + 8) % 4; if (inv.wep[i]) { if (i !== inv.cur) { inv.cur = i; wepSwap = .3; sfx('swap', .35) || beep(300, .05, 'square', .03); } return; } } };
    const select = i => { if (inv.wep[i] && i !== inv.cur) { inv.cur = i; wepSwap = .3; sfx('swap', .35) || beep(300, .05, 'square', .03); } };
    const proceed = () => { if (state === 'dead' && stateT > .8) restartLevel(); else if (state === 'done' && stateT > 1.2) nextLevel(); };

    /* ---------- dessin de l'arme en pixels, à basse résolution ---------- */
    const WC = document.createElement('canvas'); WC.width = 160; WC.height = 100; const wg = WC.getContext('2d');
    const drawWeapon = () => {
      wg.clearRect(0, 0, 160, 100);
      const k = wepAnim, bx = 80 + Math.sin(bob) * 6, by = 100 + Math.abs(Math.cos(bob)) * 4 + wepSwap * 120 + k * 6;
      wg.save(); wg.translate(bx | 0, by | 0);
      const fl = k > .7 && inv.cur > 0;
      const flashAt = (x, y, r, c) => { const rg = wg.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.35, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); wg.fillStyle = rg; wg.fillRect(x - r, y - r, r * 2, r * 2); };
      if (inv.cur === 0) {
        const pk = k > 0 ? Math.sin(k * Math.PI) * 26 : 0;
        wg.fillStyle = '#3a2466'; wg.fillRect(8 - pk * .3, -34 - pk, 30, 34 + pk);
        wg.fillStyle = '#6d3fc0'; wg.fillRect(6 - pk * .3, -50 - pk, 34, 20); wg.fillStyle = '#b48cff'; wg.fillRect(6 - pk * .3, -50 - pk, 34, 3);
        wg.fillStyle = '#5ee7ff'; for (let i = 0; i < 4; i++) wg.fillRect(9 + i * 8 - pk * .3, -46 - pk, 5, 3);
      } else if (inv.cur === 1) {
        if (fl) flashAt(0, -64, 20, '#ffd34e');
        wg.fillStyle = '#1e1a2e'; wg.fillRect(-9, -40, 18, 40); wg.fillStyle = '#3a3456'; wg.fillRect(-7, -62, 14, 26); wg.fillStyle = '#5e5688'; wg.fillRect(-7, -62, 14, 3);
        wg.fillStyle = '#5ee7ff'; wg.fillRect(-2, -58, 4, 16); wg.fillStyle = '#ffffff'; wg.fillRect(-1, -56, 2, 4);
        wg.fillStyle = '#b06cff'; wg.fillRect(-9, -36, 18, 4);
      } else if (inv.cur === 2) {
        if (fl) flashAt(0, -70, 30, '#ff8a3d');
        const pump = k > .3 && k < .7 ? 8 : 0;
        wg.fillStyle = '#4a2f1a'; wg.fillRect(-14, -30, 28, 30); wg.fillStyle = '#6d4a2a'; wg.fillRect(-14, -30, 28, 3);
        wg.fillStyle = '#26223a'; wg.fillRect(-11, -68, 10, 40); wg.fillRect(1, -68, 10, 40); wg.fillStyle = '#4a4470'; wg.fillRect(-11, -68, 10, 2); wg.fillRect(1, -68, 10, 2);
        wg.fillStyle = '#0a0812'; wg.fillRect(-8, -68, 4, 3); wg.fillRect(4, -68, 4, 3);
        wg.fillStyle = '#b06cff'; wg.fillRect(-13, -44 + pump, 26, 8); wg.fillStyle = '#d6b4ff'; wg.fillRect(-13, -44 + pump, 26, 2);
      } else {
        if (fl || k > .5) flashAt(0, -64, 18, '#5ee7ff');
        wg.fillStyle = '#1e1e3a'; wg.fillRect(-18, -36, 36, 36); wg.fillStyle = '#34345e'; wg.fillRect(-12, -64, 24, 32);
        for (let i = 0; i < 4; i++) { wg.fillStyle = (i + (levelT * 10 | 0)) % 4 === 0 ? '#ffffff' : '#5ee7ff'; wg.fillRect(-10, -58 + i * 6, 20, 3); }
        wg.fillStyle = '#6d5bff'; wg.fillRect(-18, -36, 36, 4);
      }
      wg.restore();
    };

    /* ---------- barre d'état du bas, façon Doom ---------- */
    const FACE_CR = (() => {
      let sd = 11; const rnd = () => hash(sd++, 5, 91), out = [];
      for (const [sx, sy] of [[0, 4], [15, 11], [6, 0], [11, 15]]) {
        const cells = [];
        const walk = (x, y, a, n) => { for (let i = 0; i < n; i++) { a += (rnd() - .5) * 1.1; x += Math.round(Math.cos(a)); y += Math.round(Math.sin(a)); if (x < 0 || y < 0 || x > 15 || y > 15) return; cells.push([x, y]); if (i > 1 && n > 4 && rnd() < .2) walk(x, y, a + (rnd() < .5 ? -1 : 1) * 1.1, n - i >> 1); } };
        walk(sx, sy, Math.atan2(7.5 - sy, 7.5 - sx), 10);
        out.push(cells);
      }
      return out;
    })();
    const drawFace = (x, y, s) => {
      // le cube du site : il s'abîme et chauffe quand la vie baisse
      const hp = inv.hp, dmg = hp > 80 ? 0 : hp > 60 ? 1 : hp > 40 ? 2 : hp > 20 ? 3 : 4;
      const hot = dmg / 4, c1 = god ? GO : [CY[0] + (255 - CY[0]) * hot, CY[1] + (138 - CY[1]) * hot, CY[2] + (61 - CY[2]) * hot];
      cx.save(); cx.translate(x, y);
      if (state === 'dead') cx.rotate(.3);
      const g = cx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); g.addColorStop(0, css(c1)); g.addColorStop(1, css(god ? [255, 255, 255] : VI));
      cx.fillStyle = g; cx.fillRect(-s / 2, -s / 2, s, s);
      cx.fillStyle = '#120c33'; cx.fillRect(-s * .36, -s * .36, s * .72, s * .72);
      const lk = faceT > 0 && faceMood === 'ouch' ? faceLook : Math.sin(levelT * .7) > .7 ? 1 : Math.sin(levelT * .7) < -.85 ? -1 : 0;
      cx.fillStyle = god ? '#ffd34e' : css(c1);
      const ex = lk * s * .06, ey = s * .14;
      if (state === 'dead') { cx.font = `700 ${s * .22}px ${PF}`; cx.textAlign = 'center'; cx.fillText('x  x', 0, -s * .02); }
      else if (faceMood === 'ouch' && faceT > 0) { cx.fillRect(-s * .22 + ex, -ey - s * .02, s * .14, s * .06); cx.fillRect(s * .08 + ex, -ey - s * .02, s * .14, s * .06); }
      else { cx.fillRect(-s * .22 + ex, -ey - s * .06, s * .12, s * .12); cx.fillRect(s * .1 + ex, -ey - s * .06, s * .12, s * .12); }
      if (state !== 'dead') {
        if (faceMood === 'grin' && faceT > 0) { cx.fillRect(-s * .2, s * .1, s * .4, s * .05); cx.fillRect(-s * .2, s * .04, s * .05, s * .08); cx.fillRect(s * .15, s * .04, s * .05, s * .08); }
        else if (faceMood === 'ouch' && faceT > 0) cx.fillRect(-s * .08, s * .06, s * .16, s * .12);
        else cx.fillRect(-s * .16, s * .12, s * .32, s * .05);
      }
      // fissures en pixels, comme celles de la pioche du site : une branche de plus par palier de vie perdu.
      // Sur le bord clair elles sont sombres ; dans l'écran du visage elles brillent, roses puis orange
      const u = s / 16, inner = (x, y) => x >= 2 && x <= 13 && y >= 2 && y <= 13;
      for (let L = 0; L < Math.min(dmg, 4); L++) for (const [x, y] of FACE_CR[L]) {
        const X = -s / 2 + x * u, Y = -s / 2 + y * u;
        if (inner(x, y)) { cx.fillStyle = dmg > 2 ? '#ff8a3d' : css(PK); cx.globalAlpha = .55 + Math.sin(levelT * 6 + x + y) * .25; cx.fillRect(X, Y, u, u); cx.globalAlpha = 1; }
        else { cx.fillStyle = '#0c0820'; cx.fillRect(X, Y, u, u); cx.fillStyle = 'rgba(255,255,255,.45)'; cx.fillRect(X + u * .6, Y + u * .6, u * .4, u * .4); }
      }
      if (dmg > 2) { cx.fillStyle = '#ff8a3d'; for (let i = 0; i < dmg * 2; i++) { const t2 = (levelT * 1.5 + i * .37) % 1; cx.globalAlpha = 1 - t2; cx.fillRect(-s / 2 + ((i * 37) % 10) / 10 * s, -s / 2 - t2 * s * .5, s * .06, s * .06); } cx.globalAlpha = 1; }
      cx.strokeStyle = '#ece9ff'; cx.lineWidth = Math.max(1.5, s / 22); cx.strokeRect(-s / 2, -s / 2, s, s);
      cx.restore();
    };
    let barPat = null;
    const WN = FR ? ['Poing', 'Pistolet', 'Fusil à pompe', 'Plasma'] : ['Fist', 'Pistol', 'Shotgun', 'Plasma'];
    // petites icônes en pixels pour la barre
    const ICON = { heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], shield: ['#######', '#######', '#######', '.#####.', '..###..', '...#...'], bul: ['..#..', '.###.', '.###.', '.###.', '#####', '#####'], shl: ['#####', '#####', '#####', '#####', '.###.', '.###.'], cel: ['#####', '#...#', '#####', '#...#', '#####', '.###.'] };
    const icon = (k, X, Y, z, col) => { cx.fillStyle = col; ICON[k].forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') cx.fillRect(X + i * z, Y + j * z, z, z); }); };
    const drawBar = () => {
      const W = A.W, H = A.H, y0 = H - barH, u = barH / 64;
      if (!barPat) {
        const c = document.createElement('canvas'); c.width = 8; c.height = 8; const g = c.getContext('2d');
        g.fillStyle = LIGHT ? '#e9d6dc' : '#17122e'; g.fillRect(0, 0, 8, 8); g.fillStyle = LIGHT ? '#dcc3cb' : '#211a40';
        [0, 2, 1, 3].forEach((v, i) => g.fillRect((i % 2) * 4 + v % 2 * 2, (i >> 1) * 4 + (v >> 1) * 2, 2, 2));
        barPat = cx.createPattern(c, 'repeat');
      }
      cx.fillStyle = barPat; cx.fillRect(0, y0, W, barH);
      const gr = cx.createLinearGradient(0, y0, W, y0); gr.addColorStop(0, css(CY)); gr.addColorStop(1, css(VI));
      cx.fillStyle = gr; cx.fillRect(0, y0, W, 3 * u);
      const ink = LIGHT ? '#3a2b29' : '#ece9ff', soft = LIGHT ? '#8f7a75' : '#a9a4d4', off2 = LIGHT ? 'rgba(58,43,41,.14)' : 'rgba(255,255,255,.08)';
      const cols = ['health', 'armor', 'face', 'weapon', 'keys'];
      const wts = { health: 1, armor: 1, face: .75, weapon: 1.5, keys: .75 };
      const tot = cols.reduce((s, c) => s + wts[c], 0);
      const lab = (s, X) => text(s.toUpperCase(), X, y0 + barH * .27, Math.max(9, 10 * u), soft, 'center');
      const num = (s, X, c) => text(s, X, y0 + barH * .66, 24 * u, c, 'left', LIGHT ? 0 : 8);
      const gauge = (X, w, v, c) => { const Y = y0 + barH * .78; cx.fillStyle = off2; cx.fillRect(X, Y, w, 5 * u); cx.fillStyle = c; cx.fillRect(X, Y, w * Math.max(0, Math.min(1, v)), 5 * u); };
      const low = Math.sin(levelT * 10) > 0;
      let x = 0;
      for (const c of cols) {
        const w = W * wts[c] / tot, m = x + w / 2;
        if (x > 0) { cx.fillStyle = LIGHT ? 'rgba(58,43,41,.15)' : 'rgba(0,0,0,.45)'; cx.fillRect(x, y0 + 8 * u, 2, barH - 14 * u); cx.fillStyle = LIGHT ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.08)'; cx.fillRect(x + 2, y0 + 8 * u, 1, barH - 14 * u); }
        if (c === 'health' || c === 'armor') {
          const hp = c === 'health', v = hp ? inv.hp : inv.armor, col = hp ? (v > 25 || low ? css(PK) : '#ff3d3d') : css(CY);
          const z = Math.max(2, 2.4 * u | 0), gw = Math.min(w * .7, 110 * u), gx = m - gw / 2;
          lab(hp ? T.health : T.armor, m);
          icon(hp ? 'heart' : 'shield', gx, y0 + barH * .4, z, col);
          num(String(v), gx + 8 * z, ink === '#3a2b29' ? col : col);
          gauge(gx, gw, v / (hp ? 100 : 200), col);
        }
        if (c === 'face') drawFace(m, y0 + barH * .52, Math.min(w * .72, barH * .76));
        if (c === 'weapon') {
          const wp = WEP[inv.cur], a = wp.ammo, n = a ? inv.ammo[a] : 0, z = Math.max(2, 2.4 * u | 0), gw = Math.min(w * .78, 170 * u), gx = m - gw / 2;
          lab(WN[inv.cur], m);
          const col = !a ? css(GO) : n === 0 ? '#ff3d3d' : n < 10 && low ? '#ff3d3d' : css(GO);
          if (a) icon(a, gx, y0 + barH * .4, z, col);
          num(a ? String(n) : '∞', gx + 7 * z, col);
          // les quatre armes : touche, case allumée si on l'a, cadre sur celle en main
          const bs = Math.min(14 * u, gw / 4 - 3), by = y0 + barH * .76;
          for (let i = 0; i < 4; i++) {
            const bx = gx + gw - (4 - i) * (bs + 3);
            cx.fillStyle = inv.wep[i] ? (i === inv.cur ? css(GO) : (LIGHT ? 'rgba(58,43,41,.35)' : 'rgba(255,255,255,.22)')) : off2;
            cx.fillRect(bx, by - bs * .5, bs, bs);
            text(String(i + 1), bx + bs / 2, by + bs * .32, Math.max(8, bs * .7), i === inv.cur ? '#14101e' : inv.wep[i] ? ink : soft, 'center');
          }
        }
        if (c === 'keys') {
          lab(T.keys, m);
          const cw = Math.min(w * .22, 14 * u), ch = cw * 1.4;
          ['K', 'Q', 'Y'].forEach((k, i) => { const X = m + (i - 1) * (cw + 5 * u) - cw / 2, Y = y0 + barH * .42, got = keysGot.has(k); cx.fillStyle = got ? css([CY, PK, GO][i]) : off2; cx.fillRect(X, Y, cw, ch); if (got) { cx.fillStyle = '#fff'; cx.fillRect(X + cw * .2, Y + ch * .15, cw * .6, ch * .2); cx.fillStyle = '#14101e'; cx.fillRect(X + cw * .2, Y + ch * .6, cw * .6, ch * .12); } else { cx.strokeStyle = css([CY, PK, GO][i], .5); cx.lineWidth = 1; cx.strokeRect(X + .5, Y + .5, cw - 1, ch - 1); } });
        }
        x += w;
      }
      A.barH = barH;
      return cols;
    };

    const drawAutomap = () => {
      const W = A.W, H = A.H - barH, s = Math.min(W / MW, H / MH) * .9, ox = (W - MW * s) / 2, oy = (H - MH * s) / 2;
      cx.fillStyle = LIGHT ? 'rgba(251,243,241,.92)' : 'rgba(7,6,26,.9)'; cx.fillRect(0, 0, W, H);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
        if (!seen[idx(x, y)] && !god) continue;
        const c = ch(x, y);
        if (c === '.' || c === ',') { cx.fillStyle = LIGHT ? 'rgba(236,127,166,.12)' : 'rgba(109,91,255,.14)'; cx.fillRect(ox + x * s, oy + y * s, s, s); continue; }
        if (c === ' ') continue;
        cx.fillStyle = DOORS.includes(c) ? css({ D: GO, '!': CY, '@': PK, $: GO }[c]) : c === 'E' ? css(GR) : LIGHT ? '#d96a97' : '#6d5bff';
        cx.fillRect(ox + x * s, oy + y * s, s, s);
      }
      cx.save(); cx.translate(ox + p.x * s, oy + p.y * s); cx.rotate(p.a); cx.fillStyle = LIGHT ? '#3a2b29' : '#fff';
      cx.beginPath(); cx.moveTo(s * .9, 0); cx.lineTo(-s * .5, -s * .5); cx.lineTo(-s * .5, s * .5); cx.fill(); cx.restore();
      text(levelName(), W / 2, 34, 18, LIGHT ? '#3a2b29' : '#fff');
    };

    let showMap = false;
    // accès de test (console)
    window.arcadeDoom.cur = { get p() { return p; }, get mons() { return mons; }, get inv() { return inv; }, get doors() { return doors; }, use, load, get run() { return run; }, damageMon, hurt, shoot };
    return {
      get barH() { return barH; },
      resize: () => { sizeView(); barPat = null; },
      key: k => {
        if (k.length === 1 && /[a-z]/.test(k)) {
          cheat = (cheat + k).slice(-6);
          if (cheat.endsWith('iddqd')) { god = !god; say(god ? T.god : T.godOff); if (god) inv.hp = 100; sfx('cheat', .5) || beep(660, .3, 'square', .05, 1320); }
          if (cheat.endsWith('idkfa')) { giveAll(); sfx('cheat', .5, 1.2) || beep(880, .3, 'square', .05, 1760); }
        }
        if (k === ' ' && state === 'play') shoot();
        if (k === 'enter') proceed();
        if (k === 'e' || k === 'f') { const c = frontCell(); if (c >= 0) use(c); }
        if (k === 'tab') showMap = !showMap;
        if ('1234'.includes(k) && k.length === 1) select(+k - 1);
      },
      tap: e => {
        if (state !== 'play') { proceed(); return; }
        if (e.clientY > A.H - barH) { cycle(1); return; }
        if (e.pointerType === 'mouse') { if (document.pointerLockElement !== A.cv) A.cv.requestPointerLock?.(); shoot(); return; }
        if (e.clientX < A.W / 2) stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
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
      cleanup: () => { removeEventListener('mousemove', onMouse); removeEventListener('wheel', onWheel); if (document.pointerLockElement === A.cv) document.exitPointerLock(); },
      update(dt) {
        A.fxUpdate(dt); mus.tick();
        if (stopT > 0) { stopT -= dt; dt *= .2; } // arrêt sur image quand un monstre tombe
        stateT += dt; title -= dt; fireT -= dt; wepAnim = Math.max(0, wepAnim - dt * 4); wepSwap = Math.max(0, wepSwap - dt * 2.5); flash = Math.max(0, flash - dt * 3); hurtA = Math.max(0, hurtA - dt * .8); pickA = Math.max(0, pickA - dt * 2); faceT -= dt;
        for (const m of msgs) m.t -= dt; msgs = msgs.filter(m => m.t > 0);
        if ((lifeT += dt) > .35 && !reduced) { lifeT = 0; lifeStep(); screenTex(); }
        if (state !== 'play') { if (state === 'dead') p.z = Math.min(.35, stateT * .5); return; }
        levelT += dt;
        // déplacements
        const f = (keys.has('z') || keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
        const st = (keys.has('d') ? 1 : 0) - (keys.has('q') || keys.has('a') ? 1 : 0);
        p.a += ((keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0)) * 2.8 * dt;
        let fw = f, sw = st;
        if (stick) { fw += Math.max(-1, Math.min(1, -stick.dy / 50)); sw += Math.max(-1, Math.min(1, stick.dx / 50)); }
        const len = Math.hypot(fw, sw); if (len > 1) { fw /= len; sw /= len; }
        const sp = (keys.has('shift') ? 5.2 : 3.8) * dt, ca = Math.cos(p.a), sa = Math.sin(p.a);
        const mx = (ca * fw - sa * sw) * sp, my = (sa * fw + ca * sw) * sp;
        const ox = p.x, oy = p.y;
        if (!blocked(p.x + mx, p.y)) p.x += mx;
        if (!blocked(p.x, p.y + my)) p.y += my;
        if (fw || sw) bob += dt * 10 * Math.hypot(fw, sw);
        // pousser contre une porte, un mur secret ou l'interrupteur : ça l'utilise (pratique au doigt)
        if (fw > .3 && Math.hypot(p.x - ox, p.y - oy) < sp * .3) {
          const c = frontCell();
          if (c >= 0 && c === pushCell) { pushT += dt; if (pushT > (DOORS.includes(map[c]) ? .05 : .35)) { use(c); pushT = -1; } } else { pushCell = c; pushT = 0; }
        } else pushT = 0;
        // l'interrupteur de sortie se déclenche dès qu'on arrive contre lui, sans touche à chercher
        { const qx = p.x | 0, qy = p.y | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (ch(qx + a, qy + b) === 'E') { const d = a ? (a > 0 ? qx + 1 - p.x : p.x - qx) : (b > 0 ? qy + 1 - p.y : p.y - qy); if (d < .45) { use(idx(qx + a, qy + b)); break; } } }
        if (keys.has(' ') || keys.has('pointer') || (touchOnly && aimed())) shoot();
        // portes : s'ouvrent, attendent, se referment si personne n'est dessous
        for (const d of doors.values()) {
          if (d.st === 1) { d.o += dt * 1.6; if (d.o >= 1) { d.o = 1; d.st = 2; d.t = 3; } }
          else if (d.st === 2) { d.t -= dt; const busy = (p.x | 0) === d.x && (p.y | 0) === d.y || mons.some(e => e.hp > 0 && (e.x | 0) === d.x && (e.y | 0) === d.y); if (d.t <= 0 && !busy) { d.st = 3; sfx('doorclose', .4 * near(d.x + .5, d.y + .5)) || noise(.4, .04, 300); } }
          else if (d.st === 3) { const busy = (p.x | 0) === d.x && (p.y | 0) === d.y || mons.some(e => e.hp > 0 && Math.abs(e.x - d.x - .5) < .8 && Math.abs(e.y - d.y - .5) < .8); if (busy) d.st = 1; else { d.o -= dt * 1.6; if (d.o <= 0) { d.o = 0; d.st = 0; } } }
        }
        // murs secrets : glissent d'une case par seconde jusqu'à buter
        for (const [k, pw] of [...pushes]) {
          if (!pw.mv) continue;
          pw.p += dt * 1.2;
          if (pw.p >= 1) {
            const nx = pw.x + pw.dx, ny = pw.y + pw.dy;
            map[idx(pw.x, pw.y)] = '.'; pushes.delete(k);
            map[idx(nx, ny)] = 's'; pw.x = nx; pw.y = ny; pw.p = 0; pushes.set(idx(nx, ny), pw);
            if (solidCell(nx + pw.dx, ny + pw.dy) || ch(nx + pw.dx, ny + pw.dy) === ' ') { pw.mv = false; }
          }
        }
        // objets
        for (const t of things) {
          if (t.got || t.dead || Math.hypot(t.x - p.x, t.y - p.y) > .55) continue;
          const c = t.t, A2 = inv.ammo;
          let ok = true;
          if (c === 'h') { if (inv.hp >= 100) ok = false; else inv.hp = Math.min(100, inv.hp + 25); }
          else if (c === '+') { if (inv.hp >= 100) ok = false; else inv.hp = Math.min(100, inv.hp + 10); }
          else if (c === 'a') { if (inv.armor >= 100) ok = false; else inv.armor = Math.max(inv.armor, 100); }
          else if (c === 'c') { if (A2.bul >= 200) ok = false; else A2.bul = Math.min(200, A2.bul + 10); }
          else if (c === 'e') { if (A2.shl >= 50) ok = false; else A2.shl = Math.min(50, A2.shl + 4); }
          else if (c === 'l') { if (A2.cel >= 300) ok = false; else A2.cel = Math.min(300, A2.cel + 20); }
          else if (c === 'S') { if (!inv.wep[2]) { inv.cur = 2; wepSwap = .3; } inv.wep[2] = 1; A2.shl = Math.min(50, A2.shl + 8); }
          else if (c === 'P') { if (!inv.wep[3]) { inv.cur = 3; wepSwap = .3; } inv.wep[3] = 1; A2.cel = Math.min(300, A2.cel + 40); }
          else if ('KQY'.includes(c)) keysGot.add(c);
          else ok = false;
          if (!ok) continue;
          t.got = true; pickA = .35; say(T.got[c]);
          if (!t.drop && !'cel'.includes(c)) stats.items++;
          if ('KQY'.includes(c)) sfx('key', .5) || [523, 784, 1047].forEach((fq, i) => beep(fq, .12, 'square', .05, 0, i * .08));
          else if ('SP'.includes(c)) sfx('weapon', .5) || [523, 784, 1047].forEach((fq, i) => beep(fq, .12, 'square', .05, 0, i * .08));
          else sfx('pickup', .45) || beep(880, .08, 'square', .045, 1320);
        }
        // monstres
        if ((flowT -= dt) <= 0) { flowT = .25; computeFlow(); }
        for (const e of mons) {
          const D = EN[e.k];
          if (e.hp <= 0) { e.deadT += dt; continue; }
          e.pain -= dt; e.atk = (e.atk || 0) - dt; e.cool -= dt;
          const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy), vis = d < 16 && losGrid(e.x, e.y, p.x, p.y);
          if (e.st === 'idle') { if (vis && d < 12) { e.st = 'chase'; sfx('wake', .4 * near(e), [1.2, 1, 1.5, .8, .6][e.k]) || beep([200, 400, 700, 90, 60][e.k], .25, 'square', .04, [120, 600, 1000, 60, 40][e.k]); } else continue; }
          if (e.pain > 0) continue;
          e.anim += dt * D.sp * 2.2;
          // attaques : corps à corps, tir instantané, boules d'énergie
          if (e.cool <= 0 && e.atk <= 0) {
            if (D.melee && d < D.r + .6) { e.atk = .3; e.cool = .9; hurt(D.melee * (.7 + Math.random() * .6) | 0, e.x, e.y); }
            else if (D.shot && vis && d < 14 && Math.random() < dt * 6) {
              e.atk = .35; e.cool = D.cool * (.7 + Math.random() * .6);
              if (D.shot === 'hit') { sfx('pistol', .3 * near(e), .75) || beep(400, .08, 'square', .04, 200); if (Math.random() < Math.max(.2, .8 - d * .06)) hurt(3 + Math.random() * 7 | 0, e.x, e.y); }
              else { const n = D.shot === 'triple' ? 3 : 1, a0 = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .18; projs.push({ x: e.x + Math.cos(a) * .4, y: e.y + Math.sin(a) * .4, vx: Math.cos(a) * 6.5, vy: Math.sin(a) * 6.5, dmg: D.dmg }); } sfx('mshot', .35 * near(e)) || beep(600, .2, 'square', .03, 200); }
            }
          }
          if (e.atk > 0) continue;
          // déplacement : droit sur le joueur s'il est en vue, sinon on descend le champ de distances
          let tx = p.x, ty = p.y;
          if (!vis || d > 7) {
            const cx0 = e.x | 0, cy0 = e.y | 0; let best = flow[idx(cx0, cy0)], bx = cx0, by = cy0;
            for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = flow[idx(cx0 + a, cy0 + b)]; if (v >= 0 && (best < 0 || v < best)) { best = v; bx = cx0 + a; by = cy0 + b; } }
            tx = bx + .5; ty = by + .5;
            const dc = map[idx(bx, by)]; if (dc === 'D') { const dd = doors.get(idx(bx, by)); if (dd.st === 0 || dd.st === 3) dd.st = 1; }
          }
          if (D.keep && vis && d < D.keep) { tx = e.x - dx; ty = e.y - dy; }
          if (d < D.r + .45 && vis) continue;
          const mdx = tx - e.x, mdy = ty - e.y, md = Math.hypot(mdx, mdy) || 1, v = D.sp * dt;
          const nx = e.x + mdx / md * v, ny = e.y + mdy / md * v;
          if (!blocked(nx, e.y, D.r * .8)) e.x = nx;
          if (!blocked(e.x, ny, D.r * .8)) e.y = ny;
          for (const o of mons) if (o !== e && o.hp > 0) { const ax = e.x - o.x, ay = e.y - o.y, ad = Math.hypot(ax, ay); if (ad < .5 && ad > 0) { const px2 = e.x + ax / ad * .02, py2 = e.y + ay / ad * .02; if (!blocked(px2, py2, D.r * .8)) { e.x = px2; e.y = py2; } } }
        }
        // projectiles
        for (const q of projs) {
          q.x += q.vx * dt; q.y += q.vy * dt;
          if (solidCell(Math.floor(q.x), Math.floor(q.y))) { q.dead = true; fx.push({ x: q.x - q.vx * .02, y: q.y - q.vy * .02, t: 0, z: .3 }); continue; }
          if (q.pl) {
            for (const e of mons) if (e.hp > 0 && Math.hypot(e.x - q.x, e.y - q.y) < EN[e.k].r + .15) { damageMon(e, q.dmg); showDmg(); q.dead = true; fx.push({ x: q.x, y: q.y, t: 0, z: .3 }); break; }
            for (const o of things) if (!q.dead && o.t === 'o' && !o.dead && Math.hypot(o.x - q.x, o.y - q.y) < .35) { q.dead = true; explode(o); }
          } else if (Math.hypot(q.x - p.x, q.y - p.y) < .35) { q.dead = true; hurt(q.dmg, q.x - q.vx, q.y - q.vy); }
        }
        projs = projs.filter(q => !q.dead);
        for (const f2 of fx) { f2.t += dt; if (f2.gib !== undefined) { f2.x += f2.vx * dt; f2.y += f2.vy * dt; f2.vz -= 3 * dt; f2.z += f2.vz * dt; if (f2.z < 0) { f2.z = 0; f2.vz *= -.35; f2.vx *= .6; f2.vy *= .6; } if (solidCell(Math.floor(f2.x), Math.floor(f2.y))) { f2.vx = f2.vy = 0; } } }
        fx = fx.filter(f2 => f2.t < (f2.gib !== undefined ? 1.6 : f2.boom ? .4 : .15));
        hitT -= dt; streakT -= dt; if (streakT <= 0) streak = 0;
      },
      draw() {
        const W = A.W, H = A.H, vh = H - barH;
        render();
        cx.save();
        if (A.shake && !reduced) cx.translate((Math.random() - .5) * A.shake * 24, (Math.random() - .5) * A.shake * 24);
        cx.imageSmoothingEnabled = false;
        cx.drawImage(off, 0, 0, W, vh + 2);
        if (state !== 'dead') { drawWeapon(); const ws = Math.min(W / 160 * .6, vh / 100 * .62); cx.drawImage(WC, W / 2 - 80 * ws, vh - 100 * ws + 2, 160 * ws, 100 * ws); }
        cx.restore();
        if (hurtA > 0) { cx.fillStyle = `rgba(255,40,80,${hurtA * .5})`; cx.fillRect(0, 0, W, vh); }
        if (pickA > 0) { cx.fillStyle = `rgba(255,211,78,${pickA * .35})`; cx.fillRect(0, 0, W, vh); }
        if (god) { cx.strokeStyle = 'rgba(255,211,78,.5)'; cx.lineWidth = 6; cx.strokeRect(3, 3, W - 6, vh - 6); }
        if (state === 'play' && hitT > 0) { const k = hitT / .25, r = 9 + (1 - k) * 4; cx.strokeStyle = killHit ? css(PK) : '#ffffff'; cx.lineWidth = killHit ? 3 : 2; cx.globalAlpha = Math.min(1, k * 2); cx.beginPath(); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { cx.moveTo(W / 2 + a * r, vh / 2 + b * r); cx.lineTo(W / 2 + a * (r + 7), vh / 2 + b * (r + 7)); } cx.stroke(); cx.globalAlpha = 1; }
        if (state === 'play') { cx.fillStyle = LIGHT ? '#3a2b29' : '#ffffff'; cx.globalAlpha = .8; cx.fillRect(W / 2 - 1, vh / 2 - 7, 2, 5); cx.fillRect(W / 2 - 1, vh / 2 + 3, 2, 5); cx.fillRect(W / 2 - 7, vh / 2 - 1, 5, 2); cx.fillRect(W / 2 + 3, vh / 2 - 1, 5, 2); cx.globalAlpha = 1; }
        if (streak > 1 && state === 'play') { cx.globalAlpha = Math.min(1, streakT); text(`×${streak}`, W / 2, vh / 2 + 48, 16, css(GO), 'center', LIGHT ? 0 : 10); cx.globalAlpha = 1; }
        A.fxDraw();
        if (showMap && state === 'play') drawAutomap();
        msgs.forEach((m, i) => { cx.globalAlpha = Math.min(1, m.t); text(m.s, 16, 30 + i * 22, 14, LIGHT ? '#3a2b29' : '#ffffff', 'left', LIGHT ? 0 : 6); });
        cx.globalAlpha = 1;
        if (title > 0 && state === 'play') {
          cx.globalAlpha = Math.min(1, title);
          text(`${T.lvl} ${run.level}`, W / 2, vh * .32, 16, LIGHT ? '#8f7a75' : '#a9a4d4');
          text(levelName(), W / 2, vh * .32 + 40, 36, css(LIGHT ? PK : CY), 'center', 18);
          (W < 700 ? T.help.split(' · ') : [T.help]).forEach((l, n) => text(l, W / 2, vh * .32 + 80 + n * 22, 13, LIGHT ? '#3a2b29' : '#ffffff'));
          cx.globalAlpha = 1;
        }
        drawBar();
        if (touchOnly && state === 'play') {
          const sx = stick ? stick.x : 80, sy = stick ? stick.y : vh - 90, k = stick ? Math.min(1, 50 / (Math.hypot(stick.dx, stick.dy) || 1)) : 0;
          cx.globalAlpha = stick ? .5 : .2; cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.arc(sx, sy, 50, 0, 7); cx.stroke();
          cx.fillStyle = css(CY); cx.beginPath(); cx.arc(sx + (stick ? stick.dx * k : 0), sy + (stick ? stick.dy * k : 0), 22, 0, 7); cx.fill(); cx.globalAlpha = 1;
        }
        if (state === 'dead') {
          cx.fillStyle = `rgba(120,0,30,${Math.min(.55, stateT * .6)})`; cx.fillRect(0, 0, W, vh);
          text(T.dead, W / 2, vh / 2 - 10, 48, css(PK), 'center', 24);
          if (stateT > .8) text(T.again, W / 2, vh / 2 + 34, 14, '#fff');
        }
        if (state === 'done') {
          // bilan de fin de niveau, les chiffres montent comme dans Doom
          cx.fillStyle = LIGHT ? 'rgba(251,243,241,.94)' : 'rgba(7,6,26,.92)'; cx.fillRect(0, 0, W, vh);
          const ink = LIGHT ? '#3a2b29' : '#ffffff', k = Math.min(1, stateT / 1.2);
          text(levelName(), W / 2, vh * .2, 30, css(LIGHT ? PK : CY), 'center', 16);
          text(T.done, W / 2, vh * .2 + 32, 16, LIGHT ? '#8f7a75' : '#a9a4d4');
          const pc = (a, b) => b ? Math.round(a / b * 100 * k) + '%' : '-';
          const tm = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
          [[T.kills, pc(stats.kills, stats.tk)], [T.items, pc(stats.items, stats.ti)], [T.secrets, pc(stats.secrets, stats.ts)], [T.time, tm(levelT * k)], [T.par, tm(60 + MW * MH / 12)]].forEach(([a, b], i) => {
            const y = vh * .42 + i * 34;
            text(a, W / 2 - 20, y, 20, ink, 'right'); text(b, W / 2 + 20, y, 20, css(GO), 'left', LIGHT ? 0 : 8);
          });
          if (stateT > 1.2) text(T.next, W / 2, vh * .42 + 5 * 34 + 10, 14, ink);
        }
      },
    };
  };
})();
