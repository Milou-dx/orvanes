# Orvanes

Site vitrine d'Orvanes, services informatiques pour particuliers et entreprises : dépannage, montage PC, Wi-Fi et réseau, sauvegarde, forfait de maintenance, web et automatisation.

- Une page d'accueil racontée au défilement (scène 3D), plus les mentions légales, la confidentialité et une page 404.
- Site statique Astro. Aucun compte, aucun formulaire, aucun cookie de mesure : le contact passe par mail.
- Tous les textes, services, offres et prix sont dans `src/contenu.js`. Chaque service a ses prix (`tarifs`) et un prix d'entrée (`des`) ; `npm test` refuse un service sans prix.
- Services limités à ce que Diamilou pratique (sources : portfolio `Milou-dx/Refonte-portfolio`). Pas de plateforme de tickets, d'espace client, de supervision ni d'astreinte : la demande passe par mail. Ne pas citer les outils de son employeur.
- La mise en page et le rythme s'inspirent de premotio.com ; le code, le logo et les textes sont originaux, les photos viennent d'Unsplash.

## À remplir avant la mise en ligne

- L'adresse de contact `general@orvanes.tech` (`societe.mail`) : vérifier qu'elle reçoit bien.
- Les champs `[à compléter]` des mentions légales et de la confidentialité.
- Les prix affichés (à confirmer par Diamilou), le logo définitif et la vérification du nom à l'INPI.
