# 09 — Radar, mini-map, signature et brouillage

> Source : `SPEC §7` (les cœurs révèlent la position sur la mini-map ; mini-map en haut à droite, fond noir ; gris clair = très visible, gris foncé = discret, selon le nombre de cœurs ; plus de cœurs = plus visible ; brouilleur rend gris foncé), `SPEC §3.6` (pas de signature dans les stats des modules).

---

## 1. Modèle mental : voir ≠ être vu

Le système distingue **deux indépendances** :

| Concept | Dépend de | Source |
|---|---|---|
| **Détection (ce que je vois)** | Radars embarqués (portée) + portée de base | Modules radar (`05 §3.6`) |
| **Signature (ce qu'on voit de moi)** | **Nombre de cœurs uniquement**, modulée par brouilleurs | SPEC §3.6, §7 |

Aucun module (autre que le brouilleur) n'influence la signature ; aucune stat de radar n'influence la façon dont on EST vu. Cette séparation stricte est la traduction directe de `SPEC §3.6` et `SPEC §7`.

---

## 2. La mini-map (SPEC §7)

| Propriété | Valeur |
|---|---|
| Position HUD | **En haut à droite** (SPEC §7) |
| Fond | **Noir** (SPEC §7) |
| Taille écran de référence | 176 × 176 px HUD (0,25 % de la map en vue « zone ») |
| Modes d'échelle | 2 niveaux togglables : **Local** (rayon 4 000 px) / **Global** (map entière 14 000 px) |
| Blips | Points gris (échelle de teinte, §4) ; icônes spéciales : épave ⧉, station ▣, soi-même ◈ blanc |
| Self | Toujours affiché au centre (mode local) ou à sa position (mode global), en blanc |
| Autres éléments | Aucun : pas de flèche d'objectif (interdit, `02 §6`), pas de brouillard de guerre animé (le fond noir EST l'inconnu) |

**Lisibilité des teintes :** la gamme est strictement **gris clair → gris foncé** (SPEC §7). Palette minimap (valeurs sRGB) :

| Teinte | Valeur | Signification |
|---|---|---|
| Blanc | #FFFFFF | Soi-même |
| Gris clair | #C8C8C8 | Signature 7–8+ cœurs |
| Gris moyen-clair | #9A9A9A | 5–6 cœurs |
| Gris moyen | #6E6E6E | 3–4 cœurs |
| Gris moyen-foncé | #4A4A4A | 2 cœurs |
| **Gris foncé** | #2E2E2E | 1 cœur, **ou tout brouillé** (SPEC §7) |
| Noir | #000000 | Fond (rien de détecté) |

> Les IA « lisent » la même échelle (`10 §6`) : un pillard IA traque les gris clairs et évite de s'approcher d'un gris clair plus gros que lui. La minimap est à la fois UI et **simulation partagée**.

---

## 3. Détection : ce que je vois

### 3.1 Portée de détection

```
portée_détection = 600 px (base, toujours) + max(radar présent) [+ bonus d'empilement léger]
```

| Équipement | Portée totale |
|---|---|
| Nu (aucun radar) | 600 px |
| + Ocelot (800) | 800 px |
| + Guetteur (1 800) | 1 800 px |
| + Longue-Vue (3 600) | 3 600 px |
| + Œil-de-Faucon (5 500) | 5 500 px |

`[PROPOSITION]` — empilement de radars : au-delà du meilleur radar, chaque radar supplémentaire ajoute **+10 %** de portée (plafonné +50 %). Rationale : la redondance existe (un radar détruit = retomber à 600 px), mais ne doit pas devenir une stat à stacker.

### 3.2 Ce qui est détecté à cette portée

| Cible | Condition d'affichage |
|---|---|
| Vaisseau vivant | Toujours (si dans la portée) — sa signature détermine sa teinte |
| Vaisseau brouillé | Toujours, mais **gris foncé** forcé (SPEC §7) et sans estimation de cœurs |
| Épave (sans cœur) | Blip gris moyen + icône ⧉ + compteur (`08 §2`) |
| Projectile | Non détecté (pas de blip) — le danger « incoming » est visuel seulement |
| Faux blips (Échos-leurres, `05 §3.9`) | Affichés comme des gris moyens pendant 20 s |

### 3.3 Précision de l'affichage par tier de radar (`05 §3.6`)

| Tier radar | Infos affichées sur le blip |
|---|---|
| Ocelot | Position + teinte (signatures) |
| Guetteur | + estimation du nb de cœurs (±1) |
| Longue-Vue | + vecteur vitesse, taille approximative |
| Œil-de-Faucon | + traînée 30 s, historique de position |

**Design intent :** un radar basique voit « un gris » sans savoir s'il s'agit d'un starter ou d'un Léviathan brouillé. La méprise est une source de tension voulue (le joueur apprend à trianguler par contexte : zone, vitesse, comportement).

---

## 4. Signature : ce qu'on voit de moi (les cœurs, SPEC §7)

### 4.1 Règle fondamentale

`SPEC §7` : « Ce sont les cœurs qui révèlent la position d'un vaisseau sur la mini-map… Plus de cœurs = plus visible. »

```
niveau_signature = nb_cœurs_actifs            (1..8+, saturé à 8)
teinte_blip      = teinte[niveau_signature]   (échelle §2)
```

| Cœurs actifs | Teinte | Lecture par les autres |
|---|---|---|
| 1 | Gris foncé | « discret » — starter, furtif, ou gros vaisseau mutilé |
| 2 | Gris moyen-foncé | |
| 3–4 | Gris moyen | Corsaires, transporteurs |
| 5–6 | Gris moyen-clair | Gros vaisseaux |
| 7–8+ | Gris clair | Léviathans — « très visibles » (SPEC §7) |

### 4.2 Conséquences de design (le trade-off central)

1. **Puissance = exposition.** Les cœurs sont moteurs ET signature (`07 §5`) : le build le plus fort est le plus traçable. Le jeu n'a **pas de méta « tank invisible »** possible.
2. **La mutilation furtifie.** Perdre des cœurs en combat réduit la signature : un vaisseau démembré devient plus dur à retrouver — mécanique d'émergence (« semer » en sacrifiant un cœur `[PROPOSITION]` : autorisé car strictement une conséquence des règles existantes).
3. **Aucun achat de discrétion hors brouilleur.** Pas de « revêtement furtif » : la discrétion se paie en cœurs non posés (poussée perdue) ou en W de brouillage.

### 4.3 Signature et état de l'épave

À la mort, tous les cœurs sont détruits → la signature « vivante » n'existe plus. `[RECOMMANDÉ]` : blip d'épave standardisé **gris moyen + icône ⧉** (un blip gris foncé serait invisible, un gris clair surévaluerait le pillage). Voir `08 §2.1`.

---

## 5. Brouilleurs (SPEC §7)

`SPEC §7` : « Brouilleur de radar : module qui rend le vaisseau gris foncé (furtif). »

### 5.1 Règle mécanique

| État | Effet du brouilleur allumé |
|---|---|
| Quel que soit le nb de cœurs | Teinte blip **forcée à gris foncé** (SPEC §7) |
| Estimation des cœurs par les ennemis | Indisponible (le brouillage masque aussi l'info des radars Guetteur+) |
| Traînée (Œil-de-Faucon) | Tronquée si module « Fantôme » (`05 §3.7`) |
| Coût | W idle élevé (`05 §3.7`) ; si le budget W tombe en défaut, le brouilleur **s'éteint en premier** (ordre de priorité `04 §4.4` inversé : boucliers > brouilleurs > moteurs > guns — `[RECOMMANDÉ]` : le brouilleur passe après les boucliers, avant les moteurs) |

### 5.2 Ce que le brouillage NE fait PAS

- Il ne rend **jamais invisible** (le blip gris foncé reste affiché — SPEC §7).
- Il ne masque pas : les **tirs** (visuels), les **explosions**, les **épaves**, les stations, l'accostage.
- Il ne trompe pas la **détection** ennemie (la portée du radar ennemi s'applique normalement) : il teinte, il ne cache pas.

### 5.3 Contre-jeu du brouillage

| Contre | Mécanique |
|---|---|
| La patience | Un gris foncé qui se déplace vite = probablement un chasseur ; un gris foncé lent près d'un couloir marchand = transporteur furtif. La lecture contextuelle (`10 §6` pour les IA) |
| Le passage obligé | Les couloirs (zones 5, 11, `03 §2.1`) concentrent les trajectoires : la discrétion spatiale a des goulots |
| Les leurres épuisés | Le brouilleur coûte du W en continu : un furtif qui traîne s'expose à court d'énergie (chute en gris réel, souvent pire) |
| Le radar supérieur | `[PROPOSITION]` : l'Œil-de-Faucon (T5+) réduit l'efficacité du brouillage d'un cran (gris foncé → teinte réelle) à moins de 1 200 px. Recommandé : post-MVP, à valider — risque de contredire « gris foncé » absolu (SPEC §7) si mal calibré. **Recommandation : ne pas implémenter au MVP** ; le contre-jeu reste contextuel |

---

## 6. Cas limites radar/signature

| Cas | Règle |
|---|---|
| 0 cœur (épave) | Blip standardisé gris moyen + ⧉ (`08 §2.1`) |
| Vaisseau à 9+ cœurs | Saturé à 8 → gris clair |
| Cœurs partiellement endommagés (PV > 0) | Comptent comme actifs |
| Cœur « en panne de W » (budget insuffisant pour tout) | Le cœur ne s'éteint jamais (priorité max, `04 §4.4`) ; la signature suit les cœurs **existants**, pas les W |
| Brouilleur détruit en combat | Teinte revient à la valeur de cœurs immédiatement (le gris « saute » — information tactique : on découvre la vraie taille de la bête) |
| Deux vaisseaux au même pixel (collision) | Deux blips superposés ; le plus clair dessiné au-dessus |
| Faux blip (Écho-leurre) au contact d'un vrai | Le faux disparaît au contact (collision logique à 20 px) |
| Mini-map et zones | La minimap n'affiche **aucune frontière de zone** (les zones sont de la data, pas du décor, `03 §2.1`) |
| Affichage global vs local | Le mode global (map entière) n'affiche que les gris clairs (7–8 cœurs) et les stations : à cette échelle, seuls les monstres et les oasis comptent |
| Signature des stations | Les stations sont des ▣ gris clair fixes (points de repère, oasis `04 §5.1`) |
| Furtif qui tire | Le tir ne révèle rien de plus (la teinte reste gris foncé tant que le brouilleur tient en W) — la discrétion ne casse pas au feu `[RECOMMANDÉ]`, la lisibilité du combat étant visuelle |
