# 00_README — Game Design Document « THE UNKNOWN NC »

**Version du GDD :** 1.0 — **Statut :** source de design pour la production.
**Source de vérité :** `SPECS.pdf` (Spécifications de référence v1.0). Aucune règle du présent GDD ne contredit les specs ; tout ajout est signalé `[PROPOSITION]` avec une recommandation.

---

## 1. Résumé exécutif

**THE UNKNOWN NC** est un **sandbox spatial en pixel art** où le joueur construit son vaisseau **module par module** (grille pixel, modules 1×1 et plus grands), explore une **map immense**, commerce, pille et combat dans un **monde vivant peuplé de plus de 100 IA autonomes qui se battent entre elles**.

Il n'y a **aucun objectif imposé**. Le jeu fournit des **systèmes**, pas une campagne : le joueur choisit d'être marchand, pilleur, constructeur, explorateur ou chasseur.

Chiffres clés du design :

| Axe | Valeur de référence |
|---|---|
| Départ joueur | **10 $** pour construire le premier vaisseau |
| Map | **14 000 × 14 000 px** (196 M px²) ; le plus gros vaisseau possible (1 000 000 px²) n'en couvre que **≈ 0,5 %** |
| IA simultanées | **≥ 120** en permanence, avec batailles IA ↔ IA |
| Catalogue modules | **≥ 1 200** modules issus de ~30 archétypes × variations, **sans rareté, sans usure, sans durabilité** |
| Échelle de prix | **0,50 $** (module basique) → **dizaines de millions** (module premium) → **dizaines à centaines de milliards** (vaisseau complet) |
| Revente modules | **−30 %** du prix d'achat, constante |
| Fuel | Achat **et** revente ; prix variable selon le type/réservoir ; boucle « voler → revendre → financer » |
| Mort d'un vaisseau | Sans cœur : immobile, **10 minutes** sur place (pillable), puis disparition |
| Signature radar | Déterminée **uniquement par les cœurs** ; gris clair (visible) → gris foncé (discret) ; brouilleur force la discrétion |
| Rendu | **Pixel art top-down 2D à grille**, lisibilité des modules prioritaire |

---

## 2. Index des fichiers

| # | Fichier | Contenu | Pages eq. |
|---|---|---|---|
| 00 | `00_README.md` | Index, résumé, mode de lecture, conventions | 3 |
| 01 | `01_pitch_et_piliers.md` | Pitch, piliers de design, fantasy joueur, références | 5 |
| 02 | `02_boucle_de_jeu_et_objectifs.md` | Boucles courte/moyenne/longue, absence d'objectif, émergence | 6 |
| 03 | `03_monde_et_map.md` | Échelle 0,5 %, zones, peuplement, génération, voyages | 8 |
| 04 | `04_construction_vaisseau_modules.md` | Grille pixel, workshop, contraintes, sauvegardes de builds | 9 |
| 05 | `05_catalogue_modules_et_stats.md` | ~30 archétypes, tables de stats, variations, formules de coût | 14 |
| 06 | `06_economie_et_marches.md` | Prix, −30 %, marché du fuel, échelle 0,5 $ → 10¹¹ $, formules | 9 |
| 07 | `07_combat_boucliers_percage.md` | Boucliers, perçage de coque, réservoirs explosifs, cœurs | 9 |
| 08 | `08_mort_respawn_vol.md` | Fenêtre de 10 min, vol d'essence, respawn IA pré-créé | 6 |
| 09 | `09_radar_signature_brouillage.md` | Mini-map, signature par cœurs, brouilleurs, échelle de gris | 6 |
| 10 | `10_ia_du_monde.md` | >100 IA, comportements, batailles IA-IA, respawn, équilibrage | 9 |
| 11 | `11_interface_et_ux.md` | HUD, mini-map, workshop, filtres, flux de jeu | 8 |
| 12 | `12_progression_et_meta.md` | Richesse, collection de builds, réputation (option) | 5 |
| 13 | `13_direction_artistique_pixel_art.md` | Palette, lisibilité, tailles de tiles, VFX | 7 |
| 14 | `14_architecture_technique.md` | Grille, ECS, JSON modules, perf >100 IA, saves | 9 |
| 15 | `15_roadmap_et_mvp.md` | MVP jouable minimal, jalons, risques | 6 |
| 16 | `16_annexes_glossaire_equilibrage.md` | Glossaire, tables d'équilibrage, JSON d'exemple | 10 |
| | **Total estimé** | | **≈ 129 pages** |

---

## 3. Comment lire ce GDD

1. **Lire `01` → `02` → `03`** pour la vision (pourquoi le jeu existe).
2. **Lire `04` → `05` → `07`** pour le cœur systémique (construction, modules, combat).
3. **Lire `06` → `08` → `09`** pour l'économie et la survie (prix, mort, radar).
4. **`10` → `11` → `12`** pour le monde vivant, l'UX et la méta.
5. **`13` → `14` → `15`** pour la production (art, tech, roadmap).
6. **`16`** est la référence transversale (glossaire, constantes, JSON).

Chaque fichier est **autonome** : les valeurs importantes y sont répétées avec leur source (`SPEC §x.y`). Les renvois croisés utilisent le format `[→ 07 §2]`.

### Conventions de notation

| Notation | Signification |
|---|---|
| `SPEC §3.4` | Renvoi à la section du PDF de spécifications (source de vérité). |
| `[PROPOSITION]` | Contenu absent des specs : option de design ajoutée par le GDD, avec recommandation explicite. Ne jamais implémenter sans validation. |
| `[RECOMMANDÉ]` | Option retenue par le GDD parmi plusieurs possibilités compatibles avec les specs. |
| `UF` | Unité de Fuel (commodity énergie). |
| `W` | Watt, unité d'énergie électrique (consommation des modules). |
| `px` | Pixel-monde : 1 case de la grille. `[PROPOSITION]` 1 px = 1 m à l'échelle fiction. |
| `$` | Monnaie du jeu (les specs utilisent le dollar). |
| `T0…T9` | Paliers de prix des modules (voir `06 §2`). |

### Règles fermes héritées des specs (rappel anti-dérive)

Ces contraintes sont **non négociables** ; tout système décrit ailleurs dans le GDD doit s'y plier :

1. **Aucun objectif imposé** — pas de campagne, pas de quêtes obligatoires (`SPEC §1, §8`).
2. **Pas de rareté, pas d'usure, pas de durabilité** sur les modules (`SPEC §3.6`).
3. **Pas de signature radar dans les stats d'un module** — la signature vient uniquement des cœurs (`SPEC §3.6, §7`).
4. **Précision à deux modes uniquement** : prédictif (plus cher) ou in-sight (cher, moins que prédictif) (`SPEC §3.5`).
5. **Revente de modules à −30 %** du prix d'achat, constante (`SPEC §4`).
6. **Vaisseau sans cœur = immobile**, 10 minutes sur place puis disparition (`SPEC §5, §6`).
7. **Les IA ne construisent pas** : elles respawnent avec des vaisseaux **pré-créés** (`SPEC §2.2, §6`).
8. **Le joueur démarre avec 10 $** (`SPEC §3.1`).
9. **Plus de 100 IA en permanence**, qui se battent entre elles (`SPEC §2.2`).
10. **Un énorme vaisseau ne représente que 0,5 % de la map** (`SPEC §2.1`).

---

## 4. Traçabilité specs → GDD

| Règle des specs | Section(s) du GDD qui la détaillent |
|---|---|
| §1 Vision sandbox, >100 IA | `01`, `02`, `10` |
| §2.1 Échelle 0,5 % | `03 §1–2` |
| §2.2 IA pré-créées | `08 §4`, `10 §3–4` |
| §3.1 Construction, 10 $, workshop | `04`, `11 §4` |
| §3.2 Catégories de modules | `05 §2` |
| §3.3 >1000 modules, pas de valeurs fixes | `05 §3–4` |
| §3.4 Statistiques | `05 §5` |
| §3.5 Prédictif vs in-sight | `05 §6`, `07 §3` |
| §3.6 Règles fermes | `05 §1`, rappel ci-dessus |
| §3.7 Canon exemple | `05 §5.1`, `16 §4.1` |
| §3.8 Échelle de prix | `06 §2`, `16 §3` |
| §4 Économie, −30 %, fuel | `06` |
| §5 Combat, boucliers, perçage, explosion | `07` |
| §6 Mort, 10 min, vol, respawn IA | `08` |
| §7 Radar, mini-map, cœurs, brouilleur | `09` |
| §8 Aucun objectif | `02 §2`, `12` |
| §9 Pixel art, top-down grille | `13`, `14 §2` |
| §10 Contenu du GDD | `00` (présent fichier) |

---

## 5. Journal des décisions de design (extrait)

| ID | Décision | Statut |
|---|---|---|
| D-01 | La map fait 14 000 × 14 000 px ; un vaisseau Léviathan (1 000 × 1000 px = 1 M px²) en couvre 0,51 % ≈ 0,5 % (SPEC §2.1). | Validé (dérive directe des specs) |
| D-02 | Le joueur mort reprend dans un vaisseau de secours pré-créé à la dernière station visitée. | `[PROPOSITION]` — recommandé (voir `08 §5`) |
| D-03 | Le fuel est une commodité vendue au prix du marché local ; seul le vol (fuel « chaud ») subit −30 %. | `[PROPOSITION]` — recommandé (voir `06 §5`) |
| D-04 | Chaque cœur définit un type de fuel requis (F1…F6) ; le prix du fuel varie selon le type. | `[PROPOSITION]` — recommandé (voir `06 §5`) |
| D-05 | La précision prédictive consomme du calcul : un module prédictif sans radar portée suffisante retombe en in-sight. | `[PROPOSITION]` — recommandé (voir `07 §3`) |
| D-06 | Cible de contenu : 1 200 modules au lancement, générés par matrice archétype × variations (outils data-driven). | Recommandé (voir `05 §4`, `14 §5`) |
