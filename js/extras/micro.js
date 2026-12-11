/* Arcade : la cassette du pied de page (ou "arcade" dans la console) ouvre ce menu.
   Deux jeux de physique à niveaux courts, Démolition et Golf cube (moteur Matter.js, chargé à la demande),
   plus les jeux déjà cachés sur le site (Dash, Doom, le puzzle), qui ne s'ouvrent qu'une fois découverts.
   Chargé par arcade.js, qui fournit la fenêtre, le son et les effets. */
window.arcadeMicro = A => {
  const { FR, LIGHT, C, cx, text, beep, noise, sfx, pop, burst, fxUpdate, fxDraw, reduced, touchOnly } = A;
  A.loadSfx(['jump', 'die', 'win', 'pickup', 'star', 'pad', 'punch', 'boom', 'mile', 'locked']);
  const T = FR
    ? { title: 'ARCADE', sub: 'Une cassette, plusieurs jeux', menu: '◀ Menu', lvl: 'Niveau', shots: 'Tirs', strokes: 'Coups', par: 'Par',
        win: 'Bien joué !', lose: 'Raté !', next: touchOnly ? 'Touche pour continuer' : 'Clic ou Espace pour continuer', retry: touchOnly ? 'Touche pour réessayer' : 'Clic ou Espace pour réessayer', allDone: 'Tous les niveaux sont faits !',
        locked: 'À trouver', lockedPop: 'Pas encore trouvé…', loading: 'Chargement…', offline: 'Le moteur physique n\'a pas pu se charger.',
        aimDemo: touchOnly ? 'Tire en arrière pour viser, relâche pour lancer' : 'Tire en arrière à la souris, relâche pour lancer · R : recommencer',
        aimGolf: touchOnly ? 'Tire en arrière depuis le cube, relâche pour frapper' : 'Tire en arrière à la souris, relâche pour frapper · R : recommencer',
        names: { demo: 'Démolition', golf: 'Golf cube', dash: 'Dash', doom: 'Doom', niveau: 'Puzzle' },
        subs: { demo: 'Fais tomber les bugs dans le vide', golf: 'Le moins de coups possible', dash: 'Saute au bon moment', doom: 'Rip and tear', niveau: 'Pose les bons blocs' },
        pick: touchOnly ? 'Touche une cassette' : '← → pour choisir · Entrée pour jouer', bug: 'Bug corrigé !', hole: 'Dans le trou !', out: 'Hors limites +1' }
    : { title: 'ARCADE', sub: 'One cassette, several games', menu: '◀ Menu', lvl: 'Level', shots: 'Shots', strokes: 'Strokes', par: 'Par',
        win: 'Well played!', lose: 'Missed!', next: touchOnly ? 'Tap to continue' : 'Click or Space to continue', retry: touchOnly ? 'Tap to retry' : 'Click or Space to retry', allDone: 'All levels cleared!',
        locked: 'Find it', lockedPop: 'Not found yet…', loading: 'Loading…', offline: 'The physics engine could not load.',
        aimDemo: touchOnly ? 'Pull back to aim, release to launch' : 'Pull back with the mouse, release to launch · R: restart',
        aimGolf: touchOnly ? 'Pull back from the cube, release to hit' : 'Pull back with the mouse, release to hit · R: restart',
        names: { demo: 'Demolition', golf: 'Cube golf', dash: 'Dash', doom: 'Doom', niveau: 'Puzzle' },
        subs: { demo: 'Knock the bugs into the void', golf: 'Fewest strokes wins', dash: 'Jump at the right time', doom: 'Rip and tear', niveau: 'Place the right blocks' },
        pick: touchOnly ? 'Tap a cassette' : '← → to pick · Enter to play', bug: 'Bug fixed!', hole: 'In the hole!', out: 'Out of bounds +1' };

  // ---------- progression ----------
  let prog = {}; try { prog = JSON.parse(localStorage.getItem('arcade.prog')) || {}; } catch { }
  const P = id => (prog[id] ??= { stars: {} });
  const saveProg = () => { try { localStorage.setItem('arcade.prog', JSON.stringify(prog)); } catch { } };
  const found = id => { try { return JSON.parse(localStorage.getItem('secrets') || '[]').includes(id); } catch { return false; } };

  // ---------- niveaux ----------
  // Démolition : lignes de haut en bas, la dernière posée sur la plateforme. # brique, b bug, = planche (les = qui se suivent font une seule planche)
  const DEMO = [
    { shots: 2, rows: ['..b..', '..#..', '..#..'] },
    { shots: 2, rows: ['.#..b.', '.#..#.', '.#.##.'] },
    { shots: 3, rows: ['...b...', '..###..', '.##b##.', '#######'] },
    { shots: 3, rows: ['.......', '...b...', '.=====.', '.#.b.#.', '.#.#.#.'] },
    { shots: 3, rows: ['b.....b', '#.....#', '#..b..#', '#..#..#', '#.###.#'] },
    { shots: 4, rows: ['...b...', '..###..', '..#b#..', '.#####.', '.#bbb#.', '.#####.'] },
  ];
  // Golf : sol [x1, x2, haut], murs [x, y, l, h, angle], tremplins [x, y, l], trou [x, haut], départ, par
  const GOLF = [
    { par: 2, start: [140, 480], ground: [[0, 1000, 500]], cup: [760, 500] },
    { par: 2, start: [140, 480], ground: [[0, 1000, 500]], walls: [[485, 420, 30, 160]], cup: [800, 500] },
    { par: 2, start: [140, 480], ground: [[0, 530, 500], [630, 1000, 360]], walls: [[583, 433, 190, 24, -.86]], cup: [840, 360] },
    { par: 2, start: [140, 480], ground: [[0, 380, 500], [610, 1000, 500]], cup: [830, 500] },
    { par: 3, start: [140, 480], ground: [[0, 1000, 500]], walls: [[575, 365, 30, 270]], pads: [[400, 496, 90]], cup: [830, 500] },
    { par: 3, start: [120, 480], ground: [[0, 1000, 500], [700, 960, 270, 60]], walls: [[660, 150, 180, 26]], cup: [860, 270] },
  ];

  // ---------- couleurs ----------
  const HUE = t => 190 + (t % 1) * 130, SAT = LIGHT ? 70 : 85, L0 = LIGHT ? 66 : 58;
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  const COL = { brick: 262, bug: 320, ball: 190, plank: 230 };

  // ---------- Matter.js, chargé une fois ----------
  let M = window.Matter, mState = M ? 'ok' : 'loading';
  if (!M) { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js'; s.onload = () => { M = window.Matter; mState = 'ok'; }; s.onerror = () => { mState = 'fail'; }; document.head.append(s); }

  // ---------- vue : un monde de 1000 x 600 mis à l'échelle de l'écran ----------
  let k = 1, offX = 0, offY = 0;
  const view = () => { k = Math.min(A.W / 1000, (A.H - 60) / 620); offX = (A.W - 1000 * k) / 2; offY = (A.H - 600 * k) / 2 + 24; };
  const toWorld = e => ({ x: (e.clientX - offX) / k, y: (e.clientY - offY) / k });
  const toScreen = (x, y) => [offX + x * k, offY + y * k];

  // ---------- état ----------
  let scene = 'menu', sel = 0, t = 0, G = null;
  const CARDS = ['demo', 'golf', 'dash', 'doom', 'niveau'];
  const open = id => id === 'demo' || id === 'golf' || found(id);

  /* ================= moteur commun aux deux jeux ================= */
  const newWorld = () => {
    const { Engine, Events, Vector } = M;
    const engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    Events.on(engine, 'collisionStart', ev => {
      for (const p of ev.pairs) {
        const a = p.bodyA, b = p.bodyB, v = Vector.magnitude(Vector.sub(a.velocity, b.velocity));
        if (v > 7 && G) { const c = p.collision.supports[0] || a.position; G.hits.push({ x: c.x, y: c.y, v, pad: a.label === 'pad' || b.label === 'pad' }); }
      }
    });
    return engine;
  };
  const rect = (x, y, w, h, o = {}) => M.Bodies.rectangle(x, y, w, h, { friction: .8, restitution: .05, ...o });
  const drawBody = (b, fill, edge) => {
    const v = b.vertices; cx.beginPath(); cx.moveTo(...toScreen(v[0].x, v[0].y)); for (let i = 1; i < v.length; i++) cx.lineTo(...toScreen(v[i].x, v[i].y)); cx.closePath();
    cx.fillStyle = fill; cx.fill(); if (edge) { cx.strokeStyle = edge; cx.lineWidth = Math.max(1, 2 * k); cx.stroke(); }
  };
  // un bloc façon cube : face, liseré clair en haut, ombre en bas (suit la rotation)
  const drawBlock = (b, hue, l = L0) => {
    drawBody(b, hsl(hue, SAT, l), hsl(hue, SAT, l + 14));
    const v = b.vertices; if (v.length !== 4) return;
    cx.save(); cx.globalAlpha = .55; cx.beginPath(); cx.moveTo(...toScreen(v[2].x, v[2].y)); cx.lineTo(...toScreen(v[3].x, v[3].y)); cx.strokeStyle = hsl(hue, SAT, l - 22); cx.lineWidth = 4 * k; cx.stroke(); cx.restore();
  };
  const drawStatic = b => {
    if (b.label === 'pad') { drawBody(b, hsl(160, 80, LIGHT ? 50 : 60), hsl(160, 80, 75)); return; }
    if (b.label === 'sensor') return;
    drawBody(b, LIGHT ? '#f3dde3' : '#141039'); const v = b.vertices;
    // arête du dessus lumineuse, comme les sols du site
    let top = 0; for (let i = 0; i < v.length; i++) { const j = (i + 1) % v.length; if (Math.abs(v[i].x - v[j].x) > 4 && (v[i].y + v[j].y) / 2 <= (v[top].y + v[(top + 1) % v.length].y) / 2) top = i; }
    const j = (top + 1) % v.length; cx.beginPath(); cx.moveTo(...toScreen(v[top].x, v[top].y)); cx.lineTo(...toScreen(v[j].x, v[j].y));
    cx.strokeStyle = LIGHT ? '#ec7fa6' : '#8b6cff'; cx.lineWidth = 3 * k; cx.shadowColor = cx.strokeStyle; cx.shadowBlur = 8; cx.stroke(); cx.shadowBlur = 0;
  };
  // fronde : tirer en arrière depuis le point de départ, avec les points de la trajectoire
  const aimVel = (g, max, mul) => { const dx = g.drag.x0 - g.drag.x, dy = g.drag.y0 - g.drag.y, m = Math.hypot(dx, dy) * mul, s = Math.min(m, max) / (m || 1); return { x: dx * mul * s, y: dy * mul * s, p: Math.min(1, m / max) }; };
  const drawAim = (g, from, v, n) => {
    const gr = .278; // gravité de Matter par pas de 1/60 s, en px
    let x = from.x, y = from.y, vx = v.x, vy = v.y;
    for (let i = 0; i < n; i++) { for (let s = 0; s < 3; s++) { vy += gr; x += vx; y += vy; } const [sx, sy] = toScreen(x, y); cx.globalAlpha = 1 - i / n; cx.fillStyle = C.a; cx.beginPath(); cx.arc(sx, sy, Math.max(2, 4 * k), 0, 7); cx.fill(); }
    cx.globalAlpha = 1;
  };
  const stepWorld = (g, dt) => { g.acc = Math.min(g.acc + dt, .1); while (g.acc >= 1 / 60) { M.Engine.update(g.engine, 1000 / 60); g.acc -= 1 / 60; } };
  const impacts = g => {
    for (const h of g.hits.splice(0)) {
      const [sx, sy] = toScreen(h.x, h.y);
      if (h.pad) { sfx('pad', .4) || beep(300, .2, 'triangle', .05, 900); burst(sx, sy, 10, [C.green, C.a]); continue; }
      A.shake = Math.max(A.shake, Math.min(.5, h.v / 40)); burst(sx, sy, Math.min(14, h.v | 0), [C.a, C.b, C.c], 260, .5, 5);
      if (!g.hitT || t - g.hitT > .06) { g.hitT = t; sfx('punch', Math.min(.5, h.v / 30), .8 + Math.random() * .4) || noise(.08, .05, 900); }
    }
  };
  const finish = (g, ok, stars) => {
    g.end = ok ? 'win' : 'lose'; g.endT = 0; g.stars = stars;
    if (ok) {
      const pr = P(g.id); pr.stars[g.n] = Math.max(pr.stars[g.n] || 0, stars); saveProg();
      sfx('win', .5) || [523, 659, 784, 1047].forEach((f, i) => beep(f, .14, 'square', .05, 0, i * .09));
      burst(A.W / 2, A.H * .4, 50, [C.a, C.b, C.c, '#fff'], 520, 1.1, 7); A.flashA = .2; A.flashC = '#fff';
    } else { sfx('die', .45) || beep(200, .4, 'sawtooth', .06, 50); }
  };
  const levels = id => id === 'demo' ? DEMO : GOLF;
  const nextLevel = g => { const L = levels(g.id), pr = P(g.id); return [...L.keys()].find(i => i > g.n && !pr.stars[i]) ?? [...L.keys()].find(i => !pr.stars[i]) ?? (g.n + 1) % L.length; };

  /* ================= Démolition ================= */
  const demo = {
    build(n) {
      const L = DEMO[n], engine = newWorld(), W = engine.world, add = b => M.Composite.add(W, b);
      add([rect(150, 550, 300, 100, { isStatic: true }), rect(750, 520, 380, 100, { isStatic: true })]);
      const g = { id: 'demo', n, engine, shots: L.shots, used: 0, bugs: [], blocks: [], ball: null, drag: null, acc: 0, hits: [], lastShot: -9, end: null, sling: { x: 170, y: 410 } };
      const w = Math.max(...L.rows.map(r => r.length)), x0 = 750 - w * 20 + 20;
      let y = 470;
      for (let r = L.rows.length - 1; r >= 0; r--) {
        const row = L.rows[r], hRow = row.includes('#') || row.includes('b') ? 40 : 16; let c = 0;
        while (c < row.length) {
          const ch = row[c];
          if (ch === '=') { let e = c; while (row[e + 1] === '=') e++; const len = (e - c + 1) * 40; const b = rect(x0 + c * 40 - 20 + len / 2, y - 8, len, 16, { density: .002, label: 'plank' }); g.blocks.push(b); add(b); c = e + 1; continue; }
          if (ch === '#' || ch === 'b') { const b = rect(x0 + c * 40, y - 20, 38, 38, { density: ch === 'b' ? .0015 : .002, label: ch === 'b' ? 'bug' : 'brick' }); (ch === 'b' ? g.bugs : g.blocks).push(b); add(b); }
          c++;
        }
        y -= hRow;
      }
      // les piles se posent avant le premier tir
      for (let i = 0; i < 40; i++) M.Engine.update(engine, 1000 / 60);
      return g;
    },
    down(g, e) { if (g.end || g.used >= g.shots || t - g.lastShot < .9) return; const p = toWorld(e); g.drag = { x0: p.x, y0: p.y, x: p.x, y: p.y }; beep(330, .04, 'square', .02); },
    move(g, e) { if (g.drag) { const p = toWorld(e); g.drag.x = p.x; g.drag.y = p.y; } },
    up(g) {
      if (!g.drag) return; const v = aimVel(g, 24, .13); g.drag = null; if (v.p < .08) return;
      if (g.ball) M.Composite.remove(g.engine.world, g.ball);
      g.ball = M.Bodies.circle(g.sling.x, g.sling.y, 17, { density: .02, friction: .4, restitution: .25, label: 'ball' });
      M.Composite.add(g.engine.world, g.ball); M.Body.setVelocity(g.ball, v); g.used++; g.lastShot = t;
      sfx('jump', .45, .7 + v.p * .3) || beep(180, .25, 'sawtooth', .06, 600); A.shake = .15;
    },
    update(g, dt) {
      if (g.end) return; stepWorld(g, dt); impacts(g);
      for (const b of g.bugs) if (!b.gone && (b.position.y > 640 || b.position.x < -50 || b.position.x > 1050)) {
        b.gone = true; const [sx] = toScreen(Math.min(990, Math.max(10, b.position.x)), 0); pop(T.bug, sx, A.H * .55, C.hit, 20);
        sfx('pickup', .45, 1.2) || beep(880, .1, 'square', .05); burst(sx, A.H * .8, 18, [C.hit, '#fff']);
      }
      if (g.bugs.every(b => b.gone)) return finish(g, true, Math.min(3, 1 + g.shots - g.used));
      if (g.used >= g.shots && t - g.lastShot > 4) finish(g, false, 0);
    },
    draw(g) {
      for (const b of M.Composite.allBodies(g.engine.world)) {
        if (b.isStatic) drawStatic(b);
        else if (b.label === 'ball') { drawBody(b, hsl(COL.ball, SAT, L0 + 8), '#fff'); }
        else drawBlock(b, b.label === 'bug' ? COL.bug : b.label === 'plank' ? COL.plank : COL.brick, b.label === 'bug' ? L0 + 4 : L0 - 6);
      }
      // des yeux sur les bugs
      for (const b of g.bugs) if (!b.gone) { const [sx, sy] = toScreen(b.position.x, b.position.y); cx.save(); cx.translate(sx, sy); cx.rotate(b.angle); cx.fillStyle = '#fff'; cx.fillRect(-9 * k, -6 * k, 6 * k, 8 * k); cx.fillRect(3 * k, -6 * k, 6 * k, 8 * k); cx.fillStyle = '#1a0f2e'; cx.fillRect(-7 * k, -3 * k, 3 * k, 4 * k); cx.fillRect(5 * k, -3 * k, 3 * k, 4 * k); cx.restore(); }
      // la fronde
      const [px, py] = toScreen(g.sling.x, g.sling.y + 30), [hx, hy] = toScreen(g.sling.x, g.sling.y);
      cx.strokeStyle = C.soft; cx.lineWidth = 6 * k; cx.beginPath(); cx.moveTo(px, toScreen(0, 500)[1]); cx.lineTo(px, py); cx.lineTo(px - 14 * k, hy - 6 * k); cx.moveTo(px, py); cx.lineTo(px + 14 * k, hy - 6 * k); cx.stroke();
      const ready = !g.end && g.used < g.shots && t - g.lastShot >= .9;
      if (ready) {
        let bx = g.sling.x, by = g.sling.y;
        if (g.drag) { const v = aimVel(g, 24, .13); bx -= v.x * 2.2; by -= v.y * 2.2; drawAim(g, g.sling, v, 9); const [qx, qy] = toScreen(bx, by); cx.strokeStyle = C.b; cx.lineWidth = 3 * k; cx.beginPath(); cx.moveTo(px - 14 * k, hy - 6 * k); cx.lineTo(qx, qy); cx.lineTo(px + 14 * k, hy - 6 * k); cx.stroke(); }
        const [qx, qy] = toScreen(bx, by); cx.fillStyle = hsl(COL.ball, SAT, L0 + 8); cx.shadowColor = C.a; cx.shadowBlur = 12; cx.beginPath(); cx.arc(qx, qy, 17 * k, 0, 7); cx.fill(); cx.shadowBlur = 0;
      }
      text(`${T.shots} ${'●'.repeat(g.shots - g.used)}${'○'.repeat(g.used)}`, A.W / 2, 96, 16, C.a, 'center', 8);
    },
  };

  /* ================= Golf cube ================= */
  const golf = {
    build(n) {
      const L = GOLF[n], engine = newWorld(), add = b => M.Composite.add(engine.world, b);
      const [cxp, ct] = L.cup;
      for (const [x1, x2, top, th = 140] of L.ground) {
        const segs = cxp > x1 && cxp < x2 && ct === top ? [[x1, cxp - 26], [cxp + 26, x2]] : [[x1, x2]];
        for (const [a, b] of segs) add(rect((a + b) / 2, top + th / 2, b - a, th, { isStatic: true }));
      }
      add(rect(cxp, ct + 44 + 30, 52, 60, { isStatic: true })); // fond du trou
      for (const [x, y, w, h, a = 0] of L.walls || []) add(rect(x, y, w, h, { isStatic: true, angle: a }));
      for (const [x, y, w] of L.pads || []) add(rect(x, y, w, 10, { isStatic: true, restitution: 1.25, label: 'pad' }));
      const cube = rect(L.start[0], L.start[1], 24, 24, { density: .002, friction: .9, frictionAir: .008, restitution: .25, label: 'cube' });
      add(cube);
      return { id: 'golf', n, engine, cube, strokes: 0, drag: null, acc: 0, hits: [], end: null, rest: { x: L.start[0], y: L.start[1] }, inT: 0, par: L.par, cup: L.cup };
    },
    still: g => M.Vector.magnitude(g.cube.velocity) < .2 && Math.abs(g.cube.angularVelocity) < .02,
    down(g, e) { if (g.end || !golf.still(g)) return; const p = toWorld(e); g.drag = { x0: p.x, y0: p.y, x: p.x, y: p.y }; },
    move(g, e) { if (g.drag) { const p = toWorld(e); g.drag.x = p.x; g.drag.y = p.y; } },
    up(g) {
      if (!g.drag) return; const v = aimVel(g, 19, .11); g.drag = null; if (v.p < .05) return;
      g.rest = { x: g.cube.position.x, y: g.cube.position.y }; g.strokes++;
      M.Sleeping.set(g.cube, false); M.Body.setVelocity(g.cube, v); M.Body.setAngularVelocity(g.cube, (v.x > 0 ? 1 : -1) * .15 * v.p);
      sfx('jump', .4, .9 + v.p * .3) || beep(240, .15, 'triangle', .05, 700);
    },
    update(g, dt) {
      if (g.end) return; stepWorld(g, dt); impacts(g);
      const c = g.cube.position, [hx, ht] = g.cup;
      if (c.y > 700 || c.x < -60 || c.x > 1060) { // hors limites : on revient au dernier arrêt, +1 coup
        g.strokes++; M.Body.setPosition(g.cube, g.rest); M.Body.setVelocity(g.cube, { x: 0, y: 0 }); M.Body.setAngle(g.cube, 0); M.Body.setAngularVelocity(g.cube, 0);
        pop(T.out, A.W / 2, A.H * .35, C.hit, 18); beep(150, .2, 'triangle', .05, 80);
      }
      if (Math.abs(c.x - hx) < 26 && c.y > ht && c.y < ht + 48) { g.inT += dt; if (g.inT > .35) { const [sx, sy] = toScreen(hx, ht); pop(T.hole, sx, sy - 40, C.a, 22); finish(g, true, g.strokes <= g.par - 1 ? 3 : g.strokes <= g.par ? 2 : 1); } }
      else g.inT = 0;
    },
    draw(g) {
      const [hx, ht] = g.cup;
      // drapeau du trou
      const [fx, fy] = toScreen(hx, ht), wave = Math.sin(t * 5);
      cx.strokeStyle = C.ink; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(fx, fy + 4 * k); cx.lineTo(fx, fy - 70 * k); cx.stroke();
      cx.fillStyle = C.hit; cx.shadowColor = C.hit; cx.shadowBlur = 10; cx.beginPath(); cx.moveTo(fx, fy - 70 * k); cx.quadraticCurveTo(fx + 18 * k, fy - (64 + wave * 3) * k, fx + 34 * k, fy - 58 * k); cx.lineTo(fx, fy - 46 * k); cx.fill(); cx.shadowBlur = 0;
      for (const b of M.Composite.allBodies(g.engine.world)) if (b.isStatic) drawStatic(b);
      const ready = !g.end && golf.still(g);
      if (g.drag && ready) { const v = aimVel(g, 19, .11); drawAim(g, g.cube.position, v, 12); }
      drawBlock(g.cube, COL.ball, L0 + 6);
      if (ready && !g.drag && !reduced) { const [sx, sy] = toScreen(g.cube.position.x, g.cube.position.y); cx.strokeStyle = C.a; cx.globalAlpha = .4 + Math.sin(t * 6) * .3; cx.lineWidth = 2; cx.beginPath(); cx.arc(sx, sy, 26 * k, 0, 7); cx.stroke(); cx.globalAlpha = 1; }
      text(`${T.strokes} ${g.strokes} · ${T.par} ${g.par}`, A.W / 2, 96, 16, C.a, 'center', 8);
    },
  };
  const GAMES = { demo, golf };
  window.arcadeLab = { demo, golf, DEMO, GOLF, get M() { return M; }, setG: g => { G = g; } }; // pour les tests automatiques

  /* ================= navigation ================= */
  const start = (id, n) => {
    if (mState !== 'ok') { scene = id; G = { id, n: n ?? 0, wait: true }; return; }
    const L = levels(id), pr = P(id); n ??= [...L.keys()].find(i => !pr.stars[i]) ?? 0;
    scene = id; G = GAMES[id].build(n); beep(440, .08, 'square', .04, 880);
  };
  const launch = id => {
    if (!open(id)) { beep(120, .15, 'square', .04); sfx('locked', .4); pop(T.lockedPop, A.W / 2, A.H - 90, C.soft, 16); return; }
    if (id === 'demo' || id === 'golf') return start(id);
    A.exit(); // les jeux déjà cachés sur le site gardent leur propre fenêtre
    setTimeout(() => {
      if (id === 'niveau') { const go = () => window.niveau(FR, () => window.secret?.('niveau', FR ? 'Huit niveaux, zéro bug. Engagé !' : 'Eight levels, zero bugs. Hired!')); if (window.niveau) go(); else { const s = document.createElement('script'); s.src = 'js/extras/niveau.js' + (window.arcadeV ? '?' + window.arcadeV : ''); s.onload = go; document.head.append(s); } }
      else window.arcade(id, FR);
    }, 450);
  };
  const toMenu = () => { scene = 'menu'; G = null; beep(330, .06, 'square', .03, 220); };
  const menuBtn = () => ({ x: 16, y: 16, w: 104, h: 38 });
  const inBox = (e, b) => e.clientX >= b.x && e.clientX <= b.x + b.w && e.clientY >= b.y && e.clientY <= b.y + b.h;
  const dotsBox = () => { const L = levels(scene), n = L.length, w = 30, gap = 8, x0 = A.W / 2 - (n * w + (n - 1) * gap) / 2; return L.map((_, i) => ({ x: x0 + i * (w + gap), y: 118, w, h: 26 })); };
  const advance = () => { if (!G?.end || G.endT < .5) return; if (G.end === 'win') start(G.id, nextLevel(G)); else start(G.id, G.n); };

  /* ================= menu ================= */
  const cards = () => {
    const W = A.W, H = A.H, narrow = W < 760, n = CARDS.length;
    if (narrow) { const cw = Math.min(W - 32, 360), ch = Math.min(92, (H - 230) / n - 10); return CARDS.map((_, i) => ({ x: (W - cw) / 2, y: 150 + i * (ch + 10), w: cw, h: ch, row: true })); }
    const cw = Math.min(190, (W - 80 - (n - 1) * 16) / n), ch = 250; return CARDS.map((_, i) => ({ x: W / 2 - (cw * n + 16 * (n - 1)) / 2 + i * (cw + 16), y: H / 2 - ch / 2 + 10, w: cw, h: ch }));
  };
  const icon = (id, x, y, s, on) => {
    cx.save(); cx.translate(x, y); cx.scale(s, s);
    const blk = (bx, by, w, h, hue, l = L0) => { cx.fillStyle = hsl(hue, SAT, l); cx.fillRect(bx, by, w, h); cx.fillStyle = hsl(hue, SAT, l + 14); cx.fillRect(bx, by, w, 3); };
    if (!on) { cx.fillStyle = C.soft; cx.font = `700 34px ${A.PF}`; cx.textAlign = 'center'; cx.fillText('?', 0, 12); cx.restore(); return; }
    if (id === 'demo') { blk(-6, 8, 14, 14, COL.brick, L0 - 6); blk(-6, -6, 14, 14, COL.brick, L0 - 6); blk(-6, -20, 14, 14, COL.bug, L0 + 4); const ph = (t * .7) % 1; cx.fillStyle = hsl(COL.ball, SAT, L0 + 8); cx.beginPath(); cx.arc(-34 + ph * 30, -2 - Math.sin(ph * Math.PI) * 10, 5, 0, 7); cx.fill(); }
    if (id === 'golf') { cx.fillStyle = LIGHT ? '#f3dde3' : '#2a2160'; cx.fillRect(-34, 16, 68, 8); cx.strokeStyle = C.hit; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(22, 16); cx.lineTo(22, -18); cx.stroke(); cx.fillStyle = C.hit; cx.fillRect(22, -18, 12, 8); const ph = (t * .6) % 1; cx.save(); cx.translate(-26 + ph * 44, 8 - Math.sin(ph * Math.PI) * 26); cx.rotate(ph * 6); blk(-5, -5, 10, 10, COL.ball, L0 + 6); cx.restore(); }
    if (id === 'dash') { const j = Math.abs(Math.sin(t * 3)) * 14; blk(-8, 2 - j, 16, 16, 190, L0 + 4); cx.fillStyle = C.hit; cx.beginPath(); cx.moveTo(14, 18); cx.lineTo(22, 4); cx.lineTo(30, 18); cx.fill(); }
    if (id === 'doom') { cx.strokeStyle = C.hit; cx.lineWidth = 3; cx.beginPath(); cx.arc(0, 0, 14, 0, 7); cx.moveTo(-22, 0); cx.lineTo(-8, 0); cx.moveTo(8, 0); cx.lineTo(22, 0); cx.moveTo(0, -22); cx.lineTo(0, -8); cx.moveTo(0, 8); cx.lineTo(0, 22); cx.stroke(); }
    if (id === 'niveau') { for (let i = 0; i < 4; i++) blk(-30 + i * 15, 10, 14, 14, 230, L0 - 10); blk(0, -5, 14, 14, 190, L0 + 6); cx.fillStyle = C.hit; cx.fillRect(26, -16, 2, 26); cx.fillRect(28, -16, 10, 7); }
    cx.restore();
  };
  const stars = id => { const L = levels(id), pr = P(id); return `★ ${L.reduce((s, _, i) => s + (pr.stars[i] || 0), 0)}/${L.length * 3}`; };
  const drawMenu = () => {
    const W = A.W, H = A.H;
    // une cassette en guise de titre
    const cw = 150, chh = 64, x = W / 2 - cw / 2, y = 26;
    cx.fillStyle = LIGHT ? '#f6e3e6' : '#1b1550'; cx.strokeStyle = C.b; cx.lineWidth = 2; cx.beginPath(); cx.roundRect(x, y, cw, chh, 6); cx.fill(); cx.stroke();
    cx.fillStyle = LIGHT ? '#fff' : '#0d0a2a'; cx.fillRect(x + 14, y + 10, cw - 28, 22);
    for (const sx of [x + 48, x + cw - 48]) { cx.save(); cx.translate(sx, y + 46); cx.rotate(reduced ? 0 : t * 2); cx.strokeStyle = C.a; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, 9, 0, 7); for (let i = 0; i < 3; i++) { const a = i * 2.09; cx.moveTo(0, 0); cx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); } cx.stroke(); cx.restore(); }
    text(T.title, W / 2, y + 27, 16, C.a, 'center', 10);
    text(T.sub, W / 2, y + chh + 26, 13, C.soft);
    cards().forEach((c, i) => {
      const id = CARDS[i], on = open(id), cur = i === sel;
      cx.fillStyle = cur ? hsl(HUE(i / 5), SAT, L0, LIGHT ? .2 : .14) : (LIGHT ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.03)'); cx.fillRect(c.x, c.y, c.w, c.h);
      cx.strokeStyle = cur ? C.a : C.soft; cx.lineWidth = cur ? 3 : 1; cx.globalAlpha = on ? 1 : .55; if (cur) { cx.shadowColor = C.a; cx.shadowBlur = 14; } cx.strokeRect(c.x + .5, c.y + .5, c.w - 1, c.h - 1); cx.shadowBlur = 0;
      const name = on ? T.names[id] : '???', sub = on ? (id === 'demo' || id === 'golf' ? stars(id) : T.subs[id]) : T.locked;
      if (c.row) { icon(id, c.x + 46, c.y + c.h / 2, Math.min(1, c.h / 80), on); text(name.toUpperCase(), c.x + 92, c.y + c.h / 2 - 4, 16, C.ink, 'left', cur ? 8 : 0); text(sub, c.x + 92, c.y + c.h / 2 + 18, 11, C.soft, 'left'); }
      else { icon(id, c.x + c.w / 2, c.y + 80, 1.5, on); text(name.toUpperCase(), c.x + c.w / 2, c.y + c.h - 64, 17, C.ink, 'center', cur ? 8 : 0); text(sub, c.x + c.w / 2, c.y + c.h - 36, 11, C.soft); }
      cx.globalAlpha = 1;
    });
    text(T.pick, W / 2, H - 36, 12, C.soft);
  };

  /* ================= boucle ================= */
  return {
    resize() {},
    key(k) {
      if (scene === 'menu') {
        if (k === 'arrowleft' || k === 'arrowup') sel = (sel + CARDS.length - 1) % CARDS.length;
        if (k === 'arrowright' || k === 'arrowdown') sel = (sel + 1) % CARDS.length;
        if (k.startsWith('arrow')) beep(440 + sel * 80, .04, 'square', .03);
        if (k === 'enter' || k === ' ') launch(CARDS[sel]);
        return;
      }
      if (k === 'backspace') return toMenu();
      if (!G || G.wait) return;
      if (G.end) { if (k === ' ' || k === 'enter') advance(); return; }
      if (k === 'r') start(G.id, G.n);
    },
    tap(e) {
      if (scene === 'menu') { const i = cards().findIndex(c => inBox(e, c)); if (i >= 0) { sel = i; launch(CARDS[i]); } return; }
      if (inBox(e, menuBtn())) return toMenu();
      if (!G || G.wait) return;
      if (G.end) return advance();
      const d = dotsBox().findIndex(b => inBox(e, b)); if (d >= 0) return start(G.id, d);
      GAMES[G.id].down(G, e);
    },
    tmove(e) { if (G && !G.wait && !G.end) GAMES[G.id].move(G, e); },
    tup() { if (G && !G.wait && !G.end) GAMES[G.id].up(G); },
    update(dt) {
      t += dt; fxUpdate(dt); view();
      if (G?.wait && mState === 'ok') start(G.id, G.n);
      if (G && !G.wait) { if (G.end) G.endT += dt; else GAMES[G.id].update(G, dt); }
    },
    draw() {
      const W = A.W, H = A.H, sh = reduced ? 0 : A.shake;
      cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
      cx.save(); if (sh) cx.translate((Math.random() - .5) * sh * 16, (Math.random() - .5) * sh * 16);
      if (scene === 'menu') drawMenu();
      else if (!G || G.wait) text(mState === 'fail' ? T.offline : T.loading, W / 2, H / 2, 16, C.soft);
      else {
        GAMES[G.id].draw(G);
        text(`${T.names[G.id].toUpperCase()} · ${T.lvl} ${G.n + 1}`, W / 2, 62, 22, C.ink, 'center', 10);
        const pr = P(G.id); dotsBox().forEach((b, i) => { const cur = i === G.n; cx.strokeStyle = cur ? C.a : C.soft; cx.lineWidth = cur ? 2 : 1; cx.strokeRect(b.x + .5, b.y + .5, b.w, b.h); text(pr.stars[i] ? '★'.repeat(pr.stars[i]) : String(i + 1), b.x + b.w / 2, b.y + 18, pr.stars[i] ? 8 : 12, cur ? C.a : C.soft); });
        const mb = menuBtn(); cx.strokeStyle = C.soft; cx.lineWidth = 1; cx.strokeRect(mb.x + .5, mb.y + .5, mb.w, mb.h); text(T.menu, mb.x + mb.w / 2, mb.y + 25, 13, C.ink);
        if (!G.end && (G.id === 'demo' ? G.used === 0 : G.strokes === 0)) text(G.id === 'demo' ? T.aimDemo : T.aimGolf, W / 2, H - 30, 12, C.soft);
        if (G.end) {
          cx.fillStyle = LIGHT ? 'rgba(251,243,241,.7)' : 'rgba(7,6,26,.6)'; cx.fillRect(0, 0, W, H);
          const win = G.end === 'win', all = win && levels(G.id).every((_, i) => P(G.id).stars[i]);
          text(win ? (all && G.n === levels(G.id).length - 1 ? T.allDone : T.win) : T.lose, W / 2, H / 2 - 30, 38, win ? C.a : C.hit, 'center', 18);
          if (win) for (let i = 0; i < 3; i++) { const on = i < G.stars, sc = Math.min(1, Math.max(0, (G.endT - .2 - i * .18) * 6)); if (sc > 0) { cx.save(); cx.translate(W / 2 + (i - 1) * 54, H / 2 + 26); cx.scale(sc, sc); text('★', 0, 14, 40, on ? C.a : C.soft, 'center', on ? 16 : 0); cx.restore(); } }
          if (G.endT > .5) text(win ? T.next : T.retry, W / 2, H / 2 + 92, 13, C.soft);
        }
      }
      fxDraw(); cx.restore();
    },
  };
};
