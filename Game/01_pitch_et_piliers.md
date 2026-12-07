# 01 — Pitch et piliers de design

> Source : `SPEC §1` (vision générale), `SPEC §8` (objectif joueur), `SPEC §9` (style).

---

## 1. Pitch

**THE UNKNOWN NC** est un **sandbox spatial en pixel art**. Le joueur commence avec **10 $** dans la poche, construit son vaisseau **module par module** sur une grille de pixels, et est lâché dans un **monde immense et vivant** peuplé de **plus de 100 IA autonomes** qui commercent, pillent et se battent **entre elles**, que le joueur soit présent ou non.

Il n'y a **aucun objectif imposé, aucune campagne, aucun « but de jeu » affiché**. Le jeu fournit des **systèmes profonds et interconnectés** — construction, économie, combat, radar, vol de carburant — et c'est le joueur qui écrit sa propre histoire : **marchand, pilleur, constructeur, explorateur, chasseur**.

> **Une phrase :** « Un vaisseau à 10 $, une galaxie de 100+ IA en guerre froide permanente, et zéro consigne : la seule limite est ta coque. »

### 1.1 Le pitch en trois systèmes

| Système | Ce qu'il apporte | La phrase du joueur |
|---|---|---|
| **Construction modulaire (grille pixel)** | Expression personnelle, trade-offs permanents, valeur économique tangible | « *Ce vaisseau, c'est MOI. Chaque module est un choix payé.* » |
| **Monde vivant (100+ IA en conflit)** | Vie, danger, opportunités, spectacles (batailles IA-IA), économie animée | « *J'ai vu deux pillards IA démembrer un marchand à 3 km. J'ai attendu, puis j'ai siphonné l'épave.* » |
| **Économie totale (0,50 $ → centaines de milliards)** | Progression par la richesse, risque/récompense, boucle pirate légitime | « *J'ai commencé avec un gun à 10 $. Je vise un Léviathan à 300 milliards.* » |

### 1.2 Éléments différenciants

1. **La mort est une mécanique, pas une punition** : un vaisseau tué reste **10 minutes** sur la carte, coque perçable, essence siphonable (SPEC §6). Tuer quelqu'un ouvre un buffet, pas un écran de fin.
2. **La signature radar est un choix de build**, pas un attribut de furtivité acheté : **plus de cœurs = plus de visibilité** (SPEC §7). Un monstre de guerre de 8 cœurs se voit de très loin ; un intercepteur mono-cœur brouillé est un fantôme gris foncé.
3. **Pas de rareté, pas de loot RNG, pas d'usure** (SPEC §3.6) : tout est transparent, tout se chiffre, tout s'achète et se revend à −30 %. L'économie est lisible comme une facture.
4. **Le monde n'attend pas le joueur** : les IA se battent entre elles en permanence (SPEC §2.2). Le joueur peut passer 20 minutes à observer une bataille de flottes sans tirer un coup de feu.
5. **L'échelle vertigineuse** : un vaisseau démesuré ne couvre que **0,5 % de la map** (SPEC §2.1). L'échelle des prix (0,50 $ → centaines de milliards, SPEC §3.8) donne un horizon de progression de centaines d'heures sans plafond artificiel.

---

## 2. Piliers de design

Chaque pilier est une **règle d'arbitrage** : toute feature candidate qui contredit un pilier est rejetée ou repensée.

### Pilier 1 — « Le vaisseau EST le joueur »

- Le vaisseau est l'avatar unique : pas de personnage, pas de base terrestre. Tout ce que le joueur possède tient dans sa coque.
- **Conséquence positive :** chaque module posé est une décision identitaire (le cargo lent et blindé, l'aiguillon rapide et nu, la forteresse à boucliers).
- **Conséquence de design :** la construction (fichier `04`) doit être **rapide à tester, chère à perfectionner**. Le workshop sauvegarde des builds ; un changement de build est une décision économique (revendre à −30 %, SPEC §4).
- **Test de pilier :** *« Est-ce que ce choix de module se lit sur le vaisseau et change la façon de jouer en 60 secondes ? »*

### Pilier 2 — « Des systèmes, pas une campagne »

- Zéro objectif imposé, zéro quête scriptée, zéro « tuer 10 ennemis » (SPEC §1, §8).
- Le contenu = **règles + monde + IA**. La variété vient de l'émergence : 120 IA qui se disputent le même espace créent des situations non écrites.
- **Test de pilier :** *« Cette feature crée-t-elle une possibilité, ou prescrit-elle un comportement ? »* Une possibilité passe ; une prescription est rejetée.

### Pilier 3 — « Tout se chiffre »

- Aucune stat cachée, aucune rareté, aucune usure, aucune durabilité (SPEC §3.6). Un module = **prix + fonction + filtres**.
- Le joueur doit pouvoir estimer : « ce vaisseau vaut X $, ces modules se revendent à 0,7 × X, ce voyage coûte Y UF de fuel ».
- **Test de pilier :** *« Un joueur peut-il calculer le résultat d'une transaction ou d'un affrontement avant de le tenter (avec incertitude tactique, pas d'incertitude de règles) ? »*

### Pilier 4 — « Le monde vit sans toi »

- 100+ IA en permanence, batailles IA-IA, respawn pré-créé (SPEC §2.2, §6).
- Le joueur est **un prédateur parmi d'autres**, pas le centre du monde. Les IA n'ont pas de jauge de haine scriptée contre lui ; elles le jugent comme elles se jugent entre elles (comportement, signature, cargaison).
- **Test de pilier :** *« Si le joueur quitte le jeu 2 heures, le monde a-t-il changé ? »* (Réponse cible : oui — prix, positions, épaves, équilibre des factions économiques.)

### Pilier 5 — « La mort nourrit la boucle »

- Vaisseau sans cœur = immobile, **10 min** pillable, puis disparition (SPEC §6).
- La mort d'un vaisseau génère de la valeur pour quelqu'un (attaquant, charognard, marché via le fuel récupéré). Aucune valeur ne « disparaît » sans passer par les mains d'un autre acteur.
- **Test de pilier :** *« La destruction d'un vaisseau crée-t-elle une opportunité pour au moins deux profils de joueurs/IA différents ? »*

### Pilier 6 — « Pixel art lisible avant tout »

- Rendu top-down 2D à grille (recommandation des specs, SPEC §9). Chaque module doit être identifiable à sa silhouette et sa couleur de catégorie à n'importe quel zoom de combat.
- **Test de pilier :** *« À 100 % de zoom combat, un joueur identifie-t-il le type de module qui le menace en < 0,5 s ? »*

---

## 3. Fantasy joueur

### 3.1 Fantasmes cibles (par profil)

| Profil | Fantasy | Boucle préférée | Systèmes mis en avant |
|---|---|---|---|
| **Le Constructeur** | « J'ai dessiné un monstre et il vole » | Workshop → tester → optimiser → exposer | `04`, `05`, `13` |
| **Le Marchand** | « J'ai acheté du fuel à 0,01 $/UF et je l'ai vendu là où personne n'en a » | Itinéraires, marges, convois | `06`, `03`, `09` |
| **Le Pilleur** | « J'ai percé la coque d'une épave et tout siphonné avant l'arrivée du propriétaire » | Filature, perçage, siphonage, fuite | `07 §4`, `08 §2`, `09` |
| **Le Chasseur** | « Ma signature de 1 cœur m'a rendu invisible jusqu'à 200 px de la cible » | Chasse, duel, dépouillement | `07`, `09`, `10` |
| **L'Explorateur** | « Personne n'est jamais allé dans ce quadrant » | Voyages longs, découvertes, cartographie | `03`, `09`, `12` |
| **Le Tycoon** | « Mon vaisseau vaut 200 milliards » | Accumulation, flotte de builds sauvegardés, collection | `06`, `12`, `04` |

### 3.2 Anti-fantasmes (ce que le jeu refuse délibérément)

| Anti-fantasm | Pourquoi refusé | Pilier violé |
|---|---|---|
| « Je monte en niveau et débloque des skills » | Pas de progression de personnage : la progression EST le vaisseau et le portefeuille | P2, P3 |
| « Je farm un boss qui drope un objet légendaire » | Pas de rareté, pas de loot RNG (SPEC §3.6) | P3 |
| « Le jeu me dit quoi faire ensuite » | Aucun objectif imposé (SPEC §1, §8) | P2 |
| « Je suis l'élu, le monde tourne autour de moi » | 120 IA égales en droits devant les systèmes | P4 |
| « Mes modules s'usent, je répare en boucle » | Pas d'usure ni de durabilité (SPEC §3.6) | P3 |

---

## 4. Références et positionnement

> Les références ci-dessous servent de **vocabulaire commun d'équipe** ; aucune n'est copiée mécaniquement.

| Référence | Ce qu'on en prend | Ce qu'on laisse |
|---|---|---|
| **Starmancer / ships-builder pixel top-down** | Lisibilité des modules en top-down à grille | Gestion de station, colonnes |
| **Space Engineers (esprit)** | Le vaisseau comme vrai objet physique pillable (perçage, siphonage) | Voxel 3D, complexité physique |
| **EVE Online (esprit)** | Économie pilotée par les pertes, la mort qui nourrit le marché | Corporations, skill-tree,Clients massivement multi |
| **FTL (esprit)** | Modules avec rôles clairs lisibles en un coup d'œil | Roguelike, campagne par runs |
| **Terraria / Starbound (esprit)** | Joie de la grille pixel et de la construction modulaire | Minage/artisanat de blocs |
| **Elite Dangerous (esprit)** | « Distances comptent », voyages qui coûtent du carburant | Réalismes de pilotage 6DoF |
| **Noita (esprit)** | Émergence par combinaison de modules aux effets simples | Simulation par pixel physique |

### 4.1 Positionnement marché (une ligne)

*Un sandbox de construction spatiale où l'économie, la mort et le radar sont trois facettes du même système de risque — jouable en sessions de 20 minutes comme en marathons de 6 heures.*

---

## 5. Expérience cible : la première heure

Scénario de référence validé contre les specs (à transformer en playtest script, voir `15 §4`) :

| Min. | Événement | Système démontré | Spec |
|---|---|---|---|
| 0 | Le joueur apparaît en station avec **10 $** et le workshop s'ouvre sur un build « Éclaireur » pré-suggéré (cœur 4 $ + réservoir 2 $ + gun « Piqûre » 2 $ + 100 UF de fuel à 0,02 $/UF). | Construction, économie | §3.1, §3.8 |
| 3 | Premier vol : la minimap (haut-droite, fond noir) affiche son propre blip **gris clair** (1 cœur) et 4–6 blips IA autour. | Radar, signature | §7 |
| 6 | Le joueur aperçoit à moyenne portée une bataille IA-IA : un pillard IA perce la coque d'un marchand IA. Le marchand meurt ; l'épave clignote « sans cœur — 9:41 ». | Monde vivant, mort | §2.2, §6 |
| 12 | Le joueur tente son premier siphonage sur une épave IA : +180 UF, revente en station à −30 % du marché. Premier capital : ~15 $. | Boucle pirate | §4, §6 |
| 25 | Le joueur achète un 2ᵉ module d'énergie, upgrade son gun (prédictif, 25 $), se fait intercepter par un pillard IA et découvre les boucliers… par leur absence sur son propre vaisseau. | Combat, risque | §5 |
| 45 | Le joueur sauvegarde son premier build « V1 » au workshop et achète le plan d'un 2ᵉ cœur : sa signature passera de gris foncé à gris moyen. Trade-off vitesse/visibilité vécu. | Construction, radar | §3.1, §7 |
| 60 | Aucun écran d'objectif n'est jamais apparu. Le joueur formule lui-même son but (« je veux piller le gros cargo blindé que j'ai vu »). | Absence d'objectif | §1, §8 |

**Critère de réussite du test :** à H+1, le joueur sait (a) construire, (b) évaluer un prix, (c) lire la minimap, (d) avoir un projet personnel. Aucune tolérance sur (d).
