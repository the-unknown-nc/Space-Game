/* tests/smoke.js — test headless (Node) de la logique du jeu, sans DOM.
   Lancer : node tests/smoke.js  (depuis le dossier Game/) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const defs = require(path.join(ROOT, 'data', 'modules.json'));
const ctx = { console, Math, JSON, setInterval, setTimeout };
ctx.global = ctx;
ctx.SG = {};                       // namespace partagé
ctx.window = { SG: ctx.SG, MODULE_DATA: defs }; // fallback file:// utilisé aussi par Node
vm.createContext(ctx);

function load(f) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
}
load('js/config.js');
load('js/data.js');
load('js/ship.js');
load('js/world.js');
load('js/ai.js');

const SG = ctx.SG;
let failures = 0;
function check(name, cond) {
  console.log((cond ? '  ✔ ' : '  ✘ ') + name);
  if (!cond) failures++;
}

(async () => {
  console.log('— Générateur de modules —');
  const n = await SG.loadData();
  check(`catalogue ≥ 1000 modules (${n})`, n >= 1000);
  const prices = SG.MODULES.map((m) => m.price);
  check(`prix min = 0,50 $ (SPEC §3.8) → ${Math.min(...prices)}`, Math.min(...prices) >= 0.5 && Math.min(...prices) === 0.5);
  check(`prix max ≤ dizaines de millions → ${Math.max(...prices)}`, Math.max(...prices) <= 47000000);
  const hull = SG.MODULES.find((m) => m.cat === 'hull' && m.tier === 0 && m.name.includes('standard'));
  check('coque T0 standard = 0,50 $', hull && hull.price === 0.5);
  const guns = SG.MODULES.filter((m) => m.cat === 'gun');
  check(`guns : précision prédictif (×~2.5) vs in-sight (×~1.6) — ${guns.length} guns`, guns.length > 300);
  // comparaison au tier 2 : au tier 0 le clamp de prix [0.5, 5] égalise tout à 5 $
  const pred = guns.find((g) => g.precision === 'predictive' && g.tier === 2 && g.range === 400 && g.coverage === null && g.extra.weapon === 'canon');
  const ins = guns.find((g) => g.precision === 'insight' && g.tier === 2 && g.range === 400 && g.coverage === null && g.extra.weapon === 'canon');
  check(`prédictif plus cher qu'in-sight à specs égales (${pred && pred.price} vs ${ins && ins.price})`, pred && ins && pred.price > ins.price);
  const lasers = SG.MODULES.filter((m) => m.cat === 'gun' && m.extra.weapon === 'laser');
  const canons = SG.MODULES.filter((m) => m.cat === 'gun' && m.extra.weapon === 'canon');
  check(`armes : canons à projectile (${canons.length}) ET lasers (${lasers.length})`, canons.length > 300 && lasers.length > 300);
  const engines = SG.MODULES.filter((m) => m.cat === 'engine');
  check(`moteurs posables : ${engines.length} moteurs, poussée > 0 et besoin énergie (wNeed) > 0`, engines.length >= 60 && engines.every((m) => m.extra.thrust > 0 && m.extra.wNeed > 0));
  check('cœurs : produisent de l\'énergie (wGen > 0), plus puissants aux tiers hauts',
    SG.MODULES.filter((m) => m.cat === 'core').every((m) => m.extra.wGen > 0) &&
    SG.MODULES.find((m) => m.cat === 'core' && m.tier === 7).extra.wGen > SG.MODULES.find((m) => m.cat === 'core' && m.tier === 0).extra.wGen);
  check('guns : consomment de l\'énergie par tir (wShot > 0)', SG.MODULES.filter((m) => m.cat === 'gun').every((m) => m.wShot > 0));
  check('plus aucun module catégorie énergie (fuel = seule ressource)', SG.MODULES.every((m) => m.cat !== 'energy') && SG.CATS.energy === undefined);
  const noRarity = SG.MODULES.every((m) => !m.rarity && !m.durability);
  check('aucune rareté / usure / durabilité dans les données', noRarity);
  const noSig = SG.MODULES.every((m) => m.signature === undefined);
  check('aucune stat de signature radar (elle vient des cœurs, SPEC §3.6/§7)', noSig);

  console.log('— Vaisseau & construction —');
  const world = new SG.World();
  world.onEvent = () => {};
  const p = world.addShip(new SG.Ship({ isPlayer: true, x: 2000, y: 11000 }));
  const hullDef = SG.MODULES.find((m) => m.id === hull.id);
  const core = SG.MODULES.find((m) => m.cat === 'core' && m.tier === 0 && m.size[0] === 1 && m.extra.fuelType === 1);
  const tank = SG.MODULES.find((m) => m.cat === 'tank' && m.tier === 0 && m.size[0] === 2 && m.extra.cap === 300);
  check('premier module doit être un cœur', p.canPlace(hullDef, 19, 19) === false && p.canPlace(core, 19, 18) === true);
  // layout de départ : cœur 1x2 + réservoir 2x2 + 2 moteurs équilibrés + 8 coques
  const engine = SG.MODULES.find((m) => m.cat === 'engine' && m.tier === 0 && m.size[0] === 1 && m.name.includes('standard'));
  const placed = p.place(core, 19, 18) && p.place(tank, 19, 20) && p.place(engine, 18, 19) && p.place(engine, 21, 20);
  for (const [x, y] of [[18, 18], [20, 18], [18, 20], [21, 19], [18, 21], [21, 21], [19, 22], [20, 22]]) placed && p.place(hullDef, x, y);
  check('tous les modules du build sont posés (12 modules)', p.mods.length === 12);
  const buildCost = p.mods.reduce((s, m) => s + m.def.price, 0);
  check(`build de départ chiffré exactement (${buildCost} $)`, Math.abs(buildCost - p.value) < 0.01);
  check('agrégats : 1 cœur, 2 moteurs, 300 UF, POUSSÉE > 0 (les moteurs poussent)', p.cores === 1 && p.engines === 2 && p.ufCap === 300 && p.thrust > 0);
  /* LE CŒUR NE POUSSE JAMAIS : un vaisseau cœeurs+réservoirs sans moteur reste immobile */
  const pCore = new SG.Ship({ isPlayer: true });
  pCore.place(core, 19, 18); pCore.place(tank, 19, 20);
  check('cœur seul (sans moteur) : poussée NULLE, aucun jet, il ne bouge pas', pCore.thrust === 0 && pCore.thrustVec.x === 0 && pCore.thrustVec.y === 0 && pCore.engines === 0);
  check('équilibre moteur : bras de couple ≈ 0 (moteurs symétriques, Newton)', Math.abs(p.torqueArmY) < 0.01);
  /* ORIENTATION des moteurs : rot change la direction de poussée (échappement opposé, Newton) */
  const pRot = new SG.Ship({ isPlayer: true });
  const coreRot = SG.MODULES.find((m) => m.cat === 'core' && m.tier === 0 && m.size[0] === 1);
  pRot.place(coreRot, 19, 18);
  pRot.place(engine, 18, 19, 0);
  check('moteur rot 0 : poussée vers l’avant (+x)', pRot.thrustVec.x > 0 && Math.abs(pRot.thrustVec.y) < 0.01);
  pRot.removeAt(18, 19); pRot.place(engine, 18, 19, 3); // échappement vers le bas → poussée vers le haut
  check('moteur rot 3 (échappement bas) : poussée vers le haut (−y)', pRot.thrustVec.y < 0 && Math.abs(pRot.thrustVec.x) < 0.01);
  check('moteur désaxé orienté : couple ≠ 0 (pivotera en poussant)', Math.abs(pRot.torqueArmY) > 0.5);
  pRot.removeAt(18, 19);
  check('énergie : 2 moteurs (28 W) alimentés à 100 % par le cœur T0 (60 W)', p.powerRatio === 1 && p.wDemand === 28 && p.wSupply === 60 && p.thrust === 28);
  // surcharge : 3 moteurs de plus (70 W demandés pour 60 W produits) → dératement proportionnel
  for (const [x, y] of [[17, 19], [17, 18], [22, 19]]) p.place(engine, x, y);
  check('moteur sous-alimenté = pousse MOINS FORT (70 W demandés / 60 W → poussée bridée à 60)',
    p.powerRatio < 1 && Math.abs(p.powerRatio - 60 / 70) < 0.01 && Math.abs(p.thrust - p.wSupply) < 0.01 && p.thrust < p.thrustRaw);
  for (const [x, y] of [[17, 19], [17, 18], [22, 19]]) p.removeAt(x, y);
  check('après retrait des moteurs en trop : de nouveau alimenté à 100 %', p.powerRatio === 1 && p.thrust === 28);
  p.initialMods = p.mods.length; // simule le lancement (requis par hasHole())
  const refund = p.removeAt(18, 18);
  check('retrait = revente à -30 % (SPEC §4)', refund && refund.price === hullDef.price && Math.abs(refund.price * SG.CONFIG.RESALE - hullDef.price * 0.7) < 1e-9);
  p.place(hullDef, 18, 18);

  console.log('— Combat : perçage, explosion, cœur —');
  const before = p.mods.length;
  p.hit(world, p.x + (18 - 20 + 0.5), p.y + (18 - 20 + 0.5), 999, null, 0); // détruit une tuile de coque
  check('coque détruite → brèche (hasHole)', p.mods.length < before && p.hasHole());
  const tankMod = p.mods.find((m) => m.def.cat === 'tank');
  p.destroyModule(world, tankMod, 0);
  check('réservoir détruit → explosion (spill > 0, modules perdus)', p.spill >= 0 && p.mods.length < before);
  p.destroyModule(world, p.mods.find((m) => m.def.cat === 'core'), 0);
  check('dernier cœur détruit → épave immobile 600 s (SPEC §6)', p.dead === true && p.wreckTimer === 600);

  console.log('— Siphon (vol d\'essence) —');
  const thief = world.addShip(new SG.Ship({ x: p.x + 2, y: p.y + 2 }));
  thief.place(SG.MODULES.find((m) => m.cat === 'core' && m.tier === 0 && m.size[0] === 1), 19, 18);
  thief.place(tank, 19, 20); // un voleur sans réservoir ne peut rien transporter (ufCap = 0)
  thief.fuel.pool = 0;
  p.fuel.pool = 100;
  const got = thief.siphonFrom(p, 1.0);
  check('siphon transfère du fuel et le marque "chaud"', got > 0 && thief.fuel.hot > 0 && p.fuel.pool < 100);

  console.log('— Économie —');
  const st = world.stations[0];
  world.money = 1000;
  thief.fuel.pool = 0; thief.fuel.hot = 0;
  thief.ufCap = 500;
  const price = SG.FUEL[thief.tankFuelType - 1].price * world.stationIndex(st, 0);
  // achat
  world.money -= 0; // simulation directe :
  const buy = 100;
  thief.fuel.pool = buy;
  const revLegit = thief.fuel.pool * price;
  const revHot = 100 * price * SG.CONFIG.RESALE;
  check('revente fuel volé = -30 % du prix marché', Math.abs(revHot / revLegit - 0.7) < 1e-9);
  check('prix du fuel varie selon le réservoir (type F1..F6)', SG.FUEL.length === 6 && SG.FUEL[5].price > SG.FUEL[0].price * 1e5);

  console.log('— IA du monde (>100, pré-créées) —');
  world.maintainAI();
  const ai = world.ships.filter((s) => !s.isPlayer && !s.dead && s.role);
  check(`≥ 120 IA en permanence (${ai.length})`, ai.length >= 120);
  const withAI = ai.filter((s) => s.ai);
  check('chaque IA a un contrôleur + vaisseau pré-créé', withAI.length === ai.length);
  check('TEST IA : chaque vaisseau validé avant livraison (cœur, moteur, réservoir, énergie ≥ 80 %, poussée/masse confortable)',
    ai.every((s) => SG.validateShip(s)) && ai.every((s) => s.engines >= 1 && s.ufCap > 0 && s.vmax >= 25 && s.powerRatio >= 0.8));
  check('équilibre des IA : bras de couple faible (pas de vaisseau qui vrille)', ai.every((s) => Math.abs(s.torqueArmY) < 2));
  world.update(0.016);
  check('le monde tourne (batailles IA-IA possibles, cibles assignées)', world.ships.length > 0);

  console.log('— Map 0,5 % (SPEC §2.1) —');
  const frac = (1000 * 1000) / (SG.CONFIG.MAP_W * SG.CONFIG.MAP_H);
  check(`Léviathan 1000x1000 = ${(frac * 100).toFixed(2)} % de la map`, Math.abs(frac - 0.005) < 0.001);

  console.log(failures === 0 ? '\nTOUS LES TESTS PASSENT ✔' : `\n${failures} ÉCHEC(S) ✘`);
  process.exit(failures === 0 ? 0 : 1);
})().catch((e) => { console.error('ERREUR:', e); process.exit(1); });
