// --- LANGUE ---
const IS_EN = document.documentElement.lang.startsWith('en');

// --- NAVBAR BURGER (MOBILE MENU) ---
document.addEventListener('DOMContentLoaded', () => {
    const $navbarBurgers = Array.prototype.slice.call(document.querySelectorAll('.navbar-burger'), 0);
    
    if ($navbarBurgers.length > 0) {
        $navbarBurgers.forEach( el => {
            el.addEventListener('click', () => {
                const target = el.dataset.target;
                const $target = document.getElementById(target);
                el.classList.toggle('is-active');
                $target.classList.toggle('is-active');
                el.setAttribute('aria-expanded', $target.classList.contains('is-active'));
            });
        });
    }

    // --- FERMETURE AUTO DU MENU MOBILE AU CLIC ---
    const $navbarLinks = document.querySelectorAll('.navbar-item');
    $navbarLinks.forEach(link => {
        link.addEventListener('click', () => {
            const $activeBurgers = document.querySelectorAll('.navbar-burger.is-active');
            const $activeMenus = document.querySelectorAll('.navbar-menu.is-active');
            $activeBurgers.forEach(b => b.classList.remove('is-active'));
            $activeMenus.forEach(m => m.classList.remove('is-active'));
        });
    });

    // --- CHANGEMENT DE LANGUE : garde la section en cours ---
    document.querySelectorAll('.lang-switch').forEach(link => {
        link.addEventListener('click', () => {
            link.href = link.getAttribute('href').split('#')[0] + location.hash;
        });
    });

    // --- THEME TOGGLE (DARK/LIGHT MODE) ---
    const themeToggleBtn = document.getElementById('themeToggle');
    const htmlElement = document.documentElement;
    const themeIcon = themeToggleBtn ? themeToggleBtn.querySelector('i') : null;

    if (themeToggleBtn) {
        const savedTheme = localStorage.getItem('theme') || 'light';
        htmlElement.setAttribute('data-theme', savedTheme);
        if (themeIcon) themeIcon.className = savedTheme === 'dark' ? 'fas fa-sun fa-lg' : 'fas fa-moon fa-lg';

        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            if (themeIcon) themeIcon.className = newTheme === 'dark' ? 'fas fa-sun fa-lg' : 'fas fa-moon fa-lg';
        });
    }
});

const isMobile = window.matchMedia('(max-width: 768px)').matches;

// --- OUTILS DE PERFORMANCE ---
const createVisibilityObserver = (element, callback) => {
    const observer = new IntersectionObserver((entries) => {
        callback(entries[0].isIntersecting);
    }, { threshold: 0.1 });
    observer.observe(element);
};

const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
};

// --- ANIMATION ICONES (HERO ET FOOTER) ---
if (!isMobile) {
    // --- ANIMATION ICONES (HERO ET FOOTER) ---
    const floatingiconsConfig = [
        // HERO GAUCHE
        { src: "media/images/icons/brush-solid-full.svg", dataDist: "near", width: "53px", top: "-5%", left: "-80px", rotate: "-15deg", container: "hero" },
        { src: "media/images/icons/pen-solid-full.svg", dataDist: "far", width: "29px", top: "15%", left: "-200px", rotate: "-20deg", container: "hero" },
        { src: "media/images/icons/briefcase-solid-full.svg", dataDist: "mid", width: "43px", top: "35%", left: "-155px", rotate: "-8deg", container: "hero" },
        { src: "media/images/icons/draw-polygon-solid-full.svg", dataDist: "far", width: "31px", top: "55%", left: "-230px", rotate: "-22deg", container: "hero" },
        { src: "media/images/icons/cube-solid-full.svg", dataDist: "near", width: "45px", top: "70%", left: "-90px", rotate: "-5deg", container: "hero" },
        { src: "media/images/icons/house-solid-full.svg", dataDist: "mid", width: "33px", top: "95%", left: "-160px", rotate: "-18deg", container: "hero" },
        // HERO DROITE
        { src: "media/images/icons/code-solid-full.svg", dataDist: "mid", width: "41px", top: "0%", right: "-160px", rotate: "12deg", container: "hero" },
        { src: "media/images/icons/file-code-solid-full.svg", dataDist: "far", width: "29px", top: "20%", right: "-210px", rotate: "20deg", container: "hero" },
        { src: "media/images/icons/chart-simple-solid-full.svg", dataDist: "near", width: "49px", top: "38%", right: "-95px", rotate: "5deg", container: "hero" },
        { src: "media/images/icons/bell-solid-full.svg", dataDist: "far", width: "27px", top: "58%", right: "-200px", rotate: "22deg", container: "hero" },
        { src: "media/images/icons/chart-pie-solid-full.svg", dataDist: "mid", width: "39px", top: "75%", right: "-140px", rotate: "14deg", container: "hero" },
        { src: "media/images/icons/map-solid-full.svg", dataDist: "near", width: "42px", top: "85%", right: "-65px", rotate: "8deg", container: "hero" },
        // HERO HAUT
        { src: "media/images/icons/camera-solid-full.svg", dataDist: "far", width: "33px", top: "-70px", left: "-60px", rotate: "0deg", container: "hero" },
        { src: "media/images/icons/fire-solid-full.svg", dataDist: "near", width: "45px", top: "-35px", left: "18%", rotate: "0deg", container: "hero" },
        { src: "media/images/icons/dice-solid-full.svg", dataDist: "mid", width: "35px", top: "-65px", left: "35%", rotate: "0deg", container: "hero" },
        { src: "media/images/icons/dumbbell-solid-full.svg", dataDist: "far", width: "29px", top: "-55px", left: "52%", rotate: "0deg", container: "hero" },
        { src: "media/images/icons/arrow-pointer-solid-full.svg", dataDist: "near", width: "43px", top: "-30px", right: "20%", rotate: "0deg", container: "hero" },
        { src: "media/images/icons/hand-peace-solid-full.svg", dataDist: "mid", width: "37px", top: "-60px", right: "-50px", rotate: "0deg", container: "hero" },
        // FOOTER LEFT
        { src: "media/images/icons/code-solid-full.svg", dataDist: "far", width: "23px", top: "5%", left: "18%", rotate: "12deg", container: "footer-left" },
        { src: "media/images/icons/chart-simple-solid-full.svg", dataDist: "far", width: "19px", top: "10%", left: "10%", rotate: "20deg", container: "footer-left" },
        { src: "media/images/icons/chart-pie-solid-full.svg", dataDist: "mid", width: "30px", top: "16%", left: "48%", rotate: "15deg", container: "footer-left" },
        { src: "media/images/icons/camera-solid-full.svg", dataDist: "mid", width: "28px", top: "22%", left: "35%", rotate: "8deg", container: "footer-left" },
        { src: "media/images/icons/bell-solid-full.svg", dataDist: "far", width: "21px", top: "28%", left: "25%", rotate: "22deg", container: "footer-left" },
        { src: "media/images/icons/map-solid-full.svg", dataDist: "far", width: "19px", top: "33%", left: "15%", rotate: "10deg", container: "footer-left" },
        { src: "media/images/icons/file-code-solid-full.svg", dataDist: "mid", width: "34px", top: "38%", left: "65%", rotate: "18deg", container: "footer-left" },
        { src: "media/images/icons/draw-polygon-solid-full.svg", dataDist: "mid", width: "32px", top: "44%", left: "50%", rotate: "5deg", container: "footer-left" },
        { src: "media/images/icons/arrow-pointer-solid-full.svg", dataDist: "mid", width: "28px", top: "50%", left: "32%", rotate: "14deg", container: "footer-left" },
        { src: "media/images/icons/fire-solid-full.svg", dataDist: "far", width: "21px", top: "55%", left: "22%", rotate: "20deg", container: "footer-left" },
        { src: "media/images/icons/cube-solid-full.svg", dataDist: "near", width: "44px", top: "60%", left: "82%", rotate: "6deg", container: "footer-left" },
        { src: "media/images/icons/house-solid-full.svg", dataDist: "near", width: "40px", top: "66%", left: "62%", rotate: "12deg", container: "footer-left" },
        { src: "media/images/icons/dice-solid-full.svg", dataDist: "mid", width: "30px", top: "72%", left: "40%", rotate: "8deg", container: "footer-left" },
        { src: "media/images/icons/brush-solid-full.svg", dataDist: "near", width: "46px", top: "78%", left: "85%", rotate: "16deg", container: "footer-left" },
        { src: "media/images/icons/briefcase-solid-full.svg", dataDist: "mid", width: "34px", top: "84%", left: "55%", rotate: "4deg", container: "footer-left" },
        { src: "media/images/icons/dumbbell-solid-full.svg", dataDist: "mid", width: "36px", top: "90%", left: "70%", rotate: "10deg", container: "footer-left" },
        // FOOTER RIGHT
        { src: "media/images/icons/pen-solid-full.svg", dataDist: "far", width: "23px", top: "5%", left: "67%", rotate: "-12deg", container: "footer-right" },
        { src: "media/images/icons/arrow-pointer-solid-full.svg", dataDist: "far", width: "19px", top: "10%", left: "75%", rotate: "-20deg", container: "footer-right" },
        { src: "media/images/icons/brush-solid-full.svg", dataDist: "mid", width: "30px", top: "16%", left: "37%", rotate: "-15deg", container: "footer-right" },
        { src: "media/images/icons/fire-solid-full.svg", dataDist: "mid", width: "28px", top: "22%", left: "50%", rotate: "-8deg", container: "footer-right" },
        { src: "media/images/icons/dice-solid-full.svg", dataDist: "far", width: "21px", top: "28%", left: "60%", rotate: "-22deg", container: "footer-right" },
        { src: "media/images/icons/map-solid-full.svg", dataDist: "far", width: "19px", top: "33%", left: "70%", rotate: "-10deg", container: "footer-right" },
        { src: "media/images/icons/briefcase-solid-full.svg", dataDist: "mid", width: "34px", top: "38%", left: "20%", rotate: "-18deg", container: "footer-right" },
        { src: "media/images/icons/draw-polygon-solid-full.svg", dataDist: "mid", width: "32px", top: "44%", left: "35%", rotate: "-5deg", container: "footer-right" },
        { src: "media/images/icons/bell-solid-full.svg", dataDist: "mid", width: "28px", top: "50%", left: "48%", rotate: "-14deg", container: "footer-right" },
        { src: "media/images/icons/camera-solid-full.svg", dataDist: "far", width: "21px", top: "55%", left: "63%", rotate: "-20deg", container: "footer-right" },
        { src: "media/images/icons/house-solid-full.svg", dataDist: "near", width: "44px", top: "60%", left: "3%", rotate: "-6deg", container: "footer-right" },
        { src: "media/images/icons/cube-solid-full.svg", dataDist: "near", width: "40px", top: "66%", left: "23%", rotate: "-12deg", container: "footer-right" },
        { src: "media/images/icons/dumbbell-solid-full.svg", dataDist: "mid", width: "30px", top: "72%", left: "45%", rotate: "-8deg", container: "footer-right" },
        { src: "media/images/icons/hand-peace-solid-full.svg", dataDist: "near", width: "46px", top: "78%", left: "2%", rotate: "-16deg", container: "footer-right" },
        { src: "media/images/icons/file-code-solid-full.svg", dataDist: "mid", width: "34px", top: "84%", left: "30%", rotate: "-4deg", container: "footer-right" },
        { src: "media/images/icons/pen-solid-full.svg", dataDist: "mid", width: "36px", top: "90%", left: "15%", rotate: "-10deg", container: "footer-right" }
    ];

    let iconsVisible = false;
    const containerElements = {
        hero: document.getElementById('heroWrapper'),
        'footer-left': document.querySelectorAll('.contact-icon-col')[0],
        'footer-right': document.querySelectorAll('.contact-icon-col')[1]
    };

    const floatingicons = [];

    // Create icons
    floatingiconsConfig.forEach((config, i) => {
        const img = document.createElement('img');
        img.src = config.src;
        img.className = 'floating-icon';
        img.dataset.dist = config.dataDist;
        img.style.width = config.width;
        img.style.top = config.top;
        if (config.left) img.style.left = config.left;
        if (config.right) img.style.right = config.right;
        img.style.transform = `rotate(${config.rotate})`;
        img.alt = '';
        containerElements[config.container].appendChild(img);
        floatingicons.push({
            element: img,
            baseRot: parseFloat(config.rotate) || 0,
            duration: 5000 + (i * 337) % 1800,
            delay: (i * 413) % 2000,
            ampY: 7 + (i * 197) % 9,
            ampX: 2 + (i * 131) % 5,
            ampR: 1 + (i * 89) % 3,
            start: null
        });
    });

    // Visibility observers
    Object.values(containerElements).forEach(container => {
        createVisibilityObserver(container, (visible) => {
            if (visible) {
                iconsVisible = true;
                floatingicons.forEach(icon => {
                    if (container.contains(icon.element)) {
                        icon.element.style.willChange = 'transform';
                    }
                });
            } else {
                // Check if any container is visible
                const anyVisible = Object.values(containerElements).some(cont => cont.getBoundingClientRect().top < window.innerHeight && cont.getBoundingClientRect().bottom > 0);
                if (!anyVisible) {
                    iconsVisible = false;
                    floatingicons.forEach(icon => icon.element.style.willChange = 'auto');
                }
            }
        });
    });

    // Centralized animation loop
    function animateicons(ts) {
        if (iconsVisible) {
            floatingicons.forEach(icon => {
                if (!icon.start) icon.start = ts - icon.delay;
                const t = (ts - icon.start) / icon.duration;
                const y = Math.sin(t * Math.PI * 2) * icon.ampY;
                const x = Math.cos(t * Math.PI * 2) * icon.ampX;
                const r = icon.baseRot + Math.sin(t * Math.PI * 2 + 1) * icon.ampR;
                icon.element.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`;
            });
        }
        requestAnimationFrame(animateicons);
    }
    requestAnimationFrame(animateicons);
}

// --- PROJECTS CAROUSEL ---
if (!isMobile) {
    const carouselWrapper = document.getElementById('carouselWrapper');
    const track = document.getElementById('carouselTrack');
    const allCards = Array.from(track.querySelectorAll('.project-card'));
    const N = allCards.length;

    const CARD_WIDTH = 320;
    const CARD_GAP = 40;
    const CARD_HEIGHT = 400;
    const RY = 130;
    const RX = Math.max(620, (N * (CARD_WIDTH + CARD_GAP)) / (2 * Math.PI));

    const CAROUSEL_BASE_SPEED = 0.0008;
    const CAROUSEL_SLOW_SPEED = 0.0003;

    let carouselAngle = 0;
    let carouselSpeed = CAROUSEL_BASE_SPEED;
    let carouselTargetSpeed = CAROUSEL_BASE_SPEED;
    let hoveredCard = null;
    let isCarouselVisible = false;
    let rafId = null;

    let cx = carouselWrapper.offsetWidth / 2;
    const debouncedUpdateCx = debounce(() => {
        cx = carouselWrapper.offsetWidth / 2;
    }, 100);
    window.addEventListener('resize', debouncedUpdateCx);

    function animateCarousel() {
        if (!isCarouselVisible) {
            rafId = null;
            return;
        }

        carouselSpeed += (carouselTargetSpeed - carouselSpeed) * 0.04;
        carouselAngle -= carouselSpeed;

        const cy = CARD_HEIGHT * 0.25;

        allCards.forEach((card, i) => {
            const theta = carouselAngle + (i / N) * Math.PI * 2;
            const cosVal = Math.cos(theta);
            const x = cx + RX * Math.sin(theta) - CARD_WIDTH / 2;
            const y = cy + RY * (1 - cosVal);
            const fade = Math.max(0, Math.min(1, (cosVal + 0.1) / 0.8));

            const isHovered = card === hoveredCard;
            const scale = isHovered ? 1.07 : 1;

            card.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
            card.style.opacity = fade;
            card.style.zIndex = Math.round(cosVal * 10 + (isHovered ? 20 : 0));
            card.style.pointerEvents = fade < 0.1 ? 'none' : 'auto';
        });

        rafId = requestAnimationFrame(animateCarousel);
    }

    createVisibilityObserver(carouselWrapper, (visible) => {
        isCarouselVisible = visible;
        if (visible && !rafId) animateCarousel();
    });

    const carouselAbortController = new AbortController();
    carouselWrapper.addEventListener('mouseenter', () => {
        carouselTargetSpeed = CAROUSEL_SLOW_SPEED;
    }, { signal: carouselAbortController.signal });
    carouselWrapper.addEventListener('mouseleave', () => {
        carouselTargetSpeed = CAROUSEL_BASE_SPEED;
        hoveredCard = null;
    }, { signal: carouselAbortController.signal });

    allCards.forEach(card => {
        card.addEventListener('mouseenter', () => hoveredCard = card, { signal: carouselAbortController.signal });
        card.addEventListener('mouseleave', () => hoveredCard = null, { signal: carouselAbortController.signal });
    });
}


// --- PROGRESS BAR ---
const progressBar = document.getElementById('page-progress');
let ticking = false;

function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const percent = scrollHeight > 0 ? Math.min(Math.max(Math.round((scrollTop / scrollHeight) * 10000), 0), 10000) : 0;
    
    progressBar.value = percent;
    progressBar.textContent = Math.round(percent / 100) + "%";
    ticking = false;
}

window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
    }
}, { passive: true });

// --- COMPETENCES ---
const SKILLS_ROW1 = [
    { name: 'JavaScript',       img: 'media/images/skills/javascript.svg' },
    { name: 'HTML',             img: 'media/images/skills/html.svg' },
    { name: 'CSS',              img: 'media/images/skills/css.svg' },
    { name: 'SVG',              img: 'media/images/skills/svg.svg' },
    { name: 'GitHub',           img: 'media/images/skills/github.webp' },
    { name: 'VS Code',          img: 'media/images/skills/vscode.svg' },
    { name: 'Figma',            img: 'media/images/skills/figma.svg' },
    { name: 'Notion',           img: 'media/images/skills/notion.svg' },
    { name: IS_EN ? 'Google Workspace' : 'Suite Google',     img: 'media/images/skills/google_docs_logo.svg' },
    { name: IS_EN ? 'Microsoft Office' : 'Suite Microsoft',  img: 'media/images/skills/microsoft.svg' },
];

const SKILLS_ROW2 = [
    { name: 'Illustrator',      img: 'media/images/skills/illustrator.svg' },
    { name: 'Photoshop',        img: 'media/images/skills/photoshop.svg' },
    { name: 'Affinity',         img: 'media/images/skills/affinity.svg' },
    { name: 'Canva',            img: 'media/images/skills/canva.svg' },
    { name: 'Krita',            img: 'media/images/skills/krita.svg' },
    { name: 'Paint.net',        img: 'media/images/skills/paintnet.webp' },
    { name: 'DaVinci Resolve',  img: 'media/images/skills/davinci.webp' },
    { name: 'Audacity',         img: 'media/images/skills/audacity.svg' },
    { name: 'OBS',              img: 'media/images/skills/obs.svg' },
    { name: 'Blockbench',       img: 'media/images/skills/blockbench.webp' },
];

const SKILLS_BASE_SPEED = 0.5, SKILLS_SLOW_SPEED = 0.1, FRICTION = 0.92;
let globalSkillsSpeedFactor = 1;

function buildTrack(trackEl, wrapperEl, direction, skills) {
    skills.forEach(skill => {
        const item = document.createElement('div');
        item.className = 'skill-item mx-4 is-unselectable';
        item.innerHTML = `<div class="box p-3 has-text-centered" style="width:130px">
            <figure class="image is-square mb-2">
                <img src="${skill.img}" alt="${skill.name}" draggable="false">
            </figure>
            <p class="is-size-6 has-text-weight-bold">${skill.name}</p>
        </div>`;
        trackEl.appendChild(item);
    });

    const originals = Array.from(trackEl.children);
    originals.forEach(el => trackEl.appendChild(el.cloneNode(true)));

    let singleWidth = 0;
    const updateWidth = () => {
        singleWidth = originals.reduce((acc, el) => {
            const s = getComputedStyle(el);
            return acc + el.offsetWidth + parseFloat(s.marginLeft) + parseFloat(s.marginRight);
        }, 0);
    };
    const debouncedUpdateWidth = debounce(updateWidth, 100);
    window.addEventListener('resize', debouncedUpdateWidth);
    updateWidth();

    let x = -singleWidth / 2, isDragging = false, lastMouseX = 0, inertia = 0, isTrackVisible = false;
    let naturalSpeed = isMobile ? 0 : (direction === 'ltr' ? SKILLS_BASE_SPEED : -SKILLS_BASE_SPEED);

    function animateTrack() {
        if (!isTrackVisible) return;

        if (isDragging) {
            if (x > 50) x -= singleWidth;
            if (x < -singleWidth - 50) x += singleWidth;
        } else {
            inertia *= FRICTION;
            if (Math.abs(inertia) < 0.01) inertia = 0;
            const target = (direction === 'ltr' ? SKILLS_BASE_SPEED : -SKILLS_BASE_SPEED) * globalSkillsSpeedFactor;
            naturalSpeed += (target - naturalSpeed) * 0.03;
            x += inertia + naturalSpeed;
            if (x > 50) x -= singleWidth;
            if (x < -singleWidth - 50) x += singleWidth;
        }

        trackEl.style.transform = `translate3d(${x}px, 0, 0)`;
        requestAnimationFrame(animateTrack);
    }

    createVisibilityObserver(wrapperEl, (visible) => {
        isTrackVisible = visible;
        if (visible) animateTrack();
    });

    const trackAbortController = new AbortController();
    wrapperEl.addEventListener('mousedown', e => {
        isDragging = true;
        lastMouseX = e.clientX;
        inertia = 0;
        wrapperEl.classList.add('is-dragging');
    }, { signal: trackAbortController.signal });

    window.addEventListener('mousemove', e => {
        if (!isDragging) return;
        const delta = e.clientX - lastMouseX;
        inertia = delta;
        x += delta;
        lastMouseX = e.clientX;
    }, { signal: trackAbortController.signal });

    window.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;
        wrapperEl.classList.remove('is-dragging');
    }, { signal: trackAbortController.signal });
}

const w1 = document.getElementById('wrapper1'), w2 = document.getElementById('wrapper2');
if (!isMobile) {
    [w1, w2].forEach(w => {
        w.addEventListener('mouseenter', () => globalSkillsSpeedFactor = 0.1);
        w.addEventListener('mouseleave', () => globalSkillsSpeedFactor = 1);
    });
}

buildTrack(document.getElementById('track1'), w1, 'rtl', SKILLS_ROW1);
buildTrack(document.getElementById('track2'), w2, 'ltr', SKILLS_ROW2);

const projectEntriesFr = [
{
    "id": "podcast-radio-lia-face-a-lart",
    "title": "Podcast radio : l'IA face à l'art",
    "subtitle": "Émission Radio en Direct",
    "image": "media/photos/podcast.webp",
    "summary": "Réalisé dans le cadre de ma formation universitaire, ce projet consistait à imaginer, organiser et animer une véritable émission de radio en direct.",
    "category": "audiovisuel",
    "description": "Réalisé dans le cadre de ma formation universitaire, ce projet consistait à imaginer, organiser et animer une véritable émission de radio en direct. En tant que présentateur principal, ma mission était d'orchestrer un débat contradictoire complexe entre quatre intervenants sur l'impact de l'intelligence artificielle dans l'art. L'enjeu majeur reposait sur le respect d'un chronométrage extrêmement strict, exigeant de gérer les temps de parole et de conclure la chronique à la seconde près, tout en maintenant une dynamique fluide.",
    "bilan": "Un podcast dynamique et professionnel. J'ai appris à calibrer un texte pour l'oralité du format radio, à gérer mon stress en direct, et à maîtriser mon temps de parole avec une précision chirurgicale pour respecter les contraintes de flux.",
    "tools": "Audacity, DaVinci Resolve, Suite Google"
},
{
    "id": "site-web-pokedex",
    "title": "Site web Pokédex",
    "subtitle": "Responsive Bulma",
    "image": "media/photos/pokedex.webp",
    "summary": "Ce projet de développement web visait à concevoir de A à Z une application interactive et responsive.",
    "category": "dev",
    "description": "Ce projet de développement web visait à concevoir de A à Z une application interactive et responsive. La contrainte technique majeure était d'exploiter au maximum le framework CSS Bulma pour structurer un site complet de trois pages (accueil, collection et détails). Avant même la phase d'intégration du code, j'ai mené une réflexion approfondie sur l'expérience utilisateur et réalisé des maquettes haute fidélité sur Figma pour garantir un rendu esthétique, moderne et parfaitement adapté aux mobiles.",
    "bilan": "Une application web fluide et visuellement soignée. Ce projet m'a permis de maîtriser Figma en partant de zéro et de comprendre le réel atout d'un framework CSS pour produire un code propre et structuré.",
    "tools": "Figma, HTML, CSS, JavaScript, VS Code, Canva"
},
{
    "id": "court-metrage-last-night",
    "title": "Court-métrage : Last Night",
    "subtitle": "Sécurité routière",
    "image": "media/photos/lastnight.webp",
    "summary": "Projet de production audiovisuelle de bout en bout, de l'idéation à l'étalonnage.",
    "category": "audiovisuel",
    "description": "Projet de production audiovisuelle de bout en bout, de l'idéation à l'étalonnage. Le but était de créer un film court abordant le sujet sensible de la sécurité routière avec originalité et impact. Sur ce tournage, j'ai eu l'opportunité d'endosser plusieurs casquettes critiques : l'écriture du scénario, le jeu d'acteur, ainsi que le montage. L'utilisation d'équipement professionnel nous a obligés à maintenir un haut niveau d'exigence visuelle et narrative tout au long du processus.",
    "bilan": "Un court-métrage percutant avec une trame claire. J'ai découvert toute la complexité de la gestion de projet audiovisuel et saisi à quel point le rythme du montage est crucial pour faire passer un message fort.",
    "tools": "Suite Google, DaVinci Resolve"
},
{
    "id": "audit-festival-mmi",
    "title": "Audit : Festival MMI",
    "subtitle": "Campagne 360°",
    "image": "media/photos/audit_alwestfest.webp",
    "summary": "Pour ce projet de communication institutionnelle, nous avons dû élaborer de zéro la stratégie globale d'un festival étudiant.",
    "category": "com",
    "description": "Pour ce projet de communication institutionnelle, nous avons dû élaborer de zéro la stratégie globale d'un festival étudiant. Il a fallu analyser les cibles et les enjeux de l'événement pour créer une identité visuelle forte et déclinable. Au-delà du design (création de la charte graphique et de l'affiche), nous avons rédigé les supports de presse officiels et mené des actions de prospection réelles pour trouver des sponsors, couvrant ainsi tout le spectre d'une campagne de communication professionnelle.",
    "bilan": "Production d'un kit de communication complet (print et digital) prêt à être déployé. Ce projet a consolidé ma capacité à fonder une direction artistique sur une réflexion stratégique rigoureuse.",
    "tools": "Canva, Suite Google"
},
{
    "id": "infographie-biodiversite-de-la-roche-jagu",
    "title": "Infographie : biodiversité de la Roche-Jagu",
    "subtitle": "Biodiversité",
    "image": "media/photos/infographie.webp",
    "summary": "Suite à l'intervention d'un expert scientifique en préservation naturelle, le défi était de concevoir un support de vulgarisation efficace.",
    "category": "design",
    "description": "Suite à l'intervention d'un expert scientifique en préservation naturelle, le défi était de concevoir un support de vulgarisation efficace. L'objectif : rendre des données environnementales complexes sur l'écosystème des marais littoraux de la Roche-Jagu accessibles et compréhensibles pour le grand public. J'ai donc dû analyser, synthétiser et hiérarchiser une grande quantité d'informations techniques avant de les traduire en illustrations vectorielles esthétiques et pédagogiques sur Affinity.",
    "bilan": "Création d'une infographie riche et lisible. Ce travail m'a appris à être un véritable pont entre l'expertise scientifique complexe et le design d'information destiné au public.",
    "tools": "Affinity, Illustrator, Photoshop"
},
{
    "id": "strategie-marketing-promotion-dune-ville",
    "title": "Stratégie marketing : promotion d'une ville",
    "subtitle": "Promotion de ville",
    "image": "media/photos/affiche_cavan.webp",
    "summary": "Projet ancré dans le marketing territorial avec un cas pratique bien réel : la ville de Cavan.",
    "category": "com",
    "description": "Projet ancré dans le marketing territorial avec un cas pratique bien réel : la ville de Cavan. Après une visite immersive sur le terrain et une étude historique approfondie, nous avons mené un audit de la communication existante (matrice SWOT). L'objectif final était d'imaginer un concept événementiel novateur capable de dynamiser le tourisme et de valoriser le patrimoine local. Nous avons ensuite dû défendre nos préconisations marketing lors d'un pitch formel devant le maire de la commune.",
    "bilan": "Un plan d'action validé par des élus locaux. J'ai pu expérimenter l'art de convaincre et d'identifier les atouts bruts d'un territoire pour les transformer en véritable stratégie d'attractivité.",
    "tools": "Suite Google, Canva"
},
{
    "id": "audit-de-marque-diagnostic-digital",
    "title": "Audit de marque : diagnostic digital",
    "subtitle": "Diagnostic UX",
    "image": "media/photos/audit_marque.webp",
    "summary": "Exercice d'analyse digitale poussé pour l'entreprise Édicolor.",
    "category": "com",
    "description": "Exercice d'analyse digitale poussé pour l'entreprise Édicolor. Le travail consistait à réaliser un scan intégral de leur site vitrine pour relever et catégoriser la moindre erreur : bugs techniques, failles d'ergonomie, ou encore défauts d'accessibilité web. En croisant ces données avec un benchmarking de leurs concurrents directs, l'objectif de cet audit était de formuler des recommandations stratégiques concrètes et priorisées pour optimiser leur positionnement et leur expérience utilisateur.",
    "bilan": "Un tableau d'audit exhaustif et directement actionnable. J'ai considérablement aiguisé mon œil critique et ma méthodologie d'analyse pour détecter les freins invisibles sur une interface web.",
    "tools": "Suite Google, Canva"
},
{
    "id": "simulation-dentreprise-serious-game",
    "title": "Simulation d'entreprise : « serious game »",
    "subtitle": "Simu management",
    "image": "media/photos/serious_game_battimix.webp",
    "summary": "Plongée dans le grand bain lors d'un séminaire intensif de trois jours conçu comme un « serious game » de gestion d'entreprise.",
    "category": "com",
    "description": "Plongée dans le grand bain lors d'un séminaire intensif de trois jours conçu comme un « serious game » de gestion d'entreprise. En équipe de cinq, nous avions la lourde tâche de piloter virtuellement le lancement et la pérennité d'un produit sur un marché hautement disputé. Cela impliquait de gérer le mix-marketing, les stocks, les investissements et de réajuster notre stratégie en permanence pour faire face aux actions des autres équipes concurrentes et aux fluctuations économiques du logiciel.",
    "bilan": "Victoire de l'équipe qui a fini en tête des ventes. Une excellente mise en situation pour comprendre qu'une stratégie créative doit toujours s'appuyer sur une analyse froide et rigoureuse des données.",
    "tools": "Affinity, Figma, Suite Google, Paint.net"
},
{
    "id": "creation-daffiche-a-lwest-fest",
    "title": "Création d'affiche « A L'West Fest »",
    "subtitle": "Design print",
    "image": "media/photos/affiche_alwestfest.webp",
    "summary": "Ce projet de design graphique visait à créer le visuel clé d'un festival étudiant.",
    "category": "design",
    "description": "Ce projet de design graphique visait à créer le visuel clé d'un festival étudiant. Le cahier des charges exigeait une composition percutante, capable de capter l'attention du jeune public tout en respectant scrupuleusement l'esprit de l'événement. Pour me démarquer, j'ai opté pour une direction artistique en « mix-média », fusionnant mes propres prises de vues photographiques avec des illustrations numériques et un travail typographique soigné, jusqu'à la préparation finale du fichier pour l'imprimeur.",
    "bilan": "Une affiche de qualité professionnelle qui a servi de pilier à toute la communication visuelle. J'y ai validé ma capacité à matérialiser une intention artistique complexe en un livrable technique irréprochable.",
    "tools": "Photoshop, Illustrator, Krita"
},
{
    "id": "engagement-associatif-maison-des-lyceens",
    "title": "Engagement associatif : Maison des lycéens",
    "subtitle": "Événements associatifs",
    "image": "media/photos/mdl.webp",
    "summary": "Bien plus qu'un simple passe-temps, mon engagement bénévole m'a placé au cœur du dynamisme de mon lycée.",
    "category": "com",
    "description": "Bien plus qu'un simple passe-temps, mon engagement bénévole m'a placé au cœur du dynamisme de mon lycée. J'étais en charge de la gestion logistique du foyer associatif et de l'orchestration de divers événements d'envergure réunissant de nombreux élèves. Cette responsabilité s'est prolongée par des collaborations stimulantes avec des ONG externes, comme l'organisation de la « Course contre la faim », mêlant communication visuelle, coordination des équipes et logistique sur le terrain.",
    "bilan": "Des événements caritatifs fédérateurs et réussis. Cet investissement associatif a profondément ancré mon sens des responsabilités et ma sociabilité dans un cadre de travail de groupe.",
    "tools": "Canva, Suite Google, Krita"
},
{
    "id": "experience-freelance-prestation",
    "title": "Expérience freelance & prestations",
    "subtitle": "Builder Minecraft",
    "image": "media/photos/builds.webp",
    "summary": "Activité professionnelle indépendante menée en parallèle de mes études, où je collabore avec de gros créateurs de contenu et des administrateurs de serveurs.",
    "category": "design",
    "description": "Activité professionnelle indépendante menée en parallèle de mes études, où je collabore avec de gros créateurs de contenu et des administrateurs de serveurs. En tant que builder, ma mission est de traduire un brief abstrait (narratif ou ludique) en un environnement 3D jouable, immersif et visuellement frappant sur Minecraft. Au-delà de l'aspect purement créatif et architectural, je gère intégralement mon activité : négociation contractuelle, relation client, devis et facturation.",
    "bilan": "La fierté de voir mes décors sur-mesure utilisés dans des vidéos cumulant des millions de vues. C'est une plongée concrète dans l'entrepreneuriat qui m'a offert un solide réseau et une grande maturité professionnelle.",
    "tools": "Notion, Blockbench"
},
{
    "id": "post-production-montage-strategie-video",
    "title": "Post-production : montage & stratégie vidéo",
    "subtitle": "Montage & timing",
    "image": "media/photos/montagevideo.webp",
    "summary": "Repéré grâce à mes travaux de Level Design, j'ai été intégré dans l'équipe de post-production d'un vidéaste majeur.",
    "category": "audiovisuel",
    "description": "Repéré grâce à mes travaux de Level Design, j'ai été intégré dans l'équipe de post-production d'un vidéaste majeur. Ce rôle passionnant dépasse la simple technique logicielle sur DaVinci Resolve ; je participe à la vision globale des projets. De la recherche de documentations à l'écriture de la trame narrative (scripting), en passant par le découpage des séquences et la maîtrise du rythme, chaque cut est pensé pour captiver une audience exigeante et retenir l'attention.",
    "bilan": "Un projet qui cristallise mes ambitions actuelles. Il m'a fait réaliser que le montage est avant tout une stratégie de communication : la réflexion sur le message démarre bien avant d'ouvrir le logiciel.",
    "tools": "Notion, DaVinci Resolve, OBS"
},
{
    "id": "gestion-devenement-en-ligne",
    "title": "Gestion d'événement en ligne",
    "subtitle": "Plus de 100 joueurs",
    "image": "media/photos/events.webp",
    "summary": "L'évolution logique de mon activité freelance : la conception et l'orchestration d'événements compétitifs de grande ampleur rassemblant plus d'une centaine de joueurs simultanés.",
    "category": "com",
    "description": "L'évolution logique de mon activité freelance : la conception et l'orchestration d'événements compétitifs de grande ampleur rassemblant plus d'une centaine de joueurs simultanés. Je ne me contente pas de modéliser le terrain de jeu ; j'assure la coordination des équipes techniques, la modération de la communauté sur Discord, l'assistance en direct pour résoudre les bugs, et je veille à ce que chaque action spectaculaire soit parfaitement capturée pour la vidéo finale.",
    "bilan": "Une masterclass en gestion de crise. Canaliser l'énergie de 100 participants m'a prouvé qu'aucune créativité ne peut survivre à un événement en direct sans une logistique et une communication en béton armé.",
    "tools": "OBS, Suite Google"
},
{
    "id": "doublage-amateur-interpretation-mixage",
    "title": "Doublage amateur : interprétation & mixage",
    "subtitle": "Voix & mixage",
    "image": "media/photos/doublage.webp",
    "summary": "Pratique artistique et technique passionnée, je prête ma voix à divers projets créatifs (animations, fictions sonores).",
    "category": "audiovisuel",
    "description": "Pratique artistique et technique passionnée, je prête ma voix à divers projets créatifs (animations, fictions sonores). Cet exercice va bien au-delà de la simple lecture : c'est une véritable immersion psychologique où il faut saisir les enjeux émotionnels d'un personnage pour l'incarner avec justesse. Le travail se prolonge ensuite en post-production où je nettoie, égalise et mixe mes pistes audio pour garantir une intégration et une synchronisation labiale parfaites.",
    "bilan": "Un atout communicationnel insoupçonné. En apprenant à ressentir et projeter différentes émotions, j'ai développé une grande empathie, essentielle pour me mettre à la place de n'importe quel utilisateur final.",
    "tools": "Audacity, DaVinci Resolve"
}
];

const projectEntriesEn = [
{
    "id": "podcast-radio-lia-face-a-lart",
    "title": "Radio Podcast: AI vs. Art",
    "subtitle": "Live radio show",
    "image": "media/photos/podcast.webp",
    "summary": "A university project where we had to come up with, organize and host a real live radio show.",
    "category": "audiovisuel",
    "description": "A university project where we had to come up with, organize and host a real live radio show. As the main host, my job was to lead a heated debate between four speakers on the impact of artificial intelligence on art. The big challenge was an extremely strict running time: I had to manage everyone's speaking time and wrap up the segment to the second, while keeping the conversation lively and flowing.",
    "bilan": "A dynamic, professional-sounding podcast. I learned to write for the ear, to handle stress on air, and to control my speaking time with surgical precision to stay on schedule.",
    "tools": "Audacity, DaVinci Resolve, Google Workspace"
},
{
    "id": "site-web-pokedex",
    "title": "Pokédex Website",
    "subtitle": "Responsive with Bulma",
    "image": "media/photos/pokedex.webp",
    "summary": "A web development project to design an interactive, responsive web app from scratch.",
    "category": "dev",
    "description": "A web development project to design an interactive, responsive web app from scratch. The main technical constraint was to get the most out of the Bulma CSS framework to build a complete three-page site (home, collection and details). Before writing any code, I worked carefully on the user experience and made high-fidelity mockups in Figma to ensure a modern, polished look that works perfectly on mobile.",
    "bilan": "A smooth, visually polished web app. This project taught me Figma from scratch and showed me how much a CSS framework helps to write clean, well-structured code.",
    "tools": "Figma, HTML, CSS, JavaScript, VS Code, Canva"
},
{
    "id": "court-metrage-last-night",
    "title": "Short Film: Last Night",
    "subtitle": "Road safety",
    "image": "media/photos/lastnight.webp",
    "summary": "An end-to-end video production project, from first idea to color grading.",
    "category": "audiovisuel",
    "description": "An end-to-end video production project, from first idea to color grading. The goal was to make a short film tackling the sensitive topic of road safety in an original and impactful way. On this shoot I wore several key hats: screenwriter, actor and editor. Working with professional equipment pushed us to keep high visual and storytelling standards throughout the process.",
    "bilan": "A striking short film with a clear storyline. I discovered how complex managing a video project is, and how crucial editing rhythm is to get a strong message across.",
    "tools": "Google Workspace, DaVinci Resolve"
},
{
    "id": "audit-festival-mmi",
    "title": "Audit: MMI Festival",
    "subtitle": "360° campaign",
    "image": "media/photos/audit_alwestfest.webp",
    "summary": "For this corporate communication project, we built the full strategy of a student festival from scratch.",
    "category": "com",
    "description": "For this corporate communication project, we built the full strategy of a student festival from scratch. We analyzed the event's audiences and stakes to create a strong, adaptable visual identity. Beyond design (brand guidelines and poster), we wrote the official press materials and reached out to real sponsors, covering the whole spectrum of a professional communication campaign.",
    "bilan": "A complete communication kit (print and digital) ready to roll out. This project strengthened my ability to ground an art direction in solid strategic thinking.",
    "tools": "Canva, Google Workspace"
},
{
    "id": "infographie-biodiversite-de-la-roche-jagu",
    "title": "Infographic: Biodiversity of La Roche-Jagu",
    "subtitle": "Biodiversity",
    "image": "media/photos/infographie.webp",
    "summary": "After a talk by a nature conservation expert, the challenge was to design an effective piece of science communication.",
    "category": "design",
    "description": "After a talk by a nature conservation expert, the challenge was to design an effective piece of science communication. The goal: make complex environmental data on the coastal marsh ecosystem of La Roche-Jagu accessible and understandable to the general public. I analyzed, summarized and prioritized a large amount of technical information before turning it into clear, attractive vector illustrations in Affinity.",
    "bilan": "A rich yet readable infographic. This work taught me to act as a bridge between complex scientific expertise and information design for the public.",
    "tools": "Affinity, Illustrator, Photoshop"
},
{
    "id": "strategie-marketing-promotion-dune-ville",
    "title": "Marketing Strategy: Promoting a Town",
    "subtitle": "Place marketing",
    "image": "media/photos/affiche_cavan.webp",
    "summary": "A place marketing project based on a real case: the town of Cavan, in Brittany.",
    "category": "com",
    "description": "A place marketing project based on a real case: the town of Cavan, in Brittany. After an on-site visit and an in-depth historical study, we audited the town's existing communication (SWOT analysis). The final goal was to come up with an innovative event concept to boost tourism and showcase local heritage. We then had to defend our marketing recommendations in a formal pitch to the town's mayor.",
    "bilan": "An action plan approved by local officials. I practiced the art of persuasion and learned to spot a place's raw assets and turn them into a real attractiveness strategy.",
    "tools": "Google Workspace, Canva"
},
{
    "id": "audit-de-marque-diagnostic-digital",
    "title": "Brand Audit: Digital Review",
    "subtitle": "UX review",
    "image": "media/photos/audit_marque.webp",
    "summary": "An in-depth digital analysis for the company Édicolor.",
    "category": "com",
    "description": "An in-depth digital analysis for the company Édicolor. The task was to scan their entire showcase website to find and categorize every issue: technical bugs, usability flaws and web accessibility problems. By cross-checking this data with a benchmark of their direct competitors, the audit aimed to deliver concrete, prioritized strategic recommendations to improve their positioning and user experience.",
    "bilan": "A thorough, directly actionable audit report. It sharpened my critical eye and my method for spotting the hidden friction points of a web interface.",
    "tools": "Google Workspace, Canva"
},
{
    "id": "simulation-dentreprise-serious-game",
    "title": "Business Simulation: Serious Game",
    "subtitle": "Management sim",
    "image": "media/photos/serious_game_battimix.webp",
    "summary": "Thrown in at the deep end during an intensive three-day seminar designed as a business management serious game.",
    "category": "com",
    "description": "Thrown in at the deep end during an intensive three-day seminar designed as a business management serious game. In a team of five, we had to run the launch and long-term success of a product on a highly competitive virtual market. That meant managing the marketing mix, stock and investments, and constantly adjusting our strategy to respond to rival teams and the software's economic swings.",
    "bilan": "Our team won by finishing first in sales. A great real-life lesson: a creative strategy must always rely on a cool-headed, rigorous analysis of the data.",
    "tools": "Affinity, Figma, Google Workspace, Paint.net"
},
{
    "id": "creation-daffiche-a-lwest-fest",
    "title": "Poster Design: A L'West Fest",
    "subtitle": "Print design",
    "image": "media/photos/affiche_alwestfest.webp",
    "summary": "A graphic design project to create the key visual of a student festival.",
    "category": "design",
    "description": "A graphic design project to create the key visual of a student festival. The brief called for a striking composition that would grab a young audience's attention while staying true to the spirit of the event. To stand out, I went for a mixed-media art direction, combining my own photos with digital illustrations and careful typography, all the way to preparing the final print-ready file.",
    "bilan": "A professional-quality poster that became the backbone of the whole visual campaign. It proved I can turn a complex artistic vision into a flawless technical deliverable.",
    "tools": "Photoshop, Illustrator, Krita"
},
{
    "id": "engagement-associatif-maison-des-lyceens",
    "title": "Volunteering: High School Student Union",
    "subtitle": "Student events",
    "image": "media/photos/mdl.webp",
    "summary": "Much more than a hobby, my volunteer work put me at the heart of my high school's community life.",
    "category": "com",
    "description": "Much more than a hobby, my volunteer work put me at the heart of my high school's community life. I was in charge of running the student lounge and organizing large events that brought many students together. This role extended to rewarding partnerships with external NGOs, such as organizing the \"Race Against Hunger\" charity run, which combined visual communication, team coordination and on-site logistics.",
    "bilan": "Successful charity events that brought people together. This commitment gave me a strong sense of responsibility and made me at ease working in a team.",
    "tools": "Canva, Google Workspace, Krita"
},
{
    "id": "experience-freelance-prestation",
    "title": "Freelance Work & Commissions",
    "subtitle": "Minecraft builder",
    "image": "media/photos/builds.webp",
    "summary": "A freelance business I run alongside my studies, working with major content creators and server owners.",
    "category": "design",
    "description": "A freelance business I run alongside my studies, working with major content creators and server owners. As a builder, my job is to turn an abstract brief (story-driven or gameplay-driven) into a playable, immersive and visually striking 3D environment in Minecraft. Beyond the creative and architectural side, I manage the whole business myself: contract negotiation, client relations, quotes and invoicing.",
    "bilan": "I'm proud to see my custom builds featured in videos with millions of views. It's a hands-on dive into entrepreneurship that gave me a solid network and real professional maturity.",
    "tools": "Notion, Blockbench"
},
{
    "id": "post-production-montage-strategie-video",
    "title": "Post-Production: Video Editing & Strategy",
    "subtitle": "Editing & pacing",
    "image": "media/photos/montagevideo.webp",
    "summary": "Spotted thanks to my level design work, I joined the post-production team of a major YouTuber.",
    "category": "audiovisuel",
    "description": "Spotted thanks to my level design work, I joined the post-production team of a major YouTuber. This exciting role goes far beyond software skills in DaVinci Resolve: I take part in the overall vision of each project. From research and scripting to cutting sequences and controlling the pace, every cut is designed to hook a demanding audience and keep their attention.",
    "bilan": "A project that captures my current ambitions. It made me realize that editing is first and foremost a communication strategy: thinking about the message starts long before opening the software.",
    "tools": "Notion, DaVinci Resolve, OBS"
},
{
    "id": "gestion-devenement-en-ligne",
    "title": "Online Event Management",
    "subtitle": "100+ players",
    "image": "media/photos/events.webp",
    "summary": "The natural next step of my freelance work: designing and running large competitive events with over a hundred players at once.",
    "category": "com",
    "description": "The natural next step of my freelance work: designing and running large competitive events with over a hundred players at once. I don't just build the playing field; I coordinate the technical teams, moderate the community on Discord, provide live support to fix bugs, and make sure every spectacular moment is captured for the final video.",
    "bilan": "A masterclass in crisis management. Channeling the energy of 100 participants proved to me that no creativity survives a live event without rock-solid logistics and communication.",
    "tools": "OBS, Google Workspace"
},
{
    "id": "doublage-amateur-interpretation-mixage",
    "title": "Amateur Voice Acting: Performance & Mixing",
    "subtitle": "Voice & mixing",
    "image": "media/photos/doublage.webp",
    "summary": "A creative and technical passion: I lend my voice to various projects (animations, audio dramas).",
    "category": "audiovisuel",
    "description": "A creative and technical passion: I lend my voice to various projects (animations, audio dramas). It goes far beyond reading lines: it's a real psychological immersion where you have to grasp a character's emotional stakes to portray them convincingly. The work continues in post-production, where I clean, EQ and mix my audio tracks to ensure seamless integration and perfect lip-sync.",
    "bilan": "An unexpected communication asset. Learning to feel and convey different emotions has given me strong empathy, which is essential to put myself in any end user's shoes.",
    "tools": "Audacity, DaVinci Resolve"
}
];

const projectEntries = IS_EN ? projectEntriesEn : projectEntriesFr;

const grid = document.getElementById('projectsGrid');
const modal = document.getElementById('projectModal');
const modalTitle = document.getElementById('modalTitle');
const modalImage = document.getElementById('modalImage');
const modalSubtitle = document.getElementById('modalSubtitle');
const modalDescription = document.getElementById('modalDescription');
const modalBilan = document.getElementById('modalBilan');
const modalTools = document.getElementById('modalTools');
const closeButtons = [document.getElementById('modalClose'), document.getElementById('modalCloseAction'), document.querySelector('#projectModal .modal-background')];

function formatTools(tools) {
    return tools.split(',').map(t => `<span class="tag is-light mr-1">${t.trim()}</span>`).join(' ');
}

function openModal(project) {
    modalTitle.textContent = project.title;
    modalImage.src = project.image;
    modalImage.alt = project.title;
    modalSubtitle.textContent = project.subtitle;
    modalDescription.textContent = project.description;
    modalBilan.textContent = project.bilan;
    modalTools.innerHTML = formatTools(project.tools);
    modal.classList.add('is-active');
}

function closeModal() {
    modal.classList.remove('is-active');
}

closeButtons.forEach(btn => btn && btn.addEventListener('click', closeModal));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function renderProjects(filter = 'all') {
    grid.style.opacity = '0';
    
    setTimeout(() => {
        grid.innerHTML = '';
        const fragment = document.createDocumentFragment();
        
        projectEntries.forEach(project => {
            if (filter !== 'all' && project.category !== filter) return;
            
            const cardCol = document.createElement('div');
            cardCol.className = 'column is-half';

            const card = document.createElement('div');
            card.className = 'card project-tile';
            card.tabIndex = 0;
            card.setAttribute('role', 'button');
            card.addEventListener('click', () => openModal(project));
            card.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(project); }
            });

            card.innerHTML = `
                <div class="card-image">
                    <figure class="image is-16by9">
                        <img src="${project.image}" alt="${project.title}" loading="lazy">
                    </figure>
                </div>
                <div class="card-content">
                    <p class="title is-5">${project.title}</p>
                    <p class="subtitle is-6">${project.subtitle}</p>
                    <p class="content is-size-6 project-summary">${project.summary}</p>
                </div>
            `;

            cardCol.append(card);
            fragment.append(cardCol);
        });
        
        grid.append(fragment);
        grid.style.transition = 'opacity 0.3s ease';
        grid.style.opacity = '1';
    }, 150);
}

// --- GESTION DES FILTRES ---
const filterTabs = document.querySelectorAll('#projectFilters li');
filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        renderProjects(tab.dataset.filter);
    });
});

// Initialisation au premier chargement
renderProjects();


// --- SCROLL REVEAL ANIMATIONS ---
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.15, rootMargin: "0px 0px -50px 0px" });

revealElements.forEach(el => revealObserver.observe(el));

// --- BOUTON RETOUR EN HAUT ---
const backToTopBtn = document.getElementById('backToTop');
if (backToTopBtn) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            backToTopBtn.classList.add('is-visible');
        } else {
            backToTopBtn.classList.remove('is-visible');
        }
    }, { passive: true });
}

// --- SCROLLSPY (SUIVI DE NAVIGATION) ---
const sections = document.querySelectorAll('section[id], footer[id]');
const navLinks = document.querySelectorAll('.navbar-start .navbar-item[href]');

const scrollSpyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const currentId = entry.target.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.remove('is-active-section');
                // Active le lien si son href correspond à l'ID de la section visible
                if (link.getAttribute('href').includes(`#${currentId}`)) {
                    link.classList.add('is-active-section');
                }
            });
        }
    });
}, { rootMargin: "-30% 0px -60% 0px" }); // Déclenche quand la section arrive au milieu de l'écran

sections.forEach(section => scrollSpyObserver.observe(section));
