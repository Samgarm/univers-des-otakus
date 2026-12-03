"use strict";
/* =========================================================
   LYON : L'ÉVEIL v4 — INTERFACE (1/2) : HUD, vues, bâtiments, cibles, marches
   ========================================================= */
let view = "world", curSheet = null;
const FORMATIONS = {
  equilibree: ["⚖️ Équilibrée", "Aucun bonus ni malus."],
  charge: ["🐎 Charge", "Cavalerie +24 % d'attaque, mais -9 % de défense."],
  archers: ["🏹 Ligne d'archers", "+10 % d'attaque avec archers, +13 % de défense."],
  flancs: ["↔️ Flancs", "+17 % d'attaque si cavalerie, plus rapide."],
  contre: ["🪞 Contre-attaque", "+4 % d'attaque, +9 % de défense."],
  preserver: ["🧱 Préserver", "-13 % d'attaque, +20 % de défense : moins de pertes."]
};
const OPS = {
  assaut: ["⚔️ Assaut", "Attaque classique."],
  siege: ["🎯 Siège", "Balistes ×1,65 contre les murs."],
  raid: ["🏴 Pillage", "Marche 30 % plus vite, pille de l'or en cas de victoire."],
  recon: ["🔭 Reconnaissance", "Attaque affaiblie (-28 %), idéale pour tester l'ennemi."]
};
const pad = n => String(n).padStart(2, "0");

/* ---------- feuilles (menus parchemin) ---------- */
const _showModal = showModal;
showModal = function (html, cls = "") { curSheet = null; _showModal(html, cls); };
function sheet(name, fn, cls = "sheet") {
  const keep = isModalOpen() && curSheet && curSheet.name === name ? $("modalBackdrop").querySelector(".modal").scrollTop : 0;
  const html = wrapBody(fn()); _showModal(html, cls); curSheet = { name, fn, cls };
  if (keep) $("modalBackdrop").querySelector(".modal").scrollTop = keep;
  $("modalContent").querySelectorAll("[data-close]").forEach(b => b.onclick = closeModal);
  bindSheet(); updateTimers();
}
function bindSheet() {
  const root = $("modalContent");
  root.querySelectorAll("[data-act]").forEach(el => { el.onclick = e => { e.stopPropagation(); Sound.play("click"); const [a, ...r] = el.dataset.act.split(":"); ACTIONS[a] && ACTIONS[a](...r); }; });
  root.querySelectorAll("[data-tab]").forEach(el => el.onclick = () => { const [g, v] = el.dataset.tab.split(":"); UI[g] = v; Sound.play("click"); sheet(curSheet.name, curSheet.fn, curSheet.cls); });
  if (curSheet && curSheet.after) curSheet.after();
}
const UI = { setTab: "all", forgeSet: null, itemTab: "special", bag: false, forgeTab: "sets", heroTab: "attr", rankTab: "military", mailTab: "reports", buildSel: null };
const head = (title, sub = "") => `<div class="bar-head"><button class="back" data-close>🏰</button><div class="ttl"><h2>${title}</h2>${sub ? `<small>${sub}</small>` : ""}</div><button class="goldbox" data-act="sheet:items">💎 <span>${fmt(state.player.gem)}</span><em>＋</em></button></div><!--/h-->`;
const wrapBody = h => h.includes("<!--/h-->") ? h.replace("<!--/h-->", '<div class="body">') + "</div>" : h;
const tabs = (group, list) => `<div class="tabs">${list.map(([k, l]) => `<button class="tab ${UI[group] === k ? "on" : ""}" data-tab="${group}:${k}">${l}</button>`).join("")}</div>`;
const stars = n => `<span class="stars">${"★".repeat(n)}</span>`;
const pct = (a, b) => Math.max(0, Math.min(100, (a / b) * 100));
const timerSpan = (end, start) => `<span class="timer" data-end="${end}" ${start ? `data-start="${start}"` : ""}>--</span>`;
const costChips = c => Object.entries(c).filter(([, v]) => v).map(([k, v]) => `<span class="cost ${(state.player[k] || 0) >= v ? "" : "lack"}">${RES_ICON[k]} ${fmt(v)}</span>`).join("");

const ACTIONS = {
  plot: id => plotClick(id), buildmenu: id => buildMenu(id),
  build: (pid, type) => { if (startBuild(pid, type)) { closeModal(); } },
  upgrade: pid => { if (startUpgrade(pid)) refreshSheet(); },
  building: id => openBuilding(id),
  buildlist: () => buildingList(),
  recruit: (k, n) => { startRecruit(k, +n); refreshSheet(); },
  barracks: () => recruitSheet(),
  heal: () => healWounded(),
  speed: m => { if (speedUp(+m)) { state.player.items["speed_" + (m === "5" ? "5m" : "1h")]--; Sound.play("ok"); } renderAll(); },
  res: r => resourceSheet(r),
  hero: id => heroDetail(id),
  heroes: () => heroesSheet(),
  setcmd: id => { state.player.activeHero = id; Sound.play("ok"); toast("🎖️ Nouveau commandant !"); renderAll(); },
  gov: (hid, tid) => { const t = getTerritory(tid); t.governor = hid === "none" ? null : hid; for (const x of state.territories) if (x !== t && hid !== "none" && x.governor === hid) x.governor = null; renderAll(); },
  equip: (hid, uid) => { equipGear(hid, +uid); },
  equipset: (hid, sid) => equipSet(hid, sid),
  unequip: (hid, slot) => { ownedHero(hid).gear[slot] = null; Sound.play("click"); renderAll(); },
  slotpick: (hid, slot) => { UI.pick = { hid, slot }; sheet("hero:" + hid, () => heroHtml(hid)); },
  closepick: () => { UI.pick = null; refreshSheet(); },
  recruitHero: i => { recruitHero(+i); },
  tavernRefresh: () => { if (state.player.gem < 5) { toast("Il faut 5 💎."); Sound.play("err"); return; } state.player.gem -= 5; refreshTavern(); Sound.play("coin"); renderAll(); },
  forgeEq: id => forgeEquipment(id), forgeHero: id => forgeHero(id), forgeSet: sid => forgeSet(sid),
  buy: id => buyItem(id), use: id => useItem(id),
  daily: () => claimDaily(), quest: id => claimQuest(id),
  city: () => changeView("city"), world: () => changeView("world"),
  target: (k, id) => openTarget(k, id),
  march: (k, id, op) => marchSheet(k, id, op || "assaut"),
  report: id => reportDetail(id), replay: id => replayReport(id),
  tax: (id, v) => { getTerritory(id).tax = +v; renderAll(); },
  fortify: id => fortifyTerritory(id),
  tribute: id => collectTribute(id), levy: id => levyTroops(id), mob: id => mobilize(id), trade: (f, t2, a) => tradeResources(f, t2, +a),
  merchants: () => merchantsSheet(), sell: (id, f) => sellToMerchant(id, +f),
  regions: () => regionsSheet(),
  focus: (x, y) => { closeModal(); changeView("world"); World.focusXY(+x, +y, 1.4); },
  recall: id => recallMarch(id),
  sheet: n => ({ quests: questsSheet, rank: seigneurieSheet, board: rankSheet, mail: mailSheet, settings: settingsSheet, items: itemsSheet, tavern: tavernSheet, forge: forgeSheet, heroes: heroesSheet, merchants: merchantsSheet, regions: regionsSheet })[n](),
};
function refreshSheet() { if (isModalOpen() && curSheet) sheet(curSheet.name, curSheet.fn, curSheet.cls); }

/* ---------- HUD ---------- */
function updateHUD() {
  const p = state.player, r = productionPerHour(), cap = storageCap(), rk = RANKS[rankIndex()];
  $("hudName").textContent = p.name; $("hudRank").textContent = rk.name; $("heroBtnIcon").textContent = activeHero().icon; $("hudAvatar").textContent = p.avatar; $("hudPower").textContent = `⚔️ ${fmtK(playerPower())}`;
  $("hudGem").textContent = fmt(p.gem); $("hudLv").textContent = RANKS.indexOf(rk) + 1; $("capLabel").textContent = p.city.slice(0, 9);
  for (const k of RES) { const el = $("res-" + k); el.querySelector("b").textContent = fmtK(p[k]); el.classList.toggle("full", p[k] >= cap); el.title = `${RESOURCE_NAMES[k]} · +${fmt(r[k] - (k === "food" ? r.upkeep : 0))}/h`; }
  const qr = questsReady(), ur = state.player.battleReports.filter(x => !x.read).length;
  $("navQuest").dataset.badge = qr || ""; $("navMail").dataset.badge = ur || ""; $("btnQuest").dataset.badge = qr || ""; $("btnMail").dataset.badge = ur || "";
  $("btnDaily").classList.toggle("pulse", state.daily.last !== todayKey());
  const q = $("queuePanel"), rows = [];
  const bq = state.queues.build[0]; $("qText").innerHTML = bq ? `🔨 <b>${BUILDINGS[bq.type].name}</b> → niv.${bq.to} ${timerSpan(bq.end)}` : "Aucun bâtiment en construction"; $("qPlus").textContent = `File ${state.queues.build.length}/${maxBuildSlots()} ＋`;
  for (const t of state.queues.train) rows.push(`<div class="qrow" data-act="barracks"><span class="qi">${TROOPS[t.key].icon}</span><div class="qm"><b>${fmt(t.n)} ${TROOPS[t.key].name}</b><i class="bar"><u data-bar data-start="${t.start}" data-end="${t.end}"></u></i></div>${timerSpan(t.end)}</div>`);
  for (const m of state.marches) { const nm = m.kind === "city" ? getTerritory(m.tid).name : m.kind === "monster" ? "Monstre" : "Récolte"; rows.push(`<div class="qrow" data-act="focus:${targetPos(m.kind, m.tid).x}:${targetPos(m.kind, m.tid).y}"><span class="qi">${m.phase === "back" ? "🏠" : "🚩"}</span><div class="qm"><b>${m.phase === "back" ? "Retour" : "Marche"} · ${escapeHTML(nm)}</b><i class="bar"><u data-bar data-start="${m.start}" data-end="${m.end}"></u></i></div>${timerSpan(m.end)}</div>`); }
  const sig = rows.join(""); if (q.dataset.sig !== sig) { q.dataset.sig = sig; q.innerHTML = sig; q.querySelectorAll("[data-act]").forEach(el => el.onclick = () => { const [a, ...r2] = el.dataset.act.split(":"); ACTIONS[a](...r2); }); }
  q.classList.toggle("hidden", !rows.length);
  const ct = $("cityTitle"); if (ct) ct.textContent = view === "domain" ? `🌾 Royaume de ${p.city}` : `🏰 ${p.city} · ${CITY_STAGES[cityStage(p.buildings.senate)].name} · 👥 ${fmt(population())}`;
  const mh = $("merchantHint"), nm = (state.merchants || []).length; mh.classList.toggle("hidden", !nm || view === "world"); if (nm) mh.textContent = `🛒 ${nm} marchand${nm > 1 ? "s" : ""} à ta porte`;
}
function updateTimers() {
  const now = Date.now();
  document.querySelectorAll("[data-end]").forEach(el => {
    const end = +el.dataset.end;
    if (el.matches("[data-bar]")) { const s = +el.dataset.start; el.style.width = pct(now - s, end - s) + "%"; return; }
    const sec = (end - now) / 1000; el.textContent = sec > 0 ? fmtDuration(sec) : "…";
  });
  const b = $("buffs"); if (b) { const on = [["atk", "✊"], ["def", "🛡️"], ["prod", "🌾"], ["slot", "🔨"], ["peace", "🔰"], ["xp", "⭐"], ["train", "⚔️"], ["tax", "💰"]].filter(([k]) => buffOn(k)); b.innerHTML = on.map(([k, i]) => `<span class="buff" title="${k}">${i}<small>${fmtDuration((state.buffs[k] - now) / 1000)}</small></span>`).join(""); }
}
function renderAll() {
  updateHUD(); updateTimers(); assistantTip();
  if (isModalOpen() && curSheet) sheet(curSheet.name, curSheet.fn, curSheet.cls);
}
const NAV_NEXT = { city: ["world", "🗺️", "Carte"], world: ["domain", "🌾", "Royaume"], domain: ["city", "🏰", "Château"] };
function changeView(v) {
  if (fxBusy()) return; view = v;
  $("view-world").classList.toggle("active", v === "world"); $("view-city").classList.toggle("active", v !== "world");
  const nx = NAV_NEXT[v]; $("navCity").querySelector("span").textContent = nx[2]; $("navCity").querySelector("i").textContent = nx[1];
  $("btnCityBuildings").classList.toggle("hidden", v === "world"); $("cityTitle").classList.toggle("hidden", v === "world");
  if (v === "world") World.resize(); else { City.setMode(v); City.resize(); }
  updateHUD();
}

/* ---------- assistant ---------- */
let tipKey = "";
function assistantTip() {
  const p = state.player; let t = null;
  if (!state.setup) t = null;
  else if (!state.queues.build.length) t = ["b", "🏛️ Seigneur, tes bâtisseurs sont libres ! Touche un terrain libre ou un bâtiment pour construire ou améliorer."];
  else if (questsReady()) t = ["q", "🎁 Une récompense t'attend dans les quêtes !"];
  else if ((state.merchants || []).length) t = ["mc", "🛒 Un marchand attend à ta porte : vends-lui tes surplus !"];
  else if (!totalTroops(state.player.troops)) t = ["t", "⚔️ Plus aucun soldat ! Va à la Caserne en recruter."];
  else if (state.monsters.some(m => m.alive !== false) && p.stats.monstersKilled < 3) t = ["m", "🔍 Touche la loupe sur la carte pour trouver un monstre à terrasser."];
  else if (state.tavern.offers.length && p.heroes.length < 3 && p.gold > 600) t = ["h", "🍺 De nouveaux héros t'attendent à la taverne."];
  const el = $("assistant"); if (!t || state.tutorialDone === false || UI.hideTip === t[0]) { el.classList.add("hidden"); return; }
  if (tipKey !== t[0]) { tipKey = t[0]; el.querySelector("p").textContent = t[1]; } el.classList.remove("hidden");
}

/* ---------- bâtiments : terrain libre → liste → construction → amélioration ---------- */
function buildingEffectNow(type, l) {
  const nx = Math.min(MAX_BUILDING_LEVEL, l + 1);
  if (PRODUCER[type]) { const [res, base] = PRODUCER[type]; return `${RES_ICON[res]} ${l ? fmt(Math.round(base * Math.pow(1.22, l - 1))) : 0}/h → ${fmt(Math.round(base * Math.pow(1.22, nx - 1)))}/h`; }
  if (type === "senate") return `🪙 ${fmt(120 + l * 60)}/h · stock ${fmt(4000 + 2500 * l)} → ${fmt(4000 + 2500 * nx)} · aspect : ${CITY_STAGES[cityStage(nx)].name}`;
  if (type === "barracks") return `Entraînement -${Math.min(65, l * 6)} % → -${Math.min(65, nx * 6)} % · or -${Math.min(45, l * 5)} %`;
  if (type === "walls") return `Défense de la capitale +${l * 4} % → +${nx * 4} % · porte renforcée`;
  if (type === "tavern") return `Héros jusqu'à ${tavernMaxStars()}★ · 🪙 +${l * 40}/h → +${nx * 40}/h`;
  if (type === "forge") return `Équipements jusqu'à ${l >= 7 ? 5 : l >= 5 ? 4 : l >= 3 ? 3 : l >= 2 ? 2 : 1}★`;
  if (type === "warehouse") return `Stockage +${fmt(3000 * l)} → +${fmt(3000 * nx)}`;
  if (type === "hospital") return `Soigne ${30 * l} → ${30 * nx} blessés/h`;
  if (type === "market") return `🪙 +${50 * l}/h → +${50 * nx}/h · marchands +${5 * l} %`;
  return BUILDINGS[type].effect;
}
function plotClick(id) {
  const pl = plotById(id); if (!pl) return;
  if (pl.type) return openBuilding(id);
  if (pl.req > state.player.buildings.senate) { toast(`🔒 Terrain débloqué au Sénat niveau ${pl.req}.`); Sound.play("err"); return; }
  buildMenu(id);
}
function buildMenu(pid) {
  const pl = plotById(pid); if (!pl) return;
  sheet("build:" + pid, () => {
    const list = Object.entries(BUILDINGS).filter(([, B]) => B.zone === pl.zone && !B.fixed);
    return `${head("🏗️ Construire", pl.zone === "city" ? "TERRAIN LIBRE · VILLE" : "TERRAIN LIBRE · ROYAUME")}<div class="info-line">🔨 Chantiers : <b>${state.queues.build.length}/${maxBuildSlots()}</b> · Sénat niv. ${state.player.buildings.senate}</div>
    ${list.map(([type, B]) => { const why = buildBlock(pl, type), c = buildCostFor(type, 0), has = countOfType(type); return `<div class="row card ${why ? "locked" : ""}"><div class="ico">${B.icon}</div><div class="grow"><b>${B.name} <em>${has}/${B.max}</em></b><small>${B.description}</small><small>${buildingEffectNow(type, 0)}</small>${why ? `<div class="warn small">${why}</div>` : `<div class="costs">${costChips(c)}</div>`}</div><div class="side"><button class="button small primary" data-act="build:${pid}:${type}" ${why ? "disabled" : ""}>Construire</button><small>⏱ ${fmtDuration(buildTimeFor(0))}</small></div></div>`; }).join("")}`;
  });
}
function buildRow(p) {
  const B = BUILDINGS[p.type], q = state.queues.build.find(x => x.plot === p.id), c = buildCostFor(p.type, p.level);
  return `<div class="row card" data-act="plot:${p.id}"><div class="ico">${B.icon}</div><div class="grow"><b>${B.name} <em>Niv. ${p.level}</em></b><small>${buildingEffectNow(p.type, p.level)}</small>
    ${q ? `<i class="bar"><u data-bar data-start="${q.start}" data-end="${q.end}"></u></i>` : p.level >= MAX_BUILDING_LEVEL ? "" : `<div class="costs">${costChips(c)}</div>`}</div>
    <div class="side">${q ? `🔨 ${timerSpan(q.end)}` : p.level >= MAX_BUILDING_LEVEL ? "<small>MAX</small>" : `<button class="button small primary" data-act="upgrade:${p.id}">Améliorer</button><small>⏱ ${fmtDuration(buildTimeFor(p.level))}</small>`}</div></div>`;
}
function buildingList() {
  sheet("buildlist", () => {
    const sec = (zone, title) => `<h3>${title}</h3>${state.plots.filter(p => p.zone === zone).map(p => p.type ? buildRow(p) : p.req > state.player.buildings.senate ? `<div class="row card locked"><div class="ico">🔒</div><div class="grow"><b>Terrain verrouillé</b><small>Sénat niveau ${p.req}</small></div></div>` : `<div class="row card" data-act="buildmenu:${p.id}"><div class="ico">➕</div><div class="grow"><b>Terrain libre</b><small>Touche pour choisir un bâtiment</small></div><button class="button small primary">Construire</button></div>`).join("")}`;
    return `${head("Liste des bâtiments", "MA CITÉ")}<div class="info-line">🔨 Chantiers : <b>${state.queues.build.length}/${maxBuildSlots()}</b> · Stockage : <b>${fmt(storageCap())}</b> · 👥 ${fmt(population())}</div>${sec("city", "🏰 Ville")}${sec("domain", "🌾 Royaume (champs & mines)")}`;
  });
}
function openBuilding(pid) {
  sheet("building:" + pid, () => {
    const pl = plotById(pid), B = BUILDINGS[pl.type], lv = pl.level, q = state.queues.build.find(x => x.plot === pid), why = !q ? upgradeBlock(pl) : "", c = buildCostFor(pl.type, lv), newB = lv === 0;
    const extra = { barracks: `<button class="button" data-act="barracks">⚔️ Recruter</button>`, tavern: `<button class="button" data-act="sheet:tavern">🍺 Taverne</button>`, forge: `<button class="button" data-act="sheet:forge">⚒️ Forge</button>`, senate: `<button class="button primary" data-act="soc:senate">🏛️ Décrets du Sénat</button><button class="button" data-act="sheet:rank">🏆 Seigneurie</button>`, market: `<button class="button" data-act="merchants">🛒 Marchands</button>`, walls: `<button class="button" data-act="soc:walls">🧱 Défense de la cité</button>`, warehouse: `<button class="button" data-act="soc:stock">📦 Entrepôts</button>`, hospital: "" }[pl.type] || "";
    return `${head(`${B.icon} ${B.name}`, newB ? "EN CONSTRUCTION" : `NIVEAU ${lv}`)}<p class="lead">${B.description}</p><div class="info-line">${B.effect}</div>
      <div class="card"><b>${newB ? "Construction" : `Niveau ${lv} → ${Math.min(MAX_BUILDING_LEVEL, lv + 1)}`}</b><small>${buildingEffectNow(pl.type, lv)}</small>
      ${q ? `<div class="work">🔨 Travaux en cours : ${timerSpan(q.end)}<i class="bar"><u data-bar data-start="${q.start}" data-end="${q.end}"></u></i></div>` : lv >= MAX_BUILDING_LEVEL ? `<small>Niveau maximum atteint.</small>` : `<div class="costs">${costChips(c)}</div><small>⏱ ${fmtDuration(buildTimeFor(lv))}</small>${why ? `<div class="warn small">${why}</div>` : ""}`}</div>
      <div class="modal-actions">${newB ? "" : extra}<button class="button primary" data-act="upgrade:${pid}" ${q || why || lv >= MAX_BUILDING_LEVEL ? "disabled" : ""}>${q ? "En travaux…" : "Améliorer"}</button></div>`;
  });
}
function recruitSheet() {
  sheet("recruit", () => {
    const wounded = totalTroops(state.player.wounded), cost = Math.ceil(wounded * 8 * goldDiscount());
    return `${head("⚔️ Caserne", `ARMÉE : ${fmt(totalTroops(state.player.troops))} · PUISSANCE ${fmtK(playerPower())}`)}
    <div class="info-line">Entretien : 🌾 ${fmt(productionPerHour().upkeep)}/h · Rapidité -${Math.round((1 - trainTimeFactor()) * 100)} %</div>
    ${wounded ? `<div class="card heal"><b>🩹 ${fmt(wounded)} blessés</b><small>Soignés à la caserne pour ${fmt(cost)} 🪙 ou avec une potion.</small><button class="button small primary" data-act="heal">Soigner (${fmt(cost)} 🪙)</button></div>` : ""}
    ${state.queues.train.length ? `<div class="card"><b>En entraînement</b>${state.queues.train.map(t => `<div class="mini">${TROOPS[t.key].icon} ${fmt(t.n)} ${TROOPS[t.key].name} ${timerSpan(t.end)}</div>`).join("")}</div>` : ""}
    ${Object.entries(TROOPS).map(([k, t]) => { const c1 = Object.fromEntries(Object.entries(t.cost).map(([r, v]) => [r, Math.ceil(v * (r === "gold" ? goldDiscount() : 1))])); return `<div class="row card"><div class="ico">${t.icon}</div><div class="grow"><b>${t.name} <em>×${fmt(state.player.troops[k] || 0)}</em></b><small>⚔️ ${t.attack} · 🛡️ ${t.defense} · ❤️ ${t.hp} · ⏱ ${t.time}s</small><div class="costs">${costChips(c1)}</div></div>
      <div class="side btns"><button class="button small" data-act="recruit:${k}:1">+1</button><button class="button small" data-act="recruit:${k}:10">+10</button><button class="button small primary" data-act="recruit:${k}:50">+50</button></div></div>`; }).join("")}`;
  });
}
function healWounded() {
  const w = totalTroops(state.player.wounded); if (!w) return; const cost = Math.ceil(w * 8 * goldDiscount());
  if (!spend({ gold: cost })) { toast("Pas assez d'or."); Sound.play("err"); return; }
  for (const [k, n] of Object.entries(state.player.wounded)) { state.player.troops[k] = (state.player.troops[k] || 0) + n; state.player.wounded[k] = 0; }
  Sound.play("ok"); toast(`🩹 ${fmt(w)} soldats soignés.`); renderAll();
}
function resourceSheet(r) {
  sheet("res:" + r, () => {
    const p = state.player, pr = productionPerHour(), cap = storageCap(), net = pr[r] - (r === "food" ? pr.upkeep : 0), btype = Object.keys(PRODUCER).find(b => PRODUCER[b][0] === r);
    const base = r === "gold" ? 120 + p.buildings.senate * 60 + p.buildings.tavern * 40 + p.buildings.market * 50 : btype ? state.plots.filter(x => x.type === btype && x.level > 0).reduce((s, x) => s + Math.round(PRODUCER[btype][1] * Math.pow(1.22, x.level - 1)), 0) : 0;
    const terr = ownedTerritories().filter(t => t.id !== "capital" && t.resource === r);
    return `${head(`${RES_ICON[r]} ${RESOURCE_NAMES[r]}`, "DÉTAILS")}
    <div class="card big"><div class="bignum">${fmt(p[r])}</div><i class="bar"><u style="width:${pct(p[r], cap)}%"></u></i><small>Capacité de stockage : ${fmt(cap)}</small></div>
    <div class="row card"><div class="grow"><b>Production de ${r === "gold" ? "la cité" : "ton royaume"}</b><small>${r === "gold" ? "Sénat, Taverne, Marché" : btype ? BUILDINGS[btype].name + " (zone Royaume)" : "—"}</small></div><b class="pos">+${fmt(base)}/h</b></div>
    <div class="row card"><div class="grow"><b>Villes conquises (${terr.length})</b><small>Production selon le type : PV ×1 · GVA ×2,2 · TGV ×3,5</small></div><b class="pos">+${fmt(Math.max(0, pr[r] - base - (r === "food" ? 0 : 0)))}/h</b></div>
    <div class="row card"><div class="grow"><b>Bonus Récolte</b><small>${buffOn("prod") ? "Actif : +25 %" : "Aucun (voir Objets)"}</small></div><b class="${buffOn("prod") ? "pos" : ""}">${buffOn("prod") ? "+25 %" : "—"}</b></div>
    ${r === "food" ? `<div class="row card"><div class="grow"><b>Entretien de l'armée</b><small>0,4 par soldat et par heure</small></div><b class="neg">-${fmt(pr.upkeep)}/h</b></div>` : ""}
    <div class="row card total"><div class="grow"><b>Revenu net</b></div><b class="${net >= 0 ? "pos" : "neg"}">${net >= 0 ? "+" : ""}${fmt(net)}/h</b></div>
    ${r === "food" && net < 0 ? `<div class="warn">⚠️ Ta nourriture baisse ! Améliore une Ferme (zone Royaume) ou réduis ton armée.</div>` : ""}
    ${p.buildings.market && r !== "gold" ? `<div class="modal-actions"><button class="button" data-act="merchants">🛒 Vendre aux marchands</button></div>` : ""}`;
  });
}

/* ---------- cibles sur la carte ---------- */
function threatText(myPow, theirPow) { const r = theirPow / Math.max(1, myPow); return r < 0.6 ? ["Facile", "good"] : r < 0.95 ? ["Favorable", "good"] : r < 1.3 ? ["Équilibré", "mid"] : ["Dangereux", "bad"]; }
function openTarget(kind, id) {
  if (kind === "city") {
    const t = getTerritory(id); if (!t) return;
    if (t.id === "capital") { changeView("city"); return; }
    if (t.owner === "player") return territorySheet(id);
    return foeSheet(id);
  }
  if (kind === "monster") {
    const m = state.monsters.find(x => x.id === id); if (!m || m.alive === false) return;
    const mt = MONSTER_TYPES.find(x => x.id === m.type), pw = Math.round(troopPower(monsterArmy(m))), [lab, cl] = threatText(playerPower(), pw);
    sheet("target", () => `${head(`${mt.icon} ${mt.name}`, `MONSTRE · NIVEAU ${m.level}`)}<div class="portrait">${mt.icon}</div>
      <div class="grid2"><div class="stat"><small>Puissance</small><b>${fmtK(pw)}</b></div><div class="stat"><small>Ton armée</small><b>${fmtK(playerPower())}</b></div><div class="stat"><small>Difficulté</small><b class="${cl}">${lab}</b></div><div class="stat"><small>Trajet</small><b>${fmtDuration(marchSeconds("monster", id))}</b></div></div>
      <p class="lead">Le combat se déroule sur le terrain, en direct : tu donnes les ordres. Butin : or, ressources, parfois 💎 ou un équipement.</p>
      <div class="modal-actions"><button class="button primary" data-act="march:monster:${id}">⚔️ Attaquer</button></div>`);
    return;
  }
  if (kind === "node") {
    const n = state.nodes.find(x => x.id === id); if (!n) return; const nt = NODE_TYPES[n.type], ready = n.cooldown < Date.now();
    sheet("target", () => `${head(`${nt.icon} ${nt.name}`, `GISEMENT · NIVEAU ${n.level}`)}<div class="portrait">${nt.icon}</div>
      <div class="grid2"><div class="stat"><small>Rendement</small><b>≈ ${fmt(Math.round((n.level * 320 + 200) * (n.type === "gold" ? 0.7 : 1)))}</b></div><div class="stat"><small>Trajet</small><b>${fmtDuration(marchSeconds("node", id))}</b></div></div>
      <p class="lead">Envoie des soldats récolter : plus ils sont nombreux, plus tu rapportes. Aucun combat.</p>
      <div class="modal-actions"><button class="button primary" data-act="march:node:${id}" ${ready ? "" : "disabled"}>${ready ? "⛏️ Récolter" : "Épuisé…"}</button></div>`);
  }
}
const TIER_ICON = { pv: "🏘️", gva: "🏰", tgv: "👑" };
function foeSheet(id) {
  const t = getTerritory(id), lord = lordOf(t), rival = t.owner === "rival", ai = t.owner === "ai", def = defenderFor(t), pw = Math.round(troopPower(def)), [lab, cl] = threatText(playerPower(), pw), bub = isBubble(t), cc = canCapture(t), tier = TIERS[t.tier];
  const suz = t.suzerain && t.suzerain !== t.id ? getTerritory(t.suzerain) : null, vas = t.tier !== "pv" ? vassalsOf(t).length + state.territories.filter(x => x.tier === "pv" && x.suzerain === t.id && x.owner === "player").length : 0;
  const ownerName = lord ? lord.name : ai ? "Garnison IA" : rival ? "Joueur " + t.name.slice(-4) : "Neutre", reg = REGIONS[t.region || 0];
  sheet("target", () => `${head(`${lord ? lord.icon : TIER_ICON[t.tier]} ${rival ? "Ville de joueur" : t.name}`, `${tier.short} · ${tier.name.toUpperCase()} · NIV. ${t.level}`)}<div class="portrait" style="--c:${lord ? lord.color : ai ? "#8d62c9" : rival ? "#e0a437" : "#8c9096"}">${lord ? lord.icon : TIER_ICON[t.tier]}</div>
    <div class="grid2"><div class="stat"><small>Propriétaire</small><b>${escapeHTML(ownerName)}</b></div><div class="stat"><small>Territoire</small><b>${reg.name}</b></div><div class="stat"><small>Ressource</small><b>${RES_ICON[t.resource]} ${RESOURCE_NAMES[t.resource]}</b></div><div class="stat"><small>Fortification</small><b>${t.fortification || 0}</b></div>
    <div class="stat"><small>Défense</small><b>${fmtK(pw)}</b></div><div class="stat"><small>Difficulté</small><b class="${cl}">${lab}</b></div></div>
    <div class="info-line">Trajet : ${fmtDuration(marchSeconds("city", id))} · Ton armée : ${fmtK(playerPower())}</div>
    ${t.tier !== "pv" ? `<div class="card"><b>${tier.name}</b><small>Une fois capturée, elle gouverne les petites villes dans un rayon de ${tier.radius} : levée de soldats, tributs, mobilisation. ${t.tier === "tgv" ? "C'est une capitale : sa zone d'influence est celle de ton alliance." : "Très bien défendue par l'IA."}</small></div>` : suz ? `<div class="card"><b>Sous influence</b><small>Cette ville est dans la zone de ${escapeHTML(suz.name)} (${TIERS[suz.tier].short}). Capture-la pour la contrôler.</small></div>` : ""}
    ${bub ? `<div class="warn">🫧 Cette ville est protégée par une bulle jusqu'au niveau 3 (niveau actuel : ${t.level}). Reviens quand elle aura grandi.</div>` : ""}
    <div class="${cc.ok ? "info-line" : "warn"}">${cc.ok ? "✅ Ton rang (" + rankInfo().name + ") te permet de la capturer." : "🔒 " + cc.why}</div>
    <div class="ops">${Object.entries(OPS).map(([k, [n, d]]) => { const need = k === "assaut" || k === "siege"; return `<button class="op" data-act="march:city:${id}:${k}" ${bub || (need && !cc.ok) ? "disabled" : ""}><b>${n}</b><small>${d}</small></button>`; }).join("")}</div>`);
}
function territorySheet(id) {
  sheet("terr:" + id, () => {
    const t = getTerritory(id), g = governorOf(t), tier = t.tier, prod = (35 + t.level * 25 + (t.fortification || 0) * 8) * [1, 2.2, 3.5][TIERS[tier].order - 1], fortCost = { stone: 200 + 150 * (t.fortification || 0), iron: 80 + 60 * (t.fortification || 0) }, free = state.player.heroes.filter(h => h.id !== state.player.activeHero);
    const vs = tier !== "pv" ? state.territories.filter(x => x.tier === "pv" && x.suzerain === t.id && x.id !== "capital") : [], now = Date.now();
    const trib = Object.entries(t.tribute || {}).filter(([, v]) => v >= 1);
    const gov = tier !== "pv" ? `<div class="card"><b>👑 Gouvernement de ${TIERS[tier].short}</b><small>Zone d'influence : ${TIERS[tier].radius} · ${vs.length} petite(s) ville(s) sous ton autorité.</small>
      <div class="vlist">${vs.slice(0, 8).map(v => `<span class="vchip ${v.owner === "player" ? "me" : ""}">${v.owner === "player" ? "🚩" : "🏘️"} Niv.${v.level}</span>`).join("")}${vs.length > 8 ? `<span class="vchip">+${vs.length - 8}</span>` : ""}</div>
      <div class="card inner"><b>💰 Tributs : ${trib.length ? trib.map(([k, v]) => `${RES_ICON[k]} ${fmt(v)}`).join(" · ") : "rien pour l'instant"}</b><button class="button small primary" data-act="tribute:${id}" ${trib.length ? "" : "disabled"}>Collecter</button></div>
      <div class="modal-actions"><button class="button" data-act="levy:${id}" ${t.levyAt > now || !vs.length ? "disabled" : ""}>🚩 Lever des soldats ${t.levyAt > now ? "(" + fmtDuration((t.levyAt - now) / 1000) + ")" : ""}</button><button class="button" data-act="mob:${id}" ${t.mobAt > now ? "disabled" : ""}>📯 Mobiliser ${t.mobAt > now ? "(" + fmtDuration((t.mobAt - now) / 1000) + ")" : ""}</button></div></div>` : "";
    return `${head(`${TIER_ICON[tier]} ${t.name}`, `${TIERS[tier].short} · NIVEAU ${t.level}`)}
    <div class="grid2"><div class="stat"><small>Production</small><b>${RES_ICON[t.resource]} +${Math.round(prod)}/h</b></div><div class="stat"><small>Fortifications</small><b>${t.fortification || 0}/${tier === "pv" ? 5 : 8}</b></div></div>${gov}
    <div class="card"><b>🪙 Impôts : ${t.tax}</b><small>Or par heure : +${Math.round(t.tax * t.level * 1.6)}</small><input type="range" min="0" max="10" value="${t.tax}" data-tax="${id}"></div>
    <div class="card"><b>🎩 Gouverneur</b><small>Un gouverneur augmente la production selon sa Politique.</small>
      <div class="chips"><button class="chip-btn ${!t.governor ? "on" : ""}" data-act="gov:none:${id}">Aucun</button>${free.map(h => `<button class="chip-btn ${t.governor === h.id ? "on" : ""}" data-act="gov:${h.id}:${id}">${heroData(h.id).icon} ${heroData(h.id).name}</button>`).join("")}</div></div>
    <div class="card"><b>🛡️ Garnison</b><small>${totalTroops(t.garrison) ? Object.entries(t.garrison).filter(([, v]) => v).map(([k, v]) => `${TROOPS[k].icon} ${fmt(v)}`).join(" · ") : "Vide"}</small></div>
    <div class="modal-actions"><button class="button" data-act="fortify:${id}" ${(t.fortification || 0) >= (tier === "pv" ? 5 : 8) ? "disabled" : ""}>🧱 Fortifier (${costText(fortCost)})</button></div>`;
  });
  curSheet.after = () => { const r = $("modalContent").querySelector("[data-tax]"); if (r) r.oninput = () => { getTerritory(r.dataset.tax).tax = +r.value; r.previousElementSibling.previousElementSibling.textContent = `🪙 Impôts : ${r.value}`; r.previousElementSibling.textContent = `Or par heure : +${Math.round(r.value * getTerritory(r.dataset.tax).level * 1.6)}`; updateHUD(); }; };
  curSheet.after();
}
function fortifyTerritory(id) {
  const t = getTerritory(id), mx = t.tier === "pv" ? 5 : 8, c = { stone: 200 + 150 * (t.fortification || 0), iron: 80 + 60 * (t.fortification || 0) };
  if ((t.fortification || 0) >= mx) return; if (!spend(c)) { toast("Ressources insuffisantes."); Sound.play("err"); return; }
  t.fortification = (t.fortification || 0) + 1; Sound.play("build"); toast(`🧱 ${t.name} fortifié (niv. ${t.fortification}).`); renderAll();
}
function recallMarch() { }

/* ---------- Seigneurie : rang de noblesse ---------- */
function seigneurieSheet() {
  sheet("rank", () => {
    const p = state.player, i = rankIndex(), rk = RANKS[i], nx = RANKS[i + 1], sen = p.buildings.senate;
    const need = nx ? [["🏅 Prestige", Math.floor(p.prestige), nx.prestige], ["⚔️ Victoires", p.victories, nx.victories], ["🏛️ Sénat", sen, nx.senate]] : [];
    return `${head("🏆 Seigneurie", "RANG DE NOBLESSE")}
    <div class="card big"><div class="bignum">${rk.name}</div><small>Villes conquises : <b>${citiesHeld()}/${rk.cities}</b> · Capture jusqu'à : <b>${rk.tier === "none" ? "—" : TIERS[rk.tier].name}</b> · 👥 ${fmt(population())}</small></div>
    ${nx ? `<div class="card"><b>Prochain rang : ${nx.name}</b><small>Débloque : ${nx.cities} ville(s) · ${nx.tier !== rk.tier ? "capture de " + TIERS[nx.tier].name.toLowerCase() : "plus de villes"}</small>${need.map(([l, v, g]) => `<div class="mini">${v >= g ? "✅" : "⬜"} ${l} : ${fmt(v)} / ${fmt(g)}<i class="bar"><u style="width:${pct(v, g)}%"></u></i></div>`).join("")}</div>` : `<div class="card"><b>👑 Rang suprême atteint</b></div>`}
    <h3>Échelle de noblesse</h3>${RANKS.map((r, k) => `<div class="row card ${k === i ? "me" : k < i ? "owned" : "locked"}"><b class="rk">${k + 1}</b><div class="grow"><b>${r.name}</b><small>🏅 ${r.prestige} · ⚔️ ${r.victories} victoires · 🏛️ Sénat ${r.senate} · ${r.cities} ville(s) · ${r.tier === "none" ? "aucune capture" : TIERS[r.tier].short}</small></div>${k <= i ? "✓" : ""}</div>`).join("")}
    <div class="modal-actions"><button class="button" data-act="sheet:board">📊 Classement</button><button class="button" data-act="regions">🌍 Territoires</button></div>`;
  });
}
function regionsSheet() {
  sheet("regions", () => {
    const mine = getTerritory("capital").region || 0;
    return `${head("🌍 Territoires", "LES 4 ROYAUMES")}<div class="info-line">Chaque territoire est un royaume à part entière (futurs serveurs). Franchir une frontière exige le rang de <b>Comte</b>.</div>
    ${REGIONS.map(R => { const ts = state.territories.filter(t => t.region === R.id), n = k => ts.filter(t => t.tier === k).length, mon = state.monsters.filter(m => m.alive !== false && regionAt(m.x, m.y) === R.id).length; return `<div class="row card ${R.id === mine ? "me" : ""}"><div class="ico" style="color:${R.col}">🌍</div><div class="grow"><b>${R.name} ${R.id === mine ? "<em>(ta cité)</em>" : ""}</b><small>🏘️ ${n("pv")} PV · 🏰 ${n("gva")} GVA · 👑 ${n("tgv")} TGV · 🐺 ${mon} monstres · 🚩 ${ts.filter(t => t.owner === "player").length} à toi</small></div><button class="button small" onclick="closeModal();changeView('world');World.focusRegion(${R.id})">Voir</button></div>`; }).join("")}`;
  });
}

/* ---------- marchands ---------- */
function merchantsSheet() {
  sheet("merchants", () => {
    const ms = state.merchants || [], B = state.player.buildings;
    const offers = ms.length ? ms.map(m => { const have = Math.floor(state.player[m.res]), qty = Math.min(m.amount, have); return `<div class="row card"><div class="ico">${m.icon}</div><div class="grow"><b>${escapeHTML(m.name)}</b><small>Veut ${RES_ICON[m.res]} ${fmt(m.amount)} ${RESOURCE_NAMES[m.res].toLowerCase()} à <b>${m.price} 🪙</b> l'unité · tu as ${fmt(have)}</small><small>Part dans ${timerSpan(m.expires)} · Total possible : 🪙 ${fmt(Math.round(qty * m.price))}</small></div><div class="side btns"><button class="button small" data-act="sell:${m.id}:0.25">¼</button><button class="button small" data-act="sell:${m.id}:0.5">½</button><button class="button small primary" data-act="sell:${m.id}:1">Tout</button></div></div>`; }).join("") : `<div class="warn">Aucun marchand pour l'instant. Des caravanes arrivent toutes les 5 à 11 minutes.</div>`;
    const res = ["food", "wood", "stone", "iron"], ex = B.market ? res.map(f => `<div class="row card"><div class="ico">${RES_ICON[f]}</div><div class="grow"><b>500 ${RESOURCE_NAMES[f]}</b><small>Échanger contre :</small></div><div class="side btns">${res.concat(["gold"]).filter(x => x !== f).map(x2 => `<button class="button small" data-act="trade:${f}:${x2}:500">${RES_ICON[x2]}</button>`).join("")}</div></div>`).join("") : `<div class="warn">🏪 Construis un Marché (Sénat 4) pour échanger tes ressources et obtenir de meilleurs prix.</div>`;
    return `${head("🛒 Marchands", "CARAVANES IA")}<div class="info-line">Bonus du Marché : +${5 * B.market} % sur les prix · Ventes réalisées : ${state.player.stats.traded || 0}</div>${offers}<h3>🏪 Échanges</h3>${ex}`;
  });
}

/* ---------- choix des troupes (marche) ---------- */
function marchSheet(kind, tid, op) {
  const avail = Object.entries(state.player.troops).filter(([, v]) => v > 0), hero = activeHero();
  if (!avail.length) { toast("Aucune troupe disponible : recrute à la Caserne."); Sound.play("err"); return; }
  const isNode = kind === "node", defPow = kind === "monster" ? troopPower(monsterArmy(state.monsters.find(m => m.id === tid))) : kind === "city" ? troopPower(defenderFor(getTerritory(tid))) : 0;
  let form = state.player.formation && FORMATIONS[state.player.formation] ? state.player.formation : "equilibree", operation = op;
  const sent = Object.fromEntries(avail.map(([k, v]) => [k, isNode ? Math.floor(v / 2) : v]));
  const name = kind === "city" ? getTerritory(tid).name : kind === "monster" ? MONSTER_TYPES.find(x => x.id === state.monsters.find(m => m.id === tid).type).name : NODE_TYPES[state.nodes.find(n => n.id === tid).type].name;
  const html = () => `${head(isNode ? "Envoyer des récolteurs" : "Préparer l'armée", escapeHTML(name).toUpperCase())}
    <div class="row card hero-strip"><div class="ico">${hero.icon}</div><div class="grow"><b>${hero.name} <em>Niv. ${hero.level}</em></b><small>${hero.skill.icon} ${hero.skill.name}</small></div><button class="button small" data-act="heroes" id="chHero">Changer</button></div>
    <div class="troops">${avail.map(([k, v]) => `<div class="trow"><span class="ti">${TROOPS[k].icon}</span><div class="grow"><b>${TROOPS[k].name}</b><small>Disponibles : ${fmt(v)}</small><input type="range" min="0" max="${v}" value="${sent[k]}" data-t="${k}"></div><span class="tn" id="tn-${k}">${fmt(sent[k])}</span></div>`).join("")}</div>
    <div class="quick"><button class="button small" id="qAll">Tout</button><button class="button small" id="qHalf">Moitié</button><button class="button small" id="qNone">Aucun</button></div>
    ${!isNode ? `<div class="card"><b>Formation</b><select id="formSel">${Object.entries(FORMATIONS).map(([k, [n]]) => `<option value="${k}" ${k === form ? "selected" : ""}>${n}</option>`).join("")}</select><small id="formDesc">${FORMATIONS[form][1]}</small></div>` : ""}
    ${kind === "city" ? `<div class="card"><b>Opération</b><select id="opSel">${Object.entries(OPS).map(([k, [n]]) => `<option value="${k}" ${k === operation ? "selected" : ""}>${n}</option>`).join("")}</select></div>` : ""}
    <div class="info-line" id="marchInfo"></div><div class="modal-actions"><button class="button primary" id="goMarch">🚩 Lancer la marche</button></div>`;
  showModal(wrapBody(html()), "sheet"); UI.march = true;
  const root = $("modalContent"), info = () => {
    const n = totalTroops(sent), pw = Math.round(troopPower(sent)), eta = fmtDuration(marchSeconds(kind, tid, operation));
    let t = `⚔️ ${fmt(n)} soldats · puissance ${fmtK(pw)} · ⏱ ${eta}`; if (!isNode && defPow) { const [l] = threatText(pw, defPow); t += ` · Ennemi ${fmtK(defPow)} → ${l}`; } $("marchInfo").textContent = t;
  };
  root.querySelectorAll("[data-close]").forEach(b => b.onclick = closeModal);
  const upd = () => { root.querySelectorAll("[data-t]").forEach(r => { r.value = sent[r.dataset.t]; $("tn-" + r.dataset.t).textContent = fmt(sent[r.dataset.t]); }); info(); };
  root.querySelectorAll("[data-t]").forEach(r => r.oninput = () => { sent[r.dataset.t] = +r.value; $("tn-" + r.dataset.t).textContent = fmt(+r.value); info(); });
  $("qAll").onclick = () => { avail.forEach(([k, v]) => sent[k] = v); upd(); }; $("qHalf").onclick = () => { avail.forEach(([k, v]) => sent[k] = Math.floor(v / 2)); upd(); }; $("qNone").onclick = () => { avail.forEach(([k]) => sent[k] = 0); upd(); };
  if ($("formSel")) $("formSel").onchange = e => { form = e.target.value; $("formDesc").textContent = FORMATIONS[form][1]; };
  if ($("opSel")) $("opSel").onchange = e => { operation = e.target.value; info(); };
  $("chHero").onclick = () => { closeModal(); heroesSheet(); };
  $("goMarch").onclick = () => { const s = Object.fromEntries(Object.entries(sent).filter(([, v]) => v > 0)); Sound.init(); startMarch(kind, tid, s, form, operation); };
  info();
}
