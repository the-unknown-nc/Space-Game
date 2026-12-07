/* Fichier généré depuis data/modules.json — ne pas éditer à la main (tools/build-data.js) */
window.MODULE_DATA = {
  "version": 1,
  "grid": 40,
  "fuel_types": [
    { "id": "F1", "name": "Bouillie de compression", "price": 0.02 },
    { "id": "F2", "name": "Distillat",               "price": 0.8 },
    { "id": "F3", "name": "Craquage lourd",          "price": 25 },
    { "id": "F4", "name": "Condensat de fusion",     "price": 600 },
    { "id": "F5", "name": "Plasma stabilisé",        "price": 9000 },
    { "id": "F6", "name": "Cœur de fusion noble",    "price": 49000 }
  ],
  "tiers": [
    [0.5, 5], [5, 50], [50, 500], [500, 5000],
    [5000, 50000], [50000, 500000], [500000, 5000000], [5000000, 47000000]
  ],
  "categories": {
    "hull":   { "label": "Coque",        "color": "#6E7480", "K": 1.2 },
    "core":   { "label": "Cœur/Moteur",  "color": "#F2E9DC", "K": 6 },
    "tank":   { "label": "Réservoir",    "color": "#E0863C", "K": 2 },
    "shield": { "label": "Bouclier",     "color": "#4FC1E9", "K": 10 },
    "gun":    { "label": "Gun",          "color": "#C74A44", "K": 18 },
    "armor":  { "label": "Protection",   "color": "#8A8F98", "K": 4 },
    "radar":  { "label": "Radar",        "color": "#5FA052", "K": 8 },
    "jammer": { "label": "Brouilleur",   "color": "#7B5EA7", "K": 12 },
    "engine": { "label": "Moteur",       "color": "#E3C13C", "K": 5 },
    "siphon": { "label": "Siphon",       "color": "#A98F6B", "K": 7 }
  },
  "axes": {
    "hull":   { "variants": ["légère", "standard", "lourde"] },
    "core":   { "sizes": [1, 2, 3], "variants": ["standard", "efficace", "brute"] },
    "tank":   { "sizes": [2, 3, 4], "variants": ["standard", "cuirassé", "baudruche"] },
    "shield": { "sizes": [1, 2, 3], "variants": ["standard", "rapide", "étendu"] },
    "gun":    { "sizes": [1, 2, 3, 4], "ranges": [250, 400, 900, 1600, 2400], "angles": [0, 360], "precision": ["in-sight", "prédictif"], "weapons": ["canon", "laser"] },
    "armor":  { "sizes": [1, 2], "variants": ["plaque", "caisson"] },
    "radar":  { "sizes": [1, 2], "variants": ["standard", "longue-vue"] },
    "jammer": { "sizes": [1, 2], "variants": ["voile", "fantôme"] },
    "engine": { "sizes": [1, 2, 3], "variants": ["standard", "économique", "vectoriel"] },
    "siphon": { "sizes": [1, 2], "variants": ["standard", "turbo"] }
  }
};
