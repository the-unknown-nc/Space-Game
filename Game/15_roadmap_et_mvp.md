# 15 — Roadmap et MVP

> Source : `SPEC §10` (GDD exhaustif) ; les jalons sont `[PROPOSITION]` (les specs ne fixent aucune contrainte de calendrier).

---

## 1. Définition du MVP jouable minimal

Le MVP doit **démontrer la boucle complète** : construire → voler → piller → mourir → respawn, dans un monde vivant — en taillant le contenu, jamais les systèmes.

### 1.1 Contenu MVP

| Axe | MVP | Jeu complet (rappel) |
|---|---|---|
| Map | **2 048 × 2 048 px** (1 zone « Berceau » + 1 zone « Ceinture ») | 14 000 × 14 000, 12 zones (`03 §2.1`) |
| IA | **14** (6 marchands, 4 pillards, 2 chasseurs, 2 transporteurs) | 120 (`10 §2`) |
| Modules | **45** (2 archétypes complets : guns 12, coque 6 ; + cœurs 4, réservoirs 6, boucliers 4, protections 4, radars 4, brouilleurs 2, énergie 3) | 1 200 (`05 §1.1`) |
| Stations | 2 (marché + chantier) | ~25 |
| Systèmes requis | Construction (workshop), vol, combat, boucliers, perçage, siphonage, mort 10 min, respawn IA pré-créé, minimap + signature + brouilleur, économie (fuel + −30 %), sauvegarde de builds | Tout |
| Hors MVP | Catalyseurs, leurres, tracteurs, purge de fuel, ateliers mobiles, réputation B, LOD abstrait des batailles IA | post-MVP |

### 1.2 Critère « MVP prêt » (playtest script)

Un nouveau joueur, sans explication :
1. construit un vaisseau avec 10 $ (`04 §6.1`) en < 5 min ;
2. repère une épave sur la minimap et siphonne du fuel en < 15 min ;
3. survit à une rencontre avec un pillard IA (combat ou fuite) ;
4. meurt une fois, respawn en vaisseau de secours (`08 §5`), et **rejoue immédiatement** ;
5. à la fin de la session (45 min), énonce **un projet personnel** (« je veux… »).

**Seuil de réussite : 4/5 joueurs.** Aucun écran d'objectif n'est apparu (checklist `11 §9.1`).

---

## 2. Jalons de production

| Jalon | Contenu | Durée indicative | Critère de sortie |
|---|---|---|---|
| **P0 — Prototype papier** | Fiches de modules, duel simulé sur table, formules validées (`05 §9`, `06 §2`) | 2 sem. | Le canon des specs joue équitablement contre « La Mule » |
| **P1 — Greybox jouable** | Grille + workshop + 12 modules + 1 vaisseau IA + mort 10 min. Carrés de couleur, aucun art | 4 sem. | Boucle construire→voler→tuer→piller fonctionne, fun mesurable (temps de session spontané > 30 min) |
| **M1 — Cœur système** | Combat complet (boucliers, perçage, explosions, cœurs), économie fuel + −30 %, minimap + signature + brouilleur, 20 IA LOD simple | 8 sem. | `15 §1.2` atteint avec greybox |
| **M2 — MVP jouable (vertical slice)** | Art pixel final pour 45 modules + 2 zones + 14 IA + 2 stations + compositeur de sprites + save/builds | 10 sem. | Démo externe de 45 min ; 80 % des testeurs rejouent volontairement |
| **M3 — Monde vivant** | 120 IA LOD complet, 12 zones, batailles IA-IA, économie oscillante, 400 modules, générateur + simulateur de balance en CI (`14 §5, §8`) | 16 sem. | KPI écosystème au vert (`10 §7.1`, `03 §7`) |
| **M4 — Contenu & équilibrage** | 1 200 modules, 120 builds IA pré-créés, onboarding sans objectif (`11 §6`), audio, accessibilité | 12 sem. | Balance : aucune méta > 35 % d'adoption ; échelle de prix vérifiée (`06 §2`) |
| **M5 — Bêta fermée** | Perf (pire cas `14 §6.3`), save robuste, localisation, marketing | 8 sem. | Crash-free 98 % ; retenue session > 2 h |
| **M6 — Lancement 1.0** | — | 4 sem. | — |

**Total indicatif : ~12 mois d'équipe (3–5 personnes) jusqu'au 1.0.** Les durées sont des repères de dimensionnement, pas des engagements.

---

## 3. Ordre des risques (quoi construire en premier)

| # | Risque | Test au plus tôt | Mitigation |
|---|---|---|---|
| 1 | **Le fun de la construction** (grille + trade-offs) est-il réel ? | P1 | Workshop très tôt ; itérations sur 12 modules seulement |
| 2 | **La fenêtre de 10 min** crée-t-elle la course espérée ? | P1 | Compteur + épaves IA ; observer les charognards |
| 3 | **L'échelle de prix 0,5 $ → 10¹¹ $** est-elle jouable sans inflation ? | M1–M3 (simulateur) | Générateur + CI de balance (`06 §7`) |
| 4 | **120 IA** tiennent-elles le budget perf ? | M1 (30 IA) → M3 (120) | LOD dès M1 ; test de charge en CI |
| 5 | **L'absence d'objectif** laisse-t-elle les joueurs sans direction ? | M2 (playtests externes) | Onboarding environnemental (`11 §6`) ; aimants (épaves, prix, batailles) |
| 6 | **La lisibilité pixel art** des 1 200 modules ? | M2 (compositeur) | Test de silhouette en nuances de gris (`13 §3.2`) |

---

## 4. Périmètre des phases de playtest

| Phase | Public | Ce qu'on mesure |
|---|---|---|
| P1 | Équipe | Fun brut des boucles (`02 §2`) |
| M1 | 10 amis proches | Compréhension des systèmes sans tuto |
| M2 | 30–50 testeurs externes | Checklist `15 §1.2`, rétention spontanée |
| M3 | 100+ testeurs | KPI écosystème, métas fermes, exploits économiques |
| M5 | Bêta ouverte | Perf, crashes, équilibrage fin |

---

## 5. KPI de validation du design (rappel consolidé)

| KPI | Cible | Source |
|---|---|---|
| Premier gun (10 $) acquis par un pirate efficace | ≤ 25 min | `06 §5.5` |
| Rencontre à portée en transit | 10–30 s (zone peuplée) | `03 §3.1` |
| Engagement 1v1 même tier | 45–120 s | `02 §2.1`, `07 §6.1` |
| Taux de survie d'un marchand pacifique / 1 h | ≥ 80 % | `10 §7` |
| Part des morts IA imputables au joueur | 10–30 % | `10 §7.1` |
| Écart de prix fuel inter-zones | 10–120 % | `03 §7` |
| Rendement max d'un cycle commercial sans risque | ≤ +120 % | `06 §7` |
| % de la map visitée à 10 h | 15–25 % | `03 §7` |
| Identification d'un module menaçant | < 0,5 s | `01 §2` (Pilier 6) |

---

## 6. Après le 1.0 (post-MVP, priorisé)

| Feature | Valeur | Coût | Priorité |
|---|---|---|---|
| Ateliers mobiles restreints (`04 §7.4`) | Liberté du Constructeur | Moyen | 1 |
| Purge de fuel défensive (`07 §4.5`) | Contre-jeu anti-pillage | Faible | 1 |
| Catalyseurs de fuel (`06 §5.4`) | Profondeur économique | Faible | 2 |
| Mémoire IA (grudge) étendue (`10 §3.3`) | Histoires personnelles | Faible | 2 |
| Leurres / Échos (`05 §3.9`) | Tromperie minimap | Moyen | 3 |
| Événements émergents instrumentés (`02 §4.3`) | Monde narratif sans script | Moyen | 3 |
| Galerie communautaire de builds (`12 §6`) | Méta sociale | Moyen | 4 |
| Modding JSON ouvert (`14 §9`) | Longévité | Faible | 4 |
| Multijoueur asynchrone → serveur dédié | Grand chantier | Élevé | 5 (étudier) |
