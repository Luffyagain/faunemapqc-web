export const CATEGORIES_SURVIE = [
  { id: 'all', label: 'Tout', icon: '🧭' },
  { id: 'fire', label: 'Feu', icon: '🔥' },
  { id: 'water', label: 'Eau', icon: '💧' },
  { id: 'shelter', label: 'Abri', icon: '⛺' },
  { id: 'navigation', label: 'Navigation', icon: '🧭' },
  { id: 'food', label: 'Alimentation', icon: '🌿' },
  { id: 'wildlife', label: 'Faune & Traces', icon: '🐾' },
  { id: 'safety', label: 'Sécurité', icon: '⛑️' },
];

export const LECONS_SURVIE = [
  // ==================== FEU (2) ====================
  {
    id: 'making-fire',
    category: 'fire',
    mode: 'steps',
    title: 'Allumer un feu de camp',
    subtitle: '6 étapes • Préparation, allumage et extinction sécuritaire',
    icon: '🔥',
    accent: '#FF7043',
    stages: [
      {
        title: '1. Récolter les trois calibres de bois',
        summary:
          'Rassemble tout le combustible avant de craquer la moindre allumette : amadou, petit bois et bois de chauffage.',
        steps: [
          'Amadou (épaisseur d’un cheveu) : écorce de bouleau blanc détachée naturellement, copeaux fins (« feather stick ») ou herbes sèches.',
          'Petit bois (épaisseur d’un crayon à un pouce) : brindilles mortes encore attachées au bas des épinettes ou sapins (plus sèches qu’au sol).',
          'Bois de chauffage (épaisseur du poignet) : bûches fendues de bouleau jaune, d’érable ou de pin sec.',
          'Préparer une réserve d’eau ou de neige à portée de main avant l’allumage.',
        ],
        tip: 'En forêt boréale humide, fends une bûche morte en deux : le cœur reste toujours sec même après la pluie.',
      },
      {
        title: '2. Préparer le foyer',
        summary: 'Isoler le feu du sol organique et du vent.',
        steps: [
          'Dégager l’humus, les aiguilles et les racines jusqu’au sol minéral (sable, gravier ou roche) sur 1,5 m de diamètre.',
          'En hiver sur neige profonde, bâtir une plateforme de rondins verts côte à côte pour éviter que les braises ne s’enfoncent.',
          'Monter un muret de pierres basses côté vent pour réfléchir la chaleur sans étouffer le tirage.',
        ],
        tip: 'Ne jamais utiliser de pierres prélevées directement dans un ruisseau : l’eau piégée dedans peut les faire éclater à la chaleur.',
      },
      {
        title: '3. Monter la structure (tipi ou rondins)',
        summary: 'Assurer la circulation de l’oxygène de bas en haut.',
        steps: [
          'Déposer un lit d’écorce sèche au centre pour couper l’humidité du sol.',
          'Placer la boule d’amadou au cœur, puis dresser le petit bois en cône (tipi) en laissant une ouverture face au vent.',
          'Garder les grosses bûches à côté : elles étoufferaient la flamme si on les pose trop tôt.',
        ],
        tip: 'Un feu meurt presque toujours par manque d’air ou par un saut de calibre trop brusque.',
      },
      {
        title: '4. Allumer l’amadou',
        summary: 'Transférer la flamme sans précipitation.',
        steps: [
          'Allumer l’amadou par le bas côté vent pour que la flamme monte naturellement dans le cône de brindilles.',
          'Dès que le petit bois crépite, ajouter progressivement des branches de la taille d’un doigt.',
        ],
        tip: 'Avec une pierre à feu (ferrocérium), bloque la lame et tire la tige vers l’arrière pour ne pas disperser ton nid d’amadou.',
      },
      {
        title: '5. Entretenir la braise',
        summary: 'Produire un lit de braises durables.',
        steps: [
          'Une fois le cône effondré en braises rouges, croiser les bûches de bois franc par-dessus.',
          'Stocker les bûches légèrement humides près du cercle pour les sécher par rayonnement.',
        ],
        tip: 'Une fumée blanche épaisse indique du bois vert ou humide ; une flamme claire presque sans fumée signe une combustion optimale.',
      },
      {
        title: '6. Éteindre complètement',
        summary: 'Zéro braise active dans l’humus boréal (feu de tourbe).',
        steps: [
          'Étaler les braises et les bûches calcinées avec un bâton.',
          'Arroser abondamment d’eau, remuer les cendres, puis arroser une seconde fois.',
          'Tester avec le dos de la main au-dessus des cendres : aucune chaleur ne doit subsister.',
        ],
        tip: 'Au Québec, un feu mal éteint peut couver sous la mousse de sphaigne pendant des jours avant de repartir.',
      },
    ],
  },
  {
    id: 'bow-drill-fire',
    category: 'fire',
    mode: 'steps',
    title: 'Feu par friction (archet)',
    subtitle: '6 étapes • Obtenir une braise sans allumette ni briquet',
    icon: '🪵',
    accent: '#FF8A65',
    stages: [
      {
        title: '1. Choisir le bon bois',
        summary: 'Bois tendre, sec et non résineux pour la planchette et le foret.',
        steps: [
          'Privilégier le cèdre blanc (thuya), le peuplier faux-tremble, le saule ou le tilleul morts sur pied.',
          'Éviter l’épinette ou le pin riches en résine qui glacent la pointe au lieu de produire de la poussière.',
        ],
        tip: 'Test de l’ongle : si ton ongle marque facilement le bois sans qu’il s’effrite en poudre pourrie, il est idéal.',
      },
      {
        title: '2. Tailler les 4 pièces',
        summary: 'Planchette, foret, paumelle et archet.',
        steps: [
          'Planchette : plate, épaisse de 1,5 à 2 cm, large de 6 cm.',
          'Foret (drille) : droit, diamètre du pouce, longueur d’un avant-bras, pointe basse arrondie et pointe haute taillée en crayon.',
          'Paumelle (bloc d’appui) : bois dur ou pierre creuse lubrifiée avec de la sève ou du sébum du front.',
          'Archet : branche rigide légèrement courbée de la longueur du bras avec cordelette paracorde ou lacet.',
        ],
        tip: 'Plus la paumelle glisse sans friction en haut, plus toute ton énergie se concentre en bas.',
      },
      {
        title: '3. Préparer l’encoche en V',
        summary: 'C’est l’encoche qui recueille la sciure chaude pour former la braise.',
        steps: [
          'Creuser une petite cuvette à 1,5 cm du bord de la planchette et faire un premier rodage à l’archet.',
          'Découper une encoche en « V » partant du bord jusqu’au centre exact de la cuvette.',
          'Glisser un morceau d’écorce sèche sous l’encoche pour récupérer la braise.',
        ],
        tip: 'Une encoche trop étroite bloque la sciure ; trop large, elle disperse la chaleur.',
      },
      {
        title: '4. Adopter la posture stable',
        summary: 'Bloquer le poignet contre le tibia pour éviter tout jeu latéral.',
        steps: [
          'Poser le pied gauche sur la planchette tout près de l’encoche.',
          'Caler fermement le poignet gauche contre l’avant du tibia gauche.',
          'Effectuer des mouvements longs, réguliers et horizontaux avec l’archet.',
        ],
        tip: 'Ne force pas dès le début : chauffe d’abord le bois, puis augmente la pression et la vitesse quand la fumée apparaît.',
      },
      {
        title: '5. Former la braise autonome',
        summary: 'Continuer jusqu’à ce que le cône de poussière fume seul.',
        steps: [
          'Lorsque la fumée blanche devient dense et monte du tas de sciure noire, donner 15 coups rapides supplémentaires.',
          'Retirer délicatement le foret et la planchette sans bousculer le cône incandescent.',
        ],
        tip: 'Prends 10 secondes pour respirer : une vraie braise tient plusieurs minutes.',
      },
      {
        title: '6. Transférer dans le nid d’amadou',
        summary: 'Souffler doucement jusqu’à l’embrasement.',
        steps: [
          'Basculer la braise au centre du nid d’écorce de bouleau effilochée et refermer légèrement en coquille.',
          'Souffler par longues expirations régulières en tenant le nid au-dessus du niveau des yeux (pour éviter la fumée).',
        ],
        tip: 'Dès que la flamme jaillit, dépose le nid sous le tipi de brindilles déjà prêt.',
      },
    ],
  },

  // ==================== EAU (2) ====================
  {
    id: 'filtering-water',
    category: 'water',
    mode: 'steps',
    title: 'Filtrer et purifier l’eau',
    subtitle: '6 étapes • Éliminer sédiments, parasites et bactéries',
    icon: '💧',
    accent: '#4FC3F7',
    stages: [
      {
        title: '1. Choisir la meilleure source disponible',
        summary: 'Préférer l’eau courante claire à l’eau stagnante.',
        steps: [
          'Privilégier une source jaillissante, un ruisseau de montagne rapide ou un grand lac loin des rives vaseuses.',
          'Éviter l’eau près des huttes de castors (risque élevé de Giardia — « fièvre du castor »).',
        ],
        tip: 'Même limpide en apparence, aucune eau de surface au Québec n’est garantie sans protozoaires.',
      },
      {
        title: '2. Décantation et pré-filtration',
        summary: 'Retirer les matières en suspension avant purification.',
        steps: [
          'Laisser reposer l’eau trouble 20 à 30 minutes dans un récipient pour que le limon tombe au fond.',
          'Filtrer l’eau claire du dessus à travers un foulard, un bandana ou un filtre à café.',
        ],
        tip: 'Une eau pré-filtrée préserve la cartouche de ton filtre et améliore l’efficacité des pastilles chimiques.',
      },
      {
        title: '3. Monter un filtre naturel de secours',
        summary: 'En l’absence de filtre commercial, clarifier l’eau par couches.',
        steps: [
          'Utiliser une bouteille coupée ou un cône d’écorce de bouleau percé à la base.',
          'Superposer de bas en haut : herbe/tissu, charbon de bois écrasé (issu d’un feu éteint), sable fin, puis gravier.',
          'Rincer le montage avec de l’eau jusqu’à ce qu’elle ressorte claire.',
        ],
        tip: 'Un filtre artisanal clarifie l’eau et réduit les odeurs, mais ne tue pas les virus ni les bactéries : fais toujours bouillir ensuite.',
      },
      {
        title: '4. Désinfection par ébullition (référence absolue)',
        summary: 'La méthode la plus fiable contre tous les agents pathogènes.',
        steps: [
          'Porter l’eau à gros bouillons pendant au moins 1 minute complète (3 minutes au-dessus de 2 000 m).',
          'Laisser refroidir dans un récipient propre et couvert.',
        ],
        tip: 'Pour enlever le goût plat de l’eau bouillie, transvase-la plusieurs fois d’un contenant à l’autre pour la réoxygéner.',
      },
      {
        title: '5. Traitement chimique ou UV (option alternative)',
        summary: 'Pastilles de dioxyde de chlore ou stérilisateur UV.',
        steps: [
          'Suivre le dosage indiqué sur l’emballage et patienter 30 minutes (jusqu’à 4 heures en eau très froide pour Cryptosporidium).',
          'Desserrer légèrement le bouchon pour laisser un filet d’eau traitée nettoyer le filetage du goulot.',
        ],
        tip: 'L’eau glacée ralentit fortement les réactions chimiques : réchauffe la gourde dans ton manteau.',
      },
      {
        title: '6. Stocker sans recontaminer',
        summary: 'Séparer strictement les contenants « eau brute » et « eau potable ».',
        steps: [
          'Marquer clairement la gourde d’eau non traitée.',
          'Boire par petites gorgées régulières avant même de ressentir la soif.',
        ],
        tip: 'Une déshydratation de seulement 2 % réduit déjà la vigilance et accélère le refroidissement corporel.',
      },
    ],
  },
  {
    id: 'finding-water',
    category: 'water',
    mode: 'steps',
    title: 'Trouver de l’eau en forêt',
    subtitle: '6 étapes • Lire le relief, la végétation et la neige',
    icon: '🏞️',
    accent: '#29B6F6',
    stages: [
      {
        title: '1. Lire la topographie',
        summary: 'L’eau suit toujours la gravité vers les points bas.',
        steps: [
          'Descendre vers le fond des vallées, les ravins et le pied des versants rocheux.',
          'Repérer les falaises suintantes ou les lignes de végétation plus verte sur les pentes.',
        ],
        tip: 'Sur ta carte topo FauneMapQC, suis les courbes de niveau en « V » pointant vers l’amont : ce sont des talwegs.',
      },
      {
        title: '2. Observer les essences indicatrices',
        summary: 'Certains arbres et arbustes exigent une nappe proche.',
        steps: [
          'Repérer les saules, aulnes rugueux, peupliers baumiers, cèdres blancs et quenouilles.',
          'Creuser un trou de 40 à 60 cm dans le lit d’un ruisseau asséché au creux d’un méandre extérieur.',
        ],
        tip: 'L’eau qui s’infiltre dans un puisard creusé dans le sable est déjà naturellement pré-filtrée.',
      },
      {
        title: '3. Suivre les indices animaux',
        summary: 'La faune converge vers les points d’eau à l’aube et au crépuscule.',
        steps: [
          'Observer les sentiers d’orignaux ou de cerfs qui convergent en étoile vers un bas-fond.',
          'Repérer le vol bas des oiseaux granivores le matin et le soir, ainsi que les nuées d’insectes.',
        ],
        tip: 'Les traces de mammifères descendant une pente mènent très souvent à un ruisseau ou un lac à castor.',
      },
      {
        title: '4. Collecter la pluie et la rosée',
        summary: 'Exploiter les surfaces imperméables.',
        steps: [
          'Tendre une bâche propre en entonnoir vers une marmite lors d’une averse.',
          'Éponger la rosée matinale sur les herbes hautes avec un linge propre puis l’essorer.',
        ],
        tip: 'L’eau de pluie recueillie directement sur une toile propre ne nécessite généralement pas de filtration.',
      },
      {
        title: '5. Faire fondre la neige en hiver',
        summary: 'Ne jamais manger de neige directement : cela provoque l’hypothermie.',
        steps: [
          'Toujours mettre un fond d’eau liquide (5 cm) dans la casserole avant d’ajouter la neige pour éviter de brûler le métal.',
          'Préférer la glace bleue ou la neige tassée du fond : elle contient beaucoup plus d’eau que la poudreuse fraîche.',
        ],
        tip: 'Manger de la neige oblige ton corps à dépenser une énergie précieuse pour la réchauffer de -15 °C à +37 °C.',
      },
      {
        title: '6. Rationner l’effort plutôt que l’eau',
        summary: 'Préserver ses réserves hydriques.',
        steps: [
          'Éviter les efforts intenses aux heures les plus chaudes et ouvrir ses couches de vêtements pour limiter la transpiration.',
          'Éviter l’alcool et l’excès de caféine qui accélèrent la perte hydrique.',
        ],
        tip: 'Rationne ta sueur, jamais ta gourde : boire ce que tu as garde ton jugement lucide.',
      },
    ],
  },

  // ==================== ABRI (3) ====================
  {
    id: 'lean-to-shelter',
    category: 'shelter',
    mode: 'steps',
    title: 'Construire un abri en appentis',
    subtitle: '6 étapes • Isolation du sol et coupe-vent forestier',
    icon: '🌲',
    accent: '#66BB6A',
    stages: [
      {
        title: '1. Choisir un emplacement sécuritaire',
        summary: 'Vérifier le sol et surtout la canopée au-dessus de la tête.',
        steps: [
          'Inspecter les arbres voisins : aucun chicot mort ni branche suspendue (« faiseuse de veuves »).',
          'Éviter le fond des cuvettes où s’accumulent l’air froid et l’eau de pluie, ainsi que les coulées d’avalanches en hiver.',
          'Orienter l’ouverture dos au vent dominant.',
        ],
        tip: 'Lève toujours les yeux avant de poser ton sac : le danger n° 1 au bivouac vient du haut.',
      },
      {
        title: '2. Installer la poutre faîtière',
        summary: 'Une barre solide à hauteur de hanche entre deux arbres.',
        steps: [
          'Choisir deux arbres espacés de 2,2 à 2,5 m.',
          'Attacher une perche solide à environ 90–110 cm du sol avec un nœud de cabestan ou une fourche naturelle.',
        ],
        tip: 'Un abri de survie doit être petit et bas : plus le volume d’air est réduit, plus ton corps le réchauffe vite.',
      },
      {
        title: '3. Poser la charpente inclinée',
        summary: 'Une pente d’au moins 45° pour évacuer la pluie.',
        steps: [
          'Appuyer des perches côte à côte contre la poutre faîtière tous les 15 à 20 cm.',
          'Stabiliser la base des perches en les enfonçant légèrement dans le sol.',
        ],
        tip: 'Teste la solidité de la charpente avant d’ajouter le poids des branches de couverture.',
      },
      {
        title: '4. Isoler le sol (priorité absolue)',
        summary: 'Le sol froid vole 3 fois plus vite la chaleur corporelle que l’air.',
        steps: [
          'Empiler un matelas d’au moins 25 à 30 cm de rameaux de sapin baumier ou d’épinette, de feuilles sèches ou de fougères.',
          'Compresser avec le poids du corps : une fois écrasée, la couche doit rester épaisse d’au moins 12 cm.',
        ],
        tip: 'Passe 60 % de ton temps sur le matelas isolant et 40 % sur le toit, jamais l’inverse.',
      },
      {
        title: '5. Couvrir le toit en tuiles',
        summary: 'Toujours poser les branches de bas en haut comme des bardeaux.',
        steps: [
          'Commencer par le bas de la pente avec des branches de sapin touffues, tiges vers le haut et aiguilles vers le bas.',
          'Remonter rang par rang en chevauchant chaque couche sur la moitié de la précédente (épaisseur finale 30 cm).',
        ],
        tip: 'Regarde de l’intérieur vers le ciel : si tu vois un rai de lumière, la pluie passera.',
      },
      {
        title: '6. Ajouter un réflecteur de chaleur',
        summary: 'Renvoyer le rayonnement d’un petit feu vers l’abri.',
        steps: [
          'Monter un petit mur de 3 ou 4 rondins superposés à 1,5 m devant l’ouverture de l’abri.',
          'Allumer un feu modéré entre l’abri et le mur réflecteur.',
        ],
        tip: 'Laisse toujours un passage d’évacuation libre sur le côté pour ne jamais être piégé par le feu.',
      },
    ],
  },
  {
    id: 'essential-knots',
    category: 'shelter',
    mode: 'steps',
    title: 'Nœuds essentiels de terrain',
    subtitle: '5 étapes • Amarrer, tendre et sécuriser sans blocage',
    icon: '🪢',
    accent: '#81C784',
    stages: [
      {
        title: '1. Nœud de chaise (boucle fixe)',
        summary: 'La boucle la plus sûre : ne glisse jamais et se défait facilement après tension.',
        steps: [
          'Former une petite boucle (« le puits ») sur le dormant de la corde.',
          'Faire passer le brin libre par-dessous dans le puits (« le serpent sort »), contourner le dormant, puis replonger dans le puits.',
          'Serrer en tirant simultanément sur la boucle et le dormant.',
        ],
        tip: 'Idéal pour attacher un traîneau, hisser un sac à l’abri des ours ou créer un point d’ancrage.',
      },
      {
        title: '2. Nœud de cabestan (départ d’amarrage)',
        summary: 'Fixer rapidement une corde autour d’un arbre ou d’une perche.',
        steps: [
          'Faire deux tours complets autour de l’arbre en croisant le brin libre par-dessus le premier tour.',
          'Glisser le brin libre sous le second croisement et serrer.',
        ],
        tip: 'Ajoute toujours deux demi-clés de sécurité si la corde est glissante (paracorde neuve).',
      },
      {
        title: '3. Nœud tendeur (Taut-Line Hitch)',
        summary: 'Boucle coulissante autobloquante pour tendre les haubans d’une bâche.',
        steps: [
          'Passer la corde autour du piquet, puis faire deux tours à l’intérieur de la boucle autour du brin principal.',
          'Faire un troisième tour à l’extérieur dans le même sens et serrer.',
          'Faire glisser le nœud vers l’arbre pour tendre la toile.',
        ],
        tip: 'Permet de retendre instantanément une bâche détendue par la pluie nocturne.',
      },
      {
        title: '4. Nœud de camionneur (palan 3:1)',
        summary: 'Décupler la tension d’une corde faîtière de bâche.',
        steps: [
          'Former une boucle sur la corde tendue (boucle de réglage) et y passer le brin revenant de l’arbre.',
          'Tirer fermement vers le bas comme un palan et bloquer par une demi-clé gansée.',
        ],
        tip: 'Une corde faîtière bien tendue empêche la bâche de faire poche d’eau.',
      },
      {
        title: '5. Nœud de Prusik (autobloquant)',
        summary: 'Faire coulisser la bâche le long de la corde faîtière et la verrouiller.',
        steps: [
          'Avec un anneau de cordelette plus fine, faire 3 tours complets à l’intérieur d’elle-même autour de la corde principale.',
          'En poussant le nœud à la main, il glisse ; dès qu’on tire latéralement, il bloque net.',
        ],
        tip: 'Parfait pour centrer une bâche au-dessus de ton hamac ou de ton matelas sans déplacer les attaches aux arbres.',
      },
    ],
  },
  {
    id: 'tarp-shelter',
    category: 'shelter',
    mode: 'steps',
    title: 'Monter un abri sous bâche',
    subtitle: '6 étapes • Montage rapide en A-Frame ou diamant',
    icon: '⛺',
    accent: '#4DB6AC',
    stages: [
      {
        title: '1. Tendre la ligne faîtière',
        summary: 'Créer la colonne vertébrale de l’abri.',
        steps: [
          'Relier deux arbres à hauteur de poitrine avec un nœud de cabestan d’un côté et un nœud de camionneur de l’autre.',
          'Prévoir un petit bout de bois (« drip line ») noué sur la corde à 15 cm des arbres pour que l’eau ruisselle avant d’atteindre la bâche.',
        ],
        tip: 'Sans brise-goutte sur la corde, la pluie suit la cordelette jusque dans ton sac de couchage.',
      },
      {
        title: '2. Centrer la bâche avec des nœuds Prusik',
        summary: 'Maintenir la toile bien tendue sur toute sa longueur.',
        steps: [
          'Draper la bâche par-dessus la corde faîtière.',
          'Attacher les œillets d’extrémité aux deux nœuds de Prusik et écarter vers l’extérieur.',
        ],
        tip: 'Si le vent est fort, passe la corde faîtière sous la bâche plutôt que par-dessus pour éviter le battement.',
      },
      {
        title: '3. Piqueter les quatre coins',
        summary: 'Donner de la pente pour l’écoulement de l’eau.',
        steps: [
          'Planter les piquets à 45° inclinés à l’opposé de la bâche.',
          'Relier chaque coin par un hauban muni d’un nœud tendeur.',
        ],
        tip: 'En hiver, remplace les piquets par des bâtons enterrés à l’horizontale dans la neige tassée (« corps-morts »).',
      },
      {
        title: '4. Adapter la hauteur à la météo',
        summary: 'Bas contre le vent et le froid, haut par temps chaud.',
        steps: [
          'Par pluie battante ou vent froid, abaisser la corde faîtière à 70 cm du sol et piqueter les bords au ras de terre.',
          'Par temps doux, relever un pan en auvent pour ventiler.',
        ],
        tip: 'La configuration « diamant » (diagonale) offre une protection maximale avec un seul point d’attache en hauteur.',
      },
      {
        title: '5. Creuser une rigole de drainage périphérique',
        summary: 'Dévier le ruissellement autour de la zone de couchage.',
        steps: [
          'Tracer une petite rigole peu profonde juste à l’aplomb de l’égouttement des bords de la bâche.',
          'Diriger l’écoulement vers l’aval de la pente.',
        ],
        tip: 'Évite que l’eau qui tombe du toit ne s’infiltre sous ton tapis de sol.',
      },
      {
        title: '6. Protéger l’entrée des courants d’air',
        summary: 'Fermer l’extrémité exposée.',
        steps: [
          'Rabattre un pan d’extrémité en porte ou placer ton sac à dos et du bois empilé devant l’ouverture au vent.',
        ],
        tip: 'Garde toujours une ouverture minimale en haut pour évacuer la condensation de ta respiration.',
      },
    ],
  },

  // ==================== NAVIGATION (3) ====================
  {
    id: 'map-and-compass',
    category: 'navigation',
    mode: 'steps',
    title: 'Carte et boussole (azimut)',
    subtitle: '6 étapes • Suivre un cap en forêt sans réseau cellulaire',
    icon: '🧭',
    accent: '#FFA726',
    openCompass: true,
    stages: [
      {
        title: '1. Orienter la carte avec le terrain',
        summary: 'Aligner le Nord de la carte avec le Nord réel.',
        steps: [
          'Poser la boussole à plat sur la carte en alignant son bord sur un méridien Nord-Sud.',
          'Faire pivoter l’ensemble carte + boussole jusqu’à ce que l’aiguille rouge se superpose à la flèche d’orientation (en tenant compte de la déclinaison magnétique au Québec, ~14° à 16° Ouest en Mauricie).',
        ],
        tip: 'Une carte bien orientée te permet d’identifier immédiatement les lacs et sommets autour de toi.',
      },
      {
        title: '2. Relever un azimut sur la carte',
        summary: 'Tracer la ligne entre ta position et ton objectif.',
        steps: [
          'Placer le bord droit de la plaquette de boussole entre ton point de départ et ta destination (flèche de direction pointant vers l’objectif).',
          'Tourner le cadran mobile pour aligner ses lignes parallèles sur les méridiens Nord de la carte.',
          'Lire l’angle en degrés face au repère de visée.',
        ],
        tip: 'Tu peux aussi utiliser le réticule central de FauneMapQC et cliquer sur « 🧭 Aller » pour obtenir l’azimut instantané.',
      },
      {
        title: '3. Corriger la déclinaison magnétique',
        summary: 'Passer du Nord géographique (carte) au Nord magnétique.',
        steps: [
          'En Haute-Mauricie, le Nord magnétique pointe environ 15° à l’Ouest du Nord vrai : ajouter 15° à l’azimut carte (« Déclinaison Ouest, on ajoute »).',
          'Inversement, pour reporter sur la carte un relèvement pris sur le terrain, soustraire 15°.',
        ],
        tip: 'Sur 1 km de marche en forêt, oublier 15° de déclinaison te décale de plus de 260 mètres de ta cible.',
      },
      {
        title: '4. Marcher au cap par repères visuels',
        summary: 'Ne jamais marcher les yeux rivés sur la boussole.',
        steps: [
          'Tenir la boussole à plat à hauteur de poitrine et pivoter sur soi-même jusqu’à aligner l’aiguille rouge dans sa boîte.',
          'Viser un repère naturel net dans l’axe (un grand pin mort, un rocher, une fourche d’arbre) à 50–80 m.',
          'Marcher jusqu’à ce repère, puis reprendre une visée.',
        ],
        tip: 'En sous-bois dense, envoie un coéquipier en éclaireur dans l’axe et guide-le à la voix.',
      },
      {
        title: '5. Contourner un obstacle (marais, falaise)',
        summary: 'La méthode du rectangle à 90°.',
        steps: [
          'Ajouter 90° à ton azimut et compter exactement tes pas doubles pour longer l’obstacle.',
          'Reprendre l’azimut initial pour dépasser l’obstacle.',
          'Soustraire 90° et compter le même nombre de pas doubles pour retrouver ton axe exact.',
        ],
        tip: 'Un pas double (gauche + droite) mesure environ 1,4 à 1,5 m en terrain forestier.',
      },
      {
        title: '6. Utiliser une ligne d’arrêt (« handrail »)',
        summary: 'Sécuriser l’arrivée sur un petit objectif.',
        steps: [
          'Repérer un élément linéaire impossible à manquer derrière ou à côté de ta cible (rivière, chemin forestier, rive de lac).',
          'Viser volontairement un peu à gauche ou à droite de la cible pour savoir de quel côté tourner en atteignant la ligne d’arrêt.',
        ],
        tip: 'C’est la technique la plus sûre pour retrouver un campement ou un véhicule au crépuscule.',
      },
    ],
  },
  {
    id: 'shadow-stick-north',
    category: 'navigation',
    mode: 'steps',
    title: 'Trouver le Nord avec un bâton',
    subtitle: '6 étapes • Orientation solaire sans boussole',
    icon: '☀️',
    accent: '#FFCA28',
    stages: [
      {
        title: '1. Planter un bâton droit au soleil',
        summary: 'Choisir un sol dégagé et plat.',
        steps: [
          'Enfoncer un bâton droit d’environ 1 mètre dans le sol sur une surface plane sans ombre portée.',
        ],
        tip: 'Plus le bâton est haut et fin, plus l’extrémité de son ombre sera nette.',
      },
      {
        title: '2. Marquer la première pointe d’ombre',
        summary: 'Poser un caillou exactement au bout de l’ombre.',
        steps: [
          'Placer une première pierre ou un piquet à l’extrémité précise de l’ombre du bâton.',
        ],
        tip: 'Cette première marque correspond toujours à l’Ouest.',
      },
      {
        title: '3. Patienter 15 à 20 minutes',
        summary: 'Laisser le soleil déplacer l’ombre.',
        steps: [
          'Attendre que l’ombre ait avancé d’au moins 5 à 10 cm (15 à 20 minutes).',
        ],
        tip: 'Profite de ces 20 minutes pour te reposer, vérifier ton matériel et observer les alentours.',
      },
      {
        title: '4. Marquer la seconde pointe d’ombre',
        summary: 'Poser un second caillou au nouvel emplacement.',
        steps: [
          'Placer une deuxième pierre exactement au bout de la nouvelle ombre.',
        ],
        tip: 'Cette seconde marque pointe vers l’Est.',
      },
      {
        title: '5. Tracer l’axe Ouest–Est',
        summary: 'Relier les deux pierres par une ligne droite.',
        steps: [
          'Tracer un trait au sol entre la première pierre (Ouest) et la deuxième pierre (Est).',
        ],
        tip: 'Le soleil se déplaçant d’Est en Ouest, son ombre se déplace toujours d’Ouest en Est.',
      },
      {
        title: '6. Déterminer le Nord',
        summary: 'Se placer perpendiculairement à la ligne.',
        steps: [
          'Poser le pied gauche sur la première pierre (Ouest) et le pied droit sur la deuxième pierre (Est) : tu regardes droit vers le Nord.',
        ],
        tip: 'La précision est d’environ 5° à 10°, largement suffisante pour garder un cap général vers une route ou une rivière.',
      },
    ],
  },
  {
    id: 'navigate-by-stars',
    category: 'navigation',
    mode: 'steps',
    title: 'S’orienter avec les étoiles',
    subtitle: '6 étapes • Repérer l’Étoile Polaire (Nord vrai)',
    icon: '✨',
    accent: '#90CAF9',
    stages: [
      {
        title: '1. Repérer la Grande Ourse (le Chariot)',
        summary: 'La constellation la plus facile à identifier dans l’hémisphère Nord.',
        steps: [
          'Chercher les 7 étoiles brillantes formant une casserole avec un manche courbé.',
        ],
        tip: 'La Grande Ourse tourne autour du pôle au fil de la nuit : elle peut apparaître à l’envers ou sur le côté selon la saison.',
      },
      {
        title: '2. Identifier les deux étoiles gardiennes',
        summary: 'Dubhe et Merak forment le bord extérieur de la casserole.',
        steps: [
          'Repérer les deux étoiles situées à l’extrémité opposée au manche de la casserole.',
        ],
        tip: 'Ces deux étoiles pointent en permanence vers l’Étoile Polaire.',
      },
      {
        title: '3. Prolonger 5 fois leur écart',
        summary: 'Trouver Polaris (l’Étoile Polaire).',
        steps: [
          'Mesurer visuellement la distance entre les deux étoiles du bord de la casserole et la reporter 5 fois dans le prolongement vers le haut de l’ouverture.',
          'L’étoile isolée d’éclat moyen sur laquelle tu tombes est l’Étoile Polaire (bout du manche de la Petite Ourse).',
        ],
        tip: 'Contrairement aux idées reçues, l’Étoile Polaire n’est pas l’étoile la plus brillante du ciel, mais elle est la seule qui ne bouge pas.',
      },
      {
        title: '4. Vérifier avec Cassiopée (en W)',
        summary: 'Utile si la Grande Ourse est basse derrière les arbres.',
        steps: [
          'De l’autre côté du pôle, repérer les 5 étoiles en forme de « W » ou de « M » (Cassiopée).',
          'L’Étoile Polaire se trouve à mi-chemin entre la Grande Ourse et le creux central de Cassiopée.',
        ],
        tip: 'Au Québec (latitude ~47° N), l’Étoile Polaire se situe toujours à environ 47° au-dessus de l’horizon Nord.',
      },
      {
        title: '5. Projeter le Nord au sol',
        summary: 'Matérialiser le cap avant qu’un nuage ne cache le ciel.',
        steps: [
          'Abaisser le regard verticalement depuis l’Étoile Polaire jusqu’à l’horizon et planter deux bâtons alignés au sol vers cette direction.',
        ],
        tip: 'Planter deux jalons au sol te donne un cap fixe même si le ciel se couvre ensuite.',
      },
      {
        title: '6. Privilégier l’attente à la marche nocturne',
        summary: 'En forêt boréale, marcher de nuit multiplie le risque de blessure.',
        steps: [
          'Sauf urgence absolue, utiliser l’orientation stellaire pour caler ton campement et attendre l’aube pour te déplacer.',
        ],
        tip: 'Une entorse ou une chute dans un chablis de nuit transforme une simple désorientation en urgence vitale.',
      },
    ],
  },

  // ==================== ALIMENTATION (2) ====================
  {
    id: 'edible-or-poisonous',
    category: 'food',
    mode: 'explore',
    title: 'Plantes boréales : comestible ou toxique ?',
    subtitle: '6 fiches • Identifier avec certitude avant toute récolte',
    icon: '🌿',
    accent: '#8BC34A',
    items: [
      {
        name: 'Quenouille (Massette)',
        status: 'Comestible (toute l’année)',
        safe: true,
        features:
          'Feuilles longues en rubans plats et épis bruns cylindriques en bordure de marais et fossés.',
        usage:
          'Jeunes pousses printanières crues ou cuites (goût de concombre), pollen jaune en été et rhizomes riches en amidon en hiver.',
        warning:
          'Ne jamais confondre avec l’iris versicolore (feuilles en éventail plat à la base, pas d’épi brun cylindrique) qui est toxique.',
      },
      {
        name: 'Sapin baumier (jeunes pousses & aiguilles)',
        status: 'Comestible (infusion riche en vitamine C)',
        safe: true,
        features:
          'Aiguilles plates, souples, non piquantes, avec deux lignes blanches dessous et odeur résineuse douce ; bourgeons vert tendre au printemps.',
        usage:
          'Infusion d’aiguilles frémissantes (ne pas faire bouillir longtemps pour préserver la vitamine C) ou jeunes pousses croquantes.',
        warning:
          'Ne jamais confondre avec l’if du Canada (arbuste bas à aiguilles vertes des deux côtés et baies rouges) qui est hautement toxique.',
      },
      {
        name: 'Thé du Labrador',
        status: 'Comestible avec modération',
        safe: true,
        features:
          'Arbrisseau des tourbières et pessières aux feuilles allongées à bords enroulés et duvet roux/blanc caractéristique sous la feuille.',
        usage:
          'Infusion douce de quelques feuilles (3 à 5 feuilles par tasse maximum, infusion légère de 5 min).',
        warning:
          'Contient du lédol : une décoction trop concentrée ou prolongée provoque nausées et vertiges. Attention au kalmia à feuilles étroites voisin (toxique, dessous de feuille glabre).',
      },
      {
        name: 'Fougère-à-l’autruche (Têtes-de-violon)',
        status: 'Comestible uniquement cuite',
        safe: true,
        features:
          'Crosses vert vif enroulées au printemps avec un sillon profond en « U » sur la tige et une enveloppe papyracée brune.',
        usage:
          'Frotter l’enveloppe brune et faire bouillir ou cuire à la vapeur pendant au moins 10 à 12 minutes avant consommation.',
        warning:
          'Crue ou insuffisamment cuite, elle cause de sévères intoxications digestives. Éviter les fougères couvertes de duvet blanc.',
      },
      {
        name: 'Cicutaire maculée (Carotte à Moreau)',
        status: 'MORTEL — Plante la plus toxique du Québec',
        safe: false,
        features:
          'Plante des milieux humides de 1 à 2 m à tige creuse tachetée de pourpre, ombelles de petites fleurs blanches et racine cloisonnée.',
        usage: 'AUCUN — Ne jamais toucher ni goûter.',
        warning:
          'Contient de la cicutoxine : une seule bouchée de racine provoque des convulsions violentes et l’arrêt respiratoire en moins d’une heure.',
      },
      {
        name: 'If du Canada (Buis de sapin)',
        status: 'TOXIQUE — Toutes parties sauf la pulpe rouge',
        safe: false,
        features:
          'Arbuste conifère rampant de sous-bois (1 à 2 m) aux aiguilles plates vert jaunâtre dessous (sans bandes blanches) et arilles rouges en été.',
        usage: 'AUCUN — Danger mortel.',
        warning:
          'Les aiguilles, l’écorce et surtout la graine noire à l’intérieur du fruit rouge contiennent de la taxine (arrêt cardiaque).',
      },
    ],
  },
  {
    id: 'deadly-mushrooms',
    category: 'food',
    mode: 'explore',
    title: 'Champignons : espèces à risque',
    subtitle: '6 fiches • Règles de prudence absolue en forêt',
    icon: '🍄',
    accent: '#EF5350',
    items: [
      {
        name: 'Amanite vireuse (Ange destructeur)',
        status: 'MORTEL — Toxines hépatiques',
        safe: false,
        features:
          'Entièrement blanc pur, chapeau visqueux, lames blanches libres, anneau pendant sur le pied et volve en sac enterrée à la base.',
        usage: 'AUCUN — Détruit le foie de façon irréversible.',
        warning:
          'Les premiers symptômes n’apparaissent que 8 à 24 heures après l’ingestion, lorsque les lésions hépatiques sont déjà avancées.',
      },
      {
        name: 'Galère marginée',
        status: 'MORTEL — Confondue avec des espèces lignicoles',
        safe: false,
        features:
          'Petit champignon brun ocre poussant en touffes sur le bois mort de conifères, avec un petit anneau membraneux et des spores brun rouille.',
        usage: 'AUCUN — Contient les mêmes amatoxines que l’amanite.',
        warning:
          'Ne jamais consommer de petits champignons bruns poussant sur le bois mort sans expertise mycologique complète.',
      },
      {
        name: 'Cortinaire couleur de rocou / remarquable',
        status: 'MORTEL — Toxines rénales à effet retardé',
        safe: false,
        features:
          'Chapeau et pied brun orangé à rouille, présence d’une cortine (voile filamenteux comme une toile d’araignée) sous le chapeau jeune.',
        usage: 'AUCUN — Insuffisance rénale irréversible.',
        warning:
          'L’orellanine agit parfois 3 à 14 jours après le repas, rendant le lien difficile à établir.',
      },
      {
        name: 'Gyromitre (Fausse morille)',
        status: 'TOXIQUE / MORTEL — Gyromitrine',
        safe: false,
        features:
          'Chapeau brun rougeâtre plissé comme un cerveau (jamais alvéolé en nid d’abeille), pied plein ou chambré au printemps.',
        usage: 'AUCUN — Toxine volatile et cumulative.',
        warning:
          'Contrairement à la vraie morille dont le chapeau et le pied sont totalement creux d’un seul tenant, la gyromitre est pleine/plissée.',
      },
      {
        name: 'Chanterelle commune (Girolle)',
        status: 'Comestible (après cuisson)',
        safe: true,
        features:
          'Couleur jaune œuf uniforme, plis décurrents épais et fourchus sous le chapeau (pas de vraies lames fines), chair blanche parfumée.',
        usage:
          'Bien cuire à la poêle. Pousse au sol en forêt mixte et résineuse en été et automne.',
        warning:
          'Toujours vérifier que la chair interne est blanche (l’omphalote toxique a une chair orangée et pousse en touffe sur le bois).',
      },
      {
        name: 'Règle d’or de survie en forêt',
        status: 'Zéro prise de risque',
        safe: false,
        features:
          'En situation de survie, un humain tient plus de 3 semaines sans manger mais seulement 3 jours sans eau.',
        usage:
          'Ne jamais manger un champignon pour « survivre » : une intoxication digestive provoque vomissements et déshydratation fatale.',
        warning:
          'Aucune astuce populaire (pièce d’argent, limaces, cuisson, vinaigre) ne neutralise les toxines mortelles.',
      },
    ],
  },

  // ==================== FAUNE & TRACES (2) ====================
  {
    id: 'dangerous-or-harmless',
    category: 'wildlife',
    mode: 'explore',
    title: 'Faune du Québec : comportement & sécurité',
    subtitle: '6 fiches • Réagir face aux grands mammifères',
    icon: '🐻',
    accent: '#FFA726',
    items: [
      {
        name: 'Ours noir (Ursus americanus)',
        status: 'Prudence — Évitement et dissuasion',
        safe: false,
        features:
          'Très présent en Mauricie, actif de avril à novembre, odorat exceptionnel mais vue moyenne.',
        usage:
          'Parler calmement pour signaler sa présence, reculer lentement sans courir ni tourner le dos, garder son vaporisateur de poivre à portée.',
        warning:
          'Si un ours noir charge avec contact (très rare), ne jamais faire le mort : se défendre vigoureusement en visant le museau et les yeux.',
      },
      {
        name: 'Orignal (Alces alces) en rut ou avec faon',
        status: 'Imposant — Distance de sécurité',
        safe: false,
        features:
          'Peut peser plus de 500 kg ; particulièrement territorial en septembre-octobre (rut) et protecteur au printemps (mai-juin).',
        usage:
          'Garder au moins 30 à 50 m de distance. S’il couche les oreilles en arrière et hérisse les poils du garrot, reculer derrière un gros arbre.',
        warning:
          'Contrairement à l’ours, face à une charge d’orignal, courir pour mettre un obstacle solide (gros tronc, rocher) entre lui et soi.',
      },
      {
        name: 'Loup gris & Coyote de l’Est',
        status: 'Craintif — Rarement agressif envers l’humain',
        safe: true,
        features:
          'Le loup vit en meute en forêt boréale profonde ; le coyote fréquente les lisières, coupes et chemins forestiers.',
        usage:
          'Rester debout, se grandir, maintenir le contact visuel et crier fermement s’il s’approche par curiosité.',
        warning:
          'Ne jamais laisser de nourriture accessible au campement et garder les chiens en laisse.',
      },
      {
        name: 'Porc-épic d’Amérique',
        status: 'Inoffensif si on garde ses distances',
        safe: true,
        features:
          'Rongeur lent équipé de près de 30 000 piquants barbelés sur le dos et la queue ; attire souvent par le sel de la sueur sur les manches d’outils.',
        usage:
          'Contourner largement et ranger bottes, pagaies et sacs à dos en hauteur la nuit.',
        warning:
          'Il ne lance pas ses piquants, mais un coup de queue au contact plante des dizaines de piquants barbelés très difficiles à retirer.',
      },
      {
        name: 'Castor du Canada',
        status: 'Territorial dans l’eau',
        safe: true,
        features:
          'Frappe violemment l’eau avec sa queue plate pour donner l’alerte avant de plonger.',
        usage:
          'Observer depuis la berge sans bloquer son accès à l’eau.',
        warning:
          'Ses incisives sont extrêmement tranchantes s’il se sent acculé sur terre.',
      },
      {
        name: 'Couleuvre rayée (et serpents du Québec)',
        status: 'Inoffensive — Aucun serpent venimeux établi au Québec',
        safe: true,
        features:
          'Trois rayures longitudinales jaunes ou verdâtres sur fond sombre ; se chauffe au soleil sur les rochers et sentiers.',
        usage:
          'Laisser passer tranquillement ; elle peut dégager une odeur musquée si on la saisit.',
        warning:
          'Aucune espèce de serpent venimeux n’est présente en Haute-Mauricie.',
      },
    ],
  },
  {
    id: 'animal-tracks',
    category: 'wildlife',
    mode: 'explore',
    title: 'Identifier les traces animales',
    subtitle: '6 fiches • Sabots, coussinets et indices dans la neige ou la boue',
    icon: '🐾',
    accent: '#A5D6A7',
    items: [
      {
        name: 'Orignal (Alces alces)',
        status: 'Grand sabot fendu en cœur (12 à 18 cm)',
        safe: true,
        features:
          'Deux grands doigts pointus bien écartés dans la neige molle, souvent accompagnés de la marque des deux ergots arrière.',
        usage:
          'Foulée longue et haute (enjambe facilement les troncs tombés). Indices associés : rameaux de sapin ou de bouleau cassés jusqu’à 2,5 m de haut.',
        warning:
          'Des pistes fraîches convergent souvent vers les jeunes coupes de 5 à 15 ans ou les bordures de marais.',
      },
      {
        name: 'Cerf de Virginie (Chevreuil)',
        status: 'Petit sabot fendu en cœur étroit (6 à 8 cm)',
        safe: true,
        features:
          'Empreinte fine et pointue, beaucoup plus petite et serrée que celle de l’orignal ; ergots visibles uniquement dans la neige profonde.',
        usage:
          'Indices associés : crottins en petites billes ovales regroupées, frottages d’automne sur de jeunes résineux.',
        warning:
          'Plus présent dans le sud de la Mauricie et les secteurs mixtes à proximité des cédrières.',
      },
      {
        name: 'Ours noir',
        status: '5 doigts alignés en arc + plante large (12 à 18 cm)',
        safe: false,
        features:
          'Empreinte arrière rappelant un pied humain large avec 5 griffes courtes nettement marquées devant les coussinets.',
        usage:
          'Indices associés : souches pourries éventrées (recherche de fourmis), gros amas de fèces riches en baies et griffures parallèles sur l’écorce des hêtres ou trembles.',
        warning:
          'Des traces fraîches près d’une carcasse imposent une vigilance immédiate.',
      },
      {
        name: 'Lynx du Canada',
        status: 'Grande empreinte ronde feutrée sans griffes (9 à 11 cm)',
        safe: true,
        features:
          '4 doigts asymétriques largement écartés formant une raquette naturelle dans la neige ; griffes rétractiles invisibles.',
        usage:
          'Suit souvent les coulées de lièvres d’Amérique dans les jeunes peuplements denses de résineux.',
        warning:
          'La largeur de sa patte lui permet de marcher en surface là où le coyote s’enfonce profondément.',
      },
      {
        name: 'Loup gris & Coyote',
        status: 'Empreinte ovale symétrique avec 4 griffes',
        safe: true,
        features:
          'Deux doigts centraux parallèles encadrés de deux doigts latéraux avec griffes visibles ; trace en ligne droite (« registre direct »).',
        usage:
          'Le loup mesure 10 à 13 cm de long (très large) ; le coyote 6 à 7,5 cm avec une foulée plus étroite.',
        warning:
          'Les canidés empruntent volontiers les chemins forestiers damés et les rivières gelées en hiver.',
      },
      {
        name: 'Lièvre d’Amérique & Gélinotte huppée',
        status: 'Petite faune de la forêt boréale',
        safe: true,
        features:
          'Lièvre : empreinte en « Y » caractéristiques (deux grandes pattes arrière parallèles devant les deux petites pattes avant). Gélinotte : piste en croix avec marque des plumes dans la neige.',
        usage:
          'Excellents indicateurs d’un jeune peuplement mélangé riche en couvert bas et bourgeons.',
        warning:
          'En hiver, la gélinotte s’enfouit directement dans la neige poudreuse pour dormir à l’abri du gel.',
      },
    ],
  },

  // ==================== SÉCURITÉ (5) ====================
  {
    id: 'stop-stay-put',
    category: 'safety',
    mode: 'steps',
    title: 'Perdu en forêt ? Règle S.T.O.P.',
    subtitle: '6 étapes • Éviter la panique et faciliter les recherches',
    icon: '🛑',
    accent: '#EF5350',
    stages: [
      {
        title: '1. S — Stop (S’arrêter immédiatement)',
        summary: 'Dès le moindre doute, s’asseoir et ne plus faire un pas.',
        steps: [
          'Poser son sac à dos, s’asseoir et boire quelques gorgées d’eau.',
          'Respirer lentement pendant 2 minutes pour faire redescendre l’adrénaline.',
        ],
        tip: '90 % des situations critiques viennent de personnes qui continuent à marcher vite au hasard en s’éloignant de la zone de recherche.',
      },
      {
        title: '2. T — Think (Réfléchir et reconstituer)',
        summary: 'Faire le point sans se juger.',
        steps: [
          'Noter l’heure exacte et estimer le temps restant avant le coucher du soleil.',
          'Se rappeler le dernier repère certain (chemin, lac, coupe, ligne électrique) et le temps écoulé depuis.',
          'Vérifier la batterie du téléphone (passer immédiatement en mode avion + économie d’énergie) et noter sa position GPS DMS.',
        ],
        tip: 'Dans FauneMapQC, touche le bandeau GPS en bas pour copier tes coordonnées exactes à transmettre au 911 ou par satellite.',
      },
      {
        title: '3. O — Observe (Observer autour de soi)',
        summary: 'Inventorier son matériel et les ressources proches.',
        steps: [
          'Vider ses poches et son sac pour lister tout ce dont on dispose (coupe-vent, briquet, couteau, sifflet, eau, couverture de survie).',
          'Repérer une clairière ou une rive dégagée proche pour la visibilité aérienne et un secteur abrité du vent pour le bivouac.',
        ],
        tip: 'Ne quitte jamais ton sac à dos : il contient ta survie.',
      },
      {
        title: '4. P — Plan (Planifier avant la nuit)',
        summary: 'Prioriser l’abri et le feu au moins 2 heures avant la noirceur.',
        steps: [
          'Si tu ne connais pas avec certitude le chemin du retour, rester sur place est presque toujours la meilleure décision.',
          'Monter un abri isolé du sol et préparer le bois de feu avant la tombée du jour.',
        ],
        tip: 'Rester immobile permet aux équipes de recherche de te localiser beaucoup plus vite à partir de ton dernier point connu.',
      },
      {
        title: '5. Rester visible et audible',
        summary: 'Attirer l’attention sans s’épuiser.',
        steps: [
          'Accrocher un vêtement ou une couverture de survie de couleur vive en hauteur dans une trouée.',
          'Donner 3 coups de sifflet brefs toutes les 15 minutes (signal international de détresse).',
        ],
        tip: 'Un sifflet porte à plus de 1 km et ne fatigue pas, contrairement aux cris qui cassent la voix en 10 minutes.',
      },
      {
        title: '6. Maintenir le moral et la chaleur',
        summary: 'Gérer le rythme jour / nuit.',
        steps: [
          'Garder la tête couverte (tuque) et les vêtements secs.',
          'S’occuper par petites tâches utiles (préparer du petit bois, améliorer l’isolation du sol) pour rester actif mentalement.',
        ],
        tip: 'La maîtrise du calme mental est ton outil de survie le plus puissant.',
      },
    ],
  },
  {
    id: 'signal-for-rescue',
    category: 'safety',
    mode: 'steps',
    title: 'Signaler sa position aux secours',
    subtitle: '6 étapes • Signaux visuels, sonores et électroniques',
    icon: '🆘',
    accent: '#FF7043',
    stages: [
      {
        title: '1. La règle universelle du chiffre 3',
        summary: 'Tout signal répété par séries de 3 est reconnu comme une détresse.',
        steps: [
          '3 coups de sifflet brefs, 3 éclats lumineux (lampe frontale), ou 3 feux disposés en triangle.',
          'Attendre 1 minute de silence entre chaque série pour écouter une réponse (2 coups = signal reçu).',
        ],
        tip: 'Économise tes piles : n’allume la lampe que lorsque tu entends un moteur ou des voix.',
      },
      {
        title: '2. Créer un contraste visuel au sol',
        summary: 'La forêt boréale absorbe les couleurs sombres ou camouflées.',
        steps: [
          'Étaler une couverture de survie (côté orange ou argenté), une bâche ou un vêtement vif dans une clairière, une coupe ou une tourbière.',
          'Lester les coins avec des pierres pour éviter qu’elle ne s’envole.',
        ],
        tip: 'Vu d’un hélicoptère, un rectangle orange vif ou réfléchissant se repère à plusieurs kilomètres.',
      },
      {
        title: '3. Produire de la fumée le jour, de la flamme la nuit',
        summary: 'Adapter le signal de feu à la luminosité.',
        steps: [
          'En journée, dès qu’un aéronef est entendu, jeter des branches vertes de sapin ou de la mousse humide sur un feu vif pour créer une colonne de fumée blanche épaisse.',
          'La nuit, alimenter le feu avec du bois sec pour maximiser la lumière.',
        ],
        tip: 'Garde toujours un tas de branches vertes à côté du foyer prêt à être jeté au premier bruit d’hélicoptère.',
      },
      {
        title: '4. Utiliser le miroir de signalisation',
        summary: 'Visible jusqu’à 15–20 km par temps ensoleillé.',
        steps: [
          'Tendre le bras vers l’aéronef ou l’horizon en formant un « V » avec deux doigts.',
          'Faire osciller le reflet du soleil sur tes doigts puis balayer l’horizon.',
        ],
        tip: 'Même par ciel légèrement voilé, le flash d’un miroir reste le signal visuel le plus puissant sans batterie.',
      },
      {
        title: '5. Téléphone cellulaire & SOS satellite',
        summary: 'Optimiser la moindre barre de réseau.',
        steps: [
          'Monter sur un point haut dégagé (crête rocheuse, bord de grand lac).',
          'Envoyer un SMS avec tes coordonnées GPS DMS (un SMS passe souvent là où un appel vocal échoue) ou activer l’appel d’urgence par satellite (iPhone 14+ / Pixel 9+ / balise inReach).',
        ],
        tip: 'Ne déplace pas ton téléphone pendant l’envoi du SMS : laisse-lui 2 minutes en hauteur pour accrocher une antenne lointaine.',
      },
      {
        title: '6. Signaux sol-air internationaux',
        summary: 'Symboles géants tracés dans la neige ou avec des rondins.',
        steps: [
          'Tracer un « V » (besoin d’assistance) ou un « X » (besoin d’aide médicale) d’au moins 4 à 6 m de haut.',
          'Créer de l’ombre dans les tranchées de neige pour renforcer le contraste vu du ciel.',
        ],
        tip: 'À l’arrivée de l’hélicoptère, reste accroupi à distance et ne t’approche jamais tant que le pilote n’a pas fait signe.',
      },
    ],
  },
  {
    id: 'hypothermia',
    category: 'safety',
    mode: 'steps',
    title: 'Hypothermie : repérer et réchauffer',
    subtitle: '6 étapes • Urgence vitale en milieu humide ou froid',
    icon: '🥶',
    accent: '#4FC3F7',
    stages: [
      {
        title: '1. Reconnaître les signes précoces',
        summary: 'L’hypothermie survient souvent entre +2 °C et +12 °C sous la pluie et le vent.',
        steps: [
          'Frissons incontrôlables, mains maladroites (difficulté à fermer une glissière ou faire un nœud).',
          'Parole pâteuse, ralentissement, irritabilité ou apathie (« la règle des -umbles » : stumbles, mumbles, fumbles, grumbles).',
        ],
        tip: 'L’arrêt des frissons alors que la personne a toujours froid est un signe d’alarme grave (hypothermie modérée à sévère).',
      },
      {
        title: '2. Couper immédiatement le vent et l’humidité',
        summary: 'Arrêter la perte de chaleur avant même de réchauffer.',
        steps: [
          'Mettre la personne à l’abri du vent (tente, abri, trou dans la neige ou couverture de survie).',
          'L’isoler impérativement du sol froid avec un matelas de mousse, un sac à dos vide ou des branches de sapin.',
        ],
        tip: 'Le vent multiplie le refroidissement par convection ; l’eau conduit la chaleur 25 fois plus vite que l’air.',
      },
      {
        title: '3. Remplacer les vêtements mouillés',
        summary: 'Le coton mouillé est mortel en forêt (« Cotton kills »).',
        steps: [
          'Retirer délicatement les couches humides (en les découpant si nécessaire pour éviter les mouvements brusques).',
          'Habiller avec des couches sèches (laine mérinos, synthétique, duvet) et couvrir la tête et le cou.',
        ],
        tip: 'Enveloppe la personne dans un sac de couchage puis une couverture de survie par-dessus (« burrito » coupe-vent).',
      },
      {
        title: '4. Réchauffer le tronc en priorité',
        summary: 'Ne jamais frotter les membres ni plonger dans un bain brûlant.',
        steps: [
          'Placer des gourdes d’eau chaude (enveloppées dans un linge pour éviter les brûlures) sous les aisselles, sur le thorax et à l’aine.',
          'Éviter de frotter vigoureusement les bras et les jambes : cela renvoie le sang glacé des extrémités vers le cœur (« afterdrop »).',
        ],
        tip: 'Manipule toujours une personne en hypothermie sévère avec une extrême douceur.',
      },
      {
        title: '5. Hydrater et nourrir si la personne est consciente',
        summary: 'Fournir du carburant aux muscles pour produire de la chaleur.',
        steps: [
          'Donner de petites gorgées d’eau tiède sucrée et des glucides rapides (barres, chocolat, fruits secs) uniquement si la personne est parfaitement éveillée et avale normalement.',
          'Ne jamais donner d’alcool (dilate les vaisseaux et accélère la perte de chaleur) ni de boisson à une personne somnolente.',
        ],
        tip: 'Le sucre alimente directement le frissonnement musculaire, principal moteur de réchauffement interne.',
      },
      {
        title: '6. Évacuation et surveillance continue',
        summary: 'Ne jamais laisser la victime seule.',
        steps: [
          'Surveiller la respiration et l’état de conscience en continu.',
          'Si l’hypothermie est sévère (confusion, absence de frissons), déclencher les secours sans délai.',
        ],
        tip: 'Prévention : garde toujours un sous-vêtement sec et une tuque dans un sac étanche au fond de ton sac à dos.',
      },
    ],
  },
  {
    id: 'dressing-wound',
    category: 'safety',
    mode: 'steps',
    title: 'Soigner une plaie sur le terrain',
    subtitle: '6 étapes • Arrêter le saignement et prévenir l’infection',
    icon: '🩹',
    accent: '#E57373',
    stages: [
      {
        title: '1. Sécuriser et protéger ses mains',
        summary: 'Éviter toute contamination croisée.',
        steps: [
          'Enfiler des gants en nitrile de la trousse (ou un sac plastique propre en secours).',
          'Asseoir ou allonger la personne blessée pour prévenir un malaise vagal.',
        ],
        tip: 'Reste calme et rassure le blessé en expliquant chaque geste.',
      },
      {
        title: '2. Stopper l’hémorragie par pression directe',
        summary: 'La pression ferme et continue arrête 95 % des saignements.',
        steps: [
          'Appliquer une compresse stérile (ou le tissu le plus propre disponible) directement sur la plaie et appuyer fermement pendant 10 minutes sans relâcher.',
          'Si le sang traverse, ajouter une seconde compresse par-dessus sans retirer la première (pour ne pas arracher le caillot).',
        ],
        tip: 'En cas d’hémorragie massive d’un membre non contrôlée par pression directe, poser un garrot tourniquet 5 à 7 cm au-dessus de la plaie et noter l’heure.',
      },
      {
        title: '3. Nettoyer abondamment par irrigation',
        summary: 'L’eau potable en pression mécanique est le meilleur nettoyant.',
        steps: [
          'Rincer la plaie avec de l’eau potable (bouillie refroidie ou filtrée) en pressant une gourde ou une poche percée pour chasser terre, aiguilles et débris.',
          'Nettoyer le pourtour avec une lingette antiseptique du centre vers l’extérieur.',
        ],
        tip: 'Évite de verser de l’alcool pur ou de l’iode concentré directement dans une plaie profonde : cela brûle les tissus sains.',
      },
      {
        title: '4. Rapprocher les berges (si plaie franche)',
        summary: 'Limiter l’ouverture pendant le retour.',
        steps: [
          'Si la coupure est nette et propre, rapprocher doucement les bords avec des bandelettes adhésives (Steri-Strip) ou du ruban médical.',
          'Ne jamais refermer hermétiquement une plaie souillée ou une morsure animale : laisser drainer sous un pansement propre.',
        ],
        tip: 'En forêt, les coupures de couteau ou de hache arrivent souvent quand on est fatigué ou pressé.',
      },
      {
        title: '5. Poser un pansement compressif propre',
        summary: 'Maintenir la protection sans couper la circulation.',
        steps: [
          'Couvrir d’une compresse stérile puis enrouler une bande cohésive sans trop serrer.',
          'Vérifier l’extrémité du membre (doigts/orteils) : elle doit rester chaude, rosée et sensible.',
        ],
        tip: 'Renforce les articulations (doigt, genou) avec un bandage en huit pour qu’il tienne à la marche.',
      },
      {
        title: '6. Surveiller les signes d’infection',
        summary: 'Changer le pansement chaque jour et surveiller l’évolution.',
        steps: [
          'Consulter un médecin rapidement si la plaie est profonde, souillée de terre, proche d’une articulation ou si le rappel tétanos date de plus de 10 ans.',
          'Surveiller l’apparition d’une rougeur qui s’étend, de chaleur locale, de pus ou de fièvre.',
        ],
        tip: 'Trace un trait au stylo autour de la rougeur initiale pour vérifier objectivement si elle progresse.',
      },
    ],
  },
  {
    id: 'survival-kit',
    category: 'safety',
    mode: 'explore',
    title: 'Composer sa trousse de survie',
    subtitle: '6 modules • Les essentiels compacts pour la forêt boréale',
    icon: '🎒',
    accent: '#81C784',
    items: [
      {
        name: '1. Feu et lumière (redondance × 3)',
        status: 'Priorité n° 1 — Toujours sur soi',
        safe: true,
        features:
          'Briquet tempête (jet) + tige de ferrocérium + allumettes étanches, accompagnés de coton vaseliné ou d’amadou sec et d’une lampe frontale avec pile de rechange.',
        usage:
          'Conserver au moins un moyen d’allumage dans une poche de pantalon (jamais uniquement dans le sac à dos).',
        warning:
          'Un briquet piézoélectrique classique peut geler par grand froid : réchauffe-le dans la main avant usage.',
      },
      {
        name: '2. Eau et hydratation',
        status: 'Priorité n° 2 — Gourde métal + traitement',
        safe: true,
        features:
          'Gourde en acier inoxydable à paroi simple (permet de faire bouillir directement sur le feu), filtre compact de poche et 10 pastilles de dioxyde de chlore.',
        usage:
          'Une gourde isotherme à double paroi ne peut jamais aller sur le feu (risque d’explosion) : garde toujours un contenant métallique simple.',
        warning:
          'En hiver, porte ta gourde tête en bas dans un étui isolant (l’eau gèle d’abord par le haut).',
      },
      {
        name: '3. Abri et thermique d’urgence',
        status: 'Priorité n° 3 — Micro-volume, maximum d’isolation',
        safe: true,
        features:
          'Couverture de survie épaisse (ou sac bivouac SOL), poncho-bâche léger, 15 m de paracorde 550 et une tuque chaude en laine.',
        usage:
          'Permet de monter un abri coupe-vent étanche en moins de 10 minutes n’importe où.',
        warning:
          'Une couverture de survie fine se déchire facilement sur les branches : manipule-la avec soin ou choisis un modèle renforcé.',
      },
      {
        name: '4. Navigation et signalisation',
        status: 'Priorité n° 4 — Sans dépendance électrique',
        safe: true,
        features:
          'Boussole à plaquette transparente avec réglage de déclinaison, carte papier du secteur, sifflet sans bille (type Fox 40) et miroir de signalisation.',
        usage:
          'Complète idéalement FauneMapQC avec une batterie externe (powerbank) gardée au chaud près du corps.',
        warning:
          'Le froid divise par deux l’autonomie des batteries lithium-ion.',
      },
      {
        name: '5. Outils et réparation terrain',
        status: 'Priorité n° 5 — Fiabilité mécanique',
        safe: true,
        features:
          'Couteau à lame fixe robuste (soie traversante), scie pliante légère, ruban adhésif toilé (duct tape enroulé autour du briquet) et quelques colliers de serrage (tie-wraps).',
        usage:
          'Le duct tape répare aussi bien une botte déchirée qu’une tente ou un pansement.',
        warning:
          'Garder la lame propre, sèche et bien affûtée : une lame émoussée glisse et blesse beaucoup plus souvent.',
      },
      {
        name: '6. Trousse de premiers soins ciblée',
        status: 'Priorité n° 6 — Traumatologie et ampoules',
        safe: true,
        features:
          'Compresses stériles, bande cohésive, pansements hydrocolloïdes (ampoules), lingettes antiseptiques, pince à épiler fine (tiques/échardes), gants nitrile et antalgiques.',
        usage:
          'Adapter le contenu à la durée de la sortie et à tes besoins personnels.',
        warning:
          'Ranger les éléments médicaux dans un sac étanche type Ziploc pour les protéger de l’humidité.',
      },
    ],
  },
];