# 04 — Construction du vaisseau et modules

> Source : `SPEC §3.1` (assemblage pièce par pièce, modules en pixels 1×1 et plus grands, workshop, 10 $ de départ), `SPEC §3.2` (catégories), `SPEC §3.6` (règles fermes), `SPEC §9` (top-down à grille).

---

## 1. Principe général

Le vaisseau est un **assemblage de modules posés sur une grille de pixels** (1 case = 1 px-monde). Chaque module occupe un ou plusieurs cases contiguës (1×1 minimum, jusqu'à 64×64 pour les réservoirs géants). La construction se fait dans le **workshop**, ouvert depuis une station (ou une épave amarrée `[PROPOSITION]`, voir §7.4).

Le joueur démarre avec **10 $** (`SPEC §3.1`) et un workshop qui propose un build de départ « Éclaireur » pré-assemblé (voir §6.1) — suggéré, jamais imposé (Pilier 2, `02 §6`).

---

## 2. La grille pixel

### 2.1 Grille du vaisseau (build area)

| Grandeur | Valeur | Note |
|---|---|---|
| Unité | 1 case = 1 px = 1 m fiction (`03 §1.2`) | |
| Zone constructible de départ | 32 × 32 px | Délivrée par le premier cœur |
| Extension max par cœur posé | + espace constructible (table §4.2) | Le cœur « débloque » la coque |
| Maximum absolu | 1 000 × 1 000 px | Léviathan (`03 §1.1`, 0,5 % de la map) |

La zone constructible est **rectangulaire, centrée sur le cœur principal**. Les modules ne peuvent être posés que dans cette zone.

### 2.2 Règles de pose

| Règle | Détail |
|---|---|
| **Contiguïté** | Tout module doit toucher (côté ou coin `[RECOMMANDÉ]` : côté uniquement pour la solidité structurelle — voir §3.3) au moins un autre module. Le premier module posé est le cœur. |
| **Pas de chevauchement** | Deux modules ne partagent aucune case. |
| **Symétrie assistée** | Option workshop « miroir X/Y » pour poser en symétrie (confort, pas de bonus). |
| **Rotation** | Modules orientables par pas de 90°. Les guns ont un arc de tir défini **relatif à leur orientation** (angle de couverture, SPEC §3.4). |
| **Coût en temps** | Pose = instantanée en station. `[PROPOSITION]` : pas de temps de construction (pas d'usure ni de durabilité, SPEC §3.6 → pas de « chantier » à maintenir). |
| **Annulation** | Retirer un module le rend au hangar ou le revend automatiquement à −30 % (SPEC §4) — choix du joueur dans le panneau de retrait. |

### 2.3 Systèmes de connexion implicites

Pour rester lisible (Pilier 6) et simples, les connexions sont **globales, sans câblage manuel** :

- **Énergie (W)** : tout module consommateur puise dans le budget W global du vaisseau (cœurs + modules d'énergie). Pas de conduits à dessiner.
- **Fuel** : tous les réservoirs forment un pool unique d'UF. `[PROPOSITION]` : option « vannes » (isoler un réservoir) rejetée pour le MVP, conservée comme évolution expert (voir §9).
- **Radar** : les portées de détection s'additionnent selon la règle de `09 §3.2`.
- **Poussée** : la poussée totale = Σ cœurs (le cœur est le moteur, SPEC §5).

---

## 3. Contraintes structurelles

### 3.1 Poids

Chaque module a un **poids en kg** (SPEC §3.4). Le poids total détermine l'accélération et la vitesse avec la poussée des cœurs (formules en §4.3). Le poids n'a **aucun autre effet** (pas de structure qui casse sous charge — pas de durabilité, SPEC §3.6).

### 3.2 Le cœur est obligatoire et unique dans son rôle

- Un vaisseau **sans aucun cœur ne peut pas exister** (le premier module posé est un cœur).
- Le cœur est **le moteur ET le point faible** : si tous les cœurs sont détruits, le vaisseau est immobile et entre dans la fenêtre de mort de 10 min (SPEC §5, §6).
- Plusieurs cœurs = redondance (il faut tous les tuer) + poussée additionnelle + **signature accrue** (SPEC §7 : plus de cœurs = plus visible). C'est LE trade-off central du jeu.

### 3.3 Structure `[PROPOSITION]`

Les specs ne mentionnent pas de modules « coque » explicites dans les catégories (`SPEC §3.2` liste cœurs, réservoirs, boucliers, guns, protections, radars, brouilleurs, énergie, « et bien d'autres »).

**Option retenue :** une catégorie **Coque/Structure** fait partie des « bien d'autres » :
- Tuile de coque 1×1 : PV 8, poids 2 kg, coût 0,50 $ (le module le moins cher du jeu, ancre du plancher de prix 0,50 $, SPEC §3.8).
- Rôle : combler les trous, **protéger les réservoirs** (perçage, SPEC §5), former la silhouette.
- Sans elle, les vaisseaux seraient des amas d'équipements sans défense d'entrée de gamme — le joueur à 10 $ doit pouvoir blinder un minimum.

**Règle d'intégrité `[RECOMMANDÉ]` :** un groupe de modules **déconnecté du cœur** (par destruction de la coque qui le reliait) devient un **débris flottant inerte** : il ne fait plus partie du vaisseau, ses modules ne sont plus pillables que comme fuel (le groupe déconnecté contenant un réservoir garde son fuel siphonable). Pas d'« explosion en cascade » : la lisibilité prime.

---

## 4. Formules du vaisseau assemblé

### 4.1 Agrégats

```
PV_total        = Σ PV(modules)                    // par module, individuel
Poids_total     = Σ Poids(modules)  [kg]
Poussée_total   = Σ Poussée(cœurs)  [unités P]
Budget_W        = Σ W_gen(cœurs) + Σ W_gen(énergie)
Conso_W_idle    = Σ W_idle(modules) [W/min]        // SPEC §3.4
Conso_W_actif   = Σ W_par_tir × cadence  +  Σ W_effet(autres)
UF_pool         = Σ Capacité(réservoirs) [UF]
Signature       = f(Nb_cœurs)                       // 09 §4 — UNIQUEMENT les cœurs (SPEC §3.6)
Valeur_totale   = Σ Prix(modules) + Valeur du fuel embarqué
```

### 4.2 Espace constructible par tier de cœur

| Tier de cœur | Poussée (P) | W généré | Espace débloqué | Prix indicatif |
|---|---|---|---|---|
| T0 « Étincelle » | 10 | 60 W | 32×32 | 4 $ |
| T1 « Piston » | 25 | 150 W | 48×48 | 22 $ |
| T2 «Diesel stellaire» | 60 | 400 W | 64×64 | 240 $ |
| T3 « Turbine » | 140 | 1 100 W | 80×80 | 2 600 $ |
| T4 « Fusion » | 320 | 3 000 W | 96×96 | 30 000 $ |
| T5 « Antimatière » | 700 | 8 000 W | 128×128 | 350 000 $ |
| T6 « Singularité » | 1 500 | 20 000 W | 160×160 | 4 000 000 $ |
| T7 « Vortex » | 3 200 | 55 000 W | 200×200 | 47 000 000 $ |

> L'espace constructible de plusieurs cœurs **se cumule** (somme des rectangles agrandis, borné à 1 000 × 1 000). Les cœurs T7+ sont plafonnés au palier « dizaines de millions » (`SPEC §3.8`) ; les centaines de milliards d'un vaisseau complet viennent du volume de modules premium **et surtout des réservoirs pleins de fuel premium** (`06 §2.3`).

### 4.3 Vitesse et accélération

```
ratio            = Poussée_total / max(Poids_total, 1)
vitesse_max      = V_ref × ratio^0.5            // V_ref = 40 px/s, plafond 120 px/s
acceleration     = A_ref × ratio                 // A_ref = 20 px/s², plafond 90 px/s²
rotation         = R_ref × (1 + 0.15 × ln(1+ratio))  // les gros tournent à peine moins bien
```

Exemples :

| Build | Poussée | Poids | ratio | v_max |
|---|---|---|---|---|
| Éclaireur starter (1×T0, 24 modules) | 10 | 60 kg | 0,167 | 16 px/s |
| Corsaire (2×T2, 220 modules) | 120 | 1 800 kg | 0,067 | 10 px/s → tuning : 2×T2×P=120… voir note |
| Aiguillon (1×T3, 40 modules légers) | 140 | 350 kg | 0,40 | 25 px/s |
| Léviathan (8×T7) | 25 600 | 2 100 000 kg | 0,012 | 4,4 px/s (plafonné bas par design de masse) |

> **Note de tuning :** la formule `ratio^0.5` rend les gros vaisseaux naturellement lents ; le facteur de masse des réservoirs pleins (fuel = poids) fait **varier la vitesse avec la charge**, ce qui matérialise « les distances comptent » et crée la décision « partir lourd et lent ou léger et rapide ». Valeurs à recalibrer en playtest (KPI : engagement 45–120 s, `02 §2.1`).

### 4.4 Consommation d'énergie (W)

```
solde_W         = Budget_W − Conso_W_idle − Conso_W_actif_en_cours
si solde_W < 0  →  priorité: boucliers > moteurs > guns > radar/brouilleurs
                   (rétrogradation : les guns prédictifs retombent en in-sight, 07 §3.4)
```

Le **budget W** est la 3ᵉ ressource du build (avec l'argent et le poids). Les modules d'énergie (générateurs, batteries) existent pour lisser les pics (`05 §3.8`).

---

## 5. Le Workshop

### 5.1 Ouverture

- Depuis **n'importe quelle station** (gratuit, instantané). `[PROPOSITION]` : ouvrir le workshop en pleine espace est **interdit** — la construction est un acte d'infrastructure, ce qui donne aux stations un rôle d'oasis.
- `[PROPOSITION]` : ouverture possible sur une **épave amarrée** uniquement pour le siphonage, pas la construction.

### 5.2 Interface (détail UX en `11 §4`)

| Zone | Contenu |
|---|---|
| **Canvas** | Grille du vaisseau, zoom 1×–32×, snap à la case, fantôme de pose (vert = ok, rouge = chevauchement/hors zone) |
| **Catalogue** | Tous les modules, avec **filtres** (coût, consommation, poids, dégâts, portée, PV, précision prédictif/in-sight…) — SPEC `00 README` / `11 §4.3` |
| **Panoplie** | Modules déjà possédés (hangar) |
| **Résumé live** | Prix total, poids, poussée, v_max estimée, budget W vs conso, UF pool, **signature estimée (cœurs)**, silhouette |
| **Comparateur** | Diff avant/après de chaque stat quand on survole un module du catalogue |
| **Builds** | Sauvegarde/chargement/renommage de builds (§7) |

### 5.3 Achat

- Chaque pose d'un module absent du hangar **déclenche l'achat** au prix catalogue (aucune monnaie de « plan » ni de rareté — SPEC §3.6).
- Le joueur ne peut jamais être en solde : la pose est refusée si le portefeuille est insuffisant.
- Retirer un module : le garder (va au hangar) **ou** revendre immédiatement à **−30 %** (SPEC §4).

---

## 6. Le départ à 10 $

### 6.1 Build « Éclaireur » (suggestion au premier lancement)

| Module | Coût | Stats clés |
|---|---|---|
| Cœur T0 « Étincelle » (1×2 px) | 4,00 $ | P 10, 60 W, PV 20 |
| Réservoir T0 « Goutte » (2×2 px) | 2,00 $ | 300 UF, PV 15 |
| Gun « Piqûre » (1×1 px) | 2,00 $ | Dégâts 1, in-sight, portée 400 px, 1 t/s, 0,5 W/tir |
| Coque 12 tuiles 1×1 | 6,00 $ | PV 8 chacune, 2 kg — **trop cher** : voir ajustement |
| Fuel F1 ×100 UF (0,02 $/UF) | 2,00 $ | |

Le total dépasse 10 $ si tout est pris : **c'est voulu**. Le joueur doit **choisir** son premier compromis (moins de coque, moins de fuel, gun nu). Deux départs « valides » à 10 $ :

| Départ | Composition | Profil |
|---|---|---|
| « L'Éclaireur » | Cœur 4 $ + réservoir 2 $ + Piqûre 2 $ + 100 UF 2 $ | Mobile, fragile, 0 coque — doit piller malin |
| « La Mule » | Cœur 4 $ + réservoir 2 $ + 8 tuiles coque 4 $ | Aucune arme — fuit tout, va loin, siphonne les épaves |

Le build suggéré pré-rempli au premier lancement : **« La Mule »** (survie garantie, la première arme est le premier vrai choix). Le canon de référence des specs (« Canon », 10 $, PV 10, dégâts 2, 2 tirs/s, prédictif ou in-sight — `SPEC §3.7`) est le **deuxième gun** que le joueur vise : il coûte un vaisseau entier de départ, ce qui installe l'échelle des prix dès la première heure.

### 6.2 Signature du starter

1 cœur = signature minimale = blip **gris foncé** de base (`09 §4`) — le starter est naturellement discret, mais lent et nu. Cohérent avec « petit + résistant + courte portée » ou « grand + fragile + longue portée » (SPEC §3.3) : le starter est « petit + nu + très courte portée ».

---

## 7. Sauvegarde et gestion des builds

### 7.1 Format

Un build = **JSON** sérialisé : dimensions, liste de modules (id, x, y, rotation), nom, note libre. Exemple complet en `16 §4.2`. Le format est **stable et versionné** (`build_version`), importable/exportable en texte (partage hors-jeu).

### 7.2 Slots

| Offre | Slots |
|---|---|
| MVP | 10 slots |
| Jeu complet | 100 slots |
| `[PROPOSITION]` « Hangar virtuel » | Un build sauvegardé peut être **matérialisé** à tout moment en station, à condition d'acheter tous ses modules (les modules du build actif se revendent/stockent au choix). Un slot **ne stocke pas physiquement** des modules : il stocke une recette. Ainsi la collection de builds (Pilier 1) coûte de l'argent à activer, pas à rêver. |

### 7.3 Règle d'échange build ↔ actif

À la matérialisation d'un build :
1. Les modules communs (même id, même position) sont conservés sans frais.
2. Les modules manquants sont **achetés** au prix catalogue.
3. Les modules devenus inutiles : au choix, hangar **ou** revente −30 % (SPEC §4).
4. Le fuel du vaisseau actif est **transféré** au build si la capacité le permet ; l'excédent est vendu au prix local (ou perdu, choix du joueur).

### 7.4 Workshop itinérant `[PROPOSITION]`

Un module rare « Atelier mobile » (archétype Workshop, `05 §3.9`) permet d'ouvrir le workshop **hors station** mais **sans achat ni vente** (édition structurelle seulement, appliquée à l'amarrage). Option pour une évolution post-MVP : elle ne contredit aucune spec mais complexifie l'UX de la minimap (le vaisseau immobile pendant édition reste pillable ? Non — un vaisseau en édition en pleine espace serait invulnérable de facto : c'est pourquoi la version itinérante est **sans achat** et avec le vaisseau **marqué « en atelier » (immobile, signature normale)**. Recommandation : **post-MVP**, à retester.)

---

## 8. Contraintes et limites de construction (récapitulatif)

| Contrainte | Valeur | Source |
|---|---|---|
| Modules en pixels 1×1 et plus grands | Oui, jusqu'à 64×64 par module | SPEC §3.1 |
| ≥ 1000 modules au catalogue | 1 200 visés au lancement | SPEC §3.3 |
| Pas de valeurs fixes (variations) | Chaque archétype décline en variations continues (tiers, portée, angle, précision) | SPEC §3.3 |
| Pas de rareté | Tout est achetable en station, prix = constante | SPEC §3.6 |
| Pas d'usure / durabilité | Aucun compteur de dégradation | SPEC §3.6 |
| Pas de signature dans les stats | Seul le nombre de cœurs compte | SPEC §3.6, §7 |
| Départ 10 $ | Builds de départ §6.1 | SPEC §3.1 |

---

## 9. Cas limites de construction

| Cas | Règle |
|---|---|
| Plus aucun module relié au cœur | Débris inertes (§3.3) |
| Tous les cœurs détruits | Vaisseau « mort » : immobile, 10 min, pillable, disparition (SPEC §6) |
| Vaisseau entièrement vide de fuel | Le vaisseau fonctionne (le fuel ne sert qu'aux déplacements) — `[RECOMMANDÉ]` : les guns ne consomment pas d'UF, seulement des W (SPEC §3.4 parle de W, jamais d'UF) |
| Réservoir détruit | **Explosion** : AoE touchant attaquant et défenseur (SPEC §5) — voir `07 §4.5` |
| Pose d'un module sur une case occupée par une brèche | Autorisé (répare la coque) — pose sur module existant : refusée |
| Build irréalisable au chargement (fonds insuffisants) | Le workshop propose la version la plus proche sous le budget, modules manquants surlignés |
| Symétrie et rotation d'un module non carré | La hitbox suit la rotation par pas de 90°, le fantôme l'affiche |
| Copier-coller de zone | Supporté dans le workshop (sélection rectangle → coller), les achats se calculent au collage |
| Annuler/rétablir | 100 pas d'historique par session workshop |
