"use strict";
/* =========================================================
   LYON : L'ÉVEIL v4 — INTERFACE (2/2) : héros, taverne, forge, objets, quêtes, classement, courrier, réglages, tutoriel, démarrage
   ========================================================= */
const heroPower = h => Math.round(((h.stats.atk + h.gear.atk) + (h.stats.def + h.gear.def)) * (1 + 0.06 * (h.level - 1)) * 10);
const ATTR_NAMES = { politics: "Politique", bravery: "Bravoure", wisdom: "Sagesse", leadership: "Leadership" };
const STAR_COL = { 1: "#9aa3ad", 2: "#6fbf73", 3: "#4b9be0", 4: "#b57be0", 5: "#f0a830", 6: "#ef5a4c" };

function heroPortrait(h, small) {
  return `<div class="hp ${small ? "sm" : ""}" style="--c:${STAR_COL[h.stars] || "#aaa"}"><span>${h.icon}</span><i>${"★".repeat(Math.min(h.stars, 6))}</i></div>`;
}
function heroesSheet() {
  sheet("heroes", () => {
    const list = state.player.heroes.map(o => heroFull(o.id)).sort((a, b) => b.stars - a.stars || b.level - a.level);
    return `${head("🦸 Héros", `${list.length} HÉROS · COMMANDANT : ${escapeHTML(activeHero().name.toUpperCase())}`)}
    <div class="herogrid">${list.map(h => `<div class="hcard ${h.id === state.player.activeHero ? "cmd" : ""}" data-act="hero:${h.id}">${heroPortrait(h)}<b>${h.name}</b><small>Niv. ${h.level} · ⚔️ ${heroPower(h)}</small>${h.id === state.player.activeHero ? `<em>Commandant</em>` : state.territories.some(t => t.governor === h.id) ? `<em class="gv">Gouverneur</em>` : ""}</div>`).join("")}</div>
    <div class="info-line">Recrute de nouveaux héros à la 🍺 Taverne, ou forge les héros mythiques à la ⚒️ Forge.</div>`;
  });
}
function heroDetail(id) { UI.pick = null; UI.heroTab = "skill"; sheet("hero:" + id, () => heroHtml(id)); }
function statChips(e) { const s = []; if (e.stats.atk) s.push(`⚔️ +${e.stats.atk}`); if (e.stats.def) s.push(`🛡️ +${e.stats.def}`); return s.join(" "); }
function setBox(h) {
  const list = Object.entries(h.sets || {}).filter(([, n]) => n > 0); if (!list.length) return "";
  return list.map(([sid, n]) => { const st = setData(sid); return `<div class="setcard"><div class="sh"><i>${st.icon}</i><div class="grow"><b>${st.name} <em>${n}/6</em></b><small>${st.theme}</small></div></div><div class="sb">${setBonusLines(st).map(([k, tx]) => `<div class="bonus ${n >= k ? "on" : ""}"><b>${k} pièces</b><span>${tx}</span></div>`).join("")}</div></div>`; }).join("");
}
function heroHtml(id) {
  const h = heroFull(id); if (!h) return "";
  const at = heroAttrs(h), o = ownedHero(id), isCmd = id === state.player.activeHero;
  if (UI.pick && UI.pick.hid === id) {
    const slot = UI.pick.slot, items = state.player.gear.filter(g => equipData(g.id).slot === slot).sort((a, b) => equipData(b.id).stars - equipData(a.id).stars);
    const ownedSets = SETS.filter(s => s.pieceIds.some(pid => state.player.gear.some(g => g.id === pid)));
    return `${head(h.name, "ÉQUIPEMENT")}<div class="card"><b>${SLOTS[slot]}</b><small>Choisis un équipement :</small></div>${items.length ? items.map(g => { const e = equipData(g.id), usedBy = state.player.heroes.find(x => x.gear[slot] === g.uid); return `<div class="row card" data-act="equip:${id}:${g.uid}"><div class="ico">${e.icon}</div><div class="grow"><b>${e.name} ${stars(e.stars)}</b><small>${statChips(e)}${e.set ? " · 🧩 " + setData(e.set).name : ""}${usedBy ? ` · porté par ${heroData(usedBy.id).name}` : ""}</small><small>${e.desc || ""}</small></div><button class="button small primary">Équiper</button></div>`; }).join("") : `<div class="warn">Aucun équipement de ce type. Forge-en à la ⚒️ Forge ou trouve-en sur les monstres.</div>`}
      ${ownedSets.length ? `<h3>🧩 Équiper un set complet</h3>${ownedSets.map(s => `<div class="row card"><div class="ico">${s.icon}</div><div class="grow"><b>${s.name}</b><small>${s.pieceIds.filter(pid => state.player.gear.some(g => g.id === pid)).length}/6 pièces en ta possession</small></div><button class="button small" data-act="equipset:${id}:${s.id}">Équiper</button></div>`).join("")}` : ""}<div class="modal-actions"><button class="button" data-act="closepick">Retour</button></div>`;
  }
  const slotEl = s => { const g = o.gear[s] && state.player.gear.find(x => x.uid === o.gear[s]), e = g && equipData(g.id); return `<button class="eslot ${e ? "full" : ""}" style="${e ? "--c:" + RARITY[e.stars][1] : ""}" data-act="slotpick:${id}:${s}"><span>${e ? e.icon : "＋"}</span><small>${e ? "★".repeat(e.stars) : SLOTS[s].split(" ")[1]}</small></button>`; };
  const bonus = heroBonusFor({ ...h, gear: h.gear }, false), pr = heroPower(h);
  const gs = h.gearSkills.map(s => `<div class="sk"><span>${s.icon}</span><div><b>${s.name}</b><small>${s.slot === "set" ? "Bonus de set (6 pièces)" : "Équipement · " + (SLOTS[s.slot] || "")}</small></div></div><p>${s.desc || ""}</p>`).join("");
  const skillBox = UI.heroTab === "bonus"
    ? `<div class="skillbox"><b>Bonus passifs</b><p>⚔️ Attaque de l'armée : <b>+${Math.round(bonus.attack * 100)} %</b></p><p>🛡️ Défense de l'armée : <b>+${Math.round(bonus.defense * 100)} %</b></p><p>🎩 Gouverneur : production +${Math.round(at.politics / 2.5)} %</p><p>🎒 Équipement : ⚔️ +${h.gear.atk} · 🛡️ +${h.gear.def}</p></div>${setBox(h)}`
    : `<div class="skillbox"><div class="sk"><span>${h.skill.icon}</span><div><b>${h.skill.name}</b><small>${h.skill.effect === "none" ? "Passive du héros" : "Compétence du héros"}</small></div><em>NIV ${Math.min(5, 1 + Math.floor(h.level / 6))}</em></div><p>${h.skill.desc}</p>${gs ? `<hr>${gs}` : `<p class="muted">Les compétences spéciales (inversion des rôles, faille temporelle, contre-attaque…) viennent de l'équipement. Forge des panoplies à la ⚒️ Forge.</p>`}</div>`;
  return `${head(`${h.name} <em class="lvtag">Niv. ${h.level}</em>`, isCmd ? "⭐ COMMANDANT ACTUEL" : h.role.toUpperCase())}
    <div class="hpanel"><div class="hframe"><div class="eslots l">${slotEl("weapon")}${slotEl("armor")}${slotEl("boots")}</div>
      <div class="hbig" style="--c:${STAR_COL[h.stars] || "#aaa"}"><span>${h.icon}</span><i>${"★".repeat(h.stars)}</i></div>
      <div class="eslots r">${slotEl("helmet")}${slotEl("shield")}${slotEl("relic")}</div></div>
      <div class="hmeta"><div class="mrow"><span>Puissance</span><b>${pr}</b></div><div class="mrow"><span>Loyauté</span><b>${Math.min(100, 70 + h.level)}</b></div><div class="mrow"><span>XP</span><b>${fmt(h.xp)} / ${fmt(100 * h.level)}</b></div><i class="bar"><u style="width:${pct(h.xp, 100 * h.level)}%"></u></i></div>
      <div class="attrs2">${Object.entries(at).map(([k, v2]) => `<div class="a2"><span>${ATTR_NAMES[k]}</span><b>${v2}</b></div>`).join("")}</div></div>
    <div class="darktabs"><button class="${UI.heroTab !== "bonus" ? "on" : ""}" data-tab="heroTab:skill">⚔️ Compétences</button><button class="${UI.heroTab === "bonus" ? "on" : ""}" data-tab="heroTab:bonus">✨ Bonus & sets</button></div>${skillBox}
    <div class="modal-actions"><button class="button" data-act="heroes">Tous les héros</button><button class="button primary" data-act="setcmd:${id}" ${isCmd ? "disabled" : ""}>${isCmd ? "Commandant actuel" : "Nommer commandant"}</button></div>`;
}
function gearText(e) { const s = []; if (e.stats.atk) s.push(`⚔️ +${e.stats.atk}`); if (e.stats.def) s.push(`🛡️ +${e.stats.def}`); if (e.desc) s.push(e.desc); return s.join(" · "); }

/* ---------- taverne ---------- */
function tavernSheet() {
  sheet("tavern", () => {
    const offers = state.tavern.offers, lv = state.player.buildings.tavern, T = UI.tavTab || "recruit";
    const tb = `<div class="darktabs wide"><button class="${T === "info" ? "on" : ""}" data-tab="tavTab:info">Infos</button><button class="${T === "recruit" ? "on" : ""}" data-tab="tavTab:recruit">Recruter</button><button class="${T === "star" ? "on" : ""}" data-tab="tavTab:star">${lv < 5 ? "🔒 " : ""}Héros étoile</button><button class="${T === "legend" ? "on" : ""}" data-tab="tavTab:legend">${lv < 7 ? "🔒 " : ""}Légende</button></div>`;
    let body = "";
    if (T === "recruit") body = `<div class="curtain"><b>Recruter un héros</b><small>Améliore ta Taverne pour trouver des héros de plus haut niveau.</small></div>
      <div class="refresh"><div class="free">Actualisation gratuite ${timerSpan(state.tavern.next)}</div><button class="button green" data-act="tavernRefresh">Actualiser 💎5</button></div>
      <div class="parch">${offers.length ? offers.map((o, i) => { const h = heroData(o.heroId), at = heroAttrs(h); return `<div class="trec"><div class="tport" style="--c:${STAR_COL[h.stars]}"><span>${h.icon}</span><i>${"★".repeat(h.stars)}</i></div><div class="grow"><b>${h.name} <em>(Niv. 1)</em></b><div class="attrrow"><span>📜 ${at.politics}</span><span>💪 ${at.bravery}</span><span>📕 ${at.wisdom}</span><span>⛑️ ${at.leadership}</span></div><small>${h.skill.icon} ${h.skill.name}</small></div><button class="button blue ${state.player.gold >= o.cost ? "" : "lack"}" data-act="recruitHero:${i}">🪙 ${fmt(o.cost)}<br><span>Recruter</span></button></div>`; }).join("") : `<div class="warn">Plus aucun héros disponible pour l'instant. Améliore la Taverne ou reviens plus tard.</div>`}</div>`;
    else if (T === "info") body = `<div class="parch"><div class="card"><b>🍺 Taverne niveau ${lv}</b><small>Héros proposés jusqu'à ${tavernMaxStars()}★. Revenu : 🪙 +${lv * 40}/h. Les héros se renouvellent toutes les heures.</small></div><div class="card"><b>Héros dans ta cour : ${state.player.heroes.length}</b><small>${state.player.heroes.map(o => heroData(o.id).icon + " " + heroData(o.id).name).join(" · ")}</small></div><div class="modal-actions"><button class="button primary" data-act="building:tavern">Améliorer la taverne</button></div></div>`;
    else { const list = HEROES.filter(h => T === "star" ? !h.mythic && h.stars >= 4 : h.mythic), need = T === "star" ? 5 : 7;
      body = `<div class="parch">${lv < need ? `<div class="warn">🔒 Taverne niveau ${need} requise pour ${T === "star" ? "recruter les héros étoile (4-5★)" : "accéder aux légendes"}. Niveau actuel : ${lv}.</div>` : ""}${T === "legend" ? `<div class="info-line">Les héros mythiques se forgent à la ⚒️ Forge (niveau 5).</div>` : ""}${list.map(h => `<div class="trec ${lv < need ? "lockd" : ""}"><div class="tport" style="--c:${STAR_COL[h.stars]}"><span>${h.icon}</span><i>${"★".repeat(h.stars)}</i></div><div class="grow"><b>${h.name} ${ownedHero(h.id) ? "<em>(possédé)</em>" : ""}</b><small>${h.role} · ⚔️ ${h.stats.atk} · 🛡️ ${h.stats.def}</small><small>${h.skill.icon} ${h.skill.name}</small></div></div>`).join("")}${T === "legend" ? `<div class="modal-actions"><button class="button primary" data-act="sheet:forge">Ouvrir la forge</button></div>` : ""}</div>`; }
    return `${head(`Taverne (niv. ${lv})`, "")}${tb}${body}`;
  });
}

function forgeSheet() {
  sheet("forge", () => {
    const fl = state.player.buildings.forge, own = id => state.player.gear.filter(g => g.id === id).length;
    let body;
    if (UI.forgeTab === "sets") {
      body = `<div class="info-line">Une panoplie = 6 pièces. 2 pièces : bonus de stats · 4 pièces : plus de stats · 6 pièces : compétence spéciale. Forger tout le set coûte -10 %.</div>` + SETS.map(s => { const have = s.pieceIds.filter(id => own(id)).length, ok = fl >= s.forge, open = UI.forgeSet === s.id;
        return `<div class="setcard"><div class="sh" data-act="setopen:${s.id}"><i>${s.icon}</i><div class="grow"><b>${s.name} ${stars(s.stars)}</b><small>${s.theme} · ${have}/6 possédées · Forge ${s.forge}</small></div><em>${open ? "▲" : "▼"}</em></div>
          <div class="sb"><div class="bonus ${have >= 6 ? "on" : ""}"><b>6 pièces</b><span>${s.b6.icon} <b>${s.b6.name}</b> — ${s.b6.desc}</span></div>
          ${open ? `<div class="pgrid">${s.pieceIds.map(id => { const e = equipData(id), n = own(id); return `<div class="pc ${n ? "have" : ""}" data-act="forgeEq:${id}"><span>${e.icon}</span><b>${e.name}</b><small>${SLOTS[e.slot]}</small><small>${statChips(e)}</small><small>${n ? "✓ ×" + n : costText(e.cost)}</small></div>`; }).join("")}</div>
          ${setBonusLines(s).slice(0, 2).map(([k, tx]) => `<div class="bonus ${have >= k ? "on" : ""}"><b>${k} pièces</b><span>${tx}</span></div>`).join("")}
          <div class="modal-actions"><button class="button primary" data-act="forgeSet:${s.id}" ${ok && have < 6 ? "" : "disabled"}>${!ok ? "Forge " + s.forge : have >= 6 ? "Set complet ✓" : "Forger le set manquant"}</button></div>` : ""}</div></div>`; }).join("");
    } else if (UI.forgeTab === "unique") {
      body = EQUIPMENTS.filter(e => !e.set).map(e => { const ok = fl >= e.forge, n = own(e.id); return `<div class="row card ${ok ? "" : "locked"}"><div class="ico">${e.icon}</div><div class="grow"><b>${e.name} ${stars(e.stars)} ${n ? `<em>×${n}</em>` : ""}</b><small>${SLOTS[e.slot]} · ${gearText(e)}</small><div class="costs">${costChips(e.cost)}</div></div><button class="button small primary" data-act="forgeEq:${e.id}" ${ok ? "" : "disabled"}>${ok ? "Forger" : "Forge " + e.forge}</button></div>`; }).join("");
    } else {
      body = HEROES.filter(h => h.mythic).map(h => { const own2 = ownedHero(h.id), ok = fl >= 7; return `<div class="row card ${own2 ? "owned" : ""}"><div>${heroPortrait(h, true)}</div><div class="grow"><b>${h.name}</b><small>${h.role} · ⚔️ ${h.stats.atk} · 🛡️ ${h.stats.def}</small><small>${h.skill.icon} <b>${h.skill.name}</b> — ${h.skill.desc}</small>${own2 ? "" : `<div class="costs">${costChips(h.forgeCost)}</div>`}</div>${own2 ? `<span class="tag">Possédé</span>` : `<button class="button small primary" data-act="forgeHero:${h.id}" ${ok ? "" : "disabled"}>${ok ? "Forger" : "Forge 7"}</button>`}</div>`; }).join("");
    }
    return `${head("⚒️ Forge", `NIVEAU ${fl}`)}${tabs("forgeTab", [["sets", "Panoplies"], ["unique", "Uniques"], ["hero", "Héros mythiques"]])}${body}<div class="modal-actions"><button class="button" data-act="forgeBuild">Améliorer la forge</button></div>`;
  });
}
ACTIONS.setopen = sid => { UI.forgeSet = UI.forgeSet === sid ? null : sid; refreshSheet(); };
ACTIONS.forgeBuild = () => { const p = state.plots.find(x => x.type === "forge"); p ? openBuilding(p.id) : toast("Construis d'abord une Forge (Sénat niv. 2)."); };

/* ---------- objets ---------- */
const ITEM_TAG = { boost_atk: "-15 %", boost_slot: "-15 %", boost_prod: "Hot", chest_gear: "Hot", shield3: "Hot" };
function itemsSheet() {
  sheet("items", () => {
    const inv = Object.entries(state.player.items).filter(([, n]) => n > 0);
    const top = `<div class="bigtabs"><button class="${!UI.bag ? "on" : ""}" data-act="bag:0">Boutique</button><button class="${UI.bag ? "on" : ""}" data-act="bag:1">Mes objets (${inv.reduce((s, [, n]) => s + n, 0)})</button></div><div class="banner"><span class="b1">⏳</span><span class="b2">🧙‍♂️</span><span class="b3">🕯️</span><span class="b4">💰</span></div>`;
    const card = (id, it, right) => `<div class="icard"><div class="iframe">${it.icon}${ITEM_TAG[id] && !UI.bag ? `<i class="rib ${ITEM_TAG[id] === "Hot" ? "hot" : ""}">${ITEM_TAG[id]}</i>` : ""}</div><div class="grow"><b>${it.name}</b><small>${it.desc}</small></div><div class="iright"><div class="have">Tu as : <b>${state.player.items[id] || 0}</b></div>${right}</div></div>`;
    let body;
    if (UI.bag) body = inv.length ? inv.map(([id, n]) => card(id, ITEMS[id], `<button class="button green" data-act="use:${id}">Utiliser</button>`)).join("") : `<div class="warn">Ton sac est vide. Achète des objets à la boutique avec tes gemmes 💎.</div>`;
    else body = `<div class="darktabs scroll">${ITEM_TABS.map(([k, l]) => `<button class="${UI.itemTab === k ? "on" : ""}" data-tab="itemTab:${k}">${l}</button>`).join("")}</div>` + Object.entries(ITEMS).filter(([, x]) => x.tab === UI.itemTab).map(([id, x]) => card(id, x, `<button class="button green ${state.player.gem >= x.price ? "" : "lack"}" data-act="buy:${id}">💎 ${x.price}<br><span>Acheter</span></button>`)).join("");
    return `${head("Objets", "")}${top}${body}`;
  });
}
ACTIONS.bag = v => { UI.bag = v === "1"; refreshSheet(); };

/* ---------- quêtes ---------- */
function questsSheet() {
  sheet("quests", () => {
    const rw = dailyReward(), claimed = state.daily.last === todayKey(), st = claimed ? state.daily.streak : state.daily.streak + (state.daily.last ? ((new Date(Date.now() - 864e5).toISOString().slice(0, 10) === state.daily.last) ? 1 : 0) : 0) % 7;
    const day = (state.daily.streak % 7);
    return `${head("📜 Quêtes", `${questsReady()} À RÉCLAMER`)}
    <div class="card daily"><b>🎁 Récompense quotidienne</b><div class="days">${[1, 2, 3, 4, 5, 6, 7].map(d => `<span class="day ${d <= (claimed ? day + 1 : day) ? "done" : ""} ${d === (claimed ? day + 1 : day + 1) ? "cur" : ""}">${d === 7 ? "💎" : d}</span>`).join("")}</div>
    <small>${claimed ? "Déjà récupérée aujourd'hui. Reviens demain !" : "Aujourd'hui : " + costText(rw)}</small><button class="button primary" data-act="daily" ${claimed ? "disabled" : ""}>${claimed ? "Récupérée ✓" : "Récupérer"}</button></div>
    ${QUESTS.map(q => { const v = statValue(q.stat), done = state.claimed[q.id], ready = !done && v >= q.goal; return `<div class="row card ${done ? "owned" : ""}"><div class="grow"><b>${q.title}</b><small>${q.text}</small><i class="bar"><u style="width:${pct(v, q.goal)}%"></u></i><small>${Math.min(v, q.goal)} / ${q.goal} · ${costText(q.reward)} · 🏅 +${q.prestige}</small></div>${done ? `<span class="tag">✓</span>` : `<button class="button small primary" data-act="quest:${q.id}" ${ready ? "" : "disabled"}>Réclamer</button>`}</div>`; }).join("")}`;
  });
}

/* ---------- classement ---------- */
function rankEntries() {
  const p = state.player, list = [{ me: true, name: p.name, icon: p.avatar, power: playerPower(), prestige: Math.round(p.prestige), territories: ownedTerritories().length }];
  for (const l of LORDS) { const ls = state.lords.find(x => x.id === l.id), ter = state.territories.filter(t => t.owner === "lord:" + l.id).length; list.push({ name: l.name, icon: l.icon, power: Math.round(ls.power), prestige: Math.round(ls.power / 3 + ter * 20), territories: ter }); }
  return list;
}
function rankSheet() {
  sheet("rank", () => {
    const key = UI.rankTab === "prestige" ? "prestige" : UI.rankTab === "territories" ? "territories" : "power", list = rankEntries().sort((a, b) => b[key] - a[key]);
    return `${head("🏆 Classement", "ROYAUME")}${tabs("rankTab", [["military", "Puissance"], ["prestige", "Prestige"], ["territories", "Territoires"]])}
    ${list.map((e, i) => `<div class="row card ${e.me ? "me" : ""}"><b class="rk">${i + 1}</b><div class="ico">${e.icon}</div><div class="grow"><b>${escapeHTML(e.name)}</b></div><b>${fmt(e[key])}</b></div>`).join("")}
    <h3>🌍 Joueurs réels (cloud)</h3><div id="cloudRank" class="muted">Chargement…</div>`;
  });
  const key = UI.rankTab === "prestige" ? "prestige" : UI.rankTab === "territories" ? "territories" : "power";
  Cloud.leaderboard(key).then(rows => { const el = $("cloudRank"); if (!el) return; if (!rows) { el.innerHTML = `<div class="warn">Classement indisponible (cloud non connecté ou règles Firestore).</div>`; return; } el.innerHTML = rows.map((r, i) => `<div class="row card ${r.uid === Cloud.uid ? "me" : ""}"><b class="rk">${i + 1}</b><div class="ico">${escapeHTML(r.avatar || "👑")}</div><div class="grow"><b>${escapeHTML(r.name || "Anonyme")}</b></div><b>${fmt(r[key])}</b></div>`).join("") || "Aucun joueur."; });
}

function mailSheet() {
  sheet("mail", () => {
    const reps = state.player.battleReports;
    const body = UI.mailTab === "reports" ? (reps.length ? reps.map(r => `<div class="row card ${r.read ? "" : "unread"}" data-act="report:${r.id}"><div class="ico">${r.won ? "🏆" : "💀"}</div><div class="grow"><b>${r.kind === "defense" ? "Défense contre " : "Combat contre "}${escapeHTML(r.opponent)}</b><small>${new Date(r.date).toLocaleString("fr-FR", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })} · ${fmt(r.casualties)} pertes ${r.replay ? "· 🎬 rediffusion" : ""}</small></div></div>`).join("") : `<div class="warn">Aucun rapport de bataille.</div>`)
      : state.news.slice(0, 40).map(n => `<div class="row card news ${n.kind}"><div class="grow"><small>${new Date(n.t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</small><b>${escapeHTML(n.text)}</b></div></div>`).join("") || `<div class="warn">Rien à signaler.</div>`;
    return `${head("✉️ Courrier", "RAPPORTS ET JOURNAL")}${tabs("mailTab", [["reports", "Rapports"], ["news", "Journal du royaume"]])}${body}`;
  });
}
function reportDetail(id) {
  const r = state.player.battleReports.find(x => x.id === id); if (!r) return; r.read = true; updateHUD();
  sheet("report", () => `${head(`${r.won ? "🏆 Victoire" : "💀 Défaite"} · ${escapeHTML(r.opponent)}`, "RAPPORT DE BATAILLE")}
    <button class="button primary big" data-act="replay:${r.id}" ${r.replay ? "" : "disabled"}>${r.replay ? "🎬 Revoir le combat" : "🎬 Rediffusion indisponible (rapport ancien)"}</button>
    <div class="report-lines">${(r.extra || []).map(l => `<div>${l}</div>`).join("")}</div><div class="log">${(r.log || []).map(l => `<div class="${l.startsWith("ROUND") ? "rnd" : ""}">${escapeHTML(l)}</div>`).join("")}</div><div class="modal-actions"><button class="button" data-act="sheet:mail">Retour</button></div>`);
}
function replayReport(id) { const r = state.player.battleReports.find(x => x.id === id); if (!r || !r.replay) return; closeModal(); Sound.init(); Tactical.replay(r.replay); }

/* ---------- menu Plus / réglages ---------- */
function settingsSheet() {
  sheet("settings", () => {
    const p = state.player;
    return `${head("☰ Menu", "ROYAUME DE LYON")}
    <div class="menu-grid">
      <button data-act="sheet:quests" data-badge="${questsReady() || ""}"><span>📜</span>Quêtes</button><button data-act="sheet:rank"><span>🏆</span>Seigneurie</button>
      <button data-act="sheet:mail" data-badge="${p.battleReports.filter(x => !x.read).length || ""}"><span>✉️</span>Courrier</button><button data-act="buildlist"><span>📋</span>Bâtiments</button>
      <button data-act="barracks"><span>⚔️</span>Caserne</button><button data-act="heroes"><span>🦸</span>Héros</button><button data-act="merchants"><span>🛒</span>Marchands</button><button data-act="regions"><span>🌍</span>Territoires</button></div>
    <div class="card"><b>👤 Profil</b><input id="nameIn" maxlength="18" value="${escapeHTML(p.name)}"><div class="chips">${AVATARS.map(a => `<button class="chip-btn ${p.avatar === a ? "on" : ""}" data-av="${a}">${a}</button>`).join("")}</div></div>
    <div class="card"><b>☁️ Sauvegarde</b><small id="cloudStatus">${escapeHTML(Cloud.status)}</small><div class="chips"><button class="button small" id="bSave">💾 Sauver</button><button class="button small" id="bCloud">☁️ Envoyer au cloud</button><button class="button small" id="bPull">⬇️ Récupérer le cloud</button></div></div>
    <div class="card"><b>⚙️ Options</b><div class="chips"><button class="button small" id="bSound">${state.sound ? "🔊 Son activé" : "🔇 Son coupé"}</button><button class="button small" id="bTuto">❓ Revoir le tutoriel</button><button class="button small danger" id="bReset">🗑️ Recommencer</button></div></div>`;
  });
  curSheet.after = () => {
    const r = $("modalContent"); const ni = r.querySelector("#nameIn"); ni.onchange = () => { state.player.name = ni.value.trim().slice(0, 18) || "Seigneur de Lyon"; updateHUD(); saveGame(false, true); };
    r.querySelectorAll("[data-av]").forEach(b => b.onclick = () => { state.player.avatar = b.dataset.av; Sound.play("click"); updateHUD(); refreshSheet(); });
    $("bSave").onclick = () => saveGame(true, true);
    $("bCloud").onclick = async () => { saveGame(false, true); toast((await Cloud.push()) ? "☁️ Envoyé au cloud." : "Cloud indisponible."); };
    $("bPull").onclick = async () => { const res = await Cloud.pull(false); if (res === "applied") { saveGame(false, true); toast("☁️ Sauvegarde cloud chargée."); closeModal(); renderAll(); } else toast(res === "same" ? "Ta sauvegarde locale est déjà la plus récente." : "Aucune sauvegarde cloud."); };
    $("bSound").onclick = () => { state.sound = !state.sound; Sound.muted = !state.sound; refreshSheet(); };
    $("bTuto").onclick = () => { closeModal(); startTutorial(); };
    $("bReset").onclick = () => { if (confirm("Tout recommencer ? Ta progression locale sera effacée.")) { localStorage.removeItem(SAVE_KEY); location.reload(); } };
  };
  curSheet.after();
}

/* ---------- tutoriel ---------- */
const TUTO = [
  { t: "Bienvenue, Seigneur ! Je suis ton conseiller. Voici comment bâtir ton royaume, comme dans les grands jeux de guerre.", v: "city" },
  { t: "Voici tes ressources : or, nourriture, bois, pierre, fer. Elles se produisent même quand tu es absent.", sel: "#resBar", v: "city" },
  { t: "Dans ta ville, touche un terrain libre (➕) : une liste de bâtiments s'ouvre. Touche un bâtiment existant pour l'améliorer. Le Sénat limite le niveau des autres.", sel: "#btnCityBuildings", v: "city" },
  { t: "Touche le bouton du bas : 1ʳᵉ fois → la Carte du monde, 2ᵉ fois → ton Royaume (champs, scierie, carrière, mine), 3ᵉ fois → retour au Château.", sel: "#navCity", v: "city", go: "domain" },
  { t: "Dans le Royaume, construis des fermes, scieries, carrières et mines sur les terrains libres pour produire tes ressources.", v: "domain" },
  { t: "Les héros commandent tes armées. Touche « Héros » pour les équiper : six emplacements, des panoplies à forger avec des compétences spéciales (faille temporelle, renversement du destin…).", sel: "#heroBtn", v: "domain" },
  { t: "À la forge, tu fabriques des panoplies de 6 pièces. À la taverne, tu recrutes des héros. Dans les objets, tu trouveras des boosts de puissance.", sel: "#navForge", v: "domain" },
  { t: "Sur la carte : PV (petites villes), GVA (grandes villes gardées) et TGV (capitales). Les bulles protègent les villes qui grandissent. Ton rang de noblesse décide de ce que tu peux capturer.", v: "world", go: "world" },
  { t: "Quand ton armée arrive, la bataille se joue DANS la ville : tu donnes des ordres (avancer, tenir, retraite) et déclenches les compétences. Tu peux la revoir depuis le courrier ✉️.", sel: "#navMail", v: "world" },
  { t: "Des marchands IA passent à ta porte pour t'acheter des ressources. Bonne conquête, Seigneur !", sel: "#btnQuest", v: "world" }
];
let tutoStep = -1;
function startTutorial() { tutoStep = -1; $("tutorial").classList.remove("hidden"); tutoNext(); }
function tutoClear() { document.querySelectorAll(".tut-hl").forEach(e => e.classList.remove("tut-hl")); }
function tutoNext() {
  tutoClear(); const prev = TUTO[tutoStep]; if (prev && prev.go) changeView(prev.go);
  tutoStep++;
  if (tutoStep >= TUTO.length) { $("tutorial").classList.add("hidden"); state.tutorialDone = true; saveGame(false, true); assistantTip(); toast("🎓 Tutoriel terminé !"); return; }
  const s = TUTO[tutoStep]; if (s.v && s.v !== view) changeView(s.v);
  $("tutText").textContent = s.t; $("tutCount").textContent = `${tutoStep + 1}/${TUTO.length}`; $("tutNext").textContent = tutoStep === TUTO.length - 1 ? "Terminer" : "Suivant";
  if (s.sel) { const e = document.querySelector(s.sel); if (e) e.classList.add("tut-hl"); }
}
function tutoSkip() { tutoClear(); $("tutorial").classList.add("hidden"); state.tutorialDone = true; saveGame(false, true); assistantTip(); }

/* ---------- création de la cité ---------- */
const REGION_INFO = [["🌿", "Plaines tempérées : terre équilibrée, idéale pour débuter."], ["🌾", "Champs dorés : +800 🌾 de départ, peu de forêts."], ["🌲", "Forêts profondes : +800 🪵 de départ, gibier abondant."], ["🌋", "Terres volcaniques : +400 ⚒️ et +20 💎, monstres plus forts. Pour les audacieux."]];
function showCreate() {
  const el = $("create"); el.classList.remove("hidden"); const cfg = { avatar: AVATARS[0], flag: { pattern: "split", c1: FLAG_COLORS[5], c2: FLAG_COLORS[8], emblem: FLAG_EMBLEMS[0] }, region: 0 };
  const on = (id, fn) => { const e = $(id); e.querySelectorAll("button").forEach(b => b.onclick = () => { Sound.init(); Sound.play("click"); fn(b); draw(); }); };
  const draw = () => {
    $("crAvatars").innerHTML = AVATARS.map(a => `<button class="${cfg.avatar === a ? "on" : ""}" data-v="${a}">${a}</button>`).join("");
    $("crPat").innerHTML = FLAG_PATTERNS.map(([k, n]) => `<button class="${cfg.flag.pattern === k ? "on" : ""}" data-v="${k}">${n}</button>`).join("");
    $("crC1").innerHTML = FLAG_COLORS.map(c => `<button class="${cfg.flag.c1 === c ? "on" : ""}" data-v="${c}" style="background:${c}"></button>`).join("");
    $("crC2").innerHTML = FLAG_COLORS.map(c => `<button class="${cfg.flag.c2 === c ? "on" : ""}" data-v="${c}" style="background:${c}"></button>`).join("");
    $("crEmb").innerHTML = FLAG_EMBLEMS.map(c => `<button class="${cfg.flag.emblem === c ? "on" : ""}" data-v="${c}">${c}</button>`).join("");
    $("crRegions").innerHTML = REGIONS.map(R => `<button class="cr-reg ${cfg.region === R.id ? "on" : ""}" data-v="${R.id}"><i>${REGION_INFO[R.id][0]}</i><div><b>${R.name}</b><small>${REGION_INFO[R.id][1]}</small></div></button>`).join("");
    on("crAvatars", b => cfg.avatar = b.dataset.v); on("crPat", b => cfg.flag.pattern = b.dataset.v); on("crC1", b => cfg.flag.c1 = b.dataset.v); on("crC2", b => cfg.flag.c2 = b.dataset.v); on("crEmb", b => cfg.flag.emblem = b.dataset.v); on("crRegions", b => cfg.region = +b.dataset.v);
  };
  draw();
  const cv = $("crFlagCv"), cx = cv.getContext("2d"); let alive = true;
  const loop = ts => { if (!alive) return; cx.setTransform(1, 0, 0, 1, 0, 0); const g = cx.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, "#6aa7e0"); g.addColorStop(1, "#cfe6f5"); cx.fillStyle = g; cx.fillRect(0, 0, 160, 110); cx.fillStyle = "#5c9438"; cx.fillRect(0, 100, 160, 10); G3.flag(cx, 22, 102, cfg.flag, ts / 1000, 120, 72, 96); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  $("crGo").onclick = () => {
    Sound.init(); const name = $("crName").value.trim() || "Seigneur", city = $("crCity").value.trim() || "Lyon"; alive = false; el.classList.add("hidden");
    startNewGame({ name, city, avatar: cfg.avatar, flag: cfg.flag, region: cfg.region }); World.buildEdges(); World.started = false; World.resize(); World.focus("capital", 0.9); changeView("city"); renderAll(); Sound.play("horn");
    toast(`🏰 ${city} est fondée !`); setTimeout(() => { if (!isModalOpen()) startTutorial(); }, 700);
  };
}

/* ---------- carte : boutons ---------- */
function findMonster() {
  const alive = state.monsters.filter(m => m.alive !== false); if (!alive.length) { toast("Aucun monstre en vue pour l'instant."); return; }
  const c = targetPos("city", "capital"); alive.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
  const m = alive[0]; changeView("world"); World.focusXY(m.x, m.y, 1.8); setTimeout(() => { if (!isModalOpen() && !fxBusy()) openTarget("monster", m.id); }, 700);
}

/* ---------- démarrage ---------- */
function bindUI() {
  const nav = { navCity: () => changeView(NAV_NEXT[view][0]), navItems: () => { UI.bag = false; itemsSheet(); }, navQuest: questsSheet, navMail: mailSheet, navTavern: () => { UI.tavTab = "recruit"; tavernSheet(); }, navForge: forgeSheet, heroBtn: heroesSheet };
  for (const [id, fn] of Object.entries(nav)) $(id).onclick = () => { Sound.init(); Sound.play("click"); if (fxBusy()) return; fn(); };
  $("avatarBtn").onclick = () => { if (!fxBusy()) settingsSheet(); };
  $("gemChip").onclick = () => { if (!fxBusy()) { UI.bag = false; UI.itemTab = "special"; itemsSheet(); } };
  document.querySelectorAll("#resBar [data-res]").forEach(b => b.onclick = () => { if (!fxBusy()) resourceSheet(b.dataset.res); });
  $("btnQuest").onclick = questsSheet; $("btnSearch").onclick = findMonster; $("btnCapital").onclick = () => World.focusXY(targetPos("city", "capital").x, targetPos("city", "capital").y, 1.2); $("btnRegion").onclick = regionsSheet;
  $("btnDaily").onclick = questsSheet; $("btnMail").onclick = mailSheet; $("merchantHint").onclick = merchantsSheet;
  $("btnZoomIn").onclick = () => World.zoomBy(1.3); $("btnZoomOut").onclick = () => World.zoomBy(1 / 1.3);
  document.querySelectorAll("[data-qa]").forEach(b => b.onclick = () => { Sound.play("click"); if (fxBusy()) return; ({ buildlist: buildingList, barracks: recruitSheet, rank: seigneurieSheet, heroes: heroesSheet })[b.dataset.qa](); }); $("qPlus").onclick = () => { if (!fxBusy()) buildingList(); };
  $("btnCityBuildings").onclick = buildingList; $("btnHelp").onclick = startTutorial;
  $("tutNext").onclick = tutoNext; $("tutSkip").onclick = tutoSkip;
  $("assistant").onclick = () => { UI.hideTip = tipKey; $("assistant").classList.add("hidden"); };
  $("modalBackdrop").onclick = e => { if (e.target === $("modalBackdrop")) closeModal(); UI.march = false; };
  document.addEventListener("pointerdown", () => Sound.init(), { once: true });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { tick(); } else { saveGame(false, true); } });
  window.addEventListener("beforeunload", () => saveGame(false, true));
}
let lastFrame = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastFrame) / 1000 || 0.016); lastFrame = ts;
  try {
    if (Tactical.active) Tactical.frame(ts / 1000, dt);
    else if (view === "world") { const R = REGIONS[regionAt(World.cam.x, World.cam.y)]; $("hudCoord").textContent = R.name; World.draw(ts / 1000, dt); }
    else City.draw(ts / 1000, dt);
  } catch (e) { if (!frame.err) { frame.err = true; console.error(e); } }
  requestAnimationFrame(frame);
}
async function boot() {
  state = loadGame(); Sound.muted = !state.sound;
  World.init(); City.init(); bindUI(); changeView(state.setup ? "world" : "city"); renderAll(); requestAnimationFrame(frame);
  if (!state.setup) showCreate();
  await catchUp(); renderAll();
  setInterval(() => { try { tick(); } catch (e) { console.error(e); } }, 1000);
  if (state.setup && !state.tutorialDone) setTimeout(() => { if (!isModalOpen()) startTutorial(); }, 600);
  Cloud.init().then(r => {
    if (r === "newer" && Cloud.pending && state.setup) {
      showModal(`<span class="eyebrow">CLOUD</span><h2>☁️ Une sauvegarde plus récente existe</h2><p>Une partie plus récente (${new Date(Cloud.pending.savedAt).toLocaleString("fr-FR")}) a été trouvée dans le cloud. La charger ?</p><div class="modal-actions"><button class="button" id="cNo">Garder la locale</button><button class="button primary" id="cYes">Charger le cloud</button></div>`);
      $("cNo").onclick = closeModal; $("cYes").onclick = () => { Cloud.apply(Cloud.pending); saveGame(false, true); closeModal(); renderAll(); };
    }
  });
}
window.addEventListener("DOMContentLoaded", boot);
