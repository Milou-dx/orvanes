# Travailler sur ce dépôt

- `npm install`, puis `npm run dev`. `npm run build` crée `dist/`, `npm test` teste ce dossier : construire avant de tester.
- `npm run photos` retélécharge les photos Unsplash de `public/affiches/` et `public/montage/` (liste dans `scripts/photos.mjs`). Vraies photos seulement : l'utilisateur a refusé la 3D et le dessin d'objets.
- Vitesse du récit : `RYTHME` dans `src/js/temps.js` (plus grand, plus lent) ; mouvements continus : facteur `.62` dans `src/js/scene.js`.
- Chaque push sur `seconde/awesome-edison-dt5r8y` met le site en ligne tout seul sur https://orvanes.tech (Workers Builds, Worker `orvanes`).

## Où est quoi

- `src/contenu.js` : tous les textes. Ne pas en écrire dans les pages, sauf les titres de scène.
- `src/js/temps.js` : à quel moment du défilement chaque scène entre et sort.
- `src/js/poses.js` : position des affiches, calcul pur, testé par `tests/unit.mjs`.
- `src/js/scene.js` : la 3D, chargée après la page. `src/js/accueil.js` : le défilement.
- `src/styles/tokens.css` : couleurs, tailles, espacements.

## Règles

- La page sans JavaScript doit rester lisible. `html.vif` ajoute le récit, `html.sans-3d` remplace la 3D par des images.
- Mouvement réduit et téléphone couché : page simple, sans récit.
- Animer seulement `transform`, `opacity` et `clip-path`. Dans la boucle, aucune lecture de mise en page.
- Une affiche ne saute jamais d'une image à l'autre : le test unitaire le vérifie.
- Les limites de largeur sont écrites dans les styles et dans `mesures` (`poses.js`) : les changer ensemble.
- Messages de commit en français : `Zone : ce qui change`. Pas de ligne d'attribution à une IA.
- Pas d'autre fichier `.md` ici : plans, audits et notes vont dans le coffre.
