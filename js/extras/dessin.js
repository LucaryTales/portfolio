/* Mode dessin : on gribouille au néon directement sur la page. Chargé à la première ouverture (site.js).
   - Les traits sont accrochés à la page (coordonnées de page) : on peut défiler, ils suivent.
   - Un clic sans glisser passe au site (liens, onglets, cube…) ; glisser dessine.
   - Lissage « lazy brush » : la mine suit le curseur au bout d'une petite ficelle, les tremblements disparaissent.
   - Pour s'amuser : l'élément survolé « boue » comme un dessin animé, entourer un élément le fait réagir. */
(() => {
  window.drawMode = (FR, onFirst) => {
    if (document.querySelector('.draw')) return;
    const T = FR
      ? { title: 'Mode dessin', undo: 'Annuler', erase: 'Gomme', clear: 'Tout effacer', save: 'Enregistrer l’image', close: 'Quitter', pan: 'Défiler', tip: 'Glisse pour dessiner, clique pour utiliser le site. Maj : trait droit. Entoure des trucs !', sign: 'Dessiné sur le portfolio de Lee-Loup Robert', file: 'mon-dessin.png',
          circ: ['Noté !', 'Important, ça.', 'Entouré en rouge, comme au collège.', 'Bon œil.', 'À revoir ?', 'Ça, c’est validé.', 'Je note.'], me: 'Oui, c’est moi.', pic: 'Joli choix.', cta: 'Vas-y, clique.' }
      : { title: 'Drawing mode', undo: 'Undo', erase: 'Eraser', clear: 'Clear all', save: 'Save image', close: 'Quit', pan: 'Scroll', tip: 'Drag to draw, click to use the site. Shift: straight line. Circle stuff!', sign: 'Drawn on Lee-Loup Robert’s portfolio', file: 'my-drawing.png',
          circ: ['Noted!', 'Important, that one.', 'Circled in red, like back in school.', 'Good eye.', 'Needs work?', 'Approved.', 'Taking notes.'], me: 'Yep, that’s me.', pic: 'Nice pick.', cta: 'Go on, click it.' };
    const COLS = [['#8b6cff', 'Violet'], ['#5ee7ff', 'Cyan'], ['#ff80d6', FR ? 'Rose' : 'Pink'], ['#ffffff', FR ? 'Blanc' : 'White']];
    const ico = n => `<span class="ms" aria-hidden="true">${n}</span>`;
    const box = document.createElement('div');
    box.className = 'draw'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', T.title);
    box.innerHTML = `<canvas class="draw-cv" aria-hidden="true"></canvas>
      <svg class="draw-svg" aria-hidden="true"><filter id="boil"><feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></svg>
      <p class="draw-tip mono">${T.tip}</p>
      <div class="draw-bar" role="toolbar" aria-label="${T.title}">
        ${COLS.map(([c, n], i) => `<button type="button" class="draw-col" style="--c:${c}" aria-label="${n}" aria-pressed="${!i}"></button>`).join('')}
        <i class="draw-sep"></i>
        <button type="button" class="draw-pan" aria-label="${T.pan}" title="${T.pan}" aria-pressed="false">${ico('pan_tool')}</button>
        <button type="button" class="draw-erase" aria-label="${T.erase}" title="${T.erase}" aria-pressed="false">${ico('ink_eraser')}</button>
        <button type="button" class="draw-undo" aria-label="${T.undo}" title="${T.undo} (Ctrl+Z)">${ico('undo')}</button>
        <button type="button" class="draw-clear" aria-label="${T.clear}" title="${T.clear}">${ico('delete')}</button>
        <button type="button" class="draw-save" aria-label="${T.save}" title="${T.save}">${ico('download')}</button>
        <i class="draw-sep"></i>
        <button type="button" class="draw-x" aria-label="${T.close}" title="${T.close}">${ico('close')}</button>
      </div>
      <canvas class="draw-cur" aria-hidden="true"></canvas>`;
    document.body.append(box);
    const root = document.documentElement; root.classList.add('drawing'); window.drawing = true;
    requestAnimationFrame(() => box.classList.add('on'));
    const q = s => box.querySelector(s);
    const cv = q('.draw-cv'), cx = cv.getContext('2d'), cu = q('.draw-cur'), ux = cu.getContext('2d'), turb = q('feTurbulence');
    let W, H, dpr, col = COLS[0][0], erase = false, pan = false, drew = false, alive = true;
    const strokes = [];
    // ---------- rendu des traits (en coordonnées de page, décalés du défilement) ----------
    const paint = (s, ox, oy) => {
      const p = s.pts; if (!p.length) return;
      cx.save(); cx.translate(-ox, -oy); cx.lineCap = cx.lineJoin = 'round';
      if (s.erase) cx.globalCompositeOperation = 'destination-out';
      const path = () => {
        cx.beginPath(); cx.moveTo(p[0][0], p[0][1]);
        if (p.length < 3) cx.lineTo(p[p.length - 1][0] + .01, p[p.length - 1][1]);
        for (let i = 1; i < p.length - 1; i++) cx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
        if (p.length > 2) cx.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
        cx.stroke();
      };
      if (s.erase) { cx.lineWidth = s.w * 5; path(); }
      else { // néon : un halo flou de la couleur, puis le cœur blanc
        cx.strokeStyle = s.c; cx.shadowColor = s.c; cx.shadowBlur = 16; cx.lineWidth = s.w * 1.8; cx.globalAlpha = .6; path();
        cx.shadowBlur = 0; cx.globalAlpha = 1; cx.lineWidth = s.w * .7; cx.strokeStyle = '#fff'; path();
      }
      cx.restore();
    };
    let dirty = true;
    const redraw = () => { dirty = false; cx.clearRect(0, 0, W, H); const ox = scrollX, oy = scrollY; strokes.forEach(s => paint(s, ox, oy)); };
    const fit = () => {
      W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
      for (const c of [cv, cu]) { c.width = W * dpr; c.height = H * dpr; }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); ux.setTransform(dpr, 0, 0, dpr, 0, 0); dirty = true;
    };
    fit();
    const onScroll = () => { dirty = true; };
    addEventListener('resize', fit); addEventListener('scroll', onScroll, { passive: true });

    // ---------- bruit de crayon : du bruit filtré, plus fort quand on va vite ----------
    let ac, gain;
    const pencil = () => { try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = b; src.loop = true;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .8;
      gain = ac.createGain(); gain.gain.value = 0; src.connect(f).connect(gain).connect(ac.destination); src.start();
    } catch {} };
    const scratch = v => { if (gain) gain.gain.setTargetAtTime(Math.min(.05, v * .00035), ac.currentTime, .03); };
    const ding = (f = 880) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .12); g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + .35); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .35); } catch {} };

    // ---------- pointeur : glisser dessine, cliquer passe au site ----------
    const SKIP = '.draw-bar, .cheer, .egg, dialog, .term, .toast, input, textarea, select';
    const R = 9; // longueur de la ficelle du lazy brush
    let ptr = null, brush = null, down = null, cur = null, eatClick = false, lastT = 0, hovered = null;
    const page = e => [e.clientX + scrollX, e.clientY + scrollY];
    const onDown = e => {
      if (!alive || pan || e.button > 0 || e.target.closest(SKIP)) return;
      ac ?? pencil(); ac?.resume?.();
      down = { x: e.clientX, y: e.clientY, p: page(e), id: e.pointerId, shift: e.shiftKey, w: 4 + (e.pointerType === 'pen' ? e.pressure * 4 : 0) };
      if (e.pointerType === 'mouse') e.preventDefault(); // pas de sélection de texte ni de glisser d'image
    };
    const start = () => {
      cur = { c: col, erase, w: down.w, pts: [down.p.slice()] };
      brush = down.p.slice(); strokes.push(cur); root.classList.add('draw-busy');
    };
    const onMove = e => {
      ptr = [e.clientX, e.clientY, e.pointerType];
      if (!down || e.pointerId !== down.id) return;
      if (!cur) { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) return; start(); }
      e.preventDefault();
      const p = page(e), now = performance.now();
      if (down.shift || e.shiftKey) { cur.pts = [cur.pts[0], p]; brush = p; }
      else {
        // la mine ne bouge que quand la ficelle est tendue
        const dx = p[0] - brush[0], dy = p[1] - brush[1], d = Math.hypot(dx, dy);
        if (d > R) { brush = [brush[0] + dx * (d - R) / d, brush[1] + dy * (d - R) / d]; const l = cur.pts[cur.pts.length - 1]; if (Math.hypot(brush[0] - l[0], brush[1] - l[1]) > 1.5) cur.pts.push(brush.slice()); }
        if (!cur.erase) scratch(d / Math.max(1, now - lastT) * 16);
      }
      lastT = now; dirty = true;
    };
    const onUp = e => {
      if (!down || (e && e.pointerId !== down.id)) return;
      if (cur) {
        eatClick = true; // le clic qui suit un trait ne doit pas ouvrir un lien
        if (!cur.erase && cur.pts.length > 4) { if (!drew) { drew = true; onFirst?.(); } circled(cur.pts); }
      }
      cur = null; down = null; brush = null; root.classList.remove('draw-busy'); scratch(0);
    };
    const onClick = e => { if (eatClick) { eatClick = false; e.preventDefault(); e.stopPropagation(); } };
    addEventListener('pointerdown', onDown, { capture: true, passive: false });
    addEventListener('pointermove', onMove, { capture: true, passive: false });
    addEventListener('pointerup', onUp, true); addEventListener('pointercancel', onUp, true);
    addEventListener('click', onClick, true);
    const noDrag = e => e.preventDefault(); addEventListener('dragstart', noDrag, true);

    // ---------- interactions : survol qui « boue », éléments entourés ----------
    const FUN = 'h1, h2, h3, .btn, .shot, .tool, .chips li, .row, .portrait, .disc article, .intro, .mail, .timeline li, .facts > div, .stats > div, .tabs button, .logo, .trophy, #cube';
    let seed = 1, boilT = 0;
    const circled = pts => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, mx = 0, my = 0;
      for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); mx += x; my += y; }
      mx /= pts.length; my /= pts.length;
      const bw = x1 - x0, bh = y1 - y0;
      if (Math.max(bw, bh) < 30 || Math.min(bw, bh) < 14) return;
      // un rond = le trait tourne autour de son centre : au moins ~250°, même si les deux bouts ne se touchent pas
      let turn = 0;
      for (let i = 1; i < pts.length; i++) { let d = Math.atan2(pts[i][1] - my, pts[i][0] - mx) - Math.atan2(pts[i - 1][1] - my, pts[i - 1][0] - mx); if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; turn += d; }
      if (Math.abs(turn) < 4.4) return;
      // zone large : l'ellipse du rond, agrandie de 25 %
      const ex = (x0 + x1) / 2, ey = (y0 + y1) / 2, rx = bw / 2 * 1.25, ry = bh / 2 * 1.25;
      const inEl = (x, y) => ((x - ex) / rx) ** 2 + ((y - ey) / ry) ** 2 <= 1;
      const best = [...document.querySelectorAll(FUN)].map(el => {
        const r = el.getBoundingClientRect(); if (!r.width || !r.height) return null;
        const cx = r.left + r.width / 2 + scrollX, cy = r.top + r.height / 2 + scrollY;
        if (!inEl(cx, cy) || r.width > bw * 1.7 || r.height > bh * 2) return null;
        return { el, s: Math.abs(Math.log((r.width * r.height) / (bw * bh))) + Math.hypot((cx - ex) / bw, (cy - ey) / bh) }; // taille proche et bien centré
      }).filter(Boolean).sort((p, q) => p.s - q.s);
      if (!best.length) return;
      const hits = [best[0].el];
      // l'animation passe par l'API Web Animations : elle rejoue à chaque fois, sans toucher aux classes de l'élément
      hits.forEach(el => el.animate([{ scale: 1 }, { scale: 1.08, rotate: '-2deg', filter: 'drop-shadow(0 0 14px ' + col + ')' }, { scale: .98, rotate: '1deg' }, { scale: 1 }], { duration: 800, easing: 'cubic-bezier(.3, 1.6, .5, 1)' }));
      const el = hits[0];
      const say = el.matches('h1') ? T.me : el.matches('.shot, .portrait, #cube') ? T.pic : el.matches('.btn') ? T.cta : T.circ[Math.random() * T.circ.length | 0];
      const tag = document.createElement('span'); tag.className = 'draw-say'; tag.textContent = say;
      tag.style.left = Math.max(8, Math.min(W - 200, x1 - scrollX - 10)) + 'px'; tag.style.top = Math.max(70, y0 - scrollY - 10) + 'px'; tag.style.setProperty('--c', col);
      box.append(tag); setTimeout(() => tag.remove(), 1800);
      ding(660 + Math.random() * 300);
    };
    // ---------- boucle : curseur crayon + ficelle, survol qui boue, traits redessinés au besoin ----------
    const frame = now => {
      if (!alive) return;
      if (dirty) redraw();
      ux.clearRect(0, 0, W, H);
      if (ptr && !pan && ptr[2] !== 'touch') {
        const [x, y] = ptr;
        // la ficelle du lazy brush, puis la mine et le crayon
        if (brush) { // l'anneau de la longueur de la ficelle : la mine reste dedans, il s'allume quand on tire
          const bx = brush[0] - scrollX, by = brush[1] - scrollY, k = Math.min(1, Math.hypot(x - bx, y - by) / R);
          ux.strokeStyle = erase ? '#ff80d6' : col; ux.globalAlpha = .25 + k * .45; ux.lineWidth = 1.5; ux.shadowColor = ux.strokeStyle; ux.shadowBlur = 8 * k;
          ux.beginPath(); ux.arc(x, y, R + 3, 0, 6.283); ux.stroke(); ux.globalAlpha = 1; ux.shadowBlur = 0;
        }
        const hx = brush ? brush[0] - scrollX : x, hy = brush ? brush[1] - scrollY : y;
        ux.save(); ux.translate(hx, hy); ux.rotate(-.75);
        ux.fillStyle = erase ? '#ff80d6' : col; ux.beginPath(); ux.moveTo(0, 0); ux.lineTo(5, -4); ux.lineTo(5, 4); ux.closePath(); ux.fill(); // mine
        ux.fillStyle = '#f2d3a1'; ux.beginPath(); ux.moveTo(5, -4); ux.lineTo(12, -6); ux.lineTo(12, 6); ux.lineTo(5, 4); ux.closePath(); ux.fill(); // bois taillé
        ux.fillStyle = erase ? '#ff80d6' : '#6d5bff'; ux.fillRect(12, -6, 26, 12); // corps
        ux.fillStyle = '#cfcaf0'; ux.fillRect(38, -6, 4, 12); ux.fillStyle = '#ff80d6'; ux.fillRect(42, -6, 6, 12); // bague et gomme
        ux.restore();
        // l'élément sous le crayon « boue » (ses contours tremblent comme dessinés image par image)
        if (!cur) {
          const el = document.elementFromPoint(x, y)?.closest(FUN);
          if (el !== hovered) { hovered?.classList.remove('draw-boil'); hovered = el; el?.classList.add('draw-boil'); }
        }
        if (hovered && now - boilT > 110) { boilT = now; seed = seed % 4 + 1; turb.setAttribute('seed', seed); }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    // ---------- outils ----------
    const cols = box.querySelectorAll('.draw-col'), er = q('.draw-erase'), pn = q('.draw-pan');
    const pressed = (b, on) => b.setAttribute('aria-pressed', on);
    const tools = () => { cols.forEach(x => pressed(x, !erase && x.style.getPropertyValue('--c') === col)); pressed(er, erase); pressed(pn, pan); root.classList.toggle('draw-pan-on', pan); };
    cols.forEach((b, i) => b.addEventListener('click', () => { col = COLS[i][0]; erase = pan = false; tools(); }));
    er.addEventListener('click', () => { erase = !erase; pan = false; tools(); });
    pn.addEventListener('click', () => { pan = !pan; tools(); });
    const undo = () => { strokes.pop(); dirty = true; };
    q('.draw-undo').addEventListener('click', undo);
    q('.draw-clear').addEventListener('click', () => { strokes.length = 0; dirty = true; });
    // l'image enregistrée : ce qu'on voit du dessin, sur le fond du site, signé en bas à droite
    q('.draw-save').addEventListener('click', () => {
      redraw();
      const o = document.createElement('canvas'), ox = o.getContext('2d');
      o.width = cv.width; o.height = cv.height;
      ox.fillStyle = '#07061a'; ox.fillRect(0, 0, o.width, o.height); ox.drawImage(cv, 0, 0);
      ox.scale(dpr, dpr); ox.font = '600 13px Archivo, sans-serif'; ox.textAlign = 'right'; ox.fillStyle = 'rgba(236,233,255,.6)';
      ox.fillText(T.sign + ' · lucarytales.github.io/portfolio', W - 16, H - 16);
      const a = document.createElement('a'); a.download = T.file; a.href = o.toDataURL('image/png'); a.click();
    });
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); bye(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
    };
    addEventListener('keydown', key);
    const bye = () => {
      alive = false; window.drawing = false;
      removeEventListener('keydown', key); removeEventListener('resize', fit); removeEventListener('scroll', onScroll);
      removeEventListener('pointerdown', onDown, true); removeEventListener('pointermove', onMove, true);
      removeEventListener('pointerup', onUp, true); removeEventListener('pointercancel', onUp, true);
      removeEventListener('click', onClick, true); removeEventListener('dragstart', noDrag, true);
      hovered?.classList.remove('draw-boil'); root.classList.remove('drawing', 'draw-busy', 'draw-pan-on');
      ac?.close?.(); box.classList.remove('on'); setTimeout(() => box.remove(), 300);
    };
    q('.draw-x').addEventListener('click', bye);
  };
})();
