// Dash : un cube qui saute en rythme (clin d'œil à Geometry Dash), lancé par le point bleu après mon nom.
// Chaque niveau est tiré au hasard une seule fois, puis reste le même à chaque essai jusqu'à ce qu'on le finisse.
// Le niveau est fait de sections (escaliers, plateformes, tremplins, anneaux, gravité inversée, vaisseau) :
// chacune est vérifiée par une recherche qui joue toutes les façons possibles, et les étoiles sont posées
// sur des trajectoires qu'on peut vraiment suivre. Le cœur n'utilise pas le DOM : Node peut le tester.
(() => {
  const S = 38, DT = 1 / 120, G = 3400, V0 = 780, PADV = 1131, ORB = [V0 * 1.05, V0 * .74], SG = 2600, SVM = 470;

  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const newState = (x, base) => ({ dist: x, y: 0, vy: 0, g: 1, ship: false, mult: 1, base, gr: true, air: 0, last: -1, dead: false, ev: null });

  // un pas de physique (1/120 s), identique pour le jeu et pour la recherche
  const step = (s, want, w) => {
    const ev = s.ev, x0 = s.dist, py = s.y;
    s.dist += s.base * s.mult * DT;
    const c0 = x0 + S / 2, c1 = s.dist + S / 2;
    for (const p of w.portals) if (p.x > c0 && p.x <= c1) {
      if (p.t === 'grav') { if (s.g !== p.v) { s.g = p.v; s.vy *= .4; } } else if (p.t === 'ship') s.ship = true; else if (p.t === 'cube') s.ship = false; else s.mult = p.v;
      ev?.push(['portal', p]);
    }
    if (s.ship) s.vy = Math.max(-SVM, Math.min(SVM, s.vy + (want ? SG : -SG) * DT));
    else { s.vy -= G * s.g * DT; if (s.vy * s.g < -1300) s.vy = -1300 * s.g; }
    s.y += s.vy * DT;
    let gr = false;
    const L = s.dist + 3, R = s.dist + S - 3, up = s.g > 0 || s.ship, dn = s.g < 0 || s.ship;
    if (s.y <= 0) { s.y = 0; if (s.vy < 0) s.vy = 0; if (up) gr = true; }
    let cy = Infinity;
    for (const c of w.ceils) if (R > c.from && L < c.to && c.y < cy) cy = c.y;
    if (s.y + S >= cy) { s.y = cy - S; if (s.vy > 0) s.vy = 0; if (dn) gr = true; }
    if (s.y > 3000) { s.dead = true; return; }
    for (const b of w.blocks) {
      if (R <= b.x || L >= b.x + b.w || s.y >= b.y + b.h || s.y + S <= b.y) continue;
      const top = b.y + b.h;
      if (py >= top - 7) { s.y = top; if (s.vy < 0) s.vy = 0; if (up) gr = true; }
      else if (py + S <= b.y + 7) { s.y = b.y - S; if (s.vy > 0) s.vy = 0; if (dn) gr = true; }
      else { s.dead = true; return; }
    }
    for (const k of w.spikes) {
      if (s.dist + S - 5 <= k.x + S * .3 || s.dist + 5 >= k.x + S * .7) continue;
      const lo = k.d > 0 ? k.y : k.y - S * .5;
      if (s.y + 3 < lo + S * .5 && s.y + S - 3 > lo) { s.dead = true; return; }
    }
    if (!s.ship) for (const it of w.items) {
      if (it.id <= s.last || it.x > s.dist + S * 2) continue;
      if (it.t === 'pad') {
        if (R > it.x + 4 && L < it.x + S - 4 && s.y <= it.y + S * .35 && s.y + S > it.y) { s.last = it.id; s.vy = PADV; gr = false; s.air = 1; ev?.push(['pad', it]); }
      } else if (want && Math.abs(s.dist + S / 2 - it.x) < S * .9 && Math.abs(s.y + S / 2 - it.y) < S) {
        s.last = it.id; s.vy = ORB[it.t === 'pink' ? 1 : 0] * s.g; gr = false; s.air = 1; ev?.push(['orb', it]);
      }
    }
    if (gr) s.air = 0; else if (s.air < 1) s.air += DT;
    if (!s.ship && want && (gr || (s.air < .07 && s.vy * s.g <= 0))) { s.vy = V0 * s.g; gr = false; s.air = 1; ev?.push(['jump']); }
    if (gr && !s.gr) ev?.push(['land']);
    s.gr = gr;
  };

  // recherche : joue toutes les suites d'appuis possibles (états proches fusionnés) ;
  // renvoie les positions des trajectoires qui mènent au bout de la section, ou null si elle est infaisable
  const search = (w, x0, x1, base) => {
    let layer = [{ s: newState(x0, base), par: [] }];
    const layers = [layer];
    while (layer.length && layer[0].s.dist < x1) {
      const map = new Map(), next = [], ship = layer[0].s.ship, K = ship ? 4 : 3;
      for (let i = 0; i < layer.length; i++) for (const want of [false, true]) {
        const s = { ...layer[i].s };
        for (let k = 0; k < K && !s.dead; k++) step(s, want, w);
        if (s.dead) continue;
        const key = ship ? `${s.y / 4 | 0},${Math.round(s.vy / 60)}` : `${Math.round(s.y / 2)},${Math.round(s.vy / 20)},${s.last},${s.gr ? 1 : 0},${s.g}`;
        const e = map.get(key);
        if (e) e.par.push(i); else if (next.length < 2500) { const n = { s, par: [i] }; map.set(key, n); next.push(n); }
      }
      layer = next; layers.push(layer);
    }
    let alive = new Set();
    layer.forEach((n, i) => { if (n.s.g > 0 && !n.s.ship) alive.add(i); });
    if (!alive.size) return null;
    const pts = [];
    for (let l = layers.length - 1; l > 0; l--) {
      const prev = new Set();
      for (const i of alive) { const n = layers[l][i]; pts.push(n.s.dist, n.s.y); for (const p of n.par) prev.add(p); }
      alive = prev;
    }
    return pts;
  };

  // sections du niveau, en cubes à partir du début de la section ; elles finissent toutes au sol, en cube, gravité normale
  const SEC = {
    spk(o, r, d) {
      let x = 3;
      const groups = 1 + (r() * 2 | 0) + (d > 2 ? 1 : 0);
      for (let g = 0; g < groups; g++) {
        const n = 1 + (r() * Math.min(3, d + 1) | 0);
        o.row(x, n); if (!g) o.star(x + n / 2, 2.7);
        x += n + 4 + (r() * 3 | 0);
      }
      return x + 1;
    },
    stairs(o, r, d) {
      // une colline de piliers, du pic au sol, avec des pics dans les creux
      let x = 3, top = 0, sx = 0;
      const n = 3 + (r() * Math.min(4, d + 1) | 0), peak = r() < .5 ? n - 1 : n >> 1;
      for (let i = 0; i < n; i++) {
        const h = i <= peak ? i + 1 : Math.max(1, peak + 1 - (i - peak)), w = 2 + (r() * 2 | 0);
        o.B(x, 0, w, h);
        if (d > 1 && w === 3 && i === peak && i > 0) o.K(x + 1, h);
        if (i === peak) { top = h; sx = x + w / 2; }
        const gap = i === n - 1 ? 0 : 1 + (r() * 2 | 0);
        if (gap) o.row(x + w, gap);
        x += w + gap;
      }
      o.star(sx, top + 2.5);
      return x + 4;
    },
    float(o, r, d) {
      // dalles suspendues au-dessus d'un tapis de pics
      let x = 4, top = 1.5, st = null;
      const n = 3 + (r() * Math.min(3, d + 1) | 0);
      for (let i = 0; i < n; i++) {
        const w = i ? 2 + (r() * 2 | 0) : 4;
        o.B(x, top - .5, w, .5);
        x += w;
        if (i === n - 1) break;
        const up = r() < .5 ? 1 : r() < .5 ? 0 : -1, gap = up > 0 ? 2 : 2 + (r() * 2 | 0);
        if (i === n >> 1) st = [x + gap / 2, top + 2.3];
        x += gap; top = Math.max(1.5, Math.min(4.5, top + up));
      }
      o.row(3, Math.floor(x) - 3);
      if (st) o.star(...st);
      return x + 3;
    },
    orb(o, r, d) {
      // anneaux de saut en l'air : il faut appuyer en passant dedans
      let ox = 6 + r() * .6, oy = 2.4 + r() * .5;
      const n = 2 + (r() * Math.min(3, d + 1) | 0);
      for (let i = 0; i < n; i++) {
        o.I(d > 1 && i && r() < .3 ? 'pink' : 'orb', ox, oy);
        if (i === 1) o.star(ox + 2.2, oy + 2.3);
        ox += 4.3 + r() * 1.4; oy = Math.max(2.2, Math.min(3.8, oy + (r() - .5) * 1.4));
      }
      const end = Math.floor(ox - 1);
      o.row(4, end - 4);
      return end + 4;
    },
    pad(o, r, d) {
      // tremplin vers une plateforme haute, parfois un deuxième encore plus haut
      const T = 3 + (r() * 2 | 0), px = 4 + (T - 2) * 1.15 + 2.2, w = 7 + (r() * 5 | 0);
      o.I('pad', 4, 0); o.B(px, T - 1, w, 1); o.star(8, T + 1.7);
      if (w >= 9) o.K(px + (w >> 1), T);
      let x = px + w;
      if (d > 1 && r() < .6) {
        const pd = x - 2, T2 = T + 3, px2 = pd + 3.6, w2 = 5 + (r() * 3 | 0);
        o.I('pad', pd, T); o.B(px2, T2 - 1, w2, 1); o.star(pd + 4, T2 + 1.7);
        x = px2 + w2;
      }
      o.row(6, Math.ceil(x) - 6);
      return x + 6;
    },
    grav(o, r, d) {
      // portail jaune : on tombe vers le plafond, on y court, puis le bleu nous ramène au sol
      const Hc = 6 + (r() * 2 | 0), L = 24 + (r() * 8 | 0), xe = L - 7;
      o.P('grav', 3, -1, 1.7); o.C(2, L, Hc); o.cam(2, L + 6, Hc / 2);
      let x = 10, starred = false;
      while (x < xe - 3) {
        if (r() < .6) { const n = 1 + (r() * Math.min(2, d) | 0); o.row(x, n, Hc, -1); if (!starred) { o.star(x + n / 2, Hc - 2.7); starred = true; } x += n + 4 + (r() * 2 | 0); }
        else { const w = 3 + (r() * 2 | 0); o.B(x, Hc - 1, w, 1); x += w + 4; }
      }
      o.P('grav', xe, 1, Hc - 1.7);
      o.row(5, xe + 1 - 5);
      return L + 5;
    },
    ship(o, r, d) {
      // vaisseau : maintenir pour monter, entre des colonnes hérissées de pics
      const Hc = 9, gh = d < 3 ? 4 : 3;
      o.P('ship', 3, 0, 1.7);
      let x = 9;
      const k = 4 + Math.min(4, d);
      for (let i = 0; i < k; i++) {
        const w = 1 + (r() * 2 | 0), gy = 1 + (r() * (Hc - 1 - gh) | 0), tp = gy + gh + 1;
        if (gy > 1) o.B(x, 0, w, gy - 1);
        for (let c = 0; c < w; c++) { o.K(x + c, gy - 1); if (tp <= Hc) o.K(x + c, tp, -1); }
        if (tp < Hc) o.B(x, tp, w, Hc - tp);
        if (i % 3 === 1) o.star(x + w / 2, gy + gh / 2);
        x += w + 4 + (r() * 3 | 0);
      }
      o.P('cube', x + 1, 0, Hc / 2); o.C(2, x + 2, Hc); o.cam(2, x + 8, Hc / 2);
      return x + 9;
    },
    flat(o) { return 8; },
  };
  const SPEEDY = ['spk', 'stairs', 'float', 'orb'];

  const mk = (kind, r, d, level) => {
    const o = { blocks: [], spikes: [], items: [], portals: [], ceils: [], cams: [], intents: [] };
    Object.assign(o, {
      B: (x, y, w = 1, h = 1) => o.blocks.push({ x: x * S, y: y * S, w: w * S, h: h * S }),
      K: (x, y = 0, d = 1) => o.spikes.push({ x: x * S, y: y * S, d }),
      row: (x, n, y = 0, d = 1) => { for (let i = 0; i < n; i++) o.K(x + i, y, d); },
      I: (t, x, y) => o.items.push({ t, x: x * S, y: y * S }),
      P: (t, x, v, y = 1.7) => o.portals.push({ t, x: x * S, v, y: y * S }),
      C: (a, b, y) => o.ceils.push({ from: a * S, to: b * S, y: y * S }),
      cam: (a, b, y) => o.cams.push({ from: a * S, to: b * S, y: y * S }),
      star: (x, y) => o.intents.push({ x: x * S, y: y * S }),
    });
    const fast = level > 1 && SPEEDY.includes(kind) && r() < .3;
    let len = SEC[kind](o, r, d);
    if (fast) { o.P('speed', 1, 1.3, 1.7); o.P('speed', len - 1, 1, 1.7); }
    o.len = len * S;
    return o;
  };

  // un niveau complet, toujours le même pour une graine donnée
  const build = (level, seed) => {
    const r = rng(seed), d = Math.min(level, 6), base = Math.min(570, 440 + level * 22);
    const target = Math.min(430, 220 + level * 30) * S;
    const w = { blocks: [], spikes: [], items: [], portals: [], ceils: [], cams: [], stars: [], pals: [], base, len: 0, log: typeof module === 'object' ? [] : null };
    const must = ['pad', 'grav', 'orb', 'stairs', 'float', ...(level > 1 ? ['ship'] : [])].sort(() => r() - .5);
    const pool = ['spk', 'spk', 'stairs', 'float', 'orb', 'pad', 'grav', ...(level > 1 ? ['ship'] : [])];
    let x = 5 * S, prev = '', pal = r() * 8 | 0, n = 0;
    w.pals.push({ x: 0, i: pal });
    while (x < target || must.length) {
      let kind = !n ? 'spk' : must.length && (r() < .6 || x > target * .6) ? must.pop() : null;
      while (!kind || (kind === prev && kind !== 'spk')) kind = pool[r() * pool.length | 0];
      let o, pts, t = 0;
      for (; t < 8 && !pts; t++) {
        o = mk(t === 7 ? 'flat' : kind, r, d, level);
        const sh = a => a.forEach(e => { if ('x' in e) e.x += x; if ('from' in e) { e.from += x; e.to += x; } });
        [o.blocks, o.spikes, o.items, o.portals, o.ceils, o.cams, o.intents].forEach(sh);
        o.items.sort((a, b) => a.x - b.x).forEach((it, i) => { it.id = i; });
        pts = search(o, x, x + o.len, base);
      }
      // chaque étoile prend la place du point atteignable le plus proche de celle prévue
      for (const it of o.intents) {
        let bd = S * 1.6, bp = null;
        for (let i = 0; i < pts.length; i += 2) {
          if (Math.abs(pts[i] + S / 2 - it.x) > S * 1.2) continue;
          const dd = Math.abs(pts[i + 1] + S / 2 - it.y);
          if (dd < bd) { bd = dd; bp = [pts[i] + S / 2, pts[i + 1] + S / 2]; }
        }
        if (bp) w.stars.push({ x: bp[0], y: bp[1] });
      }
      for (const k of ['blocks', 'spikes', 'items', 'portals', 'ceils', 'cams']) w[k].push(...o[k]);
      if (n && (kind === 'grav' || kind === 'ship' || r() < .45)) w.pals.push({ x, i: pal = (pal + 1 + (r() * 3 | 0)) % 8 });
      w.log?.push([kind, t]);
      x += o.len; prev = kind; n++;
    }
    w.items.sort((a, b) => a.x - b.x).forEach((it, i) => { it.id = i; });
    w.len = x + 4 * S;
    return w;
  };

  const core = { S, DT, rng, newState, step, search, build };
  if (typeof module === 'object') { module.exports = core; return; }
  window.arcadeDashCore = core;

  /* ================= partie affichée ================= */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const PAL_D = [
    ['#07061a', '#2b0f52', '#ffe27a', '#ff5fa2', '#5ee7ff', '#b06cff', '#120c33', '#0b0820'],
    ['#0f0418', '#4c0f45', '#ffc46b', '#ff3d7f', '#ff6cd9', '#ff9de2', '#22082a', '#12040f'],
    ['#02121a', '#06404f', '#c8fff4', '#3ad6ff', '#7dffb2', '#5ee7ff', '#06222c', '#021014'],
    ['#16061a', '#5c1d2e', '#ffe08a', '#ff6a3d', '#ffb347', '#ff6c6c', '#2a0d18', '#14060b'],
    ['#04061f', '#1a2272', '#bfe3ff', '#7a6bff', '#8fb3ff', '#c58bff', '#0c1240', '#050820'],
    ['#0a0414', '#2e0b3d', '#ffd6f5', '#b06cff', '#ff6cd9', '#5ee7ff', '#170a26', '#08040f'],
    ['#03100c', '#0b3a2c', '#f4ffb0', '#3ddc84', '#b8ff5e', '#3ddc84', '#082419', '#020c08'],
    ['#100512', '#3d0a1f', '#ffe9a8', '#ff4d6d', '#ffd34e', '#ff4d6d', '#200716', '#0c0309'],
  ];
  const PAL_L = [
    ['#fff6f8', '#f8cfe0', '#fff3c4', '#f7a1c4', '#d96a97', '#ec7fa6', '#fff0f4', '#5b2e45'],
    ['#fff7f0', '#fbd5c4', '#fff1b8', '#f59a8a', '#d9785f', '#f0a07f', '#fff3ec', '#5a2f2a'],
    ['#f7f4ff', '#dcd0f7', '#fff0f8', '#c3a3f0', '#9a6fd6', '#b48ae8', '#f6f1ff', '#3d2d5a'],
    ['#f2fbf8', '#cdeee3', '#fffbe0', '#f5b3cb', '#4fa892', '#e07ba3', '#f2fbf7', '#2d4a43'],
    ['#fff8f3', '#f6d9cf', '#fffad6', '#f2a7a0', '#c96f7d', '#e89aa8', '#fff4ef', '#4f2b33'],
    ['#fdf6ff', '#ecd3f2', '#fff4fb', '#e7a0d0', '#b5649e', '#d68cc0', '#fcf2ff', '#4a2843'],
    ['#f6fbff', '#d3e6f7', '#fffbe6', '#f3b1c6', '#5f8fc2', '#e58fb0', '#f3f8ff', '#2c3b52'],
    ['#fffaf2', '#f7e2c4', '#fff6c9', '#f4b28e', '#c9864f', '#ef9fae', '#fff7ec', '#4d3524'],
  ];
  const KEYS = ['top', 'bot', 'sunA', 'sunB', 'line', 'obj', 'fill', 'spk'];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  window.arcadeDash = A => {
    const { FR, LIGHT, cx, text, beep, noise, sfx, music, pop, burst, fxUpdate, fxDraw, keys, reduced } = A;
    A.loadSfx(['jump', 'die', 'win', 'pad', 'orb', 'portal', 'ship', 'star', 'mile']);
    const T = FR
      ? { help: A.touchOnly ? 'Touche l\'écran pour sauter · maintiens pour enchaîner' : 'Espace, ↑ ou clic : sauter · maintiens pour enchaîner', attempt: 'Essai', done: 'Niveau terminé !', lvl: 'Niveau', best: 'Record', newBest: 'Nouveau record !', ship: 'Maintiens pour voler', grav: 'Gravité inversée !', loading: 'Construction du niveau…' }
      : { help: A.touchOnly ? 'Tap to jump · hold to keep jumping' : 'Space, ↑ or click: jump · hold to keep jumping', attempt: 'Attempt', done: 'Level complete!', lvl: 'Level', best: 'Best', newBest: 'New best!', ship: 'Hold to fly', grav: 'Gravity flipped!', loading: 'Building the level…' };
    const PALS = (LIGHT ? PAL_L : PAL_D).map(p => Object.fromEntries(p.map((v, i) => [KEYS[i], hex(v)])));
    const rgb = (c, a = 1) => a < 1 ? `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})` : `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
    const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const HOT = hex('#ff8a3d'), WHITE = [255, 255, 255];
    const mus = music(132, [55, 0, 55, 0, 65.4, 0, 73.4, 0, 55, 0, 55, 0, 82.4, 0, 73.4, 65.4], [440, 0, 523, 0, 659, 523, 0, 440, 0, 587, 0, 523, 494, 0, 440, 0]);

    // partie sauvegardée : on retrouve le même niveau en rouvrant le jeu
    let run;
    try { run = JSON.parse(localStorage.getItem('dash.run')); } catch { }
    if (!run?.seed) run = { level: 1, seed: 1 + (Math.random() * 2e9 | 0), att: 0, best: 0 };
    const save = () => localStorage.setItem('dash.run', JSON.stringify(run));
    let totalStars = +localStorage.getItem('dash.stars') || 0;

    let world, s, acc = 0, dead, deadT, won, wonT, introT = 3.5, squash = 0, rot = 0, trail = [], mile, stars, combo = 0, comboT = 0, heat = 0, bestShown, buf = 0, t = 0;
    let camY = 0, lastG = 0, pal = { cur: null, from: null, to: null, k: 1, idx: -1 }, embers = [], rings = [], tipT = 0, tip = '';
    let Z = 1, VW = 0, VH = 0, gy0 = 0, PX = 0, layers = null, layerKey = '';

    /* ---------- décor : couches pré-rendues (montagnes en fil de fer, tours), recalculées seulement au changement de palette ---------- */
    const r0 = rng(run.seed ^ 0x5bd1e995);
    const ph = Array.from({ length: 6 }, () => r0() * 6.28);
    const skyDots = Array.from({ length: 70 }, () => ({ x: r0(), y: r0() * .6, s: r0() < .15 ? 2 : 1, p: r0() * 6 }));
    const petals = Array.from({ length: 22 }, () => ({ x: r0(), y: r0(), v: .4 + r0() * .6, r: r0() * 6, s: 4 + r0() * 4 }));
    const towers = Array.from({ length: 12 }, (_, i) => ({ x: i / 12 + r0() * .04, w: .035 + r0() * .04, h: .15 + r0() * .4 }));
    const LW = 56, LH = 16, LC = 12;
    let life = new Uint8Array(LW * LH), lifeT = 0;
    const seedLife = () => { for (let i = 0; i < life.length; i++) life[i] = r0() < .22 ? 1 : 0; };
    seedLife();
    const lifeStep = () => {
      const nx = new Uint8Array(LW * LH); let pop = 0;
      for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
        let n = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) n += life[((y + j + LH) % LH) * LW + (x + i + LW) % LW];
        const v = n === 3 || (n === 2 && life[y * LW + x]) ? 1 : 0; nx[y * LW + x] = v; pop += v;
      }
      life = nx; if (pop < 30) seedLife();
    };
    const PERIOD = 1536;
    const ridge = (u, a, k) => .55 + .25 * Math.sin(u * 2 * k + ph[a]) + .14 * Math.sin(u * 5 * k + ph[a + 1]) + .06 * Math.sin(u * 13 * k + ph[a + 2]);
    const mkLayers = P => {
      // bandes horizontales qui se répètent sans couture (fonctions périodiques sur PERIOD)
      const mk = (h, draw) => { const c = document.createElement('canvas'); c.width = PERIOD; c.height = Math.ceil(h); draw(c.getContext('2d'), h); return c; };
      const mount = (h, a, k, fill, alpha) => mk(h, (g, hh) => {
        const pts = [];
        for (let x = 0; x <= PERIOD; x += 32) pts.push([x, hh - ridge(x / PERIOD * Math.PI, a, k) * hh * .95]);
        g.beginPath(); g.moveTo(0, hh); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(PERIOD, hh); g.closePath();
        const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, rgb(fill)); gr.addColorStop(1, rgb(mix(fill, P.bot, .6))); g.fillStyle = gr; g.fill();
        g.strokeStyle = rgb(P.line, alpha * .45); g.lineWidth = 1; g.beginPath();
        pts.forEach(([x, y]) => { g.moveTo(x, y); g.lineTo(x, hh); });
        for (let k2 = 1; k2 < 4; k2++) { g.moveTo(0, hh); pts.forEach(([x, y]) => g.lineTo(x, y + (hh - y) * k2 / 4)); }
        g.stroke();
        g.strokeStyle = rgb(P.line, alpha); g.lineWidth = 2; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      });
      const far = mount(VH * .24, 0, 2, mix(P.bot, P.top, .35), LIGHT ? .35 : .5);
      const near = mount(VH * .2, 3, 3, mix(P.fill, P.bot, .35), LIGHT ? .5 : .7);
      const city = mk(VH * .5, (g, hh) => {
        for (const tw of towers) {
          const x = tw.x * PERIOD, w = tw.w * PERIOD, h = tw.h * hh;
          g.fillStyle = rgb(mix(P.fill, P.bot, .25), .9); g.fillRect(x, hh - h, w, h);
          g.fillStyle = rgb(P.line, .7); g.fillRect(x, hh - h, w, 2);
          g.fillStyle = rgb(P.obj, .22);
          for (let yy = hh - h + 10; yy < hh - 6; yy += 12) for (let xx = x + 6; xx < x + w - 6; xx += 10) if ((xx * 7 + yy * 3) % 5 < 2) g.fillRect(xx, yy, 3, 4);
        }
      });
      // trame en pixels du site : dense au bord éclairé des blocs, de plus en plus clairsemée en s'éloignant
      const pc = document.createElement('canvas'); pc.width = 8; pc.height = 256;
      const pg = pc.getContext('2d'); pg.fillStyle = rgb(P.obj);
      for (let j = 0; j < 128; j++) for (let i = 0; i < 4; i++) {
        const dd = j * 2, dens = dd < 4 ? 1 : Math.max(.07, .75 * Math.exp(-dd / 20));
        if (BAYER[(j % 4) * 4 + i] / 16 < dens) pg.fillRect(i * 2, j * 2, 2, 2), pg.fillRect(i * 2 + 8, j * 2, 2, 2);
      }
      return { far, near, city, pat: cx.createPattern(pc, 'repeat') };
    };

    const resize = () => { Z = Math.min(1, A.H / 560); VW = A.W / Z; VH = A.H / Z; gy0 = Math.round(VH * .74); PX = Math.round(VW * .28); };

    const palAt = x => { let i = world.pals[0].i; for (const p of world.pals) if (p.x <= x) i = p.i; else break; return i; };
    const restart = () => {
      run.att++; save();
      s = core.newState(0, world.base); s.ev = []; acc = 0;
      dead = false; deadT = 0; won = false; squash = 0; rot = 0; trail = []; mile = 0; stars = 0; combo = 0; heat = 0; bestShown = false; buf = 0; lastG = 0; camY = 0; embers = []; rings = [];
      for (const st of world.stars) st.got = false;
      const i = palAt(0); pal = { cur: PALS[i], from: PALS[i], to: PALS[i], k: 1, idx: i };
    };
    const begin = () => { world = core.build(run.level, run.seed); restart(); };
    resize(); begin();
    // accès de test (console) : état courant et niveau
    window.arcadeDash.cur = { get s() { return s; }, get world() { return world; } };

    const sx = wx => PX + wx - s.dist, sy = wy => gy0 + camY - wy;
    const die = () => {
      dead = true; deadT = 0; A.shake = .6; A.flashA = .5; A.flashC = rgb(pal.cur.obj);
      if (!sfx('die', .55)) { beep(160, .45, 'sawtooth', .08, 35); noise(.3, .08, 600); }
      const x = (sx(s.dist) + S / 2) * Z, y = sy(s.y + S / 2) * Z;
      burst(x, y, 46, [rgb(pal.cur.line), rgb(pal.cur.obj), '#fff'], 620, 1, 9);
      const pc = Math.floor(s.dist / world.len * 100);
      pop(pc + '%', x, y - S * 1.5 * Z, LIGHT ? '#3a2b29' : '#fff', 30);
      if (pc > run.best) { run.best = pc; save(); }
    };
    const win = () => {
      won = true; wonT = 0; run.best = 100;
      totalStars += stars; localStorage.setItem('dash.stars', totalStars);
      burst(A.W / 2, A.H / 2, 140, [rgb(pal.cur.line), rgb(pal.cur.obj), rgb(pal.cur.sunA), '#fff'], 900, 2, 10); A.flashA = .6; A.flashC = '#fff';
      if (!sfx('win', .5)) [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, .22, 'square', .05, 0, i * .1));
    };
    const onEv = ([e, o]) => {
      const x = (sx(s.dist) + S / 2) * Z, y = sy(s.y + S / 2) * Z;
      if (e === 'jump') { buf = 0; squash = -.25; sfx('jump', .22) || beep(520, .07, 'square', .035, 860); }
      else if (e === 'land') { squash = .3; burst(x, sy(s.g > 0 ? s.y : s.y + S) * Z, 6, [rgb(pal.cur.line, .8)], 160, .35, 4); }
      else if (e === 'pad') { burst(x, y + S / 2 * Z, 18, [rgb(pal.cur.sunA), '#fff'], 320, .5, 5); sfx('pad', .4) || beep(330, .2, 'square', .05, 990); rings.push({ x: o.x + S / 2, y: o.y, t: 0, c: pal.cur.sunA }); }
      else if (e === 'orb') { buf = 0; const c = o.t === 'pink' ? hex('#ff6cd9') : hex('#ffd34e'); rings.push({ x: o.x, y: o.y, t: 0, c }); burst(sx(o.x) * Z, sy(o.y) * Z, 22, [rgb(c), '#fff'], 380, .6, 6); sfx('orb', .4, o.t === 'pink' ? 1.2 : 1) || beep(o.t === 'pink' ? 880 : 660, .15, 'square', .05, 1320); }
      else if (e === 'portal') {
        A.flashA = .18; A.flashC = rgb(portalCol(o));
        if (o.t === 'speed') { if (o.v > 1) { pop(FR ? 'Vitesse x1,3 !' : 'Speed x1.3!', A.W / 2, A.H * .3, '#ffd34e', 30); sfx('portal', .4, 1.3) || beep(440, .25, 'sawtooth', .04, 1760); } else sfx('portal', .35, .8) || beep(880, .2, 'sawtooth', .03, 330); }
        else if (o.t === 'grav') { sfx('portal', .4, o.v < 0 ? 1.15 : .85) || beep(o.v < 0 ? 300 : 600, .3, 'triangle', .06, o.v < 0 ? 900 : 200); if (o.v < 0) { tip = T.grav; tipT = 1.6; } }
        else if (o.t === 'ship') { sfx('ship', .45) || beep(220, .35, 'sawtooth', .05, 660); tip = T.ship; tipT = 1.8; }
        else sfx('portal', .35, .9) || beep(660, .2, 'square', .04, 330);
      }
    };
    const portalCol = p => p.t === 'grav' ? hex(p.v < 0 ? '#ffd34e' : '#5ee7ff') : p.t === 'ship' ? hex('#ff6cd9') : p.t === 'cube' ? hex('#7dffb2') : hex(p.v > 1 ? '#ffb347' : '#5ee7ff');

    return {
      key: k => { if (k === ' ' || k === 'arrowup' || k === 'z' || k === 'w') buf = .12; },
      tap: () => { buf = .12; },
      resize,
      update(dt) {
        t += dt; introT -= dt; tipT -= dt; mus.tick(); fxUpdate(dt);
        squash += (0 - squash) * Math.min(1, dt * 14); comboT -= dt; if (comboT <= 0) combo = 0;
        heat = Math.max(Math.min(1, combo / 7), heat - dt * .15);
        if (!reduced && (lifeT += dt) > .3) { lifeT = 0; lifeStep(); }
        // palette : chaque section peut changer les couleurs, avec un fondu (comme les déclencheurs de couleur)
        const pi = palAt(s.dist);
        if (pi !== pal.idx) { pal = { cur: pal.cur, from: pal.cur, to: PALS[pi], k: 0, idx: pi }; }
        if (pal.k < 1) { pal.k = Math.min(1, pal.k + dt / .6); const o = {}; for (const k of KEYS) o[k] = mix(pal.from[k], pal.to[k], pal.k); pal.cur = o; }
        for (const e of embers) { e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= .97; }
        embers = embers.filter(e => e.t < e.l);
        for (const r of rings) r.t += dt;
        rings = rings.filter(r => r.t < .5);
        if (dead) { deadT += dt; if (deadT > .9) restart(); buf = 0; return; }
        if (won) {
          wonT += dt;
          if (Math.random() < .5) burst(Math.random() * A.W, -10, 3, [rgb(pal.cur.line), rgb(pal.cur.obj), '#ffd34e'], 200, 2, 8);
          if (wonT > 3.2) { run = { level: run.level + 1, seed: 1 + (Math.random() * 2e9 | 0), att: 0, best: 0 }; save(); introT = 0; begin(); }
          return;
        }
        const hold = keys.has(' ') || keys.has('arrowup') || keys.has('pointer') || keys.has('z') || keys.has('w');
        buf -= dt; acc += dt;
        while (acc >= DT) {
          acc -= DT;
          core.step(s, hold || buf > 0, world);
          for (const e of s.ev) onEv(e);
          s.ev.length = 0;
          if (s.dead) { if (window.arcadeDash.god) s.dead = false; else { die(); return; } }
          for (const st of world.stars) {
            if (st.got || Math.abs(s.dist + S / 2 - st.x) > S * .8 || Math.abs(s.y + S / 2 - st.y) > S * .8) continue;
            st.got = true; stars++; combo++; comboT = 1.8;
            const x = sx(st.x) * Z, y = sy(st.y) * Z;
            burst(x, y, 18, ['#ffd34e', '#fff'], 300, .6, 5);
            pop(combo > 1 ? `+${combo}` : '+1', x, y - 20, '#ffd34e', 18 + Math.min(combo, 6) * 3);
            if (!sfx('star', .45, 2 ** (Math.min(combo - 1, 7) / 12))) [0, 4, 7].forEach((n, i) => beep(880 * 2 ** ((n + combo) / 12), .09, 'square', .03, 0, i * .05));
          }
          if (s.dist >= world.len) { win(); return; }
        }
        // rotation : le cube tourne en l'air et se recale à plat ; le vaisseau suit sa pente
        if (s.ship) rot += (Math.atan2(-s.vy, s.base * s.mult) - rot) * Math.min(1, dt * 12);
        else if (s.gr) rot += (Math.round(rot / (Math.PI / 2)) * (Math.PI / 2) - rot) * Math.min(1, dt * 20);
        else rot += Math.PI * dt / .46 * s.g;
        trail.unshift({ x: s.dist, y: s.y, r: rot }); trail.length = Math.min(trail.length, 9);
        // braises : le cube chauffe avec le combo d'étoiles, comme le cube du site quand on le lance trop fort
        if (heat > .15 && Math.random() < heat * .9) embers.push({ x: sx(s.dist) + S / 2 + (Math.random() - .5) * S, y: sy(s.y + S / 2) + (Math.random() - .5) * S, vx: -120 - Math.random() * 100, vy: -40 - Math.random() * 80, t: 0, l: .5 + Math.random() * .4 });
        if (s.ship && Math.random() < .8) embers.push({ x: sx(s.dist) + 2, y: sy(s.y + S * .35), vx: -200 - Math.random() * 80, vy: (Math.random() - .5) * 40, t: 0, l: .3 + Math.random() * .2, ship: 1 });
        // caméra : suit les grands sauts et les plateformes hautes ; dans le vaisseau et à l'envers, elle cadre le couloir
        const cz = world.cams.find(c => s.dist + S / 2 >= c.from && s.dist < c.to);
        if (s.gr && s.g > 0) lastG = s.y;
        const ref = cz ? cz.y - S / 2 : s.y < lastG ? s.y : lastG + Math.max(0, s.y - lastG - 2.6 * S);
        const tgt = Math.max(0, ref + S / 2 - (gy0 - VH * .5));
        camY += (tgt - camY) * Math.min(1, dt * 3.2);
        camY = Math.max(.1 * VH - gy0 + s.y + S, Math.min(camY, .86 * VH - gy0 + s.y));
        camY = Math.max(0, camY);
        const pc = s.dist / world.len * 100;
        if (pc >= (mile + 1) * 25 && mile < 3) { mile++; pop(`${mile * 25}%`, A.W / 2, A.H * .32, rgb(pal.cur.line), 46); if (!sfx('mile', .5)) { beep(784, .12, 'square', .04); beep(1047, .2, 'square', .04, 0, .1); } }
        if (!bestShown && run.best > 5 && pc > run.best && run.att > 1) { bestShown = true; pop(T.newBest, A.W / 2, A.H * .22, '#ffd34e', 26); }
      },
      draw() {
        const P = pal.cur, b = mus.beat(), pulse = reduced ? 0 : Math.max(0, 1 - b * 3), W = A.W, H = A.H;
        const key = `${pal.idx},${VW | 0},${VH | 0}`;
        if (key !== layerKey) { layerKey = key; layers = mkLayers(PALS[pal.idx]); }
        cx.save();
        if (A.shake && !reduced) cx.translate((Math.random() - .5) * A.shake * 26, (Math.random() - .5) * A.shake * 26);
        cx.scale(Z, Z);
        const fy = sy(0), hz = gy0 - VH * .04 + camY * .3;
        // ciel
        const sky = cx.createLinearGradient(0, 0, 0, hz);
        sky.addColorStop(0, rgb(P.top)); sky.addColorStop(1, rgb(mix(P.bot, WHITE, pulse * (LIGHT ? .04 : .06))));
        cx.fillStyle = sky; cx.fillRect(-40, -40, VW + 80, VH + 80);
        // étoiles ou jeu de la vie qui tourne doucement dans le ciel
        if (!LIGHT) {
          cx.fillStyle = '#fff';
          for (const d of skyDots) { cx.globalAlpha = .25 + .35 * Math.sin(t * 2 + d.p) ** 2; cx.fillRect(((d.x * VW - s.dist * .02) % VW + VW) % VW, d.y * hz + camY * .05, d.s, d.s); }
        }
        cx.globalAlpha = LIGHT ? .13 : .1 + pulse * .06; cx.fillStyle = rgb(P.line); cx.beginPath();
        const lox = -((s.dist * .04) % (LW * LC)), loy = VH * .05 + camY * .08;
        for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if (life[y * LW + x]) for (let rep = 0; rep < 3; rep++) { const px = lox + (x + rep * LW) * LC; if (px < VW) cx.rect(px, loy + y * LC, LC - 2, LC - 2); }
        cx.fill(); cx.globalAlpha = 1;
        // soleil rayé
        const sr = Math.min(VW, VH) * .2, scx = VW * .7, scy = hz - VH * .2 - sr * .3;
        cx.save(); cx.beginPath(); cx.arc(scx, scy, sr, 0, Math.PI * 2); cx.clip();
        cx.beginPath(); cx.rect(scx - sr, scy - sr, sr * 2, sr * 1.05);
        for (let k = 0, yy = scy + sr * .05; yy < scy + sr; k++) { const gp = 3 + k * 2.2, bh = Math.max(4, 16 - k * 2); cx.rect(scx - sr, yy + gp, sr * 2, bh); yy += gp + bh; }
        cx.clip();
        const sg = cx.createLinearGradient(0, scy - sr, 0, scy + sr); sg.addColorStop(0, rgb(P.sunA)); sg.addColorStop(1, rgb(P.sunB));
        cx.globalAlpha = LIGHT ? .85 : .9 + pulse * .1; cx.fillStyle = sg; cx.fillRect(scx - sr, scy - sr, sr * 2, sr * 2); cx.restore();
        cx.globalAlpha = 1;
        // montagnes en fil de fer et ville, en couches pré-rendues qui défilent à des vitesses différentes
        const band = (img, par, base) => { const o = -((s.dist * par) % PERIOD); for (let x = o; x < VW; x += PERIOD) cx.drawImage(img, x, base - img.height); };
        band(layers.far, .05, hz + 2);
        band(layers.city, .16, hz + camY * .15 + VH * .03);
        band(layers.near, .1, hz + camY * .2 + VH * .05);
        // sol : grille en perspective façon synthwave
        if (fy < VH + 10) {
          const gg = cx.createLinearGradient(0, fy, 0, VH); gg.addColorStop(0, rgb(P.fill)); gg.addColorStop(1, rgb(P.top));
          cx.fillStyle = gg; cx.fillRect(-40, fy, VW + 80, VH - fy + 40);
          cx.strokeStyle = rgb(P.line, LIGHT ? .3 : .28); cx.lineWidth = 1; cx.beginPath();
          const sp = S * 2, o = -(s.dist % sp), vx = VW / 2;
          for (let x = o - sp * 6; x < VW + sp * 6; x += sp) { cx.moveTo(x, fy); cx.lineTo(vx + (x - vx) * 3, fy + (VH - fy) * 2); }
          for (let k = 1; k < 8; k++) { const yy = fy + (VH - fy) * (k / 8) ** 1.8; cx.moveTo(0, yy); cx.lineTo(VW, yy); }
          cx.stroke();
        }
        const x0 = s.dist - PX - S * 3, x1 = s.dist + VW - PX + S * 3;
        // plafonds (vaisseau, gravité inversée)
        for (const c of world.ceils) { if (c.to < x0 || c.from > x1) continue; blk(sx(c.from), sy(c.y) - VH, c.to - c.from, VH, P, true); }
        for (const o of world.blocks) { if (o.x + o.w < x0 || o.x > x1) continue; blk(sx(o.x), sy(o.y + o.h), o.w, o.h, P, false); }
        if (fy < VH + 10) { cx.fillStyle = rgb(P.line); cx.fillRect(-40, fy, VW + 80, 3); cx.fillStyle = rgb(P.line, .18 + pulse * .15); cx.fillRect(-40, fy - 3, VW + 80, 9); }
        // pics : tous dans un seul tracé, rempli puis souligné une fois
        cx.beginPath();
        for (const k of world.spikes) {
          if (k.x < x0 || k.x > x1) continue;
          const X = sx(k.x), Y = sy(k.y), h = S * .95 * k.d;
          cx.moveTo(X + 2, Y); cx.lineTo(X + S / 2, Y - h); cx.lineTo(X + S - 2, Y); cx.closePath();
        }
        cx.fillStyle = rgb(P.spk); cx.fill();
        cx.strokeStyle = rgb(P.obj, .25 + pulse * .2); cx.lineWidth = 7; cx.stroke();
        cx.strokeStyle = rgb(mix(P.obj, WHITE, LIGHT ? 0 : .35)); cx.lineWidth = 2; cx.stroke();
        // tremplins, anneaux, portails, étoiles
        for (const it of world.items) {
          if (it.x < x0 || it.x > x1) continue;
          const used = it.id <= s.last;
          if (it.t === 'pad') {
            const X = sx(it.x), Y = sy(it.y);
            cx.fillStyle = '#ffd34e'; cx.beginPath(); cx.ellipse(X + S / 2, Y, S / 2 - 2, 7 + (used ? 0 : Math.sin(t * 10) * 2), 0, Math.PI, 0); cx.fill();
            if (!used) { cx.strokeStyle = '#ffd34e'; cx.lineWidth = 3; for (let k = 0; k < 3; k++) { const yy = Y - 12 - ((t * 60 + k * 16) % 48); cx.globalAlpha = .7 * (1 - (Y - 12 - yy) / 48); cx.beginPath(); cx.moveTo(X + 10, yy + 7); cx.lineTo(X + S / 2, yy); cx.lineTo(X + S - 10, yy + 7); cx.stroke(); } cx.globalAlpha = 1; }
          } else {
            const X = sx(it.x), Y = sy(it.y), c = it.t === 'pink' ? '#ff6cd9' : '#ffd34e', rr = S * .42 + Math.sin(t * 8) * 2;
            cx.globalAlpha = used ? .35 : 1;
            cx.fillStyle = c; cx.globalAlpha *= .25; cx.beginPath(); cx.arc(X, Y, rr + 8, 0, Math.PI * 2); cx.fill(); cx.globalAlpha = used ? .35 : 1;
            cx.strokeStyle = c; cx.lineWidth = 4; cx.beginPath(); cx.arc(X, Y, rr, 0, Math.PI * 2); cx.stroke();
            cx.fillStyle = c; cx.beginPath(); cx.arc(X, Y, rr * .45, 0, Math.PI * 2); cx.fill();
            cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.setLineDash([6, 8]); cx.beginPath(); cx.arc(X, Y, rr * .75, t * 3, t * 3 + Math.PI * 2); cx.stroke(); cx.setLineDash([]);
            cx.globalAlpha = 1;
          }
        }
        for (const r of rings) { const k = r.t / .5; cx.globalAlpha = 1 - k; cx.strokeStyle = rgb(r.c); cx.lineWidth = 4 * (1 - k) + 1; cx.beginPath(); cx.arc(sx(r.x), sy(r.y), S * (.5 + k * 1.4), 0, Math.PI * 2); cx.stroke(); }
        cx.globalAlpha = 1;
        for (const p of world.portals) {
          if (p.x < x0 || p.x > x1) continue;
          const X = sx(p.x), Y = sy(p.y), c = portalCol(p), ry = p.t === 'cube' || (p.t === 'grav' && p.v > 0 && p.y > S * 2) ? S * 2 : S * 1.7;
          if (p.t === 'speed') {
            cx.fillStyle = rgb(c); const n = p.v > 1 ? 3 : 1;
            for (let k = 0; k < n; k++) { const xx = X - 14 + k * 12; cx.beginPath(); cx.moveTo(xx, Y - 20); cx.lineTo(xx + 14, Y); cx.lineTo(xx, Y + 20); cx.lineTo(xx + 6, Y); cx.closePath(); cx.fill(); }
            continue;
          }
          const gr = cx.createRadialGradient(X, Y, 0, X, Y, ry); gr.addColorStop(0, rgb(c, .35)); gr.addColorStop(1, rgb(c, 0));
          cx.fillStyle = gr; cx.beginPath(); cx.ellipse(X, Y, S * .5, ry, 0, 0, Math.PI * 2); cx.fill();
          cx.strokeStyle = rgb(c, .35); cx.lineWidth = 10; cx.stroke();
          cx.strokeStyle = rgb(mix(c, WHITE, .3)); cx.lineWidth = 4; cx.stroke();
          cx.fillStyle = '#fff';
          for (let k = 0; k < 4; k++) { const a = t * 3 + k * Math.PI / 2; cx.fillRect(X + Math.cos(a) * S * .5 - 2, Y + Math.sin(a) * ry - 2, 4, 4); }
          if (p.t === 'grav') { cx.fillStyle = rgb(c); text(p.v < 0 ? '▲' : '▼', X, Y + 6, 16, rgb(c)); }
        }
        for (const st of world.stars) {
          if (st.got || st.x < x0 || st.x > x1) continue;
          const X = sx(st.x), Y = sy(st.y) + Math.sin(t * 4 + st.x) * 4;
          cx.fillStyle = 'rgba(255,211,78,.18)'; cx.beginPath(); cx.arc(X, Y, 20 + pulse * 6, 0, Math.PI * 2); cx.fill();
          cx.save(); cx.translate(X, Y); cx.rotate(t * 2); cx.fillStyle = '#ffd34e';
          cx.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 6 : 14, a = k * Math.PI / 5; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } cx.closePath(); cx.fill();
          cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.stroke(); cx.restore();
        }
        // ligne d'arrivée : un portail lumineux en damier
        const fxp = sx(world.len);
        if (fxp < VW + 20) {
          for (let k = 0, top = sy(VH + camY); k * 20 < fy - top; k++) { cx.fillStyle = k % 2 ? rgb(P.line) : '#fff'; cx.fillRect(fxp, top + k * 20, 10, 10); cx.fillStyle = k % 2 ? '#fff' : rgb(P.line); cx.fillRect(fxp + 10, top + k * 20 + 10, 10, 10); }
          const fg = cx.createLinearGradient(fxp, 0, fxp + 160, 0); fg.addColorStop(0, rgb(P.line, .35)); fg.addColorStop(1, rgb(P.line, 0)); cx.fillStyle = fg; cx.fillRect(fxp + 20, 0, 160, fy);
        }
        // "Essai n", écrit dans le décor comme dans le jeu d'origine
        text(`${T.attempt} ${run.att}`, sx(S * 9), sy(S * 4.6), 38, LIGHT ? '#3a2b29' : '#fff', 'center', LIGHT ? 0 : 10);
        // braises et fumée du vaisseau
        for (const e of embers) { const k = 1 - e.t / e.l; cx.globalAlpha = k; cx.fillStyle = e.ship ? rgb(mix(P.sunA, P.obj, 1 - k)) : rgb(mix(HOT, WHITE, k * .5)); const z = (e.ship ? 7 : 5) * k + 1; cx.fillRect(e.x - z / 2, e.y - z / 2, z, z); }
        cx.globalAlpha = 1;
        // le joueur : le cube du site, qui chauffe avec le combo ; dans le vaisseau, il est assis dessus
        if (!dead && !won) {
          const c1 = mix(P.line, HOT, heat), c2 = mix(P.obj, WHITE, heat * .6);
          trail.forEach((p, i) => { if (!i) return; cx.globalAlpha = (1 - i / trail.length) * .28; cx.save(); cx.translate(sx(p.x) + S / 2 - i * 7, sy(p.y + S / 2)); cx.rotate(p.r); cx.fillStyle = rgb(c1); cx.fillRect(-S / 2, -S / 2, S, S); cx.restore(); });
          cx.globalAlpha = 1;
          cx.save(); cx.translate(sx(s.dist) + S / 2, sy(s.y + S / 2));
          if (s.ship) {
            cx.rotate(rot);
            cx.save(); cx.translate(-2, -S * .18); cubeBody(S * .55, c1, c2, P); cx.restore();
            cx.beginPath(); cx.moveTo(-S * .75, S * .05); cx.lineTo(S * .2, S * .05); cx.lineTo(S * .8, S * .28); cx.lineTo(S * .1, S * .48); cx.lineTo(-S * .75, S * .48); cx.closePath();
            const hg = cx.createLinearGradient(0, 0, 0, S * .5); hg.addColorStop(0, rgb(c1)); hg.addColorStop(1, rgb(c2));
            cx.fillStyle = hg; cx.fill(); cx.strokeStyle = LIGHT ? '#3a2b29' : '#fff'; cx.lineWidth = 2.5; cx.stroke();
          } else {
            cx.rotate(rot); const sq = squash * (s.g > 0 ? 1 : -1); cx.scale(1 + sq * .6, 1 - sq * .6);
            cx.shadowColor = rgb(c1); cx.shadowBlur = 14 + pulse * 12 + heat * 16;
            cubeBody(S, c1, c2, P);
          }
          cx.restore();
        }
        // pétales de sakura en thème clair
        if (LIGHT) {
          cx.fillStyle = '#f5a8c4';
          for (const p of petals) {
            const X = ((p.x * VW - t * 40 * p.v - s.dist * .3 * p.v) % VW + VW) % VW, Y = ((p.y * VH + t * 30 * p.v) % VH + VH) % VH;
            cx.save(); cx.translate(X, Y); cx.rotate(p.r + t * p.v); cx.globalAlpha = .7; cx.beginPath(); cx.ellipse(0, 0, p.s, p.s * .55, 0, 0, Math.PI * 2); cx.fill(); cx.restore();
          }
          cx.globalAlpha = 1;
        }
        cx.restore();
        cx.save(); if (A.shake && !reduced) cx.translate((Math.random() - .5) * A.shake * 26, (Math.random() - .5) * A.shake * 26); fxDraw(); cx.restore();
        // barre de progression et compteurs
        const ink = LIGHT ? '#3a2b29' : '#fff', soft = LIGHT ? '#8f7a75' : '#a9a4d4';
        const pc = Math.min(100, Math.floor(s.dist / world.len * 100)), narrow = W < 700;
        const bw = narrow ? W - 140 : Math.min(360, W * .5), bx = narrow ? 24 : W / 2 - bw / 2, ly = narrow ? 64 : 34;
        cx.fillStyle = LIGHT ? 'rgba(58,43,41,.12)' : 'rgba(0,0,0,.35)'; cx.fillRect(bx, 22, bw, 12);
        const pg = cx.createLinearGradient(bx, 0, bx + bw, 0); pg.addColorStop(0, rgb(P.line)); pg.addColorStop(1, rgb(P.obj));
        cx.fillStyle = pg; cx.fillRect(bx, 22, bw * pc / 100, 12);
        if (run.best) { cx.fillStyle = '#ffd34e'; cx.fillRect(bx + bw * run.best / 100 - 1, 18, 3, 20); }
        text(pc + '%', bx + bw + 12, 34, 15, ink, 'left');
        text(`${T.lvl} ${run.level} · ${T.best} ${run.best}%`, 24, ly, 13, soft, 'left');
        text(`★ ${stars}/${world.stars.length}`, 24, ly + 26, 16, '#ffd34e', 'left', 8);
        if (combo > 1) text(`x${combo}`, 24, ly + 52, 14 + Math.min(combo, 8) * 2, '#ff8a3d', 'left', 12);
        if (introT > 0) { cx.globalAlpha = Math.min(1, introT); text(T.help, W / 2, H * .22, Math.min(15, W / 48), ink); cx.globalAlpha = 1; }
        if (tipT > 0 && !dead) { cx.globalAlpha = Math.min(1, tipT); text(tip, W / 2, H * .2, 18, '#ffd34e', 'center', 10); cx.globalAlpha = 1; }
        if (won) { text(T.done, W / 2, H * .38, 44, rgb(P.line), 'center', 24); text(`★ ${stars}/${world.stars.length}`, W / 2, H * .38 + 50, 24, '#ffd34e', 'center', 12); }
      },
    };

    // un bloc : fond sombre, trame de pixels côté éclairé, contour néon (halo dessiné en trait large, sans flou coûteux)
    function blk(X, Y, w, h, P, flip) {
      cx.fillStyle = rgb(P.fill); cx.fillRect(X, Y, w, h);
      cx.save(); cx.translate(X, flip ? Y + h : Y); if (flip) cx.scale(1, -1);
      cx.globalAlpha = LIGHT ? .5 : .55; cx.fillStyle = layers.pat; cx.fillRect(0, 0, w, Math.min(h, 250)); cx.restore();
      cx.strokeStyle = rgb(P.obj, .22); cx.lineWidth = 8; cx.strokeRect(X, Y, w, h);
      cx.strokeStyle = rgb(P.obj); cx.lineWidth = 2; cx.strokeRect(X + 1, Y + 1, w - 2, h - 2);
      if (w > 20 && h > 20) { cx.strokeStyle = rgb(P.line, .3); cx.lineWidth = 1.5; cx.strokeRect(X + 7, Y + 7, w - 14, h - 14); }
    }
    function cubeBody(z, c1, c2, P) {
      const g = cx.createLinearGradient(-z / 2, -z / 2, z / 2, z / 2); g.addColorStop(0, rgb(c1)); g.addColorStop(1, rgb(c2));
      cx.fillStyle = g; cx.fillRect(-z / 2, -z / 2, z, z); cx.shadowBlur = 0;
      cx.fillStyle = rgb(P.spk); const i = z * .2; cx.fillRect(-z / 2 + i, -z / 2 + i, z - i * 2, z - i * 2);
      cx.fillStyle = rgb(c1); const e = z * .16;
      cx.fillRect(-z * .26, -z * .18, e, e * (heat > .6 ? .45 : 1)); cx.fillRect(z * .1, -z * .18, e, e * (heat > .6 ? .45 : 1)); cx.fillRect(-z * .22, z * .12, z * .44, z * .08);
      cx.strokeStyle = LIGHT ? '#3a2b29' : '#fff'; cx.lineWidth = z / 14; cx.strokeRect(-z / 2 + 1, -z / 2 + 1, z - 2, z - 2);
    }
  };
})();
