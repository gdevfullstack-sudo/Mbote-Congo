# TODO — Mbote Brazza

## Données et socle statique

- [x] Le site utilise HTML, CSS et JavaScript vanilla uniquement, sans framework ni étape de build, et reste hébergeable tel quel sur Netlify, GitHub Pages ou Cloudflare Pages.
- [x] Toutes les cartes, filtres et fiches lisent `data/sites.json` via `fetch`; le fichier conserve les structures `categories[]` et `sites[]` et aucun lieu n’est ajouté par le code.
- [x] Intégrer les 26 lieux de Brazzaville/Congo transmis dans le brief complémentaire, avec cinq catégories et budgets estimatifs.
- [x] Le README explique le lancement via `npx serve`, rappelle que `fetch` ne fonctionne pas en `file://` et documente le filtre destination.

## Expérience et accessibilité

- [x] Le site est mobile-first, léger, sémantique, navigable au clavier, avec contrastes, focus visible, alt text, dimensions d’image, `aria-label` et `prefers-reduced-motion`.
- [x] Le header, le menu burger mobile, les transitions, l’apparition au scroll, les cartes, les toasts, le bouton retour en haut et les états de chargement sont implémentés avec des animations sobres limitées à transform/opacity.
- [x] La navigation propose FR/EN pour les textes d’interface via `js/i18n.js`; le contenu des lieux reste en français.

## Pages

- [x] `index.html` est un portail national avec slogan, carrousel Brazzaville/Pointe-Noire/Oyo/Ouesso, destinations, catégories issues du JSON, sites phares, aperçu Sortir, informations pratiques, CTA final et footer.
- [x] `sites.html` contient recherche instantanée nom/type/ville, filtres de destination, catégorie et budget, compteur, grille, état vide et synchronisation `ville`/`cat`/`q`/`budget` dans l’URL.
- [x] `site.html?id=…` contient fil d’Ariane, hero photo ou placeholder, nom, type, budget, informations, description, Google Maps, partage/copie, mentions provisoires, lieux associés et erreur propre.
- [x] Les cartes de site affichent la ville du lieu (badge ville, ex. « Brazzaville », « Kintélé ») ; les cartes destinations de l’accueil associent chaque ville à son image visuelle.
- [x] `index.html` affiche une barre de partenaires hébergement (hôtels) défilante horizontalement, marquée [À VALIDER], avant le footer.
- [x] `infos-pratiques.html` contient les sept accordéons demandés ; chaque section comporte `[À VALIDER]` et aucun tarif ou numéro précis n’est inventé.
- [x] `a-propos.html` contient mission, présentation BISO TECH et contacts placeholders.
- [x] `404.html` contient un retour à l’accueil aux couleurs du site.

## SEO, données structurées et livraison

- [x] Chaque page possède title, meta description et Open Graph; les fiches injectent JSON-LD `TouristAttraction` lorsque les données sont disponibles.
- [x] Le bouton Itinéraire ouvre une recherche Google Maps avec nom et adresse encodés; aucune carte interactive n’est utilisée.
- [x] `manus-routes.json`, `netlify.toml`, `package.json` et `README.md` sont présents pour le Preview et l’hébergement statique.
- [x] Ajouter des illustrations SVG locales par catégorie et une vidéo MP4 locale en arrière-plan du hero.
- [ ] Remplacer progressivement les illustrations par des photos locales validées et confirmer les horaires/adresses avant une mise en production éditoriale.
