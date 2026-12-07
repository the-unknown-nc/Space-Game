# 11 — Interface et UX

> Source : `SPEC §7` (mini-map en haut à droite, fond noir), `SPEC §3.1` (workshop), `SPEC §3.6` (filtres de modules), `SPEC §9` (lisibilité prioritaire), `SPEC §1/§8` (aucun objectif imposé → aucune directive à l'écran).

---

## 1. Principes UX

1. **Le HUD informe, ne prescrit jamais** (`02 §6`) : zéro flèche d'objectif, zéro quête, zéro « recommandé pour vous ».
2. **Tout se chiffre à l'écran** (Pilier 3) : prix, −30 %, portées, W, UF — le joueur ne devine jamais un nombre.
3. **La minimap est le second écran du jeu** : autant d'attention de design que le canvas de jeu.
4. **Pixel art strict** : toute l'UI est dessinée dans le même langage que le jeu (`13 §1`), pas d'UI « plate moderne ».
5. **Zéro modal bloquant en plein vol** : les panneaux lourds (workshop, marché) n'existent qu'en station.

---

## 2. HUD en vol

```
┌───────────────────────────────────────────────┬──────────┐
│                                               │ MINIMAP  │  ← haut-droite (SPEC §7)
│                                               │ 176×176  │    fond noir
│              CANVAS DE JEU                    │          │
│         (top-down, grille pixel)              │ ◈ soi    │
│                                               │ gris/⧉   │
│  [bas-gauche] ÉTAT VAISSEAU                   │          │
│   - UF pool + autonomie estimée (px)          ├──────────┤
│   - Budget W / conso instantanée              │ (bas)    │
│   - Poussée/vitesse actuelle                  │ ÉVÉNEMENT│
│   - Schéma du vaisseau : PV par module        │ TOASTS   │
│     (les modules détruits s'éteignent)        └──────────┤
│  [bas-droite] CIBLE(S) : PV, bouclier, teinte │          │
└──────────────────────────────────────────────┴──────────┘
```

### 2.1 Zone état vaisseau (bas-gauche)

| Élément | Format | Détail |
|---|---|---|
| UF | `1 240 / 3 000 UF` + autonomie `~18 400 px` | Autonomie = UF / conso au régime actuel (`06 §5.3`) |
| W | `2 100 / 2 600 W` | Barre ; en défaut : clignote + liste des systèmes dégradés |
| Vitesse | `63 px/s (max 90)` | |
| Schéma du vaisseau | Miniature top-down fidèle | Chaque module = son sprite ; PV via opacité ; le **compte à rebours 10:00** remplace ce panneau à la mort (`08 §2`) |
| Signature | `● ● ● — 3 cœurs — teinte estimée : gris moyen` | Rappel du trade-off (`09 §4`) |

### 2.2 Minimap (haut-droite) — rappel des specs

- Fond noir, blips gris (`09 §2`), self blanc, stations ▣, épaves ⧉ + compteur.
- Deux échelles (local 4 000 px / global 14 000 px) — toggle `Tab`.
- **Jamais** de marqueur de direction, jamais de « votre objectif » (interdit, `02 §6`).

### 2.3 Toasts (bas-droite)

Événements factuels, jamais d'injonction :

| Toast | Exemple |
|---|---|
| Transaction | « +180 UF vendues · +2,52 $ (−30 % appliqué) » |
| État | « Bouclier rupturé — recharge 8 s » · « Budget W insuffisant : guns rétrogradés en in-sight » |
| Monde | « Épave détectée à 1 200 px (10:00) » · « Signature gris clair entrée en détection » |

---

## 3. Contrôles (référence clavier/souris)

| Action | Contrôle |
|---|---|
| Déplacer | ZQSD/WASD (inertie, `04 §4.3`) |
| Cible prioritaire | Clic gauche sur un blip/vaisseau (ou cycle `E`) |
| Tir manuel (override des guns auto) | Clic droit maintenu (les guns tirent là où vise le curseur, dans leurs arcs) |
| Siphon | `F` à côté d'une brèche |
| Brouilleur on/off | `X` (geste d'économie de W) |
| Minimap échelle | `Tab` |
| Panneau cible détaillé | `Q`/molette sur blip |
| Map globale | `M` (plein écran, mêmes règles que la minimap, aucun objectif) |
| Workshop / Marché | `B` / `P` — en station uniquement |

**Accessibilité `[RECOMMANDÉ]` :** remappage complet, tailles de HUD réglables ×0,8–×1,5, mode daltonien (l'échelle de gris reste l'information primaire — avantage structurel du design radar : la teinte EST un canal monochrome, `09 §2`).

---

## 4. Le Workshop (en station)

```
┌────────────────────────────────────────────────────────────────────┐
│  WORKSHOP — « La Mule »            [Filtres] [Builds] [Comparer]   │
│ ┌──────────────────────────────┐  ┌──────────────────────────────┐ │
│ │  CANVAS (grille 32×32)       │  │  CATALOGUE (filtres actifs)  │ │
│ │   ◈ cœur, ▬ coque, ▩ rés.    │  │  gun ▸ prédictif ▸ <50 $     │ │
│ │   fantôme vert/rouge         │  │  ─────────────────────────   │ │
│ │                              │  │  Canon   10 $  2dmg 2t/s ... │ │
│ │                              │  │  Vobuleur 26 $  3dmg 4t/s... │ │
│ └──────────────────────────────┘  └──────────────────────────────┘ │
│  RÉSUMÉ LIVE : 87 $ · 412 kg · v 21 px/s · W 150/240 · 300 UF      │
│  SIGNATURE : 1 cœur → gris foncé        [Sauver build] [Matérialiser]│
└────────────────────────────────────────────────────────────────────┘
```

### 4.1 Flux d'achat en pose

1. Sélection d'un module du catalogue → fantôme sous le curseur.
2. Clic : **achat immédiat** au prix catalogue (`04 §5.3`), si fonds suffisants.
3. Le résumé live se met à jour (delta affiché en +/− pendant le survol).

### 4.2 Filtres du catalogue (SPEC §3.6 « prix + fonction + filtres »)

| Filtre | Valeurs |
|---|---|
| Catégorie | 8 catégories + archétypes (`05 §2–3`) |
| Coût | min–max + presets « < 5 $ / < 50 $ / < 5 000 $ / < 5 M$ » |
| Précision | in-sight / prédictif |
| Portée, Dégâts, DPS, PV, Poids, W idle, W/tir | bornes |
| Angle | aucun / 90° / 120° / 360° |
| Taille | 1×1 à 8×8 |
| Tri | par colonne ; presets **DPS/$**, **DPS/W**, **UF/s par $** (siphons), **PV/kg** |

### 4.3 Le comparateur

Survoler un module du catalogue affiche le **delta** par rapport au module sélectionné sur le canvas :

```
Canon (10 $)  vs  Vobuleur (26 $)
  DPS        4 → 12        (+200 %)
  Portée   400 → 250 px     (−37 %)
  Poids    10 → 18 kg       (+80 %)
  W idle  1/m → 1,5/m       (+50 %)
```

**Règle d'or :** jamais de notation qualitative (« meilleur », « épique ») — seulement des chiffres et des rapports (SPEC §3.6 : pas de rareté).

### 4.4 Sauvegarde de builds

- `[Sauver build]` → nom + note libre → JSON (`16 §4.2`).
- Slots : 10 au MVP, 100 au jeu complet (`04 §7.2`).
- `[Matérialiser]` : règles d'échange de `04 §7.3` (achats des manquants, choix hangar/revente −30 % pour les surplus, transfert de fuel).

---

## 5. Le marché (en station)

```
┌──────────────────────────────────────────────────────────┐
│ MARCHÉ — Plaine Verte                indice fuel : 0,7×  │
│ FUEL                                                      │
│  F1  0,014 $/UF   [ACHETER 1 000 UF]  [VENDRE tout]      │
│  (prix de base 0,02 $ · indice local ×0,7)               │
│  F2+  au-delà du tier de vos réservoirs (grisés)         │
│ MODULES                                                   │
│  [VENDRE] hangar : 14 modules → 218,40 $ (−30 % détaillé)│
│ CARGAISON                                                 │
│  Votre réservoir : 300/300 UF F1 → valeur ici 4,20 $      │
└──────────────────────────────────────────────────────────┘
```

- **Vendre du fuel** : au prix local × 0,70 si « chaud » (volé), plein tarif si légitime (`06 §5.5`) — l'UI affiche toujours les deux lignes pour que le joueur voie ce que le vol lui coûte.
- **Acheter du fuel** : remplissage progressif selon le réservoir (temps de chargement, `05 §3.2`), achat par tranches.
- **Tableau des prix inter-zones** `[RECOMMANDÉ]` : les indices des autres zones sont connus seulement si l'IA exploratrice « rapporte des nouvelles » (`10 §3.1`) — l'information de marché est une denrée. Au MVP : tableau limité à la zone courante + dernière zone visitée.

---

## 6. Onboarding sans objectif

`SPEC §1/§8` interdisent les objectifs. L'onboarding passe par **l'environnement et les affordances** :

| Minute | Dispositif |
|---|---|
| 0 | Spawn en station, workshop ouvert sur « La Mule » pré-assemblée, 10 $ affichés. Un seul texte : *« Assemble ton vaisseau. Part quand tu veux. »* |
| 2 | Au premier décollage, toast : « Ta signature : 1 cœur — gris foncé. Plus de cœurs = plus visible. » (info système, pas directive) |
| 5 | Premier blip d'épave à portée → le compteur 10:00 fait le tutorat du pillage tout seul |
| 10 | Premier toast de prix : « F1 à 0,014 $/UF ici · dernier indice connu ailleurs : 0,036 $ » |
| 15+ | Plus aucun texte. Le monde parle (batailles IA-IA visibles, `10 §5`) |

**Interdits absolus d'onboarding :** pop-up de quête, marqueur de tutoriel, « conseil » contextuel plus de 3 fois par session.

---

## 7. Écrans secondaires

| Écran | Contenu | Interdits |
|---|---|---|
| **Map globale (M)** | Vue 14 000×14 000, blips gris clairs + stations + ses repères (Balises, `05 §3.9`) | Aucun objectif, aucune zone « recommandée » |
| **Journal `[PROPOSITION]`** | Historique factuel automatique : transactions, kills, pertes (facture de sa vie) | Aucune « histoire » écrite |
| **Collection de builds** | Liste des recettes sauvegardées, valeur théorique de chacune | — |
| **Options** | Remappage, accessibilité, volumes | — |

---

## 8. Lisibilité en jeu (renvois)

- Codes couleurs des catégories de modules : `13 §3`.
- Signatures visuelles des événements (brèche, explosion, surchauffe de bouclier) : `13 §5`.
- Tests de lisibilité (0,5 s pour identifier une menace) : pilier 6, `01 §2`.

---

## 9. Checklist UX de fin de production

| # | Critère |
|---|---|
| 1 | Aucun écran ne contient le mot « objectif », « mission », « quête » ou une flèche de direction |
| 2 | Chaque prix affiché inclut sa conséquence (revente −30 % visible partout où on vend) |
| 3 | La minimap reste lisible à 176 px avec 20 blips simultanés |
| 4 | Le workshop affiche le delta complet avant tout achat |
| 5 | Chaque toast est factuel, daté, et dismissable |
| 6 | Le schéma du vaisseau dans le HUD suffit à diagnostiquer une perte (quel module est mort) sans ouvrir de menu |
| 7 | La teinte gris clair→gris foncé est distinguable sur écran bas de gamme (test contraste 4,5:1 minimum entre paliers adjacents) |
| 8 | Toutes les formules visibles à l'écran sont celles de ce GDD (aucune stat cachée) |
