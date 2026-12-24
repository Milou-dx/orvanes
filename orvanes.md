# Orvanes

Site vitrine d'Orvanes, services informatiques pour particuliers et entreprises : dépannage, montage PC, Wi-Fi et réseau, forfait de maintenance. Pas de création de sites ni de développement : Diamilou ne vend pas ça.

- Une page d'accueil racontée au défilement (scène 3D), plus les mentions légales, la confidentialité et une page 404.
- Site statique Astro. Aucun compte, aucun formulaire, aucun cookie de mesure : le contact passe par mail.
- Tous les textes, services, offres et prix sont dans `src/contenu.js`. Chaque service a ses prix (`tarifs`) et un prix d'entrée (`des`) ; chaque service explique aussi quand écrire (`quand`) et ce qui est fait (`fait`) ; `photo` est son image dans `public/services/` (`npm run photos`) ; `npm test` refuse un service sans prix ou sans explication.
- Services limités à ce que Diamilou pratique (sources : portfolio `Milou-dx/Refonte-portfolio`). Pas de plateforme de tickets, d'espace client, de supervision, d'astreinte, de câblage dans les murs, de récupération de disque en panne ni de sauvegarde : la demande passe par mail. Ne pas citer les outils de son employeur.
- La mise en page et le rythme s'inspirent de premotio.com ; le code, le logo et les textes sont originaux, les photos viennent d'Unsplash. Le MacBook et l'iPhone 18 Pro de la scène « À distance » sont modélisés ici aux cotes publiées par Apple et calculés avec Blender (`scripts/appareils.sh`, qui refait `public/modeles/` et `src/js/coins.json`), sans fichier Apple ni logo.

## À remplir avant la mise en ligne

- L'adresse de contact `general@orvanes.tech` (`societe.mail`) : vérifier qu'elle reçoit bien.
- Les champs `[à compléter]` des mentions légales et de la confidentialité.
- Les prix affichés (à confirmer par Diamilou), le logo définitif et la vérification du nom à l'INPI.
