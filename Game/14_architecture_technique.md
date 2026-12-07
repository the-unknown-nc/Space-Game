# 14 — Architecture technique

> Source : `SPEC §2.2` (>100 IA performantes), `SPEC §3.1/§3.3` (grille, 1000+ modules data-driven), `SPEC §9` (top-down 2D à grille), `SPEC §6` (monde persistant, fenêtres de 10 min).

---

## 1. Vue d'ensemble

Jeu **2D top-down à grille**, monde unique persistant, simulation autoritaire côté client (jeu solo/local ; `[PROPOSITION]` multijoueur asynchrone post-MVP — l'architecture est préparée pour un serveur de simulation dédié en séparant sim et rendu).

```
┌─────────────────────────────────────────────────────────┐
│                    BOUCLE PRINCIPALE (60 Hz)            │
│  ┌──────────┐   ┌──────────────┐   ┌─────────────────┐  │
│  │  Input   │──▶│  Simulation  │──▶│     Rendu       │  │
│  │  60 Hz   │   │  (fixe 60 Hz)│   │  (interpolé)    │  │
│  └──────────┘   └──────┬───────┘   └─────────────────┘  │
│                        │                                 │
│        ┌───────────────┼──────────────────┐              │
│        ▼               ▼                  ▼              │
│   ECS (entités)   Grille/chunks      Spatial hash        │
│   vaisseaux,IA,   128×128 px         collisions, portées │
│   projectiles     12 100 chunks      détections          │
└─────────────────────────────────────────────────────────┘
```

**Recommandation techno `[RECOMMANDÉ]` :** moteur maison léger ou Godot 4 (GDExtension C++ pour la sim) — la sim est simple en maths (grille, AABB, pas de physique souple) ; l'important est l'architecture data-oriented, pas le moteur.

---

## 2. Le monde : grille et chunks

| Paramètre | Valeur | Justification |
|---|---|---|
| Map | 14 000 × 14 000 px (`03 §1.1`) | Règle 0,5 % (SPEC §2.1) |
| Chunk | 128 × 128 px | 110 × 110 = **12 100 chunks** |
| Contenu d'un chunk | liste d'entités présentes, décor statique, index spatial local | |
| Activité d'un chunk | `ACTIVE` (dans la bulle d'un joueur) / `WARM` (à 1–2 chunks) / `COLD` (le reste) | LOD monde (`14 §6`) |
| Bordure | mur doux (force de rappel, `03 §4.2`) | |

**La grille de vaisseau** (`04 §2`) est une grille locale par vaisseau (32×32 → 1 000×1 000), stockée en tableau dense + liste de modules ; les collisions projectile/vaisseau se font en **coordonnées locales du vaisseau cible** (transform monde→local, test de tuile O(1)).

---

## 3. ECS (Entity Component System)

| Composant | Champs clés |
|---|---|
| `Transform` | x, y, angle, vitesse, v_angulaire |
| `Hull` | grille (réf.), PV par tuile, brèches[], poids |
| `Modules` | liste d'instances {module_id, x, y, rot, pv, état} |
| `Power` | budget_W, conso_idle, conso_active, allocation (ordre de priorité `04 §4.4`) |
| `Fuel` | pool_UF, types embarqués (F1–F6 par réservoir), conso |
| `Signature` | nb_cœurs_actifs, brouillé (bool), teinte calculée (`09 §4`) |
| `Radar` | portée, précision tier (`09 §3`) |
| `Targeting` | cible prioritaire, solutions par gun (mode prédictif/in-sight) |
| `AI` | rôle, état, mémoire (grudge), scores d'options |
| `Wreck` | t_restant (10:00 → 0), verrous de siphon par réservoir |
| `Trade` | cargaison, route, station de destination |

Systèmes (ordre de tick) : `Input → Intention (AI) → Poussée/Mouvement → Détections → Targeting/Tirs → Projectiles → Dégâts/Explosions → Mort/Respawn → Économie (indices) → Rendu`.

---

## 4. Données de modules : le pipeline JSON

### 4.1 Chaîne de production

```
définitions d'archétypes (YAML, à la main, ~30 fichiers)
        │  générateur (outil balance)
        ▼
matrice archétype × tier × variations  ── filtres de cohérence (05 §4)
        │
        ▼
modules.json  (1 200 entrées, immuable au runtime)
        │  validation (schema JSON + contraintes de paliers 06 §2.1)
        ▼
pack de données embarqué (lecture seule, hashé)
```

- **Runtime : lecture seule.** Aucun module n'est modifié en jeu (pas de rareté ni d'upgrade de module : le module EST sa fiche, `SPEC §3.6`).
- Le générateur rejette toute entrée hors palier (`06 §7`).
- Le même `modules.json` alimente le jeu, le workshop (filtres), la DA (compositeur de sprites, `13 §8`) et les tests de balance.

### 4.2 Format d'une entrée module (contrat)

```json
{
  "id": "gun_rail_sombre_t5_pre",
  "archetype": "gun",
  "category": 4,
  "tier": 5,
  "size": [3, 2],
  "stats": {
    "pv": 20, "damage": 22, "range_px": 2400,
    "coverage_deg": 15, "weight_kg": 340,
    "consumption": { "per_shot_w": 90, "idle_w_per_min": 30 },
    "fire_rate_shots_per_s": 0.25,
    "precision": "predictive"
  },
  "price": 220000,
  "derived": { "dps": 5.5, "dps_per_dollar": 0.000025, "dps_per_watt": 0.061 }
}
```

### 4.3 Builds et sauvegardes

```json
{
  "build_version": 1,
  "name": "La Mule",
  "size": [32, 32],
  "modules": [
    {"id": "core_etincelle_t0", "x": 16, "y": 15, "rot": 0},
    {"id": "tank_goutte_t0",    "x": 16, "y": 17, "rot": 0},
    {"id": "hull_tile_t0",      "x": 15, "y": 16, "rot": 0}
  ],
  "fuel": { "F1": 100 }
}
```

Sauvegarde du monde : position, portefeuille, hangar, builds, horloge du monde, états IA compressés (`10 §8`), épaves actives et leurs compteurs. Cible : < 5 Mo, écriture atomique toutes les 60 s + à la sortie.

---

## 5. Outils data-driven (condition de faisabilité du contenu)

| Outil | Rôle |
|---|---|
| **Générateur de modules** | Matrice → 1 200 modules, filtres de cohérence (`05 §4`), export JSON + tables de balance |
| **Compositeur de sprites** | JSON de build → sprite du vaisseau (tuiles 4×4, palette, `13 §2.1`) ; sert le joueur, les 120 builds IA, le HUD |
| **Éditeur de zones** | Placement des stations, densités IA, prix de référence (`03 §2.1`) |
| **Simulateur de balance** | Headless : fait tourner N heures de monde sans rendu, mesure les KPI (`03 §7`, `10 §7.1`), détecte les métas fermes |
| **Rejoueur de scénarios** | Rejoue un état de monde pour reproduire un bug/comportement |

---

## 6. Performance : budget pour >100 IA

### 6.1 Budget de frame (60 FPS, marge 25 %)

| Poste | Budget |
|---|---|
| Simulation complète (bulle active) | 6 ms |
| IA LOD loin | 1,5 ms |
| Physique/collisions (spatial hash) | 1,5 ms |
| Rendu (batched, 1 draw call par atlas) | 2,5 ms |
| UI | 0,5 ms |

### 6.2 Techniques clés

| Technique | Application |
|---|---|
| **Spatial hash** (grille 128 px = taille chunk) | Détections radar, collisions, AoE d'explosions — toutes les requêtes « qui est proche » |
| **LOD d'IA** (`10 §8`) | 5 Hz < 2 000 px ; 1 Hz ; 0,2 Hz + résolution abstraite des combats |
| **Chunks COLD gelés** | Les vaisseaux IA hors bulle n'ont pas de sim physique : leur position est interpolée entre ticks de décision |
| **SOA / pools** | Projectiles (pool de 20 000), particules (pool de 50 000) |
| **Atlas unique + batching** | Tout le pixel art dans 1–2 atlases ; la minimap est un rendu dans une texture 176×176 |
| **Économie asynchrone** | Les indices de prix sont recalculés à 1 Hz, pas par transaction |

### 6.3 Chiffres de charge (pire cas visé)

| Charge | Valeur | Note |
|---|---|---|
| Vaisseaux simulés pleinement | ~10 (joueur + 9 proches) | Bulle active |
| IA en LOD moyen | ~40 | |
| IA en LOD abstrait | ~70 | |
| Projectiles simultanés | ≤ 4 000 | Plafond de pool |
| Épaves actives | ≤ 25 | `03 §7` |
| Modules total simulés | ≤ 15 000 | Somme des modules des vaisseaux actifs |

**Test de charge en CI** (`14 §8`) : 120 IA + 25 épaves + pire bulle (Léviathan 1 M tuiles au corps-à-corps d'un chasseur) doit tenir 6 ms de sim sur machine de référence.

---

## 7. Garde-fou technique : « aucun objectif »

Techniquement, **aucun système de jeu ne peut créer d'objectif** : il n'existe pas de type « quest » dans l'ECS, pas de compteur de complétion, pas d'API d'événement de mission. Les toasts (`11 §2.3`) sont de simples messages factuels générés par les systèmes (transactions, états, détections). C'est une contrainte architecturale assumée (`02 §6`).

---

## 8. Tests et CI de balance

| Suite | Contenu | Fréquence |
|---|---|---|
| **Unitaires** | Formules (prix `05 §9`, vitesse `04 §4.3`, explosion `07 §4.5`, revente −30 %, signature `09 §4`) | Chaque commit |
| **Contrat données** | Schema JSON modules/builds ; rejet hors palier ; unicité des ids | Chaque commit |
| **Sim headless** | 24 h de monde simulé en 10 min : KPI population, morts IA, indices de prix, boucles d'arbitrage (`06 §7`) | Nuit |
| **Rendu compositeur** | Snapshot visuel de 50 builds de référence (détection de régression d'art) | Nuit |
| **Perf** | Scénario pire cas (§6.3), budget frame | Chaque commit |
| **Anti-exploit** | Séquences de trade automatisées ; seuil +120 %/cycle sans risque | Nuit |

---

## 9. Plateformes et contraintes

| Sujet | Décision `[RECOMMANDÉ]` |
|---|---|
| Plateformes | PC (Windows/Linux/Mac) au lancement ; la simplicité 2D rend les ports consoles post-MVP plausibles |
| Save | Locale, portable, éditable (le joueur peut sauvegarder ses builds JSON) |
| Multijoueur | Hors périmètre MVP ; architecture sim/rendu séparée + temps fixe pour rendre un futur serveur dédié possible |
| Modding | Le pipeline JSON rend le modding de modules/IA trivial (dossier `mods/` chargé après validation schema) — post-MVP, très bon retour sur investissement |
| Anti-triche | N/A au solo ; si multijoueur : serveur autoritaire (sim déplacée telle quelle) |
