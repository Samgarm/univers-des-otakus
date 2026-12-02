"use strict";
(function () {
/* =========================================================
   LYON : L'ÉVEIL v7 — MONDE OUVERT : diplomatie, lettres, alliance, salon, visite des villes,
   marchandage, bouton « retour au royaume », effets de combat en plus.
   (à charger APRÈS ui2.js)
   ========================================================= */
const SOC = {};
const FIRST = ["Thibault", "Mathilde", "Gontran", "Aliénor", "Bertrand", "Clotilde", "Evrard", "Hildegarde", "Lothaire", "Isaure", "Raoul", "Blanche", "Garin", "Ysabeau", "Odilon", "Amaury"];
const dip = () => (state.diplo = state.diplo || { rel: {}, truce: {}, tribute: {}, letters: [], chat: [], alliance: null, next: Date.now() + 90000, chatNext: Date.now() + 60000, plea: {} });
const myRegion = () => getTerritory("capital").region || 0;

/* ---------- les interlocuteurs : seigneurs IA + joueurs des villes voisines ---------- */
function townLord(t) { const h = hashStr(t.id); return `${FIRST[h % FIRST.length]} de ${t.name.length > 8 ? t.name.slice(0, 5) : t.name}`; }
function ents() {
  const L = LORDS.map(l => ({ id: l.id, name: l.name, icon: l.icon, kind: "lord", color: l.color }));
  const T = state.territories.filter(t => t.owner === "rival" && !t.real && (t.region || 0) === myRegion()).sort((a, b) => Math.hypot(a.x - getTerritory("capital").x, a.y - getTerritory("capital").y) - Math.hypot(b.x - getTerritory("capital").x, b.y - getTerritory("capital").y)).slice(0, 10).map(t => ({ id: t.id, name: townLord(t), icon: ["🧑‍🌾", "👨‍⚖️", "🧑‍🎤", "👩‍🌾", "🧔"][hashStr(t.id) % 5], kind: "town", tid: t.id }));
  return L.concat(T);
}
const ent = id => ents().find(e => e.id === id) || (getTerritory(id) ? { id, name: townLord(getTerritory(id)), icon: "🧑‍🌾", kind: "town", tid: id } : null);
const entPower = e => e.kind === "lord" ? (state.lords.find(l => l.id === e.id) || { power: 500 }).power : Math.round(troopPower(defenderFor(getTerritory(e.tid))));
const rel = id => { const d = dip(); if (d.rel[id] === undefined) { const l = LORDS.find(x => x.id === id); d.rel[id] = l ? -Math.round(l.aggression * 22) : 5; } return d.rel[id]; };
const addRel = (id, v) => { dip().rel[id] = clampN(rel(id) + v, -100, 100); };
const truceLeft = id => Math.max(0, (dip().truce[id] || 0) - Date.now());
const isAlly = id => !!(dip().alliance && dip().alliance.members.includes(id));
const ratio = e => entPower(e) / Math.max(1, playerPower());
const hasPeace = id => truceLeft(id) > 0 || isAlly(id);
const relLabel = v => v >= 60 ? ["Dévoué", "good"] : v >= 25 ? ["Amical", "good"] : v > -25 ? ["Neutre", "mid"] : v > -60 ? ["Méfiant", "bad"] : ["Hostile", "bad"];

/* ---------- lettres ---------- */
function letter(e, kind, text, extra = {}) { const d = dip(); d.letters.unshift({ id: "L" + Date.now() + Math.floor(Math.random() * 99), from: e.id, name: e.name, icon: e.icon, kind, text, t: Date.now(), read: false, done: false, ...extra }); d.letters = d.letters.slice(0, 40); if (!catching) { toast(`✉️ Lettre de ${e.name}`); Sound.play("coin"); } dirty = true; }
function genLetter() {
  const list = ents().filter(e => !isAlly(e.id)), e = list[Math.floor(Math.random() * list.length)]; if (!e) return; const r = ratio(e), v = rel(e.id), pw = entPower(e), gold = Math.round((250 + pw * 0.45) / 10) * 10;
  if (r > 1.25 && v < 30 && !hasPeace(e.id)) return letter(e, "demand", `« Ta cité est faible, ${state.player.name}. Verse-moi ${fmt(gold)} pièces d'or et mes armées t'épargneront. Refuse, et tu verras mes bannières à ta porte. »`, { amount: gold });
  if (r < 0.7 && !hasPeace(e.id)) return letter(e, "plea", `« Seigneur, ta puissance est grande. Je te prie d'accepter la paix. Je saurai m'en souvenir. »`, { amount: gold });
  if (v >= 30) return letter(e, "ally", `« Nos routes se croisent souvent, ${state.player.name}. Unissons nos bannières : une alliance nous rendrait plus forts. »`);
  const res = ["food", "wood", "stone", "iron"][Math.floor(Math.random() * 4)], qty = 400 + Math.floor(Math.random() * 6) * 100, price = Math.round(qty * RES_VALUE[res] * 0.75);
  return letter(e, "trade", `« Mes entrepôts débordent. Je te cède ${fmt(qty)} ${RESOURCE_NAMES[res].toLowerCase()} pour seulement ${fmt(price)} pièces d'or. Affaire à saisir ! »`, { res, qty, price });
}
SOC.answer = (lid, i) => {
  const d = dip(), L = d.letters.find(x => x.id === lid); if (!L || L.done) return; const e = ent(L.from); if (!e) return; L.done = true; L.read = true; i = +i;
  const say = (t2) => { const r2 = ent(L.from); d.letters.unshift({ id: "L" + Date.now() + "r", from: L.from, name: L.name, icon: L.icon, kind: "info", text: t2, t: Date.now(), read: false, done: true }); };
  if (L.kind === "demand") {
    if (i === 0) { if (!spend({ gold: L.amount })) { L.done = false; toast("Pas assez d'or."); Sound.play("err"); return; } d.truce[L.from] = Date.now() + 12 * 3600000; addRel(L.from, 4); say("« Sage décision. Mes armées resteront chez moi… pour l'instant. »"); }
    else if (i === 1) { addRel(L.from, -14); if (L.from && LORDS.find(l => l.id === L.from)) state.timers.raid = Math.min(state.timers.raid, Date.now() + 2 * 60000); say("« Tu l'auras voulu ! Prépare tes murailles. »"); toast("⚠️ Un raid se prépare…"); }
    else { const ok = Math.random() < 0.5 + rel(L.from) / 200; if (ok && spend({ gold: Math.round(L.amount / 2) })) { d.truce[L.from] = Date.now() + 6 * 3600000; say("« Soit. La moitié, et six heures de paix. »"); } else { addRel(L.from, -6); say("« La moitié ? Tu te moques de moi ! »"); } }
  } else if (L.kind === "plea") {
    if (i === 0) { d.truce[L.from] = Date.now() + 24 * 3600000; addRel(L.from, 10); state.player.prestige += 3; say("« Merci, noble Seigneur. Ma loyauté t'est acquise. »"); }
    else if (i === 1) { addRel(L.from, -6); say("« Soit… nous nous reverrons sur le champ de bataille. »"); }
    else { const ok = Math.random() < 0.7; if (ok) { state.player.gold += L.amount; d.truce[L.from] = Date.now() + 12 * 3600000; addRel(L.from, -2); say(`« Voici ${fmt(L.amount)} pièces d'or. Tu es impitoyable, mais la paix a un prix. »`); toast(`💰 +${fmt(L.amount)} 🪙`); } else { addRel(L.from, -10); say("« Plutôt mourir que payer ! »"); } }
  } else if (L.kind === "ally") {
    if (i === 0) { if (d.alliance) { if (!d.alliance.members.includes(L.from)) d.alliance.members.push(L.from); say("« Notre alliance est scellée ! »"); } else { d.truce[L.from] = Date.now() + 72 * 3600000; addRel(L.from, 8); say("« Un pacte de non-agression de trois jours. Fonde une alliance pour aller plus loin. »"); } } else addRel(L.from, -3);
  } else if (L.kind === "trade") {
    if (i === 0) { if (!spend({ gold: L.price })) { L.done = false; toast("Pas assez d'or."); Sound.play("err"); return; } state.player[L.res] += L.qty; addRel(L.from, 3); Sound.play("coin"); toast(`🛒 +${fmt(L.qty)} ${RES_ICON[L.res]}`); }
  }
  saveGame(false, true); renderAll();
};

/* ---------- négociation directe ---------- */
SOC.nego = (id, act) => {
  const e = ent(id); if (!e) return; const d = dip(), r = ratio(e), v = rel(id), pw = entPower(e), say = t2 => letter(e, "info", t2, { done: true });
  if (act === "gift") { if (!spend({ gold: 500 })) { toast("Il faut 500 🪙."); Sound.play("err"); return; } addRel(id, 7 + Math.floor(Math.random() * 4)); Sound.play("coin"); say("« Un présent ? Tu es généreux, Seigneur. Je m'en souviendrai. »"); }
  else if (act === "peace") { const p = clampN(0.2 + v / 150 + (1 - r) * 0.6, 0.05, 0.95); if (Math.random() < p) { d.truce[id] = Date.now() + 24 * 3600000; addRel(id, 8); say("« Va pour la paix. Pour vingt-quatre heures, mes lances restent baissées. »"); } else { addRel(id, -3); say(r > 1 ? "« La paix ? Je suis plus fort que toi, tu devrais plutôt me payer ! »" : "« Pas aujourd'hui, Seigneur. »"); } }
  else if (act === "tribute") { const p = clampN(0.08 + (1 - r) * 0.85 + Math.min(0, v) / 400, 0.03, 0.9), amt = Math.round(200 + pw * 0.6); if (Math.random() < p) { state.player.gold += amt; d.tribute[id] = { until: Date.now() + 24 * 3600000, perHour: Math.round(40 + pw * 0.05) }; d.truce[id] = Date.now() + 24 * 3600000; addRel(id, -8); say(`« Voici ${fmt(amt)} pièces d'or, et ${fmt(d.tribute[id].perHour)} par heure pendant un jour. Épargne mes terres. »`); toast(`💰 Tribut obtenu : +${fmt(amt)} 🪙`); Sound.play("coin"); } else { addRel(id, -12); say(r > 1 ? "« Te payer ? Quelle insolence ! Compte tes soldats avant de parler. »" : "« Jamais. Viens le prendre. »"); } }
  else if (act === "alliance") { if (v < 30) { toast("Leur confiance est trop faible (relation ≥ 30)."); Sound.play("err"); return; } if (d.alliance) { if (!d.alliance.members.includes(id)) d.alliance.members.push(id); say("« Mes bannières rejoignent ton alliance ! »"); } else { d.truce[id] = Date.now() + 72 * 3600000; say("« Un pacte de non-agression de trois jours. Fonde d'abord une alliance. »"); } }
  else if (act === "war") { if (!confirm(`Déclarer la guerre à ${e.name} ?`)) return; delete d.truce[id]; delete d.tribute[id]; if (d.alliance) d.alliance.members = d.alliance.members.filter(x => x !== id); addRel(id, -60); say("« La guerre, donc. Que les corbeaux se régalent. »"); }
  saveGame(false, true); renderAll();
};

/* ---------- alliance ---------- */
SOC.createAlliance = () => {
  const d = dip(); if (state.player.buildings.senate < 4) { toast("Sénat niveau 4 requis."); Sound.play("err"); return; } const name = (prompt("Nom de l'alliance :", "Les Lions de " + state.player.city) || "").trim().slice(0, 22); if (!name) return; const tag = (prompt("Sigle (3 lettres) :", name.replace(/[^A-Za-zÀ-ÿ]/g, "").slice(0, 3).toUpperCase()) || "ALL").slice(0, 4).toUpperCase();
  if (!spend({ gold: 2000, wood: 500 })) { toast("Il faut 2000 🪙 et 500 🪵."); Sound.play("err"); return; } d.alliance = { name, tag, members: [], created: Date.now(), aidAt: 0, callAt: 0 }; addNews(`🤝 Tu fondes l'alliance « ${name} ».`, "me"); Sound.play("horn"); renderAll();
};
SOC.invite = id => { const e = ent(id), d = dip(); if (!d.alliance || !e) return; if (d.alliance.members.length >= 5) { toast("Alliance pleine (5 membres)."); return; } if (rel(id) >= 30 && Math.random() < 0.6 + rel(id) / 250) { d.alliance.members.push(id); letter(e, "info", "« J'accepte de rejoindre ton alliance ! »", { done: true }); } else { addRel(id, -2); letter(e, "info", "« Pas encore, Seigneur. Prouve-moi ton amitié. »", { done: true }); } renderAll(); };
SOC.expel = id => { const a = dip().alliance; if (a) a.members = a.members.filter(x => x !== id); renderAll(); };
SOC.dissolve = () => { if (confirm("Dissoudre l'alliance ?")) { dip().alliance = null; renderAll(); } };
SOC.callArms = () => { const a = dip().alliance, now = Date.now(); if (!a || !a.members.length) return; if (a.callAt > now) { toast("Tes alliés se reposent encore : " + fmtDuration((a.callAt - now) / 1000)); Sound.play("err"); return; }
  const pw = a.members.reduce((s, id) => s + entPower(ent(id) || { kind: "lord", id }), 0), n = Math.round(pw * 0.04); const add = { fantassins: Math.round(n * 0.4 / 9), archers: Math.round(n * 0.3 / 11), cavaliers: Math.round(n * 0.3 / 14) }; for (const [k, q] of Object.entries(add)) state.player.troops[k] = (state.player.troops[k] || 0) + q; a.callAt = now + 6 * 3600000; Sound.play("horn"); toast(`📯 Les alliés envoient ${Object.values(add).reduce((s, x) => s + x, 0)} soldats !`); renderAll(); };
SOC.askAid = () => { const a = dip().alliance, now = Date.now(); if (!a || !a.members.length) return; if (a.aidAt > now) { toast("Prochaine aide dans " + fmtDuration((a.aidAt - now) / 1000)); Sound.play("err"); return; } const g = 300 * a.members.length; state.player.gold += g; state.player.food += 200 * a.members.length; a.aidAt = now + 4 * 3600000; Sound.play("coin"); toast(`🤝 Aide des alliés : +${g} 🪙`); renderAll(); };

/* ---------- salon (chat du royaume) ---------- */
const CHAT_LINES = { good: ["Belle journée pour une conquête, non ?", "Mes éclaireurs ne signalent rien de dangereux.", "Qui veut commercer ? J'ai du fer en trop.", "Les Brumes sont calmes ce soir."], bad: ["Gardez vos murs en état…", "J'ai vu des bannières suspectes au nord.", "Certains parlent trop et paient peu.", "La paix coûte cher, la guerre aussi."], mid: ["Les prix du bois montent, vous avez remarqué ?", "On dit qu'un trésor dort dans les Monts de Fer.", "Un marchand est passé hier, plutôt généreux.", "Le Seigneur de Lyon monte vite, dit-on."] };
SOC.say = (who, text) => { const d = dip(); d.chat.push({ who: who.name, icon: who.icon, text, t: Date.now(), me: who.me }); d.chat = d.chat.slice(-60); };
SOC.post = text => { text = text.trim().slice(0, 160); if (!text) return; SOC.say({ name: state.player.name, icon: state.player.avatar, me: true }, text); const e = ents().filter(x => x.kind === "lord")[Math.floor(Math.random() * 4)] || ents()[0]; if (Math.random() < 0.7) setTimeout(() => { const v = rel(e.id), k = v >= 25 ? "good" : v <= -25 ? "bad" : "mid", ls = CHAT_LINES[k]; SOC.say(e, ls[Math.floor(Math.random() * ls.length)]); if (isModalOpen() && curSheet && curSheet.name === "diplo") refreshSheet(); }, 1200 + Math.random() * 2500); refreshSheet(); };

/* ---------- tâches de fond ---------- */
function processSocial(now) {
  if (!state || !state.setup) return; const d = dip();
  if (now >= d.next) { d.next = now + (8 + Math.random() * 12) * 60000; if (d.letters.filter(l => !l.done).length < 4) genLetter(); }
  if (now >= d.chatNext) { d.chatNext = now + (3 + Math.random() * 4) * 60000; const e = ents()[Math.floor(Math.random() * ents().length)], v = rel(e.id), ls = CHAT_LINES[v >= 25 ? "good" : v <= -25 ? "bad" : "mid"]; SOC.say(e, ls[Math.floor(Math.random() * ls.length)]); }
  for (const [id, t] of Object.entries(d.tribute)) { if (t.until < now) { delete d.tribute[id]; continue; } state.player.gold += t.perHour / 3600 * 5; }
  if (d.alliance) for (const id of d.alliance.members) addRel(id, 0.002);
}
setInterval(() => { try { processSocial(Date.now()); } catch (e) { console.error(e); } }, 5000);
/* les seigneurs en paix ou alliés n'attaquent pas : on les retire de la liste le temps du tirage */
const _lordRaid = lordRaid;
lordRaid = function (silent) { const keep = LORDS.filter(l => hasPeace(l.id)), idx = keep.map(l => LORDS.indexOf(l)); for (const l of keep) LORDS.splice(LORDS.indexOf(l), 1); let p; try { p = _lordRaid(silent); } finally { keep.forEach((l, i) => LORDS.splice(idx[i], 0, l)); } return p; };
/* après un combat gagné contre un seigneur : il demande la paix */
const _addReport = addReport;
addReport = function (kind, opponent, won, losses, result, extra) { _addReport(kind, opponent, won, losses, result, extra); try { const e = ents().find(x => x.name === opponent); if (e && won && !hasPeace(e.id)) { addRel(e.id, -5); setTimeout(() => { if (ratio(e) < 1) letter(e, "plea", `« Tu m'as vaincu, Seigneur. Je demande la paix. Ma loyauté et mon or sont à toi. »`, { amount: Math.round((250 + entPower(e) * 0.45) / 10) * 10 }); }, 20000 + Math.random() * 20000); } } catch (e) { } };

/* ========================== INTERFACE ========================== */
const unreadLetters = () => dip().letters.filter(l => !l.read).length;
const _updateHUD = updateHUD; updateHUD = function () { _updateHUD(); const n = unreadLetters(), ur = state.player.battleReports.filter(x => !x.read).length + n; $("navMail").dataset.badge = ur || ""; $("btnMail").dataset.badge = ur || ""; const b = $("btnWorld"); if (b) b.dataset.badge = n || ""; };
function diploSheet() {
  sheet("diplo", () => {
    const d = dip(), T = UI.dipTab || "letters";
    const tb = `<div class="darktabs wide">${[["letters", "✉️ Lettres" + (unreadLetters() ? ` (${unreadLetters()})` : "")], ["rel", "🤝 Relations"], ["ally", "🏯 Alliances"], ["chat", "💬 Salon"], ["war", "⚔️ Guerre"], ["speech", "📜 Discours"]].map(([k, l]) => `<button class="${T === k ? "on" : ""}" data-tab="dipTab:${k}">${l}</button>`).join("")}</div>`;
    let body = "";
    if (T === "letters") body = d.letters.length ? d.letters.map(l => `<div class="row card ${l.read ? "" : "unread"}" data-act="soc:openLetter:${l.id}"><div class="ico">${l.icon}</div><div class="grow"><b>${escapeHTML(l.name)} ${l.done ? "" : "<em>• à traiter</em>"}</b><small>${escapeHTML(l.text.slice(0, 90))}${l.text.length > 90 ? "…" : ""}</small><small>${new Date(l.t).toLocaleString("fr-FR", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })}</small></div></div>`).join("") : `<div class="warn">Aucune lettre. Les seigneurs t'écriront bientôt — ou écris-leur depuis « Relations ».</div>`;
    else if (T === "rel") body = ents().map(e => { const v = rel(e.id), [lb, cl] = relLabel(v), tl = truceLeft(e.id), tr = d.tribute[e.id]; return `<div class="row card"><div class="ico">${e.icon}</div><div class="grow"><b>${escapeHTML(e.name)} <em class="${cl}">${lb} (${Math.round(v)})</em></b><small>⚔️ ${fmtK(entPower(e))} · ${isAlly(e.id) ? "🤝 Allié" : tl ? "🕊️ Paix " + fmtDuration(tl / 1000) : "⚔️ Pas de trêve"}${tr ? " · 💰 tribut " + tr.perHour + "/h" : ""}</small><i class="bar"><u style="width:${(v + 100) / 2}%"></u></i></div><div class="side btns"><button class="button small primary" data-act="soc:negoSheet:${e.id}">✉️</button>${e.tid ? `<button class="button small" data-act="soc:visit:${e.tid}">🏙️</button>` : ""}</div></div>`; }).join("");
    else if (T === "ally") body = SOC2.ally();
    else if (T === "war") body = SOC2.war();
    else if (T === "speech") body = SOC2.speech();
    else body = SOC2.chat();
    return `${head("🌐 Monde", "DIPLOMATIE")}${tb}${body}`;
  });
  curSheet.after = () => { SOC2.bindChat && SOC2.bindChat(); const i = null; const _x = $("chatIn"), b = $("chatGo"), box = $("chatBox"); if (box) box.scrollTop = box.scrollHeight; if (i && b) { const go = () => { SOC.post(i.value); }; b.onclick = go; i.onkeydown = e => { if (e.key === "Enter") go(); }; } };
  curSheet.after();
}
SOC.openLetter = id => {
  const L = dip().letters.find(x => x.id === id); if (!L) return; L.read = true; updateHUD();
  const ch = { demand: ["💰 Payer", "🚫 Refuser", "🤝 Proposer la moitié"], plea: ["🕊️ Accepter la paix", "🚫 Refuser", "💰 Exiger un tribut"], ally: ["🤝 Accepter", "🚫 Décliner"], trade: ["🛒 Acheter", "🚫 Décliner"] }[L.kind] || [];
  sheet("letter", () => `${head(`${L.icon} ${escapeHTML(L.name)}`, "LETTRE")}<div class="parch letter"><p>${escapeHTML(L.text)}</p>${L.amount ? `<small>Montant : 🪙 ${fmt(L.amount)}</small>` : ""}</div>${L.done || !ch.length ? "" : `<div class="modal-actions col">${ch.map((c, i) => `<button class="button ${i === 0 ? "primary" : ""}" data-act="soc:answerClose:${L.id}:${i}">${c}</button>`).join("")}</div>`}<div class="modal-actions"><button class="button" data-act="soc:negoSheet:${L.from}">✉️ Lui écrire</button><button class="button" data-act="sheet:diplo">Retour</button></div>`);
};
SOC.answerClose = (id, i) => { SOC.answer(id, i); SOC.openLetter(id); };
SOC.negoSheet = id => {
  const e = ent(id); if (!e) return;
  sheet("nego", () => { const v = rel(id), [lb, cl] = relLabel(v), r = ratio(e), tl = truceLeft(id);
    return `${head(`${e.icon} ${escapeHTML(e.name)}`, "NÉGOCIATION")}<div class="grid2"><div class="stat"><small>Relation</small><b class="${cl}">${lb} (${Math.round(v)})</b></div><div class="stat"><small>Puissance</small><b>${fmtK(entPower(e))} <small>(${r < 0.7 ? "plus faible" : r > 1.2 ? "plus fort" : "égal"})</small></b></div></div>
    <div class="info-line">${isAlly(id) ? "🤝 Allié" : tl ? "🕊️ Paix : encore " + fmtDuration(tl / 1000) : "⚔️ Aucune trêve"}</div>
    <div class="ops"><button class="op" data-act="soc:nego:${id}:gift"><b>🎁 Offrir un cadeau</b><small>500 🪙 — améliore la relation</small></button>
    <button class="op" data-act="soc:nego:${id}:peace"><b>🕊️ Proposer la paix</b><small>24 h de trêve · plus de chances s'il est plus faible ou ami</small></button>
    <button class="op" data-act="soc:nego:${id}:tribute"><b>💰 Exiger un tribut</b><small>Marche si tu es bien plus fort. Sinon la relation chute.</small></button>
    <button class="op" data-act="soc:nego:${id}:alliance"><b>🤝 Proposer une alliance</b><small>Relation ≥ 30 requise</small></button>
    <button class="op" data-act="soc:nego:${id}:war"><b>⚔️ Déclarer la guerre</b><small>Fin des trêves et des tributs</small></button></div>
    <div class="modal-actions">${e.tid ? `<button class="button" data-act="soc:visit:${e.tid}">🏙️ Visiter sa ville</button>` : ""}<button class="button" data-act="sheet:diplo">Retour</button></div>`; });
};

/* ---------- visiter la ville d'un autre seigneur (commerce, courrier, attaque) ---------- */
SOC.visit = tid => {
  const t = getTerritory(tid); if (!t) return; const e = ent(tid) || { id: tid, name: townLord(t), icon: "🏰", kind: "town", tid };
  const lord = lordOf(t), name = lord ? lord.name : t.owner === "ai" ? "Garnison IA" : t.owner === "rival" ? townLord(t) : "Nul (ville libre)", v = rel(e.id), [lb, cl] = relLabel(v);
  sheet("visit:" + tid, () => {
    const mk = x => Math.max(0, Math.round(t.level * x)), pr = { food: 0.9, wood: 1, stone: 1.25, iron: 1.9 }, disc = 1.35 - Math.max(-0.2, Math.min(0.3, v / 300));
    return `${head(`🏙️ ${escapeHTML(t.owner === "rival" ? "Cité de " + name : t.name)}`, `${TIERS[t.tier].short} · NIV. ${t.level}`)}<canvas id="visitCv" class="visitcv" width="360" height="190"></canvas>
    <div class="grid2"><div class="stat"><small>Seigneur</small><b>${escapeHTML(name)}</b></div><div class="stat"><small>Relation</small><b class="${cl}">${lb}</b></div><div class="stat"><small>Défense</small><b>${fmtK(Math.round(troopPower(defenderFor(t))))}</b></div><div class="stat"><small>Habitants</small><b>≈ ${fmt(80 + t.level * 120)}</b></div></div>
    <div class="card"><b>🏛️ Ce que tu vois</b><small>Sénat ${t.level} · Caserne ${mk(0.6)} · Murailles ${mk(0.7)} · Marché ${mk(0.4)} · Entrepôts ${mk(0.3)}</small></div>
    <h3>🛒 Marché de la ville</h3>${["food", "wood", "stone", "iron"].map(r => `<div class="row card"><div class="ico">${RES_ICON[r]}</div><div class="grow"><b>${RESOURCE_NAMES[r]}</b><small>Achat ${Math.round(300 * pr[r] * disc)} 🪙 les 300 · Vente ${Math.round(300 * pr[r] * 0.8 * (2 - disc + 0.3))} 🪙 les 300</small></div><div class="side btns"><button class="button small" data-act="soc:buy:${tid}:${r}">Acheter</button><button class="button small" data-act="soc:sell:${tid}:${r}">Vendre</button></div></div>`).join("")}
    <div class="info-line">📍 Coordonnées : (${Math.round(t.x / 10)}, ${Math.round(t.y / 10)})</div><div class="card"><b>🐫 Caravane (500 + 100 🪙 de gardes)</b><div class="chips">${["food", "wood", "stone", "iron"].map(r => `<button class="chip-btn" data-act="soc:caravan:${tid}:${r}">${RES_ICON[r]}</button>`).join("")}<button class="chip-btn" data-act="soc:spy:${tid}">🕵️ Espionner (150 🪙)</button></div></div><div class="modal-actions"><button class="button" data-act="soc:negoSheet:${e.id}">✉️ Négocier</button><button class="button primary" data-act="soc:military:${tid}">⚔️ Opérations militaires</button></div>`;
  });
  const t0 = performance.now(), loop = () => { if (!curSheet || curSheet.name !== "visit:" + tid) return; const cv = $("visitCv"); if (!cv) return; const c = cv.getContext("2d"), tm = (performance.now() - t0) / 1000; c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, "#7fb9e8"); g.addColorStop(1, "#bfe0f2"); c.fillStyle = g; c.fillRect(0, 0, 360, 190); c.fillStyle = "#6a9a45"; c.fillRect(0, 120, 360, 70); c.fillStyle = "#cdb27a"; c.beginPath(); c.moveTo(150, 190); c.lineTo(210, 190); c.lineTo(190, 130); c.lineTo(170, 130); c.fill(); c.save(); c.translate(180 - t.x, 110 - t.y); try { World.drawCity(c, t, tm, false); } catch (er) { } c.restore(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
};
SOC.military = tid => { closeModal(); const t = getTerritory(tid); if (t) { if (t.owner === "player") territorySheet(tid); else foeSheet(tid); } };
const _openTarget = openTarget; openTarget = function (k, id) { if (k === "city") { const t = getTerritory(id); if (t && t.owner === "player" && t.id !== "capital") return SOC.admin(id); if (t && t.owner !== "player" && t.id !== "capital") return SOC.visit(id); } return _openTarget(k, id); };
SOC.buy = (tid, r) => { const t = getTerritory(tid), v = rel((ent(tid) || { id: tid }).id), price = Math.round(300 * RES_VALUE[r] * (1.35 - Math.max(-0.2, Math.min(0.3, v / 300)))); if (!spend({ gold: price })) { toast("Pas assez d'or."); Sound.play("err"); return; } state.player[r] += 300; addRel(tid, 0.5); Sound.play("coin"); toast(`🛒 +300 ${RES_ICON[r]} pour ${price} 🪙`); renderAll(); };
SOC.sell = (tid, r) => { const v = rel((ent(tid) || { id: tid }).id); if (state.player[r] < 300) { toast("Il te faut 300 unités."); Sound.play("err"); return; } const g = Math.round(300 * RES_VALUE[r] * 0.8 * (2 - (1.35 - Math.max(-0.2, Math.min(0.3, v / 300))) + 0.3)); state.player[r] -= 300; state.player.gold += g; addRel(tid, 0.5); Sound.play("coin"); toast(`💰 +${g} 🪙`); renderAll(); };
ACTIONS.soc = (fn, ...a) => SOC[fn](...a);

/* ---------- marchander avec les marchands IA ---------- */
SOC.haggle = id => { const m = state.merchants.find(x => x.id === id); if (!m || m.haggled) return; m.haggled = true; const p = 0.45 + 0.08 * state.player.buildings.market + Math.min(0.2, (state.player.stats.traded || 0) * 0.02); if (Math.random() < p) { m.price = +(m.price * 1.2).toFixed(2); toast(`🗣️ ${m.name} cède : ${m.price} 🪙 l'unité !`); Sound.play("coin"); } else if (Math.random() < 0.25) { state.merchants = state.merchants.filter(x => x !== m); toast(`😤 ${m.name} s'énerve et repart !`); Sound.play("err"); } else { m.price = +(m.price * 0.92).toFixed(2); toast(`😒 ${m.name} baisse son offre.`); } renderAll(); };
const _merchantsSheet = merchantsSheet; merchantsSheet = function () { _merchantsSheet(); const root = $("modalContent"); if (!root) return; root.querySelectorAll("[data-act^='sell:'][data-act$=':1']").forEach(b => { const id = b.dataset.act.split(":")[1], m = state.merchants.find(x => x.id === id); if (m && !m.haggled) { const h = document.createElement("button"); h.className = "button small"; h.textContent = "🗣️"; h.title = "Marchander"; h.onclick = () => SOC.haggle(id); b.parentNode.prepend(h); } }); };
ACTIONS.merchants = () => merchantsSheet();

/* ---------- bouton « retour au royaume » + bouton Monde ---------- */
(function () {
  const wv = document.getElementById("view-world"), fab = wv.querySelector(".fab.right"), home = document.createElement("button"); home.id = "homeBtn"; home.className = "hidden"; wv.appendChild(home);
  const w = document.createElement("button"); w.id = "btnWorld"; w.className = "fab-btn"; w.innerHTML = "🤝<small>Monde</small>"; fab.insertBefore(w, fab.children[1]); w.onclick = () => { if (!fxBusy()) { UI.dipTab = "letters"; diploSheet(); } };
  home.onclick = () => { const c = getTerritory("capital"); World.focusXY(c.x, c.y, 0.9); Sound.play("click"); };
  setInterval(() => { if (!state || view !== "world" || fxBusy()) return home.classList.add("hidden"); const c = getTerritory("capital"), d = Math.hypot(World.cam.x - c.x, World.cam.y - c.y), far = d > 1000 / Math.max(0.6, World.cam.z); home.classList.toggle("hidden", !far); if (far) home.textContent = `🏰 Retour à ${state.player.city}`; }, 400);
  const gm = document.querySelector("#queueBar [data-qa='heroes']"); if (gm) { const b = document.createElement("button"); b.textContent = "🌐"; b.onclick = () => { if (!fxBusy()) { UI.dipTab = "letters"; diploSheet(); } }; gm.after(b); }
})();
const _settingsSheet = settingsSheet; settingsSheet = function () { _settingsSheet(); const g = $("modalContent").querySelector(".menu-grid"); if (g) { const b = document.createElement("button"); b.innerHTML = "<span>🌐</span>Monde"; b.onclick = diploSheet; g.appendChild(b); } };
ACTIONS.sheet = (orig => n => n === "diplo" ? diploSheet() : orig(n))(ACTIONS.sheet);

/* ---------- animation de combat : cadavres, poussière, traînées de charge ---------- */
(function () {
  const _floater = Tactical.floater; Tactical.floater = function (q, text, col) { _floater.call(this, q, text, col); const S = this.S, n = parseInt(String(text).replace("-", ""), 10); if (!S || !(n > 0) || this.headless) return; S.corpses = S.corpses || []; for (let i = 0; i < Math.min(4, n); i++) S.corpses.push({ p: q.p, lane: q.lane, ox: (Math.random() - 0.5) * 30, oy: (Math.random() - 0.5) * 14, t: 0, type: q.type, side: q.side, rot: (Math.random() - 0.5) * 1.4 }); if (S.corpses.length > 90) S.corpses.splice(0, S.corpses.length - 90); };
  const _draw = Tactical.draw; Tactical.draw = function (ts) {
    _draw.call(this, ts); const S = this.S, ctx = this.ctx; if (!S || !this.W) return; const d = this.dpr; ctx.setTransform(d, 0, 0, d, 0, 0); S.dust = S.dust || []; const dt = 1 / 60;
    for (const c of S.corpses || []) { c.t += dt; const a = Math.max(0, 1 - c.t / 7), x = this.xOf(c.lane) + c.ox, y = this.yOf(c.p) + c.oy + 8, sd = S.sides[c.side]; ctx.save(); ctx.globalAlpha = a * 0.85; ctx.translate(x, y); ctx.rotate(1.45 + c.rot); ctx.scale(0.7, 0.7); ctx.fillStyle = sd.col; ctx.fillRect(-4, -12, 8, 14); ctx.fillStyle = "#e0b890"; ctx.beginPath(); ctx.arc(0, -16, 4, 0, 6.3); ctx.fill(); ctx.restore(); }
    for (const sd of [S.A, S.D]) for (const q of sd.squads) { if (q.n <= 0 || !q.moving || S.paused) continue; if (Math.random() < 0.5) S.dust.push({ x: this.xOf(q.lane) + (Math.random() - 0.5) * 30, y: this.yOf(q.p) + 8, t: 0, r: 3 + Math.random() * 4 }); if (q.type === "cavaliers" || q.type === "cavaliersBlindes") { const x = this.xOf(q.lane), y = this.yOf(q.p), back = sd.isAtt ? -1 : 1; ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 16 + k * 14, y - 4 + back * 6); ctx.lineTo(x - 16 + k * 14, y - 4 + back * (22 + k * 4)); ctx.stroke(); } } }
    for (const p of S.dust) { p.t += dt; p.y -= 0.3; ctx.globalAlpha = Math.max(0, 0.35 - p.t * 0.5); ctx.fillStyle = "#cdbb94"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + p.t * 8, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; S.dust = S.dust.filter(p => p.t < 0.7).slice(-120);
    const vg = ctx.createRadialGradient(this.W / 2, this.H / 2, this.H * 0.35, this.W / 2, this.H / 2, this.H * 0.85); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.35)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, this.W, this.H);
  };
})();
window.SOCI = { dip, ents, ent, rel, addRel, letter, hasPeace, entPower, ratio, isAlly, truceLeft, townLord, relLabel, myRegion }; window.diploSheet = diploSheet; window.SOC = SOC; window.processSocial = processSocial;
})();
