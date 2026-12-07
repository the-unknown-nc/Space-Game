# 02 — Boucles de jeu et objectifs

> Source : `SPEC §1` (« Il n'y a aucun objectif imposé »), `SPEC §8` (« Aucun objectif imposé. Le jeu est un sandbox émergent »). Ce fichier décrit des **boucles de systèmes**, jamais des quêtes.

---

## 1. Principe directeur : boucles vs objectifs

| Notion | Définition dans ce jeu | Exemple |
|---|---|---|
| **Objectif** | But prescrit par le jeu, avec état de complétion. | ❌ Interdit. Aucun. |
| **Boucle** | Cycle d'actions que les systèmes rendent désirable et auto-entretenue. | ✅ Voler du fuel → le revendre → financer son vaisseau (SPEC §4). |
| **Aimant** | État de jeu attractif non prescrit (une épave, une bataille IA-IA, un prix bas) qui attire le joueur par curiosité ou intérêt économique. | Une épave « sans cœur — 7:12 » sur la minimap. |

Le design doit garantir qu'à tout instant, **au moins trois aimants** sont accessibles au joueur selon son profil (voir `01 §3.1`). Le HUD n'affiche **aucune directive** : pas de marqueur de mission, pas de « objectif suivant », pas de flèche. Seuls les systèmes (minimap, prix, signature) informent.

---

## 2. Boucle courte (30 secondes → 5 minutes) — « Le geste »

La boucle courte est la sensation de jeu : piloter, viser, perce, siphonner, fuir.

### 2.1 Geste de combat

```
Repérer (minimap gris) → Approcher (gestion signature) → Engager (guns) →
Perce la coque OU détruit le cœur → Décision : siphonner (30–90 s exposé) ou fuir
```

Durée cible d'un engagement 1v1 entre petits vaisseaux : **45–120 secondes** (voir budgets TTK `07 §6`).

### 2.2 Geste de vol (siphonage)

| Étape | Durée | Tension |
|---|---|---|
| Approche de l'épave/perçage | 10–30 s | Modérée (autres IA pouvant arriver) |
| Insertion du siphon dans la brèche | 3 s | Pic (contact) |
| Siphonage continu | 30–120 s selon la capacité visée | Maximale et croissante (le voleur est immobile ou lent, exposé sur le radar ennemi si l'épave attire des témoin) |
| Extraction et fuite | 5–15 s | Relâchement |

La durée de siphonage est le **levier de tension** principal : plus le réservoir visé est gros, plus le vol est long et risqué. Formule de débit en `07 §4.4`.

### 2.3 Geste commercial

```
Consulter les prix (station) → Charger du fuel (temps de remplissage selon réservoir) →
Voyager (coût en UF) → Vendre (prix de la zone ± oscillation) → Recommencer
```

Un cycle commercial court = **3 à 8 minutes** pour un petit vaisseau (300–1 000 UF).

### 2.4 Récompenses de la boucle courte

Elles sont **exclusivement matérielles et lisibles** : UF gagnées, modules arrachés (non — les modules ne se lootent pas d'épaves, voir `08 §3`), position tenue, build qui a tenu. Aucun XP, aucun « +5 réputation » flottant. Le feedback est la **facture** (Pilier 3 « Tout se chiffre »).

---

## 3. Boucle moyenne (20 minutes → 3 heures) — « Le projet »

La boucle moyenne est un **projet auto-défini** autour d'une acquisition ou d'une transformation.

### 3.1 Catalogue des projets types (non exhaustif, non prescrit)

| Projet | Coût typique | Durée typique | Risques système |
|---|---|---|---|
| **Upgrade moteur** (1 cœur de plus ou cœur de tier supérieur) | 2× à 10× la valeur du vaisseau | 30 min – 2 h | Signature ↑ (plus de cœurs = plus visible, SPEC §7) ; budget W à revoir |
| **Passage au furtif** (retrait de cœurs, ajout de brouilleurs) | Perte de vitesse + coût brouilleurs | 1 h | Plus de cœurs = moins de poussée (le cœur est le moteur, SPEC §5) — trade-off structurel |
| **Constitution d'un cargo** (réservoirs multiples, protections) | 500 $ – 50 000 $ selon tier | 2 h – 10 h | Lenteur, prix du remplissage, valeur transportée = cible |
| **Build de chasse spécialisé** (guns prédictifs + radar longue portée) | 1 000 $ – 1 M $ | 2 h – 6 h | Consommation W en tir, poids |
| **Raid sur une zone chère** (aller piller là où le fuel se vend le plus haut) | Fuel du voyage + munitions d'attention | 30 min – 2 h | Distances comptent (SPEC §2.1) ; convois IA |
| **Collection de builds** (sauvegarder 5 builds spécialisés et les matérialiser au besoin) | Somme des builds + frais | 5 h – 20 h | Capital immobilisé (les modules d'un build stocké ne volent pas) — `[PROPOSITION]` voir `04 §7` |

### 3.2 Mécanique de décision : le triangle « Signature / Poussée / Budget »

Toute décision de build moyenne s'exprime dans ce triangle :

```
                SIGNATURE (nb de cœurs → visibilité minimap)
                        /\
                       /  \
                      /    \
                     /      \
        POUSSÉE  ————————  BUDGET (W et $ : conso, prix, poids)
```

- **+ cœurs** = + poussée (vitesse, SPEC §5 « le cœur = le moteur ») **et** + visibilité (SPEC §7).
- **+ modules premium** = + efficacité **et** + consommation W (à couvrir par modules d'énergie) **et** + poids (à contrebalancer par poussée).
- Le brouilleur (`09 §5`) déplace le curseur signature sans toucher aux cœurs, mais coûte W et $ et n'est pas absolu.

**Chaque boucle moyenne se termine par une reconfiguration de ce triangle** — c'est la granularité de progression du jeu.

---

## 4. Boucle longue (10 heures → 100+ heures) — « La légende »

Sans objectif imposé, la boucle longue est l'**échelle des prix** elle-même (SPEC §3.8) et l'**histoire que le joueur peut se raconter**.

### 4.1 Échelons de richesse (repères, non objectifs)

| Échelon | Valeur du vaisseau actif | Ce que le monde permet alors | Heures indicatives |
|---|---|---|---|
| E0 « Poussière » | 10 – 100 $ | Survie, micro-pillages, petits frêts | 0 – 3 h |
| E1 « Gueule noire » | 100 – 1 000 $ | Premiers trade-offs réels (2ᵉ cœur, brouilleur T1) | 3 – 10 h |
| E2 « Corsaire » | 1 000 – 50 000 $ | Voyages inter-zones rentables, duels sérieux | 10 – 30 h |
| E3 « Armateur » | 50 000 – 5 M $ | Convois, gros réservoirs, chasse aux gros | 30 – 80 h |
| E4 « Magnat » | 5 M – 2 Md $ | Modules premium partiels, flotte de builds | 80 – 200 h |
| E5 « Légende » | 2 – 500 Md $ | Léviathans, meilleurs cœurs, réservoirs pleins (SPEC §3.8) | 200 h+ |

La courbe est **exponentielle côté prix et polynomiale côté gains** : les paliers supérieurs exigent soit du volume (beaucoup de petits coups), soit du risque (gros vaisseaux = grosses signatures = proies visibles).

### 4.2 Moyens de persistance longue

- **Builds sauvegardés** au workshop (`04 §7`) : la collection de builds EST la progression constructeur.
- **Richesse** : portefeuille + valeur matérielle du vaisseau actif + stock de fuel.
- **Réputation `[PROPOSITION]`** : optionnelle, jamais prescriptive — voir `12 §4`.

### 4.3 Événements longs émergents `[PROPOSITION]`

Ces états de monde sont **produits par la simulation**, jamais scriptés :

| Événement émergent | Mécanisme producteur | Effet observable |
|---|---|---|
| **Guerre de couloirs** | 2 groupes de pillards IA exploitent le même axe marchand | Multiplication des épaves sur un axe ; prix du fuel local en hausse (offre perturbée) |
| **Famine de fuel** | Sur-consommation IA d'une zone + pillages répétés | Prix local ×2–×5 ; afflux de marchands (IA et joueur) |
| **Kb「Kessler d'épaves」** | Grands vaisseaux IA tombés dans la même sous-zone | Champ d'épaves temporaires ; paradis des siphonneurs pendant ~10 min par épave (SPEC §6) |
| **Exode des furtifs** | Hausse des brouilleurs chez les IA de transport | Les minimaps se remplissent de gris foncé ; le repérage devient une compétence (angles d'approche, patience) |

---

## 5. Émergence : matrice d'interactions

L'émergence promise par les specs (`SPEC §1, §8`) repose sur l'intersection des systèmes. Tableau d'interactions à valider en playtest :

| × | Construction | Économie | Combat | Mort (10 min) | Radar/Signature | IA |
|---|---|---|---|---|---|---|
| **Construction** | — | Poids/prix = rentabilité du frêt | Trade-offs dps/poids/W | Layout = vulnérabilité du réservoir (perçage) | Nb de cœurs = blip | Les IA ciblent des profils de vaisseaux (valeur estimée, signature) |
| **Économie** | Prix des modules = barrière/tiers | — | Le coût d'un engagement se calcule avant | Fuel de l'épave = butin | Brouilleur = police d'assurance chère | Les IA arbitrent prix et risques comme le joueur |
| **Combat** | Chaque module posé change le duel | Munitions = attention/W = argent | — | Tuer ouvre les 10 min | Repérer avant d'être repéré | Batailles IA-IA permanentes (SPEC §2.2) |
| **Mort (10 min)** | Le layout mort montre la « vraie » coque | −30 % de revente fixe le prix du pillage | Course de charognards | — | Épave visible selon ses cœurs restants | Les IA charognards arrivent en < 90 s `[RECOMMANDÉ]` |
| **Radar/Signature** | Brouilleurs = modules posés | La discrétion a un prix d'usage (W) | First-seen advantage | Les épaves appellent les charognards | — | Les IA fuient ou engagent selon la lecture du gris |
| **IA** | Les IA utilisent les mêmes archétypes de modules | Marchés oscillants alimentés par les pertes IA | Les IA se battent entre elles (SPEC §2.2) | Épaves IA = ressources renouvelables | Écosystème de gris sur la minimap | — |

**Règle d'or d'émergence :** chaque paire de systèmes doit produire **au moins une situation non scriptée** reproductible en playtest. Les cases vides de cette matrice sont des trous de design à combler avant alpha.

---

## 6. Absence d'objectif : garde-fous d'implémentation

| Garde-fou | Règle |
|---|---|
| **Pas de quête** | Aucun système ne peut émettre un objectif avec état de complétion. Interdit technique côté code (voir `14 §7`). |
| **Pas de flèche de direction** | Le HUD n'indique jamais où aller ; la minimap (haut-droite, fond noir, SPEC §7) ne montre que des positions, jamais des intentions. |
| **Pas de « contenu consommable » narratif** | Aucun texte d'histoire à débloquer. Le lore, s'il existe, est environnemental et non-chiffré. |
| **Pas de récompense de « complétion »** | Aucun succès de type « collecter tous les modules » affiché en jeu `[PROPOSITION]` : autorisés uniquement hors-jeu (plateforme), désactivables. |
| **La progression est spatiale et matérielle** | Le seul « arbre » du jeu est la grille de construction et l'échelle des prix. |

---

## 7. Anti-patterns de boucle à surveiller en playtest

| Anti-pattern | Symptôme | Contre-mesure design |
|---|---|---|
| **Boucle ferme (optimum unique)** | 80 % des joueurs finissent sur le même build « méta » | Vérifier que chaque archétype garde une niche chiffrée (`05 §8`) ; les prix relaient la demande IA |
| **Treadmill d'usure déguisée** | Le joueur achète/revente sans cesse la même chose | Les prix sont des constantes (`05`), la revente −30 % punit la rotation inutile (SPEC §4) |
| **Zone de confort radar** | Le joueur campe en zone où rien n'arrive | Les IA patrouillent toutes les zones à fréquence calibrée (`10 §5`) ; les prix varient pour attirer |
| **Pillage sans risque** | Siphonner une épave ne coûte jamais rien | Charognards IA rapides + explosion de réservoir (`07 §4.5`) + fenêtre de 10 min visible par tous |
| **Richesse sans horizon** | Le joueur riche ne sait plus quoi acheter | L'échelle 0,5 $ → centaines de milliards (`06 §2`) doit offrir ≥ 3 paliers au-dessus de tout état de jeu |
