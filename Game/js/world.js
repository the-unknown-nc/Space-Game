/* world.js — map, stations, économie (fuel ±indices, -30 %), projectiles, explosions,
   collisions/séparation + boucliers qui bloquent le passage, épaves, respawn IA. */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  /* distance le long du rayon (dx,dy) jusqu'à l'entrée dans le cercle (cx,cy,r), ou null */
  function rayCircle(x, y, dx, dy, cx, cy, r) {
    const fx = x - cx, fy = y - cy;
    const b = fx * dx + fy * dy;
    const c = fx * fx + fy * fy - r * r;
    if (c > 0 && b > 0) return null;
    const disc = b * b - c;
    if (disc < 0) return null;
    const t = -b - Math.sqrt(disc);
    return t >= 0 ? t : 0;
  }

  class World {
    constructor() {
      const C = SG.CONFIG;
      this.time = 0;
      this.ships = [];
      this.bullets = [];
      this.beams = [];                            // rays de laser (effet visuel éphémère)
      this.particles = [];
      this.money = C.START_MONEY;                 // le joueur démarre avec 10 $ (SPEC §3.1)
      this.stations = SG.STATIONS.map((s) => Object.assign({}, s));
      this.respawnQueue = [];                     // IA mortes → vaisseau PRÉ-CRÉÉ plus tard (SPEC §2.2)
      this.toasts = [];
      this.playerDied = false;
      this.rescueTimer = 0;
      this.onEvent = null;                        // callback UI (toasts)
    }

    log(msg, color) {
      this.toasts.push({ msg, color: color || '#E8C15A', t: 4 });
      if (this.onEvent) this.onEvent(msg, color);
      if (this.toasts.length > 6) this.toasts.shift();
    }
    notify(msg, color) { this.log(msg, color); }

    stationIndex(st, t) {
      return st.idx0 * (1 + 0.2 * Math.sin(t / 97 + st.phase)); // oscillation locale (SPEC §4 : prix variables)
    }
    nearestStation(x, y) {
      let best = null, bd = Infinity;
      for (const s of this.stations) { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; } }
      return { st: best, dist: bd };
    }
    dockedAt(ship) {
      const n = this.nearestStation(ship.x, ship.y);
      return n.dist <= SG.CONFIG.DOCK_DIST ? n.st : null;
    }

    /* ---------- vaisseaux ---------- */
    addShip(s) { this.ships.push(s); return s; }
    removeShip(s) {
      const i = this.ships.indexOf(s);
      if (i >= 0) this.ships.splice(i, 1);
      for (const o of this.ships) if (o.target === s) o.target = null;
    }
    onShipDeath(s) {
      if (s.isPlayer) { this.playerDied = true; this.rescueTimer = 3; s.isPlayer = false; s.role = 'wreck'; this.log('Vaisseau perdu ! Reprise dans un vaisseau de secours...', '#D8574E'); }
      else this.log(`${s.name} détruit — épave pillable ${Math.round(SG.CONFIG.WRECK_SECONDS / 60)}:00`, '#9A9A9A');
      if (s.role && s.role !== 'wreck') this.respawnQueue.push({ t: SG.CONFIG.AI_RESPAWN_MIN + Math.random() * (SG.CONFIG.AI_RESPAWN_MAX - SG.CONFIG.AI_RESPAWN_MIN), role: s.role });
    }

    /* ---------- IA : peuplement ≥ 120 en permanence (SPEC §2.2) ---------- */
    aiCount() { let n = 0; for (const s of this.ships) if (!s.isPlayer && !s.dead && s.role) n++; return n; }
    maintainAI() {
      for (let i = this.respawnQueue.length - 1; i >= 0; i--) {
        const r = this.respawnQueue[i];
        r.t -= this.lastDt || 0.016;
        if (r.t <= 0) { this.respawnQueue.splice(i, 1); this.spawnAI(r.role); }
      }
      let guard = 0;
      while (this.aiCount() < SG.CONFIG.AI_COUNT && guard++ < 130) this.spawnAI();
    }

    /* Vaisseau IA PRÉ-CRÉÉ : assemblé depuis le catalogue par un builder (les IA ne
       construisent pas module par module comme le joueur, SPEC §2.2). */
    spawnAI(forceRole) {
      const roles = ['merchant', 'merchant', 'merchant', 'pirate', 'pirate', 'hunter', 'explorer', 'hauler', 'brawler'];
      const role = forceRole || roles[Math.floor(Math.random() * roles.length)];
      const tier = Math.random() < 0.55 ? Math.floor(Math.random() * 2) : Math.random() < 0.8 ? 2 + Math.floor(Math.random() * 2) : 4 + Math.floor(Math.random() * 2);
      /* 70 % près des stations (rencontres éparses mais fréquentes, SPEC §2.1) */
      let x, y;
      if (Math.random() < 0.7) {
        const st = this.stations[Math.floor(Math.random() * this.stations.length)];
        x = st.x + (Math.random() - 0.5) * 5000; y = st.y + (Math.random() - 0.5) * 5000;
      } else { x = Math.random() * SG.CONFIG.MAP_W; y = Math.random() * SG.CONFIG.MAP_H; }
      const ship = SG.makeAIShip(role, tier, x, y);
      this.addShip(ship);
      return ship;
    }

    /* ---------- hostilité & ciblage ---------- */
    isHostile(a, b) {
      if (a === b || !b || b.dead) return false;
      if (a.isPlayer) return b.role === 'pirate' || b.role === 'brawler' || b.grudgePlayer;
      if (a.role === 'pirate') return b.power < a.power * 1.15;             // le pillard chasse plus faible
      if (a.role === 'hunter') return b.role === 'pirate';                   // le chasseur traque les pillards
      if (a.role === 'brawler') return b.power < a.power * 1.1 || b.isPlayer;
      return false;                                                          // marchands/explorateurs : fuite seulement
    }
    nearestHostile(ship, range) {
      let best = null, bd = range;
      for (const o of this.ships) {
        if (!this.isHostile(ship, o)) continue;
        const d = Math.hypot(o.x - ship.x, o.y - ship.y);
        if (d < bd) { bd = d; best = o; }
      }
      return best;
    }

    /* ---------- projectiles ---------- */
    addBullet(x, y, angle, def, owner) {
      if (this.bullets.length >= SG.CONFIG.MAX_BULLETS) return;
      const sp = SG.CONFIG.BULLET_SPEED + (def.tier || 0) * 80;
      this.bullets.push({ x, y, vx: Math.cos(angle) * sp, vy: Math.sin(angle) * sp, dmg: def.damage, life: def.range / sp, owner });
    }

    addBeam(x1, y1, x2, y2) {
      if (this.beams.length >= 300) return;
      this.beams.push({ x1, y1, x2, y2, t: 0.12, max: 0.12 });
    }

    /* Raycast pour les lasers : premier obstacle sur le trajet = bouclier ENNEMI (les tirs
       entrants cassent le bouclier) ou coque. Le porteur (owner) est exclu : ses tirs sortants
       traversent son propre bouclier. Retourne { t, ship, shield }. */
    raycast(x, y, angle, range, owner) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      let best = { t: range, ship: null, shield: false };
      for (const s of this.ships) {
        if (s === owner) continue;
        const rr = s.radius() + 1;
        if (s.shieldPool > 0 && s.shieldBrokenT <= 0 && s.shieldRadius > 0) {
          const t = rayCircle(x, y, dx, dy, s.x, s.y, s.shieldRadius);
          if (t !== null && t < best.t) best = { t, ship: s, shield: true };
        }
        const t2 = rayCircle(x, y, dx, dy, s.x, s.y, rr);
        if (t2 !== null && t2 < best.t) best = { t: t2, ship: s, shield: false };
      }
      return best;
    }

    /* Explosion de réservoir : dégâts de zone, risque pour attaquant et défenseur (SPEC §5) */
    explosion(x, y, uf, sourceShip, depth) {
      const radius = Math.min(180, 20 + 25 * Math.log(1 + uf / 1000));
      const dmg = Math.min(250, 6 * Math.pow(uf / 1000, 0.6));
      this.spawnParticles(x, y, 26, '#F2A65A', radius * 0.6);
      if (sourceShip && sourceShip.isPlayer) this.log(`EXPLOSION de réservoir ! ${Math.round(dmg)} dégâts / ${Math.round(radius)}px`, '#D8574E');
      for (const s of this.ships) {
        const d = Math.hypot(s.x - x, s.y - y);
        if (d > radius + s.radius()) continue;
        const list = s.mods.slice(); // les destructions en chaîne modifient la liste
        for (const mod of list) {
          const c = s.modCenter(mod);
          const md = Math.hypot(c.x - x, c.y - y);
          if (md > radius) continue;
          mod.hp -= dmg * (0.5 + 0.5 * (1 - md / radius));
          if (mod.hp <= 0 && depth < 4) s.destroyModule(this, mod, depth + 1);
        }
      }
    }

    spawnParticles(x, y, n, color, spread) {
      for (let i = 0; i < n; i++) {
        if (this.particles.length > 800) break;
        const a = Math.random() * Math.PI * 2, sp = Math.random() * (spread || 40);
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4 + Math.random() * 0.5, color });
      }
    }

    /* ---------- collision projectile/vaisseau (coordonnées locales, précision tuile) ---------- */
    bulletHit(b) {
      for (const s of this.ships) {
        if (s === b.owner) continue;
        const dx = s.x - b.x, dy = s.y - b.y;
        const rr = s.radius() + 2;
        if (dx * dx + dy * dy > rr * rr) continue;
        /* bulle de bouclier : intercepte le projectile avant la coque (SPEC §5) */
        if (s.shieldPool > 0 && s.shieldBrokenT <= 0 && s.shieldRadius > 0) {
          const sc = { x: s.x, y: s.y };
          if (Math.hypot(b.x - sc.x, b.y - sc.y) < s.shieldRadius) {
            s.shieldPool -= b.dmg;
            if (s.shieldPool < 0) { s.shieldPool = 0; s.shieldBrokenT = s.shieldBreakTime; }
            this.spawnParticles(b.x, b.y, 3, '#4FC1E9');
            return true;
          }
        }
        if (s.hit(this, b.x, b.y, b.dmg, b.owner, 0)) { this.spawnParticles(b.x, b.y, 2, '#FFD27A'); return true; }
      }
      return false;
    }

    /* ---------- boucle monde ---------- */
    update(dt) {
      this.lastDt = dt;
      this.time += dt;

      for (const s of this.ships) {
        if (s.isPlayer && !this.paused) s.update(this, dt, this.playerCtrl || {});
        else if (!s.isPlayer) { if (s.ai) s.ai.update(this, dt); s.update(this, dt, s.ctrl || {}); }
      }

      /* projectiles */
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        const steps = 2; // sous-échantillonnage pour ne pas traverser les petites coques
        let hit = false;
        for (let k = 0; k < steps && !hit; k++) {
          b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
          hit = this.bulletHit(b);
        }
        b.life -= dt;
        if (hit || b.life <= 0 || b.x < 0 || b.y < 0 || b.x > SG.CONFIG.MAP_W || b.y > SG.CONFIG.MAP_H) this.bullets.splice(i, 1);
      }

      /* rays de laser : effet éphémère */
      for (let i = this.beams.length - 1; i >= 0; i--) { const b = this.beams[i]; b.t -= dt; if (b.t <= 0) this.beams.splice(i, 1); }

      /* particules */
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95; p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      /* séparation des coques + boucliers qui bloquent le passage (SPEC §5) */
      for (let i = 0; i < this.ships.length; i++) {
        const a = this.ships[i];
        for (let j = i + 1; j < this.ships.length; j++) {
          const b = this.ships[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 400 * 400) continue;
          const d = Math.sqrt(d2) || 0.01;
          /* bulle de bouclier de A contre B */
          for (const [sh, other] of [[a, b], [b, a]]) {
            if (sh.shieldPool > 0 && sh.shieldBrokenT <= 0 && sh.shieldRadius > 0) {
              const dd = Math.hypot(other.x - sh.x, other.y - sh.y);
              if (dd < sh.shieldRadius + other.radius()) {
                const push = (sh.shieldRadius + other.radius() - dd) * 2;
                other.vx += (other.x - sh.x) / dd * push * 3 * dt;
                other.vy += (other.y - sh.y) / dd * push * 3 * dt;
                other.x += (other.x - sh.x) / dd * push * dt * 2;
                other.y += (other.y - sh.y) / dd * push * dt * 2;
              }
            }
          }
          const minD = a.radius() * 0.6 + b.radius() * 0.6;
          if (d < minD) { // collision coque/coque
            const push = (minD - d) * 0.5;
            a.x -= dx / d * push; a.y -= dy / d * push;
            b.x += dx / d * push; b.y += dy / d * push;
          }
        }
      }

      /* toasts */
      for (let i = this.toasts.length - 1; i >= 0; i--) { this.toasts[i].t -= dt; if (this.toasts[i].t <= 0) this.toasts.splice(i, 1); }

      this.maintainAI();

      /* respawn du joueur : vaisseau de secours pré-créé à la station la plus proche (SPEC §6) */
      if (this.playerDied) {
        this.rescueTimer -= dt;
        if (this.rescueTimer <= 0) { this.playerDied = false; if (this.onRescue) this.onRescue(); }
      }
    }
  }

  SG.World = World;
})();
