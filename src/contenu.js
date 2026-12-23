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

// Aucun tarif n'est encore fixé : mettre par exemple prix: '45 €', par: '/ heure' pour remplacer « Sur devis ».
export const offres = {
  Particuliers: [
    { nom: 'Dépannage', promesse: 'Ça remarche', prix: null, par: '', note: 'Sur place ou à distance', points: ['PC lent ou en panne', 'Virus courants', "Windows qui ne démarre plus", 'Fichiers d’un disque encore lisible', 'Prise en main'], action: 'Décrire ma panne' },
    { nom: 'Montage PC', promesse: 'Un PC à votre mesure', prix: null, par: '', note: 'Pièces choisies avec vous', points: ['Gamer ou bureautique', 'Choix des pièces', 'Montage, Windows et tests', 'Transfert de vos données', 'Amélioration de votre PC actuel'], action: 'Parler de mon PC' },
    { nom: 'Wi-Fi et sauvegarde', promesse: 'La maison en ordre', prix: null, par: '', note: 'Installé et expliqué', points: ['Réglage de la box', 'Répéteur ou câble réseau', 'Imprimante', 'Sauvegarde de vos fichiers', 'Mots de passe'], action: 'Équiper ma maison' },
  ],
  Entreprises: [
    { nom: 'Intervention', promesse: 'Un problème, une visite', prix: null, par: '', note: 'À distance ou sur place', points: ['Dépannage de postes', 'Préparation de PC', 'Comptes et accès', 'Réseau et imprimantes'], action: 'Demander une visite' },
    { nom: 'Projet', promesse: 'Installer ou remplacer', prix: null, par: '', note: 'Selon votre besoin', points: ['Active Directory ou NAS', 'Remplacement de plusieurs PC', 'Site, hébergement, mails pro', 'Petit outil sur mesure'], action: 'Présenter mon projet' },
    { nom: 'Forfait de maintenance', promesse: 'Un suivi régulier', prix: null, par: '/ mois', note: 'Facturé chaque mois', fort: true, points: ['Dépannage à distance et sur place', 'Mises à jour des PC', 'Sauvegardes vérifiées', 'Liste de vos PC à jour'], action: 'Choisir le forfait' },
  ],
}
