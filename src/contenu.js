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
  ['Dépannage', 'PC lent, panne, virus, Windows qui ne démarre plus. Sur place ou à distance.'],
  ['Montage PC', 'PC gamer ou bureautique sur mesure : choix des pièces, montage et tests.'],
  ['Amélioration', 'SSD, RAM, carte graphique, nettoyage et pâte thermique.'],
  ['Installation', 'Nouveau PC, imprimante, box et transfert de vos données.'],
  ['Wi-Fi maison', 'Couverture, répéteurs et câblage simple.'],
  ['Sauvegarde', 'Mise en place, et récupération de fichiers simple.'],
  ['Prise en main', 'Mails, mots de passe, et les réflexes pour repérer les arnaques.'],
]

export const montage = [
  ['Choisir les pièces', 'Selon votre usage et votre budget : jeu, bureautique, ou les deux.'],
  ['Assembler', 'Montage complet, câbles rangés, pâte thermique posée proprement.'],
  ['Choisir l’éclairage', 'Un PC discret sous le bureau, ou qui se voit de loin.'],
  ['Tester', 'Températures, stabilité et mises à jour, avant de vous le rendre.'],
]
export const eclairages = [['Bleu', '#2f8fff'], ['Rouge', '#d22a26'], ['Multicolore', 'conic-gradient(#ff4d6d, #ffb13d, #3ddc84, #2f8fff, #a45cff, #ff4d6d)']]

export const wifi = [
  // [réglage, signal en %, déformation, franges, traînée]
  ['Box seule', 28, 1, .25, 0],
  ['Répéteur', 61, .45, 1, .2],
  ['Bornes', 88, .16, .12, .5],
  ['Câble', 100, 0, 0, 0],
]

export const entreprises = [
  ['Support', 'forfait mensuel, à distance et sur site'],
  ['Réseau', 'switch, Wi-Fi pro, pare-feu, VLAN, VPN'],
  ['Serveurs', 'Windows Server, Linux, virtualisation, NAS'],
  ['Comptes et droits', 'Active Directory, Microsoft 365'],
  ['Sauvegarde', 'copies automatiques, tests de restauration'],
  ['Sécurité', 'mises à jour, antivirus, double authentification'],
  ['Parc', 'préparation, inventaire, renouvellement'],
]

// Démonstration : postes et noms inventés, affichée « Exemple » à l'écran.
export const echanges = [
  { dit: "L'imprimante du 2e ne répond plus.", affiche: 4, outil: 'Orvanes / réseau', detail: 'Conflit d’adresse IP', repond: "C'est réglé, vous pouvez imprimer.",
    service: 1, avis: 'Orvanes a corrigé « Imprimante 2e étage »', lignes: [['Switch étage 1', '24 ports', 'En ligne'], ['Imprimante 2e étage', '10.0.2.40', 'Corrigé'], ['Borne Wi-Fi accueil', '12 appareils', 'En ligne'], ['Pare-feu', 'VPN actif', 'En ligne'], ['VLAN invités', 'isolé', 'En ligne']] },
  { dit: 'Une collègue arrive lundi.', affiche: 10, outil: 'Orvanes / comptes', detail: 'Active Directory, Microsoft 365', repond: 'Son compte et son PC sont prêts.',
    service: 3, avis: 'Orvanes a ajouté 1 compte', lignes: [['Accueil', 'groupe Bureau', 'Actif'], ['Nouvelle arrivée', 'groupe Compta', 'Créé'], ['Comptabilité', 'groupe Compta', 'Actif'], ['Atelier', 'groupe Terrain', 'Actif'], ['Direction', 'double authentification', 'Actif']] },
  { dit: 'Nos sauvegardes marchent ?', affiche: 6, outil: 'Orvanes / sauvegarde', detail: 'Test de restauration', repond: 'Oui, un fichier restauré ce matin.',
    service: 4, avis: 'Orvanes a testé une restauration', lignes: [['Serveur de fichiers', 'cette nuit', 'Copié'], ['Test de restauration', 'ce matin', 'Réussi'], ['Messagerie', 'cette nuit', 'Copié'], ['Postes', 'cette nuit', 'Copié'], ['Copie hors site', 'hier soir', 'Copié']] },
  { dit: 'Et les mises à jour ?', affiche: 11, outil: 'Orvanes / sécurité', detail: 'Postes et serveurs', repond: 'Faites hier soir, hors horaires.',
    service: 5, avis: 'Orvanes a mis à jour 12 postes', lignes: [['Windows', '12 postes', 'À jour'], ['Antivirus', '12 postes', 'À jour'], ['Double authentification', '9 comptes', 'Activée'], ['Serveur de fichiers', 'redémarré', 'À jour'], ['Pare-feu', 'micrologiciel', 'À jour']] },
]

export const web = {
  // [libellé, largeur / hauteur du cadre]
  sites: [['Site vitrine', 16 / 9], ['Hébergement', 4 / 3], ['Mails pro', 1]],
  outils: [['CRM', 3 / 4], ['Tâches automatisées', 9 / 16]],
}

// Aucun tarif n'est encore fixé : mettre par exemple prix: '45 €', par: '/ heure' pour remplacer « Sur devis ».
export const offres = {
  Particuliers: [
    { nom: 'Dépannage', promesse: 'Ça remarche', prix: null, par: '', note: 'Sur place ou à distance', points: ['PC lent ou en panne', 'Virus et arnaques', "Windows qui ne démarre plus", 'Récupération de fichiers simple', 'Prise en main'], action: 'Décrire ma panne' },
    { nom: 'Montage PC', promesse: 'Un PC à votre mesure', prix: null, par: '', note: 'Pièces choisies avec vous', points: ['Gamer ou bureautique', 'Choix des pièces', 'Montage et tests', 'Transfert de vos données', 'Amélioration de votre PC actuel'], action: 'Parler de mon PC' },
    { nom: 'Wi-Fi et sauvegarde', promesse: 'La maison en ordre', prix: null, par: '', note: 'Installé et expliqué', points: ['Couverture Wi-Fi', 'Répéteurs et câblage simple', 'Box et imprimante', 'Sauvegarde de vos fichiers', 'Mots de passe'], action: 'Équiper ma maison' },
  ],
  Entreprises: [
    { nom: 'Intervention', promesse: 'Un problème, une visite', prix: null, par: '', note: 'Sans engagement', points: ['Dépannage de postes', 'Réseau et Wi-Fi pro', 'Préparation de postes', 'À distance ou sur site'], action: 'Demander une visite' },
    { nom: 'Projet', promesse: 'Installer ou remplacer', prix: null, par: '', note: 'Selon votre besoin', points: ['Serveurs et NAS', 'Active Directory, Microsoft 365', 'Site, hébergement, mails pro', 'Outils sur mesure'], action: 'Présenter mon projet' },
    { nom: 'Forfait de maintenance', promesse: 'On veille sur tout', prix: null, par: '/ mois', note: 'Facturé chaque mois', fort: true, points: ['Support à distance et sur site', 'Mises à jour et antivirus', 'Sauvegardes testées', 'Inventaire du parc'], action: 'Choisir le forfait' },
  ],
}
