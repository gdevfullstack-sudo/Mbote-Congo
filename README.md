# Mboté Congo — Projet scolaire

Ensemble de trois sites statiques réalisés en **HTML, CSS et JavaScript pur** (sans framework frontend) :

- **Mboté Congo** (`/`) — Portail touristique présentant les destinations et sites de la République du Congo (`index.html`, `sites.html`, `site.html`, `infos-pratiques.html`, `a-propos.html`, `404.html`).
- **Congo Stay** (`/congo-stay/`) — Plateforme d’hébergement (hôtels, auberges, lodges et maisons d’hôtes à Brazzaville, Pointe-Noire, Oyo et Ouesso) avec suivi des demandes dans **Mes réservations**.
- **CongoTrip** (`/congo-trip/`) — Plateforme de voyage (bus et avion) avec formulaire étape par étape et génération de billet / reçu électronique fictif imprimable dans **Mes billets**.

## Lancer en local

Les pages chargent leurs données JSON locales via `fetch`, il suffit donc d’un petit serveur local depuis la racine du projet :

```bash
node server.js
```

Puis ouvrir :
- `http://localhost:3000/` (Mboté Congo)
- `http://localhost:3000/congo-stay/` (Congo Stay)
- `http://localhost:3000/congo-trip/` (CongoTrip)
