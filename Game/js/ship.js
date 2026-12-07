/* ship.js — le vaisseau : grille de modules, agrégats, dégâts couche par couche,
   perçage de coque, explosions de réservoirs, cœurs = point faible, siphon, physique.
   SPEC §3 (construction), §5 (combat), §6 (mort). */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  let SHIP_SEQ = 1;
  const r2 = (n) => Math.round(n * 100) / 100;
  /* sens d'un MOTEUR (rot 0..3) : direction de l'ÉCHAPPEMENT en repère vaisseau.
     rot 0 = vers l'arrière (-x, poussée avant) · 1 = vers le haut · 2 = vers l'avant · 3 = vers le bas.
     La POUSSÉE est toujours opposée à l'échappement (Newton). */
  const EXHAUST = [[-1, 0], [0, -1], [1, 0], [0, 1]];
  SG.ENGINE_EXHAUST = EXHAUST;

  class Ship {
    constructor(o) {
      o = o || {};
      this.id = SHIP_SEQ++;
      this.isPlayer = !!o.isPlayer;
      this.role = o.role || null;           // merchant | pirate | hunter | explorer | hauler | brawler
      this.name = o.name || (this.isPlayer ? 'Vous' : this.role);
      this.x = o.x || 0; this.y = o.y || 0;
      this.angle = o.angle || 0;
      this.vx = 0; this.vy = 0; this.av = 0;

      this.W = SG.CONFIG.GRID; this.H = SG.CONFIG.GRID;
      this.occ = new Int16Array(this.W * this.H).fill(-1); // index dans this.mods, -1 = vide
      this.mods = [];
      this.initialMods = 0;

      this.fuel = { pool: 0, hot: 0 };      // UF légitime / UF volée ("chaude")
      this.spill = 0;                       // fuel répandu par réservoirs détruits : siphonable
      this.grudgePlayer = false;
      this.target = null;

      this.dead = false; this.wreckTimer = 0;
      this.shieldPool = 0; this.shieldBrokenT = 0;
      this.thrusting = false;
      this.recompute();
    }

    /* ---------- construction (workshop) ---------- */
    key(gx, gy) { return gy * this.W + gx; }

    canPlace(def, gx, gy) {
      const [w, h] = def.size;
      if (gx < 0 || gy < 0 || gx + w > this.W || gy + h > this.H) return false;
      let touches = false;
      for (let y = gy; y < gy + h; y++) for (let x = gx; x < gx + w; x++) {
        if (this.occ[this.key(x, y)] >= 0) return false; // pas de chevauchement
        if (this.occ[this.key(Math.max(0, x - 1), y)] >= 0 || this.occ[this.key(Math.min(this.W - 1, x + 1), y)] >= 0 ||
            this.occ[this.key(x, Math.max(0, y - 1))] >= 0 || this.occ[this.key(x, Math.min(this.H - 1, y + 1))] >= 0) touches = true;
      }
      if (this.mods.length === 0) return def.cat === 'core'; // le premier module posé est un cœur
      return touches;                                        // contiguïté ensuite
    }

    place(def, gx, gy, rot) {
      if (!this.canPlace(def, gx, gy)) return null;
      const mod = { def, gx, gy, hp: def.hp, rot: def.cat === 'engine' ? ((rot || 0) % 4 + 4) % 4 : 0 };
      const idx = this.mods.length;
      this.mods.push(mod);
      for (let y = gy; y < gy + def.size[1]; y++) for (let x = gx; x < gx + def.size[0]; x++) this.occ[this.key(x, y)] = idx;
      this.recompute();
      return mod;
    }

    removeAt(gx, gy) {
      const idx = this.occ[this.key(gx, gy)];
      if (idx < 0) return null;
      const mod = this.mods[idx];
      const def = mod.def;
      for (let y = mod.gy; y < mod.gy + def.size[1]; y++) for (let x = mod.gx; x < mod.gx + def.size[0]; x++) this.occ[this.key(x, y)] = -1;
      this.mods.splice(idx, 1);
      for (let i = idx; i < this.mods.length; i++) { // re-indexer l'occupancy
        const m = this.mods[i];
        for (let y = m.gy; y < m.gy + m.def.size[1]; y++) for (let x = m.gx; x < m.gx + m.def.size[0]; x++) this.occ[this.key(x, y)] = i;
      }
      this.recompute();
      return def; // l'appelateur rembourse 0.7 * def.price (revente -30 %, SPEC §4)
    }

    /* ---------- agrégats (recalculés à chaque changement) ---------- */
    /* Le cœur brûle le FUEL et produit l'ÉNERGIE (W). Moteurs et canons consomment ce W :
       moteur sous-alimenté = pousse moins fort (proportionnel), canon sous-alimenté = tire moins vite. */
    recompute() {
      let mass = 0, thrustRaw = 0, wSupply = 0, wDemand = 0, ufCap = 0, cores = 0, engines = 0;
      let shieldPool = 0, shieldRadius = 0, shieldRegen = 0, shieldBreak = 8;
      let radarRange = SG.CONFIG.DETECT_BASE, siphonRate = 8, value = 0, tankFuelType = 1, guns = [];
      let Fx = 0, Fy = 0, torque = 0; // poussée vectorielle + couple, en repère vaisseau (Newton)
      for (const m of this.mods) {
        const d = m.def, ex = d.extra || {};
        mass += d.weight;
        value += d.price;
        if (d.cat === 'core') { cores++; wSupply += ex.wGen; tankFuelType = Math.max(tankFuelType, ex.fuelType); }
        if (d.cat === 'engine') {
          const e = EXHAUST[m.rot || 0];
          const fx = -e[0] * ex.thrust, fy = -e[1] * ex.thrust; // poussée opposée à l'échappement
          Fx += fx; Fy += fy; thrustRaw += ex.thrust; wDemand += ex.wNeed; engines++;
          const ox = m.gx + d.size[0] / 2 - this.W / 2, oy = m.gy + d.size[1] / 2 - this.H / 2;
          torque += ox * fy - oy * fx; // couple = produit vectoriel (bras × force)
        }
        if (d.cat === 'tank') { ufCap += ex.cap; tankFuelType = Math.max(tankFuelType, 1); }
        if (d.cat === 'shield') { shieldPool += ex.pool; shieldRadius = Math.max(shieldRadius, ex.radius); shieldRegen += ex.regen; shieldBreak = Math.min(shieldBreak, ex.breakTime); }
        if (d.cat === 'radar') radarRange = Math.max(radarRange, SG.CONFIG.DETECT_BASE + ex.radarRange);
        if (d.cat === 'siphon') siphonRate = Math.max(siphonRate, ex.siphonRate);
        if (d.cat === 'gun') guns.push({ def: d, ox: m.gx + d.size[0] / 2 - this.W / 2, oy: m.gy + d.size[1] / 2 - this.H / 2, cd: 0, aim: this.angle });
      }
      this.mass = Math.max(1, mass);
      this.thrustRaw = thrustRaw;
      this.wSupply = Math.round(wSupply);
      this.wDemand = Math.round(wDemand);
      this.powerRatio = Math.min(1, wSupply / Math.max(1, wDemand)); // moteurs alimentés à X %
      this.thrustVec = { x: r2(Fx * this.powerRatio), y: r2(Fy * this.powerRatio) }; // direction de poussée (repère vaisseau)
      this.thrust = r2(Math.hypot(Fx, Fy) * this.powerRatio);        // poussée RÉELLE après alimentation
      this.engines = engines;
      const enginePower = Math.min(wDemand, wSupply);
      const gunDraw = guns.reduce((s, g) => s + g.def.wShot * g.def.rate, 0); // W/s si tir continu
      this.gunDraw = r2(gunDraw);
      this.gunRatio = gunDraw > 0 ? Math.max(0, Math.min(1, (wSupply - enginePower) / gunDraw)) : 1; // canons alimentés à X %
      this.ufCap = ufCap;
      this.cores = cores;
      this.shieldMax = shieldPool;
      if (this.shieldPool > this.shieldMax) this.shieldPool = this.shieldMax;
      this.shieldRadius = shieldRadius;
      this.shieldRegen = shieldRegen;
      this.shieldBreakTime = shieldBreak;
      this.radarRange = radarRange;
      this.siphonRate = siphonRate;
      this.tankFuelType = tankFuelType;   // le prix du fuel varie selon le réservoir (SPEC §4)
      this.torqueArmY = thrustRaw > 0 ? r2(torque / thrustRaw) : 0; // couple par unité de poussée (px) : désaxé = pivote
      this.guns = guns;
      this.value = value;
      this.hasJammer = this.mods.some((m) => m.def.extra && m.def.extra.jammer) && !this.jammerOff; // X : coupe/réactive le brouilleur
      const ratio = this.thrust / this.mass;
      this.vmax = Math.min(SG.CONFIG.V_MAX, SG.CONFIG.THRUST_REF * Math.sqrt(Math.max(ratio, 0.001)));
      this.accel = Math.min(80, SG.CONFIG.ACC_REF * Math.sqrt(Math.max(ratio, 0.001)));
      this.power = this.thrust + this.guns.reduce((s, g) => s + g.def.dps, 0); // score de menace approximatif
    }

    /* ---------- coordonnées ---------- */
    modCenter(m) {
      return { x: this.x + (m.gx + m.def.size[0] / 2 - this.W / 2), y: this.y + (m.gy + m.def.size[1] / 2 - this.H / 2) };
    }
    worldToTile(wx, wy) {
      const dx = wx - this.x, dy = wy - this.y;
      const c = Math.cos(-this.angle), s = Math.sin(-this.angle);
      const lx = dx * c - dy * s + this.W / 2, ly = dx * s + dy * c + this.H / 2;
      return { gx: Math.floor(lx), gy: Math.floor(ly), lx, ly };
    }
    radius() { return Math.max(this.W, this.H) / 2; }
    hasHole() { return this.initialMods > 0 && this.mods.length < this.initialMods; }
    fuelTotal() { return this.fuel.pool + this.fuel.hot + this.spill; }

    /* ---------- dégâts ---------- */
    /* Un tir arrive : bulle de bouclier → tuile de coque → module (SPEC §5).
       Retourne true si le projectile est consommé. */
    hit(world, wx, wy, dmg, attacker, depth) {
      if (this.dead && this.wreckTimer <= 0) return false;
      const t = this.worldToTile(wx, wy);
      if (t.gx < 0 || t.gy < 0 || t.gx >= this.W || t.gy >= this.H) return false;
      const idx = this.occ[this.key(t.gx, t.gy)];
      if (idx < 0) return false;

      if (attacker && attacker.isPlayer) this.grudgePlayer = true;

      if (this.shieldPool > 0 && this.shieldBrokenT <= 0) { // le bouclier absorbe d'abord
        this.shieldPool -= dmg;
        if (this.shieldPool < 0) { dmg = -this.shieldPool; this.shieldPool = 0; this.shieldBrokenT = this.shieldBreakTime; }
        else return true;
      }
      const mod = this.mods[idx];
      mod.hp -= dmg * (1 - (mod.def.extra && mod.def.extra.absorb || 0));
      world.spawnParticles(wx, wy, 2, '#FFD27A');
      if (mod.hp <= 0) this.destroyModule(world, mod, depth || 0);
      return true;
    }

    /* Destruction d'un module : trou dans la coque, explosion si réservoir, mort si dernier cœur. */
    destroyModule(world, mod, depth) {
      const idx = this.mods.indexOf(mod);
      if (idx < 0 || this.dead) return;
      const def = mod.def, c = this.modCenter(mod);
      for (let y = mod.gy; y < mod.gy + def.size[1]; y++) for (let x = mod.gx; x < mod.gx + def.size[0]; x++) this.occ[this.key(x, y)] = -1;
      this.mods.splice(idx, 1);
      for (let i = idx; i < this.mods.length; i++) {
        const m = this.mods[i];
        for (let y = m.gy; y < m.gy + m.def.size[1]; y++) for (let x = m.gx; x < m.gx + m.def.size[0]; x++) this.occ[this.key(x, y)] = i;
      }
      if (def.cat === 'tank') {
        // toucher un réservoir = explosion, risque attaquant ET défenseur (SPEC §5) ;
        // 50 % du contenu brûle, 50 % reste siphonable au sol
        const uf = Math.min(def.extra.cap, Math.max(1, def.extra.cap * (this.ufCap ? 1 : 1)));
        const share = this.ufCap > 0 ? def.extra.cap / this.ufCap : 0;
        const released = (this.fuel.pool + this.fuel.hot) * share;
        this.fuel.pool = Math.max(0, this.fuel.pool - released * (this.fuel.pool ? 1 : 0));
        this.fuel.hot = Math.max(0, this.fuel.hot - released * (this.fuel.hot ? 1 : 0));
        this.spill += released * 0.5;
        this.recompute();
        if (depth < 3) world.explosion(c.x, c.y, uf, this, depth + 1);
      }
      this.recompute();
      if (def.cat === 'core' && this.cores === 0) this.die(world); // sans cœur : immobile (SPEC §5-6)
    }

    die(world) {
      if (this.dead) return;
      this.dead = true;
      this.vx = this.vy = this.av = 0;
      this.wreckTimer = SG.CONFIG.WRECK_SECONDS; // 10 minutes pillable puis disparition (SPEC §6)
      this.initialMods = this.initialMods || this.mods.length; // l'épave doit encore être percée pour le fuel des réservoirs intacts
      this.shieldPool = 0; this.target = null;
      world.onShipDeath(this);
    }

    /* ---------- siphon (vol d'essence, SPEC §5-6) ---------- */
    siphonFrom(target, dt) {
      if (!target || target.dead === undefined) return 0;
      const reachable = target.spill + (target.hasHole() || target.dead ? target.fuel.pool + target.fuel.hot : 0);
      const free = this.ufCap - this.fuel.pool - this.fuel.hot;
      const amt = Math.min(this.siphonRate * dt, Math.max(0, reachable), Math.max(0, free));
      if (amt <= 0) return 0;
      let left = amt;
      const takeSpill = Math.min(left, target.spill); target.spill -= takeSpill; left -= takeSpill;
      if (target.hasHole() || target.dead) {
        const takePool = Math.min(left, target.fuel.pool); target.fuel.pool -= takePool; left -= takePool;
        const takeHot = Math.min(left, target.fuel.hot); target.fuel.hot -= takeHot; left -= takeHot;
      }
      this.fuel.hot += amt; // le fuel volé est "chaud" : revente à -30 % (SPEC §4)
      return amt;
    }

    /* ---------- boucle par frame ---------- */
    update(world, dt, ctrl) {
      /* garde anti-NaN : une position invalide ne doit jamais vider l'écran (vaisseau "fantôme") */
      if (!isFinite(this.x) || !isFinite(this.y) || !isFinite(this.angle)) {
        this.x = SG.CONFIG.MAP_W / 2; this.y = SG.CONFIG.MAP_H / 2;
        this.vx = this.vy = this.av = 0; this.angle = 0;
      }
      if (this.dead) { // épave : immobile, compte à rebours, disparition (SPEC §6)
        this.wreckTimer -= dt;
        if (this.wreckTimer <= 0) world.removeShip(this);
        return;
      }
      ctrl = ctrl || {};
      const c = SG.CONFIG;
      if (this._fuelWarn > 0) this._fuelWarn -= dt;
      if (this._engineWarn > 0) this._engineWarn -= dt;

      /* rotation */
      this.av += (ctrl.turn || 0) * 2.2 * dt / (1 + this.mass / 900);
      this.av *= (1 - 3 * dt);
      this.av = Math.max(-1.6, Math.min(1.6, this.av));
      this.angle += this.av * dt;

      /* poussée + consommation de fuel (les distances comptent, SPEC §2.1) */
      this.thrusting = false;
      this.lastBurn = 0; // conso instantanée UF/s (affichée en % du réservoir dans le HUD)
      /* le cœur brûle un peu de fuel pour PRODUIRE l'énergie (W) consommée par moteurs et canons */
      const availE = this.fuel.pool + this.fuel.hot;
      this.effRatio = availE > 0 ? this.powerRatio : 0; // plus de fuel = plus d'énergie = plus de poussée
      const wUsed = Math.min(this.wDemand, this.wSupply) * this.effRatio + this.gunDraw * this.gunRatio;
      const burnE = wUsed * 0.0006 * dt;
      if (burnE > 0 && availE > 0) {
        const hotE = Math.min(this.fuel.hot, burnE);
        this.fuel.hot -= hotE; this.fuel.pool = Math.max(0, this.fuel.pool - (burnE - hotE));
        this.lastBurn += burnE / dt;
      }
      /* seuls les MOTEURS poussent : pas de moteur (ou plus d'énergie) = pas de jet, pas de mouvement */
      if ((ctrl.thrust || 0) > 0 && this.thrust > 0 && this.effRatio > 0) {
        const v = Math.hypot(this.vx, this.vy);
        const burn = (this.mass / 1000) * 1.2 * (1 + 1.5 * Math.pow(v / Math.max(this.vmax, 1), 2)) * dt;
        const avail = this.fuel.pool + this.fuel.hot;
        if (avail >= burn) {
          const hot = Math.min(this.fuel.hot, burn);
          this.fuel.hot -= hot; this.fuel.pool -= (burn - hot);
          const a = this.accel * ctrl.thrust;
          /* POUSSÉE VECTORIELLE : chaque moteur pousse dans SA direction (opposée à son échappement).
             Des moteurs orientés différemment poussent le vaisseau en diagonale — c'est voulu. */
          const mag = Math.hypot(this.thrustVec.x, this.thrustVec.y) || 1;
          const ux = this.thrustVec.x / mag, uy = this.thrustVec.y / mag;
          const cw = Math.cos(this.angle), sw = Math.sin(this.angle);
          this.vx += (ux * cw - uy * sw) * a * dt;
          this.vy += (ux * sw + uy * cw) * a * dt;
          /* COUPLE (Newton) : un moteur désaxé du centre de masse fait pivoter le vaisseau.
             α = couple × accélération × 12 / (W² + H²)  (inertie d'un rectangle ≈ m·(W²+H²)/12, la masse se simplifie) */
          const I = Math.max(80, this.W * this.W + this.H * this.H) / 12;
          this.av += Math.max(-3, Math.min(3, (this.torqueArmY || 0) * a / I)) * dt;
          this.thrusting = true;
          this.lastBurn = burn / dt; // UF/s consommées à cette instant
        } else if (this.isPlayer && !(this._fuelWarn > 0)) { this._fuelWarn = 2.5; world.notify('Plus de fuel !', '#D8574E'); } // limité : 1 toast / 2,5 s
      } else if ((ctrl.thrust || 0) > 0 && this.engines === 0 && this.isPlayer && !(this._engineWarn > 0)) {
        this._engineWarn = 4; world.notify('Aucun moteur posé ! Ouvre l\'atelier [B] → catégorie Moteurs', '#D8574E');
      }
      /* frottement spatial (jouabilité) + plafond de vitesse */
      const fr = Math.pow(0.5, dt);
      this.vx *= fr; this.vy *= fr;
      const sp = Math.hypot(this.vx, this.vy);
      if (sp > this.vmax) { this.vx *= this.vmax / sp; this.vy *= this.vmax / sp; }
      this.x += this.vx * dt; this.y += this.vy * dt;

      /* bordure : mur doux */
      const m = 60;
      if (this.x < m) { this.x = m; this.vx = Math.abs(this.vx) * 0.5; }
      if (this.y < m) { this.y = m; this.vy = Math.abs(this.vy) * 0.5; }
      if (this.x > c.MAP_W - m) { this.x = c.MAP_W - m; this.vx = -Math.abs(this.vx) * 0.5; }
      if (this.y > c.MAP_H - m) { this.y = c.MAP_H - m; this.vy = -Math.abs(this.vy) * 0.5; }

      /* bouclier : régénération, recharge après rupture (bloque le passage, SPEC §5) */
      if (this.shieldMax > 0) {
        if (this.shieldBrokenT > 0) { this.shieldBrokenT -= dt; if (this.shieldBrokenT <= 0) this.shieldPool = 0; }
        else if (this.shieldPool < this.shieldMax) this.shieldPool = Math.min(this.shieldMax, this.shieldPool + this.shieldRegen * dt);
      }

      this.fireGuns(world, dt);
    }

    /* Les guns tirent en autonomie sur la cible : prédictif anticipe la trajectoire,
       in-sight tire sur la position vue (SPEC §3.5). Canon = projectile, laser = rayon instantané. */
    fireGuns(world, dt) {
      if ((this.fuel.pool + this.fuel.hot) <= 0) return; // sans fuel, pas d'énergie : les canons se taisent
      for (const g of this.guns) {
        g.cd -= dt;
        if (g.cd > 0) continue;
        if (this.gunRatio <= 0) continue; // canons sous-alimentés en énergie : pas de tir
        if (!this.target || this.target.dead) { this.target = world.nearestHostile(this, g.def.range * 1.1); if (!this.target) continue; }
        const tgt = this.target;
        const c = this.modCenterFromOffset(g.ox, g.oy);
        const dx = tgt.x - c.x, dy = tgt.y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist > g.def.range || dist < 4) continue;
        const absA = Math.atan2(dy, dx);
        let rel = absA - this.angle;
        while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI;
        if (g.def.coverage === null && Math.abs(rel) > 0.44) continue; // canon frontal : pas d'angle de couverture

        let aimX, aimY;
        if (g.def.precision === 'predictive') {
          const lead = dist / SG.CONFIG.BULLET_SPEED;
          aimX = tgt.x + tgt.vx * lead; aimY = tgt.y + tgt.vy * lead;
        } else {
          aimX = tgt.x + (Math.random() - 0.5) * 30; aimY = tgt.y + (Math.random() - 0.5) * 30;
        }
        const aa = Math.atan2(aimY - c.y, aimX - c.x);
        g.aim = aa;
        if (g.def.extra && g.def.extra.weapon === 'laser') {
          /* LASER : rayon instantané (hitscan). Les tirs ENTRANTS cassent le bouclier,
             les tirs SORTANTS passent le bouclier porteur (owner exclu du raycast). */
          const jitter = g.def.precision === 'predictive' ? 0 : (Math.random() - 0.5) * 0.05;
          const res = world.raycast(c.x, c.y, aa + jitter, g.def.range, this);
          const ex = c.x + Math.cos(aa + jitter) * res.t, ey = c.y + Math.sin(aa + jitter) * res.t;
          world.addBeam(c.x, c.y, ex, ey);
          if (res.shield) {
            const s = res.ship;
            s.shieldPool -= g.def.damage;
            if (s.shieldPool < 0) { s.shieldPool = 0; s.shieldBrokenT = s.shieldBreakTime; }
            world.spawnParticles(ex, ey, 3, '#4FC1E9');
          } else if (res.ship) {
            const s = res.ship;
            const px = s.x - Math.cos(aa + jitter) * s.radius() * 0.4, py = s.y - Math.sin(aa + jitter) * s.radius() * 0.4;
            s.hit(world, px, py, g.def.damage, this, 0);
          }
        } else {
          world.addBullet(c.x, c.y, aa, g.def, this);
        }
        g.cd = 1 / Math.max(g.def.rate * this.gunRatio, 0.05); // sous-alimenté = cadence réduite proportionnellement
      }
    }
    modCenterFromOffset(ox, oy) {
      const c = Math.cos(this.angle), s = Math.sin(this.angle);
      return { x: this.x + ox * c - oy * s, y: this.y + ox * s + oy * c };
    }
  }

  SG.Ship = Ship;
})();
