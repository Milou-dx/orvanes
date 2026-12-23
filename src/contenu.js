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
    quand: 'L’ordinateur met dix minutes à s’allumer, affiche des publicités, s’éteint tout seul ou reste bloqué sur un écran bleu.',
    fait: 'On vous pose quelques questions, puis on regarde le disque, la mémoire, Windows et les logiciels. On vous dit d’où ça vient et ce que coûte la réparation. À la fin, on redémarre et on vérifie avec vous.',
    tarifs: [['Diagnostic', '35 €'], ['Aide à distance', '35 € / h'], ['Dépannage chez vous', '49 € / h'], ['Virus et logiciels indésirables retirés', '59 €'], ['Windows réinstallé', '79 €']] },
  { nom: 'Montage PC', detail: 'Pour jouer ou pour travailler. Vous validez la liste des pièces, on monte le PC et on le teste.', des: '99 €', action: 'Parler de mon PC',
    quand: 'Vous voulez un PC adapté à vos jeux, à vos logiciels ou à votre budget, ou vous avez déjà les pièces.',
    fait: 'On vérifie que les pièces vont ensemble, on monte, on range les câbles, on installe Windows et les pilotes. Le PC tourne ensuite à fond pendant qu’on surveille les températures.',
    tarifs: [['Montage, Windows et tests', '99 €'], ['Avec watercooling', '129 €']] },
  { nom: 'Amélioration', detail: 'Avant de racheter un PC, voyez ce qu’un SSD ou un peu de mémoire peut faire pour le vôtre.', des: '39 €', action: 'Améliorer mon PC',
    quand: 'Le PC marche encore, mais il est lent, il chauffe, il fait du bruit ou il n’a plus de place.',
    fait: 'On regarde ce qui le freine et ce que la carte mère accepte. On change la pièce, on reprend vos fichiers et on compare avant et après.',
    tarifs: [['SSD ou mémoire ajoutés', '39 €'], ['Ancien disque copié sur le nouveau', '39 €'], ['Carte graphique remplacée', '39 €'], ['Nettoyage et pâte thermique', '59 €']] },
  { nom: 'Installation', detail: 'On branche, on règle, et on vérifie avec vous que tout marche avant de partir.', des: '49 €', action: 'Faire installer',
    quand: 'Vous venez d’acheter un PC ou une imprimante, ou vous changez de box.',
    fait: 'On branche, on met à jour et on relie les appareils entre eux. Pour un nouveau PC, on reprend vos fichiers et vos mails depuis l’ancien.',
    tarifs: [['Imprimante', '49 €'], ['Box internet', '49 €'], ['Nouveau PC, avec vos anciens fichiers', '89 €']] },
  { nom: 'Wi-Fi maison', detail: 'On repère les pièces où ça ne capte pas, puis on règle la box, on pose un répéteur ou on tire un câble.', des: '59 €', action: 'Améliorer mon Wi-Fi',
    quand: 'La vidéo coupe dans la chambre, le signal ne passe pas l’étage ou la box est à l’autre bout de la maison.',
    fait: 'On mesure le signal pièce par pièce. On commence par déplacer et régler la box, et on n’ajoute un répéteur, une borne ou un câble que si ça ne suffit pas.',
    tarifs: [['Box et Wi-Fi réglés', '59 €'], ['Répéteur posé', '59 €'], ['Borne Wi-Fi posée', '79 €'], ['Câble réseau tiré', 'dès 89 €']] },
  { nom: 'Sauvegarde', detail: 'Vos photos et vos papiers sont copiés tout seuls. Et si le disque se lit encore, on récupère vos fichiers.', des: '59 €', action: 'Protéger mes fichiers',
    quand: 'Vos photos n’existent que sur un seul appareil, ou un disque commence à faire des erreurs.',
    fait: 'On met en place une copie automatique sur un disque ou en ligne, puis on ouvre un fichier copié pour s’assurer qu’il est bon. Un disque qui ne répond plus du tout demande un laboratoire : on vous le dit.',
    tarifs: [['Sauvegarde automatique mise en place', '59 €'], ['Fichiers récupérés', 'dès 79 €']] },
  { nom: 'Prise en main', detail: 'Les mails, les mots de passe, les arnaques à repérer. On prend le temps, sur votre propre PC.', des: '35 € / h', action: 'Demander une séance',
    quand: 'Vous débutez, vous avez changé d’ordinateur ou vous avez reçu un message louche.',
    fait: 'On part de vos questions et vous gardez la souris. On trie les mails, on range les mots de passe et on regarde ensemble à quoi ressemble une arnaque.',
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
    quand: 'Vous avez quelques PC, personne pour s’en occuper, et vous voulez éviter la panne un lundi matin.',
    fait: 'Chaque mois, on passe les mises à jour, on contrôle l’antivirus et l’espace disque et on vérifie que les sauvegardes sont bien parties. On vous écrit ce qu’on a fait et ce qu’il faudra remplacer.',
    tarifs: [['Par PC : mises à jour, sauvegardes vérifiées et 30 min d’aide à distance', '39 € / mois'], ['Visite sur place au forfait', '49 € / h']] },
  { nom: 'Support', detail: 'Un poste bloqué, un logiciel qui refuse de s’ouvrir. On intervient à distance ou au bureau, sans abonnement.', des: '59 € / h', action: 'Demander de l’aide',
    quand: 'Un poste ne démarre plus, un logiciel plante, l’imprimante refuse tout le monde.',
    fait: 'On prend la main à distance, avec votre accord. Si la panne est matérielle, on vient au bureau. Vous payez le temps passé.',
    tarifs: [['À distance ou sur place', '59 € / h']] },
  { nom: 'Postes', detail: 'Le PC du nouveau salarié est prêt le jour de son arrivée.', des: '39 €', action: 'Préparer un poste',
    quand: 'Quelqu’un arrive dans l’équipe, ou vos PC ne prennent pas Windows 11.',
    fait: 'On installe Windows et vos logiciels, on ajoute l’imprimante et les dossiers partagés, on reprend les fichiers. La personne ouvre sa session et travaille.',
    tarifs: [['PC Windows 11 préparé, logiciels compris', '79 €'], ['Fichiers de l’ancien PC repris', '39 €']] },
  { nom: 'Comptes et droits', detail: 'Chacun ouvre les dossiers dont il a besoin, et pas les autres.', des: '29 €', action: 'Gérer nos comptes',
    quand: 'Tout le monde partage le même mot de passe, ou un ancien salarié a encore accès aux dossiers.',
    fait: 'On crée un compte par personne et on règle les accès par équipe, dans Active Directory ou Microsoft 365. Quand quelqu’un part, on ferme son compte et on garde ses fichiers.',
    tarifs: [['Compte créé ou fermé, avec ses accès', '29 €'], ['Microsoft 365 mis en place, jusqu’à 5 comptes', 'dès 249 €'], ['Active Directory installé', 'dès 490 €']] },
  { nom: 'Réseau', detail: 'Le câblage, le Wi-Fi et les imprimantes d’un petit bureau.', des: '59 €', action: 'Parler du réseau',
    quand: 'Le Wi-Fi coupe en réunion, vos clients utilisent le même que vous, ou il manque des prises.',
    fait: 'On repère les prises et les appareils, on pose le switch ou la borne, et on sépare le Wi-Fi des invités de vos dossiers. Vous gardez un plan du réseau.',
    tarifs: [['Imprimante réseau installée', '59 €'], ['Switch ou borne Wi-Fi posés', '89 €'], ['Réseau séparé pour les invités (VLAN)', 'dès 190 €']] },
  { nom: 'Serveurs', detail: 'Un endroit commun pour vos fichiers, sur un NAS ou un petit serveur.', des: '249 €', action: 'Parler du serveur',
    quand: 'Vos fichiers circulent par mail ou sur des clés USB, et personne ne sait quelle est la bonne version.',
    fait: 'On choisit avec vous entre un NAS et un serveur, selon le nombre de personnes. On crée les dossiers, on règle qui voit quoi et on met la sauvegarde en place.',
    tarifs: [['NAS installé, dossiers partagés', 'dès 249 €'], ['Windows Server ou Linux installé', 'dès 490 €']] },
  { nom: 'Sauvegarde', detail: 'On copie vos fichiers à deux endroits, puis on essaie d’en récupérer un.', des: '59 €', action: 'Sauvegarder nos fichiers',
    quand: 'Personne n’a essayé de récupérer un fichier depuis longtemps, ou tout est copié au même endroit.',
    fait: 'On règle une copie automatique sur un NAS et une deuxième hors du bureau. Puis on supprime un fichier test et on le récupère devant vous.',
    tarifs: [['Test de restauration', '59 €'], ['Sauvegarde automatique mise en place', 'dès 149 €']] },
  { nom: 'Sécurité', detail: 'Les mises à jour, la double authentification et un accès sûr depuis la maison.', des: '149 €', action: 'Sécuriser nos postes',
    quand: 'Des mots de passe traînent sur des post-it, ou l’équipe travaille depuis la maison.',
    fait: 'On met les PC à jour, on active la double authentification sur les mails et on installe un VPN pour ceux qui travaillent à distance. On montre à l’équipe comment s’en servir.',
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

// `cadre` : largeur / hauteur du cadre dans la scène, à la forme de la machine.
export const machines = [
  { nom: 'PC portable', cadre: 16 / 10, detail: 'Lent, bloqué, infecté ou qui ne charge plus. On commence par le diagnostic.', des: '35 €' },
  { nom: 'PC fixe', cadre: 9 / 16, detail: 'On le répare, on le nettoie, on change une pièce ou on en monte un neuf.', des: '39 €' },
  { nom: 'Imprimante', cadre: 4 / 3, detail: 'Reliée au Wi-Fi et visible depuis tous vos PC.', des: '49 €' },
  { nom: 'Box et Wi-Fi', cadre: 1, detail: 'On règle la box, puis on ajoute un répéteur ou une borne s’il le faut.', des: '59 €' },
  { nom: 'Serveur', cadre: 21 / 9, detail: 'Un NAS ou un petit serveur pour partager et sauvegarder les fichiers du bureau.', des: '249 €' },
]

export const etapes = [
  ['Vous écrivez', 'Dites ce qui se passe, sur quelle machine et dans quelle ville. Une photo de l’écran aide beaucoup.'],
  ['On cherche', 'À distance si l’ordinateur s’allume, sinon chez vous. On vous explique la panne sans jargon.'],
  ['Vous décidez', 'Vous avez le prix par écrit. Si réparer ne vaut pas le coup, on vous le dit.'],
  ['On répare', 'On vérifie le résultat avec vous et on note ce qui a été fait.'],
]

export const zone = 'Prix TTC, hors pièces, licences et matériel. Déplacement compris jusqu’à 15 km autour de Merlimont, puis 0,60 € du kilomètre. « Dès » : le prix exact dépend de votre installation, vous l’avez par écrit avant le début.'
export const offres = { Particuliers: particuliers, Entreprises: entreprises }
