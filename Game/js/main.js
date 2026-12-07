/* main.js — amorçage : données → monde → joueur → boucle de jeu, entrées, sauvegarde. */
(function () {
  const SG = (typeof window !== 'undefined') ? (window.SG = window.SG || {}) : (global.SG = global.SG || {});

  const game = {
    world: null, player: null, cam: { x: 0, y: 0, z: 2 },
    paused: false, keys: {}, builds: {}, saveTimer: 0, ui: null, minimapGlobal: false,
  };
  SG.game = game;

  /* ---------- sauvegarde (localStorage) ---------- */
  game.saveBuilds = function () { try { localStorage.setItem('sg_builds_v1', JSON.stringify(game.builds)); } catch (e) {} };
  game.loadBuilds = function () { try { game.builds = JSON.parse(localStorage.getItem('sg_builds_v1') || '{}'); } catch (e) { game.builds = {}; } };
  game.autosave = function () {
    const p = game.player; if (!p || p.dead) return;
    try {
      localStorage.setItem('sg_save_v1', JSON.stringify({
        money: game.world.money, x: p.x, y: p.y, angle: p.angle,
        fuel: p.fuel, mods: p.mods.map((m) => ({ id: m.def.id, gx: m.gx, gy: m.gy, rot: m.rot || 0 }))
      }));
    } catch (e) {}
  };
  game.tryLoad = function () {
    try {
      const raw = localStorage.getItem('sg_save_v1');
      if (!raw) return false;
      const d = JSON.parse(raw);
      const p = new SG.Ship({ isPlayer: true, x: d.x, y: d.y, angle: d.angle });
      for (const rec of d.mods) { const def = SG.MODULE_BY_ID[rec.id]; if (def && p.canPlace(def, rec.gx, rec.gy)) p.place(def, rec.gx, rec.gy, rec.rot); }
      /* sauvegardes anciennes : si aucun moteur (catégorie inexistante avant le patch), on en offre un
         posé au mieux près du cœur — le vaisseau redevient pilotable sans rien coûter */
      if (p.mods.length > 0 && p.engines === 0) {
        const eng = SG.MODULES.filter((m) => m.cat === 'engine').sort((a, b) => a.price - b.price)[0];
        if (eng) for (let gy = 0; gy < p.H && p.engines === 0; gy++) for (let gx = 0; gx < p.W; gx++) { if (p.canPlace(eng, gx, gy)) { p.place(eng, gx, gy); break; } }
      }
      p.initialMods = p.mods.length;
      p.fuel = d.fuel || { pool: 0, hot: 0 };
      game.world.money = SG.CONFIG.START_MONEY; // portefeuille rechargé (500 Md$) à chaque session — demande joueur
      game.player = game.world.addShip(p);
      return p.mods.length > 0;
    } catch (e) { return false; }
  };

  /* ---------- joueur ---------- */
  game.newPlayer = function (x, y) {
    const p = game.world.addShip(new SG.Ship({ isPlayer: true, x, y }));
    p.initialMods = 0;
    game.player = p;
    return p;
  };
  /* cadrage caméra : le vaisseau occupe ~75 % du petit côté de l'écran (demande joueur) */
  game.autoFrame = function () {
    const p = game.player; if (!p || p.dead) return;
    const cv = document.getElementById('game');
    const target = 0.75 * Math.min(cv.clientWidth || 800, cv.clientHeight || 600);
    game.cam.z = Math.max(SG.CONFIG.ZOOM_MIN, Math.min(SG.CONFIG.ZOOM_MAX, target / Math.max(6, Math.max(p.W, p.H))));
  };

  game.respawnPlayer = function () {
    const old = game.player;
    const n = game.world.nearestStation(old ? old.x : SG.CONFIG.MAP_W / 2, old ? old.y : SG.CONFIG.MAP_H / 2);
    const p = game.newPlayer(n.st.x + 120, n.st.y + 120);
    p.initialMods = 0;
    game.ui.applyPreset({ free: true }); // vaisseau de secours pré-assemblé, offert (l'argent du joueur est conservé)
    game.world.money = Math.max(game.world.money, 0);
    game.ui.toast('Vaisseau de secours prêt à la station ' + n.st.name, '#69C25A');
  };

  /* ---------- entrées ---------- */
  function bindInput() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') e.preventDefault();
      game.keys[e.key.toLowerCase()] = true;
      const w = game.world, ui = game.ui;
      if (e.key === 'Escape') { ui.closeAll(); return; }
      if (game.paused && e.key !== 'b' && e.key !== 'm' && e.key !== 'h') return;
      const p = game.player;
      if (e.key === 'Tab') { game.minimapGlobal = !game.minimapGlobal; }
      if (!p || p.dead) return;
      if (e.key.toLowerCase() === 'b') { // workshop accessible PARTOUT (demande joueur)
        if (document.getElementById('workshop').classList.contains('hidden')) { game.paused = true; ui.openWorkshop(); } else ui.closeAll();
      }
      if (e.key.toLowerCase() === 'm') { // marché accessible PARTOUT : achat/vente de fuel direct (demande joueur)
        if (document.getElementById('market').classList.contains('hidden')) { game.paused = true; ui.openMarket(); } else ui.closeAll();
      }
      if (e.key.toLowerCase() === 'h') ui.toggleHelp();
      if (e.key === '+' || e.key === '=') game.cam.z = Math.min(SG.CONFIG.ZOOM_MAX, game.cam.z * 1.15);
      if (e.key === '-') game.cam.z = Math.max(SG.CONFIG.ZOOM_MIN, game.cam.z / 1.15);
      if (e.key.toLowerCase() === 'x' && p && !p.dead) { // couper/activer le brouilleur (aide §X)
        p.jammerOff = !p.jammerOff; p.recompute();
        ui.toast(p.jammerOff ? 'Brouilleur coupé — tu redeviens visible' : 'Brouilleur actif — gris foncé sur la mini-map', '#8A8F98');
      }
    });
    window.addEventListener('keyup', (e) => { game.keys[e.key.toLowerCase()] = false; });

    /* clic : désigner une cible (les guns tirent en autonomie) */
    const cv = document.getElementById('game');
    /* zoom molette — borné par config : dézoom raisonnable (anti-freeze), zoom fort pour voir le vaisseau */
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      game.cam.z = Math.max(SG.CONFIG.ZOOM_MIN, Math.min(SG.CONFIG.ZOOM_MAX, game.cam.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
    }, { passive: false });
    cv.addEventListener('mousedown', (e) => {
      if (game.paused) return;
      const wx = (e.clientX - cv.clientWidth / 2) / game.cam.z + game.cam.x;
      const wy = (e.clientY - cv.clientHeight / 2) / game.cam.z + game.cam.y;
      let best = null, bd = 40 / game.cam.z;
      for (const s of game.world.ships) {
        if (s === game.player || s.dead) continue;
        const d = Math.hypot(s.x - wx, s.y - wy);
        if (d < bd + s.radius()) { bd = d; best = s; }
      }
      if (best) { game.player.target = best; game.ui.toast('Cible désignée : ' + best.name, '#C74A44'); }
    });
  }

  /* ---------- contrôles joueur ---------- */
  function playerCtrl() {
    const k = game.keys, p = game.player;
    const ctrl = { thrust: 0, turn: 0 };
    if (k['z'] || k['w'] || k['arrowup']) ctrl.thrust = 1;
    if (k['s'] || k['arrowdown']) ctrl.thrust = -0.5;
    if (k['q'] || k['a'] || k['arrowleft']) ctrl.turn = -1;
    if (k['d'] || k['arrowright']) ctrl.turn = 1;
    if (k['r']) ctrl.turn = -1; // R/T : rotation directe, au cas où ZQSD n'est pas disponible
    if (k['t']) ctrl.turn = 1;
    return ctrl;
  }

  /* ---------- siphon : touche F maintenue ---------- */
  function siphon(dt) {
    const p = game.player;
    if (!p || p.dead || !game.keys['f']) return;
    let best = null, bd = 60;
    for (const s of game.world.ships) {
      if (s === p) continue;
      const d = Math.hypot(s.x - p.x, s.y - p.y) - s.radius();
      if (d < bd && (s.dead || s.hasHole())) { bd = d; best = s; } // épave OU coque percée (SPEC §5-6)
    }
    if (!best) return;
    const amt = p.siphonFrom(best, dt);
    if (amt > 0 && Math.random() < 0.1) game.ui.toast(`Siphonage... +${amt.toFixed(0)} UF (volé)`, '#A98F6B');
  }

  /* ---------- boucle ---------- */
  /* ANTI-PLANTAGE : la boucle ne meurt JAMAIS. Toute exception (rendu, IA, collision...)
     est attrapée, signalée une fois par 2 s, et le jeu continue — plus jamais d'écran vide
     avec seulement l'UI. rAF est réarmé dans tous les cas. */
  let lastT = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    try {
      const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
      lastT = t;
      const w = game.world;
      if (!w) return;

      if (!game.paused) {
        w.playerCtrl = playerCtrl();
        w.update(dt);
        siphon(dt);
        game.saveTimer += dt;
        if (game.saveTimer > 10) { game.saveTimer = 0; game.autosave(); }
      }

      /* caméra : suit le joueur (ou son épave) ; garde anti-NaN */
      if (game.player) {
        if (isFinite(game.player.x) && isFinite(game.player.y)) { game.cam.x = game.player.x; game.cam.y = game.player.y; }
      }
      if (!isFinite(game.cam.x) || !isFinite(game.cam.y)) { game.cam.x = SG.CONFIG.MAP_W / 2; game.cam.y = SG.CONFIG.MAP_H / 2; }
      if (!isFinite(game.cam.z) || game.cam.z < SG.CONFIG.ZOOM_MIN || game.cam.z > SG.CONFIG.ZOOM_MAX) game.cam.z = 2;

      const cv = document.getElementById('game');
      if (cv.width !== cv.clientWidth) { cv.width = cv.clientWidth; cv.height = cv.clientHeight; }
      SG.Render.draw(cv.getContext('2d'), w, game.cam, cv.width, cv.height);
      SG.Render.drawMinimap(document.getElementById('minimap').getContext('2d'), w, game.player, game.minimapGlobal);
      game.ui.updateHUD();
    } catch (e) {
      const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      if (!game._lastErrAt || now - game._lastErrAt > 2000) {
        game._lastErrAt = now;
        console.error('[Space-Game] erreur attrapée, la partie continue :', e);
        if (game.ui) game.ui.toast('Erreur corrigée automatiquement — la partie continue', '#D8574E');
      }
    }
  }

  /* ---------- amorçage ---------- */
  async function boot() {
    const count = await SG.loadData();
    console.log(`[Space-Game] ${count} modules générés depuis data/modules.json`);
    if (count < 1000) throw new Error('Le catalogue doit contenir plus de 1000 modules (SPEC §3.3)');

    game.world = new SG.World();
    game.world.onEvent = (msg, color) => game.ui && game.ui.toast(msg, color);
    game.world.onRescue = () => game.respawnPlayer();
    game.loadBuilds();

    const uiReady = new Promise((res) => { window.addEventListener('DOMContentLoaded', res); if (document.readyState !== 'loading') res(); });
    await uiReady;
    game.ui = SG.UI; game.ui.init(game);

    if (!game.tryLoad()) {
      const st = game.world.stations[0];
      game.newPlayer(st.x + 120, st.y + 120);
      game.cam.x = game.player.x; game.cam.y = game.player.y;
      game.paused = true;
      game.ui.openWorkshop();
      game.ui.applyPreset(); // vaisseau de départ 10 $ posé d'office : le cœur EST le moteur, avec 50 UF le vaisseau vole dès [Lancer]
      game.autoFrame();
      game.ui.toast('Bienvenue. Vaisseau de départ assemblé : modifie-le ou clique [Lancer]. ⚙ = paramètres et aide. Aucun objectif — le monde est à toi.', '#E8C15A');
    }
    game.world.maintainAI();

    bindInput();
    requestAnimationFrame(loop);
  }

  boot().catch((e) => {
    document.body.innerHTML = `<pre style="color:#D8574E;font-family:monospace;padding:20px">Erreur de lancement : ${e.message}\n${e.stack || ''}</pre>`;
  });
})();
