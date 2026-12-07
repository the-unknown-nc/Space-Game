# 10 — IA du monde

> Source : `SPEC §2.2` (plus de 100 IA en permanence ; elles se battent entre elles ; le monde vit indépendamment du joueur ; à la mort d'une IA, respawn avec un vaisseau pré-créé), `SPEC §6` (mort IA), `SPEC §4` (économie alimentée par les IA).

---

## 1. Postulat

Les IA ne sont **pas des PNJ de quête** : ce sont **des joueurs autonomes** soumis aux mêmes systèmes (mêmes modules, mêmes prix, mêmes règles de mort — Pilier 4). Le joueur est l'un des 120+ acteurs. `SPEC §2.2` fixe deux obligations : **>100 IA en permanence** et **batailles IA-IA**.

---

## 2. Peuplement : le comptage exact

| Paramètre | Valeur cible |
|---|---|
| IA simultanées au lancement | **120** (marge au-dessus des « plus de 100 » requis) |
| Répartition par zone | Densités de `03 §2.1` (0,3–1,6 IA/Mpx²) |
| Répartition par rôle | Table §3 |
| Budget perf | `14 §6` (LOD, 10 Hz près / 1 Hz loin) |

Le compteur de peuplement est un **régulateur** : dès qu'une IA meurt, un respawn est programmé (60–180 s, `08 §4.1`) pour maintenir la population **≥ 120**. Aucune zone ne peut tomber à 0 IA (sauf Faille Silencieuse par design : min 1 patrouilleur).

---

## 3. Rôles et comportements

### 3.1 Les 6 rôles

| Rôle | Part | But propre | Comportements clés |
|---|---|---|---|
| **Marchand** | 33 % (40) | Marge commerciale | Itinéraires entre 2–4 stations selon les indices locaux ; fuit à la détection d'une menace plus forte ; achète des brouilleurs en zone chaude |
| **Pillard** | 22 % (26) | Fuel volé | Chasse les signatures faibles ou lentes ; siphonne les épaves ; s'enfuit devant les chasseurs ; tolère les « péages » (victimes qui paient, `07 §8`) |
| **Chasseur de primes** | 17 % (20) | Éliminer les pillards | Ciblage des pillards actifs ; privilégie les cœurs (TTK court, `07 §7`) ; patrouille les couloirs |
| **Explorateur** | 13 % (16) | Cartographier | Longs trajets, brouilleurs + radars ; fuit systématiquement ; rapporte « des nouvelles » = ses prix d'achat hors zone (flux économique diffus) |
| **Transporteur lourd** | 10 % (12) | Gros fret | Lents, gros réservoirs, escortes temporaires ; cibles de choix ; se réfugient en station quand menacés |
| **Batailleur** | 5 % (6) | Se battre | Engage tout ce qui semble plus faible ; n'abandonne jamais une poursuite sous 30 s |

### 3.2 Architecture comportementale

**Utility AI** (scoring) + **machines à états** courtes. Chaque IA évalue périodiquement (0,5–5 s selon LOD) des options et choisit le meilleur score :

```
score(option) = gain_attendu × proba_succès / coût_risque
```

| Option (ex. pillard) | gain_attendu | proba_succès | coût_risque |
|---|---|---|---|
| Chasser le blip gris clair lent | valeur fuel estimée | f(écart de puissance, distance) | signature de la proie (un gris clair = possible piège) |
| Siphonner l'épave ⧉ proche | fuel de l'épave × 0,7 (revente) | f(temps de siphon, témoins) | concurrence + chasseurs |
| Fuir | −(perte potentielle) | f(écart de vitesse) | fuel du voyage |
| Péage accepté | fuel offert par la victime | 1.0 | 0 (si la victime paie assez) |

### 3.3 Les 4 « désirs » universels

Toute IA, quel que soit son rôle, arbitre en permanence entre :

1. **Enrichissement** (trade, pillage, primes)
2. **Survie** (fuite, discrétion, station)
3. **Curiosité** (explorer une zone, vérifier une épave)
4. **Vengeance locale** `[PROPOSITION]` : mémoire courte (grudge) de 10–20 min contre le vaisseau qui vient de la piller — PAS une faction globale, jamais de « haine du joueur ». Recommandé : léger, pour créer des histoires personnelles lisibles.

**Garde-fou anti-persécution :** aucune IA ne peut cibler « le joueur » en tant que tel. Le ciblage se fait sur des attributs (signature, valeur estimée, comportement récent, zone). Un joueur discret, riche et passif n'attire rien.

---

## 4. Les vaisseaux IA pré-créés (SPEC §2.2)

### 4.1 Bibliothèque

| Axe | Valeurs |
|---|---|
| Builds | ~120 pré-créés (`08 §4.2`) |
| Rôles couverts | 6 rôles × 6 tiers × 2–3 variantes |
| Format | JSON identique au format de build joueur (`16 §4.2`) |
| Édition | Data-driven : un designer modifie le JSON, le monde change au respawn suivant |

### 4.2 Exemples de builds pré-créés (ancrages)

| Build | Rôle | Tier | Composition clé | Valeur |
|---|---|---|---|---|
| « Poussière-07 » | Marchand | T0 | Étincelle + Goutte + 8 coques + Piqûre | 12 $ |
| « Serpe-3 » | Pillard | T2 | Diesel stellaire + 2 Vobuleurs + Voile-1 + 2 Fûts | 480 $ |
| « Herse-9 » | Chasseur | T4 | Fusion + Rail Sombre + Aegis-9 + Œil-de-Faucon | 45 000 $ |
| « Colosse-VI » | Transporteur | T6 | 3 Singularités + 4 Citernes + Dômes Titan ×2 | 28 M$ (hors fuel) |
| « Vagabond-12 » | Explorateur | T3 | Turbine + Longue-Vue + Voile-3 + Citerne | 4 100 $ |

### 4.3 Pourquoi les IA ne construisent pas

`SPEC §2.2` le fixe comme règle de monde : les IA **achètent** des vaisseaux entiers (bibliothèque), le joueur **construit** module par module. Conséquences assumées :
- La variété des vaisseaux IA est **bornée** (120 builds) mais leurs **états** (dégâts, fuel, cargaison) varient continûment.
- Le joueur garde un avantage d'**optimisation fine** : son avantage compétitif face à 120 IA est la construction — c'est le cœur du fantasy Constructeur (`01 §3.1`).

---

## 5. Batailles IA-IA (SPEC §2.2)

### 5.1 Cadence visée

| Métrique | Cible |
|---|---|
| Batailles IA-IA simultanées (monde entier) | 1–4 |
| Bataille visible par un joueur en transit | 1 toutes les 3–8 min (couloirs : 1–2 min) |
| Taille typique | 1v1 à 3v3 ; jusqu'à 5 participants (cargo escorté vs 2 pillards + 1 chasseur) |

### 5.2 Scénarios types (émergents, non scriptés)

| Scénario | Chaîne |
|---|---|
| **Toll** | 2 pillards interceptent un transporteur → péage refusé → engagement → chasseur de prime arrive → melee à 4 |
| **Charognage en chaîne** | Duel pillard/chasseur → épave → 3 charognards convergent → duel entre charognards |
| **Convoi** | 3 marchands en file → 1 pillard furtif perce l'arrière-garde → escorte engage |
| **Piège de gris foncé** | Un « gris foncé » lent (pillard brouillé) attire un batailleur trop confiant |

### 5.3 Règles d'engagement IA (lisible par le joueur)

| Règle | Valeur |
|---|---|
| Rupture d'engagement | L'IA rompt si proba de survie < 25 % ou si le coût fuel > gain |
| Acharnement | Max 60 s de poursuite (sauf batailleur : 120 s) |
| Pillage post-combat | Le vainqueur siphonne si le ratio risque/temps le permet (2 pillards sur 3 siphonnent) |
| Témoins | Les IA à portée de détection intègrent la bataille dans leurs scores (certains convergent, d'autres s'écartent) |

---

## 6. Les IA face aux systèmes du joueur (équité de simulation)

| Système | Les IA… |
|---|---|
| Économie | Achètent/vendent aux mêmes prix (`06 §4.3`) ; leurs flux font bouger les indices |
| Radar/minimap | Lisent la même échelle de gris (`09 §2`) ; un pillard IA évite un gris clair |
| Combat | Mêmes formules de dégâts, même perçage, mêmes explosions (`07`) |
| Mort | Fenêtre 10 min identique, pillables (`08 §2`) |
| Respawn | Pré-créé, 60–180 s (`08 §4`) |
| Construction | **Ne construisent pas** (SPEC §2.2) |

---

## 7. Équilibrage de la population IA

| Levier | Effet | Utilisation |
|---|---|---|
| Densité par zone (`03 §2.1`) | Fréquence de rencontres | KPI « rencontre / 10–30 s » (`03 §3.1`) |
| Mix des rôles | Pression de pillage vs sécurité | Si pillage > 60 % des morts IA : réduire pillards de 5 pts |
| Tiers des builds par zone | Difficulté locale | Un starter en zone 11 doit fuir ; KPI : taux de survie starter à 10 min en zone 1 > 95 % |
| Agressivité (score de risque) | Tempérament | Playtest : « un marchand pacifique doit survivre à une heure de jeu 8 fois sur 10 » |
| Mémoire (grudge) | Vengeances | Désactivable par constante ; à tester en alpha |

### 7.1 KPI de l'écosystème (instrumentés)

| KPI | Cible |
|---|---|
| Taux de mort IA / heure / 100 IA | 4–10 (monde dangereux mais pas en effondrement) |
| Part des morts IA imputables au joueur | 10–30 % (les IA se tuent surtout entre elles, SPEC §2.2) |
| Fuel pillé par IA / heure | suffisant pour que 20 % du fuel en circulation passe par le pillage |
| Prix moyens des indices | écart inter-zones maintenu 10–120 % (`03 §7`) |

---

## 8. LOD d'IA et simulation hors écran

| Distance au joueur | Fréquence de décision | Combat | Physique |
|---|---|---|---|
| < 2 000 px | 5 Hz | Complet | Complète |
| 2 000–6 000 px | 1 Hz | Simplifiée (résolution par lots, `14 §6`) | Simplifiée |
| > 6 000 px | 0,2 Hz | Résolution abstraite (résolution d'engagement par tables de proba calibrées sur les mêmes formules) | Sans objet |

Les batailles abstraites hors écran utilisent les **mêmes tables de TTK** (`07 §6`) : le monde vu de loin obéit aux mêmes lois que celui vu de près (garantie de cohérence, testée par rejouabilité de scénarios, `14 §8`).

---

## 9. Cas limites IA

| Cas | Règle |
|---|---|
| Toutes les IA d'une zone mortes en < 5 min (carnage joueur) | Respawn accéléré (30–60 s) jusqu'à restauration du quota de zone |
| IA et joueur sur la même épave | Le siphonage est premier arrivé par réservoir (`08 §7`) ; les IA se retirent si un chasseur approche |
| IA vs station | Les IA n'attaquent jamais les stations (oasis, `04 §5.1`) |
| IA sans fuel | L'IA dérive et demande l'assistance `[PROPOSITION]` : émet un signal « en détresse » (blip clignotant) ; 30 % des IA proches répondent (aventure émergente : remorquer un marchand = paiement en fuel) |
| Joueur qui « farm » les respawns d'une zone | Le respawn se fait hors écran et à des points variables (12 points par zone) — le camping est inefficace |
| Épave IA pillée par IA puis par joueur dans la fenêtre | Ordre du siphonage strict ; aucune double dépense (verrou par réservoir) |
