# Portfolio · Lee-Loup Robert

Portfolio de Lee-Loup Robert, étudiant en BUT MMI à l'IUT de Lannion : game & level design, build Minecraft, montage vidéo, doublage, design et web.

**En ligne : [lucarytales.github.io/portfolio](https://lucarytales.github.io/portfolio/)** · version anglaise : [en.html](https://lucarytales.github.io/portfolio/en.html)

## Ce qu'on y trouve

- **22 projets** filtrables par catégorie (audiovisuel, design & jeu, web, stratégie & com), avec une fiche détaillée pour chacun et un diaporama d'images.
- **Un cube 3D interactif** à faire tourner à la souris (avec inertie), dont les faces mènent aux sections du site.
- **Une galerie** de builds Minecraft et de dessins, avec une trame de pixels qui apparaît sur les bords de l'écran.
- **Un jeu de la vie** en fond de la section contact : la souris sème des cellules, un clic lance des planeurs.
- **Le diaporama sur Hirohiko Araki**, codé avec impress.js, dans [`slides/araki/`](slides/araki/).

Le site est en français et en anglais, fonctionne sur mobile et respecte le réglage « réduire les animations » du système.

## Technique

Site statique, sans framework ni étape de build : HTML, CSS et JavaScript.

```
index.html, en.html   pages FR et EN
css/site.css          styles
js/projects.js        données des projets (FR et EN)
js/site.js            filtres, fiches projet, cube 3D, animations
js/fx.js              effets : jeu de la vie, trame de pixels, bandeaux d'outils
media/                images (WebP), icônes, CV
slides/araki/         diaporama impress.js
```

Icônes : [Material Symbols](https://fonts.google.com/icons) de Google.

## Lancer en local

Le site s'ouvre directement dans un navigateur, mais il vaut mieux passer par un petit serveur local :

```
python -m http.server 8765
```

puis ouvrir <http://localhost:8765>.

## Ajouter un projet

1. Ajouter l'entrée dans `js/projects.js`, dans `projectEntriesFr` et dans `projectEntriesEn`.
2. Ajouter son `id` dans la liste `ORDER` de `js/site.js` pour choisir sa place.
3. Pour plusieurs images, remplir le champ `images` : elles défilent en fondu. Une image animée dont le nom finit par `-anim` reste plus longtemps à l'écran.

## Crédits

Conception, design et code : Lee-Loup Robert.
