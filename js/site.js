/* =========================================================
   Lee-Loup Robert · Portfolio · scripts
   ========================================================= */
(() => {
  const LANG = document.documentElement.lang.startsWith('en') ? 'en' : 'fr';
  const T = {
    fr: {
      cats: { all: 'Tout', design: 'Design & jeu', audiovisuel: 'Audiovisuel', com: 'Strat & com', dev: 'Web' },
      words: ['game designer', 'level designer', 'monteur vidéo', 'builder minecraft', 'doubleur', 'illustrateur', 'dev front-end', 'tape iddqd ou clique ici'],
      faces: ['Projets', 'Savoir-faire', 'Outils', 'À propos', 'Parcours', 'Contact'],
      copied: 'check', copy: 'content_copy', copyLabel: "Copier l'adresse e-mail", open: 'Voir le projet', more: n => `Voir les ${n} autres projets`, less: 'Replier la liste',
    },
    en: {
      cats: { all: 'All', design: 'Design & games', audiovisuel: 'Video & audio', com: 'Strategy & comms', dev: 'Web' },
      words: ['game designer', 'level designer', 'video editor', 'minecraft builder', 'voice actor', 'illustrator', 'front-end dev', 'type iddqd or click here'],
      faces: ['Projects', 'Skills', 'Tools', 'About', 'Education', 'Contact'],
      copied: 'check', copy: 'content_copy', copyLabel: 'Copy email address', open: 'View project', more: n => `Show the ${n} other projects`, less: 'Collapse the list',
    },
  }[LANG];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Secrets : petit message en bas de l'écran, et compteur des secrets trouvés ---------- */
  const SECRETS = 10;
  const SEC = LANG === 'fr'
    ? { found: 'Secrets', again: 'Déjà dans ton inventaire', all: '100 % ! Tu as fouillé partout.', dizzy: 'Doucement, il va fondre !', hot: 'Ça sent le cramé ! Houston, on a un problème.', more: 'Encore un peu…', rpm: 'tr/min' }
    : { found: 'Secrets', again: 'Already in your inventory', all: '100%! You checked everywhere.', dizzy: 'Easy, it’s going to melt!', hot: 'Something’s burning! Houston, we have a problem.', more: 'A bit more…', rpm: 'rpm' };
  const toastEl = document.createElement('div');
  toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
  document.body.append(toastEl);
  toastEl.addEventListener('click', () => window.achievements?.()); // le compteur ouvre la vitrine des succès
  let toastT;
  const toast = (msg, sub) => {
    toastEl.innerHTML = ''; toastEl.append(msg);
    if (sub) { const s2 = document.createElement('small'); s2.textContent = sub; toastEl.append(s2); }
    toastEl.classList.add('on'); clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 3600);
  };
  window.toast = toast;
  window.secret = (id, msg) => {
    let got = [];
    try { got = JSON.parse(localStorage.getItem('secrets') || '[]'); } catch {}
    const isNew = !got.includes(id);
    if (isNew) {
      got.push(id);
      // chrono de la vitrine : [premier secret, dernier secret]
      let t = []; try { t = JSON.parse(localStorage.getItem('secretsT') || '[]'); } catch {}
      if (got.length === 1 || !t[0]) t = [Date.now()];
      if (got.length >= SECRETS) t[1] = Date.now();
      try { localStorage.setItem('secrets', JSON.stringify(got)); localStorage.setItem('secretsT', JSON.stringify(t)); } catch {}
    }
    toast(msg, isNew ? (got.length >= SECRETS ? SEC.all : `${SEC.found} · ${got.length}/${SECRETS}`) : SEC.again);
    if (isNew) { window.trophyUpdate?.(true); if (got.length >= SECRETS) window.celebrate?.(); }
  };
  console.log(LANG === 'fr'
    ? '%cIDDQD%c\nBien tenté, mais pas de mode dieu ici. Il faudra trouver les 8 secrets à la main.\nIndice : les vrais joueurs connaissent un autre code… regarde tout en bas de la page.'
    : '%cIDDQD%c\nNice try, but there is no god mode here. You will have to find the 8 secrets by hand.\nHint: real gamers know another code… look at the very bottom of the page.',
  'font: 900 28px Archivo, sans-serif; letter-spacing: .1em; color: #e0362c; text-shadow: 0 0 8px #ff7a1a', 'font: 13px Archivo, sans-serif; color: inherit');

  /* ---------- Menu mobile ---------- */
  const burger = $('#burger');
  const setMenu = open => { document.body.classList.toggle('menu-open', open); document.body.classList.toggle('locked', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('.site-nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Thème clair (sakura) / sombre, gardé d'une visite à l'autre ---------- */
  const themeBtn = $('#themeBtn');
  const THEME = LANG === 'fr' ? ['Passer au thème clair', 'Passer au thème sombre'] : ['Switch to light theme', 'Switch to dark theme'];
  const showTheme = () => {
    const isLight = document.documentElement.dataset.theme === 'light';
    themeBtn.setAttribute('aria-label', THEME[isLight ? 1 : 0]); themeBtn.title = THEME[isLight ? 1 : 0];
    themeBtn.firstElementChild.textContent = isLight ? 'dark_mode' : 'light_mode';
    $('meta[name="theme-color"]').content = isLight ? '#fbf7f5' : '#07061a';
  };
  // le thème suit celui de l'appareil ; le bouton ne garde un choix que s'il diffère du système
  const sysLight = matchMedia('(prefers-color-scheme: light)');
  const setTheme = (isLight, remember) => {
    const root = document.documentElement;
    const apply = () => {
      if (isLight) root.dataset.theme = 'light'; else delete root.dataset.theme;
      if (remember) try { if (isLight === sysLight.matches) localStorage.removeItem('theme'); else localStorage.setItem('theme', isLight ? 'light' : 'dark'); } catch {}
      showTheme(); dispatchEvent(new Event('themechange'));
    };
    // fondu de toute la page d'un coup : les dégradés des boutons ne changent plus avant le reste
    if (reduced) apply();
    else if (document.startViewTransition) document.startViewTransition(apply);
    else { root.classList.add('theme-fade'); setTimeout(() => root.classList.remove('theme-fade'), 600); apply(); }
  };
  themeBtn.addEventListener('click', () => setTheme(document.documentElement.dataset.theme !== 'light', true));
  sysLight.addEventListener('change', e => { let t = null; try { t = localStorage.getItem('theme'); } catch {} if (!t && (document.documentElement.dataset.theme === 'light') !== e.matches) setTheme(e.matches, false); });
  showTheme();

  /* ---------- Changement de langue : garde la section ---------- */
  const lang = $('.lang');
  lang.addEventListener('click', () => { lang.href = lang.getAttribute('href').split('#')[0] + location.hash; });

  /* ---------- Barre de progression + scrollspy ---------- */
  const progress = $('#progress');
  const navLinks = $$('.site-nav a[href^="#"]');
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      if (!reduced) document.body.style.setProperty('--py', `${-scrollY * .15}px`); // parallaxe des courbes de niveau
      ticking = false;
    });
  }, { passive: true });
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- Texte qui s'écrit ---------- */
  const tEl = $('#typing');
  if (tEl) {
    let wi = 0, ci = 0, del = false;
    const type = () => {
      const w = T.words[wi], hint = wi === T.words.length - 1; // le dernier mot montre comment ouvrir la console
      tEl.textContent = '> ' + w.slice(0, ci); tEl.classList.toggle('hl', hint);
      if (!del && ci === w.length) { del = true; return setTimeout(type, hint ? 3500 : 1500); }
      if (del && ci === 0) { del = false; wi = (wi + 1) % T.words.length; }
      ci += del ? -1 : 1; setTimeout(type, del ? 35 : 70);
    };
    reduced ? (tEl.textContent = '> ' + T.words[0]) : type();
  }

  /* ---------- Terminal caché : le message de la console, sans ouvrir les outils du navigateur ----------
     On l'ouvre en cliquant sur la ligne "> …" de l'accueil, ou en tapant "iddqd" (clin d'œil à Doom). */
  // IDDQD en lettres ASCII : le code du mode dieu dans Doom
  const ASCII = [' ___ ___  ___   ___  ___  ', '|_ _|   \\|   \\ / _ \\|   \\ ', ' | || |) | |) | (_) | |) |', '|___|___/|___/ \\__\\_\\___/ ', ''].join('\n');
  const TERM = LANG === 'fr'
    ? ['Degreelessness mode : refusé.', `Ici on ne triche pas. ${SECRETS} secrets sont cachés dans le site.`, 'Trouvés : {n}/' + SECRETS, 'Tape "aide" pour discuter.']
    : ['Degreelessness mode: denied.', `No cheating here. ${SECRETS} secrets are hidden in this site.`, 'Found: {n}/' + SECRETS, 'Type "help" to chat.'];
  // réponses de la console ; un indice par secret pas encore trouvé
  const FR = LANG === 'fr';
  // trois indices par secret, du plus flou au plus précis ; "indice" passe d'un secret à l'autre puis précise
  const HINTS = FR ? {
    logo: ['Il y a quelque chose de fragile en haut à gauche.', 'Le logo n\'aime pas qu\'on clique dessus.', 'Clique 5x de suite sur le logo de mon nom en haut à gauche'],
    minecraft: ['Je fais des builds Minecraft. Il me faudrait un outil.', 'Dans "À propos", un petit bloc traîne à côté de "Builder Minecraft".', 'Clique sur le bloc dans "À propos", ou tape "minecraft" au clavier'],
    cube: ['Le cube de l\'accueil n\'aime pas trop la vitesse.', 'Attrape le cube de l\'accueil et lance-le fort.', 'Fais tourner le cube très vite, plusieurs fois d\'affilée, jusqu\'à ce qu\'il chauffe'],
    gears: ['Ma photo cache une petite machine.', 'Les engrenages autour de ma photo tournent si on les attrape.', 'Fais tourner les engrenages de ma photo au-dessus de 150 tr/min pendant une seconde'],
    konami: ['Les vrais joueurs connaissent un code par cœur.', 'Tout en bas de la page, il y a une suite de flèches.', '↑ ↑ ↓ ↓ ← → ← → B A, ou clique sur le konami code en bas de page'],
    dash: ['Il y a un point qui n\'est pas qu\'un point.', 'Regarde bien la fin de mon nom, en haut de la page.', 'Clique sur le carré bleu après mon nom dans l\'accueil'],
    dessin: ['Je dessine beaucoup. Et toi, tu sais dessiner ?', 'Dans "Savoir-faire", une des icônes n\'est pas qu\'une icône.', 'Clique sur le pinceau de la case "Design & dessin" et trace un trait (ou tape "dessin" ici)'],
    niveau: ['Une page d\'erreur peut cacher un jeu.', 'Dans "Savoir-faire", le cube de la case Game & level design se clique.', 'Clique sur le cube de la case "Game & level design" (ou tape "niveau" ici) et termine les 8 niveaux'],
    doom: ['IDDQD ne marche pas, mais Doom avait d\'autres codes.', 'Celui qui donne toutes les armes et toutes les clés.', 'Tape "idkfa", ici ou n\'importe où sur la page'],
  } : {
    logo: ['Something fragile sits at the top left.', 'The logo doesn\'t like being clicked.', 'Click the logo with my name, top left, 5x in a row'],
    minecraft: ['I build in Minecraft. I\'d need a tool.', 'In "About", a little block sits next to "Minecraft builder".', 'Click the block in "About", or type "minecraft" on your keyboard'],
    cube: ['The cube on the home screen doesn\'t like speed much.', 'Grab the home cube and fling it hard.', 'Spin the cube really fast, several times in a row, until it heats up'],
    gears: ['My photo hides a little machine.', 'The gears around my photo spin when you grab them.', 'Spin the gears around my photo above 150 rpm for a second'],
    konami: ['Real gamers know a code by heart.', 'At the very bottom of the page there is a row of arrows.', '↑ ↑ ↓ ↓ ← → ← → B A, or click the konami code at the bottom of the page'],
    dash: ['There is a dot that isn\'t just a dot.', 'Look closely at the end of my name, at the top of the page.', 'Click the blue square after my name on the home screen'],
    dessin: ['I draw a lot. What about you?', 'In "Skills", one of the icons is more than an icon.', 'Click the brush on the "Design & drawing" card and draw a line (or type "draw" here)'],
    niveau: ['An error page can hide a game.', 'In "Skills", the cube on the Game & level design card is clickable.', 'Click the cube on the "Game & level design" card (or type "level" here) and beat all 8 levels'],
    doom: ['IDDQD doesn\'t work, but Doom had other codes.', 'The one that gives you all weapons and all keys.', 'Type "idkfa", here or anywhere on the page'],
  };
  // réponses : un tableau = une phrase au hasard
  const R = FR ? {
    aide: 'Les bases : bonjour, indice, secrets, contact, cv, clear, exit.\nTape "plus" pour voir tout le reste.',
    plus: 'Tout ce que je comprends :\nbonjour, indice, secrets, contact, cv, stage, ls, date, meteo, blague, jeux, dash, idkfa, minecraft, konami, dessin, niveau, arcade, saison, sudo, iddqd, 42, cafe, ping, creeper, gg, merci, succes, reset, clear, exit.\nEt peut-être deux-trois trucs que je ne dis pas.',
    bonjour: ['Salut, moi c\'est Lee-Loup ! Bienvenue dans les coulisses du site. Fouille, teste des trucs, casse deux-trois blocs, c\'est fait pour.', 'Hey ! Content de te voir ici, peu de gens trouvent cette console. Tape "aide" pour la suite.', 'Yo ! Tu es dans les coulisses. Fais comme chez toi, mais essuie tes pieds.'],
    sudo: ['Bien essayé. Ici, l\'admin c\'est moi.', 'Permission refusée. Même avec sudo.', 'Ce n\'est pas parce que tu demandes poliment que je dis oui.'],
    ls: 'projets/  savoir-faire/  a-propos/  parcours/  secrets.txt  jeux/',
    'cat secrets.txt': 'Permission refusée. Tape "indice", c\'est plus simple.',
    'ls jeux': 'konami.exe  dash.exe  idkfa.exe',
    'cd jeux': 'Tape "jeux".',
    jeux: 'Des jeux sont cachés ici : un avec le code Konami, un qui saute ("dash"), un qui tire ("idkfa"), un puzzle ("niveau"), et une cassette d’arcade traîne quelque part en bas de la page ("arcade").',
    'rm -rf /': 'Non.',
    iddqd: ['Toujours pas de mode dieu. Je ne vais pas changer d\'avis.', 'Encore ? La réponse est toujours non.'],
    doom: 'Rip and tear. Tape "idkfa" si tu veux vraiment jouer.',
    minecraft: 'Pioche en main. Ferme la console et va casser des trucs.',
    konami: '↑ ↑ ↓ ↓ ← → ← → B A. Ou clique sur les flèches tout en bas.',
    merci: ['De rien.', 'Avec plaisir !', 'C\'est moi qui te remercie d\'être allé jusqu\'ici.'],
    42: 'Bonne réponse. Mais c\'était quoi la question ?',
    cafe: 'Erreur 418 : je suis une théière.',
    ping: 'pong',
    pong: 'ping',
    stage: 'Je cherche un stage, oui. Écris-moi, le mail est tout en bas (ou tape "contact").',
    meteo: ['Il pleut sûrement, on est en Bretagne.', 'Grand soleil sur Lannion. Profites-en, ça ne va pas durer.', 'Crachin breton, 12 degrés. Le temps idéal pour rester coder.'],
    blague: ['Pourquoi les développeurs confondent Halloween et Noël ? Parce que Oct 31 = Dec 25.', 'Il y a 10 sortes de gens : ceux qui comprennent le binaire et les autres.', 'Un creeper entre dans un bar. Plus de bar.', 'Mon code marche et je ne sais pas pourquoi. Je n\'y touche plus.', 'Un pixel rencontre un autre pixel : "On se voit plus tard ?" "Non, on est déjà côte à côte."', 'J\'ai demandé un logo simple. Le client voulait plus de jaune. Et plus grand. Et plus simple.', 'Combien de designers faut-il pour changer une ampoule ? Une seule, mais tu es sûr que tu la veux en ampoule ?', 'Un monteur ne meurt jamais. Il fait juste un fondu au noir.', 'Le Comic Sans entre dans un bar. Le barman : "On ne sert pas ton genre ici."', 'Mon disque dur est plein de rushes. Mes rushes sont pleins de "on la refait".', 'Steve casse un arbre à mains nues. Personne ne pose de questions.', 'Il y a deux sortes de projets : ceux qui sont en retard et ceux qui n\'ont pas encore commencé.', 'CSS, c\'est facile. Il suffit de centrer une div. ... Il suffit.'],
    creeper: 'Aw man.',
    gg: 'gg wp',
    lol: 'Content de te faire rire.',
    lannion: 'La meilleure ville des Côtes-d\'Armor. Je ne suis pas du tout objectif.',
  } : {
    aide: 'The basics: hello, hint, secrets, contact, cv, clear, exit.\nType "more" to see everything else.',
    plus: 'Everything I understand:\nhello, hint, secrets, contact, cv, internship, ls, date, weather, joke, games, dash, idkfa, minecraft, konami, draw, level, arcade, season, sudo, iddqd, 42, coffee, ping, creeper, gg, thanks, achievements, reset, clear, exit.\nAnd maybe a few things I won\'t tell you.',
    bonjour: ['Hi, I\'m Lee-Loup! Welcome backstage. Dig around, try stuff, break a few blocks, that\'s what it\'s for.', 'Hey! Glad to see you here, not many people find this console. Type "help" for more.', 'Yo! You\'re backstage. Make yourself at home, but wipe your feet.'],
    sudo: ['Nice try. I\'m the admin here.', 'Permission denied. Even with sudo.', 'Asking politely doesn\'t mean I say yes.'],
    ls: 'projects/  skills/  about/  path/  secrets.txt  games/',
    'cat secrets.txt': 'Permission denied. Type "hint", it\'s easier.',
    'ls jeux': 'konami.exe  dash.exe  idkfa.exe',
    'cd jeux': 'Type "games".',
    jeux: 'Games are hidden here: one with the Konami code, one that jumps ("dash"), one that shoots ("idkfa"), a puzzle ("level"), and an arcade cassette lies somewhere at the bottom of the page ("arcade").',
    'rm -rf /': 'No.',
    iddqd: ['Still no god mode. I won\'t change my mind.', 'Again? The answer is still no.'],
    doom: 'Rip and tear. Type "idkfa" if you really want to play.',
    minecraft: 'Pickaxe in hand. Close the console and go break stuff.',
    konami: '↑ ↑ ↓ ↓ ← → ← → B A. Or click the arrows at the very bottom.',
    merci: ['You\'re welcome.', 'My pleasure!', 'Thank you for making it this far.'],
    42: 'Right answer. But what was the question?',
    cafe: 'Error 418: I\'m a teapot.',
    ping: 'pong',
    pong: 'ping',
    stage: 'Yes, I\'m looking for an internship. Write to me, the email is at the bottom (or type "contact").',
    meteo: ['Probably raining, it\'s Brittany.', 'Sunny in Lannion. Enjoy it, it won\'t last.', 'Breton drizzle, 12 degrees. Perfect weather to stay in and code.'],
    blague: ['Why do developers mix up Halloween and Christmas? Because Oct 31 = Dec 25.', 'There are 10 kinds of people: those who understand binary and those who don\'t.', 'A creeper walks into a bar. No more bar.', 'My code works and I don\'t know why. I\'m not touching it again.', 'I asked for a simple logo brief. The client wanted it bigger. And more yellow. And simpler.', 'How many designers does it take to change a light bulb? Just one, but are you sure it should be a bulb?', 'Video editors never die. They just fade to black.', 'Comic Sans walks into a bar. The bartender says: "We don\'t serve your type here."', 'My hard drive is full of footage. My footage is full of "let\'s do it again".', 'Steve punches a tree with his bare hands. Nobody asks questions.', 'There are two kinds of projects: the late ones and the ones that haven\'t started yet.', 'CSS is easy. You just center a div. ... You just.'],
    creeper: 'Aw man.',
    gg: 'gg wp',
    lol: 'Glad I made you laugh.',
    lannion: 'Best town in the Côtes-d\'Armor. I\'m not biased at all.',
  };
  // plusieurs façons de dire la même chose
  const ALIAS = { help: 'aide', '?': 'aide', more: 'plus', 'aide plus': 'plus', salut: 'bonjour', hello: 'bonjour', hi: 'bonjour', hey: 'bonjour', coucou: 'bonjour', yo: 'bonjour', whoami: 'bonjour', 'qui es-tu': 'bonjour', 'qui es-tu ?': 'bonjour', thanks: 'merci', 'thank you': 'merci', coffee: 'cafe', internship: 'stage', alternance: 'stage', hint: 'indice', 'rm -rf': 'rm -rf /', quit: 'exit', quitter: 'exit', cls: 'clear', weather: 'meteo', joke: 'blague', games: 'jeux', 'ls games': 'ls jeux', 'cd games': 'cd jeux', geometry: 'dash', 'geometry dash': 'dash', mdr: 'lol', ptdr: 'lol', 'konami code': 'konami', draw: 'dessin', level: 'niveau', puzzle: 'niveau', 'level design': 'niveau', dessiner: 'dessin', paint: 'dessin', peindre: 'dessin' };
  const UNKNOWN = FR ? ['Commande inconnue. Tape "aide".', 'Je n\'ai pas compris. Essaie "aide".', 'Hmm, non. "aide", peut-être ?', 'Ça ne me dit rien. "plus" pour la liste complète.'] : ['Unknown command. Type "help".', 'I didn\'t get that. Try "help".', 'Hmm, no. Maybe "help"?', 'Doesn\'t ring a bell. "more" for the full list.'];
  const pick = v => Array.isArray(v) ? v[Math.random() * v.length | 0] : v;
  const gotSecrets = () => { try { return JSON.parse(localStorage.getItem('secrets')) || []; } catch { return []; } };

  /* ---------- Vitrine des succès : les secrets trouvés, les autres en silhouette, et le chrono ---------- */
  const ACH = FR ? {
    title: 'Succès', close: 'Fermer', hint: 'Indice', locked: '???', time: 'Tout trouvé en', since: 'Chrono lancé il y a', none: 'Aucun secret trouvé pour l’instant. Le chrono démarre au premier.',
    list: { console: ['Accès root', 'Tu as ouvert la console cachée.'], logo: ['Casse-logo', 'Tu as cassé mon logo en pixels.'], minecraft: ['Coup de pioche', 'Tu as pris la pioche pour casser le site.'], cube: ['Surchauffe', 'Tu as fait chauffer le cube.'], gears: ['Mécano', 'Tu as emballé les engrenages.'], konami: ['Old school', 'Tu as tapé le code Konami.'], dash: ['Saut de puce', 'Le point après mon nom était un jeu.'], doom: ['Rip and tear', 'Tu as lancé Doom avec idkfa.'], dessin: ['Coup de crayon', 'Tu as dessiné sur le site.'], niveau: ['Level designer', 'Tu as fini les 8 niveaux du puzzle.'] },
    consoleHint: ['Il existe une console cachée.', 'Doom avait un code pour le mode dieu.', 'Tape "iddqd" n’importe où sur la page'],
  } : {
    title: 'Achievements', close: 'Close', hint: 'Hint', locked: '???', time: 'All found in', since: 'Timer started', none: 'No secret found yet. The timer starts with the first one.',
    list: { console: ['Root access', 'You opened the hidden console.'], logo: ['Logo breaker', 'You broke my logo into pixels.'], minecraft: ['Strike the earth', 'You grabbed the pickaxe to break the site.'], cube: ['Overheat', 'You made the cube overheat.'], gears: ['Mechanic', 'You spun the gears up.'], konami: ['Old school', 'You entered the Konami code.'], dash: ['Leap of faith', 'The dot after my name was a game.'], doom: ['Rip and tear', 'You launched Doom with idkfa.'], dessin: ['Doodler', 'You drew on the site.'], niveau: ['Level designer', 'You beat all 8 puzzle levels.'] },
    consoleHint: ['There is a hidden console.', 'Doom had a code for god mode.', 'Type "iddqd" anywhere on the page'],
  };
  const dur = ms => { const s = Math.round(ms / 1000), h = s / 3600 | 0, m = s / 60 % 60 | 0; return h ? `${h} h ${m} min` : m ? `${m} min ${s % 60} s` : `${s} s`; };
  let achDlg;
  const openAchievements = () => {
    if (!achDlg) {
      achDlg = document.createElement('dialog'); achDlg.className = 'ach';
      achDlg.addEventListener('click', e => { if (e.target === achDlg) achDlg.close(); }); // clic sur le fond
      document.body.append(achDlg);
    }
    const got = gotSecrets(); let t = []; try { t = JSON.parse(localStorage.getItem('secretsT') || '[]'); } catch {}
    const clock = t[1] ? `${ACH.time} ${dur(t[1] - t[0])}` : t[0] && got.length ? `${ACH.since} ${dur(Date.now() - t[0])}` : ACH.none;
    achDlg.innerHTML = `<div class="ach-head"><h2>${ACH.title} <span class="mono">${got.length}/${SECRETS}</span></h2>
      <button class="icon-btn" type="button" aria-label="${ACH.close}"><span class="ms" aria-hidden="true">close</span></button></div>
      <p class="ach-clock mono">${clock}</p>
      <div class="ach-bar"><i style="width:${got.length / SECRETS * 100}%"></i></div>
      <ul class="ach-list">${Object.entries(ACH.list).map(([id, [name, desc]]) => got.includes(id)
        ? `<li class="is-got"><span class="ms" aria-hidden="true">check</span><div><b>${name}</b><p>${desc}</p></div></li>`
        : `<li><span class="ms" aria-hidden="true">lock</span><div><b>${ACH.locked}</b><p><button type="button" class="ach-hint mono" data-id="${id}">${ACH.hint}</button></p></div></li>`).join('')}</ul>`;
    achDlg.querySelector('.ach-head button').addEventListener('click', () => achDlg.close());
    // chaque clic sur "Indice" donne un indice plus précis
    achDlg.querySelectorAll('.ach-hint').forEach(b => { let n = 0; b.addEventListener('click', () => {
      const h = (HINTS[b.dataset.id] || ACH.consoleHint)[Math.min(2, n++)];
      let p = b.nextElementSibling; if (!p) { p = document.createElement('span'); p.className = 'ach-hint-text'; b.after(p); }
      p.textContent = h;
    }); });
    if (!achDlg.open) achDlg.showModal();
  };
  window.achievements = openAchievements;
  // trophée du pied de page : compteur, petit sursaut à chaque secret, doré à 100 %
  $('.cassette')?.addEventListener('click', () => playArcade('micro')); // la cassette du pied de page ouvre l'arcade
  const trophy = $('.trophy');
  const trophyUpdate = ping => {
    if (!trophy) return;
    const n = gotSecrets().length;
    trophy.querySelector('.trophy-n').textContent = `${n}/${SECRETS}`;
    trophy.classList.toggle('done', n >= SECRETS);
    if (ping) { trophy.classList.remove('ping'); void trophy.offsetWidth; trophy.classList.add('ping'); }
  };
  window.trophyUpdate = trophyUpdate;
  trophy?.addEventListener('click', openAchievements);
  trophyUpdate();

  // 100 % : bannière de félicitations et pluie de pixels
  // trois secrets lancent un mini-jeu : on attend qu'il soit fermé pour fêter ça
  window.celebrate = () => { const wait = () => (window.gaming || window.drawing || $('.egg')) ? setTimeout(wait, 800) : cheer(); setTimeout(wait, 700); };
  const cheer = () => {
    if ($('.cheer')) return;
    let t = []; try { t = JSON.parse(localStorage.getItem('secretsT') || '[]'); } catch {}
    const names = Object.values(ACH.list).map(([n]) => n);
    // petit synthé : bips du compteur et fanfare finale
    let ac;
    const beep = (f, d = .09, type = 'square', v = .045, when = 0) => { try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      const at = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + d);
      o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d);
    } catch {} };
    // bruitages Kenney des mini-jeux (CC0), le synthé reste en secours
    const sfx = (n, v = .5, rate = 1, alt) => { const a = new Audio('media/sons/' + n + '.ogg'); a.volume = v; a.preservesPitch = false; a.playbackRate = rate; a.play().catch(() => alt?.()); };
    const title = FR ? 'Chasseur de secrets' : 'Secret hunter';
    // deux banderoles en croix qui tombent puis défilent en sens inverse
    const band = (txt, cls) => `<div class="cheer-band ${cls}" aria-hidden="true"><p>${('<span>' + txt + '</span><b>★</b>').repeat(8)}</p></div>`;
    const el = document.createElement('div');
    el.className = 'cheer'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', FR ? 'Tous les secrets trouvés' : 'All secrets found');
    el.innerHTML = `<div class="cheer-rays" aria-hidden="true"></div><canvas class="cheer-fx" aria-hidden="true"></canvas><i class="cheer-wave" aria-hidden="true"></i>
      ${band(title, "b1")}${band(`100 %</span><b>★</b><span>${SECRETS}/${SECRETS} secrets</span><b>★</b><span>Respect`, 'b2')}
      <ul class="cheer-tags" aria-hidden="true">${names.map((n, i) => { const a = i / names.length * 6.283 + Math.random() * .5; return `<li style="--x:${(Math.cos(a) * 62) | 0}vw;--y:${(Math.sin(a) * 62) | 0}vh;--r:${(Math.random() * 80 - 40) | 0}deg;--d:${i * 190}ms">${n}</li>`; }).join('')}</ul>
      <div class="cheer-stage">
        <b class="cheer-n" aria-hidden="true"><span>0</span>%</b>
        <h2 class="sr-only">${title}</h2>
        <p class="cheer-sub">${FR ? 'Les ' + SECRETS + ' secrets' : 'All ' + SECRETS + ' secrets'}${t[1] ? (FR ? ' trouvés en ' : ' found in ') + dur(t[1] - t[0]) : ''}. Respect.</p>
        <div class="cheer-btns"><button class="btn full" type="button">${FR ? 'Voir mes succès' : 'See my achievements'}</button><button class="btn" type="button">${FR ? 'Fermer' : 'Close'}</button></div>
      </div>`;
    document.body.append(el); window.filaments?.(el, false, 1.6);
    let alive = true;
    const root = document.documentElement, ov = root.style.overflow; root.style.overflow = 'hidden'; // la page ne défile plus derrière
    const bye = () => { if (!alive) return; alive = false; root.style.overflow = ov; removeEventListener('keydown', esc); removeEventListener('resize', fit); el.classList.add('out'); setTimeout(() => el.remove(), 500); };
    const esc = e => { if (e.key === 'Escape') bye(); };
    addEventListener('keydown', esc);
    const [seeBtn, closeBtn] = el.querySelectorAll('.cheer-btns button');
    seeBtn.addEventListener('click', () => { bye(); openAchievements(); });
    closeBtn.addEventListener('click', bye);
    // un clic pendant l'intro la saute, un clic après l'explosion ferme
    el.addEventListener('click', e => { if (e.target.closest('button')) return; if (el.classList.contains('boom')) bye(); else skip(); });
    const num = el.querySelector('.cheer-n'), numT = num.querySelector('span'), tags = el.querySelectorAll('.cheer-tags li');
    // particules : petites gerbes à chaque succès absorbé, puis feux d'artifice
    const cv = el.querySelector('.cheer-fx'), cx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    let W, H; const fit = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }; fit(); addEventListener('resize', fit);
    const cols = ['#6d5bff', '#8b6cff', '#b06cff', '#5ee7ff', '#ff80d6', '#ffffff']; // couleurs du site (fond toujours sombre)
    const P = [], col = () => cols[Math.random() * cols.length | 0];
    let running = false, last = 0;
    const step = now => {
      if (!alive) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      cx.clearRect(0, 0, W, H);
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.life -= dt;
        if (p.rocket && p.vy > -60) { P.splice(i, 1); burst(p.x, p.y, 90, 140, 420, p.c); sfx('boom', .18, .8 + Math.random() * .5); vib(30); continue; }
        if (p.rocket && Math.random() < .8) P.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 40, vy: 30, s: 2.5, c: '#cfeeff', life: .4, g: 0, drag: 2 });
        if (p.life <= 0 || p.y > H + 40) { P.splice(i, 1); continue; }
        p.vx -= p.vx * p.drag * dt; p.vy += p.g * dt - p.vy * p.drag * dt * .5; p.x += p.vx * dt; p.y += p.vy * dt;
        cx.globalAlpha = Math.min(1, p.life * 1.5); cx.fillStyle = p.c;
        if (p.flat) { p.r += p.vr * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * (.4 + Math.abs(Math.sin(p.r * 2)))); cx.restore(); }
        else cx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
      cx.globalAlpha = 1;
      // après l'explosion, une petite pluie de confettis continue tant que l'écran est ouvert
      if (el.classList.contains('boom') && !reduced && Math.random() < dt * 14) P.push({ x: Math.random() * W, y: -12, vx: (Math.random() - .5) * 40, vy: 60 + Math.random() * 80, s: 5 + Math.random() * 5, c: col(), life: 9, g: 20, drag: .2, r: Math.random() * 6, vr: (Math.random() - .5) * 8, flat: 1 });
      if (P.length) requestAnimationFrame(step); else running = false;
    };
    const kick = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); } };
    const burst = (x, y, n = 70, v0 = 120, v1 = 380, c = col()) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = v0 + Math.random() * v1; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 3 + Math.random() * 3, c: Math.random() < .25 ? '#fff' : c, life: 1.2 + Math.random() * .6, g: 260, drag: 1.6 }); } kick(); };
    const vib = p => { try { navigator.vibrate?.(p); } catch {} };
    const rocket = (x, ty) => { P.push({ x, y: H + 10, vx: (Math.random() - .5) * 80, vy: -Math.sqrt(2 * 520 * (H - ty)), s: 4, c: col(), life: 4, g: 520, drag: 0, rocket: 1 }); beep(900, .35, 'triangle', .012); kick(); };
    const boom = () => {
      if (!alive || el.classList.contains('boom')) return;
      el.classList.remove('charge'); vib([60, 40, 120]);
      el.classList.add('boom'); seeBtn.focus({ preventScroll: true });
      sfx('win', .6, 1, () => { [523, 659, 784, 1047].forEach((f, i) => beep(f, .12, 'square', .05, i * .09)); [1047, 1319, 1568].forEach(f => beep(f, .9, 'triangle', .05, .38)); }); sfx('boom', .5, .7);
      if (reduced) return;
      beep(70, .5, 'sine', .25); // le coup sourd sous la fanfare
      burst(W / 2, H * .36, 160, 300, 700, '#5ee7ff');
      // deux canons latéraux, une pluie, puis des bouquets de feux d'artifice
      for (let i = 0; i < 120; i++) { const L = i % 2; P.push({ x: L ? -10 : W + 10, y: H * .85, vx: (L ? 1 : -1) * (250 + Math.random() * 650), vy: -(500 + Math.random() * 700), s: 5 + Math.random() * 6, c: col(), life: 3.5, g: 900, drag: .8, r: Math.random() * 6, vr: (Math.random() - .5) * 10, flat: 1 }); }
      for (let i = 0; i < 160; i++) P.push({ x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 60, vy: 80 + Math.random() * 160, s: 5 + Math.random() * 6, c: col(), life: 6, g: 40, drag: .2, r: Math.random() * 6, vr: (Math.random() - .5) * 8, flat: 1 });
      [[.2, .25], [.8, .22], [.5, .12], [.12, .4], [.88, .35], [.35, .2], [.65, .18], [.3, .3], [.7, .3]].forEach(([x, y], i) => setTimeout(() => alive && rocket(W * x, H * y), 300 + i * 420));
      kick();
    };
    if (reduced) { numT.textContent = 100; num.style.setProperty('--f', '100%'); return boom(); }
    // les succès arrivent des bords de l'écran, chacun absorbé fait grimper le compteur
    let got = 0;
    const charge = () => { if (!alive) return; el.classList.add('charge'); for (let i = 0; i < 6; i++) beep(300 + i * 120, .08, 'square', .03, i * .07); setTimeout(boom, 520); };
    const skip = () => { tags.forEach(t => t.style.display = 'none'); got = tags.length; numT.textContent = 100; num.style.setProperty('--f', '100%'); boom(); };
    tags.forEach(tag => tag.addEventListener('animationend', () => {
      if (!alive) return;
      got++; const n = Math.round(got / tags.length * 100);
      numT.textContent = n; num.style.setProperty('--f', n + '%');
      num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop');
      sfx('pickup', .35, 2 ** (got * 2 / 12), () => beep(440 * 2 ** (got * 2 / 12), .08, 'square', .04));
      burst(W / 2, H * .36, 24, 80, 220);
      if (got === tags.length) charge();
    }, { once: true }));
  };
  // mini-jeux de arcade.js, chargé seulement à la première partie
  const AV = ($('script[src*="site.js"]')?.src.split('?')[1]) || '';
  const playArcade = name => {
    if (document.querySelector('.egg')) return;
    document.querySelector('.term-x')?.click(); // la console passerait au-dessus du jeu
    if (name !== 'micro') window.secret(name, name === 'dash' ? (FR ? 'Le point savait sauter !' : 'The dot could jump!') : (FR ? 'Toutes les armes, toutes les clés. Rip and tear !' : 'All weapons, all keys. Rip and tear!'));
    const go = () => window.arcade(name, FR);
    if (window.arcade) return go();
    const s = document.createElement('script'); s.src = 'js/extras/arcade.js' + (AV ? '?' + AV : ''); s.onload = go; document.head.append(s);
  };
  // ambiances selon la date (saison.js, chargé seulement si besoin) : "saison" dans la console la force
  const SEASONS = ['noel', 'halloween', 'nuit'];
  const autoSeason = (d = new Date()) => { const m = d.getMonth(), j = d.getDate(), h = d.getHours(); return m === 11 ? 'noel' : (m === 9 && j >= 20) || (m === 10 && j <= 2) ? 'halloween' : h >= 22 || h < 6 ? 'nuit' : null; };
  const pickSeason = () => { let f = null; try { f = localStorage.getItem('saison'); } catch {} return f === 'off' ? null : SEASONS.includes(f) ? f : autoSeason(); };
  let syncSeason = () => {}, lastSeason = null;
  const runSeason = mode => {
    if (mode) lastSeason = mode;
    syncSeason(mode);
    if (window.season) return window.season(mode);
    if (!mode) return;
    const s = document.createElement('script'); s.src = 'js/extras/saison.js' + (AV ? '?' + AV : ''); s.onload = () => window.season(mode); document.head.append(s);
  };
  // bouton à côté du thème : coupe ou remet l'ambiance du moment (il n'apparaît que s'il y en a une)
  const SICON = { noel: 'ac_unit', halloween: 'skull', nuit: 'nightlight' };
  const sBtn = document.createElement('button');
  sBtn.type = 'button'; sBtn.className = 'theme-btn season-btn'; sBtn.innerHTML = '<span class="ms" aria-hidden="true"></span>';
  $('#themeBtn')?.before(sBtn);
  syncSeason = on => {
    const m = on || lastSeason || autoSeason();
    sBtn.hidden = !m; if (!m) return;
    sBtn.firstChild.textContent = SICON[m]; sBtn.classList.toggle('off', !on);
    const t = on ? (FR ? 'Couper l\'ambiance de saison' : 'Turn off the seasonal mood') : (FR ? 'Remettre l\'ambiance de saison' : 'Turn the seasonal mood back on');
    sBtn.setAttribute('aria-label', t); sBtn.title = t; sBtn.setAttribute('aria-pressed', !!on);
  };
  sBtn.addEventListener('click', () => {
    try { if (pickSeason()) localStorage.setItem('saison', 'off'); else if (!lastSeason || lastSeason === autoSeason()) localStorage.removeItem('saison'); else localStorage.setItem('saison', lastSeason); } catch {}
    runSeason(pickSeason());
  });
  runSeason(pickSeason());
  // mode dessin (dessin.js, chargé à la première ouverture) ; le secret tombe au premier vrai trait
  const playDraw = () => {
    document.querySelector('.term-x')?.click();
    const go = () => window.drawMode(FR, () => window.secret('dessin', FR ? 'Un artiste parmi nous !' : 'An artist among us!'));
    if (window.drawMode) return go();
    const s = document.createElement('script'); s.src = 'js/extras/dessin.js' + (AV ? '?' + AV : ''); s.onload = go; document.head.append(s);
  };
  $('.draw-pen:not(.lvl-pen)')?.addEventListener('click', playDraw);
  // puzzle de level design (niveau.js) : le secret tombe quand les 8 niveaux sont finis
  const playLevel = () => {
    document.querySelector('.term-x')?.click();
    const go = () => window.niveau(FR, () => window.secret('niveau', FR ? 'Huit niveaux, zéro bug. Engagé !' : 'Eight levels, zero bugs. Hired!'));
    if (window.niveau) return go();
    const s = document.createElement('script'); s.src = 'js/extras/niveau.js' + (AV ? '?' + AV : ''); s.onload = go; document.head.append(s);
  };
  $('.lvl-pen')?.addEventListener('click', playLevel);
  const dot = $('.hero h1 em');
  if (dot) {
    dot.classList.add('dash-dot'); dot.addEventListener('click', () => playArcade('dash'));
    // un saut par survol, joué jusqu'au bout (en CSS :hover, le cube sortait du curseur et l'animation repartait en boucle)
    dot.addEventListener('pointerenter', () => dot.classList.add('hop')); dot.addEventListener('animationend', () => dot.classList.remove('hop'));
  }
  let hintI = 0;
  const answer = raw => {
    let q = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    if (q.startsWith('sudo')) q = 'sudo';
    q = ALIAS[q] || q;
    if (q === 'indice') {
      const left = Object.keys(HINTS).filter(k => !gotSecrets().includes(k)), i = hintI++;
      // tout trouvé : on peut relire la solution de chaque secret
      if (!left.length) return Object.values(HINTS).map(h => '· ' + h[2]).join('\n') + (FR ? '\nTu as tout trouvé !' : '\nYou found everything!');
      const h = HINTS[left[i % left.length]][Math.min(2, Math.floor(i / left.length))];
      return `${h}\n(${FR ? 'encore' : 'still'} ${left.length} secret${left.length > 1 ? 's' : ''} ${FR ? 'à trouver' : 'to find'})`;
    }
    if (q === 'secrets') return (FR ? 'Trouvés : ' : 'Found: ') + gotSecrets().length + '/' + SECRETS;
    if (q === 'succes' || q === 'achievements' || q === 'trophees') { document.querySelector('.term-x')?.click(); openAchievements(); return ''; }
    if (q === 'reset') { try { localStorage.removeItem('secrets'); localStorage.removeItem('secretsT'); } catch {} hintI = 0; trophyUpdate(); return FR ? 'Secrets remis à zéro : 0/' + SECRETS + '. Bonne chasse !' : 'Secrets reset: 0/' + SECRETS + '. Happy hunting!'; }
    if (q === 'contact') return $('#mail')?.dataset.mail || '';
    if (q === 'cv') { const a = $('a[href*="CV_"]'); if (a) window.open(a.href, '_blank', 'noopener'); return FR ? 'Ouverture du CV…' : 'Opening the CV…'; }
    if (q === 'date') return new Date().toLocaleString(FR ? 'fr-FR' : 'en-GB', { dateStyle: 'full', timeStyle: 'short' });
    if (q === 'saison' || q.startsWith('saison ') || q === 'season' || q.startsWith('season ')) {
      const NAMES = { noel: 'noel', christmas: 'noel', xmas: 'noel', halloween: 'halloween', nuit: 'nuit', night: 'nuit', off: 'off', auto: 'auto' };
      const w = NAMES[q.split(' ')[1]];
      if (!w) return (FR ? 'Ambiance actuelle : ' : 'Current mood: ') + (pickSeason() || (FR ? 'aucune' : 'none')) + (FR ? '.\nsaison noel | halloween | nuit | off | auto' : '.\nseason christmas | halloween | night | off | auto');
      try { w === 'auto' ? localStorage.removeItem('saison') : localStorage.setItem('saison', w); } catch {}
      runSeason(pickSeason());
      return w === 'off' ? (FR ? 'Plus d\'ambiance.' : 'Mood off.') : w === 'auto' ? (FR ? 'Retour au calendrier.' : 'Back to the calendar.') : ({ noel: FR ? 'Il neige !' : 'Let it snow!', halloween: FR ? 'Bouh !' : 'Boo!', nuit: FR ? 'Les lucioles sortent.' : 'Fireflies are out.' })[w];
    }
    if (q === 'niveau') { setTimeout(playLevel, 400); return FR ? 'Chargement de l\'éditeur…' : 'Loading the editor…'; }
    if (q === 'dessin') { setTimeout(playDraw, 400); return FR ? 'Sors tes crayons.' : 'Grab your pencils.'; }
    if (q === 'arcade') { setTimeout(() => playArcade('micro'), 500); return FR ? 'Insertion de la cassette…' : 'Inserting the cassette…'; }
    if (q === 'dash') { setTimeout(() => playArcade('dash'), 700); return FR ? 'Chargement… Saute au bon moment.' : 'Loading… Jump at the right time.'; }
    if (q === 'idkfa') { setTimeout(() => playArcade('doom'), 700); return FR ? 'Toutes les armes, toutes les clés. Bonne chance.' : 'All weapons, all keys. Good luck.'; }
    return pick(R[q]) || pick(UNKNOWN);
  };
  let termEl = null;
  const openTerm = () => {
    if (termEl) return;
    window.secret('console', FR ? 'Tu as trouvé la console ! Bienvenue dans la Matrice.' : 'You found the console! Welcome to the Matrix.');
    const got = gotSecrets();
    termEl = document.createElement('div');
    termEl.className = 'term'; termEl.setAttribute('role', 'dialog'); termEl.setAttribute('aria-label', 'Console');
    termEl.innerHTML = `<div class="term-bar"><i></i><i></i><i></i><span class="mono">console</span><button type="button" class="term-x" aria-label="${FR ? 'Fermer' : 'Close'}"><span class="ms" aria-hidden="true">close</span></button></div><div class="term-body"><pre></pre><form class="term-in" hidden><span aria-hidden="true">&gt;</span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${FR ? 'Commande' : 'Command'}"></form></div>`;
    document.body.append(termEl);
    requestAnimationFrame(() => termEl.classList.add('on'));
    const pre = $('pre', termEl), form = $('form', termEl), input = $('input', termEl), body = $('.term-body', termEl);
    const text = ASCII + '\n' + TERM.map(l => l.replace('{n}', got.length)).join('\n');
    let i = ASCII.length; // le logo s'affiche d'un coup, le texte s'écrit
    const tick = () => {
      if (!termEl) return;
      pre.textContent = text.slice(0, i) + (i < text.length ? '█' : '');
      if (i++ < text.length) return setTimeout(tick, reduced ? 0 : text[i - 1] === '\n' ? 220 : 22);
      form.hidden = false; if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
    };
    tick();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = input.value.trim(); input.value = '';
      if (!v) return;
      const q = v.toLowerCase();
      if (q === 'clear' || q === 'cls') { pre.textContent = ''; return; }
      if (q === 'exit' || q === 'quit' || q === 'quitter') return close();
      pre.textContent += `\n> ${v}\n${answer(v)}`;
      body.scrollTop = body.scrollHeight;
    });
    const close = () => { if (!termEl) return; const el = termEl; termEl = null; el.classList.remove('on'); setTimeout(() => el.remove(), 400); removeEventListener('keydown', esc); removeEventListener('scroll', onScroll); };
    // se ferme quand on fait défiler la page, sauf pendant qu'on écrit (le clavier mobile fait défiler)
    const y0 = scrollY, onScroll = () => { if (document.activeElement !== input && Math.abs(scrollY - y0) > 60) close(); };
    const esc = e => { if (e.key === 'Escape') close(); };
    $('.term-x', termEl).addEventListener('click', close); addEventListener('keydown', esc); addEventListener('scroll', onScroll, { passive: true });
  };
  if (tEl) { tEl.classList.add('term-link'); tEl.title = LANG === 'fr' ? 'Ouvrir la console' : 'Open the console'; tEl.addEventListener('click', openTerm); }
  let godTyped = '';
  addEventListener('keydown', e => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.egg')) return; // pas pendant un mini-jeu
    godTyped = (godTyped + e.key.toLowerCase()).slice(-5);
    if (godTyped === 'iddqd') { godTyped = ''; openTerm(); }
    if (godTyped === 'idkfa' && document.activeElement?.tagName !== 'INPUT') { godTyped = ''; playArcade('doom'); }
  });

  /* ---------- Projets ---------- */
  const ORDER = [ // du plus parlant au moins parlant : les premiers sont visibles sans « En voir plus »
    'experience-freelance-prestation', 'gestion-devenement-en-ligne', 'pub-oxxo', 'montage-periado-off', 'tregorcine-stop-motion',
    'locfit-location-materiel', 'court-metrage-last-night', 'trema-identite-atelier',
    'post-production-montage-strategie-video', 'documentaire-pezh', 'creation-logos', 'simulation-dentreprise-serious-game',
    'doublage-amateur-interpretation-mixage', 'diaporama-araki', 'creation-daffiche-a-lwest-fest', 'infographie-biodiversite-de-la-roche-jagu',
    'podcast-radio-lia-face-a-lart', 'site-web-pokedex', 'audit-de-marque-diagnostic-digital', 'audit-festival-mmi',
    'strategie-marketing-promotion-dune-ville', 'engagement-associatif-maison-des-lyceens',
  ];
  const all = window.PROJECTS[LANG];
  const projects = ORDER.map(id => all.find(p => p.id === id)).filter(Boolean)
    .concat(all.filter(p => !ORDER.includes(p.id)));

  const rows = $('#rows');
  rows.innerHTML = projects.map((p, i) => `
    <li class="row" data-cat="${p.category}">
      <button type="button" data-i="${i}" aria-haspopup="dialog">
        <span class="mono num">${String(i + 1).padStart(2, '0')}</span>
        <h3>${p.title}</h3>
        <span class="sub">${p.subtitle}</span>
        <span class="mono cat"><span class="tag">${T.cats[p.category]}</span></span>
        <span class="arrow ms" aria-hidden="true">arrow_forward</span>
      </button>
    </li>`).join('');

  const statProjects = $('[data-count="projects"]');
  if (statProjects) statProjects.dataset.to = projects.length;

  const cats = ['all', ...new Set(projects.map(p => p.category))];
  const filters = $('#filters');
  filters.innerHTML = cats.map(c => `<button type="button" data-cat="${c}" aria-pressed="${c === 'all'}">${T.cats[c]}<sup>${c === 'all' ? projects.length : projects.filter(p => p.category === c).length}</sup></button>`).join('');
  filters.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', filters).forEach(x => x.setAttribute('aria-pressed', x === b));
    // les lignes qui sortent se replient, celles qui entrent se déplient l'une après l'autre
    let k = 0;
    $$('.row', rows).forEach(r => {
      const show = b.dataset.cat === 'all' || r.dataset.cat === b.dataset.cat, shown = !r.classList.contains('is-hidden');
      if (r._anim) { r._anim.cancel(); r._anim = null; }
      if (reduced) { r.classList.toggle('is-hidden', !show); return; }
      if (show && (!shown || r._leaving)) {
        r._leaving = false; r.classList.remove('is-hidden');
        const h = r.offsetHeight;
        r._anim = r.animate([{ height: '0px', opacity: 0, transform: 'translateY(16px)' }, { height: h + 'px', opacity: 1, transform: 'none' }],
          { duration: 480, delay: Math.min(k++, 10) * 45, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'backwards' });
        r._anim.onfinish = () => { r._anim = null; };
      } else if (!show && shown) {
        r._leaving = true;
        r._anim = r.animate([{ height: r.offsetHeight + 'px', opacity: 1, transform: 'none' }, { height: '0px', opacity: 0, transform: 'translateX(-24px)' }],
          { duration: 320, easing: 'cubic-bezier(.6,0,.4,1)' });
        r._anim.onfinish = () => { r.classList.add('is-hidden'); r._leaving = false; r._anim = null; };
      }
    });
    moreOpen = false; applyMore();
  });

  /* sur téléphone : quelques projets seulement, fondus vers le bas, puis "Voir plus" pour le reste */
  const MOBILE = matchMedia('(max-width: 700px)');
  const more = document.createElement('button');
  more.type = 'button'; more.className = 'btn more-btn'; rows.after(more);
  let moreOpen = false;
  function applyMore() {
    const cat = $('button[aria-pressed="true"]', filters).dataset.cat;
    const list = $$('.row', rows), vis = list.filter(r => cat === 'all' || r.dataset.cat === cat);
    const LIMIT = MOBILE.matches ? 6 : 8, clamp = !moreOpen && vis.length > LIMIT;
    list.forEach(r => r.classList.remove('is-more'));
    if (clamp) vis.slice(LIMIT).forEach(r => r.classList.add('is-more'));
    rows.classList.toggle('clamped', clamp);
    more.hidden = vis.length <= LIMIT;
    more.setAttribute('aria-expanded', moreOpen);
    more.innerHTML = moreOpen ? `${T.less} <span class="ms" aria-hidden="true">expand_less</span>`
      : `${T.more(vis.length - LIMIT)} <span class="ms" aria-hidden="true">expand_more</span>`;
  }
  more.addEventListener('click', () => {
    moreOpen = !moreOpen; applyMore();
    if (!moreOpen) $('#projets').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });
  MOBILE.addEventListener('change', applyMore);
  applyMore();

  /* diaporama : plusieurs images par projet (champ "images"), fondu enchaîné */
  const pics = p => p.images && p.images.length ? p.images : [p.image];
  const isVid = src => /\.(mp4|webm)$/.test(src);
  const PAUSE = document.documentElement.lang === 'fr' ? ['Mettre en pause', 'Lire'] : ['Pause', 'Play'];
  const slideshow = (box, list, alt, ms, dots) => {
    clearTimeout(box._t); box._list = list.join('|');
    if (box._media) box._media.forEach(m => { m.onended = null; });
    const film = dots && list.length === 1 && isVid(list[0]); // un vrai film (champ "video") : lecteur avec le son, pas une boucle
    box.innerHTML = list.map((src, k) => isVid(src)
      ? `<video src="${src}" muted playsinline${film ? ' controls' : ''} preload="${k ? 'metadata' : 'auto'}" class="${k ? '' : 'is-on'}"${alt && !k ? ` aria-label="${alt}"` : ''}></video>`
      : `<img src="${src}" alt="${k ? '' : alt}" class="${k ? '' : 'is-on'}"${k ? ' loading="lazy"' : ''}>`).join('')
      + (dots && list.length > 1 ? `<div class="dots">${list.map((_, k) => `<button type="button" class="${k ? '' : 'is-on'}" aria-label="${k + 1} / ${list.length}"></button>`).join('')}</div>` : '')
      + (dots && list.some(isVid) && !film && !reduced ? `<button type="button" class="icon-btn vid-toggle" aria-label="${PAUSE[0]}"><span class="ms" aria-hidden="true">pause</span></button>` : '');
    const media = box._media = [...box.querySelectorAll('img, video')];
    let n = 0, paused = false;
    // une vidéo repart du début quand elle s'affiche ; le diaporama attend qu'elle soit finie
    const play = () => media.forEach((m, j) => { if (m.tagName !== 'VIDEO') return; if (j === n && !reduced && !paused) { m.currentTime = 0; m.play().catch(() => {}); } else m.pause(); });
    const go = k => { n = (k + list.length) % list.length; media.forEach((m, j) => m.classList.toggle('is-on', j === n)); $$('.dots button', box).forEach((d, j) => d.classList.toggle('is-on', j === n)); play(); };
    const start = () => {
      clearTimeout(box._t); media.forEach(m => { m.onended = null; });
      if (reduced || paused || list.length < 2) return;
      const m = media[n];
      if (m.tagName === 'VIDEO') m.onended = () => { go(n + 1); start(); };
      else box._t = setTimeout(() => { go(n + 1); start(); }, ms);
    };
    $$('.dots button', box).forEach((d, j) => d.addEventListener('click', () => { go(j); start(); }));
    // bouton pause : arrête la vidéo et le défilement automatique (WCAG 2.2.2)
    const tg = box.querySelector('.vid-toggle');
    if (tg) tg.addEventListener('click', () => {
      paused = !paused;
      tg.setAttribute('aria-label', PAUSE[paused ? 1 : 0]);
      tg.firstElementChild.textContent = paused ? 'play_arrow' : 'pause';
      const m = media[n];
      if (paused) { clearTimeout(box._t); media.forEach(v => { v.onended = null; }); if (m.tagName === 'VIDEO') m.pause(); }
      else { if (m.tagName === 'VIDEO') m.play().catch(() => {}); start(); }
    });
    play(); start();
  };

  /* aperçu qui suit le curseur */
  const pv = $('#preview');
  let px = 0, py = 0, tx = 0, ty = 0, raf = 0;
  const follow = () => { px += (tx - px) * .15; py += (ty - py) * .15; pv.style.left = px + 'px'; pv.style.top = py + 'px'; raf = pv.classList.contains('on') ? requestAnimationFrame(follow) : 0; };
  rows.addEventListener('mouseover', e => {
    const b = e.target.closest('button'); if (!b) return;
    const p = projects[b.dataset.i];
    if (pv._list !== pics(p).join('|')) slideshow(pv, pics(p), '', 1100);
    if (!pv.classList.contains('on')) { px = tx; py = ty; pv.classList.add('on'); if (!raf) raf = requestAnimationFrame(follow); }
  });
  rows.addEventListener('mouseleave', () => { pv.classList.remove('on'); clearTimeout(pv._t); pv._list = ''; $$('video', pv).forEach(v => { v.onended = null; v.pause(); }); });
  addEventListener('mousemove', e => { tx = e.clientX + 190; ty = e.clientY; }, { passive: true });
  addEventListener('scroll', () => pv.classList.remove('on'), { passive: true });
  // précharge les images au survol de la liste
  rows.addEventListener('mouseenter', () => projects.forEach(p => pics(p).forEach(src => { new Image().src = src; })), { once: true });

  /* fenêtre de détail */
  const dlg = $('#dialog'), bg = $('#dialogBg');
  let current = -1, lastFocus = null;
  const visibleIdx = () => $$('.row:not(.is-hidden) button', rows).map(b => +b.dataset.i);
  function openProject(i) {
    const p = projects[i]; current = i;
    slideshow($('#dImg'), p.video ? [p.video] : pics(p), p.title, 2600, true);
    $('#dCat').textContent = T.cats[p.category];
    $('#dTitle').textContent = p.title;
    $('#dSub').textContent = p.subtitle;
    $('#dDesc').textContent = p.description;
    $('#dResult').textContent = p.bilan;
    $('#dTools').innerHTML = p.tools.split(',').map(t => `<li>${t.trim()}</li>`).join('');
    const links = $('#dLinks');
    links.innerHTML = (p.links || []).map(l => `<a class="btn" href="${l.url}" target="_blank" rel="noopener">${l.label} <span class="ms" aria-hidden="true">north_east</span></a>`).join('');
    links.hidden = !(p.links && p.links.length);
    if (!dlg.classList.contains('open')) {
      lastFocus = document.activeElement;
      dlg.classList.add('open'); bg.classList.add('open'); document.body.classList.add('locked');
      dlg.removeAttribute('aria-hidden'); dlg.inert = false;
      setTimeout(() => $('#dClose').focus(), 50);
    }
    dlg.scrollTop = 0;
  }
  function closeProject() {
    if (!dlg.classList.contains('open')) return;
    clearTimeout($('#dImg')._t); $$('video', dlg).forEach(v => { v.onended = null; v.pause(); });
    dlg.classList.remove('open'); bg.classList.remove('open'); document.body.classList.remove('locked');
    dlg.setAttribute('aria-hidden', 'true'); dlg.inert = true;
    lastFocus && lastFocus.focus();
  }
  const step = d => { const v = visibleIdx(); const k = v.indexOf(current); openProject(v[(k + d + v.length) % v.length]); };
  rows.addEventListener('click', e => { const b = e.target.closest('button'); if (b) openProject(+b.dataset.i); });
  $('#dClose').addEventListener('click', closeProject);
  $('#dPrev').addEventListener('click', () => step(-1));
  $('#dNext').addEventListener('click', () => step(1));
  bg.addEventListener('click', closeProject);
  dlg.inert = true;

  /* ---------- Galerie ---------- */
  const tabs = $$('.tabs [role="tab"]');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  }));
  const lb = $('#lightbox');
  lb.inert = true;
  $$('.shot').forEach(s => s.addEventListener('click', () => {
    const img = $('img', s);
    $('#lbImg').src = img.src; $('#lbImg').alt = img.alt; $('#lbCap').textContent = $('span', s).textContent;
    lb.classList.add('open'); lb.removeAttribute('aria-hidden'); lb.inert = false; document.body.classList.add('locked'); lastFocus = s; $('#lbClose').focus();
  }));
  const closeLb = () => { if (!lb.classList.contains('open')) return; lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); lb.inert = true; document.body.classList.remove('locked'); lastFocus && lastFocus.focus(); };
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('#lbClose')) closeLb(); });

  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeProject(); closeLb(); setMenu(false); }
    if (dlg.classList.contains('open') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) step(e.key === 'ArrowRight' ? 1 : -1);
  });

  /* ---------- Copier l'adresse mail ---------- */
  const mail = $('#mail');
  // les deux libellés sont superposés dans la même case : la taille du bouton ne bouge pas
  const hint = $('.mono', mail);
  // une simple icône "copier", remplacée par une coche une fois l'adresse copiée
  hint.className = 'hint'; hint.setAttribute('aria-hidden', 'true');
  hint.innerHTML = `<span class="h-copy ms">${T.copy}</span><span class="h-done ms">${T.copied}</span>`;
  mail.title = T.copyLabel; mail.setAttribute('aria-label', `${mail.dataset.mail}, ${T.copyLabel.toLowerCase()}`);
  let copiedT = 0;
  mail.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail.dataset.mail); }
    catch { location.href = 'mailto:' + mail.dataset.mail; return; }
    mail.classList.add('is-copied');
    clearTimeout(copiedT); copiedT = setTimeout(() => mail.classList.remove('is-copied'), 1800);
  });

  /* ---------- Gros titre contact : vague de lettres à ressort ---------- */
  const big = $('#bigCta');
  big.innerHTML = big.innerHTML.split(/(<br>)/).map(s => s === '<br>' ? s : [...s].map(ch => `${ch === ' ' ? '<span class="sp">&nbsp;</span>' : '<span>' + ch + '</span>'}`).join('')).join('');
  const L = $$('span', big).map(el => ({ el, y: 0, v: 0, r: 0, vr: 0, x: 0, line: 0 }));
  // chaque lettre porte le dégradé, recalé sur sa position (offset* : insensible aux transformations en cours)
  const fitGrad = () => {
    // mesure sans les transformations en cours (lettres soulevées), puis on les remet
    const saved = L.map(l => l.el.style.transform); L.forEach(l => { l.el.style.transform = 'none'; });
    const B = big.getBoundingClientRect();
    L.forEach((l, k) => {
      const r = l.el.getBoundingClientRect();
      l.x = r.left - B.left + r.width / 2; l.line = r.top - B.top + r.height / 2; l.h = r.height;
      l.el.style.backgroundSize = `${B.width}px ${B.height}px`; l.el.style.backgroundPosition = `${B.left - r.left}px ${B.top - r.top}px`;
      l.el.style.transform = saved[k];
    });
  };
  fitGrad(); addEventListener('resize', fitGrad); if (document.fonts) document.fonts.ready.then(fitGrad);
  // entrée : les lettres montent l'une après l'autre ; ensuite le curseur soulève une vague qui le suit
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mx = null, my = 0, enterT = null, bigRaf = 0;
  L.forEach(l => { l.y = still ? 0 : 90; });
  const bigTick = t => {
    bigRaf = 0; let busy = false;
    L.forEach((l, k) => {
      let ty = 0, tr = 0;
      if (!still && (enterT === null || t - enterT < k * 24)) { ty = 90; if (enterT !== null) busy = true; } // lettre pas encore partie : la boucle doit continuer
      else if (mx !== null && !still) {
        const dx = mx - l.x, near = Math.abs(my - l.line) < l.h * .55, w = near ? Math.exp(-(dx * dx) / 9000) : 0;
        ty = -26 * w; tr = Math.max(-8, Math.min(8, -dx / 14)) * w;
      }
      l.v = (l.v + (ty - l.y) * .14) * .74; l.y += l.v;
      l.vr = (l.vr + (tr - l.r) * .14) * .74; l.r += l.vr;
      l.el.style.transform = `translateY(${l.y.toFixed(2)}px) rotate(${l.r.toFixed(2)}deg) scale(${(1 + Math.max(0, -l.y) / 260).toFixed(3)})`;
      l.el.style.opacity = Math.max(0, Math.min(1, 1 - l.y / 90)).toFixed(3);
      if (Math.abs(ty - l.y) > .05 || Math.abs(l.v) > .05 || Math.abs(tr - l.r) > .05) busy = true;
    });
    if (busy) bigRaf = requestAnimationFrame(bigTick);
  };
  const bigWake = () => { if (!bigRaf) bigRaf = requestAnimationFrame(bigTick); };
  new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { enterT = performance.now(); bigWake(); ob.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' }).observe(big);
  bigWake();
  big.addEventListener('pointermove', e => { const r = big.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; bigWake(); });
  big.addEventListener('pointerleave', () => { mx = null; bigWake(); });

  /* ---------- Métiers créatifs : un mot qui défile ---------- */
  $$('.cycle').forEach(c => {
    const words = c.dataset.words.split(' · '), w = c.firstElementChild; let n = 0;
    c.setAttribute('aria-hidden', 'true');
    if (still) return;
    setInterval(() => {
      w.classList.add('out');
      setTimeout(() => { n = (n + 1) % words.length; w.textContent = words[n]; w.classList.remove('out'); w.classList.add('in'); void w.offsetWidth; w.classList.remove('in'); }, 280);
    }, 1900);
  });

  /* ---------- Portrait : anneaux à attraper, comme des engrenages ----------
     Les deux anneaux tournent à la même vitesse, en sens opposés. On peut en saisir un pour le retenir
     ou le lancer ; la photo, entraînée comme un pignon, prend de l'élan et ralentit une fois lâchée. */
  (() => {
    const fig = $('.portrait');
    if (!fig) return;
    const img = $('img', fig), rings = $$('.ring', fig);
    const BASE = reduced ? 0 : 360 / 50, MAX = 1800;
    let a = 0, w = BASE, pa = 0, pw = 0, drag = null, last = 0, run = false, heat = 0, hotUntil = 0;
    const meter = document.createElement('span');
    meter.className = 'gear-meter mono'; meter.setAttribute('aria-hidden', 'true'); fig.append(meter);
    // surchauffe : un anneau de feu autour de la photo, et des étincelles qui partent du bord
    const flame = document.createElement('i');
    flame.className = 'photo-heat'; flame.setAttribute('aria-hidden', 'true'); fig.append(flame);
    const sparks = () => {
      if (reduced) return;
      const R = img.offsetWidth / 2;
      for (let n = 0; n < 36; n++) {
        const sp = document.createElement('i'), ang = Math.random() * Math.PI * 2, d = 40 + Math.random() * 90;
        sp.className = 'photo-spark'; fig.append(sp);
        const x0 = Math.cos(ang) * R, y0 = Math.sin(ang) * R;
        sp.animate([
          { transform: `translate(${x0}px, ${y0}px) scale(1)`, opacity: 1 },
          { transform: `translate(${x0 + Math.cos(ang) * d}px, ${y0 + Math.sin(ang) * d + 30}px) scale(.2)`, opacity: 0 },
        ], { duration: 600 + Math.random() * 900, delay: Math.random() * 2400, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }).onfinish = () => sp.remove();
      }
    };
    const geo = e => {
      const r = fig.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      return { ang: Math.atan2(y, x) * 180 / Math.PI, d: Math.hypot(x, y) };
    };
    // quel anneau est sous le doigt ? (0 = aucun)
    const near = g => { const k = rings.findIndex(r => Math.abs(g.d - r.offsetWidth / 2) < 22); return k + 1; };
    const hot = k => rings.forEach((r, i) => r.classList.toggle('hot', i + 1 === k));
    const paint = () => {
      rings[0].style.transform = `rotate(${a}deg)`;
      rings[1].style.transform = `rotate(${-a}deg)`;
      img.style.rotate = `${pa}deg`;
    };
    const tick = now => {
      if (window.gaming) { last = now; requestAnimationFrame(tick); return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (drag) {
        if (now - drag.t > 60) w *= Math.exp(-dt * 12); // tenu sans bouger : il s'arrête
        pw += (w - pw) * (1 - Math.exp(-dt * .9)); // la photo prend peu à peu la vitesse des anneaux
      } else {
        a += w * dt;
        w += (BASE - w) * (1 - Math.exp(-dt * .7)); // les anneaux reviennent à leur vitesse normale
        // tant que les anneaux tournent plus vite que d'habitude, ils entraînent encore la photo ;
        // ensuite elle garde son élan puis ralentit
        const push = w - BASE;
        if (Math.abs(push) > Math.abs(pw)) pw += (push - pw) * (1 - Math.exp(-dt * .9));
        else pw *= Math.exp(-dt * .45);
        if (Math.abs(pw) < .5) pw = 0;
      }
      pa = (pa + pw * dt) % 360; a %= 360;
      // compteur de vitesse : il apparaît quand on lance les anneaux, et la surchauffe arrive au maximum
      const rpm = Math.abs(w) / 6;
      meter.classList.toggle('on', rpm > 20);
      if (rpm > 20) meter.textContent = rpm > 150 ? `MAX · ${Math.round(rpm)} ${SEC.rpm}` : `${Math.round(rpm)} ${SEC.rpm}`;
      heat = rpm > 150 ? heat + dt : Math.max(0, heat - dt * .8);
      if (heat > 1 && now > hotUntil) {
        heat = 0; hotUntil = now + 12000;
        fig.classList.add('overdrive'); setTimeout(() => fig.classList.remove('overdrive'), 3200);
        sparks();
        window.secret('gears', SEC.hot);
      }
      paint();
      if (run || drag || pw) requestAnimationFrame(tick); else last = 0;
    };
    const start = () => { if (!last) { last = performance.now(); requestAnimationFrame(tick); } };
    new IntersectionObserver(([e]) => { run = e.isIntersecting && BASE > 0; if (e.isIntersecting) start(); }).observe(fig);

    fig.addEventListener('pointermove', e => {
      const g = geo(e);
      if (!drag) { const k = near(g); hot(k); fig.style.cursor = k ? 'grab' : ''; return; }
      let d = g.ang - drag.ang; d -= Math.round(d / 360) * 360; // plus court chemin (passage de -180 à 180)
      if (drag.k === 2) d = -d;
      const now = performance.now(), dt = Math.max(8, now - drag.t);
      a += d;
      w = Math.max(-MAX, Math.min(MAX, w * .55 + d / dt * 1000 * .45));
      drag.ang = g.ang; drag.t = now;
    });
    fig.addEventListener('pointerdown', e => {
      const g = geo(e), k = near(g);
      if (!k) return;
      e.preventDefault();
      fig.setPointerCapture(e.pointerId);
      drag = { k, ang: g.ang, t: performance.now() };
      hot(k); fig.style.cursor = 'grabbing'; fig.classList.add('grabbing'); start();
    });
    const release = () => { if (!drag) return; drag = null; fig.style.cursor = ''; fig.classList.remove('grabbing'); hot(0); start(); };
    fig.addEventListener('pointerup', release);
    fig.addEventListener('pointercancel', release);
    fig.addEventListener('pointerleave', () => { if (!drag) hot(0); });
    // au doigt : empêcher le défilement de la page seulement quand on attrape un anneau
    fig.addEventListener('touchstart', e => { const t = e.touches[0]; if (near(geo(t))) e.preventDefault(); }, { passive: false });
    paint();
  })();

  /* ---------- Apparitions + compteurs ---------- */
  const countUp = el => {
    const to = +el.dataset.to, suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = to + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const tick = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suffix; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-to]', e.target).forEach(countUp);
  }), { threshold: .15 });
  $$('.rv, .split').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

  /* ---------- Bloc 3D en fil de fer (canvas 2D, sans librairie) ---------- */
  const cv = $('#cube');
  if (!cv) return;
  const cx = cv.getContext('2d'), label = $('#faceLabel');
  const targets = ['#projets', '#savoir-faire', '#outils', '#apropos', '#parcours', '#contact'];
  const FACES = [[0, 0, 1], [1, 0, 0], [0, -1, 0], [-1, 0, 0], [0, 0, -1], [0, 1, 0]]
    .map((n, i) => {
      const img = new Image(); img.decoding = 'async'; img.src = `media/site/cube/face${i}.webp?v=2`; // ?v= à monter quand une face change
      return { n, img, label: T.faces[i] + ' <span class="ms" aria-hidden="true">arrow_forward</span>', target: targets[i] };
    });
  const N = 3, S = 160;
  // Orientation : matrice 3x3 tournée dans l'espace écran (trackball), le cube suit toujours le doigt
  const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [[1, 0, 0], [0, c, s], [0, -s, c]]; };
  const moreEl = document.createElement('span');
  moreEl.className = 'cube-more mono'; moreEl.setAttribute('aria-hidden', 'true'); moreEl.textContent = SEC.more;
  cv.parentElement.append(moreEl);
  let dizzy = 0, dizzyUntil = 0, dizzyCool = 0; // tournis : se remplit quand on fait tourner le bloc très vite
  let M = mul(Rx(.5), Ry(.7)), vx = 0, vy = .004, drag = null, hover = -1, W = 0, H = 0, visible = true, mouse = [-1, -1], moved = 0, lastT = 0;
  const spin = (ax, ay) => { M = mul(mul(Rx(ax), Ry(ay)), M); };
  const ortho = () => { // évite la dérive numérique
    const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
    const r0 = n(M[0]), d = r0[0] * M[1][0] + r0[1] * M[1][1] + r0[2] * M[1][2];
    const r1 = n(M[1].map((x, k) => x - d * r0[k]));
    M = [r0, r1, [r0[1] * r1[2] - r0[2] * r1[1], r0[2] * r1[0] - r0[0] * r1[2], r0[0] * r1[1] - r0[1] * r1[0]]];
  };
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const resize = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  resize(); addEventListener('resize', resize);
  const rot = p => M.map(r => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]);
  const proj = ([x, y, z]) => { const k = W * .25, f = 6 / (6 - z); return [W / 2 + x * k * f, H / 2 + y * k * f]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // chaque face : axes "droite" et "bas" vus de l'extérieur, pour que les images soient à l'endroit
  const grids = FACES.map(({ n }) => {
    const down = n[1] ? [0, 0, -n[1]] : [0, 1, 0], right = cross(down, n), quads = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([di, dj]) => {
        const s = (i + di) / N * 2 - 1, t = (j + dj) / N * 2 - 1;
        return n.map((v, k) => v + right[k] * s + down[k] * t);
      });
      quads.push({ q, i, j });
    }
    return quads;
  });
  const inside = (pt, poly) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) r = !r; } return r; };
  const path = pts => { cx.beginPath(); pts.forEach(([x, y], k) => k ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.closePath(); };
  function tile(img, pts, i, j) { // image plaquée sur la case (transformation affine, la perspective est faible)
    const [p0, p1, p2] = pts;
    cx.save(); path(pts); cx.clip();
    cx.setTransform(dpr * (p1[0] - p0[0]) / S, dpr * (p1[1] - p0[1]) / S, dpr * (p2[0] - p1[0]) / S, dpr * (p2[1] - p1[1]) / S, dpr * p0[0], dpr * p0[1]);
    cx.drawImage(img, i * S, j * S, S, S, 0, 0, S, S);
    cx.restore();
  }
  const rev = FACES.map(() => Array(N * N).fill(0));
  let rank = Array(N * N).fill(0), hoverT = 0;
  // clic sur une face : le bloc tourne pour la montrer de face, à l'endroit, puis un bouton mène à la section
  let focus = -1, focusT = 0, goal = null, lastTile = [1, 1];
  const goalOf = i => { const n = FACES[i].n, down = n[1] ? [0, 0, -n[1]] : [0, 1, 0]; return [cross(down, n), down, n]; };
  const setFocus = (i, tile) => {
    if (i === focus) return;
    focus = i; goal = i < 0 ? null : goalOf(i); vx = vy = 0;
    if (i >= 0) {
      focusT = performance.now();
      const o = [...Array(N * N).keys()].map(k => ({ k, d: Math.hypot((k / N | 0) - tile[0], k % N - tile[1]) + Math.random() * .5 })).sort((a, b) => a.d - b.d);
      o.forEach((e, r) => { rank[e.k] = r; });
      label.innerHTML = FACES[i].label; label.classList.add('go'); label.tabIndex = 0; label.removeAttribute('aria-hidden'); label.style.opacity = 1;
    } else { label.classList.remove('go'); label.tabIndex = -1; label.setAttribute('aria-hidden', 'true'); label.style.opacity = hover < 0 ? 0 : 1; }
  };

  const lift = FACES.map(() => 0); // relief de chaque face, animé (plus de saut net)
  const IDLE = .004;
  let prevDraw = 0;
  // couleurs du bloc selon le thème (sombre néon, ou clair sakura)
  const CUBE = {
    dark: { face: '#0e0c29', on: '94,231,255', front: 'rgba(185,168,255,.9)', back: 'rgba(139,108,255,.25)', glow: '#8b6cff', dot: 'rgba(94,231,255,.8)' },
    light: { face: '#f8eff0', on: '236,128,168', front: 'rgba(226,140,172,.95)', back: 'rgba(232,170,192,.45)', glow: 'rgba(240,150,185,.5)', dot: 'rgba(236,128,168,.9)' },
  };
  let C = CUBE.dark;
  // surchauffe : quand on le fait tourner trop vite, le bloc chauffe et ses 8 sommets laissent des traînées de lueur
  const CORNERS = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z])));
  const trails = CORNERS.map(() => []);
  let embers = [];
  const HOT = { dark: ['200,120,255', '215,250,255'], light: ['240,120,165', '255,228,238'] }; // plasma violet et blanc bleuté, ou rose et blanc
  // en deux temps : les traînées avant les faces (le bloc cache celles qui passent derrière),
  // puis le halo et les têtes lumineuses des sommets visibles par-dessus
  function heatFx(heat, light, front) {
    const [warm, white] = HOT[light ? 'light' : 'dark'];
    if (!front) {
      CORNERS.forEach((c, k) => { const tr = trails[k]; tr.push(proj(rot(c))); if (tr.length > 16) tr.shift(); });
      if (heat < .03) { trails.forEach(tr => { if (tr.length > 1) tr.shift(); }); return; }
      cx.save(); cx.lineCap = 'round'; cx.shadowColor = `rgb(${warm})`; cx.shadowBlur = 14 * heat;
      for (const tr of trails) for (let i = 1; i < tr.length; i++) {
        const a = i / tr.length;
        cx.strokeStyle = `rgba(${a > .8 ? white : warm},${a * heat})`; cx.lineWidth = 1 + a * 4 * heat;
        cx.beginPath(); cx.moveTo(...tr[i - 1]); cx.lineTo(...tr[i]); cx.stroke();
      }
      cx.restore();
      return;
    }
    if (heat < .03) { embers = []; return; }
    const g = cx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .42);
    g.addColorStop(0, `rgba(${warm},${.5 * heat})`); g.addColorStop(1, `rgba(${warm},0)`);
    cx.save(); cx.globalCompositeOperation = 'destination-over'; cx.fillStyle = g; cx.fillRect(0, 0, W, H); cx.restore();
    // un sommet se voit si au moins une des trois faces qui le touchent regarde la caméra
    const seen = c => [[c[0], 0, 0], [0, c[1], 0], [0, 0, c[2]]].some(n => rot(n)[2] > 1 / 6);
    cx.save(); cx.shadowColor = `rgb(${warm})`; cx.shadowBlur = 14 * heat;
    // braises : plus il chauffe, plus il en sort
    embers.forEach(e => { e.t++; e.x += e.vx; e.y += e.vy; e.vy -= .04; cx.fillStyle = `rgba(${e.t < 8 ? white : warm},${heat * (1 - e.t / e.l)})`; cx.fillRect(e.x - 2, e.y - 2, 4, 4); });
    embers = embers.filter(e => e.t < e.l);
    trails.forEach((tr, k) => {
      if (!seen(CORNERS[k])) return;
      const [x, y] = tr[tr.length - 1];
      if (!reduced && Math.random() < heat * .8) embers.push({ x, y, vx: (Math.random() - .5) * 1.6, vy: -Math.random() * 1.5, t: 0, l: 30 + Math.random() * 30 });
      cx.fillStyle = `rgba(${white},${heat})`; cx.beginPath(); cx.arc(x, y, 2 + 2.5 * heat, 0, Math.PI * 2); cx.fill();
    });
    cx.restore();
  }
  function draw(t) {
    C = document.documentElement.dataset.theme === 'light' ? CUBE.light : CUBE.dark;
    if (!visible) return;
    const dt = Math.min(50, prevDraw ? t - prevDraw : 16); prevDraw = t;
    // inertie : l'élan du lâcher s'use doucement, puis le bloc retrouve sa rotation tranquille
    if (goal && !drag) { const a = reduced ? 1 : 1 - Math.pow(.88, dt / 16.7); M = M.map((r, i) => r.map((v, j) => v + (goal[i][j] - v) * a)); }
    else if (!drag && !reduced) { spin(vx, vy); dizzy += Math.abs(vx) + Math.abs(vy - IDLE); vx *= .975; vy = IDLE + (vy - IDLE) * .975; }
    dizzy *= .985;
    const nowT = performance.now();
    if (dizzy > 18 && nowT > dizzyCool) { dizzy = 0; dizzyUntil = nowT + 3500; dizzyCool = nowT + 12000; window.secret('cube', SEC.dizzy); if (!reduced) trails.forEach(tr => { const [x, y] = tr[tr.length - 1] || [W / 2, H / 2]; for (let n = 0; n < 9; n++) { const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 3.5; embers.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, t: 0, l: 40 + Math.random() * 40 }); } }); }
    if (nowT < dizzyUntil) { const k = (dizzyUntil - nowT) / 3500; spin(Math.sin(nowT / 170) * .06 * k, Math.cos(nowT / 230) * .07 * k); } // il titube, de moins en moins
    // chaleur : monte avec la vitesse, reste au maximum pendant la surchauffe puis retombe
    const heat = nowT < dizzyUntil ? Math.min(1, (dizzyUntil - nowT) / 1200) : Math.min(.85, Math.max(0, dizzy - 1.5) / 19);
    moreEl.classList.toggle('on', dizzy > 9 && nowT > dizzyCool); // indice : il faut aller encore plus vite
    ortho();
    const bump = Math.max(0, 1 - (nowT - (dizzyUntil - 3500)) / 500); // 0,5 s après la surchauffe : le bloc gonfle puis revient
    cx.canvas.style.translate = heat > .2 && !reduced ? `${Math.sin(nowT / (34 - 18 * heat)) * 4 * heat}px 0` : '';
    cx.canvas.style.scale = bump > 0 && !reduced ? String(1 + .14 * Math.sin(bump * Math.PI) ) : '';
    cx.clearRect(0, 0, W, H);
    cx.lineJoin = 'round'; cx.lineCap = 'round'; // pointes et coins des traits arrondis
    heatFx(heat, C === CUBE.light, false);
    const order = FACES.map((f, i) => ({ i, z: rot(f.n)[2] })).sort((a, b) => a.z - b.z);
    let h = -1, ht = null, keep = null;
    for (const { i, z } of order) {
      // face visible si elle regarde la caméra (placée à z = 6) : en perspective il faut z > 1/6, pas seulement z > 0,
      // sinon une face presque de profil passe pour visible et ses lignes transparaissent
      const front = z > 1 / 6, F = FACES[i], picked = front && i === focus, on = front && (i === hover || picked);
      lift[i] += ((on ? 1 : 0) - lift[i]) * .08;
      for (const { q, i: gi, j: gj } of grids[i]) {
        const push = lift[i] * (.04 + .03 * Math.sin(t / 220 + gi + gj));
        const pts = q.map(p => proj(rot(p.map((v, k) => v + F.n[k] * push))));
        // révélation case par case : une onde part de la case survolée
        const k = gi * N + gj;
        const want = on && t - (picked ? focusT : hoverT) > rank[k] * 85 ? 1 : 0; // une case après l'autre, en vague
        // progression à vitesse constante dans le temps (0,7 s à l'apparition, 0,45 s au retrait), puis adoucie
        const r = rev[i][k] = want ? Math.min(1, rev[i][k] + dt / 700) : Math.max(0, rev[i][k] - dt / 450);
        cx.shadowBlur = 0;
        if (front) {
          path(pts); cx.fillStyle = C.face; cx.fill();
          if (heat > .05) { cx.fillStyle = `rgba(${HOT[C === CUBE.light ? 'light' : 'dark'][0]},${.5 * heat})`; cx.fill(); }
          if (r > .01 && F.img.complete && F.img.naturalWidth) {
            const e = r * r * r * (r * (r * 6 - 15) + 10), c = pts.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]), sc = .88 + .12 * (1 - Math.pow(1 - r, 3)); // fondu très doux, zoom qui se pose
            cx.globalAlpha = e; tile(F.img, pts.map(p => [c[0] + (p[0] - c[0]) * sc, c[1] + (p[1] - c[1]) * sc]), gi, gj); cx.globalAlpha = 1;
          }
          path(pts);
        } else path(pts);
        cx.strokeStyle = heat > .05 && front ? `rgba(${HOT[C === CUBE.light ? 'light' : 'dark'][heat > .6 ? 1 : 0]},${.6 + .4 * heat})` : on ? `rgba(${C.on},${.5 + .5 * rev[i][k]})` : front ? C.front : C.back;
        cx.lineWidth = on ? 2.6 : front ? 2 : 1.6; cx.shadowColor = heat > .05 ? `rgb(${HOT[C === CUBE.light ? 'light' : 'dark'][0]})` : C.glow; cx.shadowBlur = front ? 8 + 30 * heat : 0;
        cx.setLineDash(front ? [] : [3, 4]); cx.stroke();
        // survol testé sur la forme au repos (sans relief) : la face qui bouge ne peut pas se retirer sous le curseur
        if (front && inside(mouse, q.map(p => proj(rot(p))))) { h = i; ht = [gi, gj]; if (i === hover) keep = ht; lastTile = ht; }
      }
      if (front && i !== hover) { // petits points néon aux sommets, comme avant
        cx.shadowBlur = 0; cx.fillStyle = C.dot;
        for (const { q } of grids[i]) for (const p of q) { const [x, y] = proj(rot(p)); cx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }
      }
    }
    cx.setLineDash([]); cx.shadowBlur = 0;
    heatFx(heat, C === CUBE.light, true);
    if (keep) h = hover; // sur une arête, on garde la face déjà survolée
    if (h !== hover) {
      if (h >= 0 && h !== focus) { // ordre d'apparition : de la case survolée vers les plus éloignées
        hoverT = t;
        const o = [...Array(N * N).keys()].map(k => ({ k, d: Math.hypot((k / N | 0) - ht[0], k % N - ht[1]) + Math.random() * .5 })).sort((a, b) => a.d - b.d);
        o.forEach((e, r) => { rank[e.k] = r; });
      }
      hover = h;
      if (focus < 0) { label.style.opacity = h < 0 ? 0 : 1; if (h >= 0) label.innerHTML = FACES[h].label; }
      cv.style.cursor = h >= 0 ? 'pointer' : 'grab';
    }
    requestAnimationFrame(draw);
  }
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) { prevDraw = 0; requestAnimationFrame(draw); } }).observe(cv);
  requestAnimationFrame(draw);
  const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let wx = 0, wy = 0; // vitesse du geste, en radians par image
  // au doigt, seul le bloc lui-même se fait tourner : à côté, on peut faire défiler la page
  const onCube = pt => FACES.some((F, i) => rot(F.n)[2] > 1 / 6 && grids[i].some(({ q }) => inside(pt, q.map(p => proj(rot(p))))));
  let touchIn = false;
  cv.addEventListener('touchstart', e => { const r = cv.getBoundingClientRect(), t = e.touches[0]; touchIn = onCube([t.clientX - r.left, t.clientY - r.top]); }, { passive: true });
  cv.addEventListener('touchmove', e => { if (touchIn) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !onCube(local(e))) return; drag = [e.clientX, e.clientY]; moved = 0; vx = vy = wx = wy = 0; lastT = performance.now(); mouse = local(e); });
  cv.addEventListener('pointermove', e => {
    mouse = local(e);
    if (!drag) return;
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 6 && !cv.hasPointerCapture(e.pointerId)) { cv.setPointerCapture(e.pointerId); if (focus >= 0) setFocus(-1); }
    const k = 2.4 / Math.max(W, 200); // une largeur de cube glissée ≈ un demi-tour
    spin(dy * k, dx * k); drag = [e.clientX, e.clientY];
    dizzy += Math.abs(dy * k) + Math.abs(dx * k);
    const now = performance.now(), f = 16.7 / Math.max(now - lastT, 8); lastT = now;
    wx = wx * .5 + dy * k * f * .5; wy = wy * .5 + dx * k * f * .5;
  });
  cv.addEventListener('pointerup', e => {
    drag = null;
    // lancé : le bloc garde l'élan du geste (plafonné) ; relâché à l'arrêt, il ne repart pas
    const c = v => Math.max(-.35, Math.min(.35, v));
    if (performance.now() - lastT > 90) { vx = 0; vy = 0; } else { vx = c(wx); vy = c(wy); }
    if (moved < 6) {
      mouse = local(e);
      // au toucher, il n'y a pas de survol : on calcule la face sous le doigt à l'image suivante,
      // puis le bloc se tourne vers elle (un clic dans le vide le libère)
      requestAnimationFrame(() => requestAnimationFrame(() => setFocus(hover, lastTile)));
    }
  });
  cv.addEventListener('pointerleave', () => { if (!drag) mouse = [-1, -1]; });
  label.addEventListener('click', () => { if (focus >= 0) $(FACES[focus].target).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); });
  cv.addEventListener('pointercancel', () => { drag = null; });
})();
