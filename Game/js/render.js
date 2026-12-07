/* render.js — rendu pixel art top-down : DÉCOR GÉNÉRATIF (nébuleuses, astéroïdes, poussière —
   calculé à la volée par hash, quasi zéro ressource), flammes + fumée de réacteur, stations,
   vaisseaux (LOD auto quand dézoomé pour éviter le freeze), projectiles, MINI-MAP grise (SPEC §7). */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  /* hash déterministe 2D → [0,1) : tout le décor est régénéré à l'identique à chaque frame, sans stockage */
  function hash(x, y) { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }

  const NEBULAE = ['rgba(38,52,94,0.16)', 'rgba(70,38,84,0.14)', 'rgba(24,70,70,0.13)', 'rgba(84,52,30,0.12)'];
  const ROCKS = ['#3A3F4A', '#454B57', '#525863', '#2F333C'];
  const DECOR_CELL = 512;   // une cellule de décor = 512 px de monde
  const STAR_CELL = 256;

  const Render = {
    draw(ctx, world, cam, W, H) {
      const C = SG.CONFIG, z = cam.z;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#060609'; ctx.fillRect(0, 0, W, H);
      ctx.setTransform(z, 0, 0, z, W / 2 - cam.x * z, H / 2 - cam.y * z);

      const vx0 = cam.x - W / 2 / z, vx1 = cam.x + W / 2 / z;
      const vy0 = cam.y - H / 2 / z, vy1 = cam.y + H / 2 / z;

      if (C.DECOR) this.drawDecor(ctx, vx0, vx1, vy0, vy1);

      /* étoiles fines déterministes (masquées en fort dézoom : inutiles là) */
      if (z > 0.8) {
        const x0 = Math.floor(vx0 / STAR_CELL), x1 = Math.ceil(vx1 / STAR_CELL);
        const y0 = Math.floor(vy0 / STAR_CELL), y1 = Math.ceil(vy1 / STAR_CELL);
        ctx.fillStyle = '#3A3A4A';
        for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
          for (let k = 0; k < 4; k++) {
            const r1 = hash(cx * 4 + k, cy), r2 = hash(cx, cy * 4 + k);
            ctx.fillRect(cx * STAR_CELL + r1 * STAR_CELL, cy * STAR_CELL + r2 * STAR_CELL, 1.4, 1.4);
          }
        }
      }

      /* bordure de map */
      ctx.strokeStyle = '#2A2A3A'; ctx.lineWidth = 4 / z;
      ctx.strokeRect(0, 0, C.MAP_W, C.MAP_H);

      /* stations (visibles seulement) */
      for (const st of world.stations) {
        if (st.x < vx0 - 80 || st.x > vx1 + 80 || st.y < vy0 - 80 || st.y > vy1 + 80) continue;
        ctx.fillStyle = '#1E2430'; ctx.fillRect(st.x - 44, st.y - 44, 88, 88);
        ctx.strokeStyle = '#8A8F98'; ctx.lineWidth = 2 / z; ctx.strokeRect(st.x - 44, st.y - 44, 88, 88);
        ctx.strokeStyle = '#4FC1E9'; ctx.strokeRect(st.x - 60, st.y - 60, 120, 120);
        ctx.fillStyle = '#E8C15A'; ctx.fillRect(st.x - 3, st.y - 3, 6, 6);
      }

      /* projectiles : taille écran ~constante quelle que soit la caméra */
      const bs = Math.max(1.2, 3 / z);
      ctx.fillStyle = '#FFE08A';
      for (const b of world.bullets) ctx.fillRect(b.x - bs / 2, b.y - bs / 2, bs, bs);

      /* rays de laser : trait lumineux qui s'estompe (~0,1 s) */
      for (const b of world.beams || []) {
        const a = Math.max(0, b.t / b.max);
        ctx.globalAlpha = a * 0.45; ctx.strokeStyle = '#FF6B5A'; ctx.lineWidth = Math.max(2, 5 / z);
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        ctx.globalAlpha = a; ctx.lineWidth = Math.max(1, 1.6 / z);
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      /* vaisseaux : LOD automatique — en dézoomé, 1 rectangle/vaisseau au lieu de tous les modules.
         try/catch par vaisseau : un vaisseau fautif est sauté, JAMAIS tout l'écran (anti "canvas vide"). */
      for (const s of world.ships) {
        if (s.x < vx0 - 120 || s.x > vx1 + 120 || s.y < vy0 - 120 || s.y > vy1 + 120) continue;
        try { if (z < 1.2) this.drawShipFar(ctx, s, world, z); else this.drawShip(ctx, s, world); }
        catch (e) { /* vaisseau ignoré cette frame */ }
      }

      /* particules */
      const ps = Math.max(1, 2.5 / z);
      for (const p of world.particles) {
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.fillStyle = p.color; ctx.fillRect(p.x - ps / 2, p.y - ps / 2, ps, ps);
      }
      ctx.globalAlpha = 1;

      /* étiquettes (espace écran) */
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = '10px monospace'; ctx.textAlign = 'center';
      for (const st of world.stations) { // noms des stations quand on est dézoomé
        const sx = (st.x - cam.x) * z + W / 2, sy = (st.y - cam.y) * z + H / 2;
        if (sx < 0 || sy < 0 || sx > W || sy > H) continue;
        ctx.fillStyle = '#4FC1E9'; ctx.fillText('⌂ ' + st.name, sx, sy - 66 * z - 6);
      }
      for (const s of world.ships) {
        if (!s.dead) continue;
        const sx = (s.x - cam.x) * z + W / 2, sy = (s.y - cam.y) * z + H / 2;
        if (sx < -40 || sy < -40 || sx > W + 40 || sy > H + 40) continue;
        const mm = Math.floor(s.wreckTimer / 60), ss = Math.floor(s.wreckTimer % 60);
        ctx.fillStyle = '#9A9A9A';
        ctx.fillText(`⊕ sans cœur — ${mm}:${String(ss).padStart(2, '0')}`, sx, sy - Math.max(s.radius() * z, 10) - 6);
      }
    },

    /* DÉCOR GÉNÉRATIF : par cellule de 512 px, un hash décide (rien / nébuleuse / astéroïdes).
       Rien n'est stocké : régénéré à l'identique, uniquement pour les cellules visibles. */
    drawDecor(ctx, vx0, vx1, vy0, vy1) {
      const x0 = Math.floor(vx0 / DECOR_CELL), x1 = Math.floor(vx1 / DECOR_CELL);
      const y0 = Math.floor(vy0 / DECOR_CELL), y1 = Math.floor(vy1 / DECOR_CELL);
      for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
        const bx = cx * DECOR_CELL, by = cy * DECOR_CELL;
        const r0 = hash(cx * 7 + 3, cy * 5 + 1);
        if (r0 < 0.34) { // nébuleuse : 3 halos superposés
          ctx.fillStyle = NEBULAE[Math.floor(hash(cx, cy * 11) * NEBULAE.length)];
          for (let k = 0; k < 3; k++) {
            const nx = bx + hash(cx * 3 + k, cy) * DECOR_CELL, ny = by + hash(cx, cy * 3 + k) * DECOR_CELL;
            const nr = 90 + hash(cx + k, cy - k) * 170;
            ctx.beginPath(); ctx.arc(nx, ny, nr, 0, Math.PI * 2); ctx.fill();
          }
        } else if (r0 < 0.62) { // ceinture d'astéroïdes : amas de blocs gris
          const n = 5 + Math.floor(hash(cx * 13, cy * 17) * 9);
          for (let k = 0; k < n; k++) {
            const ax = bx + hash(cx * 31 + k, cy * 7) * DECOR_CELL, ay = by + hash(cx * 7, cy * 31 + k) * DECOR_CELL;
            const as = 2 + hash(cx + k * 5, cy + k * 3) * 7;
            ctx.fillStyle = ROCKS[Math.floor(hash(cx * k + 1, cy * k + 2) * ROCKS.length)];
            ctx.fillRect(ax, ay, as, as * (0.6 + hash(k, cx + cy) * 0.8));
          }
        }
        /* poussière spatiale très clairsemée */
        ctx.fillStyle = '#23232E';
        for (let k = 0; k < 3; k++) ctx.fillRect(bx + hash(cx * 97 + k, cy * 89) * DECOR_CELL, by + hash(cx * 89, cy * 97 + k) * DECOR_CELL, 1.2, 1.2);
      }
    },

    /* vaisseau de loin : un rectangle orienté + flamme des moteurs (perf : 120 IA sans freeze) */
    drawShipFar(ctx, s, world, z) {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle);
      if (s.thrusting && !s.dead && s.engines > 0) { // flamme moteur visible même de loin
        const len = 3 + Math.random() * 3;
        ctx.fillStyle = 'rgba(255,150,60,0.9)'; ctx.fillRect(-s.W / 2 - len, -s.H / 4, len, s.H / 2);
      }
      ctx.fillStyle = s.dead ? '#4A4D53' : (s.isPlayer ? '#FFFFFF' : (s.hasJammer ? '#3C3C44' : '#9A9FA8'));
      ctx.fillRect(-s.W / 2, -s.H / 2, s.W, s.H);
      if (s.isPlayer) { ctx.strokeStyle = '#E8C15A'; ctx.lineWidth = 1.2 / z; ctx.strokeRect(-s.W / 2 - 2, -s.H / 2 - 2, s.W + 4, s.H + 4); }
      ctx.restore();
    },

    drawShip(ctx, s, world) {
      const CATS = SG.CATS, C = SG.CONFIG;
      const z = (SG.game && SG.game.cam) ? SG.game.cam.z : 1;
      ctx.save();
      ctx.translate(s.x, s.y); ctx.rotate(s.angle);
      if (s.dead) ctx.globalAlpha = 0.55;
      let gunIdx = 0; // s.guns est construit dans l'ordre des modules gun (recompute)
      for (const m of s.mods) {
        const d = m.def;
        const px = m.gx - s.W / 2, py = m.gy - s.H / 2;
        ctx.fillStyle = s.dead ? '#55585E' : CATS[d.cat].color;
        ctx.fillRect(px, py, d.size[0], d.size[1]);
        if (m.hp < d.hp * 0.55 && !s.dead) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(px, py, d.size[0], d.size[1]); }
        if ((d.cat === 'core' || d.cat === 'engine') && !s.dead) { // lueur du cœur / des moteurs
          const g = 0.5 + 0.5 * Math.sin(world.time * 6 + s.id);
          ctx.fillStyle = `rgba(255,220,140,${0.35 + 0.3 * g})`;
          ctx.fillRect(px + 0.5, py + 0.5, d.size[0] - 1, d.size[1] - 1);
        }
        if (d.cat === 'gun' && !s.dead) { // canon orienté (aim = visée réelle du contrôle de tir)
          const gun = s.guns && s.guns[gunIdx];
          const aim = (gun && gun.aim !== undefined) ? gun.aim - s.angle : 0;
          gunIdx++;
          ctx.strokeStyle = '#E8705F'; ctx.lineWidth = 0.8 / z;
          ctx.beginPath(); ctx.moveTo(px + d.size[0] / 2, py + d.size[1] / 2);
          ctx.lineTo(px + d.size[0] / 2 + Math.cos(aim) * 3.5, py + d.size[1] / 2 + Math.sin(aim) * 3.5);
          ctx.stroke();
        }
        if (d.cat === 'tank') { ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.5 / z; ctx.strokeRect(px + 0.5, py + 0.5, d.size[0] - 1, d.size[1] - 1); }
      }
      if (s.thrusting && !s.dead && s.engines > 0) this.drawFlame(ctx, s, world); // jet UNIQUEMENT derrière les moteurs
      ctx.restore();

      /* fumée du réacteur : émise dans la direction d'échappement réelle des moteurs */
      if (s.thrusting && !s.dead && C.PARTICLES && Math.random() < 0.3 && world.particles.length < 500) {
        const mag = s.thrustVec ? Math.hypot(s.thrustVec.x, s.thrustVec.y) : 0;
        const ux = mag > 0 ? -s.thrustVec.x / mag : -1, uy = mag > 0 ? -s.thrustVec.y / mag : 0; // échappement = opposé de la poussée
        const cw = Math.cos(s.angle), sw = Math.sin(s.angle);
        const ex = s.x + (ux * cw - uy * sw) * (s.W / 2 + 3), ey = s.y + (ux * sw + uy * cw) * (s.H / 2 + 3);
        world.spawnParticles(ex, ey, 1, Math.random() < 0.5 ? '#B87A4A' : '#6E6E6E', 6);
      }

      /* bulle de bouclier : épaisseur d'écran constante */
      if (!s.dead && s.shieldPool > 0 && s.shieldRadius > 0) {
        ctx.strokeStyle = 'rgba(79,193,233,0.6)'; ctx.lineWidth = Math.max(1, 1.2 / z);
        ctx.beginPath(); ctx.arc(s.x, s.y, s.shieldRadius, 0, Math.PI * 2); ctx.stroke();
      }
      /* marqueur joueur */
      if (s.isPlayer) {
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(1, 1 / z);
        ctx.beginPath(); ctx.arc(s.x, s.y, s.radius() + 6, 0, Math.PI * 2); ctx.stroke();
      }
      /* fumée d'épave */
      if (s.dead && Math.random() < 0.25) world.spawnParticles(s.x + (Math.random() - 0.5) * 10, s.y + (Math.random() - 0.5) * 10, 1, '#333');
    },

    /* flamme de réacteur : UNIQUEMENT derrière les MOTEURS posés (le cœur est un générateur :
       lueur seulement, pas de jet). Chaque jet part dans le SENS du moteur (son échappement).
       Moteurs sous-alimentés = flamme plus courte. */
    drawFlame(ctx, s, world) {
      const eff = (s.effRatio !== undefined ? s.effRatio : 1);
      const len = (2.2 + 1.4 * Math.sin(world.time * 28 + s.id * 3) + Math.random() * 1.2) * Math.max(0.25, eff);
      for (const m of s.mods) {
        const d = m.def;
        if (d.cat !== 'engine') continue;
        const e = SG.ENGINE_EXHAUST[m.rot || 0];
        const px = m.gx - s.W / 2 + d.size[0] / 2, py = m.gy - s.H / 2 + d.size[1] / 2;
        ctx.save();
        ctx.translate(px, py); ctx.rotate(Math.atan2(e[1], e[0])); // +x local = échappement
        ctx.fillStyle = 'rgba(255,140,50,0.85)';
        ctx.fillRect(d.size[0] / 2 - 0.5, -d.size[1] * 0.3, len, d.size[1] * 0.6);
        ctx.fillStyle = 'rgba(255,235,170,0.95)';
        ctx.fillRect(d.size[0] / 2 - 0.5, -d.size[1] * 0.18, len * 0.45, d.size[1] * 0.36);
        ctx.restore();
      }
    },

    /* MINI-MAP : haut-droite, fond noir, gris clair → gris foncé selon les cœurs (SPEC §7) */
    drawMinimap(ctx, world, player, globalMode, W, H) {
      const C = SG.CONFIG, size = C.MINIMAP;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, size, size);

      const ref = player || { x: C.MAP_W / 2, y: C.MAP_H / 2 };
      const localRadius = 4000;
      const scale = globalMode ? size / C.MAP_W : size / (localRadius * 2);
      const cxg = globalMode ? C.MAP_W / 2 : ref.x, cyg = globalMode ? C.MAP_H / 2 : ref.y;
      const toX = (x) => (x - cxg) * scale + size / 2;
      const toY = (y) => (y - cyg) * scale + size / 2;

      /* stations : toujours visibles */
      ctx.fillStyle = '#8A8F98';
      for (const st of world.stations) ctx.fillRect(toX(st.x) - 2, toY(st.y) - 2, 4, 4);

      /* cadran de détection en mode local */
      if (!globalMode) {
        const rr = (player ? player.radarRange : localRadius) * scale;
        ctx.strokeStyle = '#22303A'; ctx.beginPath();
        ctx.arc(size / 2, size / 2, Math.min(rr, size / 2), 0, Math.PI * 2); ctx.stroke();
      }

      for (const s of world.ships) {
        const d = Math.hypot(s.x - ref.x, s.y - ref.y);
        if (!globalMode && d > (player ? player.radarRange : localRadius)) continue; // détection (SPEC §7)
        if (globalMode && !s.dead && s.cores < 7) continue;                          // vue globale : monstres seulement
        const bx = toX(s.x), by = toY(s.y);
        if (s.isPlayer) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx - 2, by - 2, 4, 4); continue; }
        let shade;
        if (s.dead) { shade = '#6E6E6E'; }                                          // épave : gris moyen fixe
        else if (s.hasJammer && !s.isPlayer) shade = C.JAMMED_SHADE;                // brouillé → gris foncé forcé (SPEC §7)
        else {
          const n = Math.max(1, Math.min(8, s.cores));                              // PLUS de cœurs = PLUS visible
          shade = C.GRAY_SHADES[n - 1];
        }
        if (s.dead) { // icône épave
          ctx.fillStyle = shade; ctx.fillRect(bx - 2, by - 2, 4, 4);
          ctx.strokeStyle = '#C8C8C8'; ctx.lineWidth = 0.6; ctx.strokeRect(bx - 3, by - 3, 6, 6);
        } else { ctx.fillStyle = shade; ctx.fillRect(bx - 1.5, by - 1.5, 3, 3); }
      }
      ctx.strokeStyle = '#3A3A4A'; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
    }
  };

  SG.Render = Render;
})();
