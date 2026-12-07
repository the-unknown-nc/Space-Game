# 08 — Mort, respawn, vol et disparition

> Source : `SPEC §6` (vaisseau sans cœur immobile ; 10 minutes sur place puis disparition ; pendant ces 10 minutes on peut casser sa coque pour voler son essence/fuel ; pour les IA : mort = respawn avec un vaisseau pré-créé), `SPEC §2.2`, `SPEC §5` (perçage, réservoir, cœur).

---

## 1. Définition de la mort

Un vaisseau **meurt** quand son **dernier cœur** est détruit (`SPEC §5` : « sans cœur, le vaisseau est détruit/immobile »).

```
est_mort = (nb_cœurs_actifs == 0)
```

À la mort :
1. Tous les systèmes actifs s'éteignent (boucliers, guns, radar, brouilleurs) — l'épave est inerte (`07 §9`).
2. Le vaisseau **ne bouge plus** : vitesse 0, dérive nulle. Il devient un décor interactif.
3. Un **compte à rebours de 10:00** démarre, visible par tous à portée de détection (`11 §2`).
4. À 0:00 → **disparition totale** (modules et fuel restants, sans exception).

**Ce qui n'est PAS la mort :**
- Un vaisseau immobilisé autrement (plus de fuel) n'est pas mort : il peut être remorqué (`05 §3.9` Tracteurs) ou ravitaillé (Pompes de transfert).
- Un vaisseau à cœurs multiples partiellement détruits est vivant, plus lent et moins visible (`07 §5`).

---

## 2. La fenêtre des 10 minutes (SPEC §6)

### 2.1 Règles exactes

| Règle | Valeur | Source |
|---|---|---|
| Durée | **10:00** exactement, par vaisseau | SPEC §6 |
| Pillable pendant la fenêtre | Oui : perçage de coque + siphonage du fuel (SPEC §6) | |
| Modules récupérables ? | **Non** — voir §3 `[PROPOSITION]` | |
| Visible par tous | Oui : le blip de l'épave reste affiché selon ses cœurs restants… **détruits**. `[RECOMMANDÉ]` : une épave affiche un blip **gris moyen fixe** avec icône d'épave, indépendant de sa signature passée (les cœurs morts n'émettent plus) — précision en `09 §6`. | |
| Compteur | Affiché sur l'épave elle-même (texte flottant « 07:41 ») | |

### 2.2 Dynamique de la fenêtre (l'horloge comme mécanique)

| Phase | Temps | Comportement type du monde |
|---|---|---|
| **Pillage primaire** | 10:00 → 6:00 | Le tueur siphonne ; les charognards IA convergent (arrivée type : < 90 s, `10 §5`) |
| **Charognage** | 6:00 → 2:00 | Pillards opportunistes, pillage des brèches ouvertes par d'autres |
| **Récupération finale** | 2:00 → 0:00 | Derniers siphons rapides ; les prudents sont partis (zone Vide de plus en plus fréquentée par des curieux) |
| **Disparition** | 0:00 | Fade-out 2 s, disparition totale |

**Design intent :** les 10 minutes créent une **course** dont le joueur peut être à la fois le proie, le tueur, le charognard ou le témoin. La fenêtre est **globalement visible** (le blip d'épave est un aimant, `02 §1`) : piller une épave, c'est piller **devant témoin**.

### 2.3 Ce que le mort « perd »

| Actif | Destination à la mort |
|---|---|
| Fuel embarqué | Reste dans les réservoirs → volable pendant 10 min → détruit à 0:00 (sauf explosion antérieure) |
| Modules | Détruits avec l'épave (§3) |
| Builds sauvegardés (recettes) | **Conservés** (le joueur ne perd jamais ses recettes, `04 §7`) |
| Monnaie | Conservée (le portefeuille n'est pas sur le vaisseau) |

---

## 3. Loot : ce qui se vole et ce qui ne se vole pas `[PROPOSITION]`

Les specs mentionnent **uniquement le vol d'essence/fuel** (`SPEC §5, §6`). Options pour les modules :

| Option | Description | Analyse |
|---|---|---|
| A. **Fuel uniquement (recommandée)** | Seul le fuel est transférable d'une épave | Fidèle à la lettre des specs ; simple ; la valeur des modules est déjà « capturée » économiquement (le tueur économise une future vente) ; évite la farm d'épaves |
| B. Modules arrachables | Démonter des modules de l'épave pendant la fenêtre | Contredit l'esprit « on peut casser sa coque **pour voler son essence** » (SPEC §6) ; crée une farm d'épaves riche |
| C. Modules à fraction | Arracher 1 module par vaisseau, au hasard | RNG non nécessaire (pas de rareté de toute façon) |

**Recommandation : option A.** Le pillage est une **pompe à fuel**, pas un distributeur de modules. Les modules ne circulent que par achat/vente (−30 %, `06 §3`), ce qui garde l'économie lisible et l'anti-exploit simple.

---

## 4. Respawn des IA : vaisseaux pré-créés (SPEC §2.2, §6)

`SPEC §2.2` : « À la mort d'une IA, elle réapparaît avec un vaisseau pré-créé (elle ne construit pas module par module comme le joueur). »

### 4.1 Mécanique

| Paramètre | Valeur `[RECOMMANDÉ]` |
|---|---|
| Délai de respawn | 60–180 s après la mort |
| Lieu | Point de respawn de la zone (hors écran de tout joueur, si possible) |
| Vaisseau | Tiré d'une **bibliothèque de builds pré-créés** par rôle et tier de zone (`10 §4`) — l'IA « achète » ce build à son prix catalogue (flot monétaire simulé, `10 §6`) |
| Identité | Nouvelle « personne » (nouveau nom, nouveau blip) ou continuation `[PROPOSITION]` : continuation d'identité pour la lisibilité du monde (le même marchand revient) — recommandé |
| Nombre | Le peuplement de la zone est **restauré** : jamais moins de 120 IA simultanées (SPEC §2.2) |

### 4.2 Bibliothèque de builds pré-créés

- ~120 builds pré-créés couvrant : rôle (marchand, pillard, chasseur…) × tier de zone (T0–T7) × variantes (2–3 par case).
- Chaque build est un JSON de modules identiques au format joueur (`16 §4.2`) — les IA utilisent **exactement les mêmes modules et stats** que le joueur (équité de simulation, Pilier 4).
- Les builds IA sont **balanceables comme des données** : modifier un JSON change tout le monde au respawn suivant.

### 4.3 Conséquence économique

Chaque respawn IA **injecte** la valeur du build pré-créé dans le monde (les IA « achètent » leur vaisseau) et chaque mort IA **détruit** cette valeur — sauf le fuel, que le pillage récupère. Le système est un **tapis roulant de valeur** qui alimente la boucle pirate du joueur sans intervention de design (`06 §5.5`).

---

## 5. Le joueur mort : que se passe-t-il ? `[PROPOSITION]`

Les specs couvrent la mort des **vaisseaux** (fenêtre 10 min) et le respawn des **IA**. Le respawn du **joueur** n'est pas spécifié. Options :

| Option | Description | Avantages | Inconvénients |
|---|---|---|---|
| A. Roguelike total | Mort définitive, nouveau départ à 10 $ | Tension maximale | Brutal ; contredit le fun de collection de builds (`12 §3`) ; l'échelle des centaines de milliards rend la perte totale décourageante en fin de course |
| B. Respawn « assurance » | Repart dans un **vaisseau de secours pré-créé** (équivalent « La Mule », `04 §6.1`) à la dernière station visitée ; builds sauvegardés conservés ; portefeuille conservé | Le joueur perd son **vaisseau** (sa vraie valeur), pas sa progression ; cohérent avec le fait que les IA elles-mêmes respawnent pré-créées | Peut rendre la mort « gratuite » si le vaisseau de secours est trop bon |
| C. Respawn sur l'épave | Réapparaître près de son épave pendant la fenêtre | Original | Invite au ping-pong de vengeance ; complique la lecture de la minimap |

**Recommandation : option B**, avec garde-fous :
- Le vaisseau de secours est **non personnalisable** (fixe, sans cargo) et coûte « 0 $ » une fois par mort ; en **reprendre un second dans les 30 minutes** coûte 250 $ (dissuasion du suicide tactique).
- Le joueur mort **regarde sa propre épave pillée** s'il veut (spectateur libre pendant la fenêtre) — renforce « la mort nourrit la boucle » (Pilier 5) et l'apprentissage.
- Aucune pénalité de monnaie : la perte est **matérielle** (le vaisseau + le fuel embarqué, souvent la majorité de la valeur, `06 §2.3`).

**Chronologie joueur mort :**

```
Dernier cœur détruit
 → Écran de transition 3 s (« Vaisseau perdu ») → spectateur libre sur l'épave
 → Fenêtre 10 min (il peut re-vivre son pillage en direct)
 → À tout moment : bouton « Reprendre la route » → station de secours, La Mule
 → L'épave disparaît à 10:00 (SPEC §6)
```

---

## 6. Vol d'essence : détail opérationnel (liens)

- Conditions et débits : `07 §4.4`.
- Perçage de coque (vivant ou épave) : `07 §4.2`.
- Revente du fuel volé à −30 % : `06 §5.5`.
- Tactiques du pillard et contre-tactiques : `07 §8`, `09 §5`.

---

## 7. Cas limites de mort et disparition

| Cas | Règle |
|---|---|
| Épave percée en brèche totale (plus de tuiles) | Le fuel restant est exposé : siphonage direct sans brèche supplémentaire |
| Explosion de réservoir dans une épave | Consomme 50 % du contenu du réservoir touché (`07 §4.5`) ; les autres réservoirs restent |
| Deux pillards sur la même épave | Le siphonage est **au premier arrivé** par réservoir (verrou par réservoir pendant le siphon) ; le duel entre pillards est légal et fréquent |
| Le propriétaire (joueur) veut siphonner sa propre épave ? | Impossible : il est mort (spectateur). Les IA propriétaires sont mortes de même. Le fuel d'une épave est **à tous** |
| Épave dans une zone d'interdiction de tir (300 px station, `03 §5`) | Pillable (le pillage n'est pas un tir) ; les tirs y sont bloqués — les épaves près des stations sont pillables mais non défendables par les armes |
| Épave avec modules encore en feu (projectiles en vol) | Les projectiles finissent leur vie, peuvent créer des brèches posthumes |
| Mort simultanée de 2 vaisseaux (explosion croisée) | Deux fenêtres indépendantes, deux blips |
| Épave hors de la map (bordure) | Force de rappel s'applique aussi aux épaves ; une épave ne peut pas fuir la fenêtre en glissant hors map |
| Compteur et sauvegarde | Le compte à rebours est en temps de simulation continu (le monde tourne en léger hors session, `03 §6`) — une épave entamée hors de votre présence peut être vide à votre retour. `[RECOMMANDÉ]` : c'est voulu (monde vivant) |
| Joueur en workshop au moment de sa mort | Impossible : le workshop n'existe qu'en station, et un vaisseau amarré en station peut-il être attaqué ? Non (`03 §5`) — mais il peut être **pillé à l'amarrage** si son anneau est couvert par une bulle ennemie (rare, voir `07 §8`) |
