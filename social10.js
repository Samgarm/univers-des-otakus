"use strict";
/* LYON : L'ÉVEIL v16 — images du jeu (bâtiments, sol, carte, héros, écran-titre) + 18 grandes alliances en guerre. */
(function () {
const IMG = {}, SRC = { fort: "img/fort.webp", senate: "img/senate.webp", villa: "img/villa.webp", tavern: "img/tavern.webp", forge: "img/forge.webp", camp: "img/camp.webp", tile: "img/tile.jpg", map: "img/map.jpg", hero: "img/hero_roly.webp", fire: "img/fire.jpg", splash: "img/splash.jpg" };
let terrainDone = false;
for (const [k, u] of Object.entries(SRC)) { const im = new Image(); im.onload = () => { IMG[k] = im; try { if (typeof City !== "undefined") City.bgs = {}; } catch (e) { } }; im.src = u; }
window.IMG10 = IMG;
const ok = k => IMG[k] && IMG[k].complete && IMG[k].naturalWidth;

/* ---------- bâtiments de la ville ---------- */
const SPR = { senate: ["senate", 168, 0.72], barracks: ["fort", 150, 0.68], tavern: ["tavern", 150, 0.7], forge: ["forge", 125, 0.7], market: ["villa", 150, 0.7], hospital: ["camp", 128, 0.7] };
for (const [type, [key, w0, ay]] of Object.entries(SPR)) { const orig = City.defs[type]; if (!orig) continue;
  City.defs[type] = function (c, x, y, s, t, L) { if (!ok(key)) return orig.call(this, c, x, y, s, t, L); const im = IMG[key], W = w0 * s, H = W * im.naturalHeight / im.naturalWidth, bob = type === "forge" ? 0 : 0;
    c.save(); c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(x + 4, y + 8, W * 0.38, W * 0.1, 0, 0, 6.3); c.fill(); c.drawImage(im, x - W / 2, y - H * ay + 10, W, H); c.restore();
    if (type === "forge" && Math.random() < 0.15) { /* étincelles */ c.fillStyle = "rgba(255,170,60,.9)"; c.fillRect(x - W * 0.2 + Math.random() * 6, y - H * 0.15 - Math.random() * 14, 2, 2); }
    return { x0: x - W / 2 + 12, x1: x + W / 2 - 12, y0: y - H * ay + 14, y1: y + H * (1 - ay) }; }; }
/* sol pavé de la ville */
const _rb = City.renderBg; City.renderBg = function (mode) { const c = _rb.call(this, mode); try { if (mode === "city" && ok("tile")) { const g = c.getContext("2d"), im = IMG.tile, S = 330 * 2; g.save(); g.globalAlpha = 0.9; for (let y = 0; y < c.height + S; y += S - 2) for (let x = 0; x < c.width + S; x += S - 2) g.drawImage(im, x, y, S, S); g.restore(); const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, "rgba(20,30,20,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); } } catch (e) { } return c; };
/* relief réaliste sur la carte du monde */
const tTimer = setInterval(() => { try { if (terrainDone) return clearInterval(tTimer); if (!ok("map") || typeof World === "undefined" || !World.bg) return; const g = World.bg.getContext("2d"), k = World.bg.width / WORLD.w, T = 1500 * k; g.save(); g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.5; for (let y = 0; y < World.bg.height + T; y += T - 1) for (let x = 0; x < World.bg.width + T; x += T - 1) g.drawImage(IMG.map, x, y, T, T); g.restore(); terrainDone = true; } catch (e) { } }, 600);
/* héros Roly Lyon : portrait illustré */
const _hp = heroPortrait; heroPortrait = function (h, small) { const html = _hp(h, small); if (h && h.id === "roly" && ok("hero")) return html.replace(`<span>${h.icon}</span>`, `<span class="himg" style="background-image:url(${SRC.hero})"></span>`); return html; };
/* forts d'alliance dessinés sur la carte */
const _l = SOC8.lines; SOC8.lines = function (ctx, t, z) { _l.call(this, ctx, t, z); if (!ok("fort") || z < 0.25 || !state || !state.setup) return; const s = Math.max(1, 0.5 / z), W = 96 * s, im = IMG.fort, H = W * im.naturalHeight / im.naturalWidth, put = p => { ctx.save(); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(p.x + 40 * s, p.y + 22, W * 0.4, W * 0.1, 0, 0, 6.3); ctx.fill(); ctx.drawImage(im, p.x + 40 * s - W / 2, p.y + 26 - H, W, H); ctx.restore(); };
  try { for (const a of SOC9.dAI()) if (a.leader && !a.vpowOnly) put(SOC8.posOf(a.leader)); const m = SOCI.dip().alliance; if (m && !m.ai) { const c = getTerritory("capital"); put({ x: c.x - 130, y: c.y + 20 }); } } catch (e) { } };
/* bannière de feu dans la forge */
const _ob = typeof openBuilding === "function" ? openBuilding : null; if (_ob) openBuilding = function (id) { _ob(id); try { const p = state.plots.find(q => q.id === id); if (p && p.type === "forge" && ok("fire")) { const r = $("modalContent"); if (r && !r.querySelector(".fireBan")) { const d = document.createElement("div"); d.className = "fireBan"; d.style.backgroundImage = `url(${SRC.fire})`; r.insertBefore(d, r.children[1] || null); } } } catch (e) { } };

/* ---------- écran-titre ---------- */
function splash() { if (sessionStorage.getItem("splashSeen")) return; sessionStorage.setItem("splashSeen", 1); const d = document.createElement("div"); d.id = "splash"; d.innerHTML = `<div class="sp-tap">Touche pour commencer</div>`; d.style.backgroundImage = `url(${SRC.splash})`; document.body.appendChild(d); const go = () => { d.classList.add("out"); setTimeout(() => d.remove(), 700); }; d.onclick = go; setTimeout(go, 2600); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", splash); else splash();

/* ---------- 18 grandes alliances ---------- */
const BIG = [["Légion d'Airain", "AIR", "guerre", "⚔️"], ["Maison du Dragon", "DRA", "guerre", "🐉"], ["Ordre des Loups Gris", "LOU", "pillage", "🐺"], ["Couronne d'Or", "COU", "commerce", "👑"], ["Fraternité du Lion", "LIO", "ordre", "🦁"], ["Garde Écarlate", "ECA", "guerre", "🔥"], ["Concile des Sages", "SAG", "foi", "📖"], ["Marée Noire", "MAN", "pillage", "🌊"], ["Les Aigles de Fer", "AFE", "guerre", "🦅"], ["Hanse du Nord", "NOR", "commerce", "❄️"], ["Croisés de l'Aube", "CRO", "foi", "✝️"], ["Sentinelles du Roc", "ROC", "ordre", "🏔️"], ["Les Chacals", "CHA", "pillage", "🦊"], ["Armée du Phénix", "PHE", "guerre", "🪶"], ["Cercle des Rois", "ROI", "ordre", "♟️"], ["Horde des Steppes", "STE", "guerre", "🐎"], ["Compagnie des Lames", "LAM", "pillage", "🗡️"], ["Sanctuaire Doré", "SAN", "foi", "☀️"]];
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function ensureBig() { const L = SOC9.dAI(), have = L.filter(a => a.vpowOnly).length; if (have < BIG.length) { BIG.forEach(([n, tg, doc, emb], i) => { if (L.some(a => a.tag === tg)) return; const h = hash(tg); L.push({ id: "big" + tg, name: n, tag: tg, leader: null, members: [], vpowOnly: true, vmem: 7 + (h % 14), vpow: 14000 + (h % 9) * 5500 + i * 900, emb, col: ["#d14b4b", "#5aa0e0", "#e0b030", "#7bc96f", "#b57be0", "#e07b3a", "#3fc9c0", "#c0c0c0", "#e05fa0"][h % 9], doc, fort: { lv: 3 + (h % 5) }, war: null, created: Date.now() }); }); }
  for (const a of L) { if (!a.vpow) a.vpow = 12000 + (hash(a.tag || a.id) % 6) * 4000; } }
const _aw = SOC.allWorld; SOC.allWorld = function () { ensureBig(); SOC9.ensureAI(); _aw(); };
const _tk = SOC9.tick9; setInterval(() => { try { if (state && state.setup) ensureBig(); } catch (e) { } }, 20000);
setTimeout(() => { try { if (state && state.setup) ensureBig(); } catch (e) { } }, 2500);
/* l'alliance du joueur est classée dans le même tableau : évite les « Rejoindre » sur les alliances virtuelles */
const _wrapSheet = sheet; // (ranking buttons already hidden for the player's own alliance)
})();
