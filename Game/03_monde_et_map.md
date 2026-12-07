# 03 — Monde et map

> Source : `SPEC §2` (monde et map), `SPEC §2.1` (échelle 0,5 %), `SPEC §2.2` (peuplement), `SPEC §9` (top-down 2D à grille).

---

## 1. Échelle : la règle du 0,5 %

`SPEC §2.1` : « Un énorme vaisseau ne représente que 0,5 % de la map. » Cette règle fixe le **rapport** map/vaisseau : la map couvre **200 × l'aire du plus gros vaisseau constructible**.

### 1.1 Dimensionnement retenu `[RECOMMANDÉ]`

| Grandeur | Valeur | Détail |
|---|---|---|
| Grille de construction max (vaisseau « Léviathan ») | **1 000 × 1 000 px** | Aire = 1 000 000 px² |
| Map totale | **14 000 × 14 000 px** | Aire = 196 000 000 px² |
| Part du Léviathan | 1 000 000 / 196 000 000 = **0,510 %** ≈ **0,5 %** | Conforme SPEC §2.1 |
| Vaisseau de départ (type) | 20 × 14 px = 280 px² | Part de la map : **0,000143 %** |
| Vaisseau « corsaire » courant | 60 × 40 px = 2 400 px² | 0,0012 % de la map |
| Croiseur lourd | 220 × 140 px = 30 800 px² | 0,0157 % de la map |

**Lecture de design :** même un vaisseau « démesuré » est une poussière sur la carte. La minimap doit rendre cette disproportion sensible : le Léviathan est un point de 3–4 px sur une minimap de 176 px (`09 §2`), le vaisseau de départ est **invisible sur la minimap globale** (il n'apparaît que par sa signature de cœurs, à portée de détection).

### 1.2 Échelle fictive et vitesses `[PROPOSITION]`

1 px = 1 m à l'échelle fiction. La map mesure donc ~**14 km × 14 km (196 km²)**.

| Classe | Vitesse max (px/s = m/s) | Traversée de la map (14 000 px) | Remarque |
|---|---|---|---|
| Intercepteur mono-cœur, léger | 120 | ≈ 1 min 56 s | Fuel du voyage non négligeable |
| Corsaire 2 cœurs | 90 | ≈ 2 min 35 s | |
| Cargo lourd 3 cœurs | 55 | ≈ 4 min 15 s | |
| Léviathan 8+ cœurs | 40 | ≈ 5 min 50 s | Masse énorme, poussée saturée |

Les **distances comptent** (`SPEC §2.1`) parce que le coût réel du voyage est **le fuel** (`06 §5`) et **le temps d'exposition** (signature sur la minimap), pas les secondes de trajet. Option alternative (map ×10 avec vitesses identiques) rejetée : elle diluerait la densité d'IA sous le seuil de « rencontres éparses mais fréquentes » (`SPEC §2.1`).

---

## 2. Structure spatiale de la map

### 2.1 Découpage en zones

La map est continue (pas de chargement), mais organisée en **12 zones** de périmètre variable, définies par leur **peuplement**, leurs **stations** et leurs **prix**. `[PROPOSITION]` : les frontières de zones sont invisibles et non physically enforced ; elles existent pour la data (spawn tables, prix, densités).

| # | Zone | Rôle | Stations | Densité IA | Niveau de prix | Danger de base |
|---|---|---|---|---|---|---|
| 1 | **Berceau** | Zone de départ, tutorat implicite | 2 (chantier + marché) | 0,6 IA / Mpx² | Bas (T0–T1) | Faible |
| 2 | **Ceinture de Roust** | Ceinture de débris, pillage facile | 1 avant-poste | 1,0 | Bas–moyen | Faible–moyen |
| 3 | **Plaine Verte** | Zone agricole de fuel F1/F2 bon marché | 3 marchés | 0,8 | Fuel −30 % vs moyenne | Faible |
| 4 | **Racine Noire** | Avant-poste pirate, achat de fuel chaud −10 % de pénalité en moins | 1 marché noir | 1,4 | Modules T2–T4 rares en vitrine | Moyen |
| 5 | **Couloir Marchand** | Axe de commerce N-S, convois fréquents | 4 stations | 1,2 | Écart de prix fort N/S | Moyen |
| 6 | **Le Tampon** | Zone tampon sans loi entre factions économiques | 0 | 1,6 | — | Moyen–élevé |
| 7 | **Bassin Industriel** | Modules T4–T6, chantier naval | 2 chantiers | 1,0 | Modules chers, fuel cher | Moyen |
| 8 | **Sillage du Colosse** | Champ d'épaves géantes (lore : un Léviathan est tombé ici) | 1 station-recyclerie | 1,3 | Fuel chaud abondant | Élevé |
| 9 | **Faille Silencieuse** | Zone pauvre en IA, prix stables, calme relatif | 1 relais | 0,3 | Stable | Faible (sauf rencontre) |
| 10 | **Couronne de Fer** | Zone militaro-industrielle, guns T6–T8 | 2 arsenaux | 1,5 | Très cher | Élevé |
| 11 | **Le Gouffre** | Zone extrême, meilleurs prix d'achat ET de vente, réservoirs premium | 1 station anomale | 1,1 | Extrême (±200 %) | Très élevé |
| 12 | **Cap du Monde** | Bordure lointaine, exploration, épaves anciennes | 0–1 avant-poste | 0,5 | Inconnu (oscillation forte) | Élevé (isolement) |

**Somme de densité :** la moyenne pondérée vise **≥ 120 IA simultanées** en permanence (`SPEC §2.2`), soit ≈ 0,86 IA / Mpx² en moyenne globale. Le détail du peuplement est en `10 §2`.

### 2.2 Distances et temps de parcours (repères)

Positions de référence (px) : Berceau (2 000, 11 000), Couloir Marchand axe x=7 000, Gouffre (12 500, 1 500), Cap du Monde (1 200, 900).

| Trajet | Distance | Intercepteur 120 px/s (fuel ≈ 0,9 UF/100 px à vide) | Cargo 55 px/s (≈ 3,5 UF/100 px chargé) |
|---|---|---|---|
| Berceau → Plaine Verte | 2 800 px | 23 s / ~25 UF | 51 s / ~98 UF |
| Berceau → Gouffre | 9 900 px | 1 min 22 s / ~89 UF | 3 min 00 s / ~347 UF |
| Tour de la map (périphérie) | ≈ 52 000 px | 7 min 13 s / ~468 UF | 15 min 45 s / ~1 820 UF |

Ces chiffres alimentent directement la boucle commerciale (`06 §6`) : une marge doit couvrir le fuel + le risque.

### 2.3 Contenu statique vs dynamique

| Type | Statique (handcrafted) | Dynamique (simulation) |
|---|---|---|
| Stations | Positions, inventaires de base, prix de référence | Stocks et prix oscillants, présence IA |
| Décor | Nébuleuses visuelles, champs d'astéroïdes décoratifs `[PROPOSITION]` : purement visuels, aucun blocage (la seule barrière physique est le bouclier, SPEC §5) | — |
| POI | Emplacements d'épaves anciennes (scénarisés par la position seulement) | Épaves vivantes issues des morts IA/joueur (10 min, SPEC §6) |
| Économie | Prix de référence par zone | Oscillation ± selon offre/demande locale (`06 §4`) |

---

## 3. Peuplement : la promesse « rencontres éparses mais fréquentes »

`SPEC §2.1` pose la conséquence de design : l'exploration est vaste, les rencontres sont **éparses mais fréquentes** à cause du nombre d'IA.

### 3.1 Calcul de fréquence de rencontre

Hypothèses : joueur en mouvement à 90 px/s, rayon de détection minimap moyen 1 800 px (`09 §3`), 120 IA réparties sur 196 Mpx².

- Densité : 120 / 196 000 000 = 0,61 IA par Mpx².
- Bande de détection balayée : 2 × 1 800 × 90 = 324 000 px²/s.
- IA « vues » par seconde en transit : 324 000 × 0,61/10⁶ ≈ **0,20 IA/s** → **une nouvelle signature toutes les ~5 s** en transit.

**Calibration cible :** « une rencontre à portée de radar toutes les 10–30 s en zone peuplée, toutes les 1–3 min en zone vide ». Cet intervalle est un KPI de playtest (`15 §5`) ; il se règle par la densité IA par zone (table 2.1), pas par la taille de la map.

### 3.2 Distribution des rôles IA dans l'espace

Les rôles IA (`10 §3`) sont répartis pour créer un écosystème visible :

| Rôle | Part | Présence dominante | Comportement observable |
|---|---|---|---|
| Marchands | 33 % | Zones 1, 3, 5, 7, 11 | Voyages station à station, fuite si menace |
| Pillards | 22 % | Zones 2, 4, 6, 8 | Chasse des signatures faibles, siphonage d'épaves |
| Chasseurs de primes | 17 % | Zones 5, 6, 10 | Ciblent les pillards et les grosses signatures |
| Explorateurs | 13 % | Zones 9, 12, bordures | Trajets longs, fuites rapides |
| Transporteurs lourds | 10 % | Zones 5, 7, 11 | Lents, gros réservoirs, escortes ponctuelles |
| Anarchistes/batailleurs | 5 % | Zones 6, 8 | Engagent tout ce qui est plus faible |

---

## 4. Génération et fabrication du monde `[PROPOSITION]`

`SPEC §2` n'impose ni monde procédural ni monde entièrement fait main. Trois options :

| Option | Description | Avantages | Inconvénients |
|---|---|---|---|
| A. 100 % fait main | 12 zones dessinées à la main | Contrôle artistique total | Coût élevé, rejouabilité visuelle limitée |
| B. 100 % procédural | Zones générées par seed | Rejouabilité | Perte du lore de zones (Sillage du Colosse…) |
| C. **Hybride (recommandée)** | **Stations et POI majeurs fait main ; garnitures (petits astéroïdes, débris, variation de fond) procédurales par seed fixe** | Contrôle où ça compte, variabilité gratuite ailleurs | Petit outil de placement à faire |

**Recommandation : option C.** Le seed des garnitures est **fixe par sauvegarde** pour que « ce que le joueur a vu » reste vrai (cohérence avec le pilier « distances comptent » : les lieux appris doivent rester).

### 4.1 Règles de placement procédural (garnitures)

- Densité de garnitures : 1 élément / 20 000 px² en zone « débris », 1 / 200 000 px² ailleurs.
- Distance minimale entre deux garnitures : 120 px ; avec les stations : 600 px.
- Aucune garniture ne peut masquer un blip minimap : les garnitures sont **hors couche radar**, purement visuelles.

### 4.2 Bordures de la map

- Comportement : **mur doux** — au-delà de la bordure, une force de rappel progressive + un message environnemental (« signal de bord : rien au-delà »). Pas de wrap, pas de téléport.
- Rationale : la bordure doit être une expérience (le « Cap du Monde »), pas une limite technique visible.

---

## 5. Collisions et physiques du monde

| Objet | Solide ? | Détail |
|---|---|---|
| Autres vaisseaux | Oui | Collision = séparation physique ; mais un **bouclier actif** empêche le passage (`SPEC §5`), y compris le corps-à-corps |
| Stations | Oui (coque) | Accostage aux anneaux ; zones d'interdiction de tir à 300 px `[PROPOSITION]` (les guns se coupent, pas de répression — cohérent « pas de loi scriptée », la dissuasion est spatiale) |
| Épaves | Oui | Percables (SPEC §5–6), immobiles |
| Astéroïdes/débris décoratifs | Non | Purement visuels (option retenue §4) — simplicité top-down et lisibilité (SPEC §9) |

---

## 6. Le temps et le monde persistant

| Paramètre | Valeur `[RECOMMANDÉ]` | Justification |
|---|---|---|
| Monde en pause hors session ? | **Non — le monde tourne en léger** (simulation allégée à 1 Hz hors écran, voir `14 §6`) | Renforce « le monde vit sans toi » (Pilier 4) ; les épaves de 10 min ont un cycle continu |
| Oscillation des prix | Période 10–40 min selon zone (`06 §4`) | Crée des fenêtres d'opportunité en session |
| Durée de vie d'une épave | 10 min exactement (SPEC §6) | Constante non négociable |
| Respawn IA | 60–180 s après mort, hors écran (SPEC §2.2, `10 §4`) | Maintient >100 IA en permanence |

---

## 7. KPI du monde (à instrumenter dès le MVP)

| KPI | Cible |
|---|---|
| IA simultanées | ≥ 120 (SPEC §2.2), budget perf `14 §6` |
| Temps moyen entre 2 rencontres détectables en transit | 10–30 s (zone peuplée) |
| % de la map visitée par un joueur à 10 h | 15–25 % (l'échelle doit tenir) |
| Épaves actives simultanées (monde entier) | 8–25 |
| Batailles IA-IA simultanées | 1–4 |
| Écart de prix fuel entre deux zones à un instant t | 10–120 % (vivant mais arbitrable) |
