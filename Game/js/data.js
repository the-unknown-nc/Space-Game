/* data.js — chargement des définitions (JSON) et génération des 1000+ modules.
   Source de vérité : data/modules.json. Fallback : data/modules.js (généré par tools/build-data.js)
   pour que le jeu marche aussi en double-clic (file:// bloque fetch). */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  async function loadDefs() {
    if (typeof window !== 'undefined' && window.MODULE_DATA) return window.MODULE_DATA;
    if (typeof window !== 'undefined' && window.fetch) {
      try { const r = await fetch('data/modules.json'); if (r.ok) return await r.json(); } catch (e) { /* file:// → fallback */ }
    }
    if (typeof require !== 'undefined') return require('../data/modules.json');
    throw new Error('Données de modules introuvables (data/modules.json)');
  }

  const r2 = (n) => Math.round(n * 100) / 100;

  /* Le prix est TOUJOURS calculé puis borné au palier du tier :
     0,50 $ (T0) → dizaines de millions (T7) (SPEC §3.8). Pas de rareté. */
  function clampTier(price, tier, TIERS) {
    const lo = TIERS[tier][0], hi = TIERS[tier][1];
    return Math.max(lo, Math.min(hi, r2(price)));
  }

  /* Génère la totalité du catalogue depuis les axes du JSON.
     Total visé : ≥ 1000 modules (SPEC §3.3), sans rareté ni durabilité (SPEC §3.6). */
  function generateModules(defs) {
    const TIERS = defs.tiers;
    const CATS = defs.categories;
    const AX = defs.axes;
    const TS = (t) => Math.pow(2.2, t);        // courbe de puissance des stats
    const PTS = (t) => Math.pow(2.2, 2.2 * t); // courbe de prix (plus raide : T7 → dizaines de millions)
    const out = [];

    const push = (m) => {
      m.price = clampTier(m.price, m.tier, TIERS);
      m.dps = m.rate ? r2(m.damage * m.rate) : 0;
      out.push(m);
    };
    const base = (cat, tier, size, hp, weight, extra, name, price) => ({
      id: null, cat, tier, size, name,
      hp: Math.round(hp), damage: 0, range: 0, coverage: null,
      weight: r2(weight), wShot: 0, wIdle: 0, rate: 0, precision: null,
      price: r2(price), extra: extra || {}
    });
    const uid = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

    /* COQUE — le module le moins cher du jeu : 0,50 $ (ancre du plancher, SPEC §3.8) */
    {
      const A = AX.hull;
      for (let t = 0; t < 8; t++) for (let v = 0; v < A.variants.length; v++) {
        const hpF = [0.8, 1, 1.6][v], prF = [0.85, 1, 1.35][v];
        const hp = 8 * (1 + 0.7 * t) * hpF;
        push(base('hull', t, [1, 1], hp, 2 * (1 + 0.3 * t), { absorb: 0 },
          `Coque ${A.variants[v]} T${t}`, 0.5 * (1 + 0.9 * t) * prF));
      }
    }
    /* CŒURS — le cœur brûle le FUEL et produit l'ÉNERGIE (W) qui alimente moteurs et canons.
       C'est le point faible et il définit le type de fuel (SPEC §5). La poussée vient des MOTEURS. */
    {
      const A = AX.core, sizes = [[1, 2], [2, 2], [3, 3]];
      for (let t = 0; t < 8; t++) for (let s = 0; s < A.sizes.length; s++) for (let v = 0; v < A.variants.length; v++) {
        const fuelType = 1 + Math.min(5, Math.floor(t * 5 / 7)); // F1..F6 selon le tier
        const wGen = 60 * TS(t) * (1 + s * 0.5) * (v === 1 ? 0.85 : 1); // production d'énergie (W)
        push(base('core', t, sizes[s], 20 + 12 * t, 8 * Math.pow(TS(t), 0.7),
          { fuelType, wGen: Math.round(wGen) },
          `Cœur ${A.variants[v]} T${t} · F${fuelType}`, 4 * PTS(t) * (1 + s * 0.5) * (v === 1 ? 1.3 : v === 2 ? 1.1 : 1)));
      }
    }
    /* MOTEURS POABLES — toute la poussée vient d'ici : un moteur désaxé fait pivoter le vaisseau
       (Newton). Plus un moteur est puissant, plus il consomme d'énergie (wNeed) ; s'il n'en reçoit
       pas assez, il pousse MOINS FORT (proportionnel). Équilibre-les de part et d'autre du centre. */
    {
      const A = AX.engine, sizes = [[1, 1], [2, 1], [2, 2]];
      for (let t = 0; t < 8; t++) for (let s = 0; s < A.sizes.length; s++) for (let v = 0; v < A.variants.length; v++) {
        const thrF = v === 2 ? 1.35 : v === 1 ? 0.85 : 1;
        const thrust = 14 * TS(t) * (1 + s * 0.7) * thrF;
        push(base('engine', t, sizes[s], 14 + 5 * t, 4 * (1 + t * 0.3) * (1 + s * 0.5),
          { thrust: r2(thrust), wNeed: Math.round(thrust), vectorial: v === 2 },
          `Moteur ${A.variants[v]} T${t}`, 3 * PTS(t) * (1 + s * 0.6) * (v === 1 ? 0.8 : v === 2 ? 1.5 : 1)));
      }
    }
    /* RÉSERVOIRS — capacité UF ; toucher un réservoir = explosion (SPEC §5) */
    {
      const A = AX.tank;
      for (let t = 0; t < 8; t++) for (let s = 0; s < A.sizes.length; s++) for (let v = 0; v < A.variants.length; v++) {
        const capF = v === 2 ? 2 : 1, hpF = v === 1 ? 3 : v === 2 ? 0.4 : 1;
        const cap = Math.round(300 * TS(t) * (1 + s * 0.8) * capF);
        push(base('tank', t, [A.sizes[s], A.sizes[s]], (15 + 10 * t) * hpF, 10 * Math.pow(TS(t), 0.5) * (1 + s * 0.4),
          { cap },
          `Réservoir ${A.variants[v]} T${t} · ${cap >= 1e6 ? (cap / 1e6) + 'M' : cap >= 1000 ? (cap / 1000) + 'k' : cap} UF`,
          2 * PTS(t) * (1 + s * 0.6) * (v === 1 ? 1.5 : v === 2 ? 0.8 : 1)));
      }
    }
    /* BOUCLIERS — bloquent le passage, destructibles (SPEC §5) */
    {
      const A = AX.shield, sizes = [[1, 1], [2, 2], [3, 3]];
      for (let t = 0; t < 8; t++) for (let s = 0; s < A.sizes.length; s++) for (let v = 0; v < A.variants.length; v++) {
        const pool = 40 * TS(t) * (1 + s * 0.5) * (v === 2 ? 1.4 : 1);
        const regen = pool * (v === 1 ? 0.10 : 0.05);
        push(base('shield', t, sizes[s], 20 + 8 * t, 6 * Math.pow(TS(t), 0.6),
          { pool: Math.round(pool), radius: 26 + 7 * t + s * 10, regen: r2(regen), breakTime: v === 1 ? 5 : 8 },
          `Bouclier ${A.variants[v]} T${t}`, 18 * PTS(t) * (1 + s * 0.5) * (v === 1 ? 1.25 : v === 2 ? 1.35 : 1)));
      }
    }
    /* GUNS — projectiles (canon) ou LASER (rayon instantané) ; portée, angle, cadence,
       précision in-sight / prédictif (SPEC §3.4-3.5) */
    {
      const A = AX.gun, sizes = [[1, 1], [2, 1], [2, 2], [3, 3]];
      for (let t = 0; t < 8; t++) for (let s = 0; s < A.sizes.length; s++)
        for (let r = 0; r < A.ranges.length; r++) for (let a = 0; a < A.angles.length; a++)
          for (let p = 0; p < A.precision.length; p++) for (let w = 0; w < A.weapons.length; w++) {
            const laser = A.weapons[w] === 'laser';
            const dmg = 2 * TS(t) * (1 + s * 0.5) * (laser ? 0.8 : 1);
            const rate = 2 / (1 + s * 0.7) * (laser ? 0.8 : 1);
            const price = 2.8 * PTS(t) * (1 + s * 0.7) * (1 + r * 0.45)
              * (A.angles[a] ? 1.6 : 1)
              * (p === 1 ? 2.5 : 1.6) // prédictif "bien plus cher", in-sight "cher mais moins" (SPEC §3.5)
              * (laser ? 1.35 : 1);
            const m = base('gun', t, sizes[s], 10 + 4 * t, 10 * Math.pow(TS(t), 0.6) * (1 + s * 0.8),
              { weapon: A.weapons[w] }, `Gun T${t} ${A.ranges[r]}px ${A.angles[a] ? '360°' : 'frontal'} ${A.precision[p]} ${A.weapons[w]}`, price);
            m.damage = r2(dmg); m.range = A.ranges[r]; m.coverage = A.angles[a] ? 360 : null;
            m.rate = r2(rate); m.wShot = r2(Math.pow(TS(t), 0.8) * (1 + s * 0.5)); // énergie tirée par salve (W)
            m.precision = p === 1 ? 'predictive' : 'insight';
            push(m);
          }
    }
    /* PROTECTIONS — PV et absorption locale (pas de durabilité : absorption %, jamais d'usure) */
    {
      const A = AX.armor, sizes = [[1, 1], [2, 2]];
      for (let t = 0; t < 8; t++) for (let s = 0; s < A.sizes.length; s++) for (let v = 0; v < A.variants.length; v++) {
        const absorb = v === 1 ? 0.30 : 0.15;
        push(base('armor', t, sizes[s], 25 * Math.pow(TS(t), 0.7) * (1 + s * 0.5), 8 * (1 + t * 0.3) * (1 + s),
          { absorb },
          `Protection ${A.variants[v]} T${t} · -${Math.round(absorb * 100)}%`, 3 * Math.pow(PTS(t), 0.8) * (1 + s * 0.6) * (v === 1 ? 1.5 : 1)));
      }
    }
    /* RADARS — étendent la portée de détection de la mini-map (voir ≠ être vu) */
    {
      const A = AX.radar, sizes = [[1, 1], [2, 2]];
      for (let t = 0; t < 8; t++) for (let s = 0; s < A.sizes.length; s++) for (let v = 0; v < A.variants.length; v++) {
        push(base('radar', t, sizes[s], 10 + 3 * t, 3 * (1 + s * 0.7),
          { radarRange: Math.round((800 + t * 680) * (v === 1 ? 1.35 : 1) * (1 + s * 0.2)) },
          `Radar ${A.variants[v]} T${t}`, 12 * PTS(t) * (1 + s * 0.4) * (v === 1 ? 1.5 : 1)));
      }
    }
    /* BROUILLERS — rendent le vaisseau gris foncé sur la mini-map (SPEC §7) */
    {
      const A = AX.jammer, sizes = [[1, 1], [2, 2]];
      for (let t = 0; t < 8; t++) for (let s = 0; s < A.sizes.length; s++) for (let v = 0; v < A.variants.length; v++) {
        push(base('jammer', t, sizes[s], 8 + 2 * t, 5 * (1 + s),
          { jammer: true, strong: v === 1 },
          `Brouilleur ${A.variants[v]} T${t}`, 90 * PTS(t) * (1 + s * 0.5) * (v === 1 ? 2.2 : 1)));
      }
    }
    /* SIPHONS — extraient le fuel d'une coque percée (vol d'essence, SPEC §5-6) */
    {
      const A = AX.siphon, sizes = [[1, 1], [2, 2]];
      for (let t = 0; t < 8; t++) for (let s = 0; s < A.sizes.length; s++) for (let v = 0; v < A.variants.length; v++) {
        const rate = Math.min(400, 10 * Math.pow(2.5, t)) * (1 + s * 0.3) * (v === 1 ? 1.5 : 1);
        push(base('siphon', t, sizes[s], 12 + 3 * t, 7 * (1 + s),
          { siphonRate: Math.round(rate) },
          `Siphon ${A.variants[v]} T${t} · ${Math.round(rate)} UF/s`, 15 * PTS(t) * (1 + s * 0.4) * (v === 1 ? 1.6 : 1)));
      }
    }

    /* ids uniques */
    const seen = new Set();
    for (const m of out) {
      let id = `${m.cat}_t${m.tier}_${uid(m.name)}`;
      while (seen.has(id)) id += '_x';
      seen.add(id); m.id = id;
    }
    return out;
  }

  /* Charge et expose le catalogue + helpers de sélection pour les vaisseaux IA pré-créés */
  SG.loadData = async function () {
    const defs = await loadDefs();
    SG.DEFS = defs;
    SG.CATS = defs.categories;
    SG.FUEL = defs.fuel_types;
    SG.MODULES = generateModules(defs);
    SG.MODULE_BY_ID = {};
    for (const m of SG.MODULES) SG.MODULE_BY_ID[m.id] = m;

    SG.pickModule = function (cat, tier, filter) {
      const list = SG.MODULES.filter((m) => m.cat === cat && m.tier === tier && (!filter || filter(m)));
      if (!list.length) return SG.pickModule(cat, Math.max(0, tier - 1), filter);
      return list[Math.floor(Math.random() * list.length)];
    };
    return SG.MODULES.length;
  };
})();
