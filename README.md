# Mbote Brazza

**Le Congo à portée de clic.** Site statique réalisé pour BISO TECH.

## Ce qui est livré

Le projet contient les pages `index.html`, `sites.html`, `site.html`, `infos-pratiques.html`, `a-propos.html` et `404.html`, un système de données centralisé dans `data/sites.json`, les interactions vanilla dans `js/`, et une feuille de style responsive dans `styles.css`. L’interface est conçue pour rester légère, accessible et hébergeable telle quelle sur Netlify, GitHub Pages ou Cloudflare Pages.

Le fichier `data/sites.json` contient les lieux touristiques et de sortie, répartis dans cinq catégories. L’accueil présente Brazzaville, Pointe-Noire, Oyo et Ouesso dans un carrousel éditorial. Le filtre `sites.html?ville=...` n’utilise une ville que si le champ `ville` existe réellement dans le JSON ; dans l’état actuel, les destinations sont signalées « Contenu bientôt disponible » sans attribution déduite.

## Lancer en local

Le navigateur bloque `fetch` sur les fichiers ouverts directement en `file://`. Depuis la racine du projet :

```bash
npx serve -l 3000 .
```

Puis ouvrir `http://localhost:3000`. Si `npx` demande confirmation pour télécharger `serve`, accepter. Aucun framework ni étape de build n’est nécessaire.

## Structure des données

Le fichier doit rester conforme à cette forme :

```json
{
  "categories": [{ "id": "nature", "nom": "Nature" }],
  "sites": [{
    "id": "exemple",
    "nom": "Nom officiel",
    "categorie": "nature",
    "type": "Type",
    "description": "Description en français",
    "adresse": "Adresse",
    "horaires": "Horaires",
    "budget": "Information budget",
    "niveau": "Gratuit",
    "site_web": "",
    "contact": "",
    "photo": "",
    "ville": "",
    "departement": "",
    "region": "",
    "adresse_provisoire": false,
    "horaires_provisoires": false
  }]
}
```

Toutes les images de lieux utilisées par le site sont locales dans `assets/`, sous forme d’illustrations SVG par catégorie. Le fond vidéo du hero est également local dans `assets/hero-brazzaville.mp4`; aucun visuel distant n’est chargé. Les visuels de destination sont explicitement des illustrations graphiques tant qu’aucune photographie documentaire validée n’est disponible.

## À compléter avant publication éditoriale

Remplacer progressivement les illustrations SVG par des photos locales validées si BISO TECH en dispose, puis compléter les horaires, adresses et coordonnées vérifiés. Relire les contenus marqués `[À VALIDER]` dans `infos-pratiques.html` et remplacer les contacts placeholders de `a-propos.html` par les liens WhatsApp et email de BISO TECH.

## Hébergement

Le dépôt est prêt pour un hébergement statique. Sur Netlify, utiliser la racine comme dossier de publication et la commande `true`, ou laisser `netlify.toml` appliquer la configuration. Sur GitHub Pages ou Cloudflare Pages, publier la racine du projet sans commande de build.
# Mbote-Congo
