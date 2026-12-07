# 16 — Annexes : glossaire, équilibrage, exemples JSON

---

## 1. Glossaire

| Terme | Définition |
|---|---|
| **Aimant** | État de monde attractif non prescrit (épave, prix bas, bataille IA-IA) — `02 §1` |
| **Blip** | Point gris affiché sur la minimap pour une signature détectée — `09 §2` |
| **Brèche** | Trou dans la coque (tuiles détruites) donnant accès aux modules internes — `07 §4.2` |
| **Build** | Assemblage de modules sauvegardé (recette JSON) — `04 §7` |
| **Budget W** | Puissance électrique totale disponible (cœurs + énergie) — `04 §4.4` |
| **Bulle** | Zone d'effet d'un bouclier qui bloque le passage — `07 §4.1` |
| **Charognard** | Acteur qui siphonne les épaves des autres — `08 §2.2` |
| **Cœur** | Module moteur + générateur W + **seul déterminant de la signature** ; sans cœur = mort — `SPEC §5, §7` |
| **Détection** | Portée à laquelle on voit les blips (radars) — `09 §3` |
| **Échelon (E0–E5)** | Palier de richesse des joueurs — `02 §4.1` |
| **Épave** | Vaisseau mort (0 cœur) : immobile, 10:00 de fenêtre, pillable — `SPEC §6` |
| **Explosion de réservoir** | AoE dégâts attaquant+défenseur quand un réservoir est détruit — `07 §4.5` |
| **Fuel « chaud »** | Fuel volé, revendu à −30 % du prix local — `06 §5.5` |
| **F1–F6** | Types de fuel par tier de cœur — `06 §5.2` |
| **Grudge** | Mémoire courte d'agression d'une IA — `10 §3.3` |
| **In-sight** | Mode de précision : tir dès que la cible est vue — `SPEC §3.5` |
| **Léviathan** | Plus gros vaisseau constructible (1 000×1 000 px = 0,5 % de la map) — `03 §1.1` |
| **LOD** | Niveau de détail de simulation selon la distance — `10 §8` |
| **Mule, La** | Build de départ recommandé (sans arme) — `04 §6.1` |
| **Palier (T0–T9)** | Tranche de prix des modules — `06 §2.1` |
| **Perçage** | Destruction de coque pour atteindre réservoir/cœur — `SPEC §5` |
| **Prédictif** | Mode de précision : anticipation de trajectoire, « bien plus cher » — `SPEC §3.5` |
| **Puits de monnaie** | Mécanisme qui retire du $ (−30 %, fuel premium) — `06 §7` |
| **Siphon** | Module qui extrait le fuel d'une coque percée — `07 §4.4` |
| **Signature** | Visibilité minimap = f(nb cœurs), forçable à gris foncé par brouilleur — `09 §4–5` |
| **TTK** | Time-to-kill — `07 §6` |
| **UF** | Unité de Fuel — `06 §5` |
| **Workshop** | Éditeur de vaisseau en station — `04 §5` |
| **W** | Watt (consommation des modules : W/tir, W/min idle) — `SPEC §3.4` |

---

## 2. Constantes de gameplay (table maîtresse)

| Constante | Valeur | Source |
|---|---|---|
| Départ joueur | 10 $ | SPEC §3.1 |
| Revente modules | −30 %, constante | SPEC §4 |
| Revente fuel volé | −30 % du prix local | `[PROPOSITION]` recommandée |
| Fenêtre de mort | 10:00 | SPEC §6 |
| Respawn IA | 60–180 s, vaisseau pré-créé | SPEC §2.2 |
| Population IA | ≥ 120 | SPEC §2.2 |
| Map | 14 000 × 14 000 px | dérive de SPEC §2.1 |
| Vaisseau max | 1 000 × 1 000 px (≈ 0,5 % de la map) | SPEC §2.1 |
| Plafond prix module | dizaines de millions | SPEC §3.8 |
| Vaisseau complet max | centaines de milliards | SPEC §3.8 |
| Multiplicateur précision in-sight | ×1,6 | SPEC §3.5 (« cher, mais moins ») |
| Multiplicateur précision prédictif | ×2,5 | SPEC §3.5 (« bien plus cher ») |
| Explosion : part de fuel détruite | 50 % | `07 §4.5` |
| Vitesse max absolue | 120 px/s | `04 §4.3` |
| Portée de détection de base (sans radar) | 600 px | `09 §3.1` |
| Zone d'interdiction de tir station | 300 px | `03 §5` |
| Siphonage : débit | 10–400 UF/s | `07 §4.4` |
| Signature saturée | 8 cœurs → gris clair | `09 §4.1` |

---

## 3. Tables d'équilibrage

### 3.1 Courbe de prix par tier (`SPEC §3.8`)

| Tier | Fourchette | Ancres référencées |
|---|---|---|
| T0 | 0,50 – 5 $ | coque 0,50 $ · Bidon 0,50 $ · Goutte 2 $ · Piqûre 2 $ · Étincelle 4 $ |
| T1 | 5 – 50 $ | Canon (specs) 10 $ · Ocelot 12 $ · Fabulon 18 $ · Pile P1 6 $ |
| T2 | 50 – 500 $ | Vobuleur 26 $ · Guetteur 140 $ · Aegis-1 210 $ · Bulle-Rasoir 340 $ |
| T3 | 500 – 5 000 $ | Fût renforcé 45 $→T2 · Turbine 2 600 $ · Citerne 2 400 $ · Sarbacane 95 $→T2 |
| T4 | 5 000 – 50 000 $ | Aegis-9 5 200 $ · Fusion 30 000 $ · Bulwark 26 000 $ |
| T5 | 50 k – 500 k $ | Rail Sombre 220 k$ · Réacteur auxiliaire 12 k$→T4 · Écaille vivante 480 k$ |
| T6 | 0,5 – 5 M $ | Marteleur 3,1 M$ · Silo 3,2 M$ · Singularité 4 M$ · Dôme Titan 8,6 M$ |
| T7 | 5 – 50 M $ | Chœur d'Aiguilles 21 M$ · Fantôme 6,8 M$ · Vortex 47 M$ |

### 3.2 Puissance par tier (facteur ×2,2/tier appliqué aux stats d'archétype)

| Tier | DPS gun réf. | PV réservoir réf. | PV bouclier réf. | Débit siphon |
|---|---|---|---|---|
| T0 | 1–2 | 15 | 40 | 10 UF/s |
| T2 | 12 | 60 | 120 | 50 UF/s |
| T4 | 22–30 | 90–150 | 400 | 150 UF/s |
| T6 | 60–90 | 150+ | 2 200 | 400 UF/s |
| T7 | 225 | — | — | — |

### 3.3 Constantes de la formule de prix (`05 §9.5`)

| Constante | Valeur | Rôle |
|---|---|---|
| K_cat (gun) | 18 | Ancrage canon 10 $ |
| K_cat (coque) | 1,2 | Ancrage 0,50 $ |
| K_cat (cœur) | 6 | Ancrage Étincelle 4 $ |
| Exposant PV | 0,9 | Rendement décroissant du blindage |
| Exposant capacité réservoir | 0,8 | Les gros silos ne sont pas linéaires |
| Multiplicateur portée | (portée/400)^0,35 | La longue portée coûte |
| Multiplicateur tier | ×2,2/tier | Colonne vertébrale de l'échelle |
| Multiplicateur précision | ×1,6 / ×2,5 | SPEC §3.5 |

### 3.4 Métriques d'équilibre par archétype (garde-fous)

| Archétype | Ratio garanti | Test |
|---|---|---|
| Coque | PV/$ max du jeu | Aucun autre module ne bat 16 PV/$ |
| Gun in-sight court | DPS/$ max du jeu à < 300 px | Sim de duel à 150 px |
| Gun prédictif long | DPS par px de portée, mais coût ×3 total | Sim à 1 500 px |
| Bouclier | PV_bouclier/prix ≈ constant entre tiers | Table 3.2 |
| Brouilleur | Coût W = 15–30 % du budget idle d'un chasseur | Audit des builds IA |
| Réservoir | UF/kg meilleur que toute autre option de stockage | Table §05 3.2 |

---

## 4. Exemples JSON complets

### 4.1 Module — le canon des specs (`SPEC §3.7`, repris tel quel)

```json
{
  "id": "gun_canon_reference_specs",
  "archetype": "gun",
  "category": 4,
  "tier": 1,
  "size": [1, 1],
  "stats": {
    "pv": 10,
    "damage": 2,
    "range_px": 400,
    "range_note": "portée au choix — variable du module (SPEC §3.7)",
    "coverage_deg": null,
    "coverage_note": "pas d'angle de couverture",
    "weight_kg": 10,
    "consumption": { "per_shot_w": 1, "idle_w_per_min": 1 },
    "fire_rate_shots_per_s": 2,
    "precision": ["predictive", "in-sight"],
    "precision_note": "deux variantes enregistrées : prédictif 25 $, in-sight 16 $"
  },
  "price": 10,
  "derived": { "dps": 4, "dps_per_dollar": 0.4, "dps_per_watt": 4.0 },
  "source": "SPEC §3.7 — exemple fictif de module, repris tel quel"
}
```

### 4.2 Build de départ « La Mule » (`04 §6.1`)

```json
{
  "build_version": 1,
  "name": "La Mule",
  "note": "Départ 10 $ : survivre, siphonner, fuir. Aucune arme.",
  "size": [32, 32],
  "modules": [
    { "id": "core_etincelle_t0",  "x": 16, "y": 15, "rot": 0 },
    { "id": "tank_goutte_t0",     "x": 16, "y": 17, "rot": 0 },
    { "id": "hull_tile_t0", "x": 15, "y": 14, "rot": 0 },
    { "id": "hull_tile_t0", "x": 16, "y": 14, "rot": 0 },
    { "id": "hull_tile_t0", "x": 17, "y": 14, "rot": 0 },
    { "id": "hull_tile_t0", "x": 15, "y": 16, "rot": 0 },
    { "id": "hull_tile_t0", "x": 17, "y": 16, "rot": 0 },
    { "id": "hull_tile_t0", "x": 15, "y": 17, "rot": 0 },
    { "id": "hull_tile_t0", "x": 17, "y": 17, "rot": 0 }
  ],
  "fuel": { "F1": 100 },
  "audit": {
    "price_modules": 8.0,
    "price_fuel": 2.0,
    "total": 10.0,
    "weight_kg": 34,
    "thrust": 10,
    "v_max_est": 17,
    "budget_w": 60,
    "conso_idle_w_per_min": 0.2,
    "uf_pool": 300,
    "cores": 1,
    "signature": "gris foncé (1 cœur)"
  }
}
```

### 4.3 Build IA pré-créé « Serpe-3 » (pillard T2, `10 §4.2`)

```json
{
  "build_version": 1,
  "name": "Serpe-3",
  "role": "pillard",
  "tier_zone": 2,
  "size": [64, 64],
  "modules": [
    { "id": "core_diesel_stellaire_t2", "x": 32, "y": 30, "rot": 0 },
    { "id": "gun_vobuleur_t2",  "x": 34, "y": 29, "rot": 90 },
    { "id": "gun_vobuleur_t2",  "x": 30, "y": 29, "rot": 270 },
    { "id": "jammer_voile1_t1", "x": 32, "y": 32, "rot": 0 },
    { "id": "tank_fut_renforce_t3", "x": 32, "y": 34, "rot": 0 },
    { "id": "tank_fut_renforce_t3", "x": 29, "y": 33, "rot": 0 },
    { "id": "hull_tile_t0", "x": 31, "y": 31, "rot": 0 },
    { "id": "hull_tile_t0", "x": 33, "y": 31, "rot": 0 },
    { "id": "siphon_standard_t2", "x": 32, "y": 28, "rot": 0 }
  ],
  "fuel": { "F2": 1200 },
  "doctrine": {
    "priority": "tank",
    "engage_threshold": 0.55,
    "flee_threshold": 0.25,
    "loot_on_win": true
  }
}
```

### 4.4 Entrée de marché / indice de zone (`06 §4.2`)

```json
{
  "zone_id": 11,
  "zone_name": "Le Gouffre",
  "fuel_base_price": { "F1": 0.02, "F2": 0.80, "F3": 25.0, "F4": 600.0, "F5": 9000.0, "F6": 49000.0 },
  "index": { "F6": 1.3 },
  "oscillation": { "period_min": 22, "amplitude": 0.6, "phase": 1.71 },
  "modulators": [
    { "type": "penurie", "mult": 1.5, "ttl_min": 30, "cause": "convoi_pille" }
  ],
  "price_F6_now": 63700.0
}
```

### 4.5 État d'épave (`08 §2`)

```json
{
  "wreck_id": "w_00421",
  "source_ship": "ai_colosse_vi_03",
  "t_remaining_s": 412,
  "hull_breaches": [ {"x": 41, "y": 12}, {"x": 42, "y": 12} ],
  "tanks": [
    { "tank_id": "silo_a", "fuel_type": "F6", "uf_remaining": 640000, "lock": null },
    { "tank_id": "silo_b", "fuel_type": "F6", "uf_remaining": 0, "lock": "ai_charognard_09", "destroyed_by_explosion": false }
  ],
  "siphon_locks_expire_s": 418
}
```

---

## 5. Index des formules

| Formule | Où |
|---|---|
| Prix universel des modules | `05 §9` |
| Multiplicateurs précision ×1,6 / ×2,5 | `05 §9.3` |
| Vitesse `v = 40 × (P/m)^0.5` (plafond 120) | `04 §4.3` |
| Budget W et priorités de dégradation | `04 §4.4` |
| Revente `0.7 × prix` | `06 §3.2` |
| Indice local de prix fuel | `06 §4.2` |
| Consommation UF/100px | `06 §5.3` |
| Dégâts/rayon d'explosion de réservoir | `07 §4.5` |
| Dégâts de collision/éperons | `07 §9` |
| Détection `600 + max(radar) +10 %/extra` | `09 §3.1` |
| Signature `teinte[nb_cœurs]` (sat. 8) | `09 §4.1` |
| Score d'option IA | `10 §3.2` |
| Fréquence de rencontre en transit | `03 §3.1` |

---

## 6. Matrice de conformité aux specs (récapitulatif final)

| Spec | Statut | Emplacement |
|---|---|---|
| §1 Sandbox, systèmes pas campagne | ✅ Respecté | `01`, `02`, `12` |
| §2.1 Map massive, vaisseau = 0,5 % | ✅ 14 000² px, Léviathan 0,51 % | `03 §1` |
| §2.2 >100 IA, IA-IA, respawn pré-créé | ✅ 120 IA, bibliothèque de builds | `10`, `08 §4` |
| §3.1 Construction pixel 1×1+, workshop, 10 $ | ✅ | `04 §2, §5, §6` |
| §3.2 Catégories + « bien d'autres » | ✅ 8 obligatoires + 22 archétypes | `05 §2–3` |
| §3.3 >1000 modules, variations, pas de valeurs fixes | ✅ 1 200 cibles, matrice de génération | `05 §1, §4` |
| §3.4 Stats listées | ✅ 8 stats + dérivées | `05 §1.3` |
| §3.5 Prédictif (bien plus cher) vs in-sight | ✅ ×2,5 / ×1,6 | `05 §6, §9.3` |
| §3.6 Pas de rareté/usure/durabilité/signature | ✅ gardes-fous + UI | `05 §1`, `09 §1`, `11 §4.3` |
| §3.7 Canon exemple repris | ✅ tel quel + dérivés | `05 §5`, `16 §4.1` |
| §3.8 Échelle 0,5 $ → dizaines de M → centaines de Md | ✅ paliers + preuve Léviathan | `06 §2` |
| §4 Achat/revente fuel, −30 %, boucle vol→vendre | ✅ | `06 §3, §5` |
| §5 Combat optionnel, boucliers, perçage, explosion, cœur | ✅ | `07`, `07 §8` |
| §6 10 min, vol d'essence, respawn IA pré-créé | ✅ | `08` |
| §7 Cœurs→minimap, haut-droite fond noir, gris, brouilleur | ✅ | `09` |
| §8 Aucun objectif | ✅ garde-fous techniques | `02 §6`, `11 §6`, `14 §7` |
| §9 Pixel art top-down grille, lisibilité | ✅ | `13`, `14 §2` |
| §10 GDD exhaustif en fichiers Game/ | ✅ 17 fichiers | `00` |
