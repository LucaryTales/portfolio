// Données des projets (FR / EN)
const projectEntriesFr = [
{
        "id": "creation-logos",
        "title": "Logos pour Kaïros et mon monogramme RL",
        "subtitle": "Identité visuelle · Figma",
        "image": "media/projets/logos.webp",
        "images": [
            "media/projets/logos.webp",
            "media/projets/logos-2.webp",
            "media/projets/logos-3.webp"
        ],
        "category": "design",
        "summary": "Un logo mascotte décliné en couleurs et en versions, et mon propre monogramme.",
        "description": "Pour Kaïros, j'ai dessiné un logo mascotte : une tête de chat aux yeux mi-clos, avec un lettrage pochoir qui la traverse. Je l'ai décliné en quatre couleurs, en positif et en négatif, puis en version dégroupée (mascotte au-dessus, nom en dessous) pour les formats où le logo compact devient illisible. J'ai aussi créé mon monogramme RL, aux formes anguleuses, avec une version animée en SVG que j'utilise pour signer mes présentations.",
        "bilan": "Un logo n'est pas une image unique mais un système : il doit tenir en petit, sur fond clair comme sur fond foncé, et dans plusieurs couleurs. Travailler les déclinaisons dès le départ m'a appris à simplifier les formes jusqu'à ce qu'elles restent lisibles partout.",
        "tools": "Figma, Vectoriel, Déclinaisons, SVG animé"
    },
{
        "id": "diaporama-araki",
        "title": "Hirohiko Araki, un diaporama codé à la main",
        "subtitle": "BUT MMI 2 · Traitement de l'information",
        "image": "media/projets/araki.webp",
        "images": ["media/projets/araki-anim.mp4", "media/projets/araki-2.webp", "media/projets/araki-3.webp", "media/projets/araki-4.webp", "media/projets/araki-5.webp", "media/projets/araki-6.webp", "media/projets/araki-7.webp"],
        "category": "dev",
        "summary": "Une présentation codée à la main avec impress.js sur le parcours du mangaka Hirohiko Araki.",
        "description": "Plutôt qu'un diaporama classique, j'ai codé une présentation web avec impress.js qui retrace le parcours d'Hirohiko Araki, l'auteur de JoJo's Bizarre Adventure : ses premiers mangas, la saga des Joestar, sa signature graphique (poses, couleurs, références musicales), puis ses ponts vers le musée avec Rohan au Louvre et vers la mode avec Gucci. Chaque slide a sa propre direction artistique, avec des logos SVG animés en CSS et une transition de zoom sur mesure entre l'intro et la suite.",
        "bilan": "Coder une présentation oblige à penser comme un site : mise en page, rythme des transitions, poids des images. J'ai appris à piloter impress.js par son API pour créer mes propres transitions, et à animer des SVG pour donner du mouvement sans vidéo.",
        "tools": "HTML, CSS, JavaScript, impress.js, SVG animé",
        "links": [
            {
                "label": "Voir le diaporama",
                "url": "media/diapo-araki/index.html"
            }
        ]
    },
{
    "id": "documentaire-pezh",
    "links": [{ "label": "Le portfolio de Coline", "url": "https://fernandezcoline64-hub.github.io/" }],
    "title": "Le Pezh, documentaire sur une monnaie locale",
    "subtitle": "R3.11 · en trio",
    "image": "media/projets/pezh.webp",
    "category": "audiovisuel",
    "summary": "Un court documentaire sur le Pezh, la monnaie locale du Trégor, et ceux qui la font vivre.",
    "description": "Avec Faten et Coline, nous avons réalisé un documentaire sur le Pezh, une monnaie locale complémentaire. J'ai rédigé la note d'intention et pris contact avec les intervenants, puis nous avons préparé le dossier de production (repérages, matériel, droits à l'image), mené et filmé des interviews d'utilisateurs et de commerçants, puis monté le film pour expliquer simplement comment cette monnaie circule et pourquoi elle compte pour le territoire.",
    "bilan": "Le documentaire oblige à composer avec le réel : on ne rejoue pas une interview. J'ai appris à préparer mes questions, à soigner le cadre et le son sur le terrain, puis à construire un récit au montage à partir de paroles spontanées.",
    "tools": "Premiere Pro, Interview, Tournage, Montage"
},
{
    "id": "montage-periado-off",
    "title": "Montage YouTube",
    "subtitle": "Freelance · vidéos gaming",
    "image": "media/projets/periado-shawarma.webp",
    "category": "audiovisuel",
    "summary": "Montage de vidéos gaming pour des créateurs YouTube.",
    "description": "Je monte des vidéos pour des créateurs YouTube, notamment Periado : des sessions de jeux d'horreur et de jeux indépendants, à transformer en vidéos rythmées. À partir des rushes de jeu et de face caméra, je sélectionne les meilleurs moments, construis la narration, gère le rythme des coupes, le sound design et les effets qui soutiennent les réactions, jusqu'au rendu final prêt à publier.",
    "bilan": "Monter pour de vraies chaînes, c'est travailler pour une audience qui décroche en quelques secondes : chaque coupe doit servir la rétention. J'apprends à respecter le ton de chaque créateur tout en apportant mon propre sens du rythme.",
    "tools": "DaVinci Resolve, Sound design, Rythme & rétention",
    "links": [
        {
            "label": "J'ai travaillé dans un magasin hanté de shawarma",
            "url": "https://youtu.be/wcCDzgFIQ1k"
        },
        {
            "label": "Impossible de battre ce monstre qui évolue…",
            "url": "https://youtu.be/adwUqM1ikGI"
        }
    ]
},
{
    "id": "trema-identite-atelier",
    "links": [{ "label": "Le portfolio de Coline", "url": "https://fernandezcoline64-hub.github.io/" }],
    "title": "L'identité visuelle de l'Atelier Tréma",
    "subtitle": "Créa IUT · en cours",
    "image": "media/projets/trema.webp",
    "category": "design",
    "summary": "Création de l'identité d'un futur atelier d'électrification de vélos, pour un vrai porteur de projet accompagné par Créa IUT.",
    "description": "Atelier Tréma est un projet d'entreprise en incubation : électrifier des vélos existants, conseiller les collectivités sur les mobilités douces et animer des ateliers de mécanique. En binôme, nous concevons son identité à partir d'un brief créatif réalisé avec le porteur : valeurs (transition écologique, seconde vie des vélos, pédagogie), analyse de la concurrence, cibles particuliers et collectivités. Je mène les recherches de logo à la main, puis leur vectorisation, et j'ai planifié le projet sur un diagramme de Gantt jusqu'au lancement prévu en mai 2027. Nous avons aussi tourné une interview du porteur dans son atelier.",
    "bilan": "Projet en cours. Travailler pour un client réel m'apprend à poser les bonnes questions, à reformuler un brief et à faire évoluer une identité quand le projet change (le périmètre géographique a bougé en cours de route).",
    "tools": "Krita, Illustrator, Google Docs, Gantt"
},
{
    "id": "locfit-location-materiel",
    "title": "LocFit, location de matériel de sport",
    "subtitle": "SAE 3.01 · de l'idée au code",
    "image": "media/projets/locfit.webp",
    "images": ["media/projets/locfit.webp", "media/projets/locfit-2.webp", "media/projets/locfit-3.webp"],
    "category": "dev",
    "summary": "Conception complète, en équipe de trois, d'un site de location de matériel de sport : fonctionnalités, infrastructure, direction artistique et développement.",
    "description": "Pour la SAE 3.01, nous avons imaginé LocFit, un site de location de matériel de sport. Nous sommes partis d'une page blanche : définir les fonctionnalités (réservation pour une durée donnée, client connu ou non, paiement sur place ou en ligne, points de retrait), concevoir l'infrastructure et la base de données, créer la direction artistique et les maquettes (accueil \"près de chez vous\", carte des points de retrait, fiches produit avec prix par jour et disponibilité), puis développer le site sur un dépôt commun avec sa documentation.",
    "bilan": "Un projet complet de bout en bout, en équipe de trois : passer d'une idée à un site qui fonctionne, répartir le travail, fusionner le code sans casser celui des autres et expliquer individuellement nos choix lors de l'entretien final.",
    "tools": "Figma, HTML, CSS, JavaScript, GitHub"
},
{
    "id": "pub-oxxo",
    "links": [{ "label": "Le portfolio de Coline", "url": "https://fernandezcoline64-hub.github.io/" }],
    "title": "Un spot pub pour OxxO",
    "subtitle": "Spot pub · acteur",
    "image": "media/projets/oxxo.webp",
    "video": "media/projets/oxxo.mp4",
    "images": ["media/projets/oxxo.webp", "media/projets/oxxo-2.webp", "media/projets/oxxo-3.webp", "media/projets/oxxo-4.webp"],
    "category": "audiovisuel",
    "summary": "Écriture et tournage en équipe d'une publicité pour OxxO, une marque imaginaire que nous avions créée lors d'un projet précédent.",
    "description": "OxxO est une marque de batteur électrique sans fil que nous avions inventée dans un projet de stratégie de communication. Pour ce nouveau projet, nous avons écrit puis tourné sa publicité : pitch, scénario, storyboard, répartition des rôles techniques, tournage et montage. J'y suis acteur, et j'ai participé à l'écriture et au tournage.",
    "bilan": "Passer devant la caméra m'a fait comprendre le tournage de l'autre côté : tenir un rythme de jeu sur plusieurs prises, se placer pour le cadre et rester naturel. Une marque qu'on a créée nous-mêmes, déclinée jusqu'à la vidéo.",
    "tools": "DaVinci Resolve, Storyboard, Tournage"
},
{
    "id": "tregorcine-stop-motion",
    "title": "Les vœux de Trégor Cinéma en stop motion",
    "subtitle": "Animation · papier découpé",
    "image": "media/projets/tregorcine.webp",
    "images": ["media/projets/tregorcine-anim.mp4", "media/projets/tregorcine.webp", "media/projets/tregorcine-2.webp", "media/projets/tregorcine-3.webp"],
    "category": "audiovisuel",
    "summary": "Une carte de vœux animée en stop motion pour 2027, réalisée à trois en papier découpé.",
    "description": "Avec Matthias et Timéo, nous avons réalisé la carte de vœux 2027 de Trégor Cinéma en stop motion. Le concept : un clap de cinéma qui ouvre l'année, avec un personnage en papier découpé et un titrage façon lettres collées (\"Un clap qui marque le début d'une nouvelle histoire…\"). Fabrication des éléments, prise de vue image par image, puis montage et déclinaison en affiche et en GIF pour les réseaux.",
    "bilan": "Le stop motion demande une patience énorme : chaque seconde se construit image par image. J'ai appris à préparer un plan de tournage précis et à garder une lumière constante d'une prise à l'autre.",
    "tools": "Stop motion, Papier découpé, Montage vidéo"
},
{
    "id": "podcast-radio-lia-face-a-lart",
    "title": "L'IA face à l'art, en direct à la radio",
    "subtitle": "Radio · en direct",
    "image": "media/projets/podcast.webp",
    "summary": "Une émission de radio en direct, montée en cours, sur la place de l'IA dans l'art.",
    "category": "audiovisuel",
    "description": "En cours, on a monté de A à Z une émission de radio en direct. J'étais le présentateur principal : je menais un débat entre quatre intervenants sur l'IA dans l'art. Le plus dur, c'était le chrono : il fallait distribuer la parole et finir la chronique pile à l'heure, sans que l'échange devienne haché.",
    "bilan": "J'ai appris à écrire un texte fait pour être dit à voix haute, à gérer mon stress en direct et à tenir mon temps de parole à la seconde.",
    "tools": "Audacity, DaVinci Resolve, Suite Google"
},
{
    "id": "site-web-pokedex",
    "title": "Site web Pokédex",
    "subtitle": "Responsive Bulma",
    "image": "media/projets/pokedex.webp",
    "summary": "Un site Pokédex de trois pages, responsive, construit avec le framework CSS Bulma.",
    "category": "dev",
    "description": "Le but était de faire un site complet de trois pages (accueil, collection, fiche détaillée) en utilisant Bulma le plus possible. Avant de coder, j'ai fait les maquettes sur Figma en pensant d'abord au mobile.",
    "bilan": "C'était ma première fois sur Figma, je partais de zéro. J'ai aussi vu ce qu'un framework CSS apporte : on va plus vite et le code reste rangé.",
    "tools": "Figma, HTML, CSS, JavaScript, VS Code, Canva"
},
{
    "id": "court-metrage-last-night",
    "title": "Last Night, un court-métrage",
    "subtitle": "Sécurité routière",
    "image": "media/projets/lastnight.webp",
    "summary": "Un court-métrage sur la sécurité routière, de l'écriture à l'étalonnage.",
    "category": "audiovisuel",
    "description": "On devait faire un film court sur la sécurité routière, un sujet où il est facile de tomber dans le cliché. J'ai écrit le scénario, joué dedans et fait le montage. On tournait avec du matériel pro, donc il fallait que l'image et l'histoire suivent.",
    "bilan": "J'ai vu tout ce qu'il y a à gérer sur un tournage, et à quel point le rythme du montage change la façon dont le message passe.",
    "tools": "Suite Google, DaVinci Resolve",
    "links": [
        {
            "label": "Voir le court-métrage",
            "url": "https://youtu.be/9P1kuXZJHTs"
        }
    ]
},
{
    "id": "audit-festival-mmi",
    "title": "Audit du Festival MMI",
    "subtitle": "Communication · festival",
    "image": "media/projets/audit_alwestfest.webp",
    "summary": "La stratégie de communication d'un festival étudiant, construite de zéro.",
    "category": "com",
    "description": "On devait construire de zéro la communication d'un festival étudiant. On a d'abord analysé les cibles et ce que l'événement devait porter, puis créé une identité visuelle qu'on pouvait décliner : charte graphique, affiche. On a aussi écrit les supports de presse et démarché de vrais sponsors.",
    "bilan": "On a rendu un kit de communication complet, en print et en numérique. Ça m'a appris à partir de l'analyse pour choisir une direction artistique, plutôt que l'inverse.",
    "tools": "Canva, Suite Google"
},
{
    "id": "infographie-biodiversite-de-la-roche-jagu",
    "title": "La biodiversité de la Roche-Jagu en infographie",
    "subtitle": "Biodiversité",
    "image": "media/projets/infographie.webp",
    "summary": "Une infographie grand public sur la biodiversité des marais de la Roche-Jagu.",
    "category": "design",
    "description": "Après l'intervention d'un scientifique spécialiste de la préservation de la nature, je devais rendre ses données sur les marais littoraux de la Roche-Jagu compréhensibles par tout le monde. J'ai trié et hiérarchisé beaucoup d'informations techniques, puis je les ai mises en illustrations vectorielles sur Affinity.",
    "bilan": "J'ai appris à faire passer un contenu scientifique sans le trahir ni le noyer sous les détails.",
    "tools": "Affinity, Illustrator, Photoshop"
},
{
    "id": "strategie-marketing-promotion-dune-ville",
    "title": "Promouvoir une ville",
    "subtitle": "Marketing territorial · Cavan",
    "image": "media/projets/affiche_cavan.webp",
    "summary": "Un projet de marketing territorial sur une vraie commune : Cavan.",
    "category": "com",
    "description": "On a travaillé sur la ville de Cavan. Après une visite sur place et des recherches sur son histoire, on a fait un audit de sa communication (avec une matrice SWOT). Ensuite on a imaginé un événement pour attirer des touristes et mettre en avant le patrimoine local, et on l'a présenté au maire.",
    "bilan": "Notre plan d'action a été validé par les élus. J'ai appris à repérer ce qu'une commune a d'intéressant et à le défendre à l'oral devant de vrais décideurs.",
    "tools": "Suite Google, Canva"
},
{
    "id": "audit-de-marque-diagnostic-digital",
    "title": "Audit digital d'une marque",
    "subtitle": "Diagnostic UX",
    "image": "media/projets/audit_marque.webp",
    "summary": "L'audit du site vitrine de l'entreprise Édicolor.",
    "category": "com",
    "description": "J'ai passé au crible le site vitrine d'Édicolor pour relever et classer toutes les erreurs : bugs, problèmes d'ergonomie, défauts d'accessibilité. En comparant avec leurs concurrents directs, on a écrit des recommandations classées par priorité.",
    "bilan": "Le rendu est un tableau d'audit qu'on peut suivre point par point. Depuis, je repère beaucoup plus vite ce qui bloque sur une interface.",
    "tools": "Suite Google, Canva"
},
{
    "id": "simulation-dentreprise-serious-game",
    "title": "Simulation d'entreprise en serious game",
    "subtitle": "Simulation · équipe de cinq",
    "image": "media/projets/serious_game_battimix.webp",
    "summary": "Trois jours de simulation d'entreprise, en équipe de cinq.",
    "category": "com",
    "description": "Pendant un séminaire de trois jours, on gérait en équipe de cinq le lancement d'un produit dans un logiciel de simulation, face à d'autres équipes. Il fallait gérer le marketing, les stocks et les investissements, et changer de stratégie selon ce que faisaient les concurrents et le marché.",
    "bilan": "Notre équipe a fini en tête des ventes. J'en retiens qu'une idée créative ne tient que si les chiffres suivent.",
    "tools": "Affinity, Figma, Suite Google, Paint.net"
},
{
    "id": "creation-daffiche-a-lwest-fest",
    "title": "L'affiche du A L'West Fest",
    "subtitle": "Design print",
    "image": "media/projets/affiche_alwestfest.webp",
    "summary": "L'affiche d'un festival étudiant.",
    "category": "design",
    "description": "Je devais créer le visuel principal d'un festival étudiant : une affiche qui attire l'œil des étudiants et colle à l'esprit de l'événement. J'ai mélangé mes propres photos, des illustrations numériques et un gros travail sur la typo, jusqu'à préparer le fichier pour l'imprimeur.",
    "bilan": "L'affiche a servi de base à toute la communication du festival. J'ai appris à garder une idée graphique forte jusqu'au fichier final, sans la perdre en route.",
    "tools": "Photoshop, Illustrator, Krita"
},
{
    "id": "engagement-associatif-maison-des-lyceens",
    "title": "Maison des lycéens",
    "subtitle": "Événements associatifs",
    "image": "media/projets/mdl.webp",
    "summary": "Bénévole à la Maison des lycéens : le foyer, les événements et la Course contre la faim.",
    "category": "com",
    "description": "Au lycée, j'étais bénévole à la Maison des lycéens. Je m'occupais de la logistique du foyer et j'organisais des événements qui réunissaient beaucoup d'élèves. On a aussi travaillé avec des associations extérieures, par exemple pour la Course contre la faim : affiches, coordination des équipes et logistique sur place.",
    "bilan": "Des événements caritatifs qui ont marché. C'est là que j'ai appris à prendre des responsabilités et à travailler en groupe.",
    "tools": "Canva, Suite Google, Krita"
},
{
    "id": "experience-freelance-prestation",
    "title": "Builds Minecraft en freelance",
    "subtitle": "Builder Minecraft",
    "image": "media/projets/builds.webp",
    "summary": "Mon activité de builder Minecraft en freelance, à côté de mes études, pour des créateurs de contenu et des serveurs.",
    "category": "design",
    "description": "À côté de mes études, je travaille en freelance pour de gros créateurs de contenu et des administrateurs de serveurs. On me donne un brief, souvent une histoire ou une idée de jeu, et je le transforme en décor jouable sur Minecraft. Je gère aussi tout le reste : négociation, relation client, devis et factures.",
    "bilan": "Mes décors apparaissent dans des vidéos qui cumulent des millions de vues, et j'en suis fier. Travailler à mon compte m'a fait un réseau et m'a appris à gérer des clients.",
    "tools": "Notion, Blockbench"
},
{
    "id": "post-production-montage-strategie-video",
    "title": "Montage et stratégie vidéo",
    "subtitle": "Scripting & montage",
    "image": "media/projets/montagevideo.webp",
    "summary": "Scripting et montage dans l'équipe de post-production d'un gros vidéaste.",
    "category": "audiovisuel",
    "description": "Mon travail de level design a été remarqué, et on m'a proposé de rejoindre l'équipe de post-production d'un gros vidéaste. Je ne fais pas que monter sur DaVinci Resolve : je fais des recherches, j'écris la trame (scripting), je découpe les séquences et je travaille le rythme pour que le public reste jusqu'au bout.",
    "bilan": "C'est le projet qui ressemble le plus à ce que je veux faire. Il m'a montré que le montage commence bien avant d'ouvrir le logiciel : d'abord on décide ce qu'on veut dire.",
    "tools": "Notion, DaVinci Resolve, OBS"
},
{
    "id": "gestion-devenement-en-ligne",
    "title": "Organiser un événement en ligne",
    "subtitle": "Plus de 100 joueurs",
    "image": "media/projets/events.webp",
    "summary": "J'aide à organiser des événements en ligne de créateurs comme FuzeIII ou Lubo, avec plus de 100 joueurs en même temps.",
    "category": "com",
    "description": "J'aide à organiser des événements en ligne de créateurs comme FuzeIII ou Lubo, avec plus d'une centaine de joueurs connectés en même temps. Je construis le terrain de jeu, mais je coordonne aussi les équipes techniques, je modère la communauté sur Discord, je règle les bugs en direct et je m'assure que les meilleurs moments sont bien enregistrés pour la vidéo.",
    "bilan": "Avec 100 joueurs en direct, il y a toujours un imprévu. J'ai appris qu'un bon événement tient surtout à l'organisation et à la communication entre les équipes.",
    "tools": "OBS, Suite Google"
},
{
    "id": "doublage-amateur-interpretation-mixage",
    "title": "Doublage amateur",
    "subtitle": "Voix & mixage",
    "image": "media/projets/doublage.webp",
    "summary": "Je prête ma voix à des projets amateurs : animations et fictions sonores.",
    "category": "audiovisuel",
    "description": "Je fais du doublage amateur pour des animations et des fictions sonores. Il ne suffit pas de lire le texte : il faut comprendre ce que ressent le personnage pour que ça sonne juste. Ensuite je nettoie, égalise et mixe mes pistes pour qu'elles collent à l'image et au reste du son.",
    "bilan": "Jouer des émotions différentes m'aide à me mettre à la place des autres, et ça me sert aussi quand je pense aux joueurs ou aux utilisateurs.",
    "tools": "Audacity, DaVinci Resolve"
}
];

const projectEntriesEn = [
{
        "id": "creation-logos",
        "title": "Logos for Kaïros and my RL monogram",
        "subtitle": "Visual identity · Figma",
        "image": "media/projets/logos.webp",
        "images": [
            "media/projets/logos.webp",
            "media/projets/logos-2.webp",
            "media/projets/logos-3.webp"
        ],
        "category": "design",
        "summary": "A mascot logo built into a full set of colours and versions, plus my own monogram.",
        "description": "For Kaïros, I drew a mascot logo: a half-asleep cat head crossed by stencil lettering. I built it in four colours, in positive and negative, then as a split version (mascot above, name below) for formats where the compact logo becomes hard to read. I also designed my own angular RL monogram, with an animated SVG version I use to sign my presentations.",
        "bilan": "A logo is not a single image but a system: it has to work small, on light and dark backgrounds, and in several colours. Designing the variations from the start taught me to simplify shapes until they stay readable everywhere.",
        "tools": "Figma, Vector, Variations, Animated SVG"
    },
{
        "id": "diaporama-araki",
        "title": "Hirohiko Araki, a hand-coded slideshow",
        "subtitle": "BUT MMI year 2 · Information design",
        "image": "media/projets/araki.webp",
        "images": ["media/projets/araki-anim.mp4", "media/projets/araki-2.webp", "media/projets/araki-3.webp", "media/projets/araki-4.webp", "media/projets/araki-5.webp", "media/projets/araki-6.webp", "media/projets/araki-7.webp"],
        "category": "dev",
        "summary": "A hand-coded impress.js presentation on the career of manga artist Hirohiko Araki.",
        "description": "Instead of a regular slide deck, I coded a web presentation with impress.js about Hirohiko Araki, the author of JoJo's Bizarre Adventure: his first manga, the Joestar saga, his graphic signature (poses, colours, music references), then his bridges to the museum with Rohan at the Louvre and to fashion with Gucci. Each slide has its own art direction, with CSS-animated SVG logos and a custom zoom transition between the intro and the rest.",
        "bilan": "Coding a presentation means thinking like a website: layout, transition pacing, image weight. I learned to drive impress.js through its API to build my own transitions, and to animate SVGs to add motion without video.",
        "tools": "HTML, CSS, JavaScript, impress.js, Animated SVG",
        "links": [
            {
                "label": "Open the slideshow",
                "url": "media/diapo-araki/index.html"
            }
        ]
    },
{
    "id": "documentaire-pezh",
    "links": [{ "label": "Coline’s portfolio", "url": "https://fernandezcoline64-hub.github.io/" }],
    "title": "The Pezh, a documentary on a local currency",
    "subtitle": "R3.11 · team of three",
    "image": "media/projets/pezh.webp",
    "category": "audiovisuel",
    "summary": "A short documentary about the Pezh, the local currency of the Trégor area, and the people who keep it alive.",
    "description": "With Faten and Coline, we made a documentary about the Pezh, a complementary local currency. I wrote the statement of intent and contacted the interviewees, then we prepared the production file (scouting, equipment, image-rights releases), conducted and filmed interviews with users and shopkeepers, then edited the film to explain simply how the currency circulates and why it matters locally.",
    "bilan": "Documentary means working with reality: you cannot reshoot an interview. I learnt to prepare my questions, take care of framing and sound on location, then build a story in the edit from spontaneous speech.",
    "tools": "Premiere Pro, Interviews, Filming, Editing"
},
{
    "id": "montage-periado-off",
    "title": "YouTube editing",
    "subtitle": "Freelance · gaming videos",
    "image": "media/projets/periado-shawarma.webp",
    "category": "audiovisuel",
    "summary": "Editing gaming videos for YouTube creators.",
    "description": "I edit videos for YouTube creators, including Periado: horror and indie game sessions turned into well-paced videos. From gameplay and face-cam footage, I pick the best moments, build the story, set the pace of the cuts, and handle sound design and effects that back up the reactions, all the way to a final render ready to publish.",
    "bilan": "Editing for real channels means working for an audience that leaves within seconds: every cut has to serve retention. I'm learning to respect each creator's tone while bringing my own sense of rhythm.",
    "tools": "DaVinci Resolve, Sound design, Pacing & retention",
    "links": [
        {
            "label": "I worked in a haunted shawarma shop (FR)",
            "url": "https://youtu.be/wcCDzgFIQ1k"
        },
        {
            "label": "Impossible to beat this evolving monster (FR)",
            "url": "https://youtu.be/adwUqM1ikGI"
        }
    ]
},
{
    "id": "trema-identite-atelier",
    "links": [{ "label": "Coline’s portfolio", "url": "https://fernandezcoline64-hub.github.io/" }],
    "title": "A visual identity for Atelier Tréma",
    "subtitle": "Créa IUT · in progress",
    "image": "media/projets/trema.webp",
    "category": "design",
    "summary": "Designing the identity of an upcoming bike electrification workshop, for a real founder supported by Créa IUT.",
    "description": "Atelier Tréma is a business in incubation: converting existing bikes to electric, advising local councils on soft mobility and running repair workshops. As a pair, we are designing its identity from a creative brief written with the founder: values (ecological transition, second life for bikes, teaching), competitor analysis, private and public targets. I lead the hand-drawn logo research and its vectorisation, and I planned the project on a Gantt chart up to the launch planned for May 2027. We also filmed an interview with the founder in his workshop.",
    "bilan": "Work in progress. Working for a real client teaches me to ask the right questions, rephrase a brief and adapt an identity when the project changes (its geographic scope shifted along the way).",
    "tools": "Krita, Illustrator, Google Docs, Gantt"
},
{
    "id": "locfit-location-materiel",
    "title": "LocFit, sports gear rental",
    "subtitle": "SAE 3.01 · from idea to code",
    "image": "media/projets/locfit.webp",
    "images": ["media/projets/locfit.webp", "media/projets/locfit-2.webp", "media/projets/locfit-3.webp"],
    "category": "dev",
    "summary": "Designing and building, in a team of three, a full sports equipment rental website: features, infrastructure, art direction and development.",
    "description": "For the SAE 3.01, we came up with LocFit, a sports equipment rental website. We started from a blank page: defining the features (booking for a set period, registered or guest customers, paying on site or online, pick-up points), designing the infrastructure and database, creating the art direction and mockups (a “near you” home page, a pick-up point map, product pages with daily price and availability), then building the site on a shared repository with its documentation.",
    "bilan": "A complete end-to-end project in a team of three: turning an idea into a working site, splitting the work, merging code without breaking anyone else's, and explaining our choices individually in the final interview.",
    "tools": "Figma, HTML, CSS, JavaScript, GitHub"
},
{
    "id": "pub-oxxo",
    "links": [{ "label": "Coline’s portfolio", "url": "https://fernandezcoline64-hub.github.io/" }],
    "title": "An ad for OxxO",
    "subtitle": "Commercial · actor",
    "image": "media/projets/oxxo.webp",
    "video": "media/projets/oxxo.mp4",
    "images": ["media/projets/oxxo.webp", "media/projets/oxxo-2.webp", "media/projets/oxxo-3.webp", "media/projets/oxxo-4.webp"],
    "category": "audiovisuel",
    "summary": "Writing and shooting, as a team, a commercial for OxxO, a fictional brand we had created in an earlier project.",
    "description": "OxxO is a cordless electric whisk brand we invented in a communication strategy project. For this new project, we wrote and shot its commercial: pitch, script, storyboard, crew roles, shooting and editing. I act in it, and took part in writing and shooting.",
    "bilan": "Being in front of the camera taught me what shooting looks like from the other side: keeping the acting consistent across takes, hitting my marks for the frame and staying natural. A brand we created ourselves, carried all the way to video.",
    "tools": "DaVinci Resolve, Storyboard, Shooting"
},
{
    "id": "tregorcine-stop-motion",
    "title": "Trégor Cinéma's greetings in stop motion",
    "subtitle": "Animation · paper cut-out",
    "image": "media/projets/tregorcine.webp",
    "images": ["media/projets/tregorcine-anim.mp4", "media/projets/tregorcine.webp", "media/projets/tregorcine-2.webp", "media/projets/tregorcine-3.webp"],
    "category": "audiovisuel",
    "summary": "An animated 2027 greeting card in stop motion, made by three of us in paper cut-out.",
    "description": "With Matthias and Timéo, we made Trégor Cinéma's 2027 greeting card in stop motion. The concept: a film clapperboard opening the new year, with a paper cut-out character and ransom-note style lettering. We built the pieces, shot frame by frame, then edited the film and adapted it into a poster and a GIF for social media.",
    "bilan": "Stop motion takes huge patience: every second is built frame by frame. I learned to prepare a precise shot plan and keep the lighting constant from one frame to the next.",
    "tools": "Stop motion, Paper cut-out, Video editing"
},
{
    "id": "podcast-radio-lia-face-a-lart",
    "title": "AI vs. art, live on the radio",
    "subtitle": "Radio · live",
    "image": "media/projets/podcast.webp",
    "summary": "A live radio show we put together in class, about AI and art.",
    "category": "audiovisuel",
    "description": "In class, we built a live radio show from scratch. I was the main host: I ran a debate between four guests about AI in art. The hardest part was the clock: I had to share out speaking time and end the segment right on time without the discussion feeling choppy.",
    "bilan": "I learned to write a text meant to be read out loud, to handle stress on air and to keep my speaking time to the second.",
    "tools": "Audacity, DaVinci Resolve, Google Workspace"
},
{
    "id": "site-web-pokedex",
    "title": "Pokédex website",
    "subtitle": "Responsive with Bulma",
    "image": "media/projets/pokedex.webp",
    "summary": "A three-page responsive Pokédex site built with the Bulma CSS framework.",
    "category": "dev",
    "description": "The goal was a full three-page site (home, collection, detail page) using Bulma as much as possible. Before coding, I made the mockups in Figma, mobile first.",
    "bilan": "It was my first time in Figma, starting from zero. I also saw what a CSS framework brings: you go faster and the code stays tidy.",
    "tools": "Figma, HTML, CSS, JavaScript, VS Code, Canva"
},
{
    "id": "court-metrage-last-night",
    "title": "Last Night, a short film",
    "subtitle": "Road safety",
    "image": "media/projets/lastnight.webp",
    "summary": "A short film about road safety, from writing to colour grading.",
    "category": "audiovisuel",
    "description": "We had to make a short film about road safety, a topic where it's easy to fall into clichés. I wrote the script, acted in it and edited it. We were shooting with pro gear, so the image and the story had to keep up.",
    "bilan": "I saw how much there is to handle on a shoot, and how much the pace of the edit changes the way the message lands.",
    "tools": "Google Workspace, DaVinci Resolve",
    "links": [
        {
            "label": "Watch the short film",
            "url": "https://youtu.be/9P1kuXZJHTs"
        }
    ]
},
{
    "id": "audit-festival-mmi",
    "title": "Auditing the MMI Festival",
    "subtitle": "Communication · festival",
    "image": "media/projets/audit_alwestfest.webp",
    "summary": "The communication strategy for a student festival, built from scratch.",
    "category": "com",
    "description": "We had to build the communication for a student festival from scratch. First we looked at the audiences and what the event needed to say, then created a visual identity we could adapt: brand guidelines and a poster. We also wrote the press material and reached out to real sponsors.",
    "bilan": "We handed in a full communication kit, print and digital. It taught me to start from the analysis to pick an art direction, not the other way round.",
    "tools": "Canva, Google Workspace"
},
{
    "id": "infographie-biodiversite-de-la-roche-jagu",
    "title": "La Roche-Jagu's biodiversity as an infographic",
    "subtitle": "Biodiversity",
    "image": "media/projets/infographie.webp",
    "summary": "A public infographic about the biodiversity of the Roche-Jagu marshes.",
    "category": "design",
    "description": "After a talk by a scientist who works on nature conservation, I had to make his data on the Roche-Jagu coastal marshes understandable for everyone. I sorted and ranked a lot of technical information, then turned it into vector illustrations in Affinity.",
    "bilan": "I learned to get scientific content across without distorting it or burying it in detail.",
    "tools": "Affinity, Illustrator, Photoshop"
},
{
    "id": "strategie-marketing-promotion-dune-ville",
    "title": "Promoting a town",
    "subtitle": "Place marketing · Cavan",
    "image": "media/projets/affiche_cavan.webp",
    "summary": "A place marketing project about a real town: Cavan.",
    "category": "com",
    "description": "We worked on the town of Cavan. After a visit and some research into its history, we audited its communication (with a SWOT matrix). Then we came up with an event to bring in tourists and show off the local heritage, and pitched it to the mayor.",
    "bilan": "Our action plan was approved by the local council. I learned to spot what makes a town interesting and to defend it out loud in front of real decision-makers.",
    "tools": "Google Workspace, Canva"
},
{
    "id": "audit-de-marque-diagnostic-digital",
    "title": "A brand's digital audit",
    "subtitle": "UX review",
    "image": "media/projets/audit_marque.webp",
    "summary": "An audit of Édicolor's company website.",
    "category": "com",
    "description": "I went through Édicolor's website to find and sort every problem: bugs, usability issues, accessibility flaws. By comparing it with their direct competitors, we wrote recommendations ranked by priority.",
    "bilan": "The result is an audit table you can follow point by point. Since then, I spot what gets in the way on an interface much faster.",
    "tools": "Google Workspace, Canva"
},
{
    "id": "simulation-dentreprise-serious-game",
    "title": "Business simulation serious game",
    "subtitle": "Simulation · team of five",
    "image": "media/projets/serious_game_battimix.webp",
    "summary": "Three days of business simulation, in a team of five.",
    "category": "com",
    "description": "During a three-day seminar, our team of five ran a product launch in a simulation software, against other teams. We had to handle marketing, stock and investments, and change strategy depending on what the competitors and the market did.",
    "bilan": "Our team finished first in sales. What I took away: a creative idea only holds up if the numbers do too.",
    "tools": "Affinity, Figma, Google Workspace, Paint.net"
},
{
    "id": "creation-daffiche-a-lwest-fest",
    "title": "The A L'West Fest poster",
    "subtitle": "Print design",
    "image": "media/projets/affiche_alwestfest.webp",
    "summary": "The poster for a student festival.",
    "category": "design",
    "description": "I had to create the main visual for a student festival: a poster that catches students' eyes and fits the spirit of the event. I mixed my own photos, digital illustrations and a lot of typography work, all the way to preparing the file for the printer.",
    "bilan": "The poster became the base for all of the festival's communication. I learned to keep a strong graphic idea intact all the way to the final file.",
    "tools": "Photoshop, Illustrator, Krita"
},
{
    "id": "engagement-associatif-maison-des-lyceens",
    "title": "High school student union",
    "subtitle": "Student events",
    "image": "media/projets/mdl.webp",
    "summary": "Volunteering at the student union: the common room, events and the Race Against Hunger.",
    "category": "com",
    "description": "In high school, I volunteered at the student union. I ran the logistics of the common room and organised events that brought lots of students together. We also worked with outside charities, for example on the Race Against Hunger: posters, team coordination and on-site logistics.",
    "bilan": "Charity events that worked. That's where I learned to take on responsibility and to work in a group.",
    "tools": "Canva, Google Workspace, Krita"
},
{
    "id": "experience-freelance-prestation",
    "title": "Freelance Minecraft builds",
    "subtitle": "Minecraft builder",
    "image": "media/projets/builds.webp",
    "summary": "My freelance Minecraft building work, alongside my studies, for content creators and servers.",
    "category": "design",
    "description": "Alongside my studies, I work freelance for big content creators and server admins. I get a brief, often a story or a game idea, and turn it into a playable set in Minecraft. I also handle everything else: negotiation, client contact, quotes and invoices.",
    "bilan": "My sets show up in videos with millions of views, and I'm proud of that. Working for myself has given me a network and taught me how to deal with clients.",
    "tools": "Notion, Blockbench"
},
{
    "id": "post-production-montage-strategie-video",
    "title": "Video editing and strategy",
    "subtitle": "Scripting & editing",
    "image": "media/projets/montagevideo.webp",
    "summary": "Scripting and editing in the post-production team of a big content creator.",
    "category": "audiovisuel",
    "description": "My level design work got noticed, and I was asked to join the post-production team of a big content creator. I don't just edit in DaVinci Resolve: I do research, write the outline (scripting), cut the sequences and work on the pace so viewers stay until the end.",
    "bilan": "It's the project closest to what I want to do. It showed me that editing starts long before you open the software: first you decide what you want to say.",
    "tools": "Notion, DaVinci Resolve, OBS"
},
{
    "id": "gestion-devenement-en-ligne",
    "title": "Running an online event",
    "subtitle": "100+ players",
    "image": "media/projets/events.webp",
    "summary": "I help run online events for creators like FuzeIII or Lubo, with over 100 players at once.",
    "category": "com",
    "description": "I help run online events for creators like FuzeIII or Lubo, with over a hundred players connected at the same time. I build the playing field, but I also coordinate the tech teams, moderate the community on Discord, fix bugs live and make sure the best moments get recorded for the video.",
    "bilan": "With 100 players live, something always goes wrong. I learned that a good event mostly comes down to organisation and communication between the teams.",
    "tools": "OBS, Google Workspace"
},
{
    "id": "doublage-amateur-interpretation-mixage",
    "title": "Amateur voice acting",
    "subtitle": "Voice & mixing",
    "image": "media/projets/doublage.webp",
    "summary": "I lend my voice to amateur projects: animations and audio dramas.",
    "category": "audiovisuel",
    "description": "I do amateur voice acting for animations and audio dramas. Reading the lines isn't enough: you have to understand what the character feels so it sounds right. Then I clean, EQ and mix my tracks so they sit well with the picture and the rest of the sound.",
    "bilan": "Playing different emotions helps me put myself in other people's shoes, and that helps when I think about players or users too.",
    "tools": "Audacity, DaVinci Resolve"
}
];


window.PROJECTS = { fr: projectEntriesFr, en: projectEntriesEn };
