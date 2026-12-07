/* ai.js — IA du monde : builder de vaisseaux pré-créés + contrôleurs autonomes.
   Plus de 100 IA qui commercent, pillent, chassent et SE BATTENT ENTRE ELLES (SPEC §2.2).
   À la mort : respawn avec un vaisseau pré-créé (jamais construit module par module). */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  /* ---------- builder : vaisseau IA pré-créé par rôle et tier ---------- */
  SG.makeAIShip = function (role, tier, x, y) {
    const ship = new SG.Ship({ role, x, y, angle: Math.random() * Math.PI * 2, name: `${role}-${Math.floor(Math.random() * 90 + 10)}` });
    const put = (def, gx, gy) => { if (def && ship.canPlace(def, gx, gy)) ship.place(def, gx, gy); };
    const CX = SG.CONFIG.GRID / 2, CY = SG.CONFIG.GRID / 2;

    /* cœurs (1 à 3 selon rôle) */
    const nCores = role === 'hauler' || role === 'merchant' ? 1 : Math.random() < 0.35 ? 2 : 1;
    put(SG.pickModule('core', tier), CX - 1, CY - 2);
    if (nCores > 1) put(SG.pickModule('core', Math.max(0, tier - 1)), CX - 4, CY - 2);

    /* réservoirs */
    const nTanks = role === 'hauler' ? 3 : role === 'merchant' ? 2 : 1;
    for (let i = 0; i < nTanks; i++) put(SG.pickModule('tank', Math.max(0, tier - (i ? 1 : 0))), CX + i * 3, CY + 1);

    /* guns */
    const nGuns = role === 'brawler' ? 3 : (role === 'pirate' || role === 'hunter') ? 2 : role === 'hauler' ? 1 : (Math.random() < 0.5 ? 1 : 0);
    for (let i = 0; i < nGuns; i++) {
      const prec = role === 'hunter' || Math.random() < 0.4 ? 'predictive' : 'insight';
      put(SG.pickModule('gun', Math.max(0, tier - Math.floor(i / 2)), (m) => m.precision === prec), CX - 3 + i * 2, CY - 4);
    }

    /* équipements de rôle */
    if (role === 'pirate' || role === 'explorer') put(SG.pickModule('jammer', tier), CX + 3, CY - 1);
    if (role === 'hunter' || role === 'explorer') put(SG.pickModule('radar', tier), CX - 3, CY);
    if (role === 'hauler' || (role === 'merchant' && Math.random() < 0.4)) put(SG.pickModule('shield', tier), CX, CY - 1);
    if (role === 'pirate') put(SG.pickModule('siphon', tier), CX + 2, CY + 3);
    if (nGuns >= 2) put(SG.pickModule('energy', tier), CX + 1, CY - 1);

    /* coque de remplissage */
    const nHull = 8 + Math.floor(Math.random() * 14) + tier * 2;
    let placed = 0, guard = 0;
    while (placed < nHull && guard++ < 400) {
      const gx = CX - 5 + Math.floor(Math.random() * 11), gy = CY - 5 + Math.floor(Math.random() * 11);
      if (ship.canPlace(SG.pickModule('hull', Math.min(tier, 3)), gx, gy)) { ship.place(SG.pickModule('hull', Math.min(tier, 3)), gx, gy); placed++; }
    }
    ship.initialMods = ship.mods.length;
    ship.fuel.pool = 999999; // les IA ne gèrent pas la panne de carburant (hors périmètre joueur)
    ship.ai = new SG.AIController(ship);
    return ship;
  };

  /* ---------- contrôleur : utility simple + machine à états ---------- */
  class AIController {
    constructor(ship) {
      this.ship = ship;
      this.role = ship.role;
      this.state = 'travel';
      this.decideT = Math.random();
      this.waypoint = null;
      this.home = null;
    }
    pickWaypoint(world) {
      if ((this.role === 'merchant' || this.role === 'hauler') && Math.random() < 0.8) {
        const st = world.stations[Math.floor(Math.random() * world.stations.length)];
        this.waypoint = { x: st.x + (Math.random() - 0.5) * 300, y: st.y + (Math.random() - 0.5) * 300 };
      } else {
        this.waypoint = { x: 800 + Math.random() * (SG.CONFIG.MAP_W - 1600), y: 800 + Math.random() * (SG.CONFIG.MAP_H - 1600) };
      }
    }
    update(world, dt) {
      const s = this.ship;
      if (s.dead) return;
      this.decideT -= dt;
      if (this.decideT <= 0) { this.decideT = 0.8 + Math.random() * 0.8; this.decide(world); }
      this.steer(world, dt);
    }
    decide(world) {
      const s = this.ship, C = SG.CONFIG;
      /* détection : la menace la plus proche qui ME veut du mal */
      let predator = null, pd = C.AI_DETECT;
      for (const o of world.ships) {
        if (o === s || o.dead) continue;
        const hostileToMe = world.isHostile(o, s) || (o.isPlayer && s.grudgePlayer);
        if (!hostileToMe) continue;
        const d = Math.hypot(o.x - s.x, o.y - s.y);
        if (d < pd && o.power > s.power * 0.9) { pd = d; predator = o; }
      }

      const proie = world.nearestHostile(s, C.AI_DETECT);

      if (predator && (this.role === 'merchant' || this.role === 'hauler' || this.role === 'explorer' ||
        (predator.power > s.power * 1.2) || this.role === 'pirate' && predator.role === 'hunter')) {
        this.state = 'flee'; this.target = predator;
        return;
      }
      if (proie && (this.role === 'pirate' || this.role === 'hunter' || this.role === 'brawler')) {
        this.state = 'attack'; this.target = proie;
        return;
      }
      this.target = null;
      if (this.state === 'attack') this.state = 'travel';
      if (!this.waypoint || Math.hypot(this.waypoint.x - s.x, this.waypoint.y - s.y) < 260) this.pickWaypoint(world);
      this.state = 'travel';
    }
    steer(world, dt) {
      const s = this.ship;
      let tx, ty;
      if (this.state === 'flee' && this.target) { tx = s.x * 2 - this.target.x; ty = s.y * 2 - this.target.y; }
      else if (this.state === 'attack' && this.target) { tx = this.target.x; ty = this.target.y; }
      else if (this.waypoint) { tx = this.waypoint.x; ty = this.waypoint.y; }
      else return;

      /* rester dans la map */
      tx = Math.max(400, Math.min(SG.CONFIG.MAP_W - 400, tx));
      ty = Math.max(400, Math.min(SG.CONFIG.MAP_H - 400, ty));

      const want = Math.atan2(ty - s.y, tx - s.x);
      let rel = want - s.angle;
      while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI;
      s.ctrl = s.ctrl || {};
      s.ctrl.turn = Math.max(-1, Math.min(1, rel * 2));
      const dist = Math.hypot(tx - s.x, ty - s.y);
      s.ctrl.thrust = (Math.abs(rel) < 1.0 && (this.state !== 'attack' || dist > 120)) ? 1 : (this.state === 'flee' ? 1 : 0.15);
    }
  }

  SG.AIController = AIController;
})();
