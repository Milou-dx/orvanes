// Tout ce qui se modifie sans toucher au code : textes, services, offres, coordonnées.

export const societe = {
  nom: 'Orvanes',
  // À VÉRIFIER avant la mise en ligne : cette boîte doit exister et être relevée.
  mail: 'general@orvanes.tech',
}

export const mailto = (sujet) => `mailto:${societe.mail}?subject=${encodeURIComponent(sujet)}`

export const menu = [
  ['Services', '#services'],
  ['Montage PC', '#montage'],
  ['Entreprises', '#entreprises'],
  ['Tarifs', '#offres'],
  ['Contact', '#contact'],
]

// Chaque service a son prix. `des` : le prix d'entrée, repris d'une ligne de `tarifs`. Vérifié par tests/unit.mjs.
// Prix proposés le 2026-12-23 d'après le marché, à confirmer par Diamilou.
export const particuliers = [
  { nom: 'Dépannage', detail: 'Votre PC rame, plante ou ne démarre plus. On cherche la panne et on vous dit si la réparation vaut le coup.', des: '35 €', action: 'Décrire ma panne',
    tarifs: [['Diagnostic', '35 €'], ['Aide à distance', '35 € / h'], ['Dépannage chez vous', '49 € / h'], ['Virus et logiciels indésirables retirés', '59 €'], ['Windows réinstallé', '79 €']] },
  { nom: 'Montage PC', detail: 'Pour jouer ou pour travailler. Vous validez la liste des pièces, on monte le PC et on le teste.', des: '99 €', action: 'Parler de mon PC',
    tarifs: [['Montage, Windows et tests', '99 €'], ['Avec watercooling', '129 €']] },
  { nom: 'Amélioration', detail: 'Avant de racheter un PC, voyez ce qu’un SSD ou un peu de mémoire peut faire pour le vôtre.', des: '39 €', action: 'Améliorer mon PC',
    tarifs: [['SSD ou mémoire ajoutés', '39 €'], ['Ancien disque copié sur le nouveau', '39 €'], ['Carte graphique remplacée', '39 €'], ['Nettoyage et pâte thermique', '59 €']] },
  { nom: 'Installation', detail: 'On branche, on règle, et on vérifie avec vous que tout marche avant de partir.', des: '49 €', action: 'Faire installer',
    tarifs: [['Imprimante', '49 €'], ['Box internet', '49 €'], ['Nouveau PC, avec vos anciens fichiers', '89 €']] },
  { nom: 'Wi-Fi maison', detail: 'On repère les pièces où ça ne capte pas, puis on règle la box, on pose un répéteur ou on tire un câble.', des: '59 €', action: 'Améliorer mon Wi-Fi',
    tarifs: [['Box et Wi-Fi réglés', '59 €'], ['Répéteur posé', '59 €'], ['Borne Wi-Fi posée', '79 €'], ['Câble réseau tiré', 'dès 89 €']] },
  { nom: 'Sauvegarde', detail: 'Vos photos et vos papiers sont copiés tout seuls. Et si le disque se lit encore, on récupère vos fichiers.', des: '59 €', action: 'Protéger mes fichiers',
    tarifs: [['Sauvegarde automatique mise en place', '59 €'], ['Fichiers récupérés', 'dès 79 €']] },
  { nom: 'Prise en main', detail: 'Les mails, les mots de passe, les arnaques à repérer. On prend le temps, sur votre propre PC.', des: '35 € / h', action: 'Demander une séance',
    tarifs: [['Séance à distance', '35 € / h'], ['Séance chez vous', '49 € / h']] },
]

export const montage = [
  ['Choisir les pièces', 'Donnez-nous un budget et vos jeux ou logiciels. On propose une liste, vous la validez.'],
  ['Assembler', 'On monte, on range les câbles, on installe Windows. 99 €, hors pièces et licence.'],
  ['Choisir l’éclairage', 'Bleu, rouge, multicolore, ou rien du tout si le PC reste sous le bureau.'],
  ['Tester', 'On le fait tourner à fond et on relève les températures avant de vous le rendre.'],
]
export const eclairages = [['Bleu', '#2f8fff'], ['Rouge', '#d22a26'], ['Multicolore', 'conic-gradient(#ff4d6d, #ffb13d, #3ddc84, #2f8fff, #a45cff, #ff4d6d)']]

export const wifi = [
  // [réglage, signal en %, déformation, franges, traînée]
  ['Box seule', 28, 1, .25, 0],
  ['Répéteur', 61, .45, 1, .2],
  ['Bornes', 88, .16, .12, .5],
  ['Câble', 100, 0, 0, 0],
]

// Seulement ce que Diamilou pratique (portfolio) : pas de plateforme de tickets, pas de supervision, pas d'astreinte.
export const entreprises = [
  { nom: 'Forfait maintenance', fort: true, detail: 'On suit vos PC tous les mois. Les visites sur place passent à 49 € de l’heure.', des: '39 € / mois', action: 'Demander le forfait',
    tarifs: [['Par PC : mises à jour, sauvegardes vérifiées et 30 min d’aide à distance', '39 € / mois'], ['Visite sur place au forfait', '49 € / h']] },
  { nom: 'Support', detail: 'Un poste bloqué, un logiciel qui refuse de s’ouvrir. On intervient à distance ou au bureau, sans abonnement.', des: '59 € / h', action: 'Demander de l’aide',
    tarifs: [['À distance ou sur place', '59 € / h']] },
  { nom: 'Postes', detail: 'Le PC du nouveau salarié est prêt le jour de son arrivée.', des: '39 €', action: 'Préparer un poste',
    tarifs: [['PC Windows 11 préparé, logiciels compris', '79 €'], ['Fichiers de l’ancien PC repris', '39 €']] },
  { nom: 'Comptes et droits', detail: 'Chacun ouvre les dossiers dont il a besoin, et pas les autres.', des: '29 €', action: 'Gérer nos comptes',
    tarifs: [['Compte créé ou fermé, avec ses accès', '29 €'], ['Microsoft 365 mis en place, jusqu’à 5 comptes', 'dès 249 €'], ['Active Directory installé', 'dès 490 €']] },
  { nom: 'Réseau', detail: 'Le câblage, le Wi-Fi et les imprimantes d’un petit bureau.', des: '59 €', action: 'Parler du réseau',
    tarifs: [['Imprimante réseau installée', '59 €'], ['Switch ou borne Wi-Fi posés', '89 €'], ['Réseau séparé pour les invités (VLAN)', 'dès 190 €']] },
  { nom: 'Serveurs', detail: 'Un endroit commun pour vos fichiers, sur un NAS ou un petit serveur.', des: '249 €', action: 'Parler du serveur',
    tarifs: [['NAS installé, dossiers partagés', 'dès 249 €'], ['Windows Server ou Linux installé', 'dès 490 €']] },
  { nom: 'Sauvegarde', detail: 'On copie vos fichiers à deux endroits, puis on essaie d’en récupérer un.', des: '59 €', action: 'Sauvegarder nos fichiers',
    tarifs: [['Test de restauration', '59 €'], ['Sauvegarde automatique mise en place', 'dès 149 €']] },
  { nom: 'Sécurité', detail: 'Les mises à jour, la double authentification et un accès sûr depuis la maison.', des: '149 €', action: 'Sécuriser nos postes',
    tarifs: [['Mises à jour et double authentification, jusqu’à 5 PC', '149 €'], ['Accès à distance par VPN', 'dès 190 €']] },
]

// Exemples de demandes par mail, affichés « Exemple » à l'écran. `service` : rang dans `entreprises`.
export const echanges = [
  { dit: 'L’imprimante du 2e ne marche plus.', affiche: 4, outil: 'À distance', detail: 'Adresse IP en double', repond: 'C’est bon, vous pouvez imprimer.',
    service: 4, taches: ['Switch et câblage des postes', 'Réseau séparé pour les invités', 'Imprimantes partagées', 'Wi-Fi du bureau'] },
  { dit: 'Une collègue arrive lundi.', affiche: 10, outil: 'Préparation du poste', detail: 'Windows 11, compte, logiciels', repond: 'Son PC et son compte sont prêts.',
    service: 2, taches: ['PC installé et mis à jour', 'Vos logiciels installés', 'Fichiers de l’ancien PC repris', 'Premier démarrage fait ensemble'] },
  { dit: 'Elle n’a pas accès à la compta.', affiche: 11, outil: 'Comptes et droits', detail: 'Groupe Active Directory', repond: 'C’est fait, elle peut essayer.',
    service: 3, taches: ['Arrivées et départs suivis', 'Droits réglés par équipe', 'Comptes Microsoft 365', 'Double authentification'] },
  { dit: 'Nos sauvegardes marchent bien ?', affiche: 6, outil: 'Test de restauration', detail: 'Un fichier repris au hasard', repond: 'Oui, on a récupéré le fichier.',
    service: 6, taches: ['Copie automatique sur un NAS', 'Deuxième copie hors du bureau', 'Un fichier récupéré pour vérifier', 'Marche à suivre expliquée'] },
]

// `cadre` : largeur / hauteur du cadre dans la scène.
export const web = [
  { nom: 'Site vitrine', cadre: 16 / 9, detail: 'Vos services, vos horaires et vos photos, lisibles sur téléphone.', des: '790 €', action: 'Parler de mon site',
    tarifs: [['Site jusqu’à 5 pages', 'dès 790 €']] },
  { nom: 'Hébergement', cadre: 4 / 3, detail: 'On garde le site en ligne et à jour.', des: '10 € / mois', action: 'Héberger mon site',
    tarifs: [['Hébergement et nom de domaine', '10 € / mois'], ['Modification du site', '49 € / h']] },
  { nom: 'Mails pro', cadre: 1, detail: 'Des adresses au nom de votre entreprise, réglées sur vos PC et vos téléphones.', des: '79 €', action: 'Créer mes adresses',
    tarifs: [['Mise en place, jusqu’à 5 adresses, hors abonnement', '79 €']] },
  { nom: 'CRM', cadre: 3 / 4, detail: 'Vos clients, vos devis et vos relances au même endroit.', des: '990 €', action: 'Parler de mon CRM',
    tarifs: [['CRM fait pour vous', 'dès 990 €']] },
  { nom: 'Tâches automatisées', cadre: 9 / 16, detail: 'Un export, un rapport ou un renommage de fichiers que vous refaites à la main chaque semaine.', des: '190 €', action: 'Décrire la tâche',
    tarifs: [['Une tâche automatisée', 'dès 190 €']] },
]

export const zone = 'Prix TTC, hors pièces, licences et matériel. Déplacement compris jusqu’à 15 km autour de Merlimont, puis 0,60 € du kilomètre. « Dès » : le prix exact dépend de votre installation, vous l’avez par écrit avant le début.'
export const offres = { Particuliers: particuliers, Entreprises: entreprises, 'Sites et outils': web }
