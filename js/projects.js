// Données des projets (FR / EN)
const projectEntriesFr = [
{
        "id": "creation-logos",
        "title": "Création de logos : Kaïros et monogramme RL",
        "subtitle": "Identité visuelle · Figma",
        "image": "media/photos/logos.webp",
        "images": [
            "media/photos/logos.webp",
            "media/photos/logos-2.webp",
            "media/photos/logos-3.webp"
        ],
        "category": "design",
        "summary": "Un logo mascotte décliné en couleurs et en versions, et mon propre monogramme.",
        "description": "Pour Kaïros, j'ai dessiné un logo mascotte : une tête de chat aux yeux mi-clos, avec un lettrage pochoir qui la traverse. Je l'ai décliné en quatre couleurs, en positif et en négatif, puis en version dégroupée (mascotte au-dessus, nom en dessous) pour les formats où le logo compact devient illisible. J'ai aussi créé mon monogramme RL, aux formes anguleuses, avec une version animée en SVG que j'utilise pour signer mes présentations.",
        "bilan": "Un logo n'est pas une image unique mais un système : il doit tenir en petit, sur fond clair comme sur fond foncé, et dans plusieurs couleurs. Travailler les déclinaisons dès le départ m'a appris à simplifier les formes jusqu'à ce qu'elles restent lisibles partout.",
        "tools": "Figma, Vectoriel, Déclinaisons, SVG animé"
    },
{
        "id": "diaporama-araki",
        "title": "Diaporama interactif : l'histoire d'Hirohiko Araki",
        "subtitle": "BUT MMI 2 · Traitement de l'information",
        "image": "media/photos/araki.webp",
        "images": [
            "media/photos/araki.webp",
            "media/photos/araki-2.webp",
            "media/photos/araki-3.webp",
            "media/photos/araki-4.webp"
        ],
        "category": "dev",
        "summary": "Une présentation codée à la main avec impress.js sur le parcours du mangaka Hirohiko Araki.",
        "description": "Plutôt qu'un diaporama classique, j'ai codé une présentation web avec impress.js qui retrace le parcours d'Hirohiko Araki, l'auteur de JoJo's Bizarre Adventure : ses premiers mangas, la saga des Joestar, sa signature graphique (poses, couleurs, références musicales), puis ses ponts vers le musée avec Rohan au Louvre et vers la mode avec Gucci. Chaque slide a sa propre direction artistique, avec des logos SVG animés en CSS et une transition de zoom sur mesure entre l'intro et la suite.",
        "bilan": "Coder une présentation oblige à penser comme un site : mise en page, rythme des transitions, poids des images. J'ai appris à piloter impress.js par son API pour créer mes propres transitions, et à animer des SVG pour donner du mouvement sans vidéo.",
        "tools": "HTML, CSS, JavaScript, impress.js, SVG animé",
        "links": [
            {
                "label": "Voir le diaporama",
                "url": "slides/araki/index.html"
            }
        ]
    },
{
    "id": "documentaire-pezh",
    "title": "Documentaire : le Pezh, une monnaie qui circule",
    "subtitle": "R3.11 · en trio",
    "image": "media/photos/pezh.webp",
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
    "image": "media/photos/periado-shawarma.webp",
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
    "title": "Identité visuelle : Atelier Tréma",
    "subtitle": "Créa IUT · en cours",
    "image": "media/photos/trema.webp",
    "category": "design",
    "summary": "Création de l'identité d'un futur atelier d'électrification de vélos, pour un vrai porteur de projet accompagné par Créa IUT.",
    "description": "Atelier Tréma est un projet d'entreprise en incubation : électrifier des vélos existants, conseiller les collectivités sur les mobilités douces et animer des ateliers de mécanique. En binôme, nous concevons son identité à partir d'un brief créatif réalisé avec le porteur : valeurs (transition écologique, seconde vie des vélos, pédagogie), analyse de la concurrence, cibles particuliers et collectivités. Je mène les recherches de logo à la main, puis leur vectorisation, et j'ai planifié le projet sur un diagramme de Gantt jusqu'au lancement prévu en mai 2027. Nous avons aussi tourné une interview du porteur dans son atelier.",
    "bilan": "Projet en cours. Travailler pour un client réel m'apprend à poser les bonnes questions, à reformuler un brief et à faire évoluer une identité quand le projet change (le périmètre géographique a bougé en cours de route).",
    "tools": "Krita, Illustrator, Google Docs, Gantt"
},
{
    "id": "locfit-location-materiel",
    "title": "LocFit : site de location de matériel de sport",
    "subtitle": "SAE 3.01 · de l'idée au code",
    "image": "media/photos/locfit.webp",
    "images": ["media/photos/locfit.webp", "media/photos/locfit-2.webp", "media/photos/locfit-3.webp"],
    "category": "dev",
    "summary": "Conception complète, en équipe de trois, d'un site de location de matériel de sport : fonctionnalités, infrastructure, direction artistique et développement.",
    "description": "Pour la SAE 3.01, nous avons imaginé LocFit, un site de location de matériel de sport. Nous sommes partis d'une page blanche : définir les fonctionnalités (réservation pour une durée donnée, client connu ou non, paiement sur place ou en ligne, points de retrait), concevoir l'infrastructure et la base de données, créer la direction artistique et les maquettes (accueil « près de chez vous », carte des points de retrait, fiches produit avec prix par jour et disponibilité), puis développer le site sur un dépôt commun avec sa documentation.",
    "bilan": "Un projet complet de bout en bout, en équipe de trois : passer d'une idée à un site qui fonctionne, répartir le travail, fusionner le code sans casser celui des autres et expliquer individuellement nos choix lors de l'entretien final.",
    "tools": "Figma, HTML, CSS, JavaScript, GitHub"
},
{
    "id": "pub-oxxo",
    "title": "Publicité OxxO : écriture, tournage, jeu",
    "subtitle": "Spot pub · acteur",
    "image": "media/photos/oxxo.webp",
    "images": ["media/photos/oxxo.webp", "media/photos/oxxo-2.webp", "media/photos/oxxo-3.webp", "media/photos/oxxo-4.webp"],
    "category": "audiovisuel",
    "summary": "Écriture et tournage en équipe d'une publicité pour OxxO, une marque imaginaire que nous avions créée lors d'un projet précédent.",
    "description": "OxxO est une marque de batteur électrique sans fil que nous avions inventée dans un projet de stratégie de communication. Pour ce nouveau projet, nous avons écrit puis tourné sa publicité : pitch, scénario, storyboard, répartition des rôles techniques, tournage et montage. J'y suis acteur, et j'ai participé à l'écriture et au tournage.",
    "bilan": "Passer devant la caméra m'a fait comprendre le tournage de l'autre côté : tenir un rythme de jeu sur plusieurs prises, se placer pour le cadre et rester naturel. Une marque qu'on a créée nous-mêmes, déclinée jusqu'à la vidéo.",
    "tools": "DaVinci Resolve, Storyboard, Tournage"
},
{
    "id": "tregorcine-stop-motion",
    "title": "Stop motion : vœux de Trégor Cinéma",
    "subtitle": "Animation · papier découpé",
    "image": "media/photos/tregorcine.webp",
    "images": ["media/photos/tregorcine-anim.mp4", "media/photos/tregorcine.webp", "media/photos/tregorcine-2.webp", "media/photos/tregorcine-3.webp"],
    "category": "audiovisuel",
    "summary": "Une carte de vœux animée en stop motion pour 2027, réalisée à trois en papier découpé.",
    "description": "Avec Matthias et Timéo, nous avons réalisé la carte de vœux 2027 de Trégor Cinéma en stop motion. Le concept : un clap de cinéma qui ouvre l'année, avec un personnage en papier découpé et un titrage façon lettres collées (« Un clap qui marque le début d'une nouvelle histoire… »). Fabrication des éléments, prise de vue image par image, puis montage et déclinaison en affiche et en GIF pour les réseaux.",
    "bilan": "Le stop motion demande une patience énorme : chaque seconde se construit image par image. J'ai appris à préparer un plan de tournage précis et à garder une lumière constante d'une prise à l'autre.",
    "tools": "Stop motion, Papier découpé, Montage vidéo"
},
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
    "summary": "Je participe à l'organisation d'événements en ligne de créateurs comme FuzeIII ou Lubo, qui rassemblent plus d'une centaine de joueurs simultanés.",
    "category": "com",
    "description": "Je participe à l'organisation d'événements en ligne de créateurs comme FuzeIII ou Lubo, et d'autres, qui rassemblent plus d'une centaine de joueurs simultanés. Je ne me contente pas de modéliser le terrain de jeu ; j'assure la coordination des équipes techniques, la modération de la communauté sur Discord, l'assistance en direct pour résoudre les bugs, et je veille à ce que chaque action spectaculaire soit parfaitement capturée pour la vidéo finale.",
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
        "id": "creation-logos",
        "title": "Logo design: Kaïros and RL monogram",
        "subtitle": "Visual identity · Figma",
        "image": "media/photos/logos.webp",
        "images": [
            "media/photos/logos.webp",
            "media/photos/logos-2.webp",
            "media/photos/logos-3.webp"
        ],
        "category": "design",
        "summary": "A mascot logo built into a full set of colours and versions, plus my own monogram.",
        "description": "For Kaïros, I drew a mascot logo: a half-asleep cat head crossed by stencil lettering. I built it in four colours, in positive and negative, then as a split version (mascot above, name below) for formats where the compact logo becomes hard to read. I also designed my own angular RL monogram, with an animated SVG version I use to sign my presentations.",
        "bilan": "A logo is not a single image but a system: it has to work small, on light and dark backgrounds, and in several colours. Designing the variations from the start taught me to simplify shapes until they stay readable everywhere.",
        "tools": "Figma, Vector, Variations, Animated SVG"
    },
{
        "id": "diaporama-araki",
        "title": "Interactive slideshow: the story of Hirohiko Araki",
        "subtitle": "BUT MMI year 2 · Information design",
        "image": "media/photos/araki.webp",
        "images": [
            "media/photos/araki.webp",
            "media/photos/araki-2.webp",
            "media/photos/araki-3.webp",
            "media/photos/araki-4.webp"
        ],
        "category": "dev",
        "summary": "A hand-coded impress.js presentation on the career of manga artist Hirohiko Araki.",
        "description": "Instead of a regular slide deck, I coded a web presentation with impress.js about Hirohiko Araki, the author of JoJo's Bizarre Adventure: his first manga, the Joestar saga, his graphic signature (poses, colours, music references), then his bridges to the museum with Rohan at the Louvre and to fashion with Gucci. Each slide has its own art direction, with CSS-animated SVG logos and a custom zoom transition between the intro and the rest.",
        "bilan": "Coding a presentation means thinking like a website: layout, transition pacing, image weight. I learned to drive impress.js through its API to build my own transitions, and to animate SVGs to add motion without video.",
        "tools": "HTML, CSS, JavaScript, impress.js, Animated SVG",
        "links": [
            {
                "label": "Open the slideshow",
                "url": "slides/araki/index.html"
            }
        ]
    },
{
    "id": "documentaire-pezh",
    "title": "Documentary: the Pezh, a currency that circulates",
    "subtitle": "R3.11 · team of three",
    "image": "media/photos/pezh.webp",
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
    "image": "media/photos/periado-shawarma.webp",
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
    "title": "Visual identity: Atelier Tréma",
    "subtitle": "Créa IUT · in progress",
    "image": "media/photos/trema.webp",
    "category": "design",
    "summary": "Designing the identity of an upcoming bike electrification workshop, for a real founder supported by Créa IUT.",
    "description": "Atelier Tréma is a business in incubation: converting existing bikes to electric, advising local councils on soft mobility and running repair workshops. As a pair, we are designing its identity from a creative brief written with the founder: values (ecological transition, second life for bikes, teaching), competitor analysis, private and public targets. I lead the hand-drawn logo research and its vectorisation, and I planned the project on a Gantt chart up to the launch planned for May 2027. We also filmed an interview with the founder in his workshop.",
    "bilan": "Work in progress. Working for a real client teaches me to ask the right questions, rephrase a brief and adapt an identity when the project changes (its geographic scope shifted along the way).",
    "tools": "Krita, Illustrator, Google Docs, Gantt"
},
{
    "id": "locfit-location-materiel",
    "title": "LocFit: sports equipment rental website",
    "subtitle": "SAE 3.01 · from idea to code",
    "image": "media/photos/locfit.webp",
    "images": ["media/photos/locfit.webp", "media/photos/locfit-2.webp", "media/photos/locfit-3.webp"],
    "category": "dev",
    "summary": "Designing and building, in a team of three, a full sports equipment rental website: features, infrastructure, art direction and development.",
    "description": "For the SAE 3.01, we came up with LocFit, a sports equipment rental website. We started from a blank page: defining the features (booking for a set period, registered or guest customers, paying on site or online, pick-up points), designing the infrastructure and database, creating the art direction and mockups (a “near you” home page, a pick-up point map, product pages with daily price and availability), then building the site on a shared repository with its documentation.",
    "bilan": "A complete end-to-end project in a team of three: turning an idea into a working site, splitting the work, merging code without breaking anyone else's, and explaining our choices individually in the final interview.",
    "tools": "Figma, HTML, CSS, JavaScript, GitHub"
},
{
    "id": "pub-oxxo",
    "title": "OxxO commercial: writing, shooting, acting",
    "subtitle": "Commercial · actor",
    "image": "media/photos/oxxo.webp",
    "images": ["media/photos/oxxo.webp", "media/photos/oxxo-2.webp", "media/photos/oxxo-3.webp", "media/photos/oxxo-4.webp"],
    "category": "audiovisuel",
    "summary": "Writing and shooting, as a team, a commercial for OxxO, a fictional brand we had created in an earlier project.",
    "description": "OxxO is a cordless electric whisk brand we invented in a communication strategy project. For this new project, we wrote and shot its commercial: pitch, script, storyboard, crew roles, shooting and editing. I act in it, and took part in writing and shooting.",
    "bilan": "Being in front of the camera taught me what shooting looks like from the other side: keeping the acting consistent across takes, hitting my marks for the frame and staying natural. A brand we created ourselves, carried all the way to video.",
    "tools": "DaVinci Resolve, Storyboard, Shooting"
},
{
    "id": "tregorcine-stop-motion",
    "title": "Stop motion: Trégor Cinéma greetings",
    "subtitle": "Animation · paper cut-out",
    "image": "media/photos/tregorcine.webp",
    "images": ["media/photos/tregorcine-anim.mp4", "media/photos/tregorcine.webp", "media/photos/tregorcine-2.webp", "media/photos/tregorcine-3.webp"],
    "category": "audiovisuel",
    "summary": "An animated 2027 greeting card in stop motion, made by three of us in paper cut-out.",
    "description": "With Matthias and Timéo, we made Trégor Cinéma's 2027 greeting card in stop motion. The concept: a film clapperboard opening the new year, with a paper cut-out character and ransom-note style lettering. We built the pieces, shot frame by frame, then edited the film and adapted it into a poster and a GIF for social media.",
    "bilan": "Stop motion takes huge patience: every second is built frame by frame. I learned to prepare a precise shot plan and keep the lighting constant from one frame to the next.",
    "tools": "Stop motion, Paper cut-out, Video editing"
},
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
    "summary": "I help organise online events for creators such as FuzeIII and Lubo, bringing together over a hundred players at once.",
    "category": "com",
    "description": "I help organise online events for creators such as FuzeIII, Lubo and others, bringing together over a hundred players at once. I don't just build the playing field; I coordinate the technical teams, moderate the community on Discord, provide live support to fix bugs, and make sure every spectacular moment is captured for the final video.",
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


window.PROJECTS = { fr: projectEntriesFr, en: projectEntriesEn };
