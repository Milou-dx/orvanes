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
  { nom: 'Dépannage', groupe: 'Réparer', detail: 'Votre PC rame, plante ou ne démarre plus. On cherche la panne et on vous dit si la réparation vaut le coup.', des: '35 €', action: 'Décrire ma panne',
    quand: 'L’ordinateur met dix minutes à s’allumer, affiche des publicités, s’éteint tout seul ou reste bloqué sur un écran bleu.',
    fait: 'On vous pose quelques questions, puis on regarde le disque, la mémoire, Windows et les logiciels. On vous dit d’où ça vient et ce que coûte la réparation. À la fin, on redémarre et on vérifie avec vous.',
    tarifs: [['Diagnostic', '35 €'], ['Aide à distance', '35 € / h'], ['Dépannage chez vous', '49 € / h'], ['Virus et logiciels indésirables retirés', '59 €'], ['Windows réinstallé', '79 €']] },
  { nom: 'Montage PC', groupe: 'S’équiper', detail: 'Pour jouer ou pour travailler. Vous validez la liste des pièces, on monte le PC et on le teste.', des: '99 €', action: 'Parler de mon PC',
    quand: 'Vous voulez un PC adapté à vos jeux, à vos logiciels ou à votre budget, ou vous avez déjà les pièces.',
    fait: 'On vérifie que les pièces vont ensemble, on monte, on range les câbles, on installe Windows et les pilotes. Le PC tourne ensuite à fond pendant qu’on surveille les températures.',
    tarifs: [['Montage, Windows et tests', '99 €']] },
  { nom: 'Amélioration', groupe: 'Réparer', detail: 'Avant de racheter un PC, voyez ce qu’un SSD ou un peu de mémoire peut faire pour le vôtre.', des: '39 €', action: 'Améliorer mon PC',
    quand: 'Le PC marche encore, mais il est lent, il chauffe, il fait du bruit ou il n’a plus de place.',
    fait: 'On regarde ce qui le freine et ce que la carte mère accepte. On change la pièce, on reprend vos fichiers et on compare avant et après.',
    tarifs: [['SSD ou mémoire ajoutés', '39 €'], ['Ancien disque copié sur le nouveau', '39 €'], ['Nettoyage et pâte thermique', '59 €']] },
  { nom: 'Installation', groupe: 'S’équiper', detail: 'Nouveau PC, imprimante, passage à Windows 11. On reprend vos fichiers et on vérifie avec vous.', des: '49 €', action: 'Faire installer',
    quand: 'Vous venez d’acheter un PC ou une imprimante, ou votre PC est resté sous Windows 10, qui ne reçoit plus de mises à jour gratuites.',
    fait: 'On regarde si votre PC accepte Windows 11, on sauvegarde, puis on installe. Pour un nouveau PC, on reprend vos fichiers et vos mails depuis l’ancien.',
    tarifs: [['Imprimante', '49 €'], ['Passage à Windows 11', '59 €'], ['Nouveau PC, avec vos anciens fichiers', '89 €']] },
  { nom: 'Wi-Fi maison', groupe: 'Internet et fichiers', detail: 'On repère les pièces où ça ne capte pas, puis on règle la box ou on installe un répéteur.', des: '49 €', action: 'Améliorer mon Wi-Fi',
    quand: 'La vidéo coupe dans la chambre, le signal ne passe pas l’étage ou vous venez de changer de box.',
    fait: 'On mesure le signal pièce par pièce. On commence par déplacer et régler la box, et on n’ajoute un répéteur ou un kit mesh que si ça ne suffit pas. On ne perce pas et on ne tire pas de câble dans les murs.',
    tarifs: [['Box branchée et réglée', '49 €'], ['Répéteur installé', '59 €'], ['Kit mesh installé', '79 €']] },
  { nom: 'Sauvegarde', groupe: 'Internet et fichiers', detail: 'Vos photos et vos papiers sont copiés tout seuls, à deux endroits.', des: '59 €', action: 'Protéger mes fichiers',
    quand: 'Vos photos n’existent que sur un seul appareil, ou vous copiez tout à la main quand vous y pensez.',
    fait: 'On met en place une copie automatique sur un disque ou en ligne, puis on ouvre un fichier copié pour s’assurer qu’il est bon. Un disque en panne demande un laboratoire spécialisé : ça, on ne le fait pas.',
    tarifs: [['Sauvegarde automatique mise en place', '59 €'], ['Petit NAS familial installé', 'dès 149 €']] },
  { nom: 'Protection', groupe: 'Internet et fichiers', detail: 'Mots de passe, double authentification, arnaques, contrôle parental. On règle tout avec vous.', des: '35 € / h', action: 'Me protéger',
    quand: 'Vous avez reçu un message louche, vous utilisez le même mot de passe partout ou vous donnez un PC à un enfant.',
    fait: 'On range vos mots de passe dans un gestionnaire, on active la double authentification sur vos comptes importants et on regarde ensemble à quoi ressemble une arnaque. Vous gardez la souris.',
    tarifs: [['Séance à distance', '35 € / h'], ['Séance chez vous', '49 € / h'], ['Contrôle parental réglé', '49 €'], ['Disque effacé avant de vendre ou donner un PC', '39 €']] },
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
// de câblage dans les murs ni de récupération de disque en panne. `groupe` : titre sous lequel le service est rangé dans les tarifs.
export const entreprises = [
  { nom: 'Forfait maintenance', fort: true, detail: 'On suit vos PC tous les mois. Les visites sur place passent à 49 € de l’heure.', des: '39 € / mois', action: 'Demander le forfait',
    quand: 'Vous avez quelques PC, personne pour s’en occuper, et vous voulez éviter la panne un lundi matin.',
    fait: 'Chaque mois, on passe les mises à jour, on contrôle l’antivirus et l’espace disque et on vérifie que les sauvegardes sont bien parties. On vous écrit ce qu’on a fait et ce qu’il faudra remplacer.',
    tarifs: [['Par PC : mises à jour, sauvegardes vérifiées et 30 min d’aide à distance', '39 € / mois'], ['Visite sur place au forfait', '49 € / h']] },
  { nom: 'Support', groupe: 'Postes et utilisateurs', detail: 'Un poste bloqué, un logiciel qui refuse de s’ouvrir. On intervient à distance ou au bureau, sans abonnement.', des: '59 € / h', action: 'Demander de l’aide',
    quand: 'Un poste ne démarre plus, un logiciel plante, l’imprimante refuse tout le monde.',
    fait: 'On prend la main à distance, avec votre accord. Si la panne est matérielle, on vient au bureau. Vous payez le temps passé.',
    tarifs: [['À distance ou sur place', '59 € / h']] },
  { nom: 'Postes Windows 11', groupe: 'Postes et utilisateurs', detail: 'Le PC du nouveau salarié est prêt le jour de son arrivée.', des: '39 €', action: 'Préparer des postes',
    quand: 'Quelqu’un arrive dans l’équipe, vous renouvelez vos PC ou il vous reste des postes sous Windows 10.',
    fait: 'On installe Windows 11 et vos logiciels, on relie le PC à votre domaine ou à Microsoft 365, on ajoute l’imprimante et les dossiers partagés. La personne ouvre sa session et travaille.',
    tarifs: [['PC préparé, logiciels compris', '79 €'], ['Fichiers de l’ancien PC repris', '39 €'], ['PC gardé, passé de Windows 10 à 11', '59 €']] },
  { nom: 'Comptes et droits', groupe: 'Postes et utilisateurs', detail: 'Chacun ouvre les dossiers dont il a besoin, et pas les autres.', des: '29 €', action: 'Gérer nos comptes',
    quand: 'Tout le monde partage le même mot de passe, ou un ancien salarié a encore accès aux dossiers.',
    fait: 'On crée un compte par personne et on règle les accès par équipe, dans Active Directory ou Microsoft 365. Quand quelqu’un part, on ferme son compte et on garde ses fichiers.',
    tarifs: [['Compte créé ou fermé, avec ses accès', '29 €'], ['Droits des dossiers remis au propre', 'dès 149 €'], ['Règles communes à tous les postes (GPO)', 'dès 149 €']] },
  { nom: 'État des lieux', groupe: 'Postes et utilisateurs', detail: 'La liste de vos PC, de leur état et de ce qu’il faut remplacer en premier.', des: '149 €', action: 'Faire le point',
    quand: 'Vous ne savez plus combien de PC vous avez, ni lesquels sont encore à jour.',
    fait: 'On passe sur chaque poste : âge, version de Windows, espace disque, antivirus, sauvegarde. Vous recevez un tableau et une liste courte de ce qui presse, avec les prix.',
    tarifs: [['Jusqu’à 10 postes, tableau et conseils compris', '149 €']] },
  { nom: 'Réseau', groupe: 'Réseau et accès', detail: 'Switch, adresses IP, réseau à part pour les invités.', des: '59 €', action: 'Parler du réseau',
    quand: 'Des postes perdent la connexion, deux appareils se gênent ou vos clients utilisent le même réseau que votre compta.',
    fait: 'On dresse le plan de vos appareils, on configure le switch et on sépare ce qui doit l’être avec des VLAN. Vous gardez le plan. Pour poser des prises ou tirer des câbles, il faut un électricien.',
    tarifs: [['Imprimante réseau installée', '59 €'], ['Switch configuré', 'dès 89 €'], ['Adresses et noms du réseau (DHCP, DNS)', 'dès 149 €'], ['Réseau séparé pour les invités (VLAN)', 'dès 190 €']] },
  { nom: 'Pare-feu et VPN', groupe: 'Réseau et accès', detail: 'On ferme ce qui n’a pas à être ouvert, et l’équipe se connecte de la maison par un accès chiffré.', des: '190 €', action: 'Sécuriser nos accès',
    quand: 'Vous vous connectez au bureau depuis chez vous, ou personne n’a regardé le pare-feu depuis son installation.',
    fait: 'On relit les règles du pare-feu avec vous et on retire celles qui ne servent plus. Pour le télétravail, on installe un VPN et on le teste depuis l’extérieur.',
    tarifs: [['Règles du pare-feu revues', 'dès 190 €'], ['Accès à distance par VPN', 'dès 190 €']] },
  { nom: 'Sécurité des postes', groupe: 'Réseau et accès', detail: 'Les mises à jour, la double authentification et une équipe qui repère les faux mails.', des: '90 €', action: 'Protéger notre équipe',
    quand: 'Des mots de passe traînent sur des post-it, ou quelqu’un a déjà cliqué sur un faux mail.',
    fait: 'On met les PC à jour et on active la double authentification. Puis on réunit l’équipe une heure, avec de vrais exemples de faux mails.',
    tarifs: [['Séance d’une heure pour l’équipe', '90 €'], ['Mises à jour et double authentification, jusqu’à 5 PC', '149 €']] },
  { nom: 'Windows Server', groupe: 'Serveurs et sauvegardes', detail: 'Un serveur pour les comptes, les dossiers et les mises à jour.', des: '290 €', action: 'Parler du serveur',
    quand: 'Vous dépassez quatre ou cinq postes et chaque PC se règle à la main.',
    fait: 'On installe Windows Server avec Active Directory, DNS et DHCP, sur une machine ou dans une machine virtuelle. Les comptes et les règles se gèrent ensuite à un seul endroit.',
    tarifs: [['Mises à jour gérées par le serveur (WSUS)', 'dès 290 €'], ['Serveur et Active Directory installés', 'dès 490 €']] },
  { nom: 'Changement de domaine', groupe: 'Serveurs et sauvegardes', detail: 'Vos comptes et vos postes passent sur un nouveau domaine Active Directory.', des: '29 € / poste', action: 'Préparer la bascule',
    quand: 'Votre société change de nom, en rejoint une autre, ou votre vieux serveur part à la retraite.',
    fait: 'On fait la liste des comptes et des droits, on teste sur un poste, puis on bascule par petits groupes. On reste là les jours suivants pour les accès qui manquent.',
    tarifs: [['Préparation et nouveau domaine', 'dès 490 €'], ['Bascule', '29 € / poste']] },
  { nom: 'Linux et Docker', groupe: 'Serveurs et sauvegardes', detail: 'Un serveur Debian ou Ubuntu installé, protégé et sauvegardé.', des: '149 €', action: 'Parler de Linux',
    quand: 'Un logiciel que vous utilisez demande un serveur Linux, ou vous avez un VPS dont personne ne s’occupe.',
    fait: 'On installe le système, on limite les accès au VPN et on fait tourner chaque service dans son conteneur, en HTTPS. Vous recevez la marche à suivre pour redémarrer.',
    tarifs: [['Service ajouté dans un conteneur', 'dès 149 €'], ['Serveur installé et protégé', 'dès 290 €']] },
  { nom: 'Sauvegarde', groupe: 'Serveurs et sauvegardes', detail: 'On copie vos fichiers à deux endroits, puis on essaie d’en récupérer un.', des: '59 €', action: 'Sauvegarder nos fichiers',
    quand: 'Personne n’a essayé de récupérer un fichier depuis longtemps, ou tout est copié au même endroit.',
    fait: 'On règle une copie automatique sur un NAS et une deuxième hors du bureau. Puis on supprime un fichier test et on le récupère devant vous.',
    tarifs: [['Test de restauration', '59 €'], ['Sauvegarde automatique mise en place', 'dès 149 €'], ['NAS installé, dossiers partagés', 'dès 249 €']] },
]

// Exemples de demandes par mail, affichés « Exemple » à l'écran. `service` : nom dans `entreprises`.
export const echanges = [
  { dit: 'L’imprimante du 2e ne marche plus.', affiche: 4, outil: 'À distance', detail: 'Adresse IP en double', repond: 'C’est bon, vous pouvez imprimer.',
    service: 'Réseau', taches: ['Switch configuré', 'Réseau séparé pour les invités', 'Imprimantes partagées', 'Adresses IP et DNS'] },
  { dit: 'Une collègue arrive lundi.', affiche: 10, outil: 'Préparation du poste', detail: 'Windows 11, compte, logiciels', repond: 'Son PC et son compte sont prêts.',
    service: 'Postes Windows 11', taches: ['PC installé et mis à jour', 'Vos logiciels installés', 'Fichiers de l’ancien PC repris', 'Premier démarrage fait ensemble'] },
  { dit: 'Elle n’a pas accès à la compta.', affiche: 11, outil: 'Comptes et droits', detail: 'Groupe Active Directory', repond: 'C’est fait, elle peut essayer.',
    service: 'Comptes et droits', taches: ['Arrivées et départs suivis', 'Droits réglés par équipe', 'Comptes Microsoft 365', 'Double authentification'] },
  { dit: 'Nos sauvegardes marchent bien ?', affiche: 6, outil: 'Test de restauration', detail: 'Un fichier repris au hasard', repond: 'Oui, on a récupéré le fichier.',
    service: 'Sauvegarde', taches: ['Copie automatique sur un NAS', 'Deuxième copie hors du bureau', 'Un fichier récupéré pour vérifier', 'Marche à suivre expliquée'] },
]

// `cadre` : largeur / hauteur du cadre dans la scène, à la forme de la machine.
export const machines = [
  { nom: 'PC portable', cadre: 16 / 10, detail: 'Lent, bloqué, infecté ou qui ne charge plus. On commence par le diagnostic.', des: '35 €' },
  { nom: 'PC fixe', cadre: 9 / 16, detail: 'On le répare, on le nettoie, on change une pièce ou on en monte un neuf.', des: '39 €' },
  { nom: 'Imprimante', cadre: 4 / 3, detail: 'Reliée au Wi-Fi et visible depuis tous vos PC.', des: '49 €' },
  { nom: 'Box et Wi-Fi', cadre: 1, detail: 'On règle la box, puis on ajoute un répéteur s’il le faut.', des: '49 €' },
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
