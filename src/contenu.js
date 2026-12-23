// Tout ce qui se modifie sans toucher au code : textes, services, offres, coordonnées.

export const societe = {
  nom: 'Orvanes',
  // À VÉRIFIER avant la mise en ligne : cette boîte doit exister et être relevée.
  mail: 'general@orvanes.tech',
}

export const mailto = (sujet) => `mailto:${societe.mail}?subject=${encodeURIComponent(sujet)}`

export const menu = [
  ['Services', '#services'],
  ['Montage PC', '#montage'],
  ['Entreprises', '#entreprises'],
  ['Offres', '#offres'],
  ['Contact', '#contact'],
]

export const particuliers = [
  ['Dépannage', 'PC lent, logiciel qui plante, virus courant, Windows qui ne démarre plus. À distance ou sur place.'],
  ['Montage PC', 'PC gamer ou bureautique : pièces choisies avec vous, montage, installation de Windows et tests.'],
  ['Amélioration', 'Ajout d’un SSD ou de RAM, changement de carte graphique, nettoyage.'],
  ['Installation', 'Nouveau PC, imprimante, box, et reprise de vos fichiers.'],
  ['Wi-Fi maison', 'Réglage de la box, répéteur, ou câble réseau là où le signal manque.'],
  ['Sauvegarde', 'Copie automatique de vos fichiers. Récupération si le disque est encore lisible.'],
  ['Prise en main', 'Mails, mots de passe, et les réflexes pour repérer les arnaques.'],
]

export const montage = [
  ['Choisir les pièces', 'Selon votre usage et votre budget : jeu, bureautique, ou les deux.'],
  ['Assembler', 'Montage complet, câbles rangés, Windows installé.'],
  ['Choisir l’éclairage', 'Un PC discret sous le bureau, ou qui se voit de loin.'],
  ['Tester', 'Températures, stabilité et mises à jour, avant de vous rendre le PC.'],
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
  ['Support', 'dépannage des postes et des utilisateurs, à distance ou sur place'],
  ['Postes', 'PC Windows 11 prêts à l’emploi, logiciels, arrivée d’un salarié'],
  ['Comptes et droits', 'Active Directory, comptes Microsoft 365, accès aux dossiers'],
  ['Réseau', 'switch, VLAN, Wi-Fi et imprimantes, pour un petit bureau'],
  ['Serveurs', 'Windows Server, Linux et NAS, pour une petite structure'],
  ['Sauvegarde', 'copies automatiques et restauration testée'],
  ['Sécurité', 'mises à jour, double authentification, accès à distance par VPN'],
]

// Exemples de demandes par mail, affichés « Exemple » à l'écran. `service` : rang dans `entreprises`.
export const echanges = [
  { dit: "L'imprimante du 2e ne répond plus.", affiche: 4, outil: 'À distance', detail: 'Adresse IP en double', repond: "C'est réglé, vous pouvez imprimer.",
    service: 3, taches: ['Switch et câblage des postes', 'Réseau séparé pour les invités', 'Imprimantes partagées', 'Wi-Fi du bureau'] },
  { dit: 'Une collègue arrive lundi.', affiche: 10, outil: 'Préparation du poste', detail: 'Windows 11, compte, logiciels', repond: 'Son PC et son compte sont prêts.',
    service: 1, taches: ['PC installé et mis à jour', 'Logiciels du métier ajoutés', 'Fichiers de l’ancien PC repris', 'Vérification avec la personne'] },
  { dit: 'Elle n’ouvre pas le dossier Compta.', affiche: 11, outil: 'Comptes et droits', detail: 'Groupe Active Directory', repond: 'Elle y a accès maintenant.',
    service: 2, taches: ['Comptes créés et fermés à temps', 'Droits donnés par groupe', 'Comptes Microsoft 365', 'Double authentification'] },
  { dit: 'Nos sauvegardes marchent ?', affiche: 6, outil: 'Test de restauration', detail: 'Un fichier repris au hasard', repond: 'Oui, le fichier est bien revenu.',
    service: 5, taches: ['Copie automatique sur un NAS', 'Deuxième copie hors du bureau', 'Restauration essayée pour de vrai', 'Marche à suivre expliquée'] },
]

export const web = {
  // [libellé, largeur / hauteur du cadre]
  sites: [['Site vitrine', 16 / 9], ['Hébergement', 4 / 3], ['Mails pro', 1]],
  outils: [['CRM', 3 / 4], ['Tâches automatisées', 9 / 16]],
}

// Prix TTC, posés le 2026-12-23 d'après les concurrents de la Côte d'Opale. Un point s'écrit 'texte' ou ['texte', 'prix'].
export const zone = 'Prix TTC, hors pièces. Déplacement compris jusqu’à 15 km autour de Merlimont, au-delà sur devis.'
export const offres = {
  Particuliers: [
    { nom: 'Dépannage', promesse: 'Ça remarche', prix: '49 €', par: '/ heure', note: 'Chez vous. À distance : 35 € / heure', points: [['Diagnostic seul', '35 €'], ['Virus courants et nettoyage', '59 €'], ['Windows réinstallé', '79 €'], ['Aide mails et mots de passe', '49 € / h'], ['Fichiers à récupérer', 'sur devis']], action: 'Décrire ma panne' },
    { nom: 'Montage PC', promesse: 'Un PC à votre mesure', prix: '99 €', par: '', note: 'Montage, Windows et tests, hors licence', points: [['Avec watercooling', '129 €'], ['Ajout de SSD ou de RAM', '39 €'], ['Copie de l’ancien disque', '39 €'], ['Carte graphique remplacée', '39 €'], ['Nettoyage et pâte thermique', '59 €']], action: 'Parler de mon PC' },
    { nom: 'Wi-Fi et sauvegarde', promesse: 'La maison en ordre', prix: '59 €', par: '', note: 'Box et Wi-Fi réglés chez vous', points: [['Répéteur installé', '59 €'], ['Imprimante installée', '49 €'], ['Sauvegarde automatique', '59 €'], ['Nouveau PC, fichiers repris', '89 €'], ['Câble réseau tiré', 'sur devis']], action: 'Équiper ma maison' },
  ],
  Entreprises: [
    { nom: 'Intervention', promesse: 'Un problème, une visite', prix: '59 €', par: '/ heure', note: 'À distance ou sur place', points: [['PC Windows 11 préparé', '79 €'], ['Imprimante réseau installée', '59 €'], 'Dépannage de postes', 'Comptes et accès', 'Réseau et Wi-Fi'], action: 'Demander une visite' },
    { nom: 'Projet', promesse: 'Installer ou remplacer', prix: null, par: '', note: 'Selon votre besoin', points: [['Site vitrine', 'dès 790 €'], 'Active Directory ou NAS', 'Remplacement de plusieurs PC', 'Mails à votre nom', 'Petit outil sur mesure'], action: 'Présenter mon projet' },
    { nom: 'Forfait de maintenance', promesse: 'Un suivi régulier', prix: '29 €', par: '/ mois par PC', note: 'Facturé chaque mois', fort: true, points: ['1 h d’aide à distance par PC', 'Mises à jour des PC', 'Sauvegardes vérifiées', 'Liste de vos PC à jour', ['Passage sur place', '49 € / h']], action: 'Choisir le forfait' },
  ],
}
