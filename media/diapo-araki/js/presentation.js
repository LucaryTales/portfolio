/* impress.js is the only presentation engine. CSS animates the supplied SVGs. */
(() => {
  'use strict';
  const steps = [...document.querySelectorAll('#impress > .step')];
  const root = document.getElementById('impress');
  const reduced = document.documentElement.dataset.motion === 'reduce';
  const api = impress();
  const zoom = document.getElementById('zoom-intro');
  let current = 0, travelling = false, retourIntro = false;

  // L’API d’impress prépare la slide 2 sous le zoom, sans glissement latéral.
  impress.addPreStepLeavePlugin(event => {
    if (reduced || zoom.classList.contains('en-cours')) return;
    const aller = event.target.id === 'opening' && event.detail.next.id === 'origines';
    const retour = event.target.id === 'origines' && event.detail.next.id === 'opening';
    if (!aller && !retour) return;
    const cadre = event.target.getBoundingClientRect();
    Object.assign(zoom.style, {
      left: `${cadre.left}px`, top: `${cadre.top}px`,
      width: `${cadre.width}px`, height: `${cadre.height}px`
    });
    document.body.classList.add('passage-intro');
    document.body.classList.toggle('retour-intro', retour);
    zoom.classList.toggle('retour', retour);
    zoom.classList.add('en-cours');
    if (retour) {
      travelling = true;
      retourIntro = true;
      return false; // La slide 2 reste derrière le dézoom jusqu’à sa fin.
    }
    event.detail.transitionDuration = 0;
  });

  zoom.addEventListener('animationend', event => {
    if (event.animationName !== 'zoom-titre') return;
    if (zoom.classList.contains('retour')) api.goto(steps[0], 0);
    zoom.classList.remove('en-cours', 'retour');
    document.body.classList.remove('passage-intro', 'retour-intro');
    travelling = false;
  });
  document.addEventListener('impress:stepleave', event => {
    const next = steps.indexOf(event.detail.next);
    if (next < 0) return;
    current = next;
    travelling = true;
  });
  document.addEventListener('impress:stepenter', event => {
    current = steps.indexOf(event.target);
    travelling = zoom.classList.contains('en-cours');
    if (!retourIntro) event.target.querySelectorAll('[data-animation]').forEach(image => {
      image.src = `${image.dataset.animation}?replay=${Date.now()}`;
    });
    retourIntro = false;
    steps.forEach((step,i) => step.setAttribute('aria-hidden', String(i !== current)));
  });
  for (const type of ['keydown','keyup']) document.addEventListener(type, event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (!['arrowright','arrowdown',' ','pagedown','arrowleft','arrowup','pageup','home','end'].includes(key)) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if(type === 'keyup' || event.repeat || travelling) return;
    let next = current + (['arrowright','arrowdown',' ','pagedown'].includes(key) ? 1 : -1);
    if(key === 'home') next = 0;
    if(key === 'end') next = steps.length - 1;
    api.goto(steps[Math.max(0,Math.min(steps.length-1,next))]);
  }, true);
  if(reduced) root.dataset.transitionDuration='0';
  api.init();
})();
