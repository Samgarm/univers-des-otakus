"use strict";
/* LYON : L'ÉVEIL v10 — développement des villes conquises : niveau, population, bonheur, bâtiments locaux, gestion automatique */
(function () {
const SOC = window.SOC, now = () => Date.now();
const owned = () => state.territories.filter(t => t.owner === "player" && t.id !== "capital");
const MAXLV = { pv: 6, gva: 8, tgv: 10 };
const BLD = { farm: ["🌾 Ferme", "Production locale +12 %/niv., nourriture pour la population", { wood: 120, stone: 60 }], market: ["🛒 Marché", "Impôts +10 %/niv., or local", { wood: 150, stone: 100 }], barracks: ["⚔️ Caserne", "Recrute des soldats gratuitement (+1/niv. / 5 min)", { wood: 120, iron: 100 }], walls: ["🧱 Murailles", "+1 fortification par niveau", { stone: 250, iron: 120 }], workshop: ["🔨 Atelier", "Pierre et fer locaux +15 %/niv.", { wood: 150, iron: 80 }] };
const dev = t => (t.dev = t.dev || { pop: 60 + t.level * 40, happy: 70, b: { farm: 0, market: 0, barracks: 0, walls: 0, workshop: 0 }, up: null, bq: null, acc: 0, auto: 0 });
const popCap = t => Math.round(100 + t.level * 150 + dev(t).b.farm * 60 + dev(t).b.market * 30);
const lvCost = t => ({ gold: 600 * t.level, wood: 250 * t.level, stone: 250 * t.level, ...(t.level >= 5 ? { iron: 150 * t.level } : {}) });
const bCost = (t, k) => { const n = dev(t).b[k] + 1, c = {}; for (const [r, v] of Object.entries(BLD[k][2])) c[r] = Math.round(v * n * 1.3); c.gold = 150 * n; return c; };
const canB = (t, k) => dev(t).b[k] < Math.min(5, t.level + 1);
const cost = c => Object.entries(c).map(([k, v]) => `${RES_ICON[k]}${fmt(v)}`).join(" ");
const pay = (t, c, local) => { if (local) { const s = t.stock || (t.stock = {}); if (!Object.entries(c).every(([k, v]) => (s[k] || 0) >= v)) return false; for (const [k, v] of Object.entries(c)) s[k] -= v; return true; } return spend(c); };

SOC.cityUp = (id, local) => { const t = getTerritory(id), d = dev(t); if (d.up) { toast("Travaux de croissance déjà en cours."); return; } if (t.level >= MAXLV[t.tier]) { toast("Niveau maximal pour cette taille de ville."); Sound.play("err"); return; } if (!pay(t, lvCost(t), local)) { if (!local) { toast("Ressources insuffisantes."); Sound.play("err"); } return false; } d.up = { to: t.level + 1, end: now() + 120000 * t.level }; Sound.play("ok"); toast(`🏗️ ${t.name} : croissance vers le niveau ${t.level + 1}`); if (!local) SOC.admin(id); return true; };
SOC.cityB = (id, k, local) => { const t = getTerritory(id), d = dev(t); if (d.bq) { toast("Un bâtiment est déjà en construction."); return; } if (!canB(t, k)) { toast("Niveau maximal (la ville doit grandir)."); Sound.play("err"); return; } if (!pay(t, bCost(t, k), local)) { if (!local) { toast("Ressources insuffisantes."); Sound.play("err"); } return false; } d.bq = { k, end: now() + 60000 * (d.b[k] + 1) }; Sound.play("ok"); if (!local) SOC.admin(id); return true; };

function tick(dt) { const h = dt / 3600, nw = now();
  for (const t of owned()) { const d = dev(t), s = t.stock || (t.stock = { food: 0, wood: 0, stone: 0, iron: 0, gold: 0 });
    if (d.up && nw >= d.up.end) { t.level = d.up.to; d.up = null; addNews(`🏙️ ${t.name} grandit : niveau ${t.level} !`, "me"); toast(`🏙️ ${t.name} passe au niveau ${t.level} !`); Sound.play("ok"); recomputeInfluence(); }
    if (d.bq && nw >= d.bq.end) { d.b[d.bq.k]++; if (d.bq.k === "walls") t.fortification = Math.min(t.tier === "pv" ? 5 : 8, (t.fortification || 0) + 1); toast(`${BLD[d.bq.k][0]} niveau ${d.b[d.bq.k]} à ${t.name}`); d.bq = null; }
    // population & bonheur
    const cap = popCap(t), hasFood = (s.food || 0) > d.pop * 0.02 * h || state.player.food > 200; d.pop = Math.max(20, d.pop + (d.pop < cap && hasFood && d.happy > 35 ? 1 : d.pop > cap ? -1 : 0) * dt * 0.05 * (0.5 + d.happy / 100)); s.food = Math.max(0, (s.food || 0) - d.pop * 0.02 * h);
    const target = 75 - (t.tax - 4) * 7 + (t.gov ? (t.gov.loy - 50) * 0.3 : -10) + d.b.market * 2 + (hasFood ? 0 : -25); d.happy += (Math.max(0, Math.min(100, target)) - d.happy) * Math.min(1, dt / 300);
    // production des bâtiments (stock local) + effet de la population sur l'or
    const prod = d.happy / 100; s.gold = (s.gold || 0) + d.pop * t.tax * 0.0045 * h * (1 + d.b.market * 0.1) * prod; s[t.resource] = (s[t.resource] || 0) + d.b.farm * 8 * h * prod; s.food = (s.food || 0) + d.b.farm * (30 + 10 * t.level) * h; s.stone = (s.stone || 0) + d.b.workshop * (10 + 3 * t.level) * h; s.iron = (s.iron || 0) + d.b.workshop * (6 + 2 * t.level) * h; s.wood = (s.wood || 0) + (6 + 2 * t.level) * h;
    d.acc += dt; if (d.b.barracks && d.acc >= 300) { d.acc = 0; t.garrison.fantassins = (t.garrison.fantassins || 0) + d.b.barracks; }
    if (d.happy < 20 && t.gov) t.gov.loy = Math.max(0, t.gov.loy - 0.5 * h * 60);
    // gestion automatique par le gouverneur (économie / travaux publics)
    if (t.governor && t.gov && (t.gov.order === "econ" || t.gov.order === "works") && nw - (d.auto || 0) > 240000) { d.auto = nw; const comp = Math.max(0.3, Math.min(2.2, heroAttrs(heroFull(t.governor)).politics / 90)); if (Math.random() < Math.min(0.9, comp * 0.5)) { const order = ["farm", "market", "walls", "barracks", "workshop"].filter(k => canB(t, k)).sort((a, b) => d.b[a] - d.b[b]); if (!d.bq && order.length && SOC.cityB(t.id, order[0], true)) addNews(`🏗️ Le gouverneur de ${t.name} lance : ${BLD[order[0]][0]}.`, "me"); else if (!d.up && d.b.farm + d.b.market + d.b.barracks + d.b.walls + d.b.workshop >= t.level * 2 && SOC.cityUp(t.id, true)) addNews(`🏙️ Le gouverneur de ${t.name} lance la croissance de la ville.`, "me"); } }
  } }
setInterval(() => { try { if (state && state.setup) tick(5); } catch (e) { console.error(e); } }, 5000);

/* ---------- carte de développement dans la page d'administration ---------- */
const _adm = SOC.admin; SOC.admin = id => { _adm(id); const root = $("modalContent"), t = getTerritory(id); if (!root || !t || t.owner !== "player") return; const d = dev(t), cap = popCap(t), lv = MAXLV[t.tier];
  const box = document.createElement("div"); box.className = "card"; const hap = d.happy >= 70 ? "😄" : d.happy >= 45 ? "🙂" : d.happy >= 25 ? "😟" : "😡";
  box.innerHTML = `<b>🏙️ Développement de la ville</b><small>Niveau ${t.level}/${lv} · 👥 ${fmt(Math.round(d.pop))}/${fmt(cap)} habitants · ${hap} bonheur ${Math.round(d.happy)} %</small><i class="bar"><u style="width:${d.happy}%"></u></i>
  <div class="row"><div class="grow"><b>⬆️ Faire grandir la ville</b><small>${d.up ? `Croissance en cours : niveau ${d.up.to} dans ${fmtDuration(Math.max(0, (d.up.end - now()) / 1000))}` : t.level >= lv ? "Niveau maximal atteint" : "Coût : " + cost(lvCost(t)) + " · +production, +population, +défense"}</small></div><button class="button small primary" data-act="soc:cityUp:${id}" ${d.up || t.level >= lv ? "disabled" : ""}>Grandir</button></div>
  ${Object.entries(BLD).map(([k, b]) => `<div class="row"><div class="grow"><b>${b[0]} · niv.${d.b[k]}/${Math.min(5, t.level + 1)}</b><small>${b[1]}${d.bq && d.bq.k === k ? ` · ⏳ ${fmtDuration(Math.max(0, (d.bq.end - now()) / 1000))}` : canB(t, k) ? " · " + cost(bCost(t, k)) : " · niveau max (fais grandir la ville)"}</small></div><button class="button small" data-act="soc:cityB:${id}:${k}" ${d.bq || !canB(t, k) ? "disabled" : ""}>＋</button></div>`).join("")}
  <small>💡 Avec un gouverneur compétent et l'ordre « économie » ou « travaux publics », la ville investit seule son stock local dans ses bâtiments.</small>`;
  const cards = root.querySelectorAll(".card"); const ref = cards[2] || cards[cards.length - 1]; if (ref && ref.parentNode) ref.parentNode.insertBefore(box, ref.nextSibling);
  root.querySelectorAll("[data-act]").forEach(el => { el.onclick = e => { e.stopPropagation(); Sound.play("click"); const [a, ...r] = el.dataset.act.split(":"); ACTIONS[a] && ACTIONS[a](...r); }; }); };
/* niveau + habitants dans la liste « Mes villes » */
const _c = SOC.cities; SOC.cities = () => { _c(); const root = $("modalContent"); if (!root) return; owned().forEach(t => { const d = dev(t), b = root.querySelector(`[data-act="soc:admin:${t.id}"]`); if (b) { const s = b.parentNode.querySelector("small"); if (s) s.innerHTML += ` · 👥 ${fmt(Math.round(d.pop))} · ${d.happy >= 45 ? "🙂" : "😟"}${d.up ? " · 🏗️" : ""}`; } }); };
})();
