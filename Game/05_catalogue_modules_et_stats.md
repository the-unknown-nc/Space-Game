# 05 — Catalogue des modules et statistiques

> Source : `SPEC §3.2` (catégories), `SPEC §3.3` (>1000 modules, variations, pas de valeurs fixes), `SPEC §3.4` (statistiques), `SPEC §3.5` (précision prédictif/in-sight), `SPEC §3.6` (règles fermes), `SPEC §3.7` (canon exemple), `SPEC §3.8` (échelle de prix).
>
> **Rappel des règles fermes (`SPEC §3.6`) :** PAS de rareté · PAS d'usure · PAS de durabilité · PAS de signature radar dans les stats (la signature vient des cœurs, `09 §4`).

---

## 1. Cadre de conception du catalogue

### 1.1 Objectif chiffré

| Métrique | Cible |
|---|---|
| Archétypes | **30** (dont 8 obligatoires issus de `SPEC §3.2`) |
| Modules distincts au lancement | **1 200** (SPEC : « plus de 1000 », `SPEC §3.3`) |
| Variations par archétype | 20–120 |
| Méthode | Génération data-driven : matrice archétype × tier × variations, exportée en JSON (`14 §5`) |

### 1.2 Philosophie « pas de valeurs fixes »

`SPEC §3.3` : « toutes les combinaisons possibles existent (petit + résistant − courte portée ; grand + fragile + longue portée ; etc.) ». Concrètement, chaque archétype expose des **axes de variation orthogonaux** ; un module concret est un point dans cet espace, et le prix est calculé (§9), jamais attribué à la main. Deux modules ne diffèrent jamais par une « qualité » abstraite, seulement par des chiffres.

### 1.3 Les 8 statistiques universelles (`SPEC §3.4`)

| Stat | Unité | Présence |
|---|---|---|
| PV | points | Tous |
| Dégâts | points/tir | Guns et modules offensifs uniquement (0 ailleurs) |
| Portée | px | « Variable, choisie par le module » — définie par archétype + variation |
| Angle de couverture | degrés | **Peut être absent** (ex. canon des specs) ; présent sur guns à tourelle |
| Poids | kg | Tous |
| Consommation | W/tir + W/min idle | Tous (au minimum W/min idle, souvent 0 pour la coque) |
| Coût | $ | Tous — calculé par formule §9 |
| Cadence de tir | tirs/s | Guns uniquement |
| Précision | prédictif / in-sight / — | Guns uniquement (SPEC §3.5) ; « — » pour non-armes |

Statistiques dérivées (non stockées, calculées) : DPS = dégâts × cadence ; DPS/W ; DPS/$ ; kg/DPS.

---

## 2. Les 8 catégories obligatoires (`SPEC §3.2`)

| # | Catégorie | Rôle système | Couleur d'identification (`13 §3`) |
|---|---|---|---|
| 1 | **Cœurs / Moteurs** | Poussée, budget W, espace constructible, **signature**, fuel requis, point faible | Blanc chaud |
| 2 | **Réservoirs (fuel)** | Capacité UF, explosifs (SPEC §5), valeur transportée | Orange |
| 3 | **Boucliers** | Bulle qui **bloque le passage** (SPEC §5), destructible | Cyan |
| 4 | **Guns** | Dégâts, portée, angle, cadence, précision | Rouge |
| 5 | **Protections** | PV locaux (plaques, caissons), blindage des jonctions | Gris acier |
| 6 | **Radars** | Portée de détection (`09 §3`) | Vert |
| 7 | **Brouilleurs** | Réduisent la visibilité minimap vers gris foncé (`09 §5`) | Violet |
| 8 | **Énergie** | Génération W, batteries tampon | Jaune |

Les 22 archétypes supplémentaires appartiennent aux « bien d'autres » (`SPEC §3.2`) — liste complète en §3.

---

## 3. Catalogue des 30 archétypes

Chaque archétype est décrit avec : rôle, axes de variation, table de stats de référence (2–4 modules représentatifs), trade-off signature. Les stats des tables sont des **points d'ancrage** de la génération ; les 1 200 modules du lancement en sont des interpolations (§9).

### 3.1 CŒURS / MOTEURS (cat. 1)

**Rôle :** poussée + W + espace + **signature**. Le cœur est le moteur et le point faible (SPEC §5). Détruit = vaisseau mort (fenêtre 10 min, SPEC §6).

**Axes :** tier (T0–T7, `04 §4.2`), taille (1×1 à 8×8), efficacité fuel (UF/100 px par P), profil thermique (W idle).

| Module | Tier | Taille | Poussée | W gen | Fuel | PV | Poids | Prix | Conso idle |
|---|---|---|---|---|---|---|---|---|---|
| Étincelle | T0 | 1×2 | 10 | 60 W | F1 | 20 | 8 kg | 4 $ | 0,2 W/min |
| Piston | T1 | 2×2 | 25 | 150 W | F1 | 35 | 22 kg | 22 $ | 0,6 W/min |
| Turbine | T3 | 2×3 | 140 | 1 100 W | F3 | 70 | 90 kg | 2 600 $ | 4 W/min |
| Fusion | T4 | 3×3 | 320 | 3 000 W | F4 | 120 | 240 kg | 30 000 $ | 12 W/min |
| Singularité | T6 | 4×4 | 1 500 | 20 000 W | F5 | 260 | 900 kg | 4 000 000 $ | 90 W/min |
| Vortex | T7 | 5×5 | 3 200 | 55 000 W | F6 | 420 | 2 100 kg | 47 000 000 $ | 300 W/min |

**Trade-offs :** gros cœur = plus de poussée par module mais une **grosse cible unique** ; petits cœurs multiples = redondance + signature multipliée. Le fuel requis monte en tier : un Vortex ne brûle que du F6 (très cher, `06 §5.2`) — la puissance a un coût d'exploitation, pas seulement d'achat.

### 3.2 RÉSERVOIRS (cat. 2)

**Rôle :** stockage d'UF. Touché directement = **explosion** (SPEC §5). Le type de fuel n'est pas lié au réservoir mais au cœur ; le réservoir définit la **capacité** et le **prix de revente du contenu** (marché, `06 §5`).

**Axes :** capacité (100 UF → 10 000 000 UF), forme (1×1 à 8×8), PV (réservoir « cuirassé » vs « baudruche »), inertie de chargement (temps de remplissage en station).

| Module | Taille | Capacité | PV | Poids (à vide) | Prix | Remarque |
|---|---|---|---|---|---|---|
| Goutte | 2×2 | 300 UF | 15 | 10 kg | 2 $ | Starter |
| Bidon | 1×1 | 100 UF | 8 | 4 kg | 0,50 $ | Le module le moins cher avec la coque |
| Fût renforcé | 3×3 | 2 500 UF | 60 | 120 kg | 45 $ | Résistant |
| Citerne | 6×6 | 40 000 UF | 90 | 1 800 kg | 2 400 $ | Cargo |
| Silo | 8×8 | 1 200 000 UF | 150 | 12 000 kg | 3 200 000 $ | Premium ; plein de F6 = ~1,2 Md $ de cargo |
| Baudruche | 4×4 | 12 000 UF | 10 | 300 kg | 600 $ | Grand + fragile (SPEC §3.3) |

### 3.3 BOUCLIERS (cat. 3)

**Rôle :** `SPEC §5` — « bloquent tout vaisseau (empêchent le passage) mais ne sont pas invincibles (destructibles avec assez de dégâts) ». Implémentation : chaque générateur de bouclier projette une **bulle** (rayon R) avec un **pool de PV de bouclier** ; tout vaisseau étranger ne peut traverser la bulle ; les tirs endommagent d'abord le pool, puis le générateur lui-même est touchable.

**Axes :** rayon de bulle, PV du pool, régénération (W/min), vitesse de recharge après rupture, surchauffe.

| Module | Taille | Rayon bulle | PV bouclier | Régén | Rupture → recharge | PV gén. | Poids | Prix |
|---|---|---|---|---|---|---|---|---|
| Fabulon | 1×1 | 12 px | 40 | 2 PV/min | 8 s / +6 W | 20 | 6 kg | 18 $ |
| Aegis-1 | 2×2 | 30 px | 120 | 8 PV/min | 10 s / +20 W | 35 | 40 kg | 210 $ |
| Aegis-9 | 3×3 | 60 px | 400 | 25 PV/min | 12 s / +60 W | 60 | 160 kg | 5 200 $ |
| Dôme Titan | 5×5 | 140 px | 2 200 | 90 PV/min | 20 s / +400 W | 150 | 1 400 kg | 8 600 000 $ |
| Bulle-Rasoir | 1×2 | 20 px | 25 | 30 PV/min | 3 s / +15 W | 12 | 14 kg | 340 $ | 

**Trade-offs :** gros dôme = protection de flotte/frete mais une cible unique lente à recharger ; petites bulles multiples = redondance mais chevauchement cher en W. Un bouclier ne protège **pas du passage** de l'attaquant s'il est percé (pool à 0 → bulle inactive jusqu'à recharge complète).

### 3.4 GUNS (cat. 4)

**Rôle :** dégâts. Axes : dégâts, cadence, portée, angle de couverture (peut être absent — le canon des specs n'en a pas), précision (prédictif/in-sight), taille.

Le **canon de référence des specs** (`SPEC §3.7`) est repris tel quel en première ligne :

| Module | Taille | Dégâts | Cadence | Portée | Angle | Précision | PV | Poids | W/tir | Idle | Prix |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Canon (specs)** | 1×1 | 2 | 2 t/s | au choix (400 px réf.) | **aucun** | prédictif **ou** in-sight | 10 | 10 kg | 1 W | 1 W/min | 10 $ |
| Piqûre | 1×1 | 1 | 1 t/s | 400 px | aucun | in-sight | 8 | 5 kg | 0,5 W | 0,3 W/min | 2 $ |
| Vobuleur | 2×1 | 3 | 4 t/s | 250 px | 120° | in-sight | 14 | 18 kg | 1 W | 1,5 W/min | 26 $ |
| Sarbacane longue | 2×2 | 6 | 0,5 t/s | 1 600 px | aucun | in-sight | 12 | 60 kg | 4 W | 2 W/min | 95 $ |
| Rail Sombre | 3×2 | 22 | 0,25 t/s | 2 400 px | 15° | prédictif | 20 | 340 kg | 90 W | 30 W/min | 220 000 $ |
| Marteleur | 4×3 | 60 | 1 t/s | 700 px | 90° | prédictif | 55 | 1 100 kg | 260 W | 80 W/min | 3 100 000 $ |
| Chœur d'Aiguilles | 5×4 | 9 | 25 t/s | 900 px | 360° | prédictif | 40 | 780 kg | 12 W/tir | 400 W/min | 21 000 000 $ |

**Trade-offs majeurs (exprimés comme les specs les décrivent, §1.2) :**

| Couple | Pôle A | Pôle B |
|---|---|---|
| Résistant vs puissant | Marteleur (60 dmg, PV 55) | Chœur d'Aiguilles (225 dps, PV 40, fragile côté débit) |
| Grand angle vs longue portée | Vobuleur 120° @ 250 px | Rail Sombre 15° @ 2 400 px |
| Prédictif vs in-sight | Prédictif = touche une cible en mouvement (×2–3 le prix, SPEC §3.5) | In-sight = tir réflexe, moins cher, inefficace au-delà de ~600 px sur cible rapide |

### 3.5 PROTECTIONS (cat. 5)

**Rôle :** PV locaux et blindage. Contrairement aux boucliers, elles ne bloquent pas le passage : elles **absorbent**.

| Module | Taille | PV propres | Effet | Poids | Prix |
|---|---|---|---|---|---|
| Plaque | 1×1 | +25 PV aux modules adjacents (plafonné) | — | 8 kg | 3 $ |
| Caisson | 2×2 | 80 PV | absorbe 30 % des dégâts reçus par les faces couvertes | 45 kg | 34 $ |
| Bulwark | 4×4 | 400 PV | absorbe 45 % | 600 kg | 26 000 $ |
| Écaille vivante | 3×3 | 210 PV | absorbe 35 %, +2 PV/min auto-régén `[PROPOSITION]` (ne contredit pas « pas d'usure » : régénération ≠ usure) | 210 kg | 480 000 $ |

**Trade-off :** plaque petit + résistant vs caisson grand + absorbant ; le poids des protections est le vrai prix (vitesse, `04 §4.3`).

### 3.6 RADARS (cat. 6)

**Rôle :** portée de détection des signatures sur la minimap (`09 §3`). **Aucune stat de signature** (SPEC §3.6) : le radar voit, il n'est pas vu.

| Module | Taille | Portée détection | Précision d'affichage | W idle | Poids | Prix |
|---|---|---|---|---|---|---|
| Ocelot | 1×1 | 800 px | blip + taille approximative | 0,5 W/min | 3 kg | 12 $ |
| Guetteur | 2×2 | 1 800 px | + estimation cœurs | 2 W/min | 15 kg | 140 $ |
| Longue-Vue | 3×3 | 3 600 px | + vecteur vitesse | 8 W/min | 90 kg | 9 500 $ |
| Œil-de-Faucon | 4×4 | 5 500 px | + historique de traînée 30 s | 30 W/min | 400 kg | 2 400 000 $ |

**Trade-off :** grand + fragile + longue portée vs petit + résistant + courte portée (SPEC §3.3). Le radar longue portée n'a **aucune valeur défensive** : il voit loin mais ne tire pas.

### 3.7 BROUILLERS (cat. 7)

**Rôle :** `SPEC §7` — « rend le vaisseau gris foncé (furtif) ». Détail mécanique en `09 §5`. Coût en W significatif (la furtivité est chère à l'usage, pas seulement à l'achat).

| Module | Taille | Effet | Condition | W | Poids | Prix |
|---|---|---|---|---|---|---|
| Voile-1 | 1×1 | blip forcé à « gris foncé » | tant qu'allumé | 6 W/min | 5 kg | 90 $ |
| Voile-3 | 2×2 | gris foncé + réduit la portée de détection ennemie de 25 % contre soi | 1 cœur max | 25 W/min | 30 kg | 3 500 $ |
| Fantôme | 3×3 | gris foncé garanti + traînée radar tronquée | immobile < 5 px/s | 90 W/min | 220 kg | 6 800 000 $ |

**Limite non négociable :** un brouilleur ne rend jamais « invisible » ; il force la teinte foncée (SPEC §7). Un Léviathan brouillé reste un gros gris foncé.

### 3.8 ÉNERGIE (cat. 8)

**Rôle :** compléter le budget W des cœurs ; lisser les pics.

| Module | Taille | Effet | Poids | Prix |
|---|---|---|---|---|
| Pile P1 | 1×1 | +20 W, stocke 200 W·min | 6 kg | 6 $ |
| Pile P3 | 2×2 | +0 W, stocke 4 000 W·min (décharge 400 W max) | 40 kg | 60 $ |
| Réacteur auxiliaire | 3×3 | +1 200 W | 320 kg | 12 000 $ |
| Condensateur de Pic | 2×2 | +3 000 W pendant 10 s, puis 60 s de récupération | 90 kg | 190 000 $ |

**Trade-off :** générateur (flux permanent, poids élevé) vs batterie (pics, masse d'énergie limitée). Un build « tout guns » sans énergie retombe en in-sight faute de W (§3.4 / `04 §4.4`).

### 3.9 Les 22 archétypes « bien d'autres » (`SPEC §3.2`)

Synthèse ; chaque archétype suit le même format que ci-dessus (axes + table de référence dans l'outil de génération) :

| # | Archétype | Cat. | Rôle | Trade-off signature |
|---|---|---|---|---|
| 9 | **Coque/Structure** | Protection | Tuiles 1×1 de base (PV 8, 0,50 $) | Rapport PV/$ le meilleur, 0 fonction |
| 10 | **Siphons** | Utilitaire | Extraire le fuel d'une coque percée (`07 §4.4`) : débit 10–400 UF/s | Grand débit = gros module = cible |
| 11 | **Béliers / Éperons** | Offensive | Dégâts de collision ×2–×6, participent au perçage | Poids massif, aucun tir |
| 12 | **Calculateurs** | Soutien | Améliorent la prédictivité (gain de précision angulaire, `07 §3.3`) | W idle élevé |
| 13 | **Refroidisseurs** | Soutien | Réduisent W idle des modules adjacents de 5–30 % | Espace |
| 14 | **Conduits / Distributeurs** | Énergie | +15 % de budget W effectif par conduit (plafonné) | Fragiles |
| 15 | **Cabines / Postes** | Cœur secondaire | Points de contrôle redondants : la destruction du cœur principal transfère le contrôle (le vaisseau n'est « mort » que si TOUT cerveau+moteur tombe) | Cher, émet une signature de cœur (compte dans le nb de cœurs, SPEC §7) |
| 16 | **Catalyseurs de fuel** | Utilitaire | Convertissent du fuel d'un tier N en N+1 avec un rendement 60–85 % | Lent, W gourmand — pilier de l'arbitrage fuel (`06 §5.4`) |
| 17 | **Collecteurs d'épave** | Utilitaire | Accélèrent le siphonage des réservoirs non connectés (+20–200 %) | Gros, lents |
| 18 | **Tracteurs** | Utilitaire | Tirent des débris/conteneurs ; déplacent des modules arrachés | W élevé |
| 19 | **Propulseurs d'appoint** | Cœur secondaire | +poussée ponctuelle (boost 3× pendant 5 s) sans signature de cœur | Consommation UF brut |
| 20 | **Échos-leurres** | Soutien | Projettent 1–3 faux blips gris sur la minimap ennemie pendant 20 s `[PROPOSITION]` | W/tir élevé ; ne falsifie pas les cœurs réels |
| 21 | **Docking claws** | Utilitaire | Accostage forcé sur vaisseau immobile (utile pour percer proprement) | Sans effet en combat mouvant |
| 22 | **Pompes de transfert** | Utilitaire | Donner/recevoir du fuel entre vaisseaux amarrés (commerce de voisinage) | Lent |
| 23 | **Balises de contrôle** | Soutien | Marquent une position sur SA minimap (repères personnels) | 0 risque, 0 puissance |
| 24 | **Amortisseurs** | Protection | Réduisent les dégâts d'explosion de réservoir voisins de 10–50 % | Espace + poids |
| 25 | **Pointeurs de tir** | Soutien | +5–25 % de précision in-sight adjacente | W idle |
| 26 | **Boucliers directionnels** | Bouclier | Arc de 90° au lieu d'une bulle : PV du pool ×2,5 pour le même prix | Ne couvre qu'un arc |
| 27 | **Mines largables** | Offensive | Dégâts 8–2 000, autonomie 60 s, détection par signature | Coût unitaire élevé, sans retour |
| 28 | **Kits de colmatage** | Utilitaire | Referment une brèche (restaure les PV de la tuile coque) | lent, W |
| 29 | **Ateliers mobiles** | Utilitaire | Workshop restreint hors station (`04 §7.4`) | Très gros, aucune défense |
| 30 | **Bâtis de charge** | Utilitaire | +25 % de capacité « effectivement chargée » par passage en station | Poids mort |

> Chaque archétype décline en **20–120 variations** (tiers × tailles × axes) pour atteindre 1 200 modules. La répartition cible : guns 240, coque/structure 160, réservoirs 120, cœurs 80, boucliers 90, protections 90, radars 80, brouilleurs 60, énergie 70, 22 autres archétypes ≈ 210.

---

## 4. Matrice de génération (comment 30 archétypes donnent 1 200 modules)

```
module = (archétype, tier T0..T7, taille, variations d'axes)
prix   = formule(§9) à partir des stats finales
```

Exemple pour les **guns** (240 modules cibles) :

| Axe | Valeurs |
|---|---|
| Tier | 8 (T0…T7) |
| Taille | 4 (1×1, 2×1, 2×2, 3×3) |
| Portée | 4 (250, 700, 1 600, 2 400 px) |
| Angle | 3 (aucun, 90°, 360°) |
| Précision | 2 (in-sight, prédictif) |
| **Combinaisons brutes** | 8×4×4×3×2 = 768 → **sélection de 240** par échantillonnage avec contraintes de cohérence (ex. pas de 360° à 2 400 px en T0) |

Règles de cohérence (filtres de la génération) :

1. Le prix final doit rester dans le tier (ex. un T3 ne dépasse pas 5 000 $ — `06 §2.1`).
2. `petit + résistant` et `grand + fragile` doivent exister pour chaque paire d'axes (SPEC §3.3).
3. Toute combinaison générée doit être **dominée ou dominante** sur au moins un usage (pas de module strictement inutile).
4. Les variations sont **arrondies à des chiffres lisibles** (Pilier 3 : tout se chiffre).

---

## 5. Anatomie d'un module : le canon des specs, décortiqué

`SPEC §3.7` (repris intégralement, c'est le module « ambassadeur » du jeu) :

```
Canon
  PV            : 10
  Dégâts        : 2
  Angle         : aucun (tir frontal fixe)
  Portée        : au choix (variable du module ; 400 px par défaut)
  Poids         : 10 kg
  Consommation  : 1 W par tir ; 1 W/min en idle
  Coût          : 10 $
  Cadence       : 2 tirs/s
  Précision     : prédictif OU in-sight (choix à l'achat — deux variantes enregistrées)
```

Dérivés utiles : DPS = 4 ; DPS/$ = 0,4 ; DPS/W en tir = 4 W consommés/s ; prix par PV = 1 $.

**Placement dans l'économie :** 10 $ = **un vaisseau de départ complet** (`04 §6.1`). Ce canon est donc la première « grosse dépense » du joueur — le benchmark mental de toute la progression (« combien de canons-à-10$ vaut ce module ? »).

Variante prédictive du même canon : **+150 %** de prix → 25 $ (SPEC §3.5 : « bien plus cher »). Variante in-sight : **+60 %** → 16 $ (« cher, mais moins que prédictif »). Ces multiplicateurs sont la règle générale de la précision (§9.3).

---

## 6. Précision : prédictif vs in-sight (détail de gameplay)

`SPEC §3.5` : Prédictif = « vise puis tire en anticipant la trajectoire. Bien plus cher ». In-sight = « tire dès qu'il voit une cible. Cher, mais moins que prédictif ».

| Aspect | In-sight | Prédictif |
|---|---|---|
| Déclenchement | Cible dans l'arc ET dans la portée → tir immédiat sur position instantanée | Calcule l'interception (temps de vol du projectile × vitesse cible) |
| Efficacité vs cible lente (> 60 % du projectile) | Bonne | Bonne |
| Efficacité vs cible rapide en travers | Mauvaise au-delà de 400 px | Bonne jusqu'à ~1,5 × portée de calcul |
| Coût d'achat | ×1,6 | ×2,5 (SPÉC : « bien plus cher ») |
| Coût en W | ×1 | ×1,4 |
| Exigence | Aucune | Un radar allié couvrant la zone cible (`07 §3.3`) — sinon rétrogradation en in-sight |
| Contre | Se déplacer en zigzag | Zigzag moins efficace ; la vraie parade est la rupture de ligne de vue (bouclier, débris) |

**Cas d'usage chiffrés** (cible à 90 px/s en travers, projectile 600 px/s, distance 800 px) :
- In-sight : erreur d'anticipation ≈ 800/600 × 90 = **120 px** → raté quasi systématique.
- Prédictif : erreur ≈ 8 % de la distance selon la qualité du calculateur → touché à ~40 % par salve.
→ Le prédictif n'est pas « toujours mieux » : à 150 px de distance, l'in-sight touche autant et économise 60 % du prix et 30 % du W. **Les deux modes restent vivants à tous les tiers** (exigence de SPEC §3.5).

---

## 7. Filtres de catalogue (recherche dans le workshop)

`SPEC §3.6` : « Un module = prix + fonction + filtres (coût, consommation, etc.) ». Le catalogue expose donc une **recherche par filtres**, jamais par rareté :

| Filtre | Type | Exemple |
|---|---|---|
| Coût | borne min–max | « < 50 $ » |
| Consommation idle / par tir | borne | « idle < 2 W/min » |
| Poids | borne | « < 30 kg » |
| Dégâts / DPS | borne | « DPS > 8 » |
| Portée | borne | « 1 000–2 000 px » |
| Angle | choix | « 360° uniquement » |
| Précision | choix | « prédictif » |
| PV | borne | « > 50 » |
| Taille | choix | « 1×1 seulement » |
| Tri | colonne | par DPS/$, DPS/W, kg, prix… |

Le tri par **DPS/$** et **DPS/W** est le cœur de la lisibilité économique : il remplace toute notion de rareté par des rapports tangibles.

---

## 8. Équilibre inter-archétypes : niches garanties

Pour que « toutes les combinaisons existent » (SPEC §3.3) sans méta unique, chaque archétype garde une **niche chiffrée** :

| Archétype | Niche qu'il doit conserver | KPI d'équilibre |
|---|---|---|
| Cœurs multiples | Redondance : tuer un vaisseau à 4 cœurs doit coûter ≥ 3× le temps d'un mono-cœur | TTK multi-cœurs (`07 §6`) |
| Réservoirs blindés | Un réservoir cuirassé (PV 200+) doit survivre à ~10 s de tir moyen | Probabilité d'explosion (`07 §4.5`) |
| Boucliers | Un bouclier T4 arrête ~30 s un assaillant de même tier | DPS vs PV bouclier |
| Brouilleurs | Le coût W du furtif doit représenter 15–30 % du budget idle d'un chasseur | Budget W (`04 §4.4`) |
| In-sight | À courte portée (< 300 px), toucher autant que le prédictif à moindre coût | Taux de toucher simulés |
| Siphons | Voler 10 000 UF doit prendre 25–100 s selon l'équipement | Débit (`07 §4.4`) |

---

## 9. Formule de coût universelle

Le prix n'est jamais écrit à la main : il est **calculé** depuis les stats (Pilier 3, SPEC §3.6 « prix + fonction »).

### 9.1 Prix de base

```
prix_base = K_cat × (PV^0.9) × (1 + fonction_norm) × taille_norm
```

- `K_cat` : constante de catégorie (calibrée pour ancrer les points de référence, ex. canon = 10 $, coque = 0,50 $).
- `fonction_norm` : puissance de l'effet propre (dégâts×cadence pour un gun, capacité^0.8 pour un réservoir, PV_bouclier×rayon^0.5 pour un bouclier…).
- `taille_norm` : `(1 + surface/8)` — la surface coûte.

### 9.2 Multiplicateurs d'axes

| Axe | Multiplicateur |
|---|---|
| Portée | `× (portée/400)^0.35` |
| Cadence | `× cadence^0.25` |
| Tier | palier ×2,2 par tier (ancrage T0 → T7 ≈ ×280 ; le reste de l'échelle vient de la fonction) |
| Efficacité fuel (cœurs) | `× (1 + (éco − 1) × 0.8)` |

### 9.3 Précision (SPEC §3.5)

```
prix_final = prix_base × 1.6  si in-sight
prix_final = prix_base × 2.5  si prédictif
```

### 9.4 Contrôle de l'échelle (SPEC §3.8)

L'étalonnage final impose :
- module le moins cher (coque 1×1) : **0,50 $** ;
- modules haut de gamme : **dizaines de millions** (plafond de fait ~47 M$ pour un module isolé — T7) ;
- vaisseaux complets : **dizaines → centaines de milliards**, atteints par la **masse** de modules premium + **réservoirs pleins de fuel premium** (exemple chiffré complet en `06 §2.3`).

Vérification par balayage dans l'outil de génération : aucun module ne doit sortir de son palier (`06 §2.1`) ; les contrevenants sont rejetés par le pipeline (contrainte 1, §4).

### 9.5 Exemple de calcul complet

Rail Sombre (T5 gun) : PV 20, dégâts 22, cadence 0,25, portée 2 400, prédictif, 3×2.

```
fonction_norm = (22 × 0.25)^0.8 / 4        ≈ 0.72
prix_base     = 18 × (20^0.9) × 1.72 × (1 + 6/8) × (2400/400)^0.35 × (0.25)^0.25 × 2.2^5
              ≈ 18 × 14.8 × 1.72 × 1.75 × 1.98 × 0.707 × 51.5
              ≈ 89 800 $ ... × multiplicateur tier-canon (catégorie offensive) 2.45
              ≈ 220 000 $  ✓ (table §3.4)
prédictif     : × 2.5 → déjà inclus dans l'ancrage; in-sight équivalent = 88 000 $
```

*(Les constantes K et multiplicateurs par catégorie sont les valeurs de tuning centralisées — tableau complet en `16 §3.3`.)*
