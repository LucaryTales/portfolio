/* Ambiances selon la date : neige et guirlande en décembre, chauves-souris et citrouille autour d'Halloween,
   lucioles la nuit. Chargé seulement quand une ambiance est active (site.js) ; "saison" dans la console la force. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const light = () => document.documentElement.dataset.theme === 'light';
  let stop = null;
  window.season = mode => {
    stop?.(); stop = null;
    if (mode === 'noel') stop = noel();
    else if (mode === 'halloween') stop = halloween();
    else if (mode === 'nuit') stop = nuit();
  };

  // ---------- un calque de particules plein écran, qui se met en pause derrière les jeux ----------
  const layer = (cls, z, step) => {
    if (reduced) return () => {};
    const cv = document.createElement('canvas'); cv.className = 'season-fx ' + cls; cv.style.zIndex = z; cv.setAttribute('aria-hidden', 'true');
    document.body.append(cv);
    const cx = cv.getContext('2d');
    let W, H, run = true, last = performance.now(), ptr = [-999, -999];
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
    const move = e => { ptr = [e.clientX, e.clientY]; };
    fit(); addEventListener('resize', fit); addEventListener('pointermove', move, { passive: true });
    const frame = now => {
      if (!run) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!window.gaming && !document.hidden) { cx.clearRect(0, 0, W, H); step(cx, dt, W, H, ptr, now); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return () => { run = false; cv.remove(); removeEventListener('resize', fit); removeEventListener('pointermove', move); };
  };

  // ---------- Noël : neige qui s'écarte du curseur, guirlande lumineuse sous le menu ----------
  function noel() {
    const N = innerWidth < 700 ? 45 : 90;
    const F = Array.from({ length: N }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: .8 + Math.random() * 2.4, v: 18 + Math.random() * 40, ph: Math.random() * 6.3, vx: 0 }));
    let sy = scrollY;
    const snow = layer('snow', 40, (cx, dt, W, H, [px, py], now) => {
      const dy = scrollY - sy; sy = scrollY; // la neige suit un peu le défilement, comme en profondeur
      cx.fillStyle = light() ? '#a998ff' : '#eef6ff';
      for (const f of F) {
        f.y += f.v * dt - dy * f.r * .15; f.x += (Math.sin(now / 1400 + f.ph) * 12 + f.vx) * dt;
        const ex = f.x - px, ey = f.y - py, d = Math.hypot(ex, ey);
        if (d < 90) { f.vx += ex / d * 400 * dt; f.y += ey / d * 60 * dt; } // le curseur souffle sur les flocons
        f.vx *= 1 - dt * 2;
        if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } else if (f.y < -10) f.y = H + 5;
        if (f.x < -5) f.x = W + 5; else if (f.x > W + 5) f.x = -5;
        cx.globalAlpha = .35 + f.r / 4.5; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
      }
      cx.globalAlpha = 1;
    });
    // guirlande : un fil qui pend en arcs, des ampoules aux couleurs du site qui clignotent
    const head = document.querySelector('.site-header');
    const g = document.createElement('div'); g.className = 'garland'; g.setAttribute('aria-hidden', 'true');
    const ARCS = innerWidth < 700 ? 5 : 9, SAG = 14, COLS = ['#8b6cff', '#5ee7ff', '#ff80d6', '#ffffff'];
    let wire = '', bulbs = '', k = 0;
    for (let i = 0; i < ARCS; i++) {
      const x0 = i / ARCS * 100, x1 = (i + 1) / ARCS * 100;
      wire += `M${x0} 2 Q${(x0 + x1) / 2} ${2 + SAG * 2} ${x1} 2 `;
      for (const t of [.25, .5, .75]) bulbs += `<i style="left:${x0 + (x1 - x0) * t}%;top:${2 + SAG * 4 * t * (1 - t)}px;--c:${COLS[k % 4]};--d:${(k++ % 7) * -.37}s"></i>`;
    }
    g.innerHTML = `<svg viewBox="0 0 100 ${SAG + 6}" preserveAspectRatio="none"><path d="${wire}"/></svg>${bulbs}`;
    head?.append(g);
    return () => { snow(); g.remove(); };
  }

  // ---------- Halloween : des chauves-souris traversent, une citrouille veille à côté du logo ----------
  function halloween() {
    const B = [];
    const spawn = (n = 1, x, y) => { for (let i = 0; i < n; i++) { const L = Math.random() < .5; B.push({ x: x ?? (L ? -30 : innerWidth + 30), y: y ?? 80 + Math.random() * innerHeight * .5, vx: (x != null ? (Math.random() - .3) * 2.4 : (L ? 1 : -1)) * (90 + Math.random() * 90), vy: x != null ? 60 + Math.random() * 160 : 0, s: .7 + Math.random() * .6, ph: Math.random() * 6.3, t: 0 }); } };
    let next = 2;
    const bats = layer('bats', 40, (cx, dt, W, H, [px, py], now) => {
      next -= dt; if (next < 0) { spawn(1 + (Math.random() < .3)); next = 6 + Math.random() * 8; }
      for (let i = B.length - 1; i >= 0; i--) {
        const b = B[i]; b.t += dt;
        const ex = b.x - px, ey = b.y - py, d = Math.hypot(ex, ey);
        if (d < 120) { b.vx += ex / d * 500 * dt; b.vy += ey / d * 500 * dt; } // elles fuient le curseur
        b.vy += Math.sin(b.t * 3 + b.ph) * 40 * dt; b.vy *= 1 - dt * .8;
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < -60 || b.x > W + 60 || b.y < -60 || b.y > H + 60) { B.splice(i, 1); continue; }
        // silhouette : corps et deux ailes qui battent, liseré violet
        const f = Math.sin(now / 70 + b.ph), sx = Math.sign(b.vx) || 1;
        cx.save(); cx.translate(b.x, b.y); cx.scale(b.s * sx, b.s);
        cx.fillStyle = light() ? '#3a2a52' : '#07061a'; cx.shadowColor = '#8b6cff'; cx.shadowBlur = 10;
        cx.beginPath(); cx.moveTo(0, -3);
        for (const side of [-1, 1]) { cx.moveTo(0, -2); cx.quadraticCurveTo(side * 8, -10 * f - 4, side * 18, -6 * f); cx.quadraticCurveTo(side * 12, 0, side * 10, 3); cx.quadraticCurveTo(side * 6, 0, 0, 4); }
        cx.fill(); cx.beginPath(); cx.ellipse(0, 0, 3.5, 5, 0, 0, 6.283); cx.fill();
        cx.fillStyle = '#ff80d6'; cx.shadowBlur = 4; cx.shadowColor = '#ff80d6'; cx.fillRect(-2, -2, 1.2, 1.2); cx.fillRect(1, -2, 1.2, 1.2); // les yeux
        cx.restore();
      }
    });
    // citrouille en néon : sa bougie vacille ; un clic libère une nuée
    const logo = document.querySelector('.site-header .logo');
    const p = document.createElement('button'); p.type = 'button'; p.className = 'pumpkin';
    p.setAttribute('aria-label', document.documentElement.lang === 'fr' ? 'Citrouille' : 'Pumpkin');
    p.innerHTML = '<svg viewBox="0 0 32 30" aria-hidden="true"><path class="stem" d="M16 7c0-3 1-5 4-6"/><path class="body" d="M16 7c-4-2-8-1-11 2-4 5-4 13 0 17 3 3 7 3 11 2 4 1 8 1 11-2 4-4 4-12 0-17-3-3-7-4-11-2z"/><path class="rib" d="M16 7c-3 4-3 17 0 21M16 7c3 4 3 17 0 21"/><path class="face" d="M9 14l3 2-3 1zM23 14l-3 2 3 1zM10 21q6 4 12 0l-2 1-1-1-2 1-1-1-2 1-1-1-2 1z"/></svg>';
    p.addEventListener('click', () => { const r = p.getBoundingClientRect(); spawn(reduced ? 0 : 7, r.left + r.width / 2, r.top + r.height / 2); p.classList.remove('boo'); void p.offsetWidth; p.classList.add('boo'); });
    logo?.after(p);
    return () => { bats(); p.remove(); };
  }

  // ---------- Nuit : des lucioles derrière le contenu, qui s'approchent du curseur ----------
  function nuit() {
    const N = innerWidth < 700 ? 14 : 26;
    const L = Array.from({ length: N }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, a: Math.random() * 6.3, v: 10 + Math.random() * 18, ph: Math.random() * 6.3, sp: .6 + Math.random() * 1.2 }));
    return layer('fireflies', -1, (cx, dt, W, H, [px, py], now) => {
      for (const f of L) {
        f.a += (Math.sin(now / 900 + f.ph) * .8) * dt;
        let vx = Math.cos(f.a) * f.v, vy = Math.sin(f.a) * f.v;
        const ex = px - f.x, ey = py - f.y, d = Math.hypot(ex, ey);
        if (d < 220 && d > 30) { vx += ex / d * 30; vy += ey / d * 30; } // curieuses, elles viennent voir le curseur
        f.x = (f.x + vx * dt + W) % W; f.y = (f.y + vy * dt + H) % H;
        const glow = Math.max(0, Math.sin(now / 1000 * f.sp + f.ph)) ** 2;
        if (glow < .02) continue;
        const c = light() ? '176 69 122' : '150 235 255'; // cyan du site (rose foncé en thème clair)
        const g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 14);
        g.addColorStop(0, `rgb(${c} / ${glow})`); g.addColorStop(.25, `rgb(${c} / ${glow * .5})`); g.addColorStop(1, `rgb(${c} / 0)`);
        cx.fillStyle = g; cx.fillRect(f.x - 14, f.y - 14, 28, 28);
      }
    });
  }
})();
