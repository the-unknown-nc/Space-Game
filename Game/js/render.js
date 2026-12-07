/* render.js — rendu pixel art top-down : fond étoilé, stations, vaisseaux tuile par tuile,
   projectiles, particules, bulles de bouclier, épaves + compteurs, MINI-MAP grise (SPEC §7). */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  function hash(x, y) { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }

  const Render = {
    draw(ctx, world, cam, W, H) {
      const C = SG.CONFIG, z = cam.z;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#060609'; ctx.fillRect(0, 0, W, H);
      ctx.setTransform(z, 0, 0, z, W / 2 - cam.x * z, H / 2 - cam.y * z);

      /* étoiles déterministes par cellule de 256 px */
      const x0 = Math.floor((cam.x - W / 2 / z) / 256), x1 = Math.ceil((cam.x + W / 2 / z) / 256);
      const y0 = Math.floor((cam.y - H / 2 / z) / 256), y1 = Math.ceil((cam.y + H / 2 / z) / 256);
      ctx.fillStyle = '#3A3A4A';
      for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
        for (let k = 0; k < 4; k++) {
          const r1 = hash(cx * 4 + k, cy), r2 = hash(cx, cy * 4 + k);
          ctx.fillRect(cx * 256 + r1 * 256, cy * 256 + r2 * 256, 1.4, 1.4);
        }
      }
      /* bordure de map */
      ctx.strokeStyle = '#2A2A3A'; ctx.lineWidth = 4 / z;
      ctx.strokeRect(0, 0, C.MAP_W, C.MAP_H);

      /* stations */
      for (const st of world.stations) {
        ctx.fillStyle = '#1E2430'; ctx.fillRect(st.x - 44, st.y - 44, 88, 88);
        ctx.strokeStyle = '#8A8F98'; ctx.lineWidth = 2 / z; ctx.strokeRect(st.x - 44, st.y - 44, 88, 88);
        ctx.strokeStyle = '#4FC1E9'; ctx.strokeRect(st.x - 60, st.y - 60, 120, 120);
        ctx.fillStyle = '#E8C15A'; ctx.fillRect(st.x - 3, st.y - 3, 6, 6);
      }

      /* projectiles */
      ctx.fillStyle = '#FFE08A';
      for (const b of world.bullets) ctx.fillRect(b.x - 1, b.y - 1, 2.5, 2.5);

      /* vaisseaux */
      for (const s of world.ships) {
        if (Math.abs(s.x - cam.x) > W / 2 / z + 80 || Math.abs(s.y - cam.y) > H / 2 / z + 80) continue;
        this.drawShip(ctx, s, world);
      }

      /* particules */
      for (const p of world.particles) {
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.fillStyle = p.color; ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
      }
      ctx.globalAlpha = 1;

      /* étiquettes épaves (espace écran) */
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = '10px monospace'; ctx.textAlign = 'center';
      for (const s of world.ships) {
        if (!s.dead) continue;
        const sx = (s.x - cam.x) * z + W / 2, sy = (s.y - cam.y) * z + H / 2;
        if (sx < -40 || sy < -40 || sx > W + 40 || sy > H + 40) continue;
        const mm = Math.floor(s.wreckTimer / 60), ss = Math.floor(s.wreckTimer % 60);
        ctx.fillStyle = '#9A9A9A';
        ctx.fillText(`⧉ sans cœur — ${mm}:${String(ss).padStart(2, '0')}`, sx, sy - s.radius() * z - 6);
      }
    },

    drawShip(ctx, s, world) {
      const CATS = SG.CATS;
      ctx.save();
      ctx.translate(s.x, s.y); ctx.rotate(s.angle);
      if (s.dead) ctx.globalAlpha = 0.55;
      for (const m of s.mods) {
        const d = m.def;
        const px = m.gx - s.W / 2, py = m.gy - s.H / 2;
        ctx.fillStyle = s.dead ? '#55585E' : CATS[d.cat].color;
        ctx.fillRect(px, py, d.size[0], d.size[1]);
        if (m.hp < d.hp * 0.55 && !s.dead) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(px, py, d.size[0], d.size[1]); }
        if (d.cat === 'core' && !s.dead) { // lueur du moteur
          const g = 0.5 + 0.5 * Math.sin(world.time * 6 + s.id);
          ctx.fillStyle = `rgba(255,220,140,${0.35 + 0.3 * g})`;
          ctx.fillRect(px + 0.5, py + 0.5, d.size[0] - 1, d.size[1] - 1);
        }
        if (d.cat === 'gun' && !s.dead) { // canon orienté
          ctx.strokeStyle = '#E8705F'; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(px + d.size[0] / 2, py + d.size[1] / 2);
          ctx.lineTo(px + d.size[0] / 2 + Math.cos(g.aim !== undefined ? g.aim - s.angle : 0) * 3.5,
                     py + d.size[1] / 2 + Math.sin(g.aim !== undefined ? g.aim - s.angle : 0) * 3.5);
          ctx.stroke();
        }
        if (d.cat === 'tank') { ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.5; ctx.strokeRect(px + 0.5, py + 0.5, d.size[0] - 1, d.size[1] - 1); }
      }
      ctx.restore();

      /* bulle de bouclier */
      if (!s.dead && s.shieldPool > 0 && s.shieldRadius > 0) {
        ctx.strokeStyle = 'rgba(79,193,233,0.6)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.shieldRadius, 0, Math.PI * 2); ctx.stroke();
      }
      /* marqueur joueur */
      if (s.isPlayer) {
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.radius() + 6, 0, Math.PI * 2); ctx.stroke();
      }
      /* fumée d'épave */
      if (s.dead && Math.random() < 0.25) world.spawnParticles(s.x + (Math.random() - 0.5) * 10, s.y + (Math.random() - 0.5) * 10, 1, '#333');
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
        if (s.dead) { // icône épave ⧉
          ctx.fillStyle = shade; ctx.fillRect(bx - 2, by - 2, 4, 4);
          ctx.strokeStyle = '#C8C8C8'; ctx.lineWidth = 0.6; ctx.strokeRect(bx - 3, by - 3, 6, 6);
        } else { ctx.fillStyle = shade; ctx.fillRect(bx - 1.5, by - 1.5, 3, 3); }
      }
      ctx.strokeStyle = '#3A3A4A'; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
    }
  };

  SG.Render = Render;
})();
