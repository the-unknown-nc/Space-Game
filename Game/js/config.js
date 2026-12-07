/* config.js — constantes du jeu (toutes les règles fermes des specs) */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  SG.CONFIG = {
    /* Map 14000x14000 px : un Léviathan de 1000x1000 px (1 000 000 px²)
       en couvre 1 000 000 / 196 000 000 = 0,51 % ≈ 0,5 % (SPEC §2.1) */
    MAP_W: 14000,
    MAP_H: 14000,

    START_MONEY: 500000000000, // le joueur démarre avec 500 milliards $ (demande joueur) ; rechargé à ce montant à chaque session
    ZOOM_MIN: 0.5,          // dézoom max : garde une zone raisonnable à l'écran (anti-freeze)
    ZOOM_MAX: 160,          // zoom max : un petit vaisseau peut remplir l'écran
    PARTICLES: true,        // particules/fumée (désactivable dans les paramètres ⚙)
    DECOR: true,            // décor génératif (nébuleuses, astéroïdes) générés à la volée (désactivable)
    RESALE: 0.70,           // revente modules et fuel volé : -30 % (SPEC §4)
    WRECK_SECONDS: 600,     // vaisseau sans cœur : 10 minutes sur place (SPEC §6)
    DETECT_BASE: 600,       // portée de détection sans radar (px)
    GRID: 40,               // grille de construction 40x40 cases (1 case = 1 px)
    V_MAX: 120,             // vitesse max absolue px/s
    THRUST_REF: 60,         // v = 60 * sqrt(poussée/masse), plafonnée à V_MAX
    ACC_REF: 25,            // accélération = 25 * sqrt(poussée/masse), plaf 80

    AI_COUNT: 120,          // plus de 100 IA en permanence (SPEC §2.2)
    AI_RESPAWN_MIN: 60,     // respawn IA : 60..180 s avec vaisseau PRÉ-CRÉÉ (SPEC §2.2)
    AI_RESPAWN_MAX: 180,
    AI_DETECT: 1500,        // portée de "vue" tactique des IA

    BULLET_SPEED: 600,
    MAX_BULLETS: 2000,

    MINIMAP: 176,           // mini-map 176x176 en haut à droite, fond noir (SPEC §7)
    DOCK_DIST: 420,         // distance d'amarrage aux stations

    /* Échelle de gris de la mini-map : index = nb de cœurs - 1.
       gris foncé = discret (1 cœur) → gris clair = très visible (8 cœurs) (SPEC §7) */
    GRAY_SHADES: ['#2E2E2E', '#4A4A4A', '#6E6E6E', '#8A8A8A', '#9A9A9A', '#B0B0B0', '#C0C0C0', '#C8C8C8'],
    JAMMED_SHADE: '#2E2E2E' // brouilleur : force le gris foncé (SPEC §7)
  };

  /* Stations : nom, position, indice de prix du fuel (base, oscillation ajoutée au runtime) */
  SG.STATIONS = [
    { name: 'Berceau',           x: 2000,  y: 11000, idx0: 1.0, phase: 0.0 },
    { name: 'Plaine Verte',      x: 3600,  y: 8600,  idx0: 0.7, phase: 1.3 },
    { name: 'Bassin Industriel', x: 9000,  y: 5000,  idx0: 1.3, phase: 2.6 },
    { name: 'Le Gouffre',        x: 12000, y: 2000,  idx0: 1.8, phase: 4.1 }
  ];
})();
