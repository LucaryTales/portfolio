// Deux mini-jeux cachés, chargés seulement quand on les lance :
// « dash » : un cube qui saute en rythme par-dessus des pics (clin d'œil à Geometry Dash), lancé par le point bleu après mon nom ;
// « doom » : un petit jeu de tir en vue subjective dans un labyrinthe (raycasting), lancé par le code idkfa.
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
    ? { bg: '#fbf3f1', bg2: '#f4e4e4', ink: '#3a2b29', soft: '#8f7a75', a: '#ec7fa6', b: '#d96a97', c: '#f5a8c4', hit: '#e0607a', wall: [236, 150, 182] }
    : { bg: '#07061a', bg2: '#110f33', ink: '#ece9ff', soft: '#a9a4d4', a: '#5ee7ff', b: '#b06cff', c: '#6d5bff', hit: '#ff6cd9', wall: [120, 96, 255] };
  const touchOnly = !matchMedia('(hover: hover)').matches;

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

  // sons synthétisés, sans fichier
  let ac = null;
  const beep = (f, d = .08, type = 'square', vol = .04, to) => {
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
    } catch {}
  };
  const text = (s, x, y, size, col, align = 'center') => { cx.font = `700 ${size}px ${PF}`; cx.textAlign = align; cx.fillStyle = col; cx.fillText(s, x, y); };

  const keys = new Set();
  let paused = false;

  /* ================= DASH ================= */
  const dash = () => {
    const T = FR ? { help: touchOnly ? 'Touche l\'écran pour sauter' : 'Espace, ↑ ou clic : sauter · P : pause', attempt: 'Essai', done: 'Niveau terminé !', lvl: 'Niveau', best: 'Record' }
      : { help: touchOnly ? 'Tap to jump' : 'Space, ↑ or click: jump · P: pause', attempt: 'Attempt', done: 'Level complete!', lvl: 'Level', best: 'Best' };
    const S = 36, G = 3760, V0 = 790, LEN = 9000;
    // motifs d'obstacles : [type, décalage en cubes, étage] ; s = pic, b = bloc
    const PAT = [
      [['s', 0, 0]],
      [['s', 0, 0], ['s', 1, 0]],
      [['s', 0, 0], ['s', 1, 0], ['s', 2, 0]],
      [['b', 0, 0], ['b', 1, 0], ['b', 2, 0], ['s', 5, 0]],
      [['b', 0, 0], ['b', 1, 0], ['b', 3, 1], ['b', 4, 1]],
      [['b', 0, 0], ['s', 1, 0], ['s', 2, 0], ['b', 3, 0]],
      [['s', 0, 0], ['b', 3, 0], ['b', 4, 0], ['s', 4, 1]],
      [['b', 0, 0], ['b', 1, 1], ['b', 2, 2], ['s', 3, 0], ['s', 4, 0], ['s', 5, 0]],
    ];
    let level = 1, attempt = 0, best = +localStorage.getItem('dash.best') || 0;
    let dist, y, vy, rot, ground, obs, parts, dead, deadT, won, wonT, seed, introT = 3;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // même niveau à chaque essai
    const build = () => {
      seed = 1234 + level * 99; obs = [];
      let x = 900;
      while (x < LEN - 200) {
        const p = PAT[Math.min(PAT.length, 3 + level * 2) * rnd() | 0];
        for (const [t, dx, lv] of p) obs.push({ t, x: x + dx * S, lv });
        x += (Math.max(...p.map(q => q[1])) + 1) * S + (6 + rnd() * 6) * S;
      }
    };
    const restart = () => { attempt++; dist = 0; y = 0; vy = 0; rot = 0; ground = true; parts = []; dead = false; deadT = 0; won = false; };
    build(); restart();
    const speed = () => 330 + level * 40;
    const g0 = () => Math.round(H * .7), PX = () => Math.round(W * .25);
    const die = () => {
      dead = true; deadT = 0; beep(140, .35, 'sawtooth', .06, 40);
      for (let i = 0; i < 26; i++) parts.push({ x: PX() + S / 2, y: g0() - y - S / 2, vx: (Math.random() - .5) * 600, vy: (Math.random() - .8) * 600, t: 0, c: [C.a, C.b, C.c][i % 3] });
      const pc = Math.floor(dist / LEN * 100);
      if (pc > best) { best = pc; localStorage.setItem('dash.best', best); }
    };
    const jump = () => { if (ground && !dead && !won) { vy = V0; ground = false; beep(520, .07, 'square', .03, 780); } };
    return {
      key: k => { if (k === ' ' || k === 'arrowup' || k === 'z' || k === 'w') jump(); },
      tap: jump,
      update(dt) {
        introT -= dt;
        for (const p of parts) { p.t += dt; p.vy += 1400 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
        if (dead) { deadT += dt; if (deadT > .9) restart(); return; }
        if (won) { wonT += dt; if (wonT > 2.4) { level++; build(); attempt = 0; restart(); } return; }
        if (keys.has(' ') || keys.has('arrowup') || keys.has('pointer')) jump(); // maintenir = sauter dès qu'on retouche le sol
        const prev = y;
        dist += speed() * dt;
        vy -= G * dt; y += vy * dt; // y : hauteur du bas du cube au-dessus du sol
        ground = false;
        if (y <= 0) { y = 0; vy = 0; ground = true; }
        for (const o of obs) {
          if (o.x > dist + S || o.x + S < dist) continue;
          const bot = o.lv * S, top = bot + S;
          if (o.t === 'b') {
            if (dist + S > o.x + 3 && dist < o.x + S - 3) {
              if (prev >= top - 2 && y <= top) { y = top; vy = 0; ground = true; }
              else if (y < top - 6 && y + S > bot + 4) return die();
            }
          } else if (dist + S > o.x + S * .3 && dist < o.x + S * .7 && y < top - S * .45 && y + S > bot) return die();
        }
        if (ground) rot = Math.round(rot / (Math.PI / 2)) * (Math.PI / 2);
        else rot += Math.PI * dt / .42;
        if (dist >= LEN) { won = true; wonT = 0; best = Math.max(best, 100); localStorage.setItem('dash.best', best); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .15, 'square', .04), i * 110)); }
        if (Math.random() < .5) parts.push({ x: PX(), y: g0() - y - 4, vx: -speed() * .4, vy: -40 * Math.random(), t: .5, c: C.a, small: 1 });
        parts = parts.filter(p => p.t < 1);
      },
      draw() {
        const g = g0(), px = PX(), beat = (dist / (S * 8)) % 1;
        cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
        // décor : grandes cases qui défilent lentement et pulsent sur le rythme
        cx.strokeStyle = C.c; cx.globalAlpha = .12 + (1 - beat) * .08; cx.lineWidth = 2;
        const B = 120, off = (dist * .25) % B;
        for (let x = -off; x < W; x += B) for (let yy = g - B * 4; yy < g; yy += B) cx.strokeRect(x + 6, yy + 6, B - 12, B - 12);
        cx.globalAlpha = 1;
        // sol
        const gr = cx.createLinearGradient(0, g, 0, H); gr.addColorStop(0, C.bg2); gr.addColorStop(1, C.bg);
        cx.fillStyle = gr; cx.fillRect(0, g, W, H - g);
        cx.fillStyle = C.a; cx.fillRect(0, g, W, 2);
        // « Essai n », écrit dans le décor comme dans le jeu d'origine
        text(`${T.attempt} ${attempt}`, W * .55 - dist, g - 200, 34, C.ink);
        // obstacles
        for (const o of obs) {
          const sx = o.x - dist + px; if (sx < -S || sx > W + S) continue;
          const bot = g - o.lv * S;
          if (o.t === 'b') {
            cx.fillStyle = C.bg2; cx.fillRect(sx, bot - S, S, S);
            cx.strokeStyle = C.b; cx.lineWidth = 2; cx.strokeRect(sx + 1, bot - S + 1, S - 2, S - 2);
            cx.strokeStyle = C.c; cx.strokeRect(sx + 9, bot - S + 9, S - 18, S - 18);
          } else {
            cx.fillStyle = C.ink; cx.beginPath(); cx.moveTo(sx + 2, bot); cx.lineTo(sx + S / 2, bot - S + 4); cx.lineTo(sx + S - 2, bot); cx.closePath(); cx.fill();
            cx.strokeStyle = C.hit; cx.lineWidth = 2; cx.stroke();
          }
        }
        // ligne d'arrivée
        const fx = LEN - dist + px; if (fx < W + 10) { cx.fillStyle = C.a; for (let k = 0; k < g; k += 24) cx.fillRect(fx, k, 6, 12); }
        // traînée et éclats
        for (const p of parts) { cx.globalAlpha = 1 - p.t; cx.fillStyle = p.c; const s = p.small ? 4 : 8; cx.fillRect(p.x - s / 2, p.y - s / 2, s, s); }
        cx.globalAlpha = 1;
        // le cube
        if (!dead) {
          cx.save(); cx.translate(px + S / 2, g - y - S / 2); cx.rotate(rot);
          const cg = cx.createLinearGradient(-S / 2, -S / 2, S / 2, S / 2); cg.addColorStop(0, C.a); cg.addColorStop(1, C.b);
          cx.fillStyle = cg; cx.fillRect(-S / 2, -S / 2, S, S);
          cx.strokeStyle = C.ink; cx.lineWidth = 3; cx.strokeRect(-S / 2 + 1.5, -S / 2 + 1.5, S - 3, S - 3);
          cx.fillStyle = C.ink; cx.fillRect(-10, -8, 6, 6); cx.fillRect(4, -8, 6, 6); cx.fillRect(-10, 5, 20, 4);
          cx.restore();
        }
        // barre de progression en haut
        const pc = Math.min(100, Math.floor(dist / LEN * 100));
        cx.fillStyle = C.bg2; cx.fillRect(W / 2 - 150, 24, 300, 10);
        cx.fillStyle = C.a; cx.fillRect(W / 2 - 150, 24, 300 * pc / 100, 10);
        text(pc + '%', W / 2 + 166, 34, 14, C.ink, 'left');
        text(`${T.lvl} ${level} · ${T.best} ${best}%`, 24, 34, 13, C.soft, 'left');
        if (introT > 0) { cx.globalAlpha = Math.min(1, introT); text(T.help, W / 2, H * .3, 16, C.soft); cx.globalAlpha = 1; }
        if (won) text(T.done, W / 2, H * .35, 40, C.a);
      },
    };
  };

  /* ================= DOOM ================= */
  const doom = () => {
    const T = FR
      ? { help: touchOnly ? 'Glisse pour bouger et tourner · touche pour tirer' : 'ZQSD / WASD : bouger · ← → ou souris : tourner · Espace ou clic : tirer', hp: 'Vie', kills: 'Monstres', dead: 'Tu es mort', again: touchOnly ? 'Touche pour recommencer' : 'Entrée ou clic pour recommencer', clear: 'Zone nettoyée', lvl: 'Niveau' }
      : { help: touchOnly ? 'Drag to move and turn · tap to shoot' : 'WASD / ZQSD: move · ← → or mouse: turn · Space or click: shoot', hp: 'Health', kills: 'Monsters', dead: 'You died', again: touchOnly ? 'Tap to restart' : 'Enter or click to restart', clear: 'Area cleared', lvl: 'Level' };
    const MAP = [
      '################',
      '#P....#........#',
      '#.....#..E.....#',
      '#..##.#....##..#',
      '#..#.......#...#',
      '#..#..E....#.E.#',
      '#.....###......#',
      '####....#..#####',
      '#.......#......#',
      '#.E..#.....E...#',
      '#....#..####...#',
      '#.####.........#',
      '#......#..E....#',
      '#..E...#....#..#',
      '#......#....#..#',
      '################',
    ];
    const wall = (x, y) => MAP[y | 0]?.[x | 0] !== '.' && MAP[y | 0]?.[x | 0] !== 'P' && MAP[y | 0]?.[x | 0] !== 'E';
    const RW = 320, RH = 200, off = document.createElement('canvas'); off.width = RW; off.height = RH;
    const oc = off.getContext('2d'), zbuf = new Float32Array(RW);
    // monstre en pixels : 1 corps, 2 yeux, 3 bouche
    const MON = ['..1111..', '.111111.', '11211211', '11111111', '11333311', '11111111', '.11..11.', '.1....1.'];
    let p, foes, level = 1, kills, flash, hurt, fireT, bob, introT = 4, over;
    const reset = () => {
      foes = []; kills = 0; flash = 0; hurt = 0; fireT = 0; bob = 0; over = false;
      MAP.forEach((r, y) => [...r].forEach((ch, x) => {
        if (ch === 'P') p = { x: x + .5, y: y + .5, a: 0, hp: 100 };
        if (ch === 'E') foes.push({ x: x + .5, y: y + .5, hp: 2 + level, cool: 1, hit: 0, alive: true, ph: Math.random() * 6 });
      }));
    };
    reset();
    const see = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d * 8); for (let i = 1; i < n; i++) if (wall(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
    const move = (dx, dy) => { if (!wall(p.x + dx + Math.sign(dx) * .2, p.y)) p.x += dx; if (!wall(p.x, p.y + dy + Math.sign(dy) * .2)) p.y += dy; };
    const shoot = () => {
      if (over) { level = 1; reset(); return; }
      if (fireT > 0) return;
      fireT = .32; flash = .08; beep(180, .12, 'sawtooth', .06, 60);
      // la cible : le monstre le plus proche dans l'axe, s'il n'y a pas de mur devant
      let best = null;
      for (const f of foes) {
        if (!f.alive) continue;
        const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy);
        let da = Math.atan2(dy, dx) - p.a; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < Math.atan(.35 / d) && see(p.x, p.y, f.x, f.y) && (!best || d < best.d)) best = { f, d };
      }
      if (best) {
        const f = best.f; f.hp--; f.hit = .15; beep(90, .1, 'square', .05);
        if (f.hp <= 0) { f.alive = false; kills++; beep(300, .25, 'square', .05, 60); }
      }
    };
    // souris : on garde le pointeur pour tourner, comme dans un vrai jeu de tir
    let drag = null;
    const onMouse = e => { if (document.pointerLockElement === cv) p.a += e.movementX * .0035; };
    addEventListener('mousemove', onMouse);
    return {
      key: k => { if (k === ' ') shoot(); if (k === 'enter' && over) { level = 1; reset(); } },
      tap: e => {
        if (e.pointerType === 'mouse') { if (document.pointerLockElement !== cv && !over) cv.requestPointerLock?.(); shoot(); return; }
        drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
      },
      tmove: e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 8) drag.moved = true; drag.dx = dx; drag.dy = dy; },
      tup: () => { if (drag && !drag.moved) shoot(); drag = null; },
      cleanup: () => { removeEventListener('mousemove', onMouse); if (document.pointerLockElement === cv) document.exitPointerLock(); },
      update(dt) {
        introT -= dt; fireT -= dt; flash -= dt; hurt -= dt;
        if (over) return;
        const f = (keys.has('z') || keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
        const st = (keys.has('d') ? 1 : 0) - (keys.has('q') || keys.has('a') ? 1 : 0);
        p.a += ((keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0)) * 2.6 * dt;
        let fw = f, sd = st;
        if (drag?.moved) { p.a += Math.max(-1, Math.min(1, (drag.dx || 0) / 80)) * 2.4 * dt; fw += Math.max(-1, Math.min(1, -(drag.dy || 0) / 60)); }
        const sp = 2.8 * dt, ca = Math.cos(p.a), sa = Math.sin(p.a);
        move((ca * fw - sa * sd) * sp, (sa * fw + ca * sd) * sp);
        if (fw || sd) bob += dt * 10;
        if (keys.has(' ') || keys.has('pointer')) shoot();
        for (const e of foes) {
          if (!e.alive) continue;
          e.hit -= dt; e.cool -= dt; e.ph += dt * 4;
          const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
          if (d < 9 && see(e.x, e.y, p.x, p.y)) {
            if (d > .8) { const v = (1.1 + level * .15) * dt; const nx = e.x + dx / d * v, ny = e.y + dy / d * v; if (!wall(nx, e.y)) e.x = nx; if (!wall(e.x, ny)) e.y = ny; }
            else if (e.cool <= 0) { e.cool = .9; p.hp -= 8 + level * 2; hurt = .25; beep(70, .2, 'sawtooth', .07); if (p.hp <= 0) { p.hp = 0; over = true; document.exitPointerLock?.(); } }
          }
        }
        if (foes.every(e => !e.alive)) { level++; introT = 2.2; const hp = p.hp; reset(); p.hp = Math.min(100, hp + 30); }
      },
      draw() {
        // plafond et sol
        const cg = oc.createLinearGradient(0, 0, 0, RH); cg.addColorStop(0, C.bg); cg.addColorStop(.5, C.bg2); cg.addColorStop(1, C.bg);
        oc.fillStyle = cg; oc.fillRect(0, 0, RW, RH);
        const dx = Math.cos(p.a), dy = Math.sin(p.a), plx = -dy * .66, ply = dx * .66;
        for (let col = 0; col < RW; col++) {
          const cam = 2 * col / RW - 1, rx = dx + plx * cam, ry = dy + ply * cam;
          let mx = p.x | 0, my = p.y | 0;
          const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry);
          const sx = rx < 0 ? -1 : 1, sy = ry < 0 ? -1 : 1;
          let sdx = (rx < 0 ? p.x - mx : mx + 1 - p.x) * ddx, sdy = (ry < 0 ? p.y - my : my + 1 - p.y) * ddy, side = 0;
          for (let n = 0; n < 64; n++) { if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; } if (wall(mx, my)) break; }
          const pd = side ? sdy - ddy : sdx - ddx; zbuf[col] = pd;
          const h = RH / pd, top = (RH - h) / 2;
          let wx = side ? p.x + pd * rx : p.y + pd * ry; wx -= Math.floor(wx);
          const k = Math.max(.12, 1 - pd / 9) * (side ? .7 : 1) * ((wx * 8 | 0) % 4 === 0 ? .78 : 1); // briques : une ligne sombre de temps en temps
          const [r, g, b] = C.wall;
          oc.fillStyle = LIGHT ? `rgb(${255 - (255 - r) * k},${255 - (255 - g) * k},${255 - (255 - b) * k})` : `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`;
          oc.fillRect(col, top, 1, h);
        }
        // monstres, du plus loin au plus proche, cachés par les murs
        const inv = 1 / (plx * dy - dx * ply);
        foes.filter(e => e.alive).map(e => ({ e, d: (e.x - p.x) ** 2 + (e.y - p.y) ** 2 })).sort((a, b) => b.d - a.d).forEach(({ e }) => {
          const ex = e.x - p.x, ey = e.y - p.y, tx = inv * (dy * ex - dx * ey), ty = inv * (-ply * ex + plx * ey);
          if (ty <= .1) return;
          const sxc = (RW / 2) * (1 + tx / ty), size = Math.abs(RH / ty) * .7, x0 = sxc - size / 2, y0 = RH / 2 - size / 2 + size * .2 + Math.sin(e.ph) * size * .04, px = size / 8;
          for (let c = 0; c < 8; c++) {
            const cx0 = Math.floor(x0 + c * px), cx1 = Math.ceil(x0 + (c + 1) * px);
            for (let col = Math.max(0, cx0); col < Math.min(RW, cx1); col++) {
              if (ty >= zbuf[col]) continue;
              for (let r = 0; r < 8; r++) {
                const ch = MON[r][c]; if (ch === '.') continue;
                oc.fillStyle = e.hit > 0 ? '#fff' : ch === '2' ? C.ink : ch === '3' ? C.bg : C.hit;
                oc.fillRect(col, Math.floor(y0 + r * px), 1, Math.ceil(px));
              }
            }
          }
        });
        cx.imageSmoothingEnabled = false;
        const sc = Math.max(W / RW, H / RH);
        cx.drawImage(off, (W - RW * sc) / 2, (H - RH * sc) / 2, RW * sc, RH * sc);
        // arme : un canon en pixels qui balance quand on marche et recule au tir
        const u = Math.max(6, Math.round(Math.min(W, H) / 90)), gx = W / 2 + Math.sin(bob) * u * 2, gy = H - u * 14 + Math.abs(Math.cos(bob)) * u + (fireT > .2 ? u * 2 : 0);
        if (flash > 0) { cx.fillStyle = C.a; cx.fillRect(gx - u * 3, gy - u * 4, u * 6, u * 4); }
        cx.fillStyle = C.ink; cx.fillRect(gx - u * 2, gy, u * 4, u * 10);
        cx.fillStyle = C.b; cx.fillRect(gx - u * 4, gy + u * 5, u * 8, u * 9);
        cx.fillStyle = C.c; cx.fillRect(gx - u, gy + u, u * 2, u * 3);
        // viseur
        cx.fillStyle = C.a; cx.fillRect(W / 2 - 1, H / 2 - 8, 2, 16); cx.fillRect(W / 2 - 8, H / 2 - 1, 16, 2);
        if (hurt > 0) { cx.fillStyle = C.hit; cx.globalAlpha = hurt * 1.6; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
        // barre du bas, façon statut des vieux jeux de tir
        cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(0, H - 46, W, 46);
        text(`${T.hp} ${p.hp}%`, 24, H - 17, 16, p.hp > 30 ? C.a : C.hit, 'left');
        text(`${T.kills} ${kills}/${foes.length}`, W - 24, H - 17, 16, C.ink, 'right');
        text(`${T.lvl} ${level}`, W / 2, 34, 14, C.soft);
        if (introT > 0) { cx.globalAlpha = Math.min(1, introT); text(T.help, W / 2, H * .25, 14, C.ink); cx.globalAlpha = 1; }
        if (over) { cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(0, 0, W, H); text(T.dead, W / 2, H / 2 - 10, 44, C.hit); text(T.again, W / 2, H / 2 + 30, 14, '#fff'); }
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
      if (!keys.has(k)) g.key?.(k);
      keys.add(k);
    } else keys.delete(k);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  };
  const down = e => { if (e.target === btnX || btnX.contains(e.target)) return; e.preventDefault(); if (game === 'dash' || e.pointerType === 'mouse') keys.add('pointer'); g.tap?.(e); };
  const up = () => { keys.delete('pointer'); g.tup?.(); };
  const onBlur = () => { keys.clear(); paused = true; };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey); addEventListener('resize', resize); addEventListener('blur', onBlur);
  box.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  box.addEventListener('pointermove', e => g.tmove?.(e));
  if (game === 'dash') keys.delete('pointer'); // le clic sur le point qui a lancé le jeu ne doit pas faire sauter

  let raf = 0, last = performance.now();
  const loop = now => {
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    if (!paused) g.update(dt);
    g.draw();
    if (paused) { cx.fillStyle = 'rgba(0,0,0,.4)'; cx.fillRect(0, 0, W, H); text('PAUSE', W / 2, H / 2, 40, C.ink); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  const close = () => {
    cancelAnimationFrame(raf); g.cleanup?.();
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('resize', resize); removeEventListener('blur', onBlur);
    removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    box.classList.remove('on'); document.body.classList.remove('locked');
    setTimeout(() => box.remove(), 400);
    back?.focus?.({ preventScroll: true }); onClose?.();
  };
  btnX.addEventListener('click', close);
};
