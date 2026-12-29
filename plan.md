# Plan — Mbote Brazza

## Périmètre et hypothèse de données

Mbote Brazza est un site statique grand public, sans framework ni étape de build. Les pages chargent exclusivement `data/sites.json` via `fetch`. Le fichier annoncé dans le brief n’était pas présent dans les pièces reçues au démarrage ; le dépôt contient donc une structure JSON vide et l’interface traite proprement cette absence sans inventer de lieux. Dès que le vrai fichier est ajouté, les cartes, filtres et fiches se remplissent automatiquement.

## Design

### Trois pistes envisagées

- **Carnet de voyage tropical éditorial** — probabilité 0,07.
- **Minimalisme institutionnel chaleureux** — probabilité 0,04.
- **Signal vert urbain** — probabilité 0,08.

Piste retenue : **Carnet de voyage tropical éditorial**.

### Design Movement

Un éditorial de voyage contemporain : grands aplats crème, vert forêt profond, accents ocre et détails inspirés de la végétation et du relief de Brazzaville.

### Principes

1. Donner de l’air aux contenus : marges généreuses et sections rythmées.
2. Faire sentir la destination sans fabriquer de photographie : textures et formes CSS sobres, placeholders illustrés lorsque la donnée photo est vide.
3. Rendre l’exploration évidente : recherche, filtres, liens contextuels et CTA toujours lisibles.
4. Garder une interaction douce : uniquement transform/opacity, focus clavier visible et respect de `prefers-reduced-motion`.

### Philosophie couleur

Le vert principal porte l’identité congolaise et la confiance. Le vert forêt ancre les titres et le footer. Le crème évite l’aspect clinique et rappelle le papier d’un carnet. L’ocre sert de signal d’action et le jaune adouci de ponctuation, jamais de grande surface.

### Paradigme de mise en page

Une composition en bandes éditoriales asymétriques : hero pleine largeur, blocs d’introduction en duo, grilles de cartes respirées et CTA en ruban. Les cartes restent structurées mais ne sont pas enfermées dans une page uniformément centrée.

### Signatures visuelles

- Le pin-logo avec une feuille en son centre.
- Les « balises » ocre et jaunes sur les cartes et les métadonnées.
- Une texture de lignes topographiques dans le hero, réalisée en CSS sans image distante.

### Interaction et animation

Les boutons répondent par une compression légère. Les cartes se soulèvent de 6 px et décalent leur flèche au survol ou au focus. Le header devient crème et compact au scroll. Les sections apparaissent en fondu montant via `IntersectionObserver`, avec une version instantanée pour les personnes ayant réduit les animations. Le menu mobile utilise un panneau coulissant et un overlay. Les accordéons animent uniquement hauteur et opacité.

### Typographie

Poppins pour les titres, avec une échelle nette et compacte ; Inter pour les paragraphes, filtres et informations utilitaires. Les titres de hero sont courts, denses et accompagnés d’un texte d’introduction plus calme.

### Essence de marque

**Mbote Brazza, le carnet pratique qui rapproche Brazzaville de celles et ceux qui veulent la découvrir.** Chaleureuse, curieuse, fiable.

### Voix

La voix tutoie légèrement, va droit au but et préfère les invitations concrètes : « Découvre Brazza la Verte » et « Choisis une ambiance, puis laisse-toi guider. »

### Wordmark et logo

Le mot-symbole « Mbote Brazza » est composé d’un pin arrondi dont le centre contient une feuille, suivi d’un nom en Poppins semi-bold. Le pin devient aussi une petite balise de section.

### Couleur signature

Le vert principal `#009A44`, utilisé en touche identitaire et en lien direct avec le drapeau.

## Architecture

```text
/
├── index.html
├── sites.html
├── site.html
├── infos-pratiques.html
├── a-propos.html
├── 404.html
├── manus-routes.json
├── data/
│   └── sites.json
├── js/
│   ├── i18n.js       # dictionnaire FR/EN et sélecteur de langue
│   ├── app.js        # shell partagé, chargement des données, cartes, interactions
│   ├── home.js       # accueil
│   ├── sites.js      # recherche et filtres
│   ├── site.js       # fiche et données structurées
│   └── infos.js      # accordéons d’informations pratiques
├── styles.css
├── package.json
├── netlify.toml
├── README.md
├── TODO.md
└── plan.md
```

Chaque page reste directement ouvrable sur un hébergeur statique. Le lancement local utilise `npx serve -l 3000 .` afin de permettre le `fetch` JSON.

## Publication

Le projet est déclaré en publication statique sans build (`true`, sortie `.`). Une fois les fichiers créés, le site est vérifié par serveur local, diagnostics de langage et captures Preview en 360 px et 1280 px, puis enregistré sur le dépôt canonique et publié.
