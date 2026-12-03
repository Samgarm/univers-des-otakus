"use strict";
/* LYON : L'ÉVEIL v9 — villes conquises (entrée, transferts, convois, rassemblement), centre de commandement,
   ravitaillement, météo, animations de combat, modération du chat. Charger APRÈS social2.js */
(function () {
const I = window.SOCI, SOC = window.SOC, SOC2 = window.SOC2; const { dip, ent, ents, rel, addRel, entPower, hasPeace, isAlly } = I;
const now = () => Date.now(), D = () => dip();
const owned = () => state.territories.filter(t => t.owner === "player" && t.id !== "capital");
const tl = o => Object.entries(o || {}).filter(([, v]) => v > 0).map(([k, v]) => `${TROOPS[k].icon}${fmt(v)}`).join(" ") || "—";
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), trav = (a, b) => Math.round(Math.max(15, Math.min(900, dist2(a, b) / 5)));
const S3 = () => { state.convoys = state.convoys || []; state.transfers = state.transfers || []; return state; };
const node = id => getTerritory(id);

/* ---------- rassemblement de toutes les armées ---------- */
SOC.muster = (dest) => { S3(); const d = node(dest || "capital"); let n = 0;
  const src = [["capital", state.player.troops], ...owned().map(t => [t.id, t.garrison])].filter(([id]) => id !== (dest || "capital"));
  for (const [id, tr] of src) { const mv = {}; for (const [k, v] of Object.entries(tr)) if (v > 0) { mv[k] = v; tr[k] = 0; n += v; } if (!Object.keys(mv).length) continue; state.transfers.push({ id: "m" + now() + id, from: id, to: dest || "capital", troops: mv, end: now() + trav(node(id), d) * 1000 }); }
  if (!n) { toast("Aucune troupe à rassembler."); Sound.play("err"); return; } state.campaign = state.campaign || {}; state.campaign.muster = { dest: dest || "capital", n, at: now() }; Sound.play("horn"); toast(`📯 ${fmt(n)} soldats convergent vers ${d.name || "la capitale"}.`); renderAll(); SOC.cities(); };
/* ---------- convois de ressources ---------- */
SOC.rxfer = (id, dir, res, amt) => { S3(); const t = node(id); t.stock = t.stock || { food: 0, wood: 0, stone: 0, iron: 0, gold: 0 }; amt = +amt; const from = dir === "to" ? state.player : t.stock;
  if ((from[res] || 0) < amt) { toast("Stock insuffisant."); Sound.play("err"); return; } from[res] -= amt; state.convoys.push({ id: "v" + now() + res, to: dir === "to" ? id : "capital", res, amt, end: now() + trav(node("capital"), t) * 1000 }); Sound.play("coin"); toast(`📦 Convoi parti (${fmt(amt)} ${RES_ICON[res]}).`); SOC.admin(id); };
function s3tick(dt) { S3(); const nw = now(), h = dt / 3600;
  for (const c of state.convoys.filter(x => x.end <= nw)) { state.convoys = state.convoys.filter(x => x !== c); if (c.to === "capital") state.player[c.res] += c.amt; else { const t = node(c.to); t.stock = t.stock || {}; t.stock[c.res] = (t.stock[c.res] || 0) + c.amt; } toast(`📦 Convoi arrivé (${fmt(c.amt)} ${RES_ICON[c.res]}).`); dirty = true; }
  for (const t of owned()) { t.stock = t.stock || { food: 0, wood: 0, stone: 0, iron: 0, gold: 0 }; t.stock[t.resource] = (t.stock[t.resource] || 0) + (12 + 6 * t.level) * h * (t.governor ? 1.2 : 0.6); t.stock.gold = (t.stock.gold || 0) + t.tax * t.level * 0.4 * h; }
  // ravitaillement : les armées en marche consomment de la nourriture
  const out = (state.marches || []).filter(m => m.phase !== "back"); let food = 0;
  for (const m of out) { const n = totalTroops(m.troops || {}); food += n * 0.3 * h; }
  if (food > 0) { state.player.food -= food; if (state.player.food <= 0) { state.player.food = 0; for (const m of out) for (const k of Object.keys(m.troops || {})) m.troops[k] = Math.floor(m.troops[k] * (1 - 0.01 * dt / 5)); if (!state.starveWarn || nw - state.starveWarn > 120000) { state.starveWarn = nw; toast("🌾 Armées affamées : le moral s'effondre, des soldats désertent !"); } } }
  // monture : accélère les marches en cours
  const hero = (typeof activeHero === "function") && activeHero(), spd = hero && hero.mount ? hero.mount.spd : 0;
  for (const m of out) m.end -= dt * 1000 * spd;
}
const WX = { clair: ["☀️", "ciel dégagé", 1], pluie: ["🌧️", "la pluie ralentit les marches", 1.2], brouillard: ["🌫️", "brouillard : les armées avancent à tâtons", 1.1], orage: ["⛈️", "orage : les routes sont boueuses", 1.3], canicule: ["🔥", "canicule : les armées souffrent de la chaleur", 1.1] };
function setWx() { }

/* ---------- liste des villes + rassemblement ---------- */
SOC.cities = () => { S3(); sheet("cities", () => { const L = owned(), tot = L.reduce((s, t) => s + totalTroops(t.garrison), 0), mv = state.transfers.length + state.convoys.length;
  return `${head("🏰 Mes villes", "ADMINISTRATION DU ROYAUME")}<div class="grid2"><div class="stat"><small>Villes conquises</small><b>${L.length}</b></div><div class="stat"><small>Soldats en garnison</small><b>${fmt(tot)}</b></div></div>
  <div class="card"><b>📯 Rassembler toutes les armées</b><small>Fait converger les garnisons de toutes tes villes (et la capitale) vers un seul point, avec un vrai temps de trajet.</small><div class="chips"><button class="chip-btn on" data-act="soc:muster:capital">🏰 ${escapeHTML(state.player.city)}</button>${L.map(t => `<button class="chip-btn" data-act="soc:muster:${t.id}">${TIER_ICON[t.tier]} ${escapeHTML(t.name.slice(0, 10))}</button>`).join("")}</div>${mv ? `<small>🚶 ${mv} mouvement(s) en cours</small>` : ""}</div>
  <div class="row card"><div class="ico">🏰</div><div class="grow"><b>${escapeHTML(state.player.city)} (capitale)</b><small>${tl(state.player.troops)}</small></div><button class="button small" data-act="soc:hub:cmd">⚔️ Campagne</button></div>
  ${L.map(t => `<div class="row card"><div class="ico">${TIER_ICON[t.tier]}</div><div class="grow"><b>${escapeHTML(t.name)} · niv.${t.level}</b><small>${tl(t.garrison)} · ${t.governor ? "🎩 " + heroData(t.governor).name : "sans gouverneur"}</small></div><button class="button small primary" data-act="soc:admin:${t.id}">Entrer</button></div>`).join("") || `<div class="warn">Tu n'as encore capturé aucune ville. Conquiers-en une depuis la carte !</div>`}`; }); };

/* ---------- entrer dans la ville (vue plein écran) ---------- */
SOC.walk = id => { const t = node(id); closeModal(); let o = document.getElementById("cityWalk"); if (o) o.remove(); o = document.createElement("div"); o.id = "cityWalk"; o.innerHTML = `<canvas></canvas><div class="cwtop"><button id="cwBack">⬅</button><b>${escapeHTML(t.name)}</b><span>Niv.${t.level} · 🛡️ ${fmt(totalTroops(t.garrison))}</span></div><div class="cwbar"><button data-q="to">⬇️ Envoyer 50 %</button><button data-q="from">⬆️ Rapatrier 50 %</button><button data-q="adm">📋 Gérer</button></div>`; document.body.appendChild(o);
  const cv = o.querySelector("canvas"), c = cv.getContext("2d"), vil = Array.from({ length: 8 + Math.min(16, t.level * 2) }, () => ({ x: Math.random(), y: 0.62 + Math.random() * 0.3, v: (Math.random() - 0.5) * 0.04, c: ["#a54", "#46a", "#5a5", "#a95"][Math.floor(Math.random() * 4)] })); let t0 = performance.now(), alive = true;
  const fit = () => { cv.width = o.clientWidth; cv.height = o.clientHeight; }; fit();
  const loop = () => { if (!alive || !document.body.contains(o)) return; const tm = (performance.now() - t0) / 1000, W = cv.width, H = cv.height; c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#6fb1e6"); g.addColorStop(0.55, "#cfe6f3"); g.addColorStop(0.56, "#6a9a45"); g.addColorStop(1, "#4d7a33"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); const z = Math.max(1.6, W / 220); c.translate(W / 2 - t.x * z, H * 0.52 - t.y * z); c.scale(z, z); c.translate(t.x * (1 - 1) , 0); try { c.save(); c.setTransform(z, 0, 0, z, W / 2 - t.x * z, H * 0.52 - t.y * z); World.drawCity(c, t, tm, false); c.restore(); } catch (e) { } c.restore();
    for (const v of vil) { v.x += v.v * 0.016; if (v.x < 0.05 || v.x > 0.95) v.v *= -1; const x = v.x * W, y = v.y * H + Math.sin(tm * 6 + x) * 1.2; c.fillStyle = "#0004"; c.beginPath(); c.ellipse(x, y + 10, 6, 2.5, 0, 0, 6.3); c.fill(); c.fillStyle = v.c; c.fillRect(x - 3, y - 6, 6, 12); c.fillStyle = "#e0b890"; c.beginPath(); c.arc(x, y - 9, 3.4, 0, 6.3); c.fill(); }
    requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  o.querySelector("#cwBack").onclick = () => { alive = false; o.remove(); }; o.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const q = b.dataset.q; if (q === "adm") { alive = false; o.remove(); SOC.admin(id); } else { SOC.xfer(id, q, 50); closeModal(); const sp = o.querySelector(".cwtop span"); if (sp) sp.textContent = `Niv.${t.level} · 🛡️ ${fmt(totalTroops(t.garrison))}`; } }); };
/* ---------- patch de la page d'administration : entrée, convois de ressources ---------- */
const _admin = SOC.admin; SOC.admin = id => { _admin(id); const root = $("modalContent"), t = node(id); if (!root || !t) return; S3(); t.stock = t.stock || { food: 0, wood: 0, stone: 0, iron: 0, gold: 0 };
  const box = document.createElement("div"); box.className = "card"; const cv = root.querySelector("#visitCv");
  box.innerHTML = `<b>📦 Entrepôt local & convois</b><small>Stock de la ville : ${["food", "wood", "stone", "iron", "gold"].map(r => `${RES_ICON[r]} ${fmt(t.stock[r] || 0)}`).join(" · ")}</small><small>Convois en route : ${state.convoys.filter(c => c.to === id || c.to === "capital").length}</small>
  <div class="chips"><span>Capitale → ville</span>${["food", "wood", "stone", "iron", "gold"].map(r => `<button class="chip-btn" data-act="soc:rxfer:${id}:to:${r}:500">${RES_ICON[r]}500</button>`).join("")}</div><div class="chips"><span>Ville → capitale</span>${["food", "wood", "stone", "iron", "gold"].map(r => `<button class="chip-btn" data-act="soc:rxfer:${id}:from:${r}:100">${RES_ICON[r]}100</button>`).join("")}</div>`;
  const first = root.querySelector(".card"); if (first && first.parentNode) first.parentNode.insertBefore(box, first.nextSibling);
  const enter = document.createElement("div"); enter.className = "modal-actions"; enter.innerHTML = `<button class="button primary" data-act="soc:walk:${id}">🚪 Entrer dans la ville</button><button class="button" data-act="soc:cities">🏰 Toutes mes villes</button>`; if (cv && cv.nextSibling) cv.parentNode.insertBefore(enter, cv.nextSibling); root.querySelectorAll("[data-act]").forEach(el => { el.onclick = e => { e.stopPropagation(); Sound.play("click"); const [a, ...r] = el.dataset.act.split(":"); ACTIONS[a] && ACTIONS[a](...r); }; }); };

/* ---------- centre de commandement : campagnes ---------- */
SOC.hub_cmd = () => SOC.command();
SOC.command = () => { S3(); const d = D(), al = d.alliance, L = owned(), tot = totalTroops(state.player.troops) + L.reduce((s, t) => s + totalTroops(t.garrison), 0), tgt = UI.cmdT && node(UI.cmdT);
  const foes = state.territories.filter(t => t.owner !== "player" && (typeof t.owner === "string") && (t.owner.startsWith("lord:") || t.owner === "rival" || t.owner === "ai") ).sort((a, b) => dist2(a, node("capital")) - dist2(b, node("capital"))).slice(0, 8);
  const pend = state.transfers.filter(x => x.to === "capital");
  sheet("cmd", () => `${head("⚔️ Centre de commandement", "GRANDES CAMPAGNES")}<div class="grid2"><div class="stat"><small>Armées engagées</small><b>${(state.marches || []).length}</b></div><div class="stat"><small>Effectifs totaux</small><b>${fmt(tot)}</b></div><div class="stat"><small>Vivres</small><b>🌾 ${fmt(state.player.food)}</b></div><div class="stat"><small>Pertes (victoires/défaites)</small><b>${state.player.victories || 0}/${state.player.defeats || 0}</b></div></div>
  <div class="card"><b>👥 Participants</b><small>🏰 ${escapeHTML(state.player.city)} : ${tl(state.player.troops)}</small>${L.map(t => `<small>${TIER_ICON[t.tier]} ${escapeHTML(t.name)} : ${tl(t.garrison)}</small>`).join("")}${al ? al.members.map(id => `<small>🤝 ${escapeHTML((ent(id) || { name: id }).name)} : renfort ≈ ${fmt(Math.round(entPower(ent(id) || { kind: "lord", id }) * 0.04))}</small>`).join("") : "<small>Aucun allié.</small>"}</div>
  <div class="card"><b>🎯 Objectif prioritaire</b>${foes.map(t => `<div class="row"><div class="grow"><b>${TIER_ICON[t.tier]} ${escapeHTML(t.owner === "rival" ? "Cité de " + I.townLord(t) : t.name)}</b><small>⚔️ ${fmtK(Math.round(troopPower(defenderFor(t))))} · ${fmtDuration(trav(node("capital"), t))}</small></div><button class="button small ${UI.cmdT === t.id ? "primary" : ""}" data-act="soc:cmdT:${t.id}">${UI.cmdT === t.id ? "✔" : "Cibler"}</button></div>`).join("")}</div>
  <div class="card"><b>🧭 Ordres</b><small>${pend.length ? `🚶 ${pend.length} détachement(s) en route vers la capitale` : "Toutes les troupes sont à la capitale."}</small><div class="modal-actions col"><button class="button" data-act="soc:muster:capital">1️⃣ Rassembler toutes les armées</button><button class="button" data-act="soc:callArms">2️⃣ Appeler les renforts alliés</button><button class="button primary" data-act="soc:launch">3️⃣ Lancer la campagne ${tgt ? "sur " + escapeHTML(tgt.name) : ""}</button><button class="button" data-act="soc:recallAll">↩️ Retraite : rappeler toutes les armées</button></div></div>`); };
SOC.cmdT = id => { UI.cmdT = id; SOC.command(); };
SOC.launch = () => { const tid = UI.cmdT; if (!tid) { toast("Choisis un objectif."); Sound.play("err"); return; } if (state.transfers.some(x => x.to === "capital")) { toast("Attends l'arrivée de tous les détachements."); Sound.play("err"); return; } const sent = { ...state.player.troops }; if (!totalTroops(sent)) { toast("Aucune troupe à la capitale."); Sound.play("err"); return; } const m = state.campaign && state.campaign.muster; if (m) { toast(`🏁 Campagne : ${fmt(totalTroops(sent))} soldats rassemblés.`); state.campaign.muster = null; } closeModal(); startMarch("city", tid, sent, state.player.formation || "equilibree", "assaut"); };
SOC.recallAll = () => { for (const m of [...(state.marches || [])]) if (m.phase !== "back") try { recallMarch(m.id); } catch (e) { } toast("↩️ Retraite générale ordonnée."); renderAll(); };

/* ---------- animations de combat : parade, esquive, retraite, terrain ---------- */
(function () {
  const TER = [["🌿 Plaine", null], ["🌲 Forêt", "rgba(20,70,20,.22)"], ["⛰️ Montagne", "rgba(70,80,110,.25)"], ["🏜️ Désert", "rgba(200,150,50,.22)"], ["🏘️ Village", null]];
  const _d = Tactical.draw; Tactical.draw = function (ts) { _d.call(this, ts); const S = this.S, ctx = this.ctx; if (!S || !this.W) return; const d = this.dpr; ctx.setTransform(d, 0, 0, d, 0, 0); S.t3 = (S.t3 || 0) + 1 / 60;
    const tr = S.city ? ["🏰 Ville fortifiée", null] : TER[hashStr(S.o && S.o.place || "x") % TER.length]; if (tr[1]) { ctx.fillStyle = tr[1]; ctx.fillRect(0, 0, this.W, this.H); } ctx.fillStyle = "#fff9"; ctx.font = "11px sans-serif"; ctx.fillText(tr[0], 8, this.H - 8);
    for (const sd of [S.A, S.D]) for (const q of sd.squads) { if (q.n <= 0) continue; const x = this.xOf(q.lane), y = this.yOf(q.p);
      if (q.lunge > 0.2) { const a = (S.t3 * 18) % 6.28; ctx.strokeStyle = "rgba(255,240,200,.85)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 10, y - 12 + Math.sin(a) * 4, 7, a, a + 1.4); ctx.stroke(); }
      if (q.flash > 0.25 && Math.random() < 0.12) S.floaters.push({ p: q.p, lane: q.lane, t: 0, text: Math.random() < 0.5 ? "🛡️ Parade" : "💨 Esquive", col: "#cfe8ff" });
      if (q.order === "retreat") { ctx.font = "16px sans-serif"; ctx.fillText("🏳️", x - 8, y - 34 + Math.sin(S.t3 * 5) * 2); } }
    if (S.over) for (let i = 0; i < 14; i++) { const x = ((i * 53 + S.t3 * 40) % this.W), y = (S.t3 * 60 + i * 37) % this.H; ctx.fillStyle = ["#f0c040", "#d44", "#4a4", "#46d"][i % 4]; ctx.fillRect(x, y, 4, 7); } };
})();

/* ---------- modération du chat ---------- */
SOC.report = uid => { const d = D(); d.reports = d.reports || []; d.reports.push({ uid, t: now() }); try { if (Cloud.ready && Cloud.db) Cloud.db.collection("lyon_reports").add({ from: Cloud.uid, uid, t: now() }).catch(() => { }); } catch (e) { } toast("🚩 Signalement envoyé à la modération."); };
SOC.block = uid => { const d = D(); d.blocked = d.blocked || []; if (!d.blocked.includes(uid)) d.blocked.push(uid); SOC2.live = (SOC2.live || []).filter(m => m.uid !== uid); toast("🚫 Joueur bloqué."); refreshSheet(); };
const _post = SOC.post, TARGET = /(\b(tu|toi|ta|ton|vous)\b.*(idiot|nul|con|merde|debile|abruti|pourri|minable|ordure)|(idiot|nul|con|merde|debile|abruti|pourri|minable|ordure).*\b(toi|tu|vous)\b)/i;
SOC.post = text => { const d = D(), ch = UI.chTo || "world"; if (ch === "world") { if ((d.muteUntil || 0) > now()) { toast("🔇 Tu es réduit au silence encore " + fmtDuration((d.muteUntil - now()) / 1000)); Sound.play("err"); return; } const n = norm2(text);
    if (TARGET.test(n) || /(connard|salope|encule|pute|nique)/i.test(n)) { d.strikes = (d.strikes || 0) + 1; const s = d.strikes, mute = [0, 0, 300000, 3600000, 86400000][Math.min(4, s)]; if (mute) d.muteUntil = now() + mute; toast(s === 1 ? "⚠️ Avertissement : insultes interdites." : `🔇 Sanction n°${s} : réduit au silence ${fmtDuration(mute / 1000)}.`); Sound.play("err"); return; }
    if (d.lastMsg === n && now() - (d.lastMsgT || 0) < 30000) { toast("Évite de répéter le même message (anti-spam)."); return; } d.lastMsg = n; d.lastMsgT = now(); }
  return _post(text); };
const norm2 = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/* ---------- boucle + boutons ---------- */
let last = now(); setInterval(() => { try { if (!state || !state.setup) return; const n = now(), dt = Math.min(60, (n - last) / 1000); last = n; s3tick(dt); setWx(); } catch (e) { console.error(e); } }, 5000);
(function () { const fab = document.querySelector("#view-world .fab.right"), b = document.createElement("button"); b.className = "fab-btn"; b.innerHTML = "🏰<small>Villes</small>"; b.onclick = () => { if (!fxBusy()) SOC.cities(); }; fab.insertBefore(b, fab.children[3]); })();
})();
