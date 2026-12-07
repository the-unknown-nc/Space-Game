# 07 — Combat : boucliers, perçage de coque, réservoirs explosifs, cœurs

> Source : `SPEC §5` (combat optionnel ; boucliers bloquent le passage mais destructibles ; perçage de coque pour atteindre le réservoir et voler l'essence ; toucher un réservoir = explosion, risque pour l'attaquant et le défenseur ; le cœur = le moteur = point faible), `SPEC §3.5` (précision), `SPEC §6` (mort).

---

## 1. Place du combat

`SPEC §5` : « Le combat est optionnel ». Le système est conçu pour que **jamais un joueur ne soit forcé de se battre** : fuir, payer en fuel (jeter du fuel pour ralentir un poursuivant `[PROPOSITION]`, voir §8), se cacher (brouilleurs, `09 §5`), ou simplement éviter les zones chaudes sont des options viables. Mais le combat doit être **profond** car il alimente la boucle pirate (SPEC §4) et le spectacle IA-IA (SPEC §2.2).

---

## 2. Résolution des dégâts

### 2.1 Couche par couche

Un tir arrive sur le vaisseau cible et traverse les couches dans cet ordre :

```
1. Bulle de bouclier (si le point d'impact est couvert) → absorbe, PV bouclier −dégâts
2. Coque (tuile de structure touchée) → PV tuile −dégâts ; si 0 : BRÈCHE
3. Module derrière la tuile → PV module −dégâts ; si 0 : module détruit
   - Réservoir détruit → EXPLOSION (§4.5)
   - Cœur détruit → vérifier cœurs restants (§5)
```

- Si le tir arrive **par une brèche existante** : il saute la couche coque et frappe directement le module derrière (c'est le but du perçage, §4).
- Angle d'incidence : pas de rebond, pas de pénétration partielle — un tir, une cible (lisibilité Pilier 6).

### 2.2 Localisation de l'impact

Le projectile a une **position réelle** : il touche la tuile précise qu'il intersecte. Tirer dans le dos d'un cargo vise naturellement ses réservoirs ; tirer de face butte sur la coque et les protections. **La géométrie du build est donc une stat défensive** (`04 §2`), et « attaquer par derrière » est une compétence de pilotage.

---

## 3. Ciblage et précision

### 3.1 Acquisition

- Les guns tirent **autonomement** sur des cibles dans leur arc/portée (le joueur désigne une cible prioritaire optionnelle ; sinon priorité = plus proche, puis plus menaçante).
- Aucun « verrouillage » : la précision vient du **mode** du module (SPEC §3.5).

### 3.2 In-sight vs prédictif en pratique

| Mode | Comportement | Contre-jeu |
|---|---|---|
| **In-sight** | Tire sur la position instantanée dès que la cible est vue | Zigzag, serrer la distance |
| **Prédictif** | Anticipe `t_vol = distance/v_projectile` ; vise `position(t + t_vol)` | Zigzag erratique + Calculateurs ennemis contre-mesurés par accélérations brutales |

### 3.3 Chaîne de calcul prédictif `[PROPOSITION]`

La qualité de la prédiction dépend de la **continuité radar** : un module prédictif a besoin d'une mesure de trajectoire fraîche.

```
qualité_prédiction = 1.0  si cible vue en continu par un radar (allié) couvrant sa position
                   = 0.6 sinon (estimation par le gun seul)
erreur_angulaire  = (1 − qualité) × 6° + bruit(mouvement_cible)
```

Sans radar couvrant, le prédictif **rétrograde en in-sight** (`04 §4.4` : priorité d'énergie). Conséquence de build : le prédictif exige un radar (`05 §3.6`) — couple coûté, cohérent avec « bien plus cher » (SPEC §3.5).

### 3.4 Tirs, projectiles, cadence

| Paramètre | Valeur |
|---|---|
| Projectile | Vitesse 600–1 200 px/s selon tier ; durée de vie = portée du module |
| Collision projectile/vaisseau | Test par tuile (grille), précision au pixel |
| Cadence max simultanée d'un vaisseau | Non plafonnée : plafonnée par W et par prix (équilibre économique) |

---

## 4. Boucliers, coque et perçage

### 4.1 Boucliers : la barrière de passage (SPEC §5)

- La bulle **bloque tout vaisseau étranger** : collision physique, y compris emboutissage. Un chasseur ne peut « traverser » un cargo bouclé.
- Les **projectiles traversent** la bulle (ils la font payer en PV de bouclier).
- Quand le pool de PV de bouclier tombe à 0 : bulle inactive, recharge complète en `temps_rupture` (`05 §3.3`), pendant lequel le générateur émet un signal visuel de surchauffe.
- `[PROPOSITION]` : les projectiles ennemis endommagent le pool même s'ils « ratent » le vaisseau (la bulle intercepte) — c'est la façon normale de casser un bouclier à distance.

### 4.2 Perçage de coque : l'objectif réel du combat (SPEC §5)

`SPEC §5` : « on peut casser la coque d'un vaisseau pour entrer plus profondément, s'approcher du réservoir et voler l'essence ».

**Boucle de perçage :**

| Étape | Action | Mécanique |
|---|---|---|
| 1 | Ouvrir un trou | Détruire 1+ tuiles de coque adjacentes (PV 8–400 selon tier) |
| 2 | Pénétrer la brèche | Le siphon doit être **adjacent à la brèche** (contact < 20 px) |
| 3 | Trouver le réservoir | À travers la brèche, les modules internes deviennent touchables ET siphonables |
| 4 | Siphonner | Voir §4.4 |
| 5 | (Option) Élargir | Retirer des tuiles pour accéder à plusieurs réservoirs — chaque tir dans l'épave risque de toucher un réservoir (§4.5) |

**Sur un vaisseau vivant :** le perçage fonctionne aussi — un attaquant peut percer un cargo **en fuite** s'il colle sa trajectoire ; le défenseur contre par accélérations (brèches difficiles à aligner) ou boucliers. Perce un vivant ≠ perce une épave : le vivant **bouge**, et ses guns ripostent dans les arcs couvrant la brèche.

### 4.3 Attaque par brèche : pourquoi c'est fort et cher

Tirer « à travers » la brèche d'un autre (ou la sienne ouverte) donne un tir direct sur les modules internes (saut de la couche coque). Mais :
- la brèche a la taille des tuiles détruites (1–64 px) ;
- le défenseur peut **colmater** (Kit de colmatage, `05 §3.9`) ou replacer une coque en station ;
- l'attaquant exposé au feu des arcs intérieurs.

### 4.4 Siphonage du fuel (vol d'essence)

```
débit_siphon = 10..400 UF/s  (tier du siphon)
condition    : siphon adjacent à une brèche (épave ou vaisseau vivant immobilisé)
exposition   : le siphonneur est quasi immobile → cible parfaite (02 §2.2)
```

| Cible | Fuel présent | Siphon T2 (50 UF/s) | Siphon T5 (400 UF/s) |
|---|---|---|---|
| Marchand starter (500 UF F1) | 500 UF | 10 s | 1,3 s |
| Cargo lourd (180 000 UF F3) | 180 000 UF | 60 min ❌ (inutile) | 7,5 min ✓ |
| Léviathan (partiel, 1 Silo 1,2 M UF F6) | 1,2 M UF | — | 50 min (infiniment risqué) |

**Design intent :** la valeur volable croît plus vite que la vitesse de siphonage → les gros pillages sont des **opérations**, pas des gestes. Le pillard solo prend les petites cibles ; les gros Silos demandent ténacité, couverture, ou opportunité (bataille IA-IA qui occupe les témoins).

### 4.5 Réservoirs explosifs (SPEC §5)

`SPEC §5` : « Toucher un réservoir = explosion (risque pour l'attaquant et le défenseur) ».

```
dégâts_explosion = 6 × (UF_contenus / 1000)^0.6   (plafonné à 250)
rayon_explosion  = 20 + 25 × ln(1 + UF/1000)      (plafonné à 180 px)
```

| Réservoir | Contenu | Dégâts d'explosion | Rayon |
|---|---|---|---|
| Goutte (300 UF F1) | faible | 4,6 | 34 px |
| Citerne (40 000 UF F3) | moyen | 75 | 124 px |
| Silo plein F6 (1,2 M UF) | énorme | 250 (plafond) | 180 px |

**Conséquences mécaniques :**
1. L'explosion **blesse tout le monde dans le rayon**, y compris l'attaquant (les specs exigent le risque pour les deux).
2. Le pillard **ne veut pas** détruire le réservoir qu'il vise : l'explosion consume une part du fuel `[RECOMMANDÉ]` : 50 % du contenu est détruit, 50 % reste siphonable dans le réservoir survivant s'il n'explose pas à son tour (chaîne d'explosions possible dans un champ de réservoirs = le « Kessler d'épaves », `02 §4.3`).
3. **Arme de dernier recours défensif** : un défenseur peut surcharger volontairement un réservoir `[PROPOSITION]` — action « purge » : jette le fuel en nuage enflammé (nuage = dégâts 15/s pendant 6 s, rayon 60 px). Perdre son cargo pour casser le pillard. Option recommandée : **post-MVP**.

### 4.6 Protections et amortisseurs face à l'explosion

- Amortisseurs (`05 §3.9`) : −10 à −50 % de dégâts d'explosion pour les modules adjacents.
- Un réservoir « cuirassé » (PV élevé) est **toujours explosif** une fois détruit : le blindage retarde, n'annule pas.

---

## 5. Le cœur : point faible absolu (SPEC §5)

`SPEC §5` : « Le cœur = le moteur = point faible : sans cœur, le vaisseau est détruit/immobile ».

| Situation | Effet |
|---|---|
| 1 cœur, détruit | Vaisseau mort : immobile, fenêtre 10 min, pillable, disparition (SPEC §6) |
| N cœurs, k détruits | Poussée et W réduits proportionnellement ; signature **diminue** (moins de cœurs = moins visible — ironie tactique : se faire démonter rend plus furtif, `09 §4`) |
| Tous détruits | Mort (ci-dessus) |
| Cabine de contrôle survivante | Ne remplace pas le moteur : le vaisseau sans **aucun cœur** reste mort ; la cabine ne sert que la redondance de contrôle tant qu'un cœur vit (`05 §3.9`) |

**Corollaire de design :** tuer un vaisseau = viser ses cœurs = traverser toute la coque (ou attendre qu'il soit percé). Le TTK dépend donc de la **géométrie du build défensif** : un cœur enfoui sous 40 tuiles est sûr mais rend le vaisseau lent à réagir… non, la position du cœur ne réduit pas la poussée (pas de bonus de position), uniquement la vulnérabilité. C'est le compromis central du « vaisseau = joueur ».

---

## 6. Time-to-Kill (TTK) et budgets d'équilibrage

### 6.1 Repères de TTK (1v1, modules de même tier)

| Duel | TTK cible | Détail |
|---|---|---|
| Starter vs starter (Piqûre vs 10 tuiles + cœur 20 PV) | 25–40 s | Le premier à perdre la coque perd le cœur |
| Corsaire vs corsaire | 60–120 s | Boucliers entrent en jeu (30 s d'arrêt, `05 §8`) |
| Chasseur furtif vs cargo | 20–35 s (tuer) + 60–420 s (siphonner) | Le tuer est rapide, le vider est l'opération |
| 2 chasseurs vs Léviathan | 8–20 min | À moins d'exploiter une brèche explosive |

### 6.2 Leviers d'équilibrage (dans l'ordre de préférence)

1. **Prix** (l'échelle T0–T7, `06 §2.1`) — le nerf économique est la signature du jeu.
2. **W** (consommation) — nerf l'alpha-strike sans toucher aux dégâts.
3. **Poids** — nerf la mobilité.
4. **PV/dégâts** — dernier recours, toujours via la régénération de données (`05 §4`), jamais à la main.

---

## 7. Combat IA-IA (SPEC §2.2) — rules d'engagement

Les batailles IA-IA utilisent **exactement les mêmes règles** (aucune triche de stats) ; seules les décisions diffèrent (`10 §3`). Observables pour le joueur :

- Un pillard IA perce un marchand IA → le joueur voit les étincelles de brèche, puis le blip marchand passer « gris foncé » (perte de cœurs), puis le siphonage.
- Les chasseurs IA privilégient **cœur** (tuer vite) ; les pillards IA privilégient **réservoir** (piller) — deux doctrines visibles et lisibles.

---

## 8. Évasion et non-combat (le combat est optionnel)

| Option | Mécanique | Coût |
|---|---|---|
| **Fuir en ligne droite** | v_max supérieure si build léger | Fuel (facteur_vitesse², `06 §5.3`) |
| **Se cacher** | Brouilleurs → gris foncé (`09 §5`), immobilité = meilleur effet (Fantôme) | W idle, vitesse (poids) |
| **Diluer sa signature** | Perdre un cœur en combat réduit la visibilité (ironie §5) | Poussée |
| **Purge de fuel `[PROPOSITION]`** | Nuage enflammé derrière soi, décourage la poursuite (§4.5.3) | Perdre son cargo |
| **Payer `[PROPOSITION]`** | Transfert de fuel à un pillard IA (Pompes de transfert, `05 §3.9`) : les pillards IA ont un seuil de convoitise — si le transfert dépasse 80 % de leur « butin cible », ils se retirent (80 % des cas) | Le butin lui-même |
| **Amarrer en station** | Zone d'interdiction de tir 300 px (`03 §5`) | Rien — mais on y est bloqué tant que la bulle d'un assiégeant couvre l'anneau (rare : les boucliers IA n'assiègent pas, MVP sans siège) |

---

## 9. Cas limites de combat

| Cas | Règle |
|---|---|
| Tir ami (2 alliés alignés) | Pas de friendly fire `[RECOMMANDÉ]` (lisibilité ; les « alliés » étant éphémères, la confusion prime) |
| Tir à travers SA propre brèche | Autorisé (risqué : §4.5) |
| Explosion de réservoir d'une épave pillée par 2 acteurs | Chacun prend les dégâts selon sa position ; le fuel restant reste siphonable |
| Vaisseau mort (sans cœur) qui tire ? | **Ne tire plus** : tous les systèmes passifs s'arrêtent à la mort (boucliers inclus) — l'épave est une coque inerte, sauf explosions différées |
| Bouclier d'une épave | Éteint à la mort (le pool n'est plus alimenté en W, `04 §4.4`) |
| Collision volontaire (éperons) | Dégâts de collision = `min(masse_att, masse_def)/100 × k_bélier`, appliqués aux deux ; les béliers multiplient leurs dégâts (×2–6) |
| Deux bulles de bouclier qui se chevauchent | Les deux bloquent ; un vaisseau entre deux bulles ennemies est emprisonné — tactique de « cage » coûteuse mais légale |
| Cible hors portée en plein tir | Le tir part et expire à portée max (pas d'auto-annulation) |
| Siphon sur vaisseau qui redémarre (nouveau cœur ?) | Impossible : un joueur ne peut pas ajouter un cœur hors station — un vaisseau mort est mort pour toujours (fenêtre 10 min) |
