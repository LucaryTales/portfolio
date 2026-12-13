/* Micro : trois mini-jeux express en cubes (dans l'esprit des jeux de poche faits de blocs), une seule commande chacun.
   Pile : empiler des dalles qui glissent ; Couloirs : changer de voie pour éviter les blocs ; Panier : doser son tir.
   Chargé par arcade.js (commande "micro" dans la console), qui fournit la fenêtre, le son et les effets. */
window.arcadeMicro = A => {
  const { FR, LIGHT, C, cx, text, beep, noise, sfx, pop, burst, fxUpdate, fxDraw, keys, reduced, touchOnly } = A;
  A.loadSfx(['jump', 'die', 'win', 'pickup', 'star', 'pad', 'swap', 'mile']);
  const T = FR
    ? { title: 'MICRO', sub: 'Trois mini-jeux express', best: 'Record', menu: '◀ Menu', retry: touchOnly ? 'Touche pour rejouer' : 'Clic ou Espace pour rejouer', over: 'Perdu !', newBest: 'Nouveau record !', perfect: 'Parfait !', swish: 'Swish !',
        names: ['Pile', 'Couloirs', 'Panier'],
        helps: [touchOnly ? 'Touche pour poser la dalle' : 'Clic ou Espace : poser la dalle', touchOnly ? 'Touche à gauche ou à droite pour changer de voie' : '← → ou clic à gauche / à droite', touchOnly ? 'Maintiens pour doser, relâche pour tirer' : 'Maintiens Espace ou le clic, relâche pour tirer'],
        pick: touchOnly ? 'Touche un jeu' : '← → pour choisir · Entrée pour jouer', back: 'Retour arrière : menu' }
    : { title: 'MICRO', sub: 'Three express mini-games', best: 'Best', menu: '◀ Menu', retry: touchOnly ? 'Tap to retry' : 'Click or Space to retry', over: 'Game over!', newBest: 'New best!', perfect: 'Perfect!', swish: 'Swish!',
        names: ['Stack', 'Lanes', 'Hoop'],
        helps: [touchOnly ? 'Tap to drop the slab' : 'Click or Space: drop the slab', touchOnly ? 'Tap left or right to switch lanes' : '← → or click left / right', touchOnly ? 'Hold to charge, release to shoot' : 'Hold Space or click, release to shoot'],
        pick: touchOnly ? 'Tap a game' : '← → to pick · Enter to play', back: 'Backspace: menu' };
  const IDS = ['pile', 'couloirs', 'panier'];
  let best = {}; try { best = JSON.parse(localStorage.getItem('micro.best')) || {}; } catch { }
  const saveBest = (id, v) => { if (v > (best[id] || 0)) { best[id] = v; try { localStorage.setItem('micro.best', JSON.stringify(best)); } catch { } return true; } return false; };

  // ---------- cubes en vue isométrique ----------
  // teinte : du cyan au violet puis au rose, comme le reste du site
  const HUE = t => 190 + (t % 1) * 130;
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  const L0 = LIGHT ? 72 : 58, SAT = LIGHT ? 70 : 85;
  let s = 30, ox = 0, oy = 0;
  const P = (x, y, z) => [ox + (x - y) * s * .866, oy + (x + y) * s * .5 - z * s];
  const quad = (a, b, c, d, fill) => { cx.beginPath(); cx.moveTo(...a); cx.lineTo(...b); cx.lineTo(...c); cx.lineTo(...d); cx.closePath(); cx.fillStyle = fill; cx.fill(); };
  const cube = (x, y, z, w, d, h, hue, alpha = 1, l = L0) => {
    quad(P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z), hsl(hue, SAT, l - 8, alpha));
    quad(P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z), hsl(hue, SAT, l - 20, alpha));
    quad(P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h), hsl(hue, SAT, l + 10, alpha));
  };
  const flat = (x, y, w, d, fill) => quad(P(x, y, 0), P(x + w, y, 0), P(x + w, y + d, 0), P(x, y + d, 0), fill);

  // ---------- état commun ----------
  let scene = 'menu', sel = 0, t = 0, over = false, overT = 0, score = 0, newBest = false, held = false, G = null;
  const start = i => { sel = i; scene = IDS[i]; over = false; overT = 0; score = 0; newBest = false; G = INIT[scene](); beep(440, .08, 'square', .04, 880); };
  const toMenu = () => { scene = 'menu'; G = null; beep(330, .06, 'square', .03, 220); };
  const lose = () => {
    if (over) return; over = true; overT = 0; newBest = saveBest(scene, score);
    sfx('die', .5) || beep(200, .4, 'sawtooth', .06, 50); A.shake = .5; A.flashA = .25; A.flashC = C.hit;
    if (newBest) setTimeout(() => sfx('win', .45) || [523, 659, 784].forEach((f, i) => beep(f, .12, 'square', .04, 0, i * .09)), 500);
  };
  const menuBtn = () => ({ x: 16, y: 16, w: 104, h: 38 });
  const inBtn = (e, b) => e.clientX >= b.x && e.clientX <= b.x + b.w && e.clientY >= b.y && e.clientY <= b.y + b.h;

  /* ================= Pile ================= */
  const pile = {
    init: () => ({ layers: [{ x: 0, y: 0, w: 4, d: 4 }], cur: null, axis: 'x', v: 4.2, debris: [], cam: 0, combo: 0, flashL: -1 }),
    spawn(g) {
      const top = g.layers.at(-1); g.axis = g.layers.length % 2 ? 'x' : 'y';
      g.cur = { ...top, dir: 1 }; g.cur[g.axis] = top[g.axis] - 6; g.v = Math.min(9, 4.2 + g.layers.length * .12);
    },
    drop(g) {
      if (over) return;
      const top = g.layers.at(-1), c = g.cur, a = g.axis, sz = a === 'x' ? 'w' : 'd';
      if (Math.abs(c[a] - top[a]) < .14) { c[a] = top[a]; } // assez proche : on aligne pile
      const st = Math.max(c[a], top[a]), en = Math.min(c[a] + c[sz], top[a] + top[sz]), ov = en - st;
      const z = g.layers.length * .5;
      if (ov <= .02) { g.debris.push({ ...c, z, vz: 0, hue: HUE(g.layers.length / 24) }); g.cur = null; return lose(); }
      if (ov < c[sz] - .001) { // la partie qui dépasse tombe
        const cut = { ...c, z, vz: 0, hue: HUE(g.layers.length / 24) };
        if (c[a] < top[a]) cut[sz] = top[a] - c[a]; else { cut[a] = en; cut[sz] = c[a] + c[sz] - en; }
        g.debris.push(cut); g.combo = 0; sfx('pad', .3, 1 + g.layers.length * .02) || beep(300 + g.layers.length * 12, .07, 'square', .04);
      } else {
        g.combo++; g.flashL = g.layers.length; pop(T.perfect + (g.combo > 1 ? ' ×' + g.combo : ''), A.W / 2, A.H * .25, C.a, 22);
        sfx('star', .4, 2 ** (Math.min(g.combo, 12) / 12)) || beep(660 * 2 ** (g.combo / 12), .1, 'square', .05);
      }
      const nl = { x: c.x, y: c.y, w: c.w, d: c.d }; nl[a] = st; nl[sz] = ov;
      if (g.combo >= 3 && ov < 4) { const grow = Math.min(.3, 4 - ov); nl[sz] += grow; nl[a] -= grow / 2; } // série parfaite : la dalle regrandit un peu
      g.layers.push(nl); score = g.layers.length - 1; pile.spawn(g);
      if (score % 10 === 0) { pop(String(score), A.W / 2, A.H * .32, C.b, 30); sfx('mile', .4); }
    },
    update(g, dt) {
      if (!g.cur && !over) pile.spawn(g);
      if (g.cur && !over) { const a = g.axis, top = g.layers.at(-1); g.cur[a] += g.cur.dir * g.v * dt; if (Math.abs(g.cur[a] - top[a]) > 6) { g.cur[a] = top[a] + Math.sign(g.cur[a] - top[a]) * 6; g.cur.dir *= -1; } }
      for (const d of g.debris) { d.vz -= 22 * dt; d.z += d.vz * dt; }
      g.debris = g.debris.filter(d => d.z > -30);
      const target = Math.max(0, g.layers.length * .5 - 2); g.cam += (target - g.cam) * Math.min(1, dt * 4);
    },
    draw(g) {
      const W = A.W, H = A.H; s = Math.min(W, H) / 22; ox = W / 2; oy = H * .58 + g.cam * s;
      const n = g.layers.length, from = Math.max(0, n - 40);
      cube(0, 0, -12, 4, 4, 12 + from * .5, HUE(0), 1, L0 - 18); // socle
      for (let i = from; i < n; i++) { const L = g.layers[i]; cube(L.x, L.y, i * .5, L.w, L.d, .5, HUE(i / 24), 1, i === g.flashL && t % .2 < .1 ? L0 + 18 : L0); }
      if (g.cur) cube(g.cur.x, g.cur.y, n * .5, g.cur.w, g.cur.d, .5, HUE(n / 24));
      for (const d of g.debris) cube(d.x, d.y, d.z, d.w, d.d, .5, d.hue, Math.max(0, Math.min(1, 1 + d.z / 8)));
      text(String(score), W / 2, 110, 64, C.ink, 'center', 18);
    },
    key: (g, k) => { if (k === ' ' || k === 'enter' || k === 'arrowdown') pile.drop(g); },
    tap: g => pile.drop(g),
  };

  /* ================= Couloirs ================= */
  const lanes = {
    init: () => ({ lane: 1, px: 1, rows: [], dist: 0, v: 7, gap: 0, coins: 0, tilt: 0 }),
    move(g, d) { if (over) return; const n = Math.max(0, Math.min(2, g.lane + d)); if (n !== g.lane) { g.lane = n; g.tilt = d; sfx('swap', .25) || beep(520 + d * 60, .05, 'square', .03); } },
    update(g, dt) {
      if (over) return;
      g.v = Math.min(18, 7 + g.dist / 60); const dy = g.v * dt; g.dist += dy;
      g.px += (g.lane - g.px) * Math.min(1, dt * 16); g.tilt *= Math.pow(.001, dt);
      for (const r of g.rows) r.y += dy;
      g.gap -= dy;
      if (g.gap <= 0) { // une nouvelle rangée tout au fond, avec toujours une voie libre
        const free = Math.random() * 3 | 0, others = [0, 1, 2].filter(l => l !== free);
        const blocks = g.dist > 40 && Math.random() < .55 ? others : [others[Math.random() * 2 | 0]];
        g.rows.push({ y: -28 - g.gap, blocks, coin: Math.random() < .45 ? free : -1, h: .6 + Math.random() * .9 });
        g.gap += Math.max(4.2, 7.5 - g.dist / 120);
      }
      for (const r of g.rows) {
        if (r.y > -.75 && r.y < .75) {
          if (r.blocks.includes(Math.round(g.px))) return lose();
          if (r.coin === Math.round(g.px)) { r.coin = -1; g.coins++; sfx('pickup', .35, 1.2) || beep(988, .08, 'square', .04); pop('+5', A.W * .42, A.H * .5, C.a, 20); }
        }
      }
      g.rows = g.rows.filter(r => r.y < 6);
      score = Math.floor(g.dist / 2) + g.coins * 5;
    },
    draw(g) {
      const W = A.W, H = A.H; s = Math.min(W / 15, H / 11.5);
      ox = W * (W < 640 ? .3 : .42) - 1.5 * s * .866; oy = H * .7 - 1.5 * s * .5;
      const fr = g.dist % 2;
      for (let y = -30; y < 6; y += 1) for (let l = 0; l < 3; l++) {
        const yy = y + fr, odd = (Math.floor(y - Math.floor(g.dist)) + l) % 2 === 0;
        flat(l + .04, yy + .04, .92, .92, hsl(HUE(.35), LIGHT ? 40 : 45, LIGHT ? (odd ? 90 : 86) : (odd ? 16 : 12)));
      }
      // tout ce qui dépasse du sol, du fond vers l'avant
      const items = [];
      for (const r of g.rows) { for (const b of r.blocks) items.push({ k: b + r.y, f: () => cube(b + .08, r.y - .42, 0, .84, .84, r.h, HUE(.85 + b * .05)) }); if (r.coin >= 0) items.push({ k: r.coin + r.y, f: () => { const sp = Math.abs(Math.sin(t * 4)) * .3 + .05; cube(r.coin + .5 - sp / 2, r.y - .15, .5 + Math.sin(t * 5 + r.y) * .1, sp, .3, .3, 190, 1, L0 + 14); } }); }
      if (!over || t % .2 < .1) items.push({ k: g.px + .1, f: () => cube(g.px + .17, -.33, Math.abs(Math.sin(g.dist * 1.6)) * .12, .66, .66, .66, HUE(.05), 1, L0 + 6) });
      items.sort((a, b) => a.k - b.k).forEach(i => i.f());
      text(String(score), W / 2, 110, 56, C.ink, 'center', 18);
    },
    key: (g, k) => { if (k === 'arrowleft' || k === 'a' || k === 'q') lanes.move(g, -1); if (k === 'arrowright' || k === 'd') lanes.move(g, 1); },
    tap: (g, e) => lanes.move(g, e.clientX < A.W / 2 ? -1 : 1),
  };

  /* ================= Panier ================= */
  const hoop = {
    init: () => { const g = { balls: 3, ball: null, p: 0, pd: 1, charging: false, hx: 0, hy: 0, k: 1, streak: 0, phase: 0 }; hoop.place(g, true); hoop.reset(g); return g; },
    place(g, first) { g.hx = first ? .7 : .55 + Math.random() * .3; g.hy = first ? .45 : .3 + Math.random() * .3; g.phase = Math.random() * 6; },
    geo(g) { const W = A.W, H = A.H, k = Math.min(W, H) / 700, mv = score >= 5 ? Math.sin(t * .9 + g.phase) * W * .06 : 0; return { k, x: W * g.hx + mv, y: H * g.hy, R: 38 * k, r: 15 * k, bx: W * .16, by: H * .74, gr: 1900 * k }; },
    reset(g) { g.ball = null; g.p = 0; g.charging = false; },
    release(g) {
      if (!g.charging || over) return; g.charging = false;
      const q = hoop.geo(g), ang = 1.02, dx = q.x - q.bx, dy = q.by - q.y; // portée nécessaire pour un tir parfait, puis on dose autour
      const vNeed = Math.sqrt(q.gr * dx * dx / (2 * Math.cos(ang) ** 2 * Math.max(1, dx * Math.tan(ang) - dy)));
      const v = vNeed * (.72 + g.p * .56);
      g.ball = { x: q.bx, y: q.by, vx: Math.cos(ang) * v, vy: -Math.sin(ang) * v, rim: false, above: false, t: 0, spin: 0, done: false };
      sfx('jump', .35, .8 + g.p * .4) || beep(300 + g.p * 300, .1, 'triangle', .05, 600);
    },
    update(g, dt) {
      if (over) return;
      if (g.charging) { g.p += g.pd * dt * 1.15; if (g.p > 1) { g.p = 1; g.pd = -1; } if (g.p < 0) { g.p = 0; g.pd = 1; } if (!held && !keys.has(' ')) hoop.release(g); }
      const b = g.ball; if (!b) return;
      const q = hoop.geo(g); b.t += dt;
      for (let i = 0; i < 3; i++) { // trois petits pas : les rebonds sur l'arceau restent propres
        const h = dt / 3; b.vy += q.gr * h; b.x += b.vx * h; b.y += b.vy * h; b.spin += b.vx * h * .02;
        for (const ex of [q.x - q.R, q.x + q.R]) { // les deux bords de l'arceau
          const ddx = b.x - ex, ddy = b.y - q.y, d = Math.hypot(ddx, ddy), m = q.r + 4 * q.k;
          if (d < m && d > 0) { const nx = ddx / d, ny = ddy / d, dot = b.vx * nx + b.vy * ny; if (dot < 0) { b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; b.rim = true; beep(180, .05, 'square', .03); } b.x = ex + nx * m; b.y = q.y + ny * m; }
        }
        const bx = q.x + q.R + 8 * q.k; // panneau
        if (b.x + q.r > bx && b.x - q.r < bx + 8 * q.k && b.y > q.y - 90 * q.k && b.y < q.y + 8 * q.k && b.vx > 0) { b.vx *= -.6; b.x = bx - q.r; b.rim = true; noise(.05, .04, 2000); }
        if (b.y < q.y - q.r) b.above = true;
        if (!b.done && b.above && b.vy > 0 && b.y > q.y && b.y < q.y + q.r * 2 && Math.abs(b.x - q.x) < q.R - q.r * .4) { // panier !
          b.done = true; score++; g.streak++;
          const sw = !b.rim; pop(sw ? T.swish : '+1', q.x, q.y - 40 * q.k, sw ? C.a : C.b, sw ? 26 : 22);
          sfx(sw ? 'star' : 'pickup', .45, 1 + Math.min(g.streak, 8) * .06) || beep(sw ? 1047 : 784, .12, 'square', .05);
          burst(q.x, q.y + 10, sw ? 26 : 14, [C.a, C.b, C.c]);
          if (sw && g.balls < 3) { g.balls++; pop('+1 ●', q.x, q.y - 80 * q.k, C.green, 18); }
        }
      }
      if (b.y > A.H + 60 || b.x < -60 || b.x > A.W + 60 || b.t > 4) {
        if (!b.done) { g.streak = 0; g.balls--; beep(150, .2, 'triangle', .05, 80); if (g.balls <= 0) return lose(); }
        else hoop.place(g);
        hoop.reset(g);
      }
    },
    draw(g) {
      const W = A.W, H = A.H, q = hoop.geo(g);
      // sol en dalles
      s = Math.min(W, H) / 14;
      cx.fillStyle = hsl(HUE(.35), LIGHT ? 40 : 45, LIGHT ? 88 : 12); cx.fillRect(0, q.by + q.r, W, H - q.by);
      cx.fillStyle = hsl(HUE(.3), SAT, L0); cx.fillRect(0, q.by + q.r, W, 4);
      // poteau, panneau, arceau, filet
      const bx = q.x + q.R + 8 * q.k;
      cx.fillStyle = hsl(HUE(.5), SAT, L0 - 20); cx.fillRect(bx + 8 * q.k, q.y - 60 * q.k, 10 * q.k, q.by + q.r - q.y + 60 * q.k);
      cx.fillStyle = hsl(HUE(.45), SAT, L0 + 8); cx.fillRect(bx, q.y - 90 * q.k, 8 * q.k, 98 * q.k);
      cx.strokeStyle = hsl(HUE(.95), 90, LIGHT ? 60 : 68); cx.lineWidth = 2;
      for (let i = 0; i <= 4; i++) { cx.beginPath(); cx.moveTo(q.x - q.R + i * q.R / 2, q.y); cx.lineTo(q.x - q.R * .55 + i * q.R * .275, q.y + 44 * q.k); cx.stroke(); }
      cx.lineWidth = 5 * q.k; cx.shadowColor = C.hit; cx.shadowBlur = 12; cx.beginPath(); cx.moveTo(q.x - q.R, q.y); cx.lineTo(q.x + q.R, q.y); cx.stroke(); cx.shadowBlur = 0;
      // la balle : un cube arrondi qui tourne
      const b = g.ball || { x: q.bx, y: q.by, spin: 0 };
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.spin); cx.fillStyle = hsl(HUE(.05), SAT, L0 + 6); cx.shadowColor = C.a; cx.shadowBlur = 14;
      cx.beginPath(); cx.roundRect(-q.r, -q.r, q.r * 2, q.r * 2, q.r * .45); cx.fill(); cx.shadowBlur = 0;
      cx.fillStyle = hsl(HUE(.05), SAT, L0 - 14); cx.fillRect(-q.r, -2 * q.k, q.r * 2, 4 * q.k); cx.restore();
      // jauge de puissance
      if (!g.ball && !over) {
        const gx = q.bx - 40 * q.k, gy = q.by - 110 * q.k, gh = 90 * q.k;
        cx.strokeStyle = C.soft; cx.lineWidth = 2; cx.strokeRect(gx, gy, 12 * q.k, gh);
        const fill = g.charging ? g.p : 0; cx.fillStyle = fill > .4 && fill < .6 ? C.a : C.b; cx.fillRect(gx + 2, gy + gh - (gh - 4) * fill - 2, 12 * q.k - 4, (gh - 4) * fill);
        cx.globalAlpha = .5; cx.fillStyle = C.a; cx.fillRect(gx - 4, gy + gh * .4, 12 * q.k + 8, 2); cx.fillRect(gx - 4, gy + gh * .6, 12 * q.k + 8, 2); cx.globalAlpha = 1;
      }
      text(String(score), W / 2, 110, 56, C.ink, 'center', 18);
      text('● '.repeat(g.balls).trim(), W / 2, 146, 18, C.a, 'center', 8);
    },
    key: (g, k) => { if (k === ' ' && !g.ball && !over) { g.charging = true; g.p = 0; g.pd = 1; } },
    tap: g => { if (!g.ball && !over) { g.charging = true; g.p = 0; g.pd = 1; } },
  };

  const GAMES = { pile, couloirs: lanes, panier: hoop };
  const INIT = { pile: pile.init, couloirs: lanes.init, panier: hoop.init };

  /* ================= menu ================= */
  const cards = () => {
    const W = A.W, H = A.H, narrow = W < 640, cw = narrow ? Math.min(W - 40, 340) : Math.min(260, (W - 80) / 3), ch = narrow ? Math.min(150, (H - 260) / 3) : 300;
    return IDS.map((_, i) => narrow ? { x: (W - cw) / 2, y: 170 + i * (ch + 14), w: cw, h: ch } : { x: W / 2 - (cw * 3 + 40) / 2 + i * (cw + 20), y: H / 2 - ch / 2 + 20, w: cw, h: ch });
  };
  const drawIcon = (i, c, now) => {
    const big = c.h > 200; s = Math.min(c.w, c.h) / (big ? 9 : 11); ox = c.x + c.w / 2; oy = c.y + c.h * (big ? .38 : .36);
    if (i === 0) { for (let k = 0; k < 5; k++) cube(-1 + Math.sin(k * 1.7) * .25, -1, k * .5 - 1, 2, 2, .5, HUE(k / 8)); const sw = Math.sin(now * 2) * 1.5; cube(-1 + sw, -1, 1.5, 2, 2, .5, HUE(5 / 8)); }
    if (i === 1) { for (let y = -2; y < 2; y++) for (let l = -1; l < 2; l++) flat(l, y, .94, .94, hsl(HUE(.35), 40, LIGHT ? 86 : 16)); cube(-.9, -2 + (now % 1) * 1.5, 0, .8, .8, .8, HUE(.85)); cube(.15, .4, Math.abs(Math.sin(now * 5)) * .15, .66, .66, .66, HUE(.05)); }
    if (i === 2) { const k = s / 30; cx.strokeStyle = C.hit; cx.lineWidth = 4 * k; cx.beginPath(); cx.moveTo(ox + 4 * k, oy - 10 * k); cx.lineTo(ox + 46 * k, oy - 10 * k); cx.stroke(); cx.fillStyle = hsl(HUE(.45), SAT, L0 + 8); cx.fillRect(ox + 48 * k, oy - 50 * k, 6 * k, 50 * k);
      const ph = (now * .8) % 1, bx = ox - 50 * k + ph * 80 * k, by = oy + 30 * k - Math.sin(ph * Math.PI) * 70 * k; cx.fillStyle = hsl(HUE(.05), SAT, L0 + 6); cx.beginPath(); cx.roundRect(bx - 9 * k, by - 9 * k, 18 * k, 18 * k, 7 * k); cx.fill(); }
  };
  const drawMenu = () => {
    const W = A.W, H = A.H;
    text(T.title, W / 2, 86, 54, C.a, 'center', 22); text(T.sub, W / 2, 120, 15, C.soft);
    cards().forEach((c, i) => {
      const on = i === sel;
      cx.fillStyle = on ? hsl(HUE(i / 3 + .1), SAT, L0, LIGHT ? .22 : .16) : (LIGHT ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.03)'); cx.fillRect(c.x, c.y, c.w, c.h);
      cx.strokeStyle = on ? C.a : C.soft; cx.lineWidth = on ? 3 : 1; if (on) { cx.shadowColor = C.a; cx.shadowBlur = 14; } cx.strokeRect(c.x + .5, c.y + .5, c.w - 1, c.h - 1); cx.shadowBlur = 0;
      cx.save(); cx.beginPath(); cx.rect(c.x, c.y, c.w, c.h); cx.clip(); drawIcon(i, c, t); cx.restore();
      const big = c.h > 200;
      text(T.names[i].toUpperCase(), c.x + c.w / 2, c.y + c.h - (big ? 56 : 40), big ? 24 : 18, C.ink, 'center', on ? 10 : 0);
      text(`${T.best} ${best[IDS[i]] || 0}`, c.x + c.w / 2, c.y + c.h - (big ? 26 : 16), 12, C.soft);
    });
    text(T.pick, W / 2, H - 40, 12, C.soft);
  };

  /* ================= boucle ================= */
  return {
    resize() {},
    key(k) {
      if (scene === 'menu') {
        if (k === 'arrowleft' || k === 'arrowup') sel = (sel + 2) % 3;
        if (k === 'arrowright' || k === 'arrowdown') sel = (sel + 1) % 3;
        if (k.startsWith('arrow')) beep(440 + sel * 110, .04, 'square', .03);
        if (k === 'enter' || k === ' ') start(sel);
        if (k === '1' || k === '2' || k === '3') start(+k - 1);
        return;
      }
      if (k === 'backspace') return toMenu();
      if (over) { if (overT > .5 && (k === ' ' || k === 'enter')) start(sel); return; }
      GAMES[scene].key(G, k);
    },
    tap(e) {
      held = true;
      if (scene === 'menu') { const i = cards().findIndex(c => inBtn(e, c)); if (i >= 0) start(i); return; }
      if (inBtn(e, menuBtn())) return toMenu();
      if (over) { if (overT > .5) start(sel); return; }
      GAMES[scene].tap(G, e);
    },
    tup() { held = false; },
    update(dt) {
      t += dt; fxUpdate(dt); if (over) overT += dt;
      if (scene !== 'menu') GAMES[scene].update(G, dt);
    },
    draw() {
      const W = A.W, H = A.H, sh = reduced ? 0 : A.shake;
      cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
      cx.save(); if (sh) cx.translate((Math.random() - .5) * sh * 18, (Math.random() - .5) * sh * 18);
      if (scene === 'menu') drawMenu();
      else {
        GAMES[scene].draw(G);
        const b = menuBtn(); cx.strokeStyle = C.soft; cx.lineWidth = 1; cx.strokeRect(b.x + .5, b.y + .5, b.w, b.h); text(T.menu, b.x + b.w / 2, b.y + 25, 13, C.ink);
        if (!over && score === 0) text(T.helps[IDS.indexOf(scene)], W / 2, H - 40, 13, C.soft);
        if (over) {
          cx.fillStyle = LIGHT ? 'rgba(251,243,241,.72)' : 'rgba(7,6,26,.6)'; cx.fillRect(0, 0, W, H);
          text(T.over, W / 2, H / 2 - 40, 44, C.hit, 'center', 18);
          text(`${score}`, W / 2, H / 2 + 18, 40, C.ink, 'center', 12);
          text(newBest ? T.newBest : `${T.best} ${best[scene] || 0}`, W / 2, H / 2 + 52, 15, newBest ? C.a : C.soft, 'center', newBest ? 10 : 0);
          if (overT > .5) text(T.retry, W / 2, H / 2 + 92, 13, C.soft);
          if (!touchOnly) text(T.back, W / 2, H / 2 + 116, 11, C.soft);
        }
      }
      fxDraw(); cx.restore();
    },
  };
};
