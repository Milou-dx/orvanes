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
  { nom: 'Dépannage', photo: 'depannage', detail: 'Lent, bloqué ou infecté : on cherche la panne avant de vous vendre quoi que ce soit.', des: '35 €', action: 'Décrire ma panne',
    quand: 'L’ordinateur met dix minutes à s’allumer, affiche des publicités ou reste bloqué sur un écran bleu.',
    fait: 'On regarde le disque, la mémoire, Windows et les logiciels. On vous dit d’où ça vient, combien coûte la réparation et si elle vaut le coup.',
    tarifs: [['Diagnostic', '35 €'], ['Aide à distance', '35 € / h'], ['Dépannage chez vous', '49 € / h'], ['Virus et logiciels indésirables retirés', '59 €'], ['Windows réinstallé', '79 €']] },
  { nom: 'Montage PC', photo: 'montage', detail: 'Pour jouer ou pour travailler, avec des pièces choisies pour votre budget.', des: '29 €', action: 'Parler de mon PC',
    quand: 'Vous voulez un PC fixe adapté à vos jeux ou à vos logiciels, ou vous avez déjà les pièces.',
    fait: 'On vérifie que les pièces vont ensemble, on monte, on range les câbles et on installe Windows. Le PC tourne ensuite à fond pendant qu’on surveille les températures.',
    tarifs: [['Liste de pièces selon votre budget', '29 €'], ['Montage, Windows et tests', '99 €']] },
  { nom: 'Amélioration', photo: 'amelioration', detail: 'Un SSD, de la mémoire ou un bon nettoyage coûtent moins cher qu’un PC neuf.', des: '39 €', action: 'Améliorer mon PC',
    quand: 'Le PC marche encore, mais il est lent, il chauffe, il fait du bruit ou il ne prend pas Windows 11.',
    fait: 'On regarde ce qui le freine et ce que la carte mère accepte. Trop vieux pour Windows 11, il peut continuer sous Linux Mint pour internet, les mails et le courrier.',
    tarifs: [['SSD ou mémoire ajoutés', '39 €'], ['Ancien disque copié sur le nouveau', '39 €'], ['Nettoyage et pâte thermique', '59 €'], ['Vieux PC relancé sous Linux Mint', '69 €']] },
  { nom: 'Nouveau PC', photo: 'nouveau-pc', detail: 'Du conseil d’achat au premier démarrage, avec vos anciens fichiers dessus.', des: '29 €', action: 'Préparer mon PC',
    quand: 'Vous hésitez entre plusieurs modèles, vous visez un PC d’occasion ou le carton est encore fermé.',
    fait: 'On vous dit si l’ordinateur correspond à ce que vous en ferez. Une fois acheté, on le met à jour, on reprend vos fichiers et vos mails et on branche l’imprimante.',
    tarifs: [['PC d’occasion vérifié avant l’achat', '29 €'], ['Disque de l’ancien PC effacé', '39 €'], ['Imprimante installée', '49 €'], ['Passage à Windows 11', '59 €'], ['PC installé, anciens fichiers repris', '89 €']] },
  { nom: 'Wi-Fi maison', photo: 'wifi', detail: 'On mesure le signal dans chaque pièce, puis on règle la box ou on ajoute un répéteur.', des: '49 €', action: 'Améliorer mon Wi-Fi',
    quand: 'La vidéo coupe dans la chambre, le signal ne passe pas l’étage ou vous venez de changer de box.',
    fait: 'On commence par déplacer et régler la box. On n’ajoute un répéteur ou un kit mesh que si ça ne suffit pas. On ne tire pas de câble dans les murs.',
    tarifs: [['Box branchée et réglée', '49 €'], ['Répéteur installé', '59 €'], ['Kit mesh installé', '79 €']] },
  { nom: 'Téléphone et TV', photo: 'tele', detail: 'Vos contacts et vos photos sur le nouveau téléphone, vos applications sur la télé.', des: '39 €', action: 'Demander un réglage',
    quand: 'Vous changez de téléphone, ou la télé réclame un compte et un mot de passe que personne ne retrouve.',
    fait: 'On transfère contacts, photos et messages, on reconnecte vos comptes et vos mails. Sur la télé, on règle le Wi-Fi et on installe vos applications.',
    tarifs: [['Ancien téléphone transféré sur le nouveau', '39 €'], ['TV ou box TV connectée et réglée', '39 €']] },
  { nom: 'Cours', photo: 'cours', detail: 'Mails, photos, mots de passe, arnaques : une séance à votre rythme, sur votre ordinateur.', des: '35 € / h', action: 'Réserver une séance',
    quand: 'Vous avez reçu un message louche, vous utilisez le même mot de passe partout ou vous débutez.',
    fait: 'Vous choisissez le sujet et vous gardez la souris. On refait la manipulation autant de fois qu’il faut, et vous repartez avec les étapes notées.',
    tarifs: [['Séance à distance', '35 € / h'], ['Séance chez vous', '49 € / h'], ['Contrôle parental réglé', '49 €']] },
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
  ['Mesh', 88, .16, .12, .5],
  ['Câble', 100, 0, 0, 0],
]

// Seulement ce que Diamilou pratique (alternance, serveur personnel, travaux pratiques) : pas de plateforme de tickets, de supervision, d'astreinte,
// de câblage dans les murs ni de récupération de disque en panne. Pas de sauvegarde non plus (demande de Diamilou).
// `photo` : fichier de public/services/. Le premier service de chaque liste a la grande fiche.
export const entreprises = [
  { nom: 'Forfait maintenance', photo: 'forfait', detail: 'On suit vos PC tous les mois et on vous aide à distance quand ça coince.', des: '39 € / mois', action: 'Demander le forfait',
    quand: 'Vous avez quelques PC, personne pour s’en occuper, et vous voulez éviter la panne un lundi matin.',
    fait: 'Chaque mois, on passe les mises à jour, on contrôle l’antivirus et l’état des disques. Vous recevez un mail court : ce qu’on a fait, ce qu’il faudra remplacer.',
    tarifs: [['Par PC, avec 30 min d’aide à distance', '39 € / mois'], ['Visite sur place au forfait', '49 € / h']] },
  { nom: 'Support', photo: 'support', detail: 'Un poste bloqué, une imprimante muette. On intervient sans abonnement.', des: '59 € / h', action: 'Demander de l’aide',
    quand: 'Un poste ne démarre plus, un logiciel plante ou l’imprimante refuse tout le monde.',
    fait: 'On prend la main à distance, avec votre accord. Si la panne est matérielle, on vient au bureau. Vous payez le temps passé.',
    tarifs: [['À distance ou sur place', '59 € / h']] },
  { nom: 'Arrivées et départs', photo: 'arrivees', detail: 'Un PC prêt le premier jour, des accès fermés le dernier.', des: '49 €', action: 'Préparer une arrivée',
    quand: 'Quelqu’un rejoint l’équipe lundi, ou un ancien salarié a encore accès à ses mails.',
    fait: 'À l’arrivée, on prépare le PC, le compte et les accès. Au départ, on ferme les comptes, on transmet les fichiers à la bonne personne et on remet le PC à zéro.',
    tarifs: [['Départ : comptes fermés, PC remis à zéro', '49 €'], ['Arrivée : PC, compte et accès prêts', '99 €']] },
  { nom: 'Passage à Windows 11', photo: 'windows', detail: 'Windows 10 ne reçoit plus de mises à jour gratuites. On trie ce qui passe et ce qu’il faut changer.', des: '49 €', action: 'Vérifier nos PC',
    quand: 'Il vous reste des PC sous Windows 10 et vous ne savez pas lesquels acceptent la suite.',
    fait: 'On contrôle chaque PC, puis on met à jour ceux qui le permettent. Pour les autres, on prépare le remplaçant et on reprend les fichiers.',
    tarifs: [['Contrôle du parc, jusqu’à 10 PC', '49 €'], ['PC passé à Windows 11', '59 €'], ['PC neuf préparé, fichiers repris', '99 €']] },
  { nom: 'Comptes et droits', photo: 'comptes', detail: 'Chacun son compte et les dossiers dont il a besoin, dans Microsoft 365 ou Active Directory.', des: '29 €', action: 'Gérer nos comptes',
    quand: 'Tout le monde partage le même mot de passe, ou la compta est ouverte à toute l’équipe.',
    fait: 'On crée un compte par personne et on règle les accès par équipe. Vous recevez la liste de qui ouvre quoi.',
    tarifs: [['Compte créé ou modifié, avec ses accès', '29 €'], ['Droits des dossiers remis au propre', 'dès 149 €'], ['Règles communes aux postes (GPO)', 'dès 149 €'], ['Microsoft 365 mis en place, jusqu’à 5 comptes', 'dès 249 €']] },
  { nom: 'État des lieux', photo: 'etat', detail: 'La liste de vos PC, leur état et ce qu’il faut remplacer en premier.', des: '149 €', action: 'Faire le point',
    quand: 'Vous reprenez une société, votre informaticien est parti ou plus personne ne sait combien de PC vous avez.',
    fait: 'On passe sur chaque poste : âge, version de Windows, place sur le disque, antivirus. Vous recevez un tableau et la liste de ce qui presse, avec les prix.',
    tarifs: [['Jusqu’à 10 postes, tableau compris', '149 €']] },
  { nom: 'Réseau', photo: 'reseau', detail: 'Switch, adresses IP et imprimantes, avec un plan que vous gardez.', des: '59 €', action: 'Parler du réseau',
    quand: 'Des postes perdent la connexion, ou deux appareils se disputent la même adresse.',
    fait: 'On dresse le plan de vos appareils, on configure le switch et on sépare ce qui doit l’être avec des VLAN. Pour tirer des câbles, il faut un électricien.',
    tarifs: [['Imprimante réseau installée', '59 €'], ['Switch configuré', 'dès 89 €'], ['Adresses et noms du réseau (DHCP, DNS)', 'dès 149 €'], ['Réseau découpé en VLAN', 'dès 190 €']] },
  { nom: 'Wi-Fi des clients', photo: 'clients', detail: 'Pour un gîte, un café ou un cabinet : vos clients se connectent sans entrer dans votre réseau.', des: '59 €', action: 'Ouvrir un Wi-Fi client',
    quand: 'Vous louez un logement, vous tenez un commerce ou vous recevez du public.',
    fait: 'On sépare le Wi-Fi des clients du vôtre et on imprime un QR code à poser à l’accueil. Ils le scannent, ils sont connectés.',
    tarifs: [['Réseau invité réglé sur votre box, avec QR code', '59 €'], ['Borne posée et réseau séparé', 'dès 149 €']] },
  { nom: 'Sécurité', photo: 'securite', detail: 'Double authentification, VPN, pare-feu, et une équipe qui repère les faux mails.', des: '90 €', action: 'Protéger notre équipe',
    quand: 'Des mots de passe traînent sur des post-it, quelqu’un a cliqué sur un faux mail ou l’équipe travaille de la maison.',
    fait: 'On active la double authentification et on relit les règles du pare-feu. Pour le télétravail, on installe un VPN et on le teste depuis l’extérieur.',
    tarifs: [['Séance d’une heure sur les faux mails', '90 €'], ['Double authentification, jusqu’à 5 comptes', '99 €'], ['Accès à distance par VPN', 'dès 190 €'], ['Règles du pare-feu revues', 'dès 190 €']] },
  { nom: 'Serveurs', photo: 'serveurs', detail: 'Windows Server ou Linux, installé et expliqué.', des: '149 €', action: 'Parler du serveur',
    quand: 'Vous dépassez cinq postes et chaque PC se règle à la main, ou un logiciel demande un serveur Linux.',
    fait: 'On installe Windows Server avec Active Directory, ou un serveur Debian avec Docker. Si vous changez de domaine, on bascule les postes par petits groupes.',
    tarifs: [['Service Linux ajouté dans un conteneur', 'dès 149 €'], ['Serveur Linux installé et protégé', 'dès 290 €'], ['Windows Server et Active Directory', 'dès 490 €'], ['Passage à un nouveau domaine', 'dès 690 €']] },
  { nom: 'Déménagement', photo: 'demenagement', detail: 'On débranche vendredi, vous travaillez lundi dans les nouveaux bureaux.', des: '29 € / poste', action: 'Préparer un déménagement',
    quand: 'Vous changez de bureau ou vous réorganisez les places.',
    fait: 'On étiquette chaque câble, on démonte, on remonte sur place et on teste poste par poste. Le transport des cartons reste à votre charge.',
    tarifs: [['Poste débranché, rebranché et testé', '29 € / poste'], ['Box, switch et Wi-Fi remis en route', 'dès 90 €']] },
]

// Exemples de demandes par mail, affichés « Exemple » à l'écran. `service` : nom dans `entreprises`.
export const echanges = [
  { dit: 'L’imprimante du 2e ne marche plus.', affiche: 4, outil: 'À distance', detail: 'Adresse IP en double', repond: 'C’est bon, vous pouvez imprimer.',
    service: 'Réseau', taches: ['Switch configuré', 'Réseau séparé pour les invités', 'Imprimantes partagées', 'Adresses IP et DNS'] },
  { dit: 'Une collègue arrive lundi.', affiche: 10, outil: 'Préparation du poste', detail: 'Windows 11, compte, logiciels', repond: 'Son PC et son compte sont prêts.',
    service: 'Arrivées et départs', taches: ['PC installé et mis à jour', 'Compte et accès créés', 'Vos logiciels installés', 'Comptes fermés au départ'] },
  { dit: 'Elle n’a pas accès à la compta.', affiche: 11, outil: 'Comptes et droits', detail: 'Groupe Active Directory', repond: 'C’est fait, elle peut essayer.',
    service: 'Comptes et droits', taches: ['Un compte par personne', 'Droits réglés par équipe', 'Comptes Microsoft 365', 'Double authentification'] },
  { dit: 'Nos clients veulent le Wi-Fi.', affiche: 5, outil: 'Réseau invité', detail: 'Séparé du vôtre', repond: 'C’est prêt, le QR code est à l’accueil.',
    service: 'Wi-Fi des clients', taches: ['Réseau à part pour les clients', 'QR code à poser à l’accueil', 'Vos dossiers restent invisibles', 'Mot de passe changé sur demande'] },
]

// `cadre` : largeur / hauteur du cadre dans la scène, à la forme de la machine.
export const machines = [
  { nom: 'PC portable', cadre: 16 / 10, detail: 'Lent, bloqué, infecté ou qui ne charge plus. On commence par le diagnostic.', des: '35 €' },
  { nom: 'PC fixe', cadre: 9 / 16, detail: 'On le répare, on le nettoie, on change une pièce ou on en monte un neuf.', des: '39 €' },
  { nom: 'Imprimante', cadre: 4 / 3, detail: 'Reliée au Wi-Fi et visible depuis tous vos PC.', des: '49 €' },
  { nom: 'Box et Wi-Fi', cadre: 1, detail: 'On règle la box, puis on ajoute un répéteur s’il le faut.', des: '49 €' },
  { nom: 'Serveur', cadre: 21 / 9, detail: 'Un petit serveur pour les comptes et les dossiers du bureau.', des: '290 €' },
]

export const etapes = [
  ['Vous écrivez', 'Dites ce qui se passe, sur quelle machine et dans quelle ville. Une photo de l’écran aide beaucoup.'],
  ['On cherche', 'À distance si l’ordinateur s’allume, sinon chez vous. On vous explique la panne sans jargon.'],
  ['Vous décidez', 'Vous avez le prix par écrit. Si réparer ne vaut pas le coup, on vous le dit.'],
  ['On répare', 'On vérifie le résultat avec vous et on note ce qui a été fait.'],
]

export const zone = 'Prix TTC, hors pièces, licences et matériel. Déplacement compris jusqu’à 15 km autour de Merlimont, puis 0,60 € du kilomètre. « Dès » : le prix exact dépend de votre installation, vous l’avez par écrit avant le début.'
export const offres = { Particuliers: particuliers, Entreprises: entreprises }
