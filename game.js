"use strict";
/* =========================================================
   LOGIQUE DU JEU : état, économie, files d'attente, marches,
   combats sur la carte, monstres, récoltes, seigneurs IA,
   héros, taverne, forge, objets, quêtes.
   ========================================================= */
const MARCH_SPEED = 90;            // unités de carte par seconde
const OFFLINE_CAP = 8 * 3600;
const $ = id => document.getElementById(id);

let state = null, battleBusy = false, catching = false, offlineNotes = [], resolvingMarch = false, dirty = false, lastSave = 0;

/* ====================== ÉTAT ====================== */
function randomMonsterLevel(x, y) { const R = REGIONS[regionAt(x, y)], d = Math.hypot(x - (R.ox + 1000), y - (R.oy + 700)); return clampN(1 + Math.floor(d / 170) + Math.floor(Math.random() * 2) + (R.id > 1 ? 1 : 0), 1, 10); }
function freePoint(minD) {
  for (let i = 0; i < 200; i++) {
    const x = 90 + Math.random() * (WORLD.w - 180), y = 90 + Math.random() * (WORLD.h - 180);
    if (TERRITORY_SEED.some(t => Math.hypot(t.x - x, t.y - y) < minD)) continue;
    if (state && [...state.monsters, ...state.nodes].some(e => Math.hypot(e.x - x, e.y - y) < 70)) continue;
    return { x, y };
  }
  return { x: 400, y: 300 };
}
function newMonster(id) { const p = freePoint(120), mt = MONSTER_TYPES[Math.floor(Math.random() * MONSTER_TYPES.length)]; return { id: id || `mo${Date.now()}${Math.floor(Math.random() * 999)}`, type: mt.id, level: randomMonsterLevel(p.x, p.y), x: p.x, y: p.y, alive: true, respawnAt: 0 }; }
function newNode(id) { const p = freePoint(100), types = Object.keys(NODE_TYPES); return { id: id || `no${Date.now()}${Math.floor(Math.random() * 999)}`, type: types[Math.floor(Math.random() * types.length)], level: 1 + Math.floor(Math.random() * 5), x: p.x, y: p.y, cooldown: 0 }; }

function makePlots() {
  const out = [];
  for (const [zone, list] of [["city", CITY_PLOTS], ["domain", DOMAIN_PLOTS]]) for (const p of list) {
    const st = START_PLOTS[p.id]; let type = p.type || null, level = 0;
    if (Array.isArray(st)) { type = st[0]; level = st[1]; } else if (typeof st === "number") level = st;
    out.push({ id: p.id, zone, type, level, x: p.x, y: p.y, req: p.req || 1, fixed: !!p.fixed });
  }
  return out;
}
function syncBuildings() {
  const b = {}; for (const k of Object.keys(BUILDINGS)) b[k] = 0;
  for (const p of state.plots) if (p.type && p.level > 0) b[p.type] = Math.max(b[p.type], p.level);
  state.player.buildings = b;
}
function freshState() {
  const now = Date.now();
  const st = {
    version: 6, createdAt: now, savedAt: now, lastTick: now, setup: false,
    player: {
      name: "Seigneur", city: "Lyon", avatar: "👑", flag: { pattern: "split", c1: "#2980b9", c2: "#ecf0f1", emblem: "🦁" }, rank: 0,
      gold: 1500, food: 1200, wood: 900, stone: 750, iron: 350, gem: 60, prestige: 40, victories: 1, defeats: 0, buildings: {},
      troops: { fantassins: 70, piquiers: 20, archers: 35, cavaliers: 12, cavaliersBlindes: 0, balistes: 2, mages: 3, golems: 0 }, wounded: {},
      heroes: [{ id: "roly", level: 1, xp: 0, bAtk: 0, bDef: 0, gear: { weapon: null, armor: null, helmet: null, shield: null, boots: null, relic: null } }],
      activeHero: "roly", formation: "equilibree", battleReports: [], gear: [], items: { speed_5m: 3, food_pack1: 1, hero_book: 1 },
      stats: { wins: 0, recruited: 0, skillsUsed: 0, defended: 0, buildingsUpgraded: 0, forged5: 0, monstersKilled: 0, gathered: 0, heroesRecruited: 0, built: 0, levied: 0 }
    },
    plots: makePlots(),
    territories: TERRITORY_SEED.map(t => ({ ...t, owner: t.id === "capital" ? "player" : (TERRITORY_OWNERS[t.id] || "neutral"), garrison: {}, fortification: t.tier === "tgv" ? 6 : t.tier === "gva" ? 3 : 0, governor: null, tax: 5, tribute: { gold: 0, food: 0, wood: 0, stone: 0, iron: 0 }, levyAt: 0, mobAt: 0 })),
    monsters: [], nodes: [], queues: { build: [], train: [] }, marches: [], lords: LORDS.map(l => ({ id: l.id, power: l.power })),
    news: [], claimed: {}, daily: { last: "", streak: 0 }, buffs: { atk: 0, atkM: 1.25, def: 0, prod: 0, slot: 0, peace: 0, train: 0, xp: 0, tax: 0 }, tutorialDone: false,
    tavern: { offers: [], next: 0 }, timers: { town: now + rnd(3, 6) * 60000, raid: now + rnd(6, 10) * 60000, lord: now + rnd(3, 6) * 60000, rumor: now + rnd(0.5, 1.5) * 60000 }, rankingTab: "military", sound: true
  };
  state = st; syncBuildings(); for (let i = 0; i < 64; i++) st.monsters.push(newMonster(`mo${i}`)); for (let i = 0; i < 120; i++) st.nodes.push(newNode(`no${i}`));
  recomputeInfluence();
  return st;
}
function migrate(saved) {
  const base = freshState();
  if (!saved || saved.version !== 6 || !saved.player) return base;
  const player = { ...base.player, ...saved.player };
  player.troops = { ...base.player.troops, ...saved.player.troops }; player.flag = { ...base.player.flag, ...(saved.player.flag || {}) };
  player.stats = { ...base.player.stats, ...(saved.player.stats || {}) }; player.items = { ...(saved.player.items || {}) }; player.gear = saved.player.gear || [];
  player.heroes = (saved.player.heroes || base.player.heroes).filter(h => heroData(h.id)).map(h => ({ level: 1, xp: 0, bAtk: 0, bDef: 0, ...h, gear: { ...base.player.heroes[0].gear, ...(h.gear || {}) } }));
  if (!player.heroes.length) player.heroes = base.player.heroes;
  if (!player.heroes.some(h => h.id === player.activeHero)) player.activeHero = player.heroes[0].id;
  const territories = base.territories.map(t => { const o = (saved.territories || []).find(x => x.id === t.id); return o ? { ...t, ...o, x: t.x, y: t.y, tier: t.tier, garrison: { ...(o.garrison || {}) }, tribute: { ...t.tribute, ...(o.tribute || {}) } } : t; });
  const plots = base.plots.map(p => { const o = (saved.plots || []).find(x => x.id === p.id); return o ? { ...p, type: o.type || p.type, level: o.level } : p; });
  const lords = LORDS.map(l => (saved.lords || []).find(x => x.id === l.id) || { id: l.id, power: l.power });
  const out = { ...base, ...saved, player, territories, plots, lords, monsters: saved.monsters && saved.monsters.length ? saved.monsters : base.monsters, nodes: saved.nodes && saved.nodes.length ? saved.nodes : base.nodes,
    queues: { build: [], train: [], ...(saved.queues || {}) }, marches: saved.marches || [], buffs: { ...base.buffs, ...(saved.buffs || {}) }, tavern: { ...base.tavern, ...(saved.tavern || {}) }, timers: { ...base.timers, ...(saved.timers || {}) }, daily: { ...base.daily, ...(saved.daily || {}) } };
  const cs = (saved.territories || []).find(x => x.id === "capital"); if (cs) { const c = territories.find(x => x.id === "capital"); c.x = cs.x; c.y = cs.y; c.region = cs.region || 0; TERRITORY_SEED[0].x = c.x; TERRITORY_SEED[0].y = c.y; }
  out.merchants = saved.merchants || []; out.setup = !!saved.setup; state = out; syncBuildings(); recomputeInfluence(); return out;
}
function loadGame() { try { const raw = localStorage.getItem(SAVE_KEY); return raw ? migrate(JSON.parse(raw)) : freshState(); } catch (e) { console.error(e); return freshState(); } }
function saveGame(msg = false, force = false) {
  const now = Date.now(); if (!force && !msg && now - lastSave < 3000) return; lastSave = now; state.savedAt = now;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); if (msg) toast("💾 Partie sauvegardée."); } catch (e) { if (msg) toast("Impossible de sauvegarder."); }
}

/* ====================== OUTILS ====================== */
const escapeHTML = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = n => Math.floor(Number(n) || 0).toLocaleString("fr-FR");
const fmtK = n => { n = Math.floor(Number(n) || 0); return n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e4 ? (n / 1e3).toFixed(1) + "K" : n.toLocaleString("fr-FR"); };
const getTerritory = id => state.territories.find(t => t.id === id);
const ownedTerritories = () => state.territories.filter(t => t.owner === "player");
const lordById = id => LORDS.find(l => l.id === id);
const lordOf = t => t.owner.startsWith("lord:") ? lordById(t.owner.slice(5)) : null;
const costText = c => Object.entries(c).filter(([, v]) => v).map(([k, v]) => `${RES_ICON[k] || ""} ${fmt(v)}`).join(" · ");
const canAfford = c => Object.entries(c).every(([k, v]) => (state.player[k] || 0) >= v);
const sumLevels = type => state.plots.filter(p => p.type === type).reduce((s, p) => s + p.level, 0);
const storageCap = () => 4000 + 2500 * state.player.buildings.senate + 3000 * sumLevels("warehouse");
const playerPower = () => Math.round(troopPower(state.player.troops));
const buffOn = k => (state.buffs[k] || 0) > Date.now();
function spend(c) { if (!canAfford(c)) return false; for (const [k, v] of Object.entries(c)) state.player[k] -= v; return true; }
const maxBuildSlots = () => 1 + (state.player.buildings.senate >= 3 ? 1 : 0) + (state.player.buildings.senate >= 6 ? 1 : 0) + (buffOn("slot") ? 1 : 0);
const isBubble = t => (t.town && t.owner === "rival" && t.level < 3) || (t.id === "capital" && state.player.buildings.senate < 3);
const maxMarches = () => 1 + Math.floor(state.player.buildings.senate / 2);
const buildCostFor = (type, level) => Object.fromEntries(Object.entries(BUILDINGS[type].base).map(([k, v]) => [k, Math.ceil(v * (1 + level * 0.65))]));
const buildTimeFor = level => Math.round(8 * Math.pow(level + 1, 1.55) * (buffOn("slot") ? 1 : 1));
const trainTimeFactor = () => Math.max(0.35, 1 - (Math.max(1, state.player.buildings.barracks) - 1) * 0.06) * (buffOn("train") ? 0.5 : 1);
const goldDiscount = () => Math.max(0.55, 1 - (Math.max(1, state.player.buildings.barracks) - 1) * 0.05);
function targetPos(kind, id) {
  if (kind === "monster") { const m = state.monsters.find(x => x.id === id); return m ? { x: m.x, y: m.y } : { x: 0, y: 0 }; }
  if (kind === "node") { const n = state.nodes.find(x => x.id === id); return n ? { x: n.x, y: n.y } : { x: 0, y: 0 }; }
  const t = state.territories.find(x => x.id === id) || TERRITORY_SEED.find(x => x.id === id); return t ? { x: t.x, y: t.y } : { x: 0, y: 0 };
}
function toast(msg) {
  const r = $("toastRegion"); if (!r) return; const el = document.createElement("div"); el.className = "toast"; el.textContent = msg; r.appendChild(el);
  while (r.children.length > 3) r.firstChild.remove(); setTimeout(() => el.remove(), 3800);
}
function addNews(text, kind = "world") { state.news.unshift({ t: Date.now(), text, kind }); state.news = state.news.slice(0, 60); if (catching) offlineNotes.push(text); const tk = $("newsTicker"); if (tk) tk.textContent = text; }
function showModal(html, cls = "") { const b = $("modalBackdrop"), m = b.querySelector(".modal"); m.className = `modal ${cls}`.trim(); $("modalContent").innerHTML = html; b.classList.remove("hidden"); m.scrollTop = 0; }
function closeModal() { $("modalBackdrop").classList.add("hidden"); battleBusy = false; }
const isModalOpen = () => !$("modalBackdrop").classList.contains("hidden");
const onMap = () => $("view-world").classList.contains("active");

/* ====================== HÉROS ====================== */
function ownedHero(id) { return state.player.heroes.find(h => h.id === id); }
function setCounts(s) { const c = {}; for (const uid of Object.values(s.gear || {})) { if (!uid) continue; const it = state.player.gear.find(g => g.uid === uid), e = it && equipData(it.id); if (e && e.set) c[e.set] = (c[e.set] || 0) + 1; } return c; }
function heroFull(id) {
  const d = heroData(id), s = ownedHero(id); if (!d || !s) return null;
  const gear = { atk: 0, def: 0 }, gearSkills = [];
  for (const [slot, uid] of Object.entries(s.gear || {})) { if (!uid) continue; const it = state.player.gear.find(g => g.uid === uid), e = it && equipData(it.id); if (!e) continue; gear.atk += e.stats.atk || 0; gear.def += e.stats.def || 0; if (e.effect) gearSkills.push({ effect: e.effect, params: e.params, name: e.name, icon: e.icon, desc: e.desc, slot }); }
  const sets = setCounts(s);
  for (const [sid, n] of Object.entries(sets)) { const st = setData(sid); if (!st) continue; if (n >= 2) { gear.atk += st.b2.atk || 0; gear.def += st.b2.def || 0; } if (n >= 4) { gear.atk += st.b4.atk || 0; gear.def += st.b4.def || 0; } if (n >= 6) gearSkills.push({ ...st.b6, slot: "set" }); }
  return { ...d, stats: { atk: d.stats.atk + (s.bAtk || 0), def: d.stats.def + (s.bDef || 0) }, base: d.stats, level: s.level, xp: s.xp, gear, gearSkills, equipped: s.gear, sets };
}
const activeHero = () => heroFull(state.player.activeHero) || heroFull(state.player.heroes[0].id);
const governorOf = t => t.governor ? heroFull(t.governor) : null;
function heroAttrs(h) { return { politics: Math.round(20 + h.stars * 8 + h.stats.def * 0.6), bravery: Math.round(20 + h.stats.atk * 3), wisdom: Math.round(30 + h.stars * 10 + h.stats.def * 0.5), leadership: Math.round(20 + (h.stats.atk + h.stats.def) * 1.5) }; }
function gainHeroXp(id, xp) {
  const h = ownedHero(id); if (!h) return; h.xp += Math.round(xp * (buffOn("xp") ? 1.5 : 1)); const d = heroData(id);
  while (h.level < 30 && h.xp >= 100 * h.level) { h.xp -= 100 * h.level; h.level++; addNews(`⭐ ${d.name} atteint le niveau ${h.level} !`, "me"); if (!catching) toast(`⭐ ${d.name} niveau ${h.level} !`); }
}
function randomGear(maxStars, minStars = 1) { const pool = EQUIPMENTS.filter(e => e.stars <= maxStars && e.stars >= minStars); const e = pool[Math.floor(Math.random() * pool.length)]; return addGear(e.id); }
function addGear(id) { const uid = Date.now() * 1000 + Math.floor(Math.random() * 999); state.player.gear.push({ uid, id }); return equipData(id); }

/* ====================== PRODUCTION ====================== */
function productionPerHour() {
  const B = state.player.buildings, r = { gold: 120 + B.senate * 60 + B.tavern * 40 + B.market * 50, food: 0, wood: 0, stone: 0, iron: 0 };
  for (const pl of state.plots) if (pl.type && pl.level > 0 && PRODUCER[pl.type]) { const [res, base] = PRODUCER[pl.type]; r[res] += Math.round(base * Math.pow(1.22, pl.level - 1)); }
  for (const t of ownedTerritories()) { if (t.id === "capital") continue; const gv = t.governor ? heroFull(t.governor) : null, gm = 1 + (gv ? heroAttrs(gv).politics / 250 : 0), tm = [1, 2.2, 3.5][TIERS[t.tier].order - 1]; r[t.resource] += Math.round((35 + t.level * 25 + (t.fortification || 0) * 8) * gm * tm); r.gold += Math.round((t.tax || 0) * t.level * 1.6 * tm); }
  if (buffOn("prod")) for (const k of RES) r[k] = Math.round(r[k] * 1.25);
  if (buffOn("tax")) r.gold = Math.round(r.gold * 1.3);
  r.upkeep = Math.round(totalTroops(state.player.troops) * 0.4); return r;
}
function applyProduction(sec) {
  const r = productionPerHour(), p = state.player, cap = storageCap();
  for (const k of RES) { const net = r[k] - (k === "food" ? r.upkeep : 0); let v = p[k] + net * sec / 3600; if (net > 0) v = Math.min(v, Math.max(cap, p[k])); p[k] = Math.max(0, v); }
  p.prestige += p.buildings.tavern * 5 * sec / 600; for (const l of state.lords) l.power *= 1 + 0.10 * sec / 3600;
  if (p.buildings.hospital) { let heal = 30 * p.buildings.hospital * sec / 3600; for (const [k, n] of Object.entries(p.wounded)) { if (heal <= 0) break; const h = Math.min(n, heal); if (h > 0) { p.wounded[k] = n - h; p.troops[k] = (p.troops[k] || 0) + h; heal -= h; } } for (const k of Object.keys(p.troops)) p.troops[k] = Math.round(p.troops[k] * 1000) / 1000; }
  for (const c of ownedTerritories()) if (c.tier !== "pv") { const v = vassalsOf(c), cp = 12 * 3600; for (const x of v) for (const k of RES) c.tribute[k] = Math.min(cp * 0.05 * (v.length + 1) * 10, (c.tribute[k] || 0) + (k === "gold" ? (20 + x.level * 14) : (6 + x.level * 5)) * sec / 3600); }
}

/* ====================== CONSTRUCTION / ENTRAÎNEMENT ====================== */
const plotById = id => state.plots.find(p => p.id === id);
const countOfType = type => state.plots.filter(p => p.type === type).length;
function buildBlock(pl, type) { // renvoie un texte si la construction est impossible
  const B = BUILDINGS[type], sen = state.player.buildings.senate;
  if (pl.req > sen) return `Terrain débloqué au Sénat niveau ${pl.req}.`;
  if (pl.type && pl.type !== type) return "Ce terrain est déjà occupé.";
  if (B.zone !== pl.zone) return "Ce bâtiment ne se construit pas ici.";
  if (!pl.type && countOfType(type) >= B.max) return `Maximum atteint (${B.max}).`;
  if (!pl.type && B.unlock > sen) return `Sénat niveau ${B.unlock} requis.`;
  return "";
}
function upgradeBlock(pl) {
  const sen = state.player.buildings.senate, to = pl.level + 1;
  if (pl.level >= MAX_BUILDING_LEVEL) return "Niveau maximum.";
  if (pl.type !== "senate" && to > sen) return `Améliore d'abord le Sénat (niveau ${to} requis).`;
  if (state.queues.build.some(q => q.plot === pl.id)) return "Déjà en travaux.";
  return "";
}
function startBuild(plotId, type) {
  const pl = plotById(plotId); if (!pl) return false; const why = buildBlock(pl, type) || (pl.type ? "Ce terrain est déjà construit." : "");
  if (why) { toast(why); Sound.play("err"); return false; }
  if (state.queues.build.length >= maxBuildSlots()) { toast(`Tous tes chantiers sont occupés (${maxBuildSlots()}).`); Sound.play("err"); return false; }
  if (!spend(buildCostFor(type, 0))) { toast("Ressources insuffisantes."); Sound.play("err"); return false; }
  pl.type = type; pl.level = 0; const now = Date.now(), dur = buildTimeFor(0) * 1000; state.queues.build.push({ plot: plotId, type, to: 1, start: now, end: now + dur });
  Sound.play("build"); toast(`🏗️ ${BUILDINGS[type].name} : construction lancée (${fmtDuration(dur / 1000)}).`); renderAll(); return true;
}
function startUpgrade(plotId) {
  const pl = plotById(plotId); if (!pl || !pl.type) return false; const why = upgradeBlock(pl); if (why) { toast(why); Sound.play("err"); return false; }
  if (state.queues.build.length >= maxBuildSlots()) { toast(`Tous tes chantiers sont occupés (${maxBuildSlots()}).`); Sound.play("err"); return false; }
  if (!spend(buildCostFor(pl.type, pl.level))) { toast("Ressources insuffisantes."); Sound.play("err"); return false; }
  const now = Date.now(), dur = buildTimeFor(pl.level) * 1000; state.queues.build.push({ plot: plotId, type: pl.type, to: pl.level + 1, start: now, end: now + dur });
  Sound.play("build"); toast(`🏗️ ${BUILDINGS[pl.type].name} : travaux lancés (${fmtDuration(dur / 1000)}).`); renderAll(); return true;
}
function startRecruit(key, amount) {
  const tr = TROOPS[key]; const cost = Object.fromEntries(Object.entries(tr.cost).map(([k, v]) => [k, Math.ceil(v * amount * (k === "gold" ? goldDiscount() : 1))]));
  if (!spend(cost)) { toast("Ressources insuffisantes."); Sound.play("err"); return; }
  const now = Date.now(), last = state.queues.train.length ? state.queues.train[state.queues.train.length - 1].end : now, start = Math.max(now, last), dur = Math.round(tr.time * amount * trainTimeFactor() * 1000);
  state.queues.train.push({ key, n: amount, start, end: start + dur }); Sound.play("click"); toast(`${tr.icon} ${amount} ${tr.name} en entraînement.`); renderAll();
}
function processQueues(now) {
  for (const q of state.queues.build.filter(q => q.end <= now)) {
    const pl = plotById(q.plot); if (pl) { pl.level = q.to; pl.type = q.type; } syncBuildings();
    state.player.stats.buildingsUpgraded++; if (q.to === 1) state.player.stats.built++; state.player.prestige += 8 * q.to; addNews(`🏗️ ${BUILDINGS[q.type].name} ${q.to === 1 ? "construit" : "passe au niveau " + q.to}.`, "me");
    if (!catching) { toast(`🏗️ ${BUILDINGS[q.type].name} terminé : niveau ${q.to} !`); Sound.play("ok"); } state.queues.build = state.queues.build.filter(x => x !== q); dirty = true;
  }
  for (const q of state.queues.train.filter(q => q.end <= now)) {
    state.player.troops[q.key] = (state.player.troops[q.key] || 0) + q.n; state.player.stats.recruited += q.n; addNews(`${TROOPS[q.key].icon} ${q.n} ${TROOPS[q.key].name} ont rejoint ton armée.`, "me");
    if (!catching) { toast(`${TROOPS[q.key].icon} ${q.n} ${TROOPS[q.key].name} prêts au combat.`); Sound.play("ok"); } state.queues.train = state.queues.train.filter(x => x !== q); dirty = true;
  }
}
function speedUp(minutes) {
  const all = [...state.queues.build, ...state.queues.train].filter(q => q.end > Date.now()).sort((a, b) => a.end - b.end);
  if (!all.length) { toast("Aucun chantier ni entraînement à accélérer."); return false; }
  const q = all[0], ms = minutes * 60000; q.end -= ms; q.start -= ms;
  if (state.queues.train.includes(q)) { const i = state.queues.train.indexOf(q); for (let j = i + 1; j < state.queues.train.length; j++) { state.queues.train[j].start -= ms; state.queues.train[j].end -= ms; } }
  return true;
}

/* ====================== MARCHES / COMBATS SUR LA CARTE ====================== */
const marchSeconds = (kind, tid, op) => { const a = targetPos("city", "capital"), b = targetPos(kind, tid); return Math.max(5, Math.hypot(b.x - a.x, b.y - a.y) / MARCH_SPEED * (op === "raid" ? 0.7 : 1)); };

function monsterArmy(m) {
  const mt = MONSTER_TYPES.find(x => x.id === m.type), power = 110 * Math.pow(m.level, 1.5), out = {};
  for (const [k, share] of Object.entries(mt.mix)) { const up = TROOPS[k].attack + TROOPS[k].defense * 0.6; out[k] = Math.max(1, Math.floor(power * share / up)); } return out;
}
function defenderFor(t) {
  if (totalTroops(t.garrison)) return { ...t.garrison };
  const lord = lordOf(t), s = Math.max(1, t.strength || 100) * (lord ? 1.35 : t.owner === "ai" ? 1.2 : 1), d = { fantassins: Math.max(4, Math.floor(s / 8)), piquiers: Math.floor(s / 20), archers: Math.floor(s / 16), cavaliers: Math.floor(s / 30) };
  if (t.level >= 2) d.golems = Math.floor(s / 90); if (t.level >= 3) d.mages = Math.floor(s / 60); return d;
}

function startMarch(kind, tid, sent, formation, operation) {
  const tgtOk = kind === "city" ? getTerritory(tid) && getTerritory(tid).owner !== "player" : kind === "monster" ? state.monsters.find(m => m.id === tid && m.alive !== false) : state.nodes.find(n => n.id === tid && n.cooldown < Date.now());
  if (!tgtOk) { toast("Cette cible n'est plus disponible."); return; }
  if (kind === "city") { const tt = getTerritory(tid); if (isBubble(tt)) { toast("🫧 Cette ville est protégée par une bulle."); Sound.play("err"); return; } if (!operation || operation === "assaut" || operation === "siege") { const c = canCapture(tt); if (!c.ok) { toast(c.why); Sound.play("err"); return; } } }
  if (kind === "city") { const tt = getTerritory(tid); if ((tt.region || 0) !== (getTerritory("capital").region || 0) && rankIndex() < 5) { toast(`🚧 La frontière de « ${REGIONS[tt.region].name} » est fermée : il faut le rang de Comte.`); Sound.play("err"); return; } }
  if (state.marches.length >= maxMarches()) { toast(`Tu ne peux avoir que ${maxMarches()} armée(s) en route. Monte le Sénat.`); Sound.play("err"); return; }
  const n = totalTroops(sent); if (!n) { toast("Choisis au moins un soldat."); Sound.play("err"); return; }
  for (const [k, v] of Object.entries(sent)) state.player.troops[k] -= v;
  state.player.formation = formation; const now = Date.now(), dur = marchSeconds(kind, tid, operation) * 1000;
  state.marches.push({ id: `m${now}`, kind, tid, troops: sent, heroId: state.player.activeHero, formation, operation, phase: "out", start: now, end: now + dur, loot: null });
  closeModal(); Sound.play("horn"); const nm = kind === "city" ? getTerritory(tid).name : kind === "monster" ? MONSTER_TYPES.find(x => x.id === state.monsters.find(m => m.id === tid).type).name : NODE_TYPES[state.nodes.find(x => x.id === tid).type].name;
  addNews(`🚩 Ton armée (${fmt(n)} soldats) marche vers ${nm}.`, "me"); toast(`🚩 L'armée part vers ${nm} : arrivée dans ${fmtDuration(dur / 1000)}.`);
  changeView("world"); World.focusXY(targetPos("city", "capital").x, targetPos("city", "capital").y, Math.max(World.cam.z, 0.9)); renderAll();
}
function addWounded(losses) { let dead = 0, hurt = 0; for (const [k, c] of Object.entries(losses)) { if (!c) continue; const w = Math.floor(c * 0.7); state.player.wounded[k] = (state.player.wounded[k] || 0) + w; hurt += w; dead += c - w; } return { dead, hurt }; }
function addReport(kind, opponent, won, losses, result, extra = []) {
  const c = Object.values(losses).reduce((s, n) => s + n, 0);
  state.player.battleReports.unshift({ id: `${Date.now()}${Math.random().toString(36).slice(2, 6)}`, date: Date.now(), kind, opponent, won, casualties: c, wounded: Math.floor(c * 0.7), rounds: result.rounds.length, log: result.log.slice(0, 80), extra, read: false, replay: result.replay || null });
  state.player.battleReports = state.player.battleReports.slice(0, 40); state.player.battleReports.forEach((r, i) => { if (i >= 8) r.replay = null; });
}
function reportModal(title, won, lines) {
  showModal(`<span class="eyebrow">RAPPORT DE BATAILLE</span><h2>${won ? "🏆" : "💀"} ${escapeHTML(title)}</h2><div class="report-lines">${lines.map(l => `<div>${l}</div>`).join("")}</div><div class="modal-actions"><button class="button primary" id="rpOk">Continuer</button></div>`);
  $("rpOk").onclick = closeModal;
}
const fxBusy = () => !!(World.fx || (typeof Tactical !== "undefined" && Tactical.active));
const canAnimate = () => !catching && !isModalOpen() && document.visibilityState === "visible" && !fxBusy();
const armyAtk = () => (buffOn("atk") ? state.buffs.atkM || 1.25 : 1), armyDef = () => (buffOn("def") ? 1.25 : 1);
async function fightBattle(o) {
  if (canAnimate() && typeof Tactical !== "undefined") { try { return await Tactical.fight(o); } catch (e) { console.error(e); if (Tactical.abort) Tactical.abort(); } }
  if (typeof Tactical !== "undefined") { try { return Tactical.simulate(o); } catch (e) { console.error(e); } }
  return simulateBattle(o);
}

async function arriveMarch(m) {
  state.marches = state.marches.filter(x => x !== m);
  if (m.phase === "back") {
    for (const [k, v] of Object.entries(m.troops)) state.player.troops[k] = (state.player.troops[k] || 0) + v;
    if (m.loot) { for (const [k, v] of Object.entries(m.loot)) state.player[k] = (state.player[k] || 0) + v; if (m.kind === "node") state.player.stats.gathered++; Sound.play("coin"); toast(`🏠 Armée de retour avec ${costText(m.loot)}.`); }
    else if (!catching) toast("🏠 Ton armée est rentrée à Lyon.");
    addNews(`🏠 Ton armée (${fmt(totalTroops(m.troops))} soldats) est de retour${m.loot ? " avec " + costText(m.loot) : ""}.`, "me"); dirty = true; return;
  }
  const hero = heroFull(m.heroId);
  if (m.kind === "node") {
    const n = state.nodes.find(x => x.id === m.tid); let loot = null;
    if (n && n.cooldown < Date.now()) { const amt = Math.round((n.level * 320 + totalTroops(m.troops) * 2) * (n.type === "gold" ? 0.7 : 1)); loot = { [n.type]: amt }; n.cooldown = Date.now() + 240000; addNews(`⛏️ Récolte terminée : ${costText(loot)}.`, "me"); }
    else toast("Le gisement est déjà épuisé.");
    const now = Date.now(); state.marches.push({ id: `b${now}`, kind: "node", tid: m.tid, troops: m.troops, heroId: m.heroId, phase: "back", start: now, end: now + marchSeconds("node", m.tid) * 1000, loot }); dirty = true; return;
  }
  let dName, defenders, kind = m.kind, extra = [], monster = null, t = null, lord = null;
  if (kind === "monster") { monster = state.monsters.find(x => x.id === m.tid); if (!monster || monster.alive === false) { toast("Le monstre a disparu."); returnHome(m, m.troops, null); return; } defenders = monsterArmy(monster); dName = `${MONSTER_TYPES.find(x => x.id === monster.type).name} niv. ${monster.level}`; }
  else { t = getTerritory(m.tid); if (t.owner === "player") { for (const [k, v] of Object.entries(m.troops)) t.garrison[k] = (t.garrison[k] || 0) + v; toast(`🛡️ Renforts arrivés à ${t.name}.`); dirty = true; return; } defenders = defenderFor(t); lord = lordOf(t); dName = lord ? `${lord.name} (${t.name})` : t.name; }
  const tier = t ? t.tier : "field", result = await fightBattle({ attackerName: state.player.name, defenderName: dName, attackerTroops: m.troops, defenderTroops: defenders, attackerHero: hero, defenderHero: null, formation: m.formation, defenderFormation: "murs", fortification: t ? t.fortification || 0 : 0, operation: m.operation, attackerAtkMul: armyAtk(), kind, tid: m.tid, terrain: kind === "monster" ? "field" : "city", place: t ? t.name : dName, tier, playerSide: "a", aCol: "#3f86e8", dCol: "#e0524f", monsterType: monster ? monster.type : null, monsterIcon: monster ? MONSTER_TYPES.find(x => x.id === monster.type).icon : null });
  const losses = calculateLosses(result.initialA, result.a.troops), st = state.player.stats;
  addWounded(losses); if (result.skillsUsed) st.skillsUsed++; const survivors = { ...result.a.troops }; let back = { ...survivors }, loot = null;
  gainHeroXp(m.heroId, result.won ? 40 + (t ? t.level * 10 : monster.level * 8) : 15);
  const lines = [`⚔️ Pertes : <b>${fmt(Object.values(losses).reduce((s, n) => s + n, 0))}</b> soldats (70 % blessés, soignables)`, `🎖️ ${hero.icon} ${hero.name} gagne de l'expérience`];
  if (result.won) {
    st.wins++; state.player.victories++;
    if (kind === "monster") {
      monster.alive = false; monster.respawnAt = Date.now() + rnd(3, 6) * 60000; st.monstersKilled++; state.player.prestige += 4 + monster.level;
      const res = RES[Math.floor(Math.random() * 4) + 0], loots = { gold: Math.round(monster.level * 180 * rnd(0.8, 1.3)), [res === "gold" ? "food" : res]: Math.round(monster.level * 220 * rnd(0.8, 1.3)) };
      if (Math.random() < 0.3) loots.gem = 1 + Math.floor(monster.level / 3); loot = loots; lines.push(`🎁 Butin : ${costText(loot)}`);
      if (Math.random() < 0.12 + monster.level * 0.025) { const e = randomGear(Math.max(1, Math.ceil(monster.level / 3))); lines.push(`🧰 Équipement trouvé : ${e.icon} <b>${e.name}</b> (${"★".repeat(e.stars)})`); }
      addNews(`🏆 ${dName} terrassé.`, "me");
    } else {
      if (m.operation === "raid") {
        const l = Math.floor(state.player.gold * 0.05) + 80 + t.level * 40, r2 = RES[Math.floor(Math.random() * 4) + 1], amt = 150 + t.level * 120; loot = { gold: l, [r2]: amt }; state.player.prestige += 5 + t.level; lines.push(`🏴 Pillage de <b>${t.name}</b> : ${costText(loot)}`); addNews(`🏴 Tu as pillé ${t.name}.`, "me");
      } else if (m.operation === "recon") {
        lines.push(`🔭 Reconnaissance de <b>${t.name}</b> : défense estimée ${fmtK(troopPower(defenders))}, niveau ${t.level}, fortifications ${t.fortification || 0}.`);
      } else {
        const tm = [1, 3, 6][TIERS[t.tier].order - 1]; t.owner = "player"; t.governor = null; t.tax = 5; t.garrison = {}; for (const [k, v] of Object.entries(survivors)) { const gq = Math.ceil(v * 0.3); if (gq > 0) t.garrison[k] = gq; back[k] = v - gq; }
        state.player.prestige += (25 + t.level * 5) * tm; const reward = (60 + t.level * 40) * tm; state.player[t.resource] += reward; loot = null; lines.push(`🚩 <b>${t.name}</b> (${TIERS[t.tier].short}) conquis ! +${reward} ${RESOURCE_NAMES[t.resource]}`);
        if (Math.random() < 0.35 + 0.2 * (tm > 1)) { state.player.gem += (2 + t.level) * (tm > 1 ? 2 : 1); lines.push(`💎 +${(2 + t.level) * (tm > 1 ? 2 : 1)} gemmes`); } addNews(`🏆 Tu as conquis ${t.name}${lord ? " face à " + lord.name : ""}.`, "me"); recomputeInfluence();
        if (t.tier !== "pv") lines.push(`🏰 Zone d'influence acquise : les villes autour de ${t.name} deviennent tes vassales.`);
      }
    }
  } else {
    state.player.defeats++; state.player.prestige = Math.max(0, state.player.prestige - 5); if (t) t.garrison = { ...result.d.troops }; lines.push("💀 Les survivants battent en retraite."); addNews(`💀 Défaite contre ${dName}.`, "me");
  }
  addReport("attack", dName, result.won, losses, result, lines);
  if (totalTroops(back) > 0 || loot) returnHome(m, back, loot);
  if (canAnimateReport()) reportModal(result.won ? `Victoire contre ${dName}` : `Défaite contre ${dName}`, result.won, lines); else toast(result.won ? `🏆 Victoire contre ${dName} !` : `💀 Défaite contre ${dName}.`);
  if (result.won) Sound.play("coin"); dirty = true;
}
const canAnimateReport = () => !catching && !isModalOpen();
function returnHome(m, troops, loot) { const now = Date.now(); state.marches.push({ id: `b${now}${Math.floor(Math.random() * 99)}`, kind: m.kind, tid: m.tid, troops, heroId: m.heroId, phase: "back", start: now, end: now + marchSeconds(m.kind, m.tid, m.operation) * 1000, loot }); }

async function processMarches(now) {
  if (resolvingMarch) return; const due = state.marches.filter(m => m.end <= now); if (!due.length) return;
  resolvingMarch = true; try { for (const m of due) await arriveMarch(m); } finally { resolvingMarch = false; }
}

/* ====================== SEIGNEURS IA ====================== */
function makeRaidArmy(power) { const f = power / 13.9; return { fantassins: Math.round(f * 0.4), archers: Math.round(f * 0.25), cavaliers: Math.round(f * 0.2), piquiers: Math.round(f * 0.15), mages: power > 2500 ? Math.round(f * 0.04) : 0 }; }
async function lordRaid(silent) {
  if (state.player.buildings.senate < 3) return;
  if (buffOn("peace")) { addNews("🔰 Ton bouclier de paix a découragé un seigneur.", "me"); return; }
  const cand = LORDS.filter(l => state.territories.some(t => t.owner === "lord:" + l.id)); if (!cand.length) return;
  const lord = cand.sort((a, b) => b.aggression * Math.random() - a.aggression * Math.random())[0], ls = state.lords.find(l => l.id === lord.id);
  const pp = playerPower(), power = clampN(ls.power * rnd(0.7, 1.1), 300, pp * 1.15 + 250), attackers = makeRaidArmy(power), defenders = { ...state.player.troops };
  if (!totalTroops(defenders)) { for (const k of ["gold", "food", "wood"]) state.player[k] *= 0.85; addNews(`💀 ${lord.name} pille Lyon sans résistance (-15 % de ressources).`, "me"); toast(`💀 ${lord.name} a pillé Lyon !`); return; }
  const result = await fightBattle({ attackerName: lord.name, defenderName: state.player.city, attackerTroops: attackers, defenderTroops: defenders, attackerHero: null, defenderHero: activeHero(), formation: "equilibree", defenderFormation: "murs", fortification: state.player.buildings.walls, defenderBonus: state.player.buildings.walls * 0.04, operation: "assaut", defenderAtkMul: armyAtk(), defenderDefMul: armyDef(), kind: "city", tid: "capital", terrain: "city", place: state.player.city, tier: "pv", playerSide: "d", aCol: "#e0524f", dCol: "#3f86e8", wallLevel: state.player.buildings.walls });
  const playerWon = !result.won;
  if (!silent && !catching) { toast(`🚨 ${lord.name} attaque ${state.player.city} !`); Sound.play("horn"); }
  const losses = calculateLosses(result.initialD, result.d.troops); addWounded(losses); state.player.troops = { ...state.player.troops, ...result.d.troops }; if (result.skillsUsed) state.player.stats.skillsUsed++;
  gainHeroXp(state.player.activeHero, playerWon ? 30 : 12); const lines = [`🛡️ Pertes : <b>${fmt(Object.values(losses).reduce((s, n) => s + n, 0))}</b> soldats`];
  if (playerWon) { state.player.prestige += 15; state.player.victories++; state.player.stats.wins++; state.player.stats.defended++; ls.power *= 0.92; lines.push(`Tu as repoussé <b>${lord.name}</b> !`); addNews(`🛡️ Tu as repoussé le raid de ${lord.name} sur Lyon !`, "me"); toast(`🛡️ Raid de ${lord.name} repoussé !`); }
  else { const l = rnd(0.12, 0.2) * (1 - Math.min(0.8, sumLevels("warehouse") * 0.1)); for (const k of ["gold", "food", "wood"]) state.player[k] *= 1 - l; state.player.defeats++; state.player.prestige = Math.max(0, state.player.prestige - 8); ls.power *= 1.05; lines.push(`💀 ${lord.name} a pillé Lyon : -${Math.round(l * 100)} % d'or, nourriture et bois.`); addNews(`💀 ${lord.name} a pillé Lyon.`, "me"); toast(`💀 ${lord.name} pille Lyon !`); }
  addReport("defense", lord.name, playerWon, losses, result, lines); if (canAnimateReport()) reportModal(playerWon ? `Raid de ${lord.name} repoussé` : `Lyon pillée par ${lord.name}`, playerWon, lines); dirty = true;
}
function lordExpand() {
  const neutrals = state.territories.filter(t => t.owner === "neutral"); if (!neutrals.length) return;
  const lord = LORDS[Math.floor(Math.random() * LORDS.length)], home = getTerritory(lord.home); const t = neutrals.sort((a, b) => Math.hypot(a.x - home.x, a.y - home.y) - Math.hypot(b.x - home.x, b.y - home.y))[0];
  t.owner = "lord:" + lord.id; t.garrison = {}; addNews(`🚩 ${lord.name} s'empare de ${t.name} !`, "world"); if (!catching) toast(`🚩 ${lord.name} a conquis ${t.name}.`);
}
function processEvents(now) {
  const T = state.timers;
  if (now >= T.rumor) { T.rumor = now + rnd(1.5, 3.5) * 60000; const l = LORDS[Math.floor(Math.random() * LORDS.length)], tpl = NEWS_TEMPLATES.rumor; addNews(tpl[Math.floor(Math.random() * tpl.length)].replace("{lord}", l.name), "rumor"); }
  if (now >= T.town) { T.town = now + rnd(4, 8) * 60000; for (const t of state.territories) if (t.owner !== "player") t.garrison = {}; for (const t of state.territories) if (t.town && t.owner === "rival" && t.level < 9 && Math.random() < 0.6) { t.level++; t.strength = Math.round(t.strength * 1.28); if (t.level === 3) addNews(`🫧 La bulle de protection de ${t.name} s'est dissipée.`, "world"); } dirty = true; }
  if (now >= T.lord) { T.lord = now + rnd(5, 9) * 60000; lordExpand(); dirty = true; }
  if (now >= T.raid && !battleBusy && !resolvingMarch && !fxBusy()) { T.raid = now + rnd(8, 14) * 60000; resolvingMarch = true; lordRaid(false).finally(() => { resolvingMarch = false; }); }
  for (const m of state.monsters) if (m.alive === false && now >= m.respawnAt) { const n = newMonster(m.id); Object.assign(m, n, { id: m.id }); }
  if (!state.tavern.offers.length || now >= state.tavern.next) refreshTavern();
}

/* ====================== TAVERNE / FORGE / OBJETS ====================== */
const HERO_COST = { 1: 400, 2: 900, 3: 2200, 4: 5500, 5: 12000 };
function tavernMaxStars() { const l = state.player.buildings.tavern; return l >= 7 ? 5 : l >= 5 ? 4 : l >= 3 ? 3 : 2; }
function refreshTavern() {
  const pool = HEROES.filter(h => !h.mythic && h.stars <= tavernMaxStars() && !ownedHero(h.id)); const offers = [];
  while (offers.length < 3 && pool.length) { const w = pool.map(h => 1 / h.stars), tot = w.reduce((a, b) => a + b, 0); let r = Math.random() * tot, i = 0; while (i < pool.length - 1 && r > w[i]) { r -= w[i]; i++; } const h = pool.splice(i, 1)[0]; offers.push({ heroId: h.id, cost: HERO_COST[h.stars] }); }
  state.tavern = { offers, next: Date.now() + 3600000 }; dirty = true;
}
function recruitHero(i) {
  const o = state.tavern.offers[i]; if (!o) return; if (!spend({ gold: o.cost })) { toast("Pas assez d'or."); Sound.play("err"); return; }
  state.player.heroes.push({ id: o.heroId, level: 1, xp: 0, gear: { weapon: null, shield: null, helmet: null, relic: null } }); state.player.stats.heroesRecruited++;
  state.tavern.offers.splice(i, 1); Sound.play("win"); toast(`🍺 ${heroData(o.heroId).name} rejoint ta cour !`); addNews(`🍺 ${heroData(o.heroId).name} a rejoint ta cour.`, "me"); renderAll();
}
function forgeEquipment(id) {
  const e = equipData(id); if (state.player.buildings.forge < e.forge) { toast(`Forge niveau ${e.forge} requis.`); Sound.play("err"); return; }
  if (!spend(e.cost)) { toast("Ressources insuffisantes."); Sound.play("err"); return; } addGear(id); state.player.stats.forgedAny = (state.player.stats.forgedAny || 0) + 1; if (e.stars >= 4) state.player.stats.forged5++; Sound.play("build"); toast(`⚒️ ${e.name} forgé !`); renderAll();
}
function forgeHero(id) {
  const h = heroData(id); if (ownedHero(id)) return; if (state.player.buildings.forge < 7) { toast("Forge niveau 7 requis."); Sound.play("err"); return; }
  if (!spend(h.forgeCost)) { toast("Ressources insuffisantes."); Sound.play("err"); return; }
  state.player.heroes.push({ id, level: 1, xp: 0, gear: { weapon: null, shield: null, helmet: null, relic: null } }); Sound.play("win"); toast(`🐉 ${h.name} est forgé(e) !`); addNews(`🐉 ${h.name} rejoint ton royaume !`, "me"); renderAll();
}
function equipGear(heroId, uid) {
  const h = ownedHero(heroId), it = state.player.gear.find(g => g.uid === uid), e = it && equipData(it.id); if (!h || !e) return;
  for (const o of state.player.heroes) if (o.gear[e.slot] === uid) o.gear[e.slot] = null; h.gear[e.slot] = uid; Sound.play("ok"); renderAll();
}
function buyItem(id) { const it = ITEMS[id]; if (state.player.gem < it.price) { toast("Pas assez de gemmes 💎."); Sound.play("err"); return; } state.player.gem -= it.price; state.player.items[id] = (state.player.items[id] || 0) + 1; Sound.play("coin"); toast(`${it.icon} ${it.name} acheté.`); renderAll(); }
function useItem(id) {
  const it = ITEMS[id]; if (!(state.player.items[id] > 0)) return; let ok = true; const h = ownedHero(state.player.activeHero);
  if (it.minutes) ok = speedUp(it.minutes);
  else if (it.troops) { for (const [k, v] of Object.entries(it.troops)) state.player.troops[k] = (state.player.troops[k] || 0) + v; toast(`${it.icon} Renforts arrivés !`); }
  else if (it.give) { for (const [k, v] of Object.entries(it.give)) state.player[k] += v; toast(`${it.icon} +${costText(it.give)}`); }
  else if (it.buff) { const now = Date.now(); state.buffs[it.buff] = Math.max(state.buffs[it.buff] || 0, now) + it.hours * 3600000; if (it.buff === "atk") state.buffs.atkM = Math.max(it.mult || 1.25, buffOn("atk") ? state.buffs.atkM : 1); toast(`${it.icon} ${it.name} activé.`); }
  else if (id === "heal_all") { const tot = totalTroops(state.player.wounded); if (!tot) { toast("Aucun blessé."); ok = false; } else { for (const [k, n] of Object.entries(state.player.wounded)) { state.player.troops[k] = (state.player.troops[k] || 0) + n; state.player.wounded[k] = 0; } toast(`🧪 ${fmt(tot)} soldats soignés.`); } }
  else if (it.xp) gainHeroXp(state.player.activeHero, it.xp);
  else if (it.permanent) { const a = it.permanent.atk || 0, d = it.permanent.def || 0; if ((h.bAtk || 0) + a > 40 + (a > 5 ? 20 : 0) || (h.bDef || 0) + d > 40 + (d > 5 ? 20 : 0)) { toast("Ce commandant a atteint le maximum de bonus."); ok = false; } else { h.bAtk = (h.bAtk || 0) + a; h.bDef = (h.bDef || 0) + d; toast(`${it.icon} ${heroData(h.id).name} : +${a} attaque, +${d} défense (définitif).`); } }
  else if (it.chest) { const e = randomGear(it.chest, it.minStars || 1); toast(`🧰 ${e.icon} ${e.name} (${"★".repeat(e.stars)}) obtenu !`); }
  if (!ok) return; state.player.items[id]--; Sound.play("ok"); renderAll();
}

/* ====================== RANG / QUÊTES ====================== */
const rankInfo = () => RANKS[rankIndex()];
function rankIndex() { const p = state.player; let r = 0; RANKS.forEach((k, i) => { if (p.prestige >= k.prestige && p.victories >= k.victories && p.buildings.senate >= k.senate) r = i; }); return r; }
const citiesHeld = () => ownedTerritories().filter(t => t.id !== "capital").length;
const firstRankFor = tier => (RANKS.find(r => r.tier !== "none" && TIERS[r.tier].order >= TIERS[tier].order) || RANKS[RANKS.length - 1]).name;
function canCapture(t) {
  const rk = rankInfo();
  if (rk.tier === "none") return { ok: false, why: `Ton rang (${rk.name}) ne te permet pas encore de conquérir de ville. Monte au rang de Chevalier.` };
  if (TIERS[t.tier].order > TIERS[rk.tier].order) return { ok: false, why: `Il faut le rang de ${firstRankFor(t.tier)} pour capturer une ${TIERS[t.tier].name.toLowerCase()}.` };
  if (citiesHeld() >= rk.cities) { const nx = RANKS.find(r => r.cities > rk.cities); return { ok: false, why: `Ton rang de ${rk.name} limite à ${rk.cities} ville(s) conquise(s).${nx ? " Passe " + nx.name + " pour en contrôler plus." : ""}` }; }
  return { ok: true, why: "" };
}
/* ----- zones d'influence : une GVA/TGV contrôle les petites villes autour d'elle ----- */
function recomputeInfluence() {
  const centers = state.territories.filter(t => t.tier !== "pv");
  for (const t of state.territories) { if (t.tier !== "pv") { t.suzerain = null; continue; } let best = null, bd = 1e9; for (const c of centers) { const d = Math.hypot(c.x - t.x, c.y - t.y); if (d <= TIERS[c.tier].radius && d < bd) { best = c; bd = d; } } t.suzerain = best ? best.id : null; }
}
const ownerKey = t => t.owner;
function vassalsOf(c) { return state.territories.filter(t => t.tier === "pv" && t.id !== "capital" && t.owner !== "player" && t.suzerain === c.id); }
function collectTribute(id) {
  const c = getTerritory(id); let any = false; for (const k of RES) { const v = Math.floor(c.tribute[k] || 0); if (v > 0) { state.player[k] += v; c.tribute[k] -= v; any = true; } }
  if (!any) { toast("Aucun tribut à collecter."); return; } Sound.play("coin"); toast("💰 Tribut collecté."); renderAll();
}
function levyTroops(id) {
  const c = getTerritory(id), v = vassalsOf(c), now = Date.now(); if (c.levyAt > now) { toast("Tes recruteurs reviennent dans " + fmtDuration((c.levyAt - now) / 1000) + "."); Sound.play("err"); return; }
  if (!v.length) { toast("Aucune ville vassale à lever."); Sound.play("err"); return; }
  const n = v.reduce((s, x) => s + 10 + x.level * 4, 0), add = { fantassins: Math.round(n * 0.5), archers: Math.round(n * 0.3), piquiers: Math.round(n * 0.2) };
  for (const [k, q] of Object.entries(add)) state.player.troops[k] = (state.player.troops[k] || 0) + q; c.levyAt = now + 2 * 3600000; state.player.stats.levied += n; Sound.play("horn"); toast(`🚩 Levée de ${n} soldats dans les villes vassales.`); addNews(`🚩 ${n} soldats levés autour de ${c.name}.`, "me"); renderAll();
}
function mobilize(id) {
  const c = getTerritory(id), v = vassalsOf(c), now = Date.now(); if (c.mobAt > now) { toast("Mobilisation possible dans " + fmtDuration((c.mobAt - now) / 1000) + "."); Sound.play("err"); return; }
  const cost = { food: 300 * Math.max(1, v.length), gold: 200 * Math.max(1, v.length) }; if (!spend(cost)) { toast("Ressources insuffisantes."); Sound.play("err"); return; }
  state.buffs.atk = Math.max(state.buffs.atk, now) + 2 * 3600000; state.buffs.atkM = Math.max(state.buffs.atkM || 1, 1.25); c.mobAt = now + 4 * 3600000; Sound.play("horn"); toast("📯 Mobilisation générale : attaque +25 % pendant 2 h."); renderAll();
}
function tradeResources(from, to, amount) {
  const B = state.player.buildings; if (!B.market) { toast("Construis un Marché."); return; } if (from === to || !(state.player[from] >= amount)) { toast("Échange impossible."); Sound.play("err"); return; }
  const rate = Math.min(0.9, 0.7 + 0.015 * B.market) * (from === "gold" ? 1 : from === "iron" ? 3 : from === "stone" ? 1.6 : 1) / (to === "gold" ? 1 : to === "iron" ? 3 : to === "stone" ? 1.6 : 1);
  state.player[from] -= amount; state.player[to] += Math.floor(amount * rate); Sound.play("coin"); toast(`🏪 ${fmt(amount)} ${RES_ICON[from]} échangés contre ${fmt(Math.floor(amount * rate))} ${RES_ICON[to]}.`); renderAll();
}
function checkPromotion() {
  const i = rankIndex(); if (i > state.player.rank) { state.player.rank = i; const r = RANKS[i]; Sound.play("win"); addNews(`👑 Promotion : tu deviens ${r.name} !`, "me");
    if (!catching) showModal(`<span class="eyebrow">PROMOTION</span><h2>👑 Tu es maintenant ${r.name} !</h2><p>Tu peux contrôler jusqu'à <b>${r.cities}</b> ville(s) conquise(s) et capturer des ${TIERS[r.tier].name.toLowerCase()}s.</p><div class="modal-actions"><button class="button primary" id="promoOk">Continuer</button></div>`), $("promoOk").onclick = closeModal; }
  else if (i < state.player.rank) state.player.rank = i;
}
const todayKey = () => new Date().toISOString().slice(0, 10);
function statValue(s) { const p = state.player; return s === "ownedCount" ? ownedTerritories().length : s === "senate" ? p.buildings.senate : s === "rank" ? rankIndex() : s === "gvaHeld" ? ownedTerritories().filter(t => t.tier !== "pv").length : (p.stats[s] || 0); }
function dailyReward() { const s = (state.daily.streak % 7) + 1; return { gold: 300 + s * 150, food: 200 + s * 80, wood: 150 + s * 60, iron: s === 7 ? 300 : 0, stone: s >= 4 ? 120 * s : 0, gem: s === 7 ? 20 : s % 2 ? 3 : 0 }; }
function claimDaily() {
  if (state.daily.last === todayKey()) return; const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  state.daily.streak = state.daily.last === y ? state.daily.streak + 1 : 0; const r = dailyReward(); for (const [k, v] of Object.entries(r)) state.player[k] += v;
  state.player.prestige += 5 + state.daily.streak; state.daily.last = todayKey(); Sound.play("win"); toast(`🎁 Récompense du jour : ${costText(r)}`); renderAll();
}
function questsReady() { return QUESTS.filter(q => !state.claimed[q.id] && statValue(q.stat) >= q.goal).length + (state.daily.last !== todayKey() ? 1 : 0); }
function claimQuest(id) { const q = QUESTS.find(x => x.id === id); for (const [k, v] of Object.entries(q.reward)) state.player[k] += v; state.player.prestige += q.prestige; state.claimed[q.id] = true; Sound.play("win"); toast(`🎁 Quête « ${q.title} » : récompense reçue !`); renderAll(); }

/* ====================== HORS LIGNE ====================== */
async function catchUp() {
  const now = Date.now(), gap = Math.max(0, (now - state.lastTick) / 1000); if (gap < 45) { state.lastTick = now; return; }
  catching = true; offlineNotes = []; const before = Object.fromEntries(RES.map(k => [k, state.player[k]]));
  applyProduction(Math.min(gap, OFFLINE_CAP)); state.lastTick = now; processQueues(now);
  for (const m of [...state.marches].sort((a, b) => a.end - b.end)) if (m.end <= now) await arriveMarch(m);
  for (let i = 0; i < 3 && state.timers.lord <= now; i++) { state.timers.lord += rnd(5, 9) * 60000; lordExpand(); }
  for (const m of state.monsters) if (m.alive === false && now >= m.respawnAt) Object.assign(m, newMonster(m.id), { id: m.id });
  if (gap > 600 && Math.random() < Math.min(0.85, gap / 3600 * 0.9)) await lordRaid(true);
  state.timers.raid = Math.max(state.timers.raid, now + rnd(5, 9) * 60000); state.timers.rumor = now + 60000; state.timers.lord = Math.max(state.timers.lord, now + 120000); catching = false;
  const gains = Object.fromEntries(RES.map(k => [k, state.player[k] - before[k]]).filter(([, v]) => Math.abs(v) >= 1)), txt = RES.filter(k => gains[k]).map(k => `${RES_ICON[k]} ${gains[k] >= 0 ? "+" : ""}${fmt(gains[k])}`).join("  ");
  showModal(`<span class="eyebrow">BON RETOUR, SEIGNEUR</span><h2>Pendant ton absence (${fmtDuration(gap)})</h2><p>Ton royaume a continué de vivre :</p><div class="offline-gains">${txt || "Aucune ressource produite."}</div>
    ${offlineNotes.length ? `<div class="news-list">${offlineNotes.slice(0, 10).map(t => `<div class="news-row"><span>${escapeHTML(t)}</span></div>`).join("")}</div>` : ""}<div class="modal-actions"><button class="button primary" id="welcomeOk">Continuer</button></div>`);
  $("welcomeOk").onclick = closeModal; dirty = true;
}

/* ====================== BOUCLE ====================== */
function tick() {
  if (!state) return; const now = Date.now(), dt = (now - state.lastTick) / 1000;
  if (dt > 0) { applyProduction(Math.min(dt, OFFLINE_CAP)); state.lastTick = now; }
  processQueues(now); processEvents(now); processMerchants(now); processMarches(now); checkPromotion(); updateHUD(); updateTimers();
  if (dirty) { dirty = false; renderAll(); } else saveGame();
  if (Cloud.ready && Date.now() - Cloud.lastPush > 90000) Cloud.push();
}

/* ====================== CRÉATION DE LA VILLE ====================== */
function startNewGame(cfg) {
  const p = state.player; p.name = (cfg.name || "Seigneur").slice(0, 18); p.city = (cfg.city || "Lyon").slice(0, 16); p.avatar = cfg.avatar || p.avatar; p.flag = { ...p.flag, ...cfg.flag };
  const reg = cfg.region || 0; placeCapital(reg); const c = getTerritory("capital"); c.x = TERRITORY_SEED[0].x; c.y = TERRITORY_SEED[0].y; c.region = reg; c.name = p.city;
  state.monsters = []; state.nodes = []; for (let i = 0; i < 64; i++) state.monsters.push(newMonster(`mo${i}`)); for (let i = 0; i < 120; i++) state.nodes.push(newNode(`no${i}`));
  { const b = { 1: { food: 800 }, 2: { wood: 800 }, 3: { iron: 400, gem: 20 } }[reg] || {}; for (const [k, v] of Object.entries(b)) p[k] += v; }
  state.setup = true; state.timers.merchant = Date.now() + 45000; recomputeInfluence();
  addNews(`🏰 ${p.name} fonde la cité de ${p.city} dans ${REGIONS[reg].name}.`, "me"); saveGame(false, true);
}
const population = () => Math.round(60 + state.plots.reduce((s, p) => s + p.level * 30, 0) + citiesHeld() * 90 + totalTroops(state.player.troops) * 0.2);

/* ====================== MARCHANDS IA ====================== */
const RES_VALUE = { food: 0.9, wood: 1.0, stone: 1.25, iron: 1.9 };
function spawnMerchant() {
  const m = MERCHANTS[Math.floor(Math.random() * MERCHANTS.length)], keys = Object.keys(RES_VALUE), res = keys[Math.floor(Math.random() * keys.length)], sen = Math.max(1, state.player.buildings.senate);
  const amount = Math.round((300 + Math.random() * 500) * (1 + sen * 0.35) / 10) * 10, price = +(RES_VALUE[res] * (1.2 + Math.random() * 0.5) * (1 + 0.05 * state.player.buildings.market)).toFixed(2), now = Date.now();
  state.merchants.push({ id: "mc" + now, name: m.name, icon: m.icon, res, amount, price, arrive: now, expires: now + 25 * 60000 });
  addNews(`🛒 ${m.name} arrive à ${state.player.city} avec une caravane : il cherche ${RESOURCE_NAMES[res].toLowerCase()}.`, "me"); if (!catching) { toast(`🛒 Un marchand est arrivé : ${m.name}`); Sound.play("coin"); } dirty = true;
}
function processMerchants(now) {
  if (!state.setup) return; if (!state.merchants) state.merchants = [];
  const n0 = state.merchants.length; state.merchants = state.merchants.filter(m => m.expires > now); if (state.merchants.length !== n0) dirty = true;
  if (!state.timers.merchant) state.timers.merchant = now + 60000;
  if (now >= state.timers.merchant) { if (state.merchants.length < 3) spawnMerchant(); state.timers.merchant = now + rnd(5, 11) * 60000; }
}
function sellToMerchant(id, frac) {
  const m = state.merchants.find(x => x.id === id); if (!m) return; const qty = Math.min(Math.floor(m.amount * frac), Math.floor(state.player[m.res]));
  if (qty < 10) { toast("Pas assez de ressources pour vendre."); Sound.play("err"); return; }
  const gold = Math.round(qty * m.price); state.player[m.res] -= qty; state.player.gold += gold; m.amount -= qty; state.player.stats.traded = (state.player.stats.traded || 0) + 1; state.player.prestige += 1;
  if (m.amount < 10) state.merchants = state.merchants.filter(x => x !== m); Sound.play("coin"); toast(`💰 ${fmt(qty)} ${RESOURCE_NAMES[m.res].toLowerCase()} vendus pour ${fmt(gold)} 🪙`); renderAll();
}

/* ====================== SETS D'ÉQUIPEMENT ====================== */
function equipSet(heroId, sid) {
  const s = setData(sid), h = ownedHero(heroId); if (!s || !h) return; let n = 0;
  for (const pid of s.pieceIds) { const e = equipData(pid), it = state.player.gear.find(g => g.id === pid && !state.player.heroes.some(o => o !== h && o.gear[e.slot] === g.uid)); if (it) { for (const o of state.player.heroes) if (o.gear[e.slot] === it.uid) o.gear[e.slot] = null; h.gear[e.slot] = it.uid; n++; } }
  if (!n) { toast("Tu ne possèdes aucune pièce libre de ce set."); Sound.play("err"); return; } Sound.play("ok"); toast(`🛡️ ${n} pièce(s) de « ${s.name} » équipée(s).`); renderAll();
}
function forgeSet(sid) {
  const s = setData(sid); if (!s) return; if (state.player.buildings.forge < s.forge) { toast(`Forge niveau ${s.forge} requis.`); Sound.play("err"); return; }
  const missing = s.pieceIds.filter(id => !state.player.gear.some(g => g.id === id)); if (!missing.length) { toast("Tu possèdes déjà tout le set."); return; }
  const total = {}; for (const id of missing) for (const [k, v] of Object.entries(equipData(id).cost)) total[k] = (total[k] || 0) + Math.round(v * 0.9);
  if (!spend(total)) { toast("Ressources insuffisantes pour le set complet (-10 %)."); Sound.play("err"); return; }
  for (const id of missing) { addGear(id); state.player.stats.forgedAny = (state.player.stats.forgedAny || 0) + 1; } if (s.stars >= 4) state.player.stats.forged5++; Sound.play("build"); toast(`⚒️ Set « ${s.name} » forgé !`); renderAll();
}
