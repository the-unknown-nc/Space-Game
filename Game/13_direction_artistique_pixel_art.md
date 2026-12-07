# 13 — Direction artistique pixel art

> Source : `SPEC §9` (« Pixel art. Rendu cohérent avec la construction modulaire (recommandation : top-down 2D à grille, lisibilité des modules prioritaire) »).

---

## 1. Postulat visuel

Le pixel art n'est pas ici un style nostalgique : c'est un **outil de lisibilité systémique**. Chaque pixel d'un module est une information de grille (`04 §2`) ; l'art doit donc être **synonyme de la donnée** : ce que le joueur voit = ce qui est simulé. Pas de décor trompeur, pas d'effet qui masque un module.

**Résolution de référence :** art en **1 px de jeu = 1 px d'art** au zoom 1× ; affichage à l'écran en multiples entiers (×2, ×3, ×4) avec **nearest-neighbor** (aucun filtrage, aucune rotation sub-pixel : les rotations de sprites se font par pas de 90° + art pré-rotaté si nécessaire).

---

## 2. Résolutions et échelles de rendu

| Élément | Résolution d'art | Note |
|---|---|---|
| Module 1×1 | 1×1 px d'art « nu », mais rendu en **tuile 4×4 px** de détail (voir §3.1) | La grille logique reste 1 px |
| Vaisseau starter (20×14) | ~80×56 px d'art affiché | Lisible à ×1 |
| Léviathan (1 000×1 000) | 4 000×4 000 px d'art affiché | Zoom requis ; le canvas du workshop gère ×1–×32 (`04 §5.2`) |
| Stations | 64×64 à 256×256 px | Landmarks |
| Écran cible | 1920×1080, zoom combat ×3 (1 case = 3×3 px écran) | KPI lisibilité : identification d'un module en < 0,5 s (Pilier 6) |

### 2.1 Le problème « 1 px = 1 case » et sa solution

Un module de 1×1 case ne peut pas, littéralement, être dessiné. Décision d'art :

**Chaque case logique est rendue par une tuile d'art de 4×4 px** (« méga-pixel » au contour visible). La grille reste strictement 1 case = 1 unité de position/simulation ; l'art superpose un maillage discret qui rend la grille **visible** (essentiel au workshop et au perçage : le joueur doit voir les cases qu'il détruit).

- Vaisseau starter : 20×14 cases → 80×56 px d'art.
- Tous les sprites sont conçus **par tuiles de 4×4** : un module 2×1 = 8×4 px d'art.

---

## 3. Langage visuel des modules

### 3.1 Code couleur des catégories (SPEC §3.2)

| Catégorie | Couleur | Nuance de base | Nuance premium | Règle |
|---|---|---|---|---|
| Cœurs/Moteurs | Blanc chaud | #F2E9DC | #FFF6E8 | Toujours au centre visuel du vaisseau |
| Réservoirs | Orange | #E0863C | #F2A65A | Forme ronde/barrique = « explosif » |
| Boucliers | Cyan | #4FC1E9 | #8FE0F7 | Halo 1 px quand actif |
| Guns | Rouge | #C74A44 | #E8705F | Canon visible = direction de l'angle |
| Protections | Gris acier | #8A8F98 | #B9BEC7 | Placage sur les bords |
| Radars | Vert | #5FA052 | #8CC63F | Antenne/parabole lisible |
| Brouilleurs | Violet | #7B5EA7 | #A38BD1 | Motif « ondulation » |
| Énergie | Jaune | #E3C13C | #F4DE6B | Bobines, arcs |
| Utilitaires (22 archétypes) | Gamme brune/tan | #A98F6B | #C9B391 | Détails différenciants par archétype |

**Contraintes :** 1 teinte de catégorie par module (jamais de mélange) ; les variations de tier se lisent par **valeur (lumière)** et non par teinte (un module T7 de catégorie rouge reste rouge, plus lumineux + liseré de 1 px).

### 3.2 Lisibilité par silhouette

Chaque module possède une **signature de silhouette** visible même en 8×8 px d'art :

| Catégorie | Silhouette type |
|---|---|
| Gun | Rectangle + tube saillant dans la direction de l'angle |
| Réservoir | Cercle/capsule |
| Cœur | Polygone rayonnant + lueur d'échappement animée |
| Bouclier | Hexagone + générateur central |
| Radar | Parabole ou mât |
| Brouilleur | Ziggourat / ondes gravées |
| Coque | Plaine quadrillée (le motif « grain » de 1 px révèle les cases) |

**Test de silhouette** (obligatoire en review d'art) : chaque sprite doit être identifiable **en nuances de gris pur** (les daltoniens et la minimap partagent ce principe, `09 §2`).

### 3.3 Densité d'information maîtrisée

- 1 module = 1 teinte de catégorie + 1 silhouette + 0 à 2 détails.
- Interdits : dégradés, anti-aliasing, outlines colorés hors palette, plus de 3 valeurs par module.
- Les modules premium (T6–T7) se distinguent par un **liseré 1 px de la nuance premium** et une micro-animation (lueur, pulsation) — jamais par une couleur hors code.

---

## 4. Palette globale

**Palette maîtresse : 32 couleurs** (contrainte dure, cohérente « rétro-CRT spatial »).

| Famille | Couleurs | Usage |
|---|---|---|
| Noirs & fonds | 4 (#0A0A0F → #1A1A24) | Espace, fond minimap (`09 §2` : noir strict) |
| Gris (échelle signature) | 6 (#2E2E2E, #4A4A4A, #6E6E6E, #9A9A9A, #C8C8C8, #FFFFFF) | Minimap — **réservées à la minimap** pour éviter toute confusion |
| Teintes de catégories | 9 × 2 (base/premium) = 18 | Modules |
| Accents UI | 4 | Or (#E8C15A) pour les prix, vert (#69C25A) positif, rouge (#D8574E) négatif, blanc texte |

> Les 6 gris de signature sont **exclusifs à la minimap** : aucun élément du canvas de jeu ne les utilise, pour que « voir du gris » signifie toujours « voir une signature ».

### 4.1 Éclairage et atmosphère

- **Pas d'éclairage dynamique** au MVP : les lueurs (cœurs, boucliers, explosions) sont des sprites animés pré-calculés.
- Fond spatial : étoiles en 3 parallaxe + nébuleuses très sombres (jamais au-dessus des vaisseaux, jamais dans les gris de signature).
- `[PROPOSITION]` Effet CRT léger (scanlines 4 %, vignette) activable — off par défaut (lisibilité prioritaire, `SPEC §9`).

---

## 5. Effets visuels du gameplay (VFX lisibles)

| Événement | VFX | Durée | Info transmise |
|---|---|---|---|
| Impact sur bouclier | Onde hexagonale cyan | 0,2 s | « Le bouclier absorbe » |
| Bouclier rupturé | Halo qui se brise (fragments) | 0,5 s | « Plus de barrière — recharge 8 s » |
| Impact coque | Éclats gris + décal de la tuile (cratère 1 px) | persistant | La brèche SE VOIT (`07 §4.2`) |
| Brèche ouverte | Contour 1 px sombre clignotant (2 Hz) | persistant | « Entrée possible » |
| Siphonage en cours | Flux de gouttes orange brèche → siphonneur | continu | Direction + débit visuel |
| Réservoir détruit | Explosion : flash blanc → boule orange → anneau | 0,8 s + onde | Rayon réel = rayon visuel (honnêteté, `07 §4.5`) |
| Cœur détruit | extinction de la lueur + fumée noire | persistant | « Moteur mort » |
| Épave (sans cœur) | Fumée + clignotement du compteur | 10 min | Fenêtre pillable (`08 §2`) |
| Brouilleur actif | Ondes violettes concentriques 1 px | continu | « Ce vaisseau est furtivé » |
| Gun prédictif | Fines lignes de calcul (1 px) avant le tir | 0,3 s | « Ce gun anticipe » (info tactique du mode, `05 §6`) |

**Règle d'honnêteté VFX :** tout rayon/zone/cadence affiché correspond exactement aux stats du module (Pilier 3). Aucun VFX « cosmétique » qui surestimerait une portée.

---

## 6. Animations

| Sujet | Spec d'animation |
|---|---|
| Cœurs | 2 frames (lueur), 2 Hz |
| Échappements | 3 frames, particules 1 px |
| Explosions | 6 frames |
| Vaisseaux | **Pas d'animation de coque** (rigidité structurelle lisible) ; seuls les modules à pièces mobiles (radars, tourelles) tournent par pas de 15° (`05 §3.4` angle) |
| Station | 2–3 éléments animés (phares, anneaux) |
| UI | Transitions 2–3 frames, « pop » sec — pas de easing longs |

---

## 7. Audio (esquisse, hors périmètre pixel art mais liée à la lisibilité) `[PROPOSITION]`

| Événement | Son | Rôle |
|---|---|---|
| Tir (par tier) | Pulsation grave → très grave | Juger la menace sans regarder |
| Bouclier absorbe | « Bouclier » métallique | Compter les absorptions |
| Brèche | Craquement | Confirmer le perçage |
| Siphon | Flux continu, pitch ∝ débit | Estimer la durée restante |
| Explosion | Boom + sub | Alerter au-delà de l'écran |
| Alarme « signature claire détectée » | Bip grave ×2 | Réaction sans lire la minimap |

Le son complète la minimap : **entendre un gros tir = savoir qu'un gris clair opère**, même hors écran.

---

## 8. Production artistique

| Livrable | Quantité (lancement) |
|---|---|
| Sprites de modules | 1 200 modules = 1 200 sprites **mais** générés par composition (base d'archétype × palette × tier-liseré) : ~60 dessins de base + règles de composition |
| Vaisseaux IA pré-créés | Composés automatiquement depuis les builds JSON (`08 §4.2`) — **aucun dessin par vaisseau IA** |
| Stations | 12 zones × 1–4 stations = ~25 sprites |
| VFX | ~40 animations courtes |
| UI | Kit complet (canvas, filtres, minimap, toasts) |
| Fond/parallaxe | 12 ambiances de zone |

**Outil clé :** un **compositeur de sprites** qui assemble le rendu d'un vaisseau depuis son JSON de build (`14 §5.3`) — condition de faisabilité des 1 200 modules et des 120 builds IA sans dessin unitaire.
