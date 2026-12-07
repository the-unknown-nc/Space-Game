/* ui.js — HUD, WORKSHOP (construction/sauvegarde de builds), MARCHÉ (fuel ±indices, -30 %),
   toasts, aide. L'UI informe, ne prescrit jamais d'objectif (SPEC §1, §8). */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  const $ = (id) => document.getElementById(id);
  const fmt$ = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M$' : n >= 1000 ? (n / 1000).toFixed(1) + 'k$' : (Math.round(n * 100) / 100) + '$';

  const UI = {
    init(game) {
      this.game = game;
      this.world = game.world;
      this.selModule = null;
      this.filterCat = 'all';
      this.filterMax = '';
      this.filterPrec = 'all';
      this.hover = null;
      this.cell = 12;
      this.globalMap = false;

      this.wscan = $('wscan'); this.wctx = this.wscan.getContext('2d');
      this.bindWorkshop(); this.bindMarket(); this.bindHelp();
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

    /* ================= HUD ================= */
    updateHUD() {
      const p = this.game.player, w = this.world;
      if (!p) return;
      $('h-money').textContent = fmt$(w.money);
      $('h-fuel').textContent = `${Math.round(p.fuel.pool + p.fuel.hot)} / ${p.ufCap} UF` + (p.fuel.hot > 0 ? ` (dont ${Math.round(p.fuel.hot)} volé)` : '');
      $('h-speed').textContent = `${Math.round(Math.hypot(p.vx, p.vy))} / ${Math.round(p.vmax)} px/s`;
      $('h-cores').textContent = `${p.cores} cœur(s) — signature : ${p.hasJammer ? 'gris foncé (brouillé)' : SG.CONFIG.GRAY_SHADES[Math.max(0, Math.min(7, p.cores - 1))]}`;
      $('h-w').textContent = `${Math.round(p.idleW)} / ${p.wBudget} W`;
      $('h-radar').textContent = `détection ${Math.round(p.radarRange)} px · siphon ${p.siphonRate} UF/s`;
      const st = w.dockedAt(p);
      $('h-dock').textContent = st ? `⚓ Amarré : ${st.name} — [B] workshop · [M] marché` : '';
      $('h-minimap-label').textContent = this.globalMap ? 'CARTE GLOBALE (cœurs 7+)' : 'DÉTECTION LOCALE';
    },

    /* ================= WORKSHOP ================= */
    bindWorkshop() {
      $('w-close').onclick = () => this.closeAll();
      $('w-cat').onchange = (e) => { this.filterCat = e.target.value; this.renderPalette(); };
      $('w-maxprice').oninput = (e) => { this.filterMax = e.target.value; this.renderPalette(); };
      $('w-prec').onchange = (e) => { this.filterPrec = e.target.value; this.renderPalette(); };
      $('w-save').onclick = () => this.saveBuild();
      $('w-load').onchange = (e) => this.loadBuild(e.target.value);
      $('w-preset').onclick = () => this.applyPreset();
      $('w-launch').onclick = () => this.closeAll();

      this.wscan.addEventListener('mousemove', (e) => {
        const r = this.wscan.getBoundingClientRect();
        this.hover = { gx: Math.floor((e.clientX - r.left) / this.cell), gy: Math.floor((e.clientY - r.top) / this.cell) };
        this.drawGrid();
      });
      this.wscan.addEventListener('mouseleave', () => { this.hover = null; this.drawGrid(); });
      this.wscan.addEventListener('click', () => this.placeSelected());
      this.wscan.addEventListener('contextmenu', (e) => { e.preventDefault(); this.removeAt(); });
      this.renderPalette();
    },

    openWorkshop() {
      $('workshop').classList.remove('hidden');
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
    },

    refreshBuildList() {
      const sel = $('w-load');
      sel.innerHTML = '<option value="">— charger un build —</option>';
      const builds = this.game.builds;
      for (const name of Object.keys(builds)) {
        const o = document.createElement('option'); o.value = name; o.textContent = name; sel.appendChild(o);
      }
    },

    renderPalette() {
      const list = $('plist'); list.innerHTML = '';
      const max = parseFloat(this.filterMax) || Infinity;
      let all = SG.MODULES.filter((m) =>
        (this.filterCat === 'all' || m.cat === this.filterCat) &&
        m.price <= max &&
        (this.filterPrec === 'all' || m.precision === this.filterPrec || (!m.precision && this.filterPrec === 'none')));
      $('p-count').textContent = `${SG.MODULES.length} modules au catalogue · ${all.length} affichés`;
      all = all.slice(0, 140); // liste virtuelle simple
      for (const m of all) {
        const el = document.createElement('div');
        el.className = 'mod-item' + (this.selModule === m ? ' sel' : '');
        el.style.borderLeftColor = SG.CATS[m.cat].color;
        const stats = [];
        if (m.damage) stats.push(`${m.damage} dmg × ${m.rate}/s`);
        if (m.range) stats.push(`${m.range}px`);
        if (m.precision) stats.push(m.precision === 'predictive' ? 'prédictif' : 'in-sight');
        if (m.extra.thrust) stats.push(`poussée ${m.extra.thrust}`);
        if (m.extra.cap) stats.push(`${m.extra.cap} UF`);
        if (m.extra.pool) stats.push(`bouclier ${m.extra.pool}`);
        if (m.extra.radarRange) stats.push(`radar +${m.extra.radarRange}px`);
        if (m.extra.siphonRate) stats.push(`${m.extra.siphonRate} UF/s`);
        if (m.extra.wGen) stats.push(`+${m.extra.wGen} W`);
        if (m.wIdle) stats.push(`${m.wIdle} W/min`);
        stats.push(`${m.weight} kg`, `${m.hp} PV`, `${m.size[0]}x${m.size[1]}`);
        el.innerHTML = `<b>${m.name}</b> — <span class="price">${fmt$(m.price)}</span><br><small>${stats.join(' · ')}</small>`;
        el.onclick = () => { this.selModule = m; this.renderPalette(); this.drawGrid(); };
        list.appendChild(el);
      }
    },

    drawGrid() {
      const p = this.game.player, ctx = this.wctx, cell = this.cell, g = SG.CONFIG.GRID;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#0A0A0F'; ctx.fillRect(0, 0, 480, 480);
      ctx.strokeStyle = '#16161F';
      for (let i = 0; i <= g; i++) { ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, g * cell); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(g * cell, i * cell); ctx.stroke(); }
      if (!p) return;
      for (const m of p.mods) {
        ctx.fillStyle = SG.CATS[m.def.cat].color;
        ctx.fillRect(m.gx * cell, m.gy * cell, m.def.size[0] * cell - 1, m.def.size[1] * cell - 1);
        if (m.hp < m.def.hp * 0.55) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(m.gx * cell, m.gy * cell, m.def.size[0] * cell - 1, m.def.size[1] * cell - 1); }
      }
      if (this.hover && this.selModule && !p.dead) {
        const ok = p.canPlace(this.selModule, this.hover.gx, this.hover.gy) && this.world.money >= this.selModule.price;
        ctx.fillStyle = ok ? 'rgba(105,194,90,0.55)' : 'rgba(216,87,78,0.55)';
        ctx.fillRect(this.hover.gx * cell, this.hover.gy * cell, this.selModule.size[0] * cell - 1, this.selModule.size[1] * cell - 1);
      }
      this.updateWStats();
    },

    updateWStats() {
      const p = this.game.player, w = this.world;
      if (!p) return;
      $('w-money').textContent = fmt$(w.money);
      $('w-stats').innerHTML =
        `Masse <b>${Math.round(p.mass)} kg</b> · Poussée <b>${Math.round(p.thrust)}</b> · V max <b>${Math.round(p.vmax)} px/s</b><br>` +
        `W <b>${Math.round(p.idleW)}/${p.wBudget}</b> · UF <b>${Math.round(p.fuel.pool + p.fuel.hot)}/${p.ufCap}</b> (type F${p.tankFuelType})<br>` +
        `Cœurs <b>${p.cores}</b> (signature ${p.hasJammer ? 'brouillée' : SG.CONFIG.GRAY_SHADES[Math.max(0, Math.min(7, p.cores - 1))]}) · ` +
        `Radar <b>${Math.round(p.radarRange)}px</b> · Siphon <b>${p.siphonRate} UF/s</b><br>` +
        `Valeur coque <b>${fmt$(p.value)}</b>`;
    },

    placeSelected() {
      const p = this.game.player, w = this.world;
      if (!p || !this.selModule || !this.hover || p.dead) return;
      if (w.money < this.selModule.price) { this.toast('Fonds insuffisants', '#D8574E'); return; }
      const mod = p.place(this.selModule, this.hover.gx, this.hover.gy);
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

    applyPreset(opts) { /* vaisseau de départ : exactement 10 $ (SPEC §3.1) ; gratuit = vaisseau de secours */
      const free = !!(opts && opts.free);
      const p = this.game.player, w = this.world;
      const find = (cat, tier, incl) => SG.MODULES.find((m) => m.cat === cat && m.tier === tier && (!incl || incl(m)));
      const core = find('core', 0, (m) => m.extra.fuelType === 1 && m.size[0] === 1);
      const tank = find('tank', 0, (m) => m.size[0] === 2 && m.extra.cap === 300);
      const hull = find('hull', 0, (m) => m.name.includes('standard'));
      while (p.mods.length) p.removeAt(p.mods[0].gx, p.mods[0].gy);
      if (!free) w.money = SG.CONFIG.START_MONEY;
      const put = (def, x, y) => { if (free || w.money >= def.price) { p.place(def, x, y); if (!free) w.money -= def.price; } };
      put(core, 19, 18); put(tank, 19, 20); // réservoir 2x2 : occupe (19..20, 20..21)
      [[18, 18], [20, 18], [18, 19], [20, 19], [18, 20], [18, 21], [19, 22], [20, 22]].forEach(([x, y]) => put(hull, x, y));
      p.fuel.pool = Math.min(p.ufCap, 50); // réserve de démarrage offerte à la station
      p.initialMods = p.mods.length;
      this.drawGrid();
      this.toast('Vaisseau de départ assemblé (10 $) + 50 UF offertes', '#69C25A');
    },

    saveBuild() {
      const p = this.game.player;
      if (!p.mods.length) { this.toast('Vaisseau vide', '#D8574E'); return; }
      const name = prompt('Nom du build :', 'Build ' + (Object.keys(this.game.builds).length + 1));
      if (!name) return;
      this.game.builds[name] = p.mods.map((m) => ({ id: m.def.id, gx: m.gx, gy: m.gy }));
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
        if (w.money >= def.price && p.canPlace(def, rec.gx, rec.gy)) { p.place(def, rec.gx, rec.gy); w.money -= def.price; }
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
      const p = this.game.player, w = this.world, st = w.dockedAt(p);
      if (!st) { this.closeAll(); return; }
      const idx = w.stationIndex(st, w.time);
      const base = SG.FUEL[p.tankFuelType - 1].price;
      const price = base * idx;
      $('m-title').textContent = `MARCHÉ — ${st.name} · indice fuel : ×${idx.toFixed(2)}`;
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
    },

    /* ================= AIDE ================= */
    bindHelp() { $('help-close').onclick = () => this.closeAll(); },
    toggleHelp() { $('help').classList.toggle('hidden'); this.game.paused = !$('help').classList.contains('hidden'); }
  };

  SG.UI = UI;
})();
