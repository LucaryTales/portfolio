// Mini-jeu caché, lancé par le code Konami : un jeu de tir où les ennemis sont des motifs du jeu de la vie.
// Abattus, ils éclatent en cellules qui vivent quelques secondes ; des filaments filent sur les côtés.
window.jeuKonami = (FR, onClose) => {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const TXT = FR
    ? { title: 'Code secret trouvé', help: '← → ou Q D pour bouger · Espace pour tirer · Échap pour quitter', touch: 'Glisse le doigt pour bouger, le tir est automatique', over: 'Partie terminée', again: 'Entrée ou clic pour rejouer · Échap pour quitter', wave: 'Vague', close: 'Fermer le jeu' }
    : { title: 'Secret code found', help: '← → or A D to move · Space to shoot · Esc to quit', touch: 'Drag to move, shooting is automatic', over: 'Game over', again: 'Enter or click to play again · Esc to quit', wave: 'Wave', close: 'Close the game' };
  const touchOnly = !matchMedia('(hover: hover)').matches;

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

  let W, H, SIDE, grad, cols, rows, life, born;
  const C = 6, LIFE_MS = 3200;
  const resize = () => {
    W = innerWidth; H = innerHeight; SIDE = Math.max(36, W * .1);
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    grad = cx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#6d5bff'); grad.addColorStop(.55, '#b06cff'); grad.addColorStop(1, '#5ee7ff');
    cols = Math.ceil(W / C); rows = Math.ceil(H / C);
    life = new Uint8Array(cols * rows); born = new Float64Array(cols * rows);
  };
  resize();

  /* --- cellules du jeu de la vie : chaque cellule hérite de la date de l'explosion, et meurt passé LIFE_MS --- */
  const at = (x, y) => ((y + rows) % rows) * cols + ((x + cols) % cols);
  const burst = (px, py, r, now) => {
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
      cx.globalAlpha = .32 * (1 - (now - born[k]) / LIFE_MS);
      cx.fillRect((k % cols) * C, (k / cols | 0) * C, C - 1, C - 1);
    }
    cx.globalAlpha = 1;
  };

  /* --- filaments verticaux sur les bords --- */
  const fils = Array.from({ length: 28 }, (_, i) => ({
    side: i % 2, u: Math.random(), y: Math.random() * H, len: 60 + Math.random() * 180,
    v: (60 + Math.random() * 160) * (Math.random() < .5 ? 1 : -1), a: .35 + Math.random() * .4,
  }));
  const filDraw = dt => {
    for (const f of fils) {
      f.y += f.v * dt;
      if (f.v > 0 && f.y - f.len > H) f.y = -10;
      if (f.v < 0 && f.y + f.len < 0) f.y = H + 10;
      const x = (f.side ? W - SIDE : 0) + 6 + f.u * (SIDE - 12);
      const tail = f.y - Math.sign(f.v) * f.len;
      const g = cx.createLinearGradient(0, tail, 0, f.y);
      g.addColorStop(0, 'rgba(94, 231, 255, 0)'); g.addColorStop(1, `rgba(${f.side ? '94, 231, 255' : '176, 108, 255'}, ${f.a})`);
      cx.strokeStyle = g; cx.lineWidth = 1.5;
      cx.beginPath(); cx.moveTo(x, tail); cx.lineTo(x, f.y); cx.stroke();
      cx.fillStyle = `rgba(255, 255, 255, ${f.a})`; cx.fillRect(x - 1, f.y - 1, 2, 2);
    }
  };

  /* --- ennemis : planeur, ruche, vaisseau léger et clignotant du jeu de la vie --- */
  const SHAPES = [
    ['01110', '10001', '00001', '10010'],
    ['0110', '1001', '0110'],
    ['010', '001', '111'],
    ['111', '101', '111'],
  ].map(rowsOf => rowsOf.map(r => [...r].map(Number)));
  const P = 6; // taille d'un pixel d'ennemi
  const ECOLS = 9, EROWS = 4, GAPX = 62, GAPY = 46;
  let y0Shift = 0, enemies, fx, fdir, eShots, shots, player, lives, score, wave, state, stateT, flip, flipT, fireT, inv;
  const newWave = () => {
    enemies = [];
    for (let r = 0; r < EROWS; r++) for (let c = 0; c < ECOLS; c++) {
      const s = SHAPES[r];
      enemies.push({ r, c, s, w: s[0].length * P, h: s.length * P, alive: true });
    }
    fx = 0; fdir = 1; y0Shift = 0; eShots = []; shots = [];
  };
  const formation = () => ({ x0: (W - (ECOLS - 1) * GAPX) / 2, y0: 90 + Math.min(wave - 1, 4) * 14 });
  const reset = () => {
    player = { x: W / 2, w: 34, h: 18 }; lives = 3; score = 0; wave = 1; inv = 0; flip = 0; flipT = 0; fireT = 0;
    newWave(); state = 'intro'; stateT = 0;
    uiTitle.textContent = TXT.title; uiText.textContent = touchOnly ? TXT.touch : TXT.help; ui.hidden = false;
  };

  const keys = new Set();
  let touchX = null, cool = 0;
  const onKey = e => {
    if (e.key === 'Escape') { close(); return; }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    if (e.type === 'keydown') {
      keys.add(e.key.toLowerCase());
      if (state === 'over' && e.key === 'Enter') reset();
    } else keys.delete(e.key.toLowerCase());
  };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  cv.addEventListener('pointerdown', e => { if (state === 'over') { reset(); return; } touchX = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (touchX !== null) touchX = e.clientX; });
  cv.addEventListener('pointerup', () => { touchX = null; });
  btnX.addEventListener('click', () => close());
  addEventListener('resize', resize);

  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const drawShape = (s, x, y, mirror) => {
    for (let j = 0; j < s.length; j++) for (let i = 0; i < s[j].length; i++) {
      if (s[j][mirror ? s[j].length - 1 - i : i]) cx.fillRect(x + i * P, y + j * P, P - 1, P - 1);
    }
  };

  let run = true, last = performance.now();
  const frame = now => {
    if (!run) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    stateT += dt;
    cx.clearRect(0, 0, W, H);

    if (now - lifeT > 90) { lifeT = now; lifeStep(now); }
    lifeDraw(now);
    filDraw(dt);

    if (state === 'intro' && stateT > 1.8) { state = 'play'; ui.hidden = true; }
    const { x0, y0 } = formation();
    const alive = enemies.filter(e => e.alive);

    if (state === 'play') {
      // joueur
      const left = keys.has('arrowleft') || keys.has('q') || keys.has('a'), right = keys.has('arrowright') || keys.has('d');
      if (touchX !== null) player.x += Math.max(-1, Math.min(1, (touchX - player.x) / 30)) * 420 * dt;
      else player.x += ((right ? 1 : 0) - (left ? 1 : 0)) * 420 * dt;
      player.x = Math.max(SIDE + player.w / 2, Math.min(W - SIDE - player.w / 2, player.x));
      cool -= dt;
      if ((keys.has(' ') || keys.has('arrowup') || touchX !== null) && cool <= 0) { cool = .32; shots.push({ x: player.x - 1.5, y: H - 76, w: 3, h: 12 }); }

      // formation : avance de côté, descend au bord, accélère quand il reste peu d'ennemis
      const speed = (34 + wave * 8) * (1 + (1 - alive.length / enemies.length) * 3);
      fx += fdir * speed * dt;
      let minX = Infinity, maxX = -Infinity, maxY = 0;
      for (const e of alive) {
        e.x = x0 + e.c * GAPX + fx - e.w / 2; e.y = y0 + e.r * GAPY + y0Shift;
        minX = Math.min(minX, e.x); maxX = Math.max(maxX, e.x + e.w); maxY = Math.max(maxY, e.y + e.h);
      }
      if ((fdir > 0 && maxX > W - SIDE - 8) || (fdir < 0 && minX < SIDE + 8)) { fdir *= -1; y0Shift += 16; }
      flipT += dt; if (flipT > Math.max(.12, .6 - (1 - alive.length / enemies.length) * .45)) { flipT = 0; flip ^= 1; }

      // tirs ennemis : le plus bas d'une colonne au hasard
      fireT -= dt;
      if (fireT <= 0 && alive.length) {
        fireT = Math.max(.35, 1.1 - wave * .12) * (.6 + Math.random() * .8);
        const c = alive[Math.random() * alive.length | 0].c;
        const low = alive.filter(e => e.c === c).sort((a, b) => b.y - a.y)[0];
        eShots.push({ x: low.x + low.w / 2 - 2, y: low.y + low.h, w: 4, h: 10 });
      }
      for (const s of shots) s.y -= 640 * dt;
      for (const s of eShots) s.y += (220 + wave * 20) * dt;

      for (const s of shots) for (const e of alive) {
        if (e.alive && !s.dead && hit(s, e)) {
          e.alive = false; s.dead = true; score += (EROWS - e.r) * 10;
          burst(e.x + e.w / 2, e.y + e.h / 2, 6, now);
        }
      }
      inv -= dt;
      const pBox = { x: player.x - player.w / 2, y: H - 60, w: player.w, h: player.h };
      for (const s of eShots) {
        if (!s.dead && inv <= 0 && hit(s, pBox)) {
          s.dead = true; lives--; inv = 1.4; burst(player.x, H - 52, 7, now);
          if (!lives) { state = 'over'; stateT = 0; }
        }
      }
      if (maxY > H - 80) { burst(player.x, H - 52, 8, now); lives = 0; state = 'over'; stateT = 0; }
      shots = shots.filter(s => !s.dead && s.y > -20);
      eShots = eShots.filter(s => !s.dead && s.y < H + 20);
      if (state === 'over') { uiTitle.textContent = `${TXT.over} · ${score}`; uiText.textContent = TXT.again; ui.hidden = false; }
      if (!enemies.some(e => e.alive)) { wave++; newWave(); }
    }

    // dessin
    cx.fillStyle = grad;
    for (const e of enemies) if (e.alive && e.x !== undefined) drawShape(e.s, e.x, e.y, flip);
    if (state !== 'over' && (inv <= 0 || (now / 90 | 0) % 2)) {
      const px = player.x, py = H - 60;
      cx.fillRect(px - 17, py + 10, 34, 8); cx.fillRect(px - 11, py + 4, 22, 6); cx.fillRect(px - 3, py - 4, 6, 8);
    }
    cx.fillStyle = '#5ee7ff'; for (const s of shots) cx.fillRect(s.x, s.y, s.w, s.h);
    cx.fillStyle = '#b06cff'; for (const s of eShots) cx.fillRect(s.x, s.y, s.w, s.h);
    cx.font = '600 13px Archivo, "Segoe UI", sans-serif'; cx.fillStyle = '#a9a4d4';
    cx.textAlign = 'left'; cx.fillText(`SCORE ${score}   ${TXT.wave.toUpperCase()} ${wave}`, SIDE + 6, 34);
    cx.fillStyle = grad; for (let i = 0; i < lives; i++) cx.fillRect(W - SIDE - 20 - i * 18, 24, 12, 12);

    requestAnimationFrame(frame);
  };
  reset();
  requestAnimationFrame(t => { last = t; box.classList.add('on'); frame(t); });

  function close() {
    run = false;
    removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('resize', resize);
    document.body.classList.remove('locked');
    box.classList.remove('on'); setTimeout(() => box.remove(), 400);
    back?.focus?.();
    onClose();
  }
};
