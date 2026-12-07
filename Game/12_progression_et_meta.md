# 12 — Progression et méta

> Source : `SPEC §8` (aucun objectif imposé, sandbox émergent), `SPEC §1` (systèmes, pas de campagne), `SPEC §3.8` (échelle de prix comme horizon).

---

## 1. Philosophie de progression

Il n'existe **aucun arbre de progression, aucun niveau, aucune compétence, aucun déblocage**. La progression est **matérielle et économique** : le joueur est « plus avancé » parce que son vaisseau vaut plus, vole mieux, et que sa bibliothèque de builds s'étoffe. L'échelle des prix (0,50 $ → centaines de milliards, `SPEC §3.8`) EST la courbe de progression — elle est si large qu'elle constitue un horizon de centaines d'heures sans plafond artificiel.

| Non-objectif | Raison |
|---|---|
| XP, niveaux | Prescrit un « bon » usage du temps (contredit Pilier 2) |
| Skills à débloquer | La compétence du joueur est dans le build et le pilotage, pas dans un arbre |
| Quêtes/contrats | Objectifs imposés — interdits (`SPEC §1, §8`) |
| Craft/ressources à collecter | Hors specs (économie = achat/vente/vol, `06 §5.6`) |

---

## 2. Les quatre capitaux du joueur

### 2.1 Richesse liquide (le portefeuille)

| Aspect | Détail |
|---|---|
| Nature | `$` unique |
| Départ | 10 $ (`SPEC §3.1`) |
| Puits naturels | −30 % revente (`06 §3.2`), fuel premium, pertes en combat |
| plafond | Aucun (l'échelle des prix garantit des dépenses à tout niveau) |

### 2.2 Valeur matérielle (le vaisseau actif)

- Valeur = Σ prix catalogue des modules + valeur du fuel embarqué (`06 §2.2`).
- **Risque intégral** : tout se perd à la mort sauf le portefeuille et les recettes (`08 §3`). C'est le principal ressort de tension du jeu — et la raison pour laquelle la richesse liquide et la valeur matérielle doivent rester **du même ordre de grandeur** pour un joueur équilibré (KPI : aucune des deux > 80 % du patrimoine total chez les joueurs réguliers).

### 2.3 Collection de builds (les recettes)

- Les builds sauvegardés (`04 §7`) sont **le capital non périssable** : la mort ne les touche jamais.
- Une collection mûre (10–100 recettes couvrant les rôles) est la vraie « fin de jeu » du Constructeur : pouvoir **rematérialiser** n'importe quel rôle en station, moyennant finance (`04 §7.3`).
- `[PROPOSITION]` Partage : export/import JSON de builds (déjà prévu, `04 §7.1`) + un « registre public » in-game optionnel. Recommandé : export/import seulement au MVP, registre en post-MVP.

### 2.4 Information (la connaissance du monde)

| Capital info | Comment il se constitue |
|---|---|
| Carte mentale des zones, prix, danger | Exploration (aucune carte « révélée » automatique : la map globale montre les stations connues + les repères posés par Balises, `05 §3.9`) |
| Indices de prix des autres zones | Voyages + « nouvelles » des IA (`11 §5`) |
| Répertoire des builds IA et de leurs faiblesses | Rencontres et combats (métaknowledge du joueur, pas un système) |
| Timing des oscillations | Observation répétée (`06 §4.2`) |

Ce capital **n'est jamais perdu** à la mort — c'est le progrès le plus durable du jeu.

---

## 3. Courbes de progression par profil

| Profil | Courbe type | Palier « satisfait » | Ce qui le retient |
|---|---|---|---|
| Pirate | 10 $ → 1 000 $ en ~5 h (micro-pillages) → 100 k$ en ~30 h | E3 : raid sur cargo lourd | La taille des proies croît avec sa puissance ET sa propre exposition |
| Marchand | 10 $ → 500 $ en ~8 h (marges F1) → 1 M$ en ~40 h | E4 : traversées premium | Les indices oscillants renouvellent les itinéraires rentables |
| Constructeur | 10 $ → 5 builds variés en ~15 h | Collection couvrant tous les rôles | L'échelle T0→T7 offre 8 « générations » de re-design |
| Explorateur | Progression spatiale : 25 % de la map à 20 h | Cap du Monde atteint | Les zones vides gardent des surprises (émergences `02 §4.3`) |
| Tycoon | Compounding de tous les profils | Léviathan ~235 Md$ (`06 §2.3`) | La courbe exponentielle des prix |

---

## 4. Réputation `[PROPOSITION]`

**Option, non requise par les specs.** Les specs ne mentionnent aucune réputation ; toute mécanique de réputation est un **risque de prescription** (contredit Pilier 2 si elle verrouille du contenu). Deux variantes :

| Variante | Description | Analyse |
|---|---|---|
| A. **Aucune réputation (recommandée au MVP)** | Les IA jugent uniquement le comportement **en cours** (signature, position, actes visibles) | Fidèle aux specs ; chaque rencontre est « sans passé » ; simplicité |
| B. Mémoire locale courte | Grudge IA de 10–20 min contre un agresseur identifié (`10 §3.3.4`) | Crée des suites personnelles (vengeance, fuite) sans verrouiller de contenu |
| C. Réputation de rôle persistante | Les stations refusent de vendre aux pillards notoires | ❌ Rejetée : verrouille du contenu (Pilier 2), pénalise le rôle pirate pourtant explicitement promu par les specs (`SPEC §4`) |

**Recommandation : A au MVP, B en alpha.** C est incompatible avec l'esprit du jeu.

---

## 5. Fin de partie et rejouabilité

- **Pas de fin.** Aucun écran de victoire. Le « endgame » naturel = Léviathan + collection de builds + maîtrise des zones extrêmes (`02 §4.1` échelon E5).
- **Rejouabilité** vient du monde vivant (120 IA, oscillations économiques, émergences) et de la liberté de rôle : un joueur peut **changer de vie** à tout moment en rematérialisant un autre build (`04 §7.3`) — le même « personnage » peut être marchand lundi et pillard mardi.
- **Nouvelle partie +** `[PROPOSITION]` : seeds de départ différents (zone de spawn, indices initiaux) — le monde étant hybride fait main/procédural (`03 §4`), la variabilité vient des états, pas de la géographie.

---

## 6. Méta hors-jeu `[PROPOSITION]`

| Élément | Recommandation |
|---|---|
| Succès plateforme | Uniquement hors-jeu, désactivables, **jamais d'objectif in-game** (`02 §6`) |
| Partage de builds | Export/import JSON (`04 §7.1`) ; galerie communautaire post-MVP |
| Statistiques de session | Facture de session (« gains : 1 240 $ · pertes : 610 $ · fuel volé : 3 800 UF ») affichée en fin de session — renforce « tout se chiffre » |
| Classements | ❌ Aucun (un classement prescrit une méta unique, contredit « le joueur fait ce qu'il veut ») |
