# 06 — Économie et marchés

> Source : `SPEC §3.8` (échelle de prix), `SPEC §4` (achat et revente de fuel, −30 % modules, boucle voler→revendre→financer), `SPEC §3.1` (départ 10 $).

---

## 1. Principes économiques

| Principe | Implémentation |
|---|---|
| **Tout se chiffre** (Pilier 3) | Prix = constantes de données (`05 §9`), jamais de négociation cachée, jamais de rareté |
| **La mort nourrit le marché** | Chaque vaisseau détruit injecte son fuel dans l'économie par le pillage (SPEC §6, `08 §2`) |
| **Le risque a un prix** | Les zones dangereuses paient mieux (écarts de prix par zone) |
| **Pas de monnaie secondaire** | Une seule devise : le `$` (SPEC utilise exclusivement le $) |
| **Inflation maîtrisée** | L'IA absorbe la monnaie par ses achats et la restitue par ses ventes ; arbitrage par taxes implicites (−30 % revente, SPEC §4) |

---

## 2. Échelle des prix (SPEC §3.8)

### 2.1 Paliers T0–T9

| Palier | Fourchette de prix module | Contenu type | Accessible à l'échelon (`02 §4.1`) |
|---|---|---|---|
| T0 | 0,50 – 5 $ | Coque, Bidon, Piqûre, Goutte, Étincelle | E0 |
| T1 | 5 – 50 $ | Canon (specs) 10 $, Ocelot, Fabulon, Piston | E0–E1 |
| T2 | 50 – 500 $ | Vobuleur, Guetteur, Aegis-1, Diesel stellaire | E1 |
| T3 | 500 – 5 000 $ | Sarbacane longue, Citerne, Turbine, Bulwark | E2 |
| T4 | 5 000 – 50 000 $ | Aegis-9, Œil-de-Faucon*(T4/5)*, Fusion | E2–E3 |
| T5 | 50 000 – 500 000 $ | Rail Sombre, Réacteur auxiliaire, Antimatière | E3 |
| T6 | 0,5 M – 5 M $ | Marteleur, Silo, Dôme Titan, Singularité | E4 |
| T7 | 5 M – 50 M $ | Chœur d'Aiguilles, Fantôme, Vortex | E4–E5 |
| T8+ | (réservé) | Composants exceptionnels ≤ dizaines de millions (SPEC §3.8 plafonne les modules) | E5 |

**Deux règles fermes issues de `SPEC §3.8` :**
1. Les **modules** plafonnent aux **dizaines de millions**.
2. Les **vaisseaux complets** atteignent **dizaines → centaines de milliards** via « meilleurs cœurs + plusieurs réservoirs pleins + modules premium partout ».

### 2.2 Repères de valeur de vaisseaux (types)

| Vaisseau | Modules | Valeur modules | Fuel embarqué | Valeur totale |
|---|---|---|---|---|
| La Mule (starter) | 10 | 8 $ | 100 UF F1 (2 $) | **10 $** |
| Corsaire type | 60 | 1 800 $ | 4 000 UF F3 (~120 $) | **≈ 1 900 $** |
| Chasseur furtif | 35 | 38 000 $ | 2 000 UF F4 (~90 $) | **≈ 38 000 $** |
| Cargo lourd plein | 90 | 260 000 $ | 180 000 UF F3 (~9 000 $) | **≈ 270 000 $** |
| Croiseur premium | 220 | 9,5 M $ | 900 000 UF F5 (~540 M$) | **≈ 550 M$** |
| Léviathan complet | 600 | 60 M $ (dont 3 cœurs Vortex) | 10 M UF F6 ×8 réservoirs | **≈ 235 Md$** (détail §2.3) |

### 2.3 Décomposition du Léviathan à ~235 milliards (preuve par le chiffre)

| Poste | Calcul | Valeur |
|---|---|---|
| 3 cœurs Vortex (T7) | 3 × 47 M$ | 141 M$ |
| 8 Silos (T6) vides | 8 × 3,2 M$ | 25,6 M$ |
| 200 modules premium (moyenne 300 k$) | 200 × 300 000 $ | 60 M$ |
| 8 boucliers Dôme Titan | 8 × 8,6 M$ | 68,8 M$ |
| **Fuel F6 embarqué** | 10 000 000 UF × 8 réservoirs… plafonné par poids — retenons 4 Silos pleins effectifs : 4 × 1,2 M UF × **49 000 $/UF** | **235,2 Md$** |
| **TOTAL** | | **≈ 235,5 Md$** ✓ « centaines de milliards » |

> Le fuel premium est **le principal poste de valeur** d'un vaisseau au sommet : c'est ce qui rend le pillage d'un Léviathan l'équivalent d'un jackpot, et ce qui justifie « plusieurs réservoirs pleins » dans les specs (`SPEC §3.8`). La courbe des prix du fuel par tier (§5.2) est donc le levier d'équilibrage n°1 de l'échelle globale.

---

## 3. Achat et revente de modules

### 3.1 Achat

- Prix catalogue, identique dans toutes les stations `[RECOMMANDÉ]` — la variation géographique porte sur le **fuel** (SPEC §4 lui consacre la variation), pas sur les modules, pour garder « un module = prix + fonction » parfaitement lisible.
- Disponibilité : toutes les stations vendent tout ; `[PROPOSITION]` : les stations de zone basse affichent une recommandation par palier (confort UX, pas de restriction).

### 3.2 Revente : −30 % constant

`SPEC §4` : « Revente de modules à −30 % du prix d'achat ».

```
prix_revente_module = 0.70 × prix_catalogue        // constante, sans exception
```

| Prix d'achat | Revente immédiate |
|---|---|
| 0,50 $ | 0,35 $ |
| 10 $ | 7 $ |
| 2 600 $ | 1 820 $ |
| 47 000 000 $ | 32 900 000 $ |

**Clarifications `[RECOMMANDÉ]` :**
- « Prix d'achat » = prix **catalogue** du module (pas le prix effectivement payé par ce joueur dans telle zone — puisque le prix est unique, la question ne se pose pas ; voir §3.1).
- La revente s'applique aussi aux modules **arrachés à une épave** ? Non : les modules ne se lootent pas (voir `08 §3`). Seul le fuel se vole ; les épaves ne rendent que leur fuel et disparaissent.
- La revente −30 % est **le coût du changement de build** : pivoter de « La Mule » vers un chasseur coûte 30 % des modules abandonnés. Ce coût est voulu : il rend chaque pivot stratégique (`02 §3.2`).

### 3.3 Le hangar

Les modules stockés (non posés) ne se dégradent pas (pas d'usure, SPEC §3.6) et se revendent à −30 % au même titre. Le hangar n'a pas de capacité limitée `[RECOMMANDÉ]` (pas de rareté → pas d'entreposage rare).

---

## 4. Marchés et prix locaux

### 4.1 Structure des prix

| Bien | Prix de référence | Variation locale |
|---|---|---|
| Modules | Constante catalogue | **Aucune** (§3.1) |
| Fuel (par type F1…F6) | Prix de base par type (§5.2) | **±10 % à ±200 %** selon zone et oscillation |

### 4.2 Oscillation du prix du fuel `[PROPOSITION]` — recommandée

Chaque zone maintient un **indice local** par type de fuel :

```
indice_zone(t) = 1 + amplitude × sin(2π × t / période + phase_zone)
                 + perturbations(événements: convois pillés, famine, afflux)
prix_local = prix_base × indice_zone  [borné 0.5× .. 3× prix_base]
```

| Paramètre | Valeur |
|---|---|
| Période | 10–40 min selon zone |
| Amplitude de base | ±10 % (zones stables) à ±60 % (zones extrêmes) |
| Perturbation « famine » | +50 % à +200 % pendant 15–45 min |
| Perturbation « surabondance » | −20 % à −40 % |

**Effet de design :** le commerce devient une lecture de carte des indices (visible au tableau des prix en station, `11 §5`), et la boucle pirate (§5.6) a des fenêtres d'opportunité objectives.

### 4.3 Économie pilotée par les IA

Les IA commerçantes achètent/vendent **aux mêmes prix que le joueur** (`10 §6`). Leurs flux font bouger les indices :
- Un convoi IA qui vend 500 000 UF dans une zone fait baisser l'indice local.
- Une série de pillages sur un axe fait monter l'indice (offre perturbée).
Le joueur lit ces mouvements **directement dans le monde** (convois visibles sur minimap) et au tableau des prix. Aucun indice caché.

---

## 5. Le fuel : la commodité centrale

### 5.1 Achat ET revente (SPEC §4)

`SPEC §4` : « Achat ET revente de fuel ; le prix du fuel varie selon le réservoir utilisé ».

**Interprétation du « réservoir utilisé » `[RECOMMANDÉ]` :** le prix effectif du fuel dépend (a) du **type/tier** de fuel que le cœur exige (F1–F6), et (b) du **réservoir** qui le contient pour la revente — un Silo premium permet de stocker/transporter du fuel haut tier sans perte, un Bidon T0 ne contient que du F1. Autrement dit : **le conteneur conditionne le tier de fuel manipulable**, et le tier conditionne le prix.

| Réservoir | Tier de fuel max | Justification fiction |
|---|---|---|
| Bidon / Goutte | F1 | Non pressurisé |
| Fût renforcé | F2 | Étanche simple |
| Citerne | F3–F4 | Cryogénie légère |
| Silo / Baudruche premium | F5–F6 | Confinement de fusion |

### 5.2 Prix de base par type

| Type | Fuel | Prix de base | Prix de revente pillé (−30 %) | Contenu type |
|---|---|---|---|---|
| F1 | Bouillie de compression | 0,02 $/UF | 0,014 $/UF | Starters, T0–T1 |
| F2 | Distillat | 0,80 $/UF | 0,56 $/UF | T2 |
| F3 | Craquage lourd | 25 $/UF | 17,5 $/UF | T3 |
| F4 | Condensat de fusion | 600 $/UF | 420 $/UF | T4 |
| F5 | Plasma stabilisé | 9 000 $/UF | 6 300 $/UF | T5–T6 |
| F6 | Cœur de fusion « noble » | 49 000 $/UF | 34 300 $/UF | T7, Léviathans |

L'échelle F1→F6 (×2,45 M) reflète l'échelle des modules (0,5 $ → dizaines de millions) : **chaque tier de puissance a son tier de carburant**, ce qui rend la progression économiquement continue (un T4 n'est pas juste cher à acheter, il coûte 30 000× le litre du T0).

### 5.3 Consommation

```
UF/100px = (Poids_total / 1000) × eco_fuel_coeur × facteur_vitesse
facteur_vitesse = 1 + 1.5 × (v/v_max)^2        // accélérer coûte plus cher
```

| Vaisseau | À vide, croisière | Chargé à 80 % |
|---|---|---|
| Éclaireur (60 kg, F1) | 0,06 UF/100px | 0,10 UF/100px |
| Corsaire (1 800 kg, F3) | 1,8 UF/100px | 3,5 UF/100px |
| Cargo lourd (45 t, F3) | 45 UF/100px | 180 UF/100px |
| Léviathan (2 100 t, F6) | 2 100 UF/100px | 6 500 UF/100px |

→ Le plein du Léviathan (~4,8 M UF F6 ≈ 235 Md$) couvre ~74 000 px de croisière chargée : **un aller Gouffre–Cap du Monde coûte des milliards**. Les distances comptent à toutes les échelles (`03 §2.2`).

### 5.4 Catalyseurs et arbitrage de tier `[PROPOSITION]`

Les Catalyseurs de fuel (`05 §3.9`) convertissent N UF de tier F(n) en `rendement × N` UF de tier F(n+1), avec rendement 60–85 % selon le module. Équilibre calibré pour que **acheter directement le bon tier reste 10–25 % moins cher** que la conversion : la conversion est une solution de secours en zone isolée, pas un imprimant à billets.

### 5.5 La boucle pirate complète (SPEC §4)

```
1. Repérer une cible (minimap: signature grise, SPEC §7)
2. Engager / attendre qu'elle meurt (batailles IA-IA utiles au pirate)
3. Perce la coque de l'épave (fenêtre 10 min, SPEC §6)
4. Siphonner le fuel (débit selon siphon, 07 §4.4) → fuel « chaud »
5. Revendre: prix local × 0.70  (fuel volé = marchandise de modules-like, −30 %)
6. Financer: réparations-free (pas d'usure), nouveau gun, nouveau cœur
```

**Économie du pirate type (première heure)** : 3 épaves marchandes IA × ~180 UF F1 → 540 UF → revente à 0,014 $ = 7,56 $… trop lent. **Ajustement d'équilibrage `[RECOMMANDÉ]`** : les marchands IA de transit transportent typiquement 500–5 000 UF ; 3 pillages corrects ≈ 30–90 $/heure de jeu actif à E0, aligné sur le rythme d'achat T0–T1. KPI playtest : « premier gun à 10 $ en ≤ 25 min pour un joueur pirate efficace » (voir `15 §5`).

### 5.6 Voler vs acheter vs miner (`[PROPOSITION]` — pas de minage dans les specs)

Les specs ne mentionnent **aucun minage/ressource naturelle** : l'économie est alimentée par l'achat, la revente et le vol. Recommandation : **ne pas ajouter de minage** (contredit l'esprit « boucle complète voler→revendre » et complexifie inutilement). Le fuel « neuf » entre dans le monde aux stations (régénération de stock IA).

---

## 6. Exemples chiffrés de trades

### 6.1 Trade marchand E1 (formateur)

| Étape | Valeur |
|---|---|
| Acheter 2 000 UF F1 à Plaine Verte (indice 0,7 → 0,014 $/UF) | 28 $ |
| Voyager Plaine Verte → Racine Noire (3 200 px, ~1 UF/100px) | −32 UF (≈ 0,45 $) |
| Vendre à Racine Noire (indice 1,8 → 0,036 $/UF) — fuel légitime | 72 $ |
| **Marge nette** | **+43,55 $ (≈ 155 %)** |
| Risque | Couloir 6 « Le Tampon » : 1,6 IA/Mpx², pillards fréquents |

### 6.2 Trade pirate E2 (formateur)

| Étape | Valeur |
|---|---|
| Interception d'un cargo lourd IA (180 000 UF F3 embarqués) | — |
| Coût du combat (fuel, W, risque de perte du chasseur à 38 000 $) | variable |
| Siphonage de 60 000 UF en ~4 min (siphon 250 UF/s) | — |
| Revente à 17,5 $/UF (−30 % de 25 $) | 1 050 000 $ |
| **Marge nette** | **> 1 M$ par gros coup** — mais le cargo était escorté et l'épave attirait 2 chasseurs IA |

### 6.3 Trade Léviathan E5 (formateur)

| Étape | Valeur |
|---|---|
| Acheter 1,2 M UF F6 au Gouffre (indice 1,3 → 63 700 $/UF) | 76,4 Md$ |
| Vendre au Cap du Monde (indice 2,1 → 102 900 $/UF, pénurie chronique) | 123,5 Md$ |
| **Marge nette** | **+47 Md$ par traversée (~35 min)** |
| Risque | Signature maximale (8 cœurs), chacun le voit venir ; fuel embarqué = 47 Md$ de cible sur roues |

---

## 7. Taxes, fuites et stabilisation

| Mécanisme | Rôle |
|---|---|
| −30 % revente modules (SPEC §4) | Puits de monnaie principal ; punit la spéculation de modules |
| −30 % revente fuel volé `[RECOMMANDÉ]` | Puits secondaire ; équilibre vol vs achat |
| Oscillation bornée (0,5×–3×) | Empêche les boucles d'arbitrage infinies |
| Stocks IA limités par station `[RECOMMANDÉ]` | Un joueur ne peut pas vider un marché : achat massif → indice local monte en séance (effet prix marginal simplifié : chaque tranche de 25 % du stock acheté augmente le prix payé de +5 %, plafonné) |
| Aucune taxe sur achat | Simplicité ; le spread est porté par la revente uniquement |

**Test anti-exploit** (à automatiser en CI de balance, `14 §8`) : aucune séquence d'achats/ventes répétées entre deux zones ne doit produire un rendement supérieur à +120 % par cycle sans risque de combat. Si un cycle dépasse, réduire l'écart d'indices entre ces zones.
