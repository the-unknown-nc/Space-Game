# THE UNKNOWN NC — Jeu sandbox spatial pixel-art

Sandbox spatial 2D jouable dans le navigateur : construisez votre vaisseau module par module, commerciez le fuel, percez les coques ennemies pour voler leur essence, survivez parmi 120 IA autonomes. Aucun objectif imposé — la carte générative est immense, et vous partez avec **500 000 000 000 $** et un vaisseau de départ pré-assemblé (10 $ de modules).

Implémentation jouable des spécifications (`SPECS.pdf`). Chaque règle des specs est respectée : pas de rareté, pas d'usure, pas de durabilité ; la signature radar vient des cœurs ; un vaisseau sans cœur reste immobile 10 minutes puis disparaît.

---

## Lancement

**Aucune installation. Aucun serveur. Aucune dépendance.**

### Option 1 — Double-clic (recommandée)
Ouvrez `index.html` dans un navigateur moderne (Chrome, Firefox, Edge). Le jeu se lance directement, même en `file://` : les données de modules sont embarquées dans `data/modules.js` (fallback natif, aucun fetch nécessaire).

### Option 2 — Serveur local (optionnel)
```bash
cd Game
python3 -m http.server 8000
# puis http://localhost:8000
```

### Test logique headless (Node ≥ 18)
```bash
node tests/smoke.js   # 20 tests : générateur, construction, combat, siphon, économie, IA, map
```

---

## Contrôles

| Touche | Action |
|---|---|
| `Z` `Q` `S` `D` (ou `WASD` / flèches) · `R` `T` | Poussée / rotation (`R` = gauche, `T` = droite) ; flamme + fumée de réacteur visibles |
| `F` (maintenir) | Siphonner le fuel d'une épave ou d'un vaisseau percé |
| `R` `T` (atelier) | Orienter un moteur : flèche **orange** = échappement (sens du jet), flèche **bleue** = poussée (opposée, Newton). R dans l'atelier pivote aussi le moteur sous le curseur |
| Clic gauche | Désigner une cible (les canons tirent en autonomie) |
| `B` | Workshop — construction de vaisseau (amarré à une station) |
| `M` | Marché — achat/vente de fuel et modules (amarré à une station) |
| `Tab` | Basculer mini-map locale ↔ carte globale |
| **Molette** (ou `+` / `-`) | Zoom caméra (0,5× → 160×) ; le vaisseau se cadre seul à ~75 % de l'écran |
| `X` | Couper / réactiver le brouilleur |
| `⚙` / `H` | Paramètres (zoom, particules, décor) + aide |
| `H` | Aide |
| `Échap` | Fermer les panneaux |

---

## Premiers pas

1. Au premier lancement, le **workshop** s'ouvre avec le vaisseau de départ déjà assemblé : un cœur T0 (4 $), un réservoir standard T0 · 300 UF (2 $), **2 moteurs T0 équilibrés** (6 $) et 8 coques T0 (8 × 0,50 $) = **16,00 $** + 50 UF de fuel offertes — le reste du portefeuille (500 milliards $) est à vous. **Chaîne d'énergie** : le cœur brûle le fuel et produit du W → les moteurs et canons consomment ce W → un moteur sous-alimenté pousse moins fort (proportionnel), un canon affamé tire moins vite. La poussée vient des moteurs posables (catégorie Moteurs).
2. Modifiez le vaisseau si vous voulez : palette de **cartes 3 par rangée** à droite, filtres en haut, grille **zoomable à la molette** et déplaçable au clic droit glissé. Ou cliquez directement **▶ LANCER**.
3. Décollez, appuie sur **`M`** (partout) pour acheter du fuel : le prix suit l'indice de la station la plus proche — s'en approcher paie mieux. Gérez votre fuel F1.
4. Chassez les épaves (`Tab` pour repérer les gris pâles), percez leur coque au canon, siphonnez (`F`), revendez le fuel volé à **−30 %**… ou achevez le pillage avant les 10 minutes.

---

## Les 4 stations

| Station | Position (x, y) | Indice prix |
|---|---|---|
| Le Berceau | 2000, 11000 | ×1.0 (départ) |
| La Plaine Verte | 3600, 8600 | ×0.7 (fuel pas cher) |
| Le Bassin Industriel | 9000, 5000 | ×1.3 (revente rentable) |
| Le Gouffre | 12000, 2000 | ×1.8 (composants haut de gamme) |

Les prix oscillent en continu : `indice × (1 + 0,2 · sin(t/97 + phase))`.

---

## Contenu

- **1720 modules** générés depuis `data/modules.json` (10 catégories × 8 tiers T0–T7), prix de **0,50 $ à 47 M$**, précision **prédictive** (×2,5) ou **in-sight** (×1,6), armes **canon** (projectiles) et **laser** (rayon instantané), 6 types de fuel (F1 : 0,02 $/UF → F6 : 49 000 $/UF).
- **Map de 14 000 × 14 000 px** générative — nébuleuses, ceintures d'astéroïdes et poussière calculés à la volée par hash (aucun stockage, quasi zéro ressource). Un vaisseau de 1000 × 100 px (« Léviathan ») n'en couvre que **0,51 %**.
- **120 IA** aux rôles variés (pirate, chasseur, transporteur, explorateur) qui se battent entre elles ; chaque vaisseau IA passe un **test de recevabilité** avant d'être livré (cœur + moteur + réservoir + énergie ≥ 80 % + poussée/masse confortable, couple ~0) — sinon un build minimal garanti est reconstruit. À leur mort, un vaisseau pré-créé respawn en 60–180 s.
- **Mini-map en haut à droite** : fond noir, vaisseaux en nuances de gris selon le nombre de cœurs (clair = beaucoup de cœurs = visible, foncé = discret), brouilleur = point gris foncé forcé.
- **Combat** : les boucliers forment une **zone bleue infranchissable** (les vaisseaux sont repoussés) ; les tirs ENTRANTS la cassent, les tirs SORTANTS passent. Canons à projectiles (in-sight / prédictif) et **lasers à rayon instantané**. Les réservoirs touchés explosent et répandent du fuel ; le dernier cœur détruit = épave immobile 600 s, pillable.
- **Physique newtonienne** : la poussée s'applique là où est le **moteur posé** — un moteur désaxé du centre de masse fait **pivoter** le vaisseau en poussant (couple = bras × accélération / inertie). Équilibrez vos moteurs (ou compensez à la rotation) ; l'atelier affiche l'« Équilibre moteur » en px.
- **HUD minimal** : essence (% et UF), consommation de fuel (%/s), énergie (W utilisés / W produits, rouge si les moteurs sont sous-alimentés), vitesse. **Workshop (B) et marché (M) accessibles partout** (le marché suit l'indice de la station la plus proche) ; aucune barre de défilement visible.
- **Perf** : LOD automatique en dézoomé (1 rectangle/vaisseau), particules et décor désactivables dans ⚙ — plus de freeze.
- **Sauvegarde** automatique (localStorage) toutes les 10 s + builds nommés dans le workshop.

---

## Architecture

```
Game/
├── index.html            Page unique (canvas + HUD + panneaux)
├── css/style.css         Thème sombre pixel-art
├── data/
│   ├── modules.json      Source de vérité : archétypes, tiers, formules, fuel
│   └── modules.js        Généré depuis le JSON (fallback file://)
├── js/
│   ├── config.js         Constantes (map, économie, stations, IA)
│   ├── data.js           Générateur de modules (1720 définitions)
│   ├── ship.js           Grille 40×40, pose/retrait, dégâts, siphon, épave
│   ├── world.js          Boucle monde, balles, explosions, stations, respawn
│   ├── ai.js             120 contrôleurs IA (décision ~1 Hz + pilotage)
│   ├── render.js         Rendu canvas + mini-map
│   ├── ui.js             HUD, workshop, marché, toasts
│   └── main.js           Boot, boucle rAF, entrées, sauvegarde
├── tests/smoke.js        32 tests headless (node tests/smoke.js)
└── tools/build-data.js   Régénère data/modules.js : node tools/build-data.js
```

Vanilla JS sans dépendances, scripts globaux sous le namespace `SG` (fonctionne en `file://`). Pour modifier les archétypes : éditez `data/modules.json` puis lancez `node tools/build-data.js`.

## Correspondance avec les spécifications

| Spec | Implémentation |
|---|---|
| §2.1 Map, vaisseau = 0,5 % | 14 000² px, Léviathan 1000² = 0,51 % |
| §3.1 Départ 10 $ | Cœur 4 $ + réservoir 2 $ + 8 coques × 0,50 $ |
| §3.2 Modules par variations | 1040 définitions générées depuis `modules.json` |
| §3.3 Pas de rareté/usure | Aucun champ `rarity`/`durability` (testé) |
| §3.4 Prédictif / in-sight | ×2,5 / ×1,6 sur le prix (testé au tier 2) |
| §3.6–7 Signature = cœurs, brouilleur | Mini-map grise, `JAMMED_SHADE` forcé |
| §4 Revente −30 % | `RESALE = 0.70`, workshop et marché |
| §5 Boucliers bloquants destructibles | Pool + rayon, percés tuile par tuile |
| §6 Épave 10 min pillable | `WRECK_SECONDS = 600`, siphon sur brèche |
| §8 IA > 100, respawn pré-créé | 120 IA, `maintainAI()` + file de respawn |
