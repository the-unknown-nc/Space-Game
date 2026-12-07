/* ui.js — HUD minimal (essence %, conso fuel %/s, énergie W), WORKSHOP refait (grille zoomable
   molette + pan clic droit, palette en cartes 3/rangée, filtres en haut), MARCHÉ (fuel ±indices,
   -30 %), panneau ⚙ (paramètres + aide), toasts. L'UI informe, ne prescrit jamais d'objectif. */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  const $ = (id) => document.getElementById(id);
  /* montants EXACTS sous 1 Md (l'arrondi « 10,00M$ » masquait les vrais soldes et faisait
     croire à un refus injustifié) ; Md$/M$ au-delà d'1 million */
  const fmt$ = (n) => {
    if (!isFinite(n)) return '— $';
    if (n >= 1e9) return (n / 1e9).toFixed(2).replace('.', ',') + ' Md$';
    if (n >= 1e6) return (n / 1e6).toFixed(2).replace('.', ',') + ' M$';
    return (Math.round(n * 100) / 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' $';
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const UI = {
    init(game) {
      this.game = game;
      this.world = game.world;
      this.selModule = null;
      this.filterCat = 'all';
      this.filterMax = '';
      this.filterPrec = 'all';
      this.hover = null;
      this.ghostRot = 0;                   // orientation du moteur en surimpression (R/T dans l'atelier)
      this.cell = 16;                      // zoom de la grille workshop (6..40, molette)
      this.vx = 0; this.vy = 0;            // coin de vue (pan) en cases
      this.pan = null;                     // drag clic droit en cours
      this.globalMap = false;

      this.wscan = $('wscan'); this.wctx = this.wscan.getContext('2d');
      this.bindWorkshop(); this.bindMarket(); this.bindSettings(); this.bindGear();
    },

    toast(msg, color) {
      const box = $('toasts');
      const el = document.createElement('div');
      el.className = 'toast'; el.textContent = msg;
      if (color) el.style.borderColor = color;
      box.appendChild(el);
      setTimeout(() => el.remove(), 4200);
      while (box.children.length > 5) box.firstChild.remove();
    },

    /* ================= HUD MINIMAL (demande joueur : rien d'autre à l'écran) ================= */
    updateHUD() {
      const p = this.game.player, w = this.world;
      if (!p) return;
      const uf = p.fuel.pool + p.fuel.hot;
      const pct = p.ufCap > 0 ? Math.round(uf / p.ufCap * 100) : 0;
      const burn = p.ufCap > 0 ? (p.lastBurn / p.ufCap * 100) : 0;
      $('h-fuel').textContent = `⛽ essence ${pct} % (${Math.round(uf)}/${p.ufCap} UF)`;
      $('h-burn').textContent = `conso fuel ${burn.toFixed(1)} %/s`;
      const wUsed = Math.min(p.wDemand, p.wSupply) * (p.effRatio !== undefined ? p.effRatio : p.powerRatio) + p.gunDraw * p.gunRatio;
      const wEl = $('h-w');
      wEl.textContent = `⚡ énergie ${Math.round(wUsed)}/${p.wSupply} W${p.powerRatio < 1 ? ' — moteurs ×' + p.powerRatio.toFixed(2) : ''}`;
      wEl.style.color = p.powerRatio < 1 ? '#D8574E' : '#4FC1E9';
      $('h-speed').textContent = `${Math.round(Math.hypot(p.vx, p.vy))} px/s`;
      const near = w.nearestStation(p.x, p.y);
      const idx = near.st ? w.stationIndex(near.st, w.time) : 1;
      $('h-dock').textContent = `⚓ ${near.st ? near.st.name : '—'} · ${Math.round(near.dist)} px · indice ×${idx.toFixed(2)} — [B] workshop · [M] marché (partout)`;
      $('h-minimap-label').textContent = this.globalMap ? 'CARTE GLOBALE (cœurs 7+)' : 'DÉTECTION LOCALE';
    },

    /* ================= ENGRENAGE / PARAMÈTRES + AIDE ================= */
    bindGear() { $('gear').onclick = () => this.toggleHelp(); },
    bindSettings() {
      $('help-close').onclick = () => this.closeAll();
      $('s-zoom').oninput = (e) => { this.game.cam.z = SG.CONFIG.ZOOM_MIN * Math.pow(SG.CONFIG.ZOOM_MAX / SG.CONFIG.ZOOM_MIN, e.target.value / 100); };
      $('s-frame').onclick = () => { this.game.autoFrame(); this.closeAll(); };
      $('s-particles').onchange = (e) => { SG.CONFIG.PARTICLES = e.target.checked; };
      $('s-decor').onchange = (e) => { SG.CONFIG.DECOR = e.target.checked; };
    },
    syncSettings() {
      const c = this.game.cam, C = SG.CONFIG;
      $('s-zoom').value = Math.round(100 * Math.log(c.z / C.ZOOM_MIN) / Math.log(C.ZOOM_MAX / C.ZOOM_MIN));
      $('s-money').textContent = fmt$(this.world.money);
      $('s-particles').checked = !!SG.CONFIG.PARTICLES;
      $('s-decor').checked = !!SG.CONFIG.DECOR;
    },
    toggleHelp() {
      const h = $('help');
      h.classList.toggle('hidden');
      this.game.paused = !h.classList.contains('hidden');
      if (!h.classList.contains('hidden')) this.syncSettings();
    },

    /* ================= WORKSHOP ================= */
    bindWorkshop() {
      $('w-close').onclick = () => this.closeAll();
      $('w-cat').onchange = (e) => { this.filterCat = e.target.value; this.renderPalette(); };
      $('w-maxprice').oninput = (e) => { this.filterMax = e.target.value; this.renderPalette(); };
      $('w-prec').onchange = (e) => { this.filterPrec = e.target.value; this.renderPalette(); };
      $('w-rot-ccw').onclick = () => this.rotateEngine(-1);
      $('w-rot-cw').onclick = () => this.rotateEngine(1);
      $('w-save').onclick = () => this.saveBuild();
      $('w-load').onchange = (e) => this.loadBuild(e.target.value);
      $('w-preset').onclick = () => this.applyPreset();
      $('w-launch').onclick = () => this.closeAll();

      this.wscan.addEventListener('mousemove', (e) => {
        const r = this.wscan.getBoundingClientRect();
        this.hover = { gx: Math.floor(this.vx + (e.clientX - r.left) / this.cell), gy: Math.floor(this.vy + (e.clientY - r.top) / this.cell) };
        if (this.pan) { // pan clic droit
          const dx = e.clientX - this.pan.mx, dy = e.clientY - this.pan.my;
          if (Math.abs(dx) + Math.abs(dy) > 4) this.pan.moved = true;
          this.vx = this.pan.vx - dx / this.cell; this.vy = this.pan.vy - dy / this.cell;
          this.clampView();
        }
        this.drawGrid();
      });
      this.wscan.addEventListener('mouseleave', () => { this.hover = null; this.drawGrid(); });
      this.wscan.addEventListener('click', () => this.placeSelected());
      this.wscan.addEventListener('contextmenu', (e) => e.preventDefault());
      /* clic droit = retirer un module ; clic droit GLISSÉ = déplacer la vue */
      this.wscan.addEventListener('mousedown', (e) => {
        if (e.button === 2) this.pan = { mx: e.clientX, my: e.clientY, vx: this.vx, vy: this.vy, moved: false };
      });
      window.addEventListener('mouseup', (e) => {
        if (e.button !== 2 || !this.pan) return;
        const dragged = this.pan.moved; this.pan = null;
        if (!dragged) this.removeAt();
        this.drawGrid();
      });
      /* molette sur la grille : zoom centré sur le curseur */
      this.wscan.addEventListener('wheel', (e) => {
        e.preventDefault();
        const r = this.wscan.getBoundingClientRect();
        const mx = e.clientX - r.left, my = e.clientY - r.top;
        const wx = this.vx + mx / this.cell, wy = this.vy + my / this.cell;
        this.cell = clamp(this.cell * (e.deltaY < 0 ? 1.15 : 1 / 1.15), 6, 40);
        this.vx = wx - mx / this.cell; this.vy = wy - my / this.cell;
        this.clampView(); this.drawGrid();
      }, { passive: false });

      this.renderPalette();

      /* R / T dans l'atelier : orienter un moteur (posé sous le curseur, sinon le fantôme) */
      window.addEventListener('keydown', (e) => {
        if ($('workshop').classList.contains('hidden')) return;
        const k = e.key.toLowerCase();
        if (k === 'r') this.rotateEngine(1);
        if (k === 't') this.rotateEngine(-1);
      });
    },

    /* pivoter un moteur : celui sous le curseur s'il existe, sinon le fantôme en cours de placement */
    rotateEngine(dir) {
      const p = this.game.player;
      if (!p || p.dead) return;
      if (this.hover) {
        const idx = p.occ[p.key(this.hover.gx, this.hover.gy)];
        if (idx >= 0 && p.mods[idx].def.cat === 'engine') {
          const m = p.mods[idx];
          m.rot = ((m.rot + dir) % 4 + 4) % 4;
          p.recompute(); this.drawGrid();
          return;
        }
      }
      if (this.selModule && this.selModule.cat === 'engine') { this.ghostRot = ((this.ghostRot + dir) % 4 + 4) % 4; this.drawGrid(); }
    },

    clampView() {
      const g = SG.CONFIG.GRID, vis = this.wscan.width / this.cell;
      this.vx = clamp(this.vx, 0, Math.max(0, g - vis));
      this.vy = clamp(this.vy, 0, Math.max(0, g - vis));
    },
    centerView() { // centre la vue sur le vaisseau
      const p = this.game.player, vis = this.wscan.width / this.cell;
      const cx = p ? p.W / 2 : SG.CONFIG.GRID / 2;
      this.vx = clamp(cx - vis / 2, 0, Math.max(0, SG.CONFIG.GRID - vis));
      this.vy = this.vx;
    },

    openWorkshop() {
      $('workshop').classList.remove('hidden');
      this.centerView();
      this.refreshBuildList();
      this.drawGrid();
    },
    closeAll() {
      const p = this.game.player;
      if (p) p.initialMods = p.mods.length; // l'état « à l'amarrage » fixe l'accès siphon
      $('workshop').classList.add('hidden');
      $('market').classList.add('hidden');
      $('help').classList.add('hidden');
      this.game.paused = false;
      this.game.autosave();
      if (this.game.autoFrame) this.game.autoFrame(); // recadre le vaisseau à ~75 % de l'écran
    },

    refreshBuildList() {
      const sel = $('w-load');
      sel.innerHTML = '<option value="">— charger un build —</option>';
      const builds = this.game.builds;
      for (const name of Object.keys(builds)) {
        const o = document.createElement('option'); o.value = name; o.textContent = name; sel.appendChild(o);
      }
    },

    /* palette : CARTES 3 par rangée (demande joueur), filtres en haut */
    renderPalette() {
      const list = $('plist'); list.innerHTML = '';
      const max = parseFloat(this.filterMax) || Infinity;
      let all = SG.MODULES.filter((m) =>
        (this.filterCat === 'all' || m.cat === this.filterCat) &&
        m.price <= max &&
        (this.filterPrec === 'all' || m.precision === this.filterPrec || (!m.precision && this.filterPrec === 'none')));
      $('p-count').textContent = `${SG.MODULES.length} modules · ${all.length} affichés`;
      all = all.slice(0, 180); // liste virtuelle simple
      for (const m of all) {
        const el = document.createElement('div');
        el.className = 'mod-card' + (this.selModule === m ? ' sel' : '');
        const stats = [];
        if (m.damage) stats.push(`${m.damage} dmg × ${m.rate}/s`);
        if (m.range) stats.push(`${m.range}px`);
        if (m.precision) stats.push(m.precision === 'predictive' ? 'préd.' : 'in-sight');
        if (m.extra.weapon === 'laser') stats.push('LASER');
        if (m.extra.thrust) stats.push(`poussée ${m.extra.thrust} · ${m.extra.wNeed} W`);
        if (m.extra.wGen) stats.push(`+${m.extra.wGen} W`);
        if (m.wShot) stats.push(`${m.wShot} W/tir`);
        if (m.extra.cap) stats.push(`${m.extra.cap} UF`);
        if (m.extra.pool) stats.push(`bouclier ${m.extra.pool}`);
        if (m.extra.radarRange) stats.push(`radar +${m.extra.radarRange}`);
        if (m.extra.siphonRate) stats.push(`${m.extra.siphonRate} UF/s`);
        stats.push(`${m.weight}kg`, `${m.hp}PV`, `${m.size[0]}×${m.size[1]}`);
        el.innerHTML = `<div class="chip" style="background:${SG.CATS[m.cat].color}"></div>` +
          `<div class="mc-body"><b title="${m.name}">${m.name}</b><span class="mc-stats">${stats.join(' · ')}</span></div>` +
          `<span class="price">${fmt$(m.price)}</span>`;
        el.onclick = () => {
          this.selModule = m;
          if (m.cat === 'engine') this.toast('Blueprint : flèche BLEUE = poussée, orange = échappement. R/T ou ⟲⟳ pour changer le sens', '#E3C13C');
          this.renderPalette(); this.drawGrid();
        };
        list.appendChild(el);
      }
    },

    drawGrid() {
      const p = this.game.player, ctx = this.wctx, cell = this.cell, g = SG.CONFIG.GRID;
      const size = this.wscan.width;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#0A0A0F'; ctx.fillRect(0, 0, size, size);
      ctx.translate(-this.vx * cell, -this.vy * cell);
      ctx.strokeStyle = '#16161F';
      const gx0 = Math.floor(this.vx), gx1 = Math.ceil(this.vx + size / cell);
      const gy0 = Math.floor(this.vy), gy1 = Math.ceil(this.vy + size / cell);
      for (let i = gx0; i <= gx1; i++) { ctx.beginPath(); ctx.moveTo(i * cell, gy0 * cell); ctx.lineTo(i * cell, gy1 * cell); ctx.stroke(); }
      for (let j = gy0; j <= gy1; j++) { ctx.beginPath(); ctx.moveTo(gx0 * cell, j * cell); ctx.lineTo(gx1 * cell, j * cell); ctx.stroke(); }
      /* zone de grille (40×40) délimitée */
      ctx.strokeStyle = '#3A3A4A'; ctx.strokeRect(0, 0, g * cell, g * cell);
      if (!p) return;
      for (const m of p.mods) { // modules séparés : 1px de marge + liseré sombre, jamais « collés »
        ctx.fillStyle = SG.CATS[m.def.cat].color;
        ctx.fillRect(m.gx * cell + 1, m.gy * cell + 1, m.def.size[0] * cell - 2, m.def.size[1] * cell - 2);
        ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.lineWidth = 1;
        ctx.strokeRect(m.gx * cell + 1.5, m.gy * cell + 1.5, m.def.size[0] * cell - 3, m.def.size[1] * cell - 3);
        if (m.hp < m.def.hp * 0.55) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(m.gx * cell + 1, m.gy * cell + 1, m.def.size[0] * cell - 2, m.def.size[1] * cell - 2); }
      }
      /* blueprint sur les moteurs DÉJÀ posés : flèche bleue = poussée, orange = échappement */
      for (const m of p.mods) {
        if (m.def.cat !== 'engine') continue;
        const cx = (m.gx + m.def.size[0] / 2) * cell, cy = (m.gy + m.def.size[1] / 2) * cell;
        this.drawEngineArrows(ctx, cx, cy, m.rot || 0, cell * 0.9);
      }
      /* FANTÔME BLEU : aperçu du module AVANT placement + comment il agira (demande joueur) */
      if (this.hover && this.selModule && !p.dead) {
        const def = this.selModule, ex = def.extra || {};
        const ok = p.canPlace(def, this.hover.gx, this.hover.gy) && this.world.money >= def.price;
        const cx = (this.hover.gx + def.size[0] / 2) * cell, cy = (this.hover.gy + def.size[1] / 2) * cell;
        ctx.fillStyle = 'rgba(79,193,233,0.40)';
        ctx.fillRect(this.hover.gx * cell + 1, this.hover.gy * cell + 1, def.size[0] * cell - 2, def.size[1] * cell - 2);
        ctx.strokeStyle = ok ? 'rgba(105,194,90,0.95)' : 'rgba(216,87,78,0.95)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(this.hover.gx * cell + 1, this.hover.gy * cell + 1, def.size[0] * cell - 2, def.size[1] * cell - 2);
        ctx.font = `${Math.max(9, cell * 0.55)}px monospace`; ctx.textAlign = 'center';
        if (def.cat === 'engine') {
          const e = SG.ENGINE_EXHAUST[this.ghostRot];
          this.drawEngineArrows(ctx, cx, cy, this.ghostRot, cell * 1.6);
          ctx.fillStyle = '#4FC1E9';
          ctx.fillText('POUSSÉE', cx - e[0] * cell * 2.4, cy - e[1] * cell * 2.4);
        } else if (def.cat === 'gun') {
          const rng = Math.min(def.range / 32, 26) * cell; // portée à l'échelle 1/32
          ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(199,74,68,0.85)'; ctx.lineWidth = 1.2;
          if (def.coverage === null) { // frontal : cône ±0,44 rad vers l'avant du vaisseau (+x)
            ctx.beginPath(); ctx.arc(cx, cy, rng, -0.44, 0.44); ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(-0.44) * rng, cy + Math.sin(-0.44) * rng); ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(0.44) * rng, cy + Math.sin(0.44) * rng); ctx.stroke();
          } else { // tourelle 360°
            ctx.beginPath(); ctx.arc(cx, cy, rng, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.setLineDash([]);
          ctx.fillStyle = '#C74A44'; ctx.fillText(`${def.range}px`, cx, cy - rng - 3);
        } else if (def.cat === 'shield') {
          ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(79,193,233,0.8)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(cx, cy, Math.min(ex.radius, 26) * cell, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#4FC1E9'; ctx.fillText(`bulle ${ex.radius}px`, cx, cy - Math.min(ex.radius, 26) * cell - 3);
        } else if (def.cat === 'radar') {
          ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(95,160,82,0.8)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(cx, cy, Math.min(ex.radarRange / 32, 26) * cell, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#5FA052'; ctx.fillText(`radar +${ex.radarRange}`, cx, cy - Math.min(ex.radarRange / 32, 26) * cell - 3);
        } else if (def.cat === 'siphon') {
          ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(169,143,107,0.85)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(cx, cy, 3.75 * cell, 0, Math.PI * 2); ctx.stroke(); // portée réelle 60 px
          ctx.setLineDash([]);
          ctx.fillStyle = '#A98F6B'; ctx.fillText(`${ex.siphonRate} UF/s`, cx, cy - 3.75 * cell - 3);
        } else if (def.cat === 'core') {
          ctx.fillStyle = '#F2E9DC'; ctx.fillText(`+${ex.wGen} W`, cx, cy - 6);
        } else if (def.cat === 'tank') {
          ctx.fillStyle = '#E0863C'; ctx.fillText(`${ex.cap >= 1000 ? Math.round(ex.cap / 100) / 10 + 'k' : ex.cap} UF`, cx, cy - 6);
        }
        ctx.textAlign = 'left';
      }
      this.updateWStats();
      this.updateRotPanel();
    },

    /* flèches moteur BLUEPRINT : grosse flèche BLEUE = POUSSÉE (le vaisseau avance là),
       petite flèche orange = ÉCHAPPEMENT (sens du jet, opposé — Newton) */
    drawEngineArrows(ctx, cx, cy, rot, L) {
      const e = SG.ENGINE_EXHAUST[rot || 0];
      const arrow = (dx, dy, color, head, lw) => {
        const px = cx + dx * L, py = cy + dy * L;
        ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(px + dx * head, py + dy * head);
        ctx.lineTo(px - dx * head - dy * head * 0.8, py - dy * head + dx * head * 0.8);
        ctx.lineTo(px - dx * head + dy * head * 0.8, py - dy * head - dx * head * 0.8);
        ctx.closePath(); ctx.fill();
      };
      arrow(e[0], e[1], '#FF9C3C', 3.5, 1.4);  // échappement (jet)
      arrow(-e[0], -e[1], '#4FC1E9', 5.5, 2.6); // poussée (bleu dominant)
    },

    /* mini-panneau BLUEPRINT : sens du moteur sélectionné/survolé, cliquable ⟲/⟳ */
    updateRotPanel() {
      const p = this.game.player, panel = $('w-rot');
      if (!panel) return;
      let rot = null, placed = false;
      if (p && this.hover) {
        const idx = p.occ[p.key(this.hover.gx, this.hover.gy)];
        if (idx >= 0 && p.mods[idx].def.cat === 'engine') { rot = p.mods[idx].rot || 0; placed = true; }
      }
      if (rot === null && this.selModule && this.selModule.cat === 'engine') rot = this.ghostRot;
      if (rot === null) { panel.classList.add('hidden'); return; }
      panel.classList.remove('hidden');
      $('w-rot-dir').textContent = 'Le vaisseau avance : ' + ['→ avant', '↓ bas', '← arrière', '↑ haut'][rot] +
        (placed ? ' — moteur posé (R/T ou ⟲⟳)' : ' — fantôme (R/T ou ⟲⟳)');
      const cv = $('w-rot-preview'), c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      c.save(); c.translate(cv.width / 2, cv.height / 2);
      c.setLineDash([4, 3]); c.strokeStyle = '#4FC1E9'; c.lineWidth = 1.5;
      c.strokeRect(-13, -13, 26, 26); c.setLineDash([]);
      const e = SG.ENGINE_EXHAUST[rot || 0];
      this.blueArrow(c, e[0] * 16, e[1] * 16, '#FF9C3C', 5);   // échappement
      this.blueArrow(c, -e[0] * 24, -e[1] * 24, '#4FC1E9', 9); // poussée
      c.fillStyle = '#4FC1E9'; c.font = '9px monospace'; c.textAlign = 'center';
      c.fillText('POUSSÉE', -e[0] * 31, -e[1] * 31 + 3);
      c.restore();
    },
    blueArrow(c, dx, dy, color, head) {
      c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(dx, dy); c.stroke();
      const a = Math.atan2(dy, dx);
      c.beginPath();
      c.moveTo(dx + Math.cos(a) * head, dy + Math.sin(a) * head);
      c.lineTo(dx + Math.cos(a + 2.5) * head, dy + Math.sin(a + 2.5) * head);
      c.lineTo(dx + Math.cos(a - 2.5) * head, dy + Math.sin(a - 2.5) * head);
      c.closePath(); c.fill();
    },

    updateWStats() {
      const p = this.game.player, w = this.world;
      if (!p) return;
      $('w-money').textContent = fmt$(w.money);
      const wCol = p.powerRatio < 1 ? '#D8574E' : '#69C25A';
      $('w-stats').innerHTML =
        `Masse <b>${Math.round(p.mass)} kg</b> · Poussée <b>${Math.round(p.thrust)}</b>${p.powerRatio < 1 ? ` <span style="color:#D8574E">(brute ${Math.round(p.thrustRaw)} — moteurs ×${p.powerRatio.toFixed(2)})</span>` : ''} (${p.engines} moteur${p.engines > 1 ? 's' : ''}) · V max <b>${Math.round(p.vmax)} px/s</b><br>` +
        `Énergie <b style="color:${wCol}">${Math.round(p.wDemand)} / ${p.wSupply} W</b> — le cœur brûle le fuel et produit le W ; moteurs et canons consomment.` +
        (p.guns.length ? ` Canons ×${p.gunRatio.toFixed(2)}` : '') + '<br>' +
        `UF <b>${Math.round(p.fuel.pool + p.fuel.hot)}/${p.ufCap}</b> (type F${p.tankFuelType})<br>` +
        `Cœurs <b>${p.cores}</b> (signature ${p.hasJammer ? 'brouillée' : SG.CONFIG.GRAY_SHADES[Math.max(0, Math.min(7, p.cores - 1))]}) · ` +
        `Radar <b>${Math.round(p.radarRange)}px</b> · Siphon <b>${p.siphonRate} UF/s</b><br>` +
        `Équilibre moteur <b style="color:${Math.abs(p.torqueArmY) > 2 ? '#D8574E' : '#69C25A'}">${Math.abs(p.torqueArmY) < 0.5 ? 'parfait' : (p.torqueArmY > 0 ? '+' : '') + p.torqueArmY.toFixed(1) + ' px'}</b>` +
        (Math.abs(p.torqueArmY) > 2 ? ' — désaxé : le vaisseau pivotera en poussant !' : '') + '<br>' +
        `Valeur coque <b>${fmt$(p.value)}</b>`;
    },

    placeSelected() {
      const p = this.game.player, w = this.world;
      if (!p || !this.selModule || !this.hover || p.dead) return;
      if (w.money < this.selModule.price) { this.toast(`Fonds insuffisants : il manque ${fmt$(this.selModule.price - w.money)} (solde ${fmt$(w.money)})`, '#D8574E'); return; }
      const mod = p.place(this.selModule, this.hover.gx, this.hover.gy, this.ghostRot);
      if (!mod) { this.toast('Placement invalide (chevauchement / non contigu / hors zone)', '#D8574E'); return; }
      w.money -= this.selModule.price;
      this.drawGrid();
    },
    removeAt() {
      const p = this.game.player, w = this.world;
      if (!p || !this.hover || p.dead) return;
      const def = p.removeAt(this.hover.gx, this.hover.gy);
      if (!def) return;
      const refund = def.price * SG.CONFIG.RESALE; // revente à -30 % (SPEC §4)
      w.money += refund;
      this.toast(`Module revendu : +${fmt$(refund)} (-30 %)`, '#E8C15A');
      this.drawGrid();
    },

    applyPreset(opts) { /* vaisseau de départ : cœur + réservoir + 2 MOTEURS équilibrés (couple nul) + coques ; gratuit = secours */
      const free = !!(opts && opts.free);
      const p = this.game.player, w = this.world;
      const find = (cat, tier, incl) => SG.MODULES.find((m) => m.cat === cat && m.tier === tier && (!incl || incl(m)));
      const core = find('core', 0, (m) => m.extra.fuelType === 1 && m.size[0] === 1);
      const tank = find('tank', 0, (m) => m.size[0] === 2 && m.extra.cap === 300);
      const engine = find('engine', 0, (m) => m.size[0] === 1 && m.name.includes('standard'));
      const hull = find('hull', 0, (m) => m.name.includes('standard'));
      while (p.mods.length) p.removeAt(p.mods[0].gx, p.mods[0].gy);
      if (!free) w.money = SG.CONFIG.START_MONEY;
      const put = (def, x, y) => { if (def && (free || w.money >= def.price)) { p.place(def, x, y); if (!free) w.money -= def.price; } };
      put(core, 19, 18); put(tank, 19, 20);           // cœur 1x2 (19..19, 18..19) · réservoir 2x2 (19..20, 20..21)
      put(engine, 18, 19); put(engine, 21, 20);       // moteurs gy 19 / 20 : bras de couple nul
      [[18, 18], [20, 18], [18, 20], [21, 19], [18, 21], [21, 21], [19, 22], [20, 22]].forEach(([x, y]) => put(hull, x, y));
      p.fuel.pool = Math.min(p.ufCap, 50); // réserve de démarrage offerte à la station
      p.initialMods = p.mods.length;
      this.drawGrid();
      if (!opts || !opts.silent) this.toast(`Vaisseau de départ assemblé (${fmt$(p.value)}) + 50 UF offertes`, '#69C25A');
    },

    saveBuild() {
      const p = this.game.player;
      if (!p.mods.length) { this.toast('Vaisseau vide', '#D8574E'); return; }
      const name = prompt('Nom du build :', 'Build ' + (Object.keys(this.game.builds).length + 1));
      if (!name) return;
      this.game.builds[name] = p.mods.map((m) => ({ id: m.def.id, gx: m.gx, gy: m.gy, rot: m.rot || 0 }));
      this.game.saveBuilds();
      this.refreshBuildList();
      this.toast(`Build « ${name} » sauvegardé`, '#69C25A');
    },
    loadBuild(name) {
      if (!name) return;
      const p = this.game.player, w = this.world, data = this.game.builds[name];
      if (!data) return;
      while (p.mods.length) p.removeAt(p.mods[0].gx, p.mods[0].gy);
      for (const rec of data) {
        const def = SG.MODULE_BY_ID[rec.id];
        if (!def) continue;
        if (w.money >= def.price && p.canPlace(def, rec.gx, rec.gy)) { p.place(def, rec.gx, rec.gy, rec.rot); w.money -= def.price; }
      }
      p.initialMods = p.mods.length;
      this.drawGrid();
      this.toast(`Build « ${name} » chargé (modules manquants achetés)`, '#69C25A');
    },

    /* ================= MARCHÉ ================= */
    bindMarket() {
      $('m-close').onclick = () => this.closeAll();
      $('m-buy100').onclick = () => this.buyFuel(100);
      $('m-buy500').onclick = () => this.buyFuel(500);
      $('m-buyfull').onclick = () => this.buyFuel(Infinity);
      $('m-sellfuel').onclick = () => this.sellFuel();
    },
    openMarket() {
      $('market').classList.remove('hidden');
      this.refreshMarket();
    },
    refreshMarket() {
      /* marché accessible PARTOUT : le prix suit l'indice de la station la plus proche */
      const p = this.game.player, w = this.world;
      const near = w.nearestStation(p.x, p.y);
      const st = near.st;
      if (!st) { this.closeAll(); return; }
      const idx = w.stationIndex(st, w.time);
      const base = SG.FUEL[p.tankFuelType - 1].price;
      const price = base * idx;
      const far = near.dist > SG.CONFIG.DOCK_DIST ? ` (à ${Math.round(near.dist)} px de ${st.name})` : '';
      $('m-title').textContent = `MARCHÉ — indice de ${st.name} : ×${idx.toFixed(2)}${far}`;
      $('m-fuelinfo').innerHTML =
        `Votre réservoir : type <b>F${p.tankFuelType}</b> (${SG.FUEL[p.tankFuelType - 1].name})<br>` +
        `Prix ici : <b>${price.toFixed(price < 1 ? 4 : 2)} $/UF</b> · capacité <b>${Math.round(p.fuel.pool + p.fuel.hot)}/${p.ufCap} UF</b><br>` +
        `Fuel légitime : ${Math.round(p.fuel.pool)} UF · fuel volé : <b>${Math.round(p.fuel.hot)} UF</b> (revente -30 %)`;
      $('m-money').textContent = fmt$(w.money);
      this._price = price;
    },
    buyFuel(uf) {
      const p = this.game.player, w = this.world;
      const free = p.ufCap - p.fuel.pool - p.fuel.hot;
      const n = Math.min(uf === Infinity ? free : uf, free);
      if (n <= 0) { this.toast('Réservoirs pleins', '#D8574E'); return; }
      const cost = n * this._price;
      if (w.money < cost) { this.toast('Fonds insuffisants', '#D8574E'); return; }
      w.money -= cost; p.fuel.pool += n;
      this.toast(`+${Math.round(n)} UF achetées : -${fmt$(cost)}`, '#E8C15A');
      this.refreshMarket();
    },
    sellFuel() {
      const p = this.game.player, w = this.world;
      const price = this._price;
      const legit = p.fuel.pool * price;                 // revente au prix du marché
      const hot = p.fuel.hot * price * SG.CONFIG.RESALE; // fuel volé : -30 % (SPEC §4)
      const total = legit + hot;
      if (total <= 0) { this.toast('Aucun fuel à vendre', '#D8574E'); return; }
      w.money += total;
      this.toast(`Fuel vendu : +${fmt$(total)} (légitime ${fmt$(legit)} · volé ${fmt$(hot)})`, '#69C25A');
      p.fuel.pool = 0; p.fuel.hot = 0;
      this.refreshMarket();
    }
  };

  SG.UI = UI;
})();
