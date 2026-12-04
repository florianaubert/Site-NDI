import type { PirateTribute, RoomDefinition, RoomId } from '../types/museum';

export const ROOM_ORDER: RoomId[] = [
  'tableaux',
  'messi',
  'yamal',
  'gta6',
  'pirates-triadou',
];

export const ROOMS: Record<RoomId, RoomDefinition> = {
  tableaux: {
    id: 'tableaux',
    shortLabel: 'Tableaux',
    wheelLabel: 'Tableaux',
    title: 'Galerie des Tableaux Vivants',
    subtitle: 'Quand l’art plastique, le code et la mémoire écologique fusionnent (2006–2046)',
    eraSpan: '2006 — 2046',
    wingName: 'Aile Lumière & Pigments',
    accentColor: '#e9b949',
    wheelColor: '#7c2d12',
    wheelTextColor: '#fef3c7',
    badgeIconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 14l3-3 3 3 4-5 2 3"/><circle cx="8.5" cy="8.5" r="1.2"/><path d="M8 21h8"/></svg>`,
    curatorQuote:
      '« En 2046, un tableau ne se contente plus d’être accroché au mur : il respire la lumière ambiante et raconte quarante ans de création partagée. »',
    curatorName: 'Camille V., Conservatrice des Toiles Temporelles (Promo 2034)',
    introText:
      'Des premières fresques pixel-art des Nuits de l’Info 2006 aux toiles bioluminescentes primées au Concours Lépine 2038, cette galerie rassemble les tableaux qui ont aidé l’Humanité à rêver son futur sans effacer son passé.',
    exhibits: [
      {
        id: 'tab-1',
        year: '2008',
        title: 'La Fresque Collaborative Open-Source',
        provenance: 'Collectif passionné',
        summary:
          'Une toile numérique collective peinte en une seule nuit par 1 200 étudiants à l’aide de pixels vectoriels légers, ancêtre des musées participatifs de 2046.',
        futureImpact:
          'A inspiré la Charte des Musées Ouverts de 2031 : chaque visiteur peut ajouter une touche de mémoire sans altérer l’œuvre originale.',
        artifactCode: 'ARC-TAB-008',
      },
      {
        id: 'tab-2',
        year: '2029',
        title: 'Pigments Algues-Solaire de Marseille',
        provenance: 'Concours Lépine',
        summary:
          'Inventés par un duo d’artisans un peu fous, ces pigments captent l’énergie solaire pour éclairer les musées la nuit sans aucune consommation réseau.',
        futureImpact:
          'En 2046, 80 % des galeries publiques fonctionnent en autonomie lumineuse grâce aux toiles photovoltaïques.',
        artifactCode: 'ARC-TAB-029',
      },
      {
        id: 'tab-3',
        year: '2037',
        title: 'Le Révélateur Optique de Couches Oubliées',
        provenance: 'Hasard heureux',
        summary:
          'En recalibrant un scanner de bibliothèque, une équipe découvre comment afficher simultanément l’esquisse de 2006 et la restauration écologique de 2046.',
        futureImpact:
          'Permet aujourd’hui de voyager à travers l’épaisseur historique d’un même cadre en un simple glissement de loupe.',
        artifactCode: 'ARC-TAB-037',
      },
      {
        id: 'tab-4',
        year: '2044',
        title: '« Nuit Étoilée sur le Pic Saint-Loup »',
        provenance: 'Savant un peu fou',
        summary:
          'Hommage pictural réalisé avec des encres recyclées issues de cartes mères dépolluées. L’œuvre change de nuances selon le nombre de personnes présentes dans la salle.',
        futureImpact:
          'Pièce maîtresse de la 38e Nuit de l’Info, exposée dans la Grande Rotonde de 2046.',
        artifactCode: 'ARC-TAB-044',
      },
    ],
    guidedTour: [
      {
        stepNumber: 1,
        title: 'Entrée sous les cadres solaires',
        narration:
          'Observez la bordure dorée des tableaux : elle ne consomme plus d’électricité depuis 2029 grâce aux pigments issus du Concours Lépine.',
        highlightYear: '2029',
      },
      {
        stepNumber: 2,
        title: 'L’alliance de la main et de l’algorithme sobre',
        narration:
          'En 2046, on a abandonné la génération opaque pour des outils d’aide à la restauration qui respectent les artistes et consomment cent fois moins d’énergie.',
        highlightYear: '2037',
      },
      {
        stepNumber: 3,
        title: 'Votre trace dans le musée',
        narration:
          'Avant de quitter cette salle, utilisez le Révélateur Temporel ci-dessous ou déposez votre coup de pinceau sur la fresque partagée.',
        highlightYear: '2046',
      },
    ],
    interactionTitle: 'Atelier : Révélateur 2006 ↔ 2046 & Toile Libre',
    interactionDescription:
      'Choisissez une toile ci-dessous : faites glisser le curseur temporel pour révéler sa transformation entre 2006 et 2046, ou passez en mode Pinceau pour peindre votre propre fragment de mémoire.',
  },

  messi: {
    id: 'messi',
    shortLabel: 'Messi',
    wheelLabel: 'Messi',
    title: 'Pavillon Lionel Messi',
    subtitle: 'De 2006 à 2046 : Quarante ans d’élégance, de persévérance et de géométrie impossible',
    eraSpan: '2006 — 2046',
    wingName: 'Aile des Légendes du Jeu',
    accentColor: '#38bdf8',
    wheelColor: '#0c4a6e',
    wheelTextColor: '#e0f2fe',
    badgeIconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7l3.2 2.3-1.2 3.7h-4L8.8 9.3z"/><path d="M12 3v4M20.5 9.5l-5.3-.2M17.5 19.2L14 13M6.5 19.2L10 13M3.5 9.5l5.3-.2"/></svg>`,
    curatorQuote:
      '« Certains résolvent des équations sur tableau noir ; lui les traçait au millimètre dans la lucarne opposée, même à 59 ans lors du jubilé holographique de 2046. »',
    curatorName: 'Mateo R., Historien du Mouvement Sportif (Rosario / 2046)',
    introText:
      'En 2006, il disputait sa première Coupe du Monde en même temps que naissait la Nuit de l’Info. Quarante ans plus tard, en 2046, son parcours reste étudié autant en biomécanique qu’en sciences humaines comme un modèle d’humilité et de créativité.',
    exhibits: [
      {
        id: 'mes-1',
        year: '2006',
        title: 'Les Premiers Pas Mondiaux & Le Sombrero de Berlin',
        provenance: 'Hasard heureux',
        summary:
          '2006 marque l’éclosion mondiale du numéro 10 argentin, la même année où les premiers Nuitudiants codaient jusqu’à l’aube.',
        futureImpact:
          'Point d’ancrage de la « Courbe de Rosario », étudiée dès 2028 dans les écoles d’informatique graphique.',
        artifactCode: 'ARC-MES-006',
      },
      {
        id: 'mes-2',
        year: '2022',
        title: 'La Consécration de Lusail & Les 8 Ballons d’Or',
        provenance: 'Collectif passionné',
        summary:
          'Après des années de tentatives, l’alchimie collective offre enfin le trophée suprême, prouvant que la patience bat toujours la précipitation.',
        futureImpact:
          'Devenu en 2035 le cas d’école mondial sur la cohésion d’équipe intergénérationnelle.',
        artifactCode: 'ARC-MES-022',
      },
      {
        id: 'mes-3',
        year: '2034',
        title: 'Les Crampons à Retour Haptique Solidaire',
        provenance: 'Concours Lépine',
        summary:
          'Développés avec la Fondation Messi-Science, ces capteurs traduisent la position du ballon en vibrations spatiales pour les joueurs malvoyants.',
        futureImpact:
          'Adoptés dans tous les tournois inclusifs de 2046 à travers 140 pays.',
        artifactCode: 'ARC-MES-034',
      },
      {
        id: 'mes-4',
        year: '2046',
        title: 'L’Académie Solaire de Football Libre',
        provenance: 'Savant un peu fou',
        summary:
          'En 2046, des terrains communautaires autonomes en énergie stockent les trajectoires légendaires pour coacher gratuitement les jeunes quartiers.',
        futureImpact:
          'Chaque passe réussie alimente l’éclairage nocturne du stade municipal grâce aux dalles piézoélectriques.',
        artifactCode: 'ARC-MES-046',
      },
    ],
    guidedTour: [
      {
        stepNumber: 1,
        title: 'Deux naissances en 2006',
        narration:
          'Notez la coïncidence temporelle : la légende mondiale de Messi et la Nuit de l’Info ont toutes deux pris leur envol en 2006.',
        highlightYear: '2006',
      },
      {
        stepNumber: 2,
        title: 'Le sport comme vecteur d’accessibilité',
        narration:
          'En 2034, l’héritage du maestro dépasse les stades : la technologie haptique ouvre le jeu aux personnes déficientes visuelles.',
        highlightYear: '2034',
      },
      {
        stepNumber: 3,
        title: 'À vous de tirer le coup franc du futur',
        narration:
          'Testez le simulateur balistique ci-dessous pour reproduire sa fameuse trajectoire enroulée autour du mur holographique.',
        highlightYear: '2046',
      },
    ],
    interactionTitle: 'Simulateur : La Frappe Enroulée de 2046',
    interactionDescription:
      'Réglez l’angle et l’effet Magnus pour contourner le mur et loger le ballon dans la lucarne du gardien autonome !',
  },

  yamal: {
    id: 'yamal',
    shortLabel: 'Yamal',
    wheelLabel: 'Yamal',
    title: 'Pavillon Lamine Yamal',
    subtitle: 'L’audace de la jeunesse qui a redessiné l’horizon sportif entre 2024 et 2046',
    eraSpan: '2024 — 2046',
    wingName: 'Aile Nouvelle Génération',
    accentColor: '#34d399',
    wheelColor: '#064e3b',
    wheelTextColor: '#d1fae5',
    badgeIconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>`,
    curatorQuote:
      '« Il avait 16 ans quand il a rappelé au monde qu’il n’y a pas d’âge pour oser l’impossible. En 2046, son nom symbolise la relève créative. »',
    curatorName: 'Sofia L., Conservatrice des Nouveaux Talents (Barcelone / 2046)',
    introText:
      'Si Messi incarne la continuité entre 2006 et 2046, Lamine Yamal est l’étincelle de 2024 qui a traversé les deux décennies suivantes : un symbole pour tous les jeunes développeurs, inventeurs et rêveurs de la Nuit de l’Info.',
    exhibits: [
      {
        id: 'yam-1',
        year: '2024',
        title: 'L’Éclair de Munich à 16 ans',
        provenance: 'Hasard heureux',
        summary:
          'Une frappe du gauche en pleine lucarne lors de l’Euro 2024, faisant ses devoirs entre deux matchs : l’icône immédiate d’une génération connectée mais brillante.',
        futureImpact:
          'Cité dans les manuels de 2032 pour prouver qu’études, fraîcheur et excellence peuvent cohabiter.',
        artifactCode: 'ARC-YAM-024',
      },
      {
        id: 'yam-2',
        year: '2030',
        title: 'La Passe Laser « 304 »',
        provenance: 'Collectif passionné',
        summary:
          'Inspiré par son quartier de Rocafonda (code postal 304), un algorithme libre de détection d’angles de passes improbables est baptisé en son honneur.',
        futureImpact:
          'Utilisé dès 2036 dans la robotique collaborative pour anticiper les trajectoires humaines sans collision.',
        artifactCode: 'ARC-YAM-030',
      },
      {
        id: 'yam-3',
        year: '2038',
        title: 'Le Ballon Zéro-Carbone « Comète 304 »',
        provenance: 'Concours Lépine',
        summary:
          'Fabriqué à partir de mycélium compressé et de caoutchouc marin recyclé, ce ballon conserve un rebond parfait tout en étant 100 % biodégradable.',
        futureImpact:
          'Standard officiel des championnats mondiaux depuis 2041.',
        artifactCode: 'ARC-YAM-038',
      },
      {
        id: 'yam-4',
        year: '2045',
        title: 'Le Pont Mentorat 2026 → 2046',
        provenance: 'Savant un peu fou',
        summary:
          'Programme mondial mêlant ateliers de code nocturnes et tournois urbains pour financer les bourses d’innovation étudiantes.',
        futureImpact:
          'Plus de 50 000 Nuitudiants passés par ces terrains mixtes « Code & Crampons ».',
        artifactCode: 'ARC-YAM-045',
      },
    ],
    guidedTour: [
      {
        stepNumber: 1,
        title: 'L’âge de l’audace',
        narration:
          'En 2024, Lamine Yamal a prouvé que la créativité n’attend pas le diplôme final. Un message direct aux Nuitudiants de 2026 !',
        highlightYear: '2024',
      },
      {
        stepNumber: 2,
        title: 'De Rocafonda 304 au monde entier',
        narration:
          'Ses racines restent gravées dans les algorithmes coopératifs de 2030 et les matériaux écologiques de 2038.',
        highlightYear: '2038',
      },
      {
        stepNumber: 3,
        title: 'Analysez le Radar du Prodige',
        narration:
          'Explorez l’évolution de son profil de 2024 à 2046 et prenez les bonnes décisions tactiques dans le défi interactif.',
        highlightYear: '2046',
      },
    ],
    interactionTitle: 'Radar du Prodige & Vision de Jeu 2024–2046',
    interactionDescription:
      'Comparez l’évolution de ses attributs sur trois époques (2024, 2034, 2046) puis relevez les 3 défis tactiques « Passe 304 ».',
  },

  gta6: {
    id: 'gta6',
    shortLabel: 'GTA6',
    wheelLabel: 'GTA6',
    title: 'Salle GTA VI — L’Odyssée Culturelle',
    subtitle: 'Il est enfin sorti ! De l’attente légendaire de 2013–2026 au chef-d’œuvre durable de 2046',
    eraSpan: '2013 — 2046',
    wingName: 'Aile Patrimoine Numérique',
    accentColor: '#f472b6',
    wheelColor: '#831843',
    wheelTextColor: '#fce7f3',
    badgeIconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 12h4M9 10v4"/><circle cx="15.5" cy="11" r="1"/><circle cx="17.5" cy="13" r="1"/></svg>`,
    curatorQuote:
      '« En 2026, on croyait encore aux mèmes “avant GTA 6”. En 2046, le jeu est classé au patrimoine logiciel pour son accessibilité et son écologie de rendu ! »',
    curatorName: 'Lucas M., Conservateur des Mondes Virtuels (Leonida / 2046)',
    introText:
      'Voyager en 2046 a enfin répondu à la grande question de la décennie : oui, GTA VI est sorti, et il a révolutionné bien plus que le jeu vidéo — notamment la sobriété logicielle et la simulation urbaine pacifiée.',
    exhibits: [
      {
        id: 'gta-1',
        year: '2023',
        title: 'La Bande-Annonce aux 200 Millions de Rêves',
        provenance: 'Collectif passionné',
        summary:
          'Dix ans après le cinquième opus, la planète entière dissèque chaque image néon de Vice City en attendant la sortie.',
        futureImpact:
          'A généré un vocabulaire humoristique universel (« X avant GTA 6 ») archivé au musée des langues vivantes.',
        artifactCode: 'ARC-GTA-023',
      },
      {
        id: 'gta-2',
        year: '2026',
        title: 'Le Lancement Historique & Le Patch Nuit-Blanche',
        provenance: 'Hasard heureux',
        summary:
          'Le jour tant redouté arrive enfin ! Les serveurs tiennent bon grâce à un protocole pair-à-pair improvisé à la dernière minute par des ingénieurs nocturnes.',
        futureImpact:
          'Ce protocole de distribution sobre a servi de base à l’Internet frugale des années 2030.',
        artifactCode: 'ARC-GTA-026',
      },
      {
        id: 'gta-3',
        year: '2033',
        title: 'Le Mode « Leonida Verte » & Jumeau Urbain',
        provenance: 'Savant un peu fou',
        summary:
          'Des urbanistes détournent le moteur de circulation et de marées de GTA 6 pour simuler la montée des eaux en Floride et tester des digues végétales.',
        futureImpact:
          'A permis d’éviter 12 milliards de dégâts côtiers grâce à des simulations publiques compréhensibles par tous.',
        artifactCode: 'ARC-GTA-033',
      },
      {
        id: 'gta-4',
        year: '2046',
        title: 'Édition Universelle Accessible (100 % RGAA)',
        provenance: 'Concours Lépine',
        summary:
          'En 2046, une extension communautaire ajoute navigation sonore 3D, sous-titres contextuels et pilotage à un seul bouton pour tous les joueurs.',
        futureImpact:
          'Modèle étudié chaque année à la Nuit de l’Info pour l’inclusion numérique.',
        artifactCode: 'ARC-GTA-046',
      },
    ],
    guidedTour: [
      {
        stepNumber: 1,
        title: 'L’ère de la Grande Attente',
        narration:
          'Souvenez-vous de 2026 : chaque événement improbable était comparé à la sortie de GTA 6. Le futur nous confirme que la patience a payé !',
        highlightYear: '2026',
      },
      {
        stepNumber: 2,
        title: 'Du divertissement à l’écologie urbaine',
        narration:
          'Dès 2033, son moteur météorologique sert aux climatologues pour protéger les littoraux avec des solutions fondées sur la nature.',
        highlightYear: '2033',
      },
      {
        stepNumber: 3,
        title: 'Branchez-vous sur Vice City Radio 2046',
        narration:
          'Explorez notre terminal néon interactif ci-dessous pour écouter les flashs radio de 2026 à 2046 et parcourir les cartes postales.',
        highlightYear: '2046',
      },
    ],
    interactionTitle: 'Terminal Vice City 2046 — Radio & Cartes Postales',
    interactionDescription:
      'Changez de fréquence sur le poste rétro-futuriste pour capter les archives sonores textuelles de Leonida entre 2026 et 2046.',
  },

  'pirates-triadou': {
    id: 'pirates-triadou',
    shortLabel: 'Pirates du Triadou',
    wheelLabel: 'Pirates du Triadou',
    title: 'La Reconnaissance des Pirates du Triadou',
    subtitle: 'Hommage solennel au collectif légendaire qui a veillé sur le code, la convivialité et le Pic Saint-Loup (2006–2046)',
    eraSpan: '2006 — 2046',
    wingName: 'Sanctuaire d’Honneur',
    accentColor: '#fb923c',
    wheelColor: '#431407',
    wheelTextColor: '#ffedd5',
    badgeIconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.3 7.2 17.9l.9-5.4L4.2 8.7l5.4-.8z"/><path d="M5 21h14"/></svg>`,
    curatorQuote:
      '« Sans les Pirates du Triadou, la flotte des Nuitudiants aurait sombré dans les bugs de 3 heures du matin. En 2046, leur nom est gravé dans le laiton du musée ! »',
    curatorName: 'Amiral H., Archiviste en chef du Pic Saint-Loup (2046)',
    introText:
      'Parmi toutes les découvertes rapportées de 2046, aucune n’est plus émouvante que la reconnaissance officielle des Pirates du Triadou. Nés entre les garrigues du Triadou et les amphithéâtres de la Nuit de l’Info, ces pirates bienveillants ont transformé l’entraide, l’humour et l’ingéniosité artisanale en trésor public de l’Humanité.',
    exhibits: [
      {
        id: 'tri-1',
        year: '2016',
        title: 'Le Pavillon Noir de la Bienveillance',
        provenance: 'Collectif passionné',
        summary:
          'Lors d’une nuit glaciale au pied du Pic Saint-Loup, les Pirates du Triadou partagent café, câbles réseau et rustines TypeScript à toutes les équipes en détresse.',
        futureImpact:
          'Naissance du « Code de la Flibuste Solidaire » : on ne pille que les bugs, jamais les idées des autres.',
        artifactCode: 'ARC-TRI-016',
      },
      {
        id: 'tri-2',
        year: '2026',
        title: 'La Grande Carte du Triadou (20e Édition)',
        provenance: 'Hasard heureux',
        summary:
          'En 2026, alors que les souvenirs du futur vacillent, leur boussole en laiton stabilise la connexion entre les équipes d’hier et d’aujourd’hui.',
        futureImpact:
          'Célébrée lors de cette 20e édition comme le véritable gouvernail du Chronomusée.',
        artifactCode: 'ARC-TRI-026',
      },
      {
        id: 'tri-3',
        year: '2035',
        title: 'Le Serveur Éolien de la Garrigue',
        provenance: 'Concours Lépine',
        summary:
          'Fabriqué à partir de vieilles dynamos de vélo et de cartes de récupération, ce mini-datacenter héberge des archives libres au cœur du Triadou.',
        futureImpact:
          'Primé au Concours Lépine pour sa sobriété : zéro eau consommée, 100 % refroidi par la tramontane.',
        artifactCode: 'ARC-TRI-035',
      },
      {
        id: 'tri-4',
        year: '2046',
        title: 'Décret Officiel de Reconnaissance Éternelle',
        provenance: 'Savant un peu fou',
        summary:
          'Le Haut Conseil des Réussites Humaines décerne aux Pirates du Triadou la Médaille de l’Ingéniosité Nocturne et leur dédie une salle permanente.',
        futureImpact:
          'Chaque visiteur peut allumer une lanterne d’hommage et signer le Livre d’Or de reconnaissance.',
        artifactCode: 'ARC-TRI-046',
      },
    ],
    guidedTour: [
      {
        stepNumber: 1,
        title: 'Le serment des Pirates du Triadou',
        narration:
          'Ici, pirater signifie réparer l’impossible avec les moyens du bord, partager son savoir et garder le sourire jusqu’au lever du soleil.',
        highlightYear: '2016',
      },
      {
        stepNumber: 2,
        title: 'Des garrigues de l’Hérault aux étoiles de 2046',
        narration:
          'Leurs inventions frugales de 2035 alimentent encore le serveur principal de ce musée temporel.',
        highlightYear: '2035',
      },
      {
        stepNumber: 3,
        title: 'Signez la Reconnaissance Officielle',
        narration:
          'Allumez une lanterne d’hommage et inscrivez votre message dans le Registre des Pirates du Triadou ci-dessous.',
        highlightYear: '2046',
      },
    ],
    interactionTitle: 'Sanctuaire : Boussole du Triadou & Registre de Reconnaissance',
    interactionDescription:
      'Orientez la boussole du Pic Saint-Loup, allumez une lanterne d’hommage et signez le décret de reconnaissance des Pirates du Triadou.',
  },
};

export const INITIAL_PIRATE_TRIBUTES: PirateTribute[] = [
  {
    id: 'seed-1',
    author: 'Capitaine Noémie',
    promo: 'Nuit de l’Info 2026',
    message:
      'Merci aux Pirates du Triadou d’avoir sauvé notre déploiement à 4h12 du matin avec le sourire et des crêpes chaudes !',
    timestamp: '2026-12-04 04:12',
  },
  {
    id: 'seed-2',
    author: 'Équipage Pic-Code',
    promo: 'Édition 2036',
    message:
      'Votre serveur éolien du Triadou tourne toujours sans un seul watt gaspillé. Respect éternel de tout le littoral !',
    timestamp: '2036-12-05 02:30',
  },
  {
    id: 'seed-3',
    author: 'Archiviste 2046',
    promo: 'Chronomusée',
    message:
      'Reconnaissance officielle gravée pour l’éternité : sans les Pirates du Triadou, aucune de nos mémoires du futur n’aurait tenu.',
    timestamp: '2046-12-06 07:00',
  },
];
