"use strict";
/* =========================================================
   CARTE DU ROYAUME (réaliste, combats sur la carte) + VILLE
   ========================================================= */
function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hashStr(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }
function dayLight() { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return clampN(0.5 + 0.5 * Math.sin((h - 6) / 24 * Math.PI * 2) * 1.4, 0, 1); }
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
function fmtDuration(sec) {
  sec = Math.max(0, Math.ceil(sec)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h} h ${String(m).padStart(2, "0")}` : m ? `${m} min ${String(s).padStart(2, "0")}` : `${s} s`;
}


/* =========================================================
   OUTILS DE DESSIN PSEUDO-3D (volumes ombrés, lumière en haut à gauche)
   ========================================================= */
const G3 = {
  poly(ctx, pts, fill, stroke, lw) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } },
  lg(ctx, x0, y0, x1, y1, a, b) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; },
  /* volume : centre du sol (x,y), demi-largeur w, demi-profondeur d, hauteur h */
  box(ctx, x, y, w, d, h, c, rf) {
    const L = shade(c, 28), R = shade(c, -42), T = shade(c, 52), P = this.poly;
    P(ctx, [[x - w, y - h], [x, y - h + d], [x, y + d], [x - w, y]], this.lg(ctx, x - w, 0, x, 0, L, shade(c, 6)), "rgba(0,0,0,.28)", 0.8);
    P(ctx, [[x + w, y - h], [x, y - h + d], [x, y + d], [x + w, y]], this.lg(ctx, x, 0, x + w, 0, shade(c, -20), R), "rgba(0,0,0,.3)", 0.8);
    if (!rf) P(ctx, [[x, y - h - d], [x + w, y - h], [x, y - h + d], [x - w, y - h]], T, "rgba(0,0,0,.2)", 0.8);
  },
  /* toit à deux pans visibles */
  roof(ctx, x, y, w, d, h, rh, c) { const ov = w * 0.13, P = this.poly, A = [x, y - h - rh]; P(ctx, [[x - w - ov, y - h], [x, y - h + d + ov], A], this.lg(ctx, x - w, 0, x, 0, shade(c, 38), c), "rgba(0,0,0,.35)", 0.8); P(ctx, [[x + w + ov, y - h], [x, y - h + d + ov], A], this.lg(ctx, x, 0, x + w, 0, shade(c, -28), shade(c, -62)), "rgba(0,0,0,.4)", 0.8); ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - w - ov, y - h); ctx.lineTo(A[0], A[1]); ctx.lineTo(x, y - h + d + ov); ctx.stroke(); },
  tower(ctx, x, y, r, h, roofCol, body = "#d8cfb4") {
    ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(x + r * 0.5, y + 2, r * 1.5, r * 0.55, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = this.lg(ctx, x - r, 0, x + r, 0, shade(body, 34), shade(body, -48)); ctx.beginPath(); ctx.moveTo(x - r, y - h); ctx.lineTo(x - r, y); ctx.ellipse(x, y, r, r * 0.42, 0, Math.PI, 0, true); ctx.lineTo(x + r, y - h); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = 0.7; for (let k = 1; k < h / 7; k++) { ctx.beginPath(); ctx.ellipse(x, y - k * 7, r, r * 0.42, 0, 0, Math.PI); ctx.stroke(); }
    ctx.fillStyle = "#1c1a24"; ctx.fillRect(x - r * 0.18, y - h * 0.62, r * 0.36, r * 0.7);
    if (roofCol) { ctx.fillStyle = this.lg(ctx, x - r, 0, x + r, 0, shade(roofCol, 40), shade(roofCol, -50)); ctx.beginPath(); ctx.moveTo(x - r - 3, y - h + 1); ctx.lineTo(x, y - h - r * 2.1); ctx.lineTo(x + r + 3, y - h + 1); ctx.ellipse(x, y - h + 1, r + 3, (r + 3) * 0.42, 0, 0, Math.PI); ctx.fill(); }
    else { ctx.fillStyle = shade(body, 10); ctx.beginPath(); ctx.ellipse(x, y - h, r, r * 0.42, 0, 0, 6.3); ctx.fill(); for (let k = 0; k < 6; k++) { const a = k * 1.047; ctx.fillStyle = shade(body, 20); ctx.fillRect(x + Math.cos(a) * r * 0.85 - 1.5, y - h + Math.sin(a) * r * 0.36 - 4, 3, 4); } }
  },
  wall(ctx, ax, ay, bx, by, h, litSide, merlon = true) {
    const base = litSide ? "#ece3c9" : "#b9ad8b", P = this.poly; P(ctx, [[ax, ay - h], [bx, by - h], [bx, by], [ax, ay]], this.lg(ctx, ax, ay - h, ax, ay, shade(base, 18), shade(base, -22)), "rgba(0,0,0,.3)", 0.8);
    ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 0.7; const n = Math.max(1, Math.floor(h / 7)); for (let k = 1; k < n; k++) { ctx.beginPath(); ctx.moveTo(ax, ay - k * 7); ctx.lineTo(bx, by - k * 7); ctx.stroke(); }
    if (merlon) { const len = Math.hypot(bx - ax, by - ay), m = Math.max(2, Math.floor(len / 10)); for (let k = 0; k < m; k++) { const u = (k + 0.25) / m, v = (k + 0.7) / m, x0 = ax + (bx - ax) * u, y0 = ay + (by - ay) * u - h, x1 = ax + (bx - ax) * v, y1 = ay + (by - ay) * v - h; P(ctx, [[x0, y0], [x1, y1], [x1, y1 - 5], [x0, y0 - 5]], shade(base, litSide ? 10 : -6), "rgba(0,0,0,.25)", 0.6); } }
  },
  shadow(ctx, x, y, rx, ry) { ctx.fillStyle = "rgba(0,0,0,.26)"; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.3); ctx.fill(); },
  tree(ctx, x, y, s, k, t, sway = true) {
    const sw = sway ? Math.sin(t * 1.4 + x * 0.05) * 0.8 * s : 0; this.shadow(ctx, x + 4 * s, y + 6 * s, 9 * s, 3 * s);
    if (k === 3) { ctx.strokeStyle = "#2a2220"; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(x, y + 6 * s); ctx.lineTo(x, y - 12 * s); ctx.moveTo(x, y - 6 * s); ctx.lineTo(x + 6 * s, y - 13 * s); ctx.moveTo(x, y - 3 * s); ctx.lineTo(x - 5 * s, y - 10 * s); ctx.stroke(); return; }
    ctx.fillStyle = "#4a3320"; ctx.fillRect(x - 1.5 * s, y - 2 * s, 3 * s, 8 * s);
    const cols = k === 1 ? ["#7a8a2e", "#a5b23e"] : k === 2 ? ["#17432a", "#2c7a46"] : ["#1d4a27", "#349044"];
    for (let i = 0; i < 3; i++) { const yy = y - 18 * s + i * 6.4 * s, hw = (10.5 - i * 1.4) * s; ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.moveTo(x + sw * (3 - i) * 0.4, yy); ctx.lineTo(x + hw, yy + 11 * s); ctx.lineTo(x - hw, yy + 11 * s); ctx.fill(); ctx.fillStyle = cols[1]; ctx.beginPath(); ctx.moveTo(x + sw * (3 - i) * 0.4, yy); ctx.lineTo(x + hw * 0.1, yy + 11 * s); ctx.lineTo(x - hw, yy + 11 * s); ctx.fill(); }
  },
  mountain(ctx, x, y, h, ash) {
    this.shadow(ctx, x + h * 0.25, y + 2, h * 1.05, h * 0.26); const a = ash ? ["#4a3f3a", "#6a5a52", "#8a3a1a"] : ["#6d6862", "#9a948b", "#f4f4f4"];
    ctx.fillStyle = a[0]; ctx.beginPath(); ctx.moveTo(x - h * 0.2, y - h); ctx.lineTo(x + h * 0.95, y); ctx.lineTo(x - h * 0.95, y); ctx.fill(); ctx.fillStyle = a[1]; ctx.beginPath(); ctx.moveTo(x - h * 0.2, y - h); ctx.lineTo(x + h * 0.95, y); ctx.lineTo(x + h * 0.05, y); ctx.fill();
    ctx.fillStyle = a[2]; ctx.beginPath(); ctx.moveTo(x - h * 0.2, y - h); ctx.lineTo(x + h * 0.08, y - h * 0.68); ctx.lineTo(x - h * 0.1, y - h * 0.72); ctx.lineTo(x - h * 0.3, y - h * 0.66); ctx.lineTo(x - h * 0.42, y - h * 0.7); ctx.fill();
  },
  /* drapeau ondulant avec motif du joueur */
  flag(ctx, x, y, f, t, w = 20, h = 13, pole = 22) {
    ctx.strokeStyle = "#e9e9e9"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - pole); ctx.stroke(); ctx.fillStyle = "#f1c40f"; ctx.beginPath(); ctx.arc(x, y - pole, 1.8, 0, 6.3); ctx.fill();
    const top = y - pole + 1, wv = i => Math.sin(t * 5 + i * 0.7) * 1.6 * (i / 8);
    ctx.save(); ctx.beginPath(); ctx.moveTo(x, top); for (let i = 0; i <= 8; i++) ctx.lineTo(x + i * w / 8, top + wv(i)); for (let i = 8; i >= 0; i--) ctx.lineTo(x + i * w / 8, top + h + wv(i)); ctx.closePath(); ctx.clip();
    const c1 = f.c1, c2 = f.c2 || "#fff"; ctx.fillStyle = c1; ctx.fillRect(x, top - 3, w, h + 6);
    if (f.pattern === "split") { ctx.fillStyle = c2; ctx.fillRect(x, top + h / 2, w, h); } else if (f.pattern === "stripes") { ctx.fillStyle = c2; ctx.fillRect(x, top + h * 0.33, w, h * 0.34); } else if (f.pattern === "cross") { ctx.fillStyle = c2; ctx.fillRect(x + w * 0.3, top - 3, w * 0.2, h + 6); ctx.fillRect(x, top + h * 0.4, w, h * 0.22); }
    const sh = ctx.createLinearGradient(x, 0, x + w, 0); sh.addColorStop(0, "rgba(255,255,255,.25)"); sh.addColorStop(1, "rgba(0,0,0,.28)"); ctx.fillStyle = sh; ctx.fillRect(x, top - 3, w, h + 6); ctx.restore();
    if (f.emblem && w >= 14) { ctx.font = `${Math.round(h * 0.78)}px ${EMOJI_FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(f.emblem, x + w * 0.55, top + h * 0.55 + wv(4)); }
  }
};
function ownerStyle(tt) {
  if (tt.owner === "player") return { flag: state.player.flag, col: state.player.flag.c1, roof: "#2f64b8", name: "player" };
  const lord = tt.owner.startsWith("lord:") ? LORDS.find(l => "lord:" + l.id === tt.owner) : null;
  if (lord) return { flag: { pattern: "plain", c1: lord.color, c2: "#fff", emblem: lord.icon }, col: lord.color, roof: lord.color, lord };
  if (tt.owner === "ai") return { flag: { pattern: "cross", c1: "#5b3a8c", c2: "#d6b45a", emblem: "" }, col: "#8d62c9", roof: "#5b3a8c" };
  if (tt.owner === "rival") return { flag: { pattern: "stripes", c1: "#e0a437", c2: "#8a5a1a", emblem: "" }, col: "#e0a437", roof: "#c8412f" };
  return { flag: null, col: "#8c9096", roof: "#7a6a55" };
}

/* ---------- soldats en marche (utilisent le même rendu que la bataille) ---------- */
function drawArmy(ctx, x, y, col, troops, dir, t, sc = 0.6, heroIcon) {
  const kinds = Object.entries(troops || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 4), total = kinds.reduce((s, [, v]) => s + v, 0), n = clampN(3 + Math.floor(total / 35), 3, 12), fk = { col };
  const list = []; kinds.forEach(([k, v]) => { const c = Math.max(1, Math.round(n * v / Math.max(1, total))); for (let i = 0; i < c; i++) list.push(k); }); if (!list.length) list.push("fantassins");
  const cols = 3; ctx.save(); ctx.translate(x, y);
  list.slice(0, 12).forEach((k, i) => { const cx = (i % cols - 1) * 13 * sc * 1.3 - Math.floor(i / cols) * dir * 11 * sc, cy = Math.floor(i / cols) * 5 * sc; Tactical.drawUnit(ctx, cx, cy, fk, k, t + i * 0.4, sc, 0, dir, true); });
  ctx.strokeStyle = "#e0e0e0"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -44); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -44); for (let i = 0; i <= 6; i++) ctx.lineTo(dir * i * 2.6, -44 + Math.sin(t * 6 + i) * 1.6); for (let i = 6; i >= 0; i--) ctx.lineTo(dir * i * 2.6, -35 + Math.sin(t * 6 + i) * 1.6); ctx.fill();
  if (heroIcon) { ctx.fillStyle = "rgba(10,10,20,.88)"; ctx.beginPath(); ctx.arc(0, -56, 10, 0, 6.3); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); ctx.font = `12px ${EMOJI_FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff"; ctx.fillText(heroIcon, 0, -55); }
  ctx.restore();
}

/* =========================================================
   CARTE DU MONDE : 4 territoires (futurs serveurs), reliefs, rivières, frontières
   ========================================================= */
const BIOMES = [
  { g: ["#6fa83f", "#80b34c"], tree: 0, name: "plaines" }, { g: ["#b3a94c", "#c4b95c"], tree: 1, name: "savane" },
  { g: ["#4f8f3a", "#5f9f45"], tree: 2, name: "forêt" }, { g: ["#7b6b5b", "#8a7966"], tree: 3, name: "cendres", ash: true }
];
const World = {
  canvas: null, ctx: null, bg: null, cam: { x: 1000, y: 700, z: 0.6 }, goal: null, minZ: 0.15, edges: [], clouds: [], birds: [], ambient: [],
  pointers: new Map(), dragMoved: false, lastPinch: 0, spawnT: 0, W: 0, H: 0, started: false, hits: [], fx: null, rivers: [], lakes: [], trees: [], rocks: [], mounts: [], BS: 0.5, ready: false,

  init() {
    this.canvas = document.getElementById("worldCanvas"); if (!this.canvas) return; this.ctx = this.canvas.getContext("2d");
    this.buildEdges(); this.buildDecor(); this.renderBackground();
    const r = seeded(7);
    for (let i = 0; i < 16; i++) this.clouds.push({ x: r() * WORLD.w, y: r() * WORLD.h, s: 0.8 + r() * 1.4, v: 5 + r() * 8 });
    for (let i = 0; i < 22; i++) this.birds.push({ x: r() * WORLD.w, y: r() * WORLD.h, a: r() * 6.28, v: 24 + r() * 20 });
    const c = this.canvas;
    c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); this.pointers.set(e.pointerId, { x: e.offsetX, y: e.offsetY, sx: e.offsetX, sy: e.offsetY }); this.dragMoved = false; this.goal = null; });
    c.addEventListener("pointermove", e => this.onMove(e));
    const up = e => { const p = this.pointers.get(e.pointerId); if (p && !this.dragMoved && this.pointers.size === 1) this.onTap(e.offsetX, e.offsetY); this.pointers.delete(e.pointerId); this.lastPinch = 0; };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("wheel", e => { e.preventDefault(); this.goal = null; this.zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    window.addEventListener("resize", () => this.resize()); this.resize();
  },
  resize() {
    if (!this.canvas) return; const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1); this.canvas.width = w * dpr; this.canvas.height = h * dpr; this.dpr = dpr; this.W = w; this.H = h;
    this.minZ = Math.max(w / 2700, h / 1900);
    if (!this.started && state) { this.cam.z = Math.max(this.minZ, 0.9); this.started = true; this.focus("capital", 0.9); }
    this.clampCam();
  },
  clampCam() { const c = this.cam; c.z = clampN(c.z, this.minZ, 3.4); const vw = this.W / c.z, vh = this.H / c.z; c.x = clampN(c.x, vw / 2, Math.max(vw / 2, WORLD.w - vw / 2)); c.y = clampN(c.y, vh / 2, Math.max(vh / 2, WORLD.h - vh / 2)); },
  zoomAt(sx, sy, f) { const b = this.toWorld(sx, sy); this.cam.z *= f; this.clampCam(); const a = this.toWorld(sx, sy); this.cam.x += b.x - a.x; this.cam.y += b.y - a.y; this.clampCam(); },
  zoomBy(f) { this.goal = null; this.zoomAt(this.W / 2, this.H / 2, f); },
  focusXY(x, y, z) { this.goal = { x, y, z: z || this.cam.z }; },
  focus(id, z) { const p = targetPos("city", id); if (p) { this.cam.x = p.x; this.cam.y = p.y; if (z) this.cam.z = Math.max(this.minZ, z); this.clampCam(); } },
  focusRegion(i) { const R = REGIONS[i]; this.focusXY(R.ox + 1000, R.oy + 700, Math.max(this.minZ, this.W / 2100)); },
  toWorld(sx, sy) { return { x: (sx - this.W / 2) / this.cam.z + this.cam.x, y: (sy - this.H / 2) / this.cam.z + this.cam.y }; },
  onMove(e) {
    const p = this.pointers.get(e.pointerId); if (!p) return; const nx = e.offsetX, ny = e.offsetY;
    if (this.pointers.size === 1) { const dx = nx - p.x, dy = ny - p.y; if (Math.abs(nx - p.sx) + Math.abs(ny - p.sy) > 8) this.dragMoved = true; if (this.dragMoved) { this.cam.x -= dx / this.cam.z; this.cam.y -= dy / this.cam.z; this.clampCam(); } }
    else if (this.pointers.size === 2) { this.dragMoved = true; p.x = nx; p.y = ny; const [a, b] = [...this.pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (this.lastPinch) this.zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / this.lastPinch); this.lastPinch = d; }
    p.x = nx; p.y = ny;
  },
  onTap(sx, sy) {
    if (fxBusy()) return; const w = this.toWorld(sx, sy); let best = null, bd = 1e9;
    for (const h of this.hits) { const d = Math.hypot(h.x - w.x, h.y - w.y); if (d < h.r + 14 / this.cam.z && d < bd) { bd = d; best = h; } }
    if (best) { Sound.play("click"); openTarget(best.kind, best.id); }
  },

  /* routes : chaque ville rejoint ses voisines du même territoire */
  buildEdges() {
    const T = TERRITORY_SEED, set = new Set(), edges = [];
    const add = (a, b) => { const k = [a.id, b.id].sort().join("|"); if (a.id !== b.id && !set.has(k)) { set.add(k); edges.push([a.id, b.id]); } };
    for (const t of T) { T.filter(o => o !== t && o.region === t.region).sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y)).slice(0, t.id === "capital" ? 5 : t.tier === "tgv" ? 4 : 2).forEach(n => add(t, n)); }
    for (const [a, b] of [["port", "port_r1"], ["sud", "sud_r2"], ["port_r1", "port_r3"], ["sud_r2", "sud_r3"], ["cristal", "cristal_r1"]]) { const A = T.find(x => x.id === a), B = T.find(x => x.id === b); if (A && B) add(A, B); }
    this.edges = edges;
  },
  seedPos(id) { return TERRITORY_SEED.find(x => x.id === id); },
  ctrl(a, b) { const A = this.seedPos(a), B = this.seedPos(b), r = seeded(hashStr([a, b].sort().join("|"))); const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, off = (r() - 0.5) * Math.min(160, len * 0.3); return { x: mx - dy / len * off, y: my + dx / len * off }; },
  pointOn(a, b, u) { const A = this.seedPos(a), B = this.seedPos(b), C = this.ctrl(a, b), k = 1 - u; return { x: k * k * A.x + 2 * k * u * C.x + u * u * B.x, y: k * k * A.y + 2 * k * u * C.y + u * u * B.y }; },
  nearRiver(x, y, d) { return this.rivers.some(rv => rv.pts.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < (d + rv.w) ** 2)); },

  /* décor généré une fois (graine fixe) : rivières, lacs, forêts, montagnes de frontière */
  buildDecor() {
    const r = seeded(99), T = TERRITORY_SEED;
    for (const R of REGIONS) {
      let x = R.ox + 300 + r() * 1400; const pts = []; const cp = []; for (let i = 0; i < 4; i++) { cp.push([x, R.oy + i * 330 - 40]); x = clampN(x + (r() - 0.5) * 520, R.ox + 160, R.ox + 1840); } cp.push([x, R.oy + 1440]);
      for (let i = 0; i < cp.length - 1; i++) for (let u = 0; u < 1; u += 0.06) { const a = cp[i], b = cp[i + 1], m = u * u * (3 - 2 * u); pts.push({ x: a[0] + (b[0] - a[0]) * m + Math.sin(u * 6 + i) * 14, y: a[1] + (b[1] - a[1]) * u }); }
      this.rivers.push({ pts, w: 11 + r() * 5, reg: R.id });
      for (let k = 0; k < 2; k++) this.lakes.push({ x: R.ox + 200 + r() * 1600, y: R.oy + 200 + r() * 1000, rx: 55 + r() * 60, ry: 30 + r() * 30, reg: R.id });
    }
    const free = (x, y, d) => !T.some(t => (t.x - x) ** 2 + (t.y - y) ** 2 < d * d) && !this.nearRiver(x, y, 16) && !this.lakes.some(l => ((l.x - x) / (l.rx + 14)) ** 2 + ((l.y - y) / (l.ry + 14)) ** 2 < 1);
    for (const R of REGIONS) {
      const B = BIOMES[R.id], dens = [1, 0.45, 1.5, 0.7][R.id];
      for (let f = 0; f < 9; f++) { const cx = R.ox + 150 + r() * 1700, cy = R.oy + 150 + r() * 1100, n = Math.round((50 + r() * 70) * dens), rad = 60 + r() * 80; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * rad, x = cx + Math.cos(a) * d * 1.5, y = cy + Math.sin(a) * d; if (x > R.ox + 40 && x < R.ox + 1960 && y > R.oy + 40 && y < R.oy + 1360 && free(x, y, 60)) this.trees.push({ x, y, s: 0.75 + r() * 0.6, k: B.tree }); } }
      for (let i = 0; i < 160 * dens; i++) { const x = R.ox + 40 + r() * 1920, y = R.oy + 40 + r() * 1320; if (free(x, y, 80)) this.trees.push({ x, y, s: 0.7 + r() * 0.5, k: B.tree }); }
      for (let i = 0; i < 70; i++) { const x = R.ox + 40 + r() * 1920, y = R.oy + 40 + r() * 1320; if (free(x, y, 50)) this.rocks.push({ x, y, s: 0.7 + r() * 0.8 }); }
      for (let i = 0; i < 9; i++) { const cx = R.ox + 200 + r() * 1600, cy = R.oy + 200 + r() * 1000; for (let k = 0; k < 6; k++) { const x = cx + (r() - 0.5) * 160, y = cy + (r() - 0.5) * 70; if (free(x, y, 90)) this.mounts.push({ x, y, h: 22 + r() * 32, ash: R.id === 3 }); } }
    }
    // chaîne de montagnes aux frontières, avec des cols (passages)
    for (let x = 30; x < WORLD.w; x += 46) { if ([500, 1100, 1500, 2700, 3300].some(p => Math.abs(x - p) < 90)) continue; this.mounts.push({ x: x + (r() - 0.5) * 14, y: 1400 + (r() - 0.5) * 30, h: 30 + r() * 24, ash: x > 2000 }); }
    for (let y = 30; y < WORLD.h; y += 46) { if ([420, 760, 1900, 2250].some(p => Math.abs(y - p) < 90)) continue; this.mounts.push({ x: 2000 + (r() - 0.5) * 30, y: y + (r() - 0.5) * 14, h: 30 + r() * 24, ash: false }); }
    this.trees.sort((a, b) => a.y - b.y); this.mounts.sort((a, b) => a.y - b.y); this.rocks.sort((a, b) => a.y - b.y);
  },
  renderBackground() {
    const S = this.BS, c = document.createElement("canvas"); c.width = WORLD.w * S; c.height = WORLD.h * S; const g = c.getContext("2d"); g.scale(S, S); const r = seeded(42);
    for (const R of REGIONS) { const B = BIOMES[R.id], gr = g.createLinearGradient(0, R.oy, 0, R.oy + 1400); gr.addColorStop(0, B.g[0]); gr.addColorStop(1, B.g[1]); g.fillStyle = gr; g.fillRect(R.ox, R.oy, 2000, 1400); }
    const strip = (x0, y0, x1, y1, w, h, ca, cb) => { const gg = g.createLinearGradient(x0, y0, x1, y1); gg.addColorStop(0, ca); gg.addColorStop(1, cb); g.fillStyle = gg; g.fillRect(Math.min(x0, x1), Math.min(y0, y1), w, h); };
    for (const [ra, rb] of [[0, 1], [2, 3]]) strip(1880, REGIONS[ra].oy, 2120, REGIONS[ra].oy, 240, 1400, BIOMES[ra].g[0], BIOMES[rb].g[0]);
    for (const [ra, rb] of [[0, 2], [1, 3]]) strip(REGIONS[ra].ox, 1320, REGIONS[ra].ox, 1480, 2000, 160, BIOMES[ra].g[1], BIOMES[rb].g[0]);
    for (let i = 0; i < 1500; i++) { const R = REGIONS[regionAt(r() * WORLD.w, r() * WORLD.h)], lite = r() < 0.5; g.fillStyle = lite ? `rgba(190,230,110,${0.05 + r() * 0.08})` : `rgba(20,50,25,${0.05 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * WORLD.w, r() * WORLD.h, 50 + r() * 160, 25 + r() * 80, r() * 3, 0, 6.3); g.fill(); }
    g.lineCap = "round"; for (let i = 0; i < 14000; i++) { const x = r() * WORLD.w, y = r() * WORLD.h, l = 5 + r() * 7, a = -Math.PI / 2 + (r() - 0.5) * 1.2; g.strokeStyle = r() < 0.5 ? "rgba(30,80,30,.35)" : "rgba(190,230,100,.3)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    // fissures de lave du territoire des cendres
    for (let i = 0; i < 40; i++) { let x = 2100 + r() * 1800, y = 1500 + r() * 1200; g.strokeStyle = "rgba(255,110,30,.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += (r() - 0.2) * 40; g.lineTo(x, y); } g.stroke(); }
    // champs de blé en Aurore
    for (let i = 0; i < 40; i++) { const x = 2100 + r() * 1700, y = 80 + r() * 1200; g.fillStyle = ["#d6c25a", "#c2a940", "#e0cf6c"][i % 3]; g.fillRect(x, y, 60 + r() * 50, 36 + r() * 24); g.strokeStyle = "rgba(90,70,20,.4)"; g.lineWidth = 1.2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x, y + k * 7); g.lineTo(x + 90, y + k * 7); g.stroke(); } }
    this.bg = c;
  },
  drawFrontiers(ctx, t) {
    ctx.save(); ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 6; ctx.strokeStyle = "rgba(255,230,160,.55)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(2000, 0); ctx.lineTo(2000, WORLD.h); ctx.moveTo(0, 1400); ctx.lineTo(WORLD.w, 1400); ctx.stroke(); ctx.restore();
  },
  drawWater(ctx, t) {
    for (const l of this.lakes) { ctx.fillStyle = "rgba(20,60,40,.5)"; ctx.beginPath(); ctx.ellipse(l.x, l.y, l.rx + 9, l.ry + 9, 0.2, 0, 6.3); ctx.fill(); const lg = ctx.createRadialGradient(l.x, l.y, 5, l.x, l.y, l.rx); lg.addColorStop(0, l.reg === 3 ? "#7a3a2a" : "#4a93c8"); lg.addColorStop(1, l.reg === 3 ? "#3a1a14" : "#2a6a9c"); ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(l.x, l.y, l.rx, l.ry, 0.2, 0, 6.3); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(l.x - 8 + k * 9 + Math.sin(t + k) * 3, l.y + k * 6 - 8, l.rx * 0.4, l.ry * 0.14, 0.2, 0, Math.PI); ctx.stroke(); } }
    for (const rv of this.rivers) { const lava = rv.reg === 3; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath(); rv.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.strokeStyle = "rgba(20,50,35,.55)"; ctx.lineWidth = rv.w + 8; ctx.stroke(); ctx.strokeStyle = lava ? "#c2410c" : "#2f6fa3"; ctx.lineWidth = rv.w; ctx.stroke(); ctx.strokeStyle = lava ? "rgba(255,210,90,.65)" : "rgba(150,210,245,.55)"; ctx.lineWidth = rv.w * 0.38; ctx.setLineDash([30, 26]); ctx.lineDashOffset = -t * 12; ctx.stroke(); ctx.setLineDash([]); }
  },
  drawRoads(ctx) {
    for (const [a, b] of this.edges) { const A = this.seedPos(a), B = this.seedPos(b), C = this.ctrl(a, b); ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(C.x, C.y, B.x, B.y); ctx.strokeStyle = "rgba(70,50,25,.45)"; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = "#cdb27a"; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = "rgba(255,240,200,.35)"; ctx.lineWidth = 2; ctx.stroke(); }
  },

  /* ---------- villes : apparence selon le TYPE (PV / GVA / TGV) et le NIVEAU ---------- */
  stageOf(tt) {
    const cap = tt.id === "capital", tier = tt.tier || "pv";
    if (cap) { const s = cityStage(state.player.buildings.senate); return s >= 4 ? "gva" : s; }
    if (tier === "pv") return tt.level >= 7 ? 3 : tt.level >= 5 ? 2 : tt.level >= 3 ? 1 : 0;
    return tier;
  },
  drawCity(ctx, tt, t, lod) {
    const cap = tt.id === "capital", own = tt.owner === "player", st = ownerStyle(tt), stage = this.stageOf(tt), tier = tt.tier || "pv", bub = isBubble(tt), claimed = tt.owner !== "neutral";
    const x = tt.x, y = tt.y; let top = 40;
    if (lod) { const R = tier === "tgv" ? 14 : tier === "gva" ? 10 : 6; ctx.fillStyle = st.col; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R * 1.6, 0, 6.3); ctx.fill(); ctx.stroke(); if (tier !== "pv") { ctx.font = `bold ${R * 1.4}px Poppins,sans-serif`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(tier === "tgv" ? "T" : "G", x, y + 1); } return 30; }
    ctx.save(); ctx.translate(x, y);
    const rnd = seeded(hashStr(tt.id)), P = G3.poly, big = typeof stage === "string";
    const W = tier === "tgv" ? 150 : tier === "gva" ? 98 : 56 + (typeof stage === "number" ? stage * 7 : 0), H = W * 0.5;
    G3.shadow(ctx, 6, 8, W * 1.08, H * 1.12);
    // sol : pelouse + cour pavée
    P(ctx, [[0, -H], [W, 0], [0, H], [-W, 0]], tier === "pv" && stage < 1 ? "#b99d62" : "#b8ad8a", "#6a5430", 2); P(ctx, [[0, -H * 0.86], [W * 0.88, 0], [0, H * 0.86], [-W * 0.88, 0]], tier === "pv" ? "#86b04e" : "#a29e82");
    if (tier !== "pv") { ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 1; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * W * 0.2, -H * 0.8 + Math.abs(k) * H * 0.18); ctx.lineTo(k * W * 0.2, H * 0.8 - Math.abs(k) * H * 0.18); ctx.stroke(); } }
    const hasWall = tier !== "pv" || stage >= 1, wh = tier === "tgv" ? 36 : tier === "gva" ? 28 : stage === 1 ? 10 : stage === 2 ? 17 : 22;
    const N = [0, -H], E = [W, 0], S = [0, H], Wp = [-W, 0];
    // murs arrière
    if (hasWall) { G3.wall(ctx, Wp[0], Wp[1], N[0], N[1], wh, false); G3.wall(ctx, N[0], N[1], E[0], E[1], wh, false); }
    else { ctx.strokeStyle = "#5b3d1c"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-W, 0); ctx.lineTo(0, -H); ctx.lineTo(W, 0); ctx.stroke(); for (let i = 0; i <= 10; i++) { const u = i / 10; for (const sg of [-1, 1]) { ctx.fillStyle = "#7a5224"; ctx.fillRect(sg * W * (1 - u) - 1.4, -H * u - 8, 2.8, 9); } } }
    if (hasWall && (tier !== "pv" || stage >= 2)) { G3.tower(ctx, N[0], N[1] + 2, tier === "tgv" ? 12 : 9, wh + 12, null); }
    // intérieur
    const inside = [];
    const nh = tier === "tgv" ? 11 : tier === "gva" ? 7 : [2, 4, 5, 7][stage] || 7, roofs = [st.roof, "#a3321f", "#8a4a2a", "#2f64b8", "#b5651d"];
    for (let i = 0; i < nh; i++) { const a = rnd() * 6.28, d = 0.22 + rnd() * 0.55, hx = Math.cos(a) * W * d * 0.82, hy = Math.sin(a) * H * d * 0.82; if (Math.abs(hx) < W * 0.2 && Math.abs(hy) < H * 0.28) continue; inside.push({ y: hy, f: () => { const hw = (tier === "pv" ? 11 : 12) + rnd() * 4, hh = 10 + rnd() * 7; G3.box(ctx, hx, hy + 6, hw, hw * 0.5, hh, rnd() < 0.5 ? "#efe6cc" : "#e3d4ac"); ctx.fillStyle = "#4a2f1b"; ctx.fillRect(hx - hw * 0.45, hy + 6 - hh * 0.4 + hw * 0.2, hw * 0.28, hh * 0.45); G3.roof(ctx, hx, hy + 6, hw, hw * 0.5, hh, 9 + hw * 0.35, i % 4 === 0 ? st.roof : roofs[1 + (i % 3)]); } }); }
    // bâtiment principal
    if (tier === "tgv") inside.push({ y: -4, f: () => { G3.box(ctx, 0, 6, 46, 23, 40, "#f1e8cf"); ctx.fillStyle = "#ffd56a"; for (let k = -2; k <= 2; k++) ctx.fillRect(k * 14 - 3, -22 + Math.abs(k) * 2, 6, 11); G3.tower(ctx, -52, 8, 11, 62, "#caa24a", "#efe5c8"); G3.tower(ctx, 52, 8, 11, 62, "#caa24a", "#efe5c8"); G3.tower(ctx, 0, -8, 16, 80, null, "#efe5c8"); const dg = ctx.createRadialGradient(-4, -108, 2, 0, -100, 24); dg.addColorStop(0, "#fff0a0"); dg.addColorStop(1, "#b8860b"); ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(0, -80, 20, 26, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#4a2f1b"; ctx.fillRect(-9, -14, 18, 20); G3.flag(ctx, 0, -106, st.flag || { pattern: "plain", c1: st.col }, t, 26, 16, 26); } });
    else if (tier === "gva" || stage === 3) inside.push({ y: -2, f: () => { const k = tier === "gva" ? 1.25 : 0.95; G3.box(ctx, 0, 4, 30 * k, 15 * k, 34 * k, "#d9d0b4"); ctx.fillStyle = "#1c1a24"; ctx.fillRect(-4 * k, -10 * k, 8 * k, 14 * k); G3.roof(ctx, 0, 4, 30 * k, 15 * k, 34 * k, 20 * k, st.roof); G3.tower(ctx, -34 * k, 8, 8 * k, 46 * k, st.roof); G3.tower(ctx, 34 * k, 8, 8 * k, 46 * k, st.roof); if (st.flag) G3.flag(ctx, 0, -34 * k - 20 * k, st.flag, t, 18, 12, 18); } });
    else if (cap || stage >= 1) inside.push({ y: 0, f: () => { const k = 0.8 + stage * 0.18; G3.box(ctx, 0, 6, 20 * k, 10 * k, 22 * k, "#f2ead2"); ctx.fillStyle = "#4a2f1b"; ctx.fillRect(-3 * k, -6, 7 * k, 11 * k); G3.roof(ctx, 0, 6, 20 * k, 10 * k, 22 * k, 16 * k, st.roof); if (st.flag) G3.flag(ctx, 0, 6 - 22 * k - 16 * k + 2, st.flag, t, 15, 10, 16); } });
    else inside.push({ y: 0, f: () => { G3.box(ctx, 0, 6, 15, 8, 14, "#f2ead2"); ctx.fillStyle = "#4a2f1b"; ctx.fillRect(-3, 0, 6, 9); G3.roof(ctx, 0, 6, 15, 8, 14, 12, st.roof); if (st.flag) G3.flag(ctx, 0, -22, st.flag, t, 14, 9, 14); } });
    inside.sort((a, b) => a.y - b.y); for (const it of inside) it.f();
    // murs avant + tours + porte
    if (hasWall) {
      G3.wall(ctx, Wp[0], Wp[1], -14, H - 7, wh, true); G3.wall(ctx, 14, H - 7, E[0], E[1], wh, false);
      // porte
      G3.tower(ctx, -16, H - 5, tier === "tgv" ? 11 : 8, wh + 8, st.roof); G3.tower(ctx, 16, H - 5, tier === "tgv" ? 11 : 8, wh + 8, st.roof); ctx.fillStyle = "#2a1a0e"; ctx.beginPath(); ctx.moveTo(-8, H - 5); ctx.lineTo(-8, H - 5 - wh * 0.6); ctx.quadraticCurveTo(0, H - 5 - wh * 0.95, 8, H - 5 - wh * 0.6); ctx.lineTo(8, H - 5); ctx.fill();
      if (tier !== "pv" || stage >= 2) { G3.tower(ctx, Wp[0], Wp[1] + 2, tier === "tgv" ? 12 : 9, wh + 12, st.roof); G3.tower(ctx, E[0], E[1] + 2, tier === "tgv" ? 12 : 9, wh + 12, st.roof); }
      if (tier === "tgv") for (const [px, py] of [[-W / 2, -H / 2], [W / 2, -H / 2], [-W / 2, H / 2], [W / 2, H / 2]]) G3.tower(ctx, px, py + 2, 9, wh + 6, st.roof);
    } else { ctx.strokeStyle = "#5b3d1c"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-W, 0); ctx.lineTo(0, H); ctx.lineTo(W, 0); ctx.stroke(); for (let i = 1; i <= 10; i++) { const u = i / 10; for (const sg of [-1, 1]) { ctx.fillStyle = "#7a5224"; ctx.fillRect(sg * W * (1 - u) - 1.4, H * u - 8, 2.8, 9); } } }
    top = wh + (tier === "tgv" ? 120 : tier === "gva" ? 70 : 40);
    // bulle de protection
    if (bub) { const R = (tier === "pv" ? 70 : 100) + (typeof stage === "number" ? stage * 4 : 0), cy = -18, dg = ctx.createRadialGradient(-R * 0.25, cy - R * 0.3, R * 0.1, 0, cy, R); dg.addColorStop(0, "rgba(220,245,255,.26)"); dg.addColorStop(0.7, "rgba(170,225,255,.16)"); dg.addColorStop(1, "rgba(235,250,255,.55)"); ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, cy, R, 0, 6.3); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1.8; ctx.stroke(); ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.2 * Math.sin(t * 2)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, cy, R * 0.84, 3.7, 4.6); ctx.stroke(); }
    ctx.restore();
    if (!claimed) { ctx.font = `20px ${EMOJI_FONT}`; ctx.textAlign = "center"; ctx.fillText("🏚️", x, y - 10); }
    if (own) for (let i = 0; i < 3; i++) { const p = ((t * 0.4 + i / 3) % 1); ctx.fillStyle = `rgba(235,235,235,${0.35 * (1 - p)})`; ctx.beginPath(); ctx.arc(x + 12 + Math.sin(p * 6 + i) * 5, y - 40 - p * 26, 2.5 + p * 5, 0, 6.3); ctx.fill(); }
    if (own) { const by = Math.sin(t * 3) * 3, py = y - top - 14 + by; ctx.fillStyle = "#2fbf4f"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, py, 8, 0, 6.3); ctx.moveTo(x - 6, py + 4); ctx.lineTo(x, py + 16); ctx.lineTo(x + 6, py + 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, py, 3, 0, 6.3); ctx.fill(); }
    // étiquette
    const label = cap ? state.player.city : (tt.town ? "Joueur " + tt.name.slice(-4) : tt.name), tag = tier === "tgv" ? "TGV" : tier === "gva" ? "GVA" : "PV";
    ctx.font = "bold 10.5px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; const ly = y + H + 16;
    ctx.lineWidth = 3.2; ctx.strokeStyle = "rgba(10,20,10,.9)"; ctx.strokeText(label, x, ly); ctx.fillStyle = own ? "#9fd0ff" : "#fff"; ctx.fillText(label, x, ly);
    const bx = x - W - 4, by2 = y - 6, lv = cap ? state.player.buildings.senate : tt.level;
    ctx.fillStyle = tier === "tgv" ? "#6a2a9a" : tier === "gva" ? "#b8281f" : "#2e7d46"; ctx.beginPath(); ctx.arc(bx, by2, 9, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#ffe2b0"; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "bold 10px Poppins, sans-serif"; ctx.textBaseline = "middle"; ctx.fillText(lv, bx, by2 + 0.5);
    if (tier !== "pv") { ctx.font = "bold 8px Poppins, sans-serif"; ctx.lineWidth = 2.5; ctx.strokeStyle = "#000"; ctx.strokeText(tag, bx, by2 + 15); ctx.fillStyle = "#ffe08a"; ctx.fillText(tag, bx, by2 + 15); }
    return top;
  },
  drawInfluence(ctx, tt, t) {
    const R = TIERS[tt.tier].radius; if (!R) return; const own = tt.owner === "player", st = ownerStyle(tt);
    ctx.save(); ctx.beginPath(); ctx.arc(tt.x, tt.y, R, 0, 6.3); ctx.fillStyle = own ? "rgba(63,134,232,.10)" : "rgba(160,120,220,.05)"; ctx.fill(); ctx.setLineDash([12, 10]); ctx.lineDashOffset = -t * 8; ctx.lineWidth = own ? 3 : 1.8; ctx.strokeStyle = own ? "rgba(120,190,255,.85)" : st.col + "88"; ctx.stroke(); ctx.restore();
  },
  drawCart(ctx, x, y, dir, t) {
    Tactical.drawUnit(ctx, x - dir * 18, y, { col: "#c9a24a" }, "cavaliers", t, 0.5, 0, dir, true);
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, 4, 12, 3, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = "#8a5a35"; ctx.fillRect(-9, -9, 18, 8); ctx.fillStyle = "#e6d3a1"; ctx.beginPath(); ctx.ellipse(0, -9, 9, 7, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#3a2a1a"; for (const wx of [-6, 6]) { ctx.beginPath(); ctx.arc(wx, 0, 3.4, 0, 6.3); ctx.fill(); } ctx.restore();
  },
  drawMonster(ctx, m, t) {
    const mt = MONSTER_TYPES.find(x => x.id === m.type), ph = m.x * 0.1, bob = Math.sin(t * 2.2 + ph) * 2, br = 1 + Math.sin(t * 3 + ph) * 0.03, sz = 40 + Math.min(m.level, 9) * 1.6;
    ctx.save(); ctx.translate(m.x, m.y);
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(0, 16, 22, 7, 0, 0, 6.3); ctx.fill();
    ctx.save(); ctx.scale(Math.sin(ph) > 0 ? -br : br, br); ctx.font = `${sz}px ${EMOJI_FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3; ctx.fillText(mt.icon, 0, bob); ctx.restore();
    ctx.fillStyle = "#b8281f"; ctx.beginPath(); ctx.arc(-24, -14, 9, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#ffe2b0"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(m.level, -24, -13.5);
    if (this.cam.z > 1.25) { ctx.textBaseline = "alphabetic"; ctx.font = "bold 10px Poppins, sans-serif"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.75)"; ctx.strokeText(mt.name, 0, 34); ctx.fillStyle = "#fff"; ctx.fillText(mt.name, 0, 34); }
    ctx.restore();
  },
  drawNode(ctx, n, t) {
    const nt = NODE_TYPES[n.type], cd = n.cooldown > Date.now(), tier = n.level >= 4 ? ["#2d8f5e", "#b8f5d6"] : ["#2f8f83", "#bff5ec"];
    ctx.save(); ctx.translate(n.x, n.y); ctx.globalAlpha = cd ? 0.5 : 1;
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 12, 11, 3.5, 0, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, -13); ctx.quadraticCurveTo(0, -17, 10, -13); ctx.lineTo(10, 1); ctx.quadraticCurveTo(8, 8, 0, 12); ctx.quadraticCurveTo(-8, 8, -10, 1); ctx.closePath();
    const g = ctx.createLinearGradient(0, -14, 0, 12); g.addColorStop(0, tier[0]); g.addColorStop(1, "#1d5f56"); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = tier[1]; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 12px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(n.level, 0, -2);
    if (this.cam.z > 0.9) { ctx.font = `13px ${EMOJI_FONT}`; ctx.fillText(nt.icon, 0, -22 + Math.sin(t * 2 + n.x) * 1.2); }
    if (cd) { ctx.font = "bold 9px Poppins, sans-serif"; ctx.fillStyle = "#fff"; ctx.lineWidth = 2.5; ctx.strokeStyle = "#000"; const tx = fmtDuration((n.cooldown - Date.now()) / 1000); ctx.strokeText(tx, 0, 22); ctx.fillText(tx, 0, 22); }
    ctx.restore();
  },
  spawnAmbient() {
    const pick = this.edges[Math.floor(Math.random() * this.edges.length)], rev = Math.random() < 0.5, lord = Math.random() < 0.55 ? LORDS[Math.floor(Math.random() * LORDS.length)] : null;
    this.ambient.push({ a: rev ? pick[1] : pick[0], b: rev ? pick[0] : pick[1], u: 0, v: 0.03 + Math.random() * 0.03, lord, n: 3 + Math.floor(Math.random() * 4), types: lord ? { fantassins: 8, archers: 4, cavaliers: 3 } : null });
    if (lord && Math.random() < 0.3) addNews(NEWS_TEMPLATES.wander[Math.floor(Math.random() * 2)].replace("{lord}", lord.name).replace("{place}", getTerritory(pick[0]).name), "world");
  },

  /* ========================== DESSIN ========================== */
  draw(t, dt) {
    if (!this.ctx || !this.W) { this.resize(); return; }
    const ctx = this.ctx, c = this.cam, dpr = this.dpr, z = c.z;
    if (this.goal) { const k = 1 - Math.pow(0.001, dt); c.x += (this.goal.x - c.x) * k; c.y += (this.goal.y - c.y) * k; c.z += (this.goal.z - c.z) * k; this.clampCam(); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#1c2a1a"; ctx.fillRect(0, 0, this.W, this.H);
    ctx.save(); ctx.translate(this.W / 2, this.H / 2); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y);
    ctx.drawImage(this.bg, 0, 0, WORLD.w, WORLD.h);
    const vx0 = c.x - this.W / c.z / 2 - 140, vx1 = c.x + this.W / c.z / 2 + 140, vy0 = c.y - this.H / c.z / 2 - 140, vy1 = c.y + this.H / c.z / 2 + 200;
    const vis = e => e.x > vx0 && e.x < vx1 && e.y > vy0 && e.y < vy1;
    this.drawWater(ctx, t); this.drawFrontiers(ctx, t); this.drawRoads(ctx);
    if (z > 0.2) for (const tt of state.territories) if (tt.tier !== "pv" && vis(tt)) this.drawInfluence(ctx, tt, t);
    // décor
    for (const r of this.rocks) if (z > 0.7 && vis(r)) { G3.shadow(ctx, r.x + 2, r.y + 3, 7 * r.s, 3 * r.s); ctx.fillStyle = "#8c8780"; ctx.beginPath(); ctx.ellipse(r.x, r.y, 6 * r.s, 4.5 * r.s, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = "#aaa59c"; ctx.beginPath(); ctx.ellipse(r.x - 1, r.y - 1.5, 3.5 * r.s, 2 * r.s, 0, 0, 6.3); ctx.fill(); }
    for (const m of this.mounts) if (vis(m)) { if (z < 0.3) { ctx.fillStyle = m.ash ? "#5a4a42" : "#7d776f"; ctx.beginPath(); ctx.moveTo(m.x, m.y - m.h); ctx.lineTo(m.x + m.h, m.y); ctx.lineTo(m.x - m.h, m.y); ctx.fill(); } else G3.mountain(ctx, m.x, m.y, m.h, m.ash); }
    if (z > 0.28) for (const tr of this.trees) { if (tr.y < vy0 || tr.y > vy1 + 40) continue; if (tr.x < vx0 || tr.x > vx1) continue; if (z < 0.55) { ctx.fillStyle = tr.k === 1 ? "#8d9a35" : tr.k === 3 ? "#3b3030" : "#245a2d"; ctx.beginPath(); ctx.moveTo(tr.x, tr.y - 16 * tr.s); ctx.lineTo(tr.x + 8 * tr.s, tr.y + 2); ctx.lineTo(tr.x - 8 * tr.s, tr.y + 2); ctx.fill(); } else G3.tree(ctx, tr.x, tr.y, tr.s, tr.k, t, z > 1); }

    this.spawnT -= dt; if (this.spawnT <= 0 && this.ambient.length < 14) { this.spawnAmbient(); this.spawnT = 2 + Math.random() * 3; }
    for (const e of this.ambient) e.u += e.v * dt * 0.7; this.ambient = this.ambient.filter(e => e.u < 1);

    this.hits = []; const items = [], lod = z < 0.38;
    for (const tt of state.territories) { if (!vis(tt)) continue; items.push({ y: tt.y, f: () => this.drawCity(ctx, tt, t, lod) }); this.hits.push({ kind: "city", id: tt.id, x: tt.x, y: tt.y, r: lod ? 26 : tt.tier === "tgv" ? 120 : tt.tier === "gva" ? 80 : 56 }); }
    for (const m of state.monsters) if (m.alive !== false && vis(m) && z > 0.22) { items.push({ y: m.y, f: () => this.drawMonster(ctx, m, t) }); this.hits.push({ kind: "monster", id: m.id, x: m.x, y: m.y, r: 30 }); }
    for (const n of state.nodes) if (vis(n) && z > 0.3) { items.push({ y: n.y, f: () => this.drawNode(ctx, n, t) }); this.hits.push({ kind: "node", id: n.id, x: n.x, y: n.y, r: 20 }); }
    for (const e of this.ambient) { const p = this.pointOn(e.a, e.b, e.u), q = this.pointOn(e.a, e.b, Math.min(1, e.u + 0.02)), dir = q.x >= p.x ? 1 : -1; if (!vis(p) || z < 0.3) continue; items.push({ y: p.y, f: () => e.lord ? drawArmy(ctx, p.x, p.y, e.lord.color, e.types, dir, t, 0.55, e.lord.icon) : this.drawCart(ctx, p.x, p.y, dir, t) }); }
    items.sort((a, b) => a.y - b.y); for (const it of items) it.f();

    // marches du joueur : chemin pointillé cyan
    for (const m of state.marches) {
      const A = targetPos("city", "capital"), B = targetPos(m.kind, m.tid), back = m.phase === "back";
      ctx.save(); ctx.strokeStyle = back ? "rgba(255,220,120,.9)" : "rgba(90,230,255,.95)"; ctx.lineWidth = 3.4 / Math.max(0.7, z); ctx.setLineDash([2, 9]); ctx.lineCap = "round"; ctx.lineDashOffset = (back ? 1 : -1) * t * 22; ctx.shadowColor = back ? "#ffcc55" : "#23d6ff"; ctx.shadowBlur = 6; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); ctx.restore();
      const u = clampN((Date.now() - m.start) / (m.end - m.start), 0, 1), p = { x: A.x + (B.x - A.x) * (back ? 1 - u : u), y: A.y + (B.y - A.y) * (back ? 1 - u : u) }, dir = (B.x - A.x) * (back ? -1 : 1) >= 0 ? 1 : -1;
      drawArmy(ctx, p.x, p.y, back ? "#ffd24a" : state.player.flag.c1, m.troops, dir, t, 0.62, heroData(m.heroId) ? heroData(m.heroId).icon : "⚔️");
      ctx.font = "bold 11px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.8)"; ctx.fillStyle = "#fff"; const txt = fmtDuration((m.end - Date.now()) / 1000); ctx.strokeText(txt, p.x, p.y - 74); ctx.fillText(txt, p.x, p.y - 74);
    }
    // oiseaux & nuages
    ctx.strokeStyle = "rgba(20,20,20,.7)"; ctx.lineWidth = 1.4;
    for (const b of this.birds) { b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt * 0.5; b.a += (Math.random() - 0.5) * 0.05; if (b.x < -20) b.x = WORLD.w + 10; if (b.x > WORLD.w + 20) b.x = -10; if (b.y < 0) b.y = WORLD.h; if (b.y > WORLD.h) b.y = 0; if (!vis(b)) continue; const f = Math.sin(t * 9 + b.x) * 3; ctx.beginPath(); ctx.moveTo(b.x - 5, b.y - f); ctx.quadraticCurveTo(b.x, b.y + 1, b.x + 5, b.y - f); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,.15)";
    for (const cl of this.clouds) { cl.x += cl.v * dt; if (cl.x > WORLD.w + 160) cl.x = -180; if (!vis(cl)) continue; ctx.beginPath(); ctx.ellipse(cl.x, cl.y, 80 * cl.s, 28 * cl.s, 0, 0, 6.3); ctx.ellipse(cl.x + 46 * cl.s, cl.y + 7, 56 * cl.s, 22 * cl.s, 0, 0, 6.3); ctx.fill(); }
    // noms de territoires quand on dézoome
    if (z < 0.75) for (const R of REGIONS) { const a = clampN((0.75 - z) / 0.35, 0, 1); ctx.globalAlpha = a * 0.85; ctx.font = `bold ${Math.round(46)}px Poppins, sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = 7; ctx.strokeStyle = "rgba(0,0,0,.65)"; ctx.strokeText(R.name.toUpperCase(), R.ox + 1000, R.oy + 130); ctx.fillStyle = R.col; ctx.fillText(R.name.toUpperCase(), R.ox + 1000, R.oy + 130); ctx.globalAlpha = 1; }
    ctx.restore();
    const light = dayLight(); if (light < 0.85) { ctx.fillStyle = `rgba(8,12,40,${(0.85 - light) * 0.2})`; ctx.fillRect(0, 0, this.W, this.H); }
    const cc = document.getElementById("mapCoords"); if (cc) { const R = REGIONS[regionAt(c.x, c.y)]; cc.textContent = `${R.name} · X:${Math.round(c.x)} Y:${Math.round(c.y)} · ×${c.z.toFixed(1)}`; }
  }
};

/* =========================================================
   VILLE & ROYAUME (vue portrait) : terrains vides → liste de bâtiments → amélioration
   ========================================================= */
const City = {
  canvas: null, ctx: null, W: 420, H: 720, folk: [], smoke: [], birds: [], boxes: [], sc: 1, ox: 0, oy: 0, mode: "city", bgs: {}, cw: 0,
  init() {
    this.canvas = document.getElementById("cityCanvas"); if (!this.canvas) return; this.ctx = this.canvas.getContext("2d");
    const r = seeded(3); const cols = ["#c0504d", "#4f81bd", "#9bbb59", "#8064a2", "#f79646", "#2c9aa6"];
    for (let i = 0; i < 40; i++) this.folk.push({ x: r() * 420, y: 150 + r() * 520, vx: (r() < 0.5 ? -1 : 1) * (7 + r() * 12), c: cols[i % 6], hat: r() < 0.3, k: r() });
    for (let i = 0; i < 5; i++) this.birds.push({ x: r() * 420, y: 40 + r() * 80, v: 18 + r() * 14 });
    const c = this.canvas;
    c.addEventListener("pointerup", e => { if (fxBusy()) return; const w = this.toLogical(e.offsetX, e.offsetY); for (const b of [...this.boxes].reverse()) if (w.x > b.x0 && w.x < b.x1 && w.y > b.y0 && w.y < b.y1) { Sound.play("click"); if (b.act === "merchant") ACTIONS.merchants(); else ACTIONS.plot(b.id); return; } });
    window.addEventListener("resize", () => this.resize()); this.resize();
  },
  setMode(m) { this.mode = m; this.boxes = []; },
  resize() { if (!this.canvas) return; const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return; const dpr = Math.min(2, window.devicePixelRatio || 1); this.canvas.width = w * dpr; this.canvas.height = h * dpr; this.dpr = dpr; this.sc = Math.max(w / this.W, h / this.H); this.ox = (w - this.W * this.sc) / 2; this.oy = (h - this.H * this.sc) / 2; this.cw = w; this.ch = h; },
  toLogical(x, y) { return { x: (x - this.ox) / this.sc, y: (y - this.oy) / this.sc }; },
  badge(ctx, x, y, lv, working) { ctx.fillStyle = working ? "#e0a020" : "#2e9a45"; ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "bold 11px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(lv, x, y + 0.5); },
  label(ctx, txt, x, y, working) { ctx.font = "bold 10px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.lineWidth = 3; ctx.strokeStyle = working ? "rgba(90,50,0,.95)" : "rgba(10,25,10,.85)"; ctx.strokeText(txt, x, y); ctx.fillStyle = "#fff"; ctx.fillText(txt, x, y); },

  renderBg(mode) {
    const c = document.createElement("canvas"); c.width = this.W * 2; c.height = this.H * 2; const g = c.getContext("2d"); g.scale(2, 2); const r = seeded(mode === "city" ? 11 : 23), dom = mode === "domain";
    const gr = g.createLinearGradient(0, 0, 0, this.H); gr.addColorStop(0, dom ? "#6fa845" : "#5f9a3a"); gr.addColorStop(0.5, dom ? "#82b64c" : "#74ab44"); gr.addColorStop(1, dom ? "#659d3d" : "#5c9438"); g.fillStyle = gr; g.fillRect(0, 0, this.W, this.H);
    for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? `rgba(170,215,95,${0.08 + r() * 0.1})` : `rgba(30,80,30,${0.07 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 420, r() * 720, 20 + r() * 50, 10 + r() * 24, r() * 3, 0, 6.3); g.fill(); }
    for (let i = 0; i < 3600; i++) { const x = r() * 420, y = r() * 720; g.strokeStyle = r() < 0.5 ? "rgba(40,95,30,.4)" : "rgba(175,220,95,.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 3); g.stroke(); }
    // relief du haut
    const ridge = (y0, h, c0, c1) => { g.fillStyle = c0; g.beginPath(); g.moveTo(0, 0); g.lineTo(420, 0); g.lineTo(420, y0); for (let x = 420; x >= 0; x -= 12) g.lineTo(x, y0 + Math.sin(x * 0.07) * h + r() * 6); g.fill(); };
    if (dom) { ridge(70, 14, "#6a6559"); ridge(40, 10, "#8d8776"); for (let i = 0; i < 6; i++) { const x = 40 + i * 70 + r() * 20; g.fillStyle = "#5a554a"; g.beginPath(); g.moveTo(x - 40, 62); g.lineTo(x, 8 + r() * 14); g.lineTo(x + 40, 62); g.fill(); g.fillStyle = "#7b7567"; g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 40, 62); g.lineTo(x + 8, 62); g.fill(); g.fillStyle = "#f2f2f2"; g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 9, 22); g.lineTo(x - 8, 22); g.fill(); } }
    else { ridge(54, 8, "#6a6559"); ridge(30, 6, "#85806f"); }
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, dom ? 72 : 56, 420, 6);
    // eau
    g.lineCap = "round"; g.strokeStyle = "rgba(20,60,40,.5)"; g.lineWidth = 40; g.beginPath(); if (dom) { g.moveTo(430, 140); g.bezierCurveTo(300, 260, 60, 280, 80, 420); g.bezierCurveTo(100, 560, 330, 540, 300, 740); } else { g.moveTo(-10, 700); g.bezierCurveTo(120, 668, 260, 720, 430, 686); } g.stroke();
    g.strokeStyle = "#2f74ab"; g.lineWidth = 30; g.stroke(); g.strokeStyle = "rgba(160,215,245,.5)"; g.lineWidth = 10; g.stroke();
    // chemins : de chaque terrain vers l'axe central
    g.strokeStyle = "#cdb27a"; g.lineWidth = 20; g.beginPath(); g.moveTo(210, dom ? 100 : 120); g.lineTo(210, 690); g.stroke(); g.lineWidth = 12;
    for (const p of (dom ? DOMAIN_PLOTS : CITY_PLOTS)) { g.beginPath(); g.moveTo(p.x, p.y + 10); g.lineTo(210, p.y + 14); g.stroke(); }
    g.strokeStyle = "rgba(255,240,200,.3)"; g.lineWidth = 4; g.beginPath(); g.moveTo(210, dom ? 100 : 120); g.lineTo(210, 690); g.stroke();
    // champs en domaine
    if (dom) for (let i = 0; i < 7; i++) { const fx = 30 + r() * 360, fy = 90 + r() * 560; if (Math.abs(fx - 210) < 60) continue; g.fillStyle = ["#d6c25a", "#a9983a", "#8fb04a"][i % 3]; g.save(); g.translate(fx, fy); g.beginPath(); g.moveTo(0, -12); g.lineTo(26, 0); g.lineTo(0, 12); g.lineTo(-26, 0); g.fill(); g.restore(); }
    const trees = [], edge = dom ? [[30, 130, 12, 34], [395, 480, 12, 34], [30, 560, 10, 34], [395, 130, 8, 30]] : [[40, 170, 14, 40], [385, 180, 12, 36], [30, 450, 8, 30], [395, 450, 8, 30]];
    for (const [cx, cy, n, rad] of edge) for (let i = 0; i < n; i++) trees.push([cx + (r() - 0.5) * rad * 2, cy + (r() - 0.5) * rad * 2, 0.8 + r() * 0.5]);
    trees.sort((a, b) => a[1] - b[1]); const ctx0 = g; for (const [x, y, s] of trees) G3.tree(ctx0, x, y, s, dom ? 0 : 0, 0, false);
    return c;
  },

  /* un bâtiment : retourne la boîte cliquable */
  defs: {
    senate(c, x, y, s, t, L) { const P = G3.poly, k = s * (1 + Math.min(0.3, L * 0.02)); G3.shadow(c, x + 10, y + 12, 76 * k, 22 * k); G3.box(c, x, y, 54 * k, 27 * k, 44 * k, "#f3ecd8"); for (const sx of [-1, 1]) G3.tower(c, x + sx * 60 * k, y + 4, 9 * k, 62 * k, "#2f64b8", "#f0e8d2"); G3.roof(c, x, y, 54 * k, 27 * k, 44 * k, 26 * k, "#2f64b8"); c.fillStyle = "#35507a"; for (let i = -2; i <= 2; i++) c.fillRect(x + i * 17 * k - 3, y - 32 * k + Math.abs(i) * 3, 6, 11 * k); c.fillStyle = "#4a2f1b"; c.beginPath(); c.moveTo(x - 9 * k, y + 20 * k); c.lineTo(x - 9 * k, y + 2); c.quadraticCurveTo(x, y - 10 * k, x + 9 * k, y + 2); c.lineTo(x + 9 * k, y + 20 * k); c.fill(); G3.flag(c, x, y - 70 * k, state.player.flag, t, 24, 15, 24); return { x0: x - 110, x1: x + 110, y0: y - 120 * k, y1: y + 36 }; },
    barracks(c, x, y, s, t) { G3.box(c, x, y, 40 * s, 22 * s, 26 * s, "#8a909c"); G3.roof(c, x, y, 40 * s, 22 * s, 26 * s, 17 * s, "#a8352a"); c.fillStyle = "#4a2f1b"; c.fillRect(x - 8 * s, y - 12 * s, 14 * s, 18 * s); G3.tower(c, x + 52 * s, y + 6, 6 * s, 38 * s, "#a8352a", "#9aa0ac"); c.strokeStyle = "#ddd"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 52 * s, y + 8); c.lineTo(x - 52 * s, y - 28 * s); c.stroke(); c.fillStyle = state.player.flag.c1; c.fillRect(x - 52 * s, y - 28 * s, 12, 8); for (const px of [-30, 30]) { Tactical.drawUnit(c, x + px * s, y + 28 * s, { col: state.player.flag.c1 }, "fantassins", t + px, 0.42, 0, px < 0 ? 1 : -1, false); } return { x0: x - 70 * s, x1: x + 66 * s, y0: y - 64 * s, y1: y + 40 }; },
    forge(c, x, y, s, t) { G3.box(c, x, y, 36 * s, 20 * s, 22 * s, "#6e6660"); G3.roof(c, x, y, 36 * s, 20 * s, 22 * s, 13 * s, "#3d3d46"); c.fillStyle = "#4a4543"; c.fillRect(x + 16 * s, y - 46 * s, 9 * s, 26 * s); c.fillStyle = `rgba(255,${120 + 60 * Math.sin(t * 8)},30,.95)`; c.fillRect(x - 14 * s, y - 14 * s, 13 * s, 11 * s); c.fillStyle = "#555"; c.fillRect(x + 22 * s, y + 8 * s, 12 * s, 6 * s); c.fillRect(x + 26 * s, y + 2 * s, 4 * s, 7 * s); return { x0: x - 50 * s, x1: x + 50 * s, y0: y - 60 * s, y1: y + 36 }; },
    tavern(c, x, y, s, t) { G3.box(c, x, y, 38 * s, 24 * s, 28 * s, "#d1ae72"); G3.roof(c, x, y, 38 * s, 24 * s, 28 * s, 20 * s, "#8a4a2a"); c.fillStyle = "#ffd56a"; c.fillRect(x - 26 * s, y - 20 * s, 8 * s, 9 * s); c.fillRect(x + 14 * s, y - 20 * s, 8 * s, 9 * s); c.fillStyle = "#4a2f1b"; c.fillRect(x - 7 * s, y - 14 * s, 13 * s, 17 * s); c.fillStyle = "#6b4a1b"; c.fillRect(x + 36 * s, y - 30 * s, 2, 22); c.font = "15px " + EMOJI_FONT; c.textAlign = "center"; c.fillText("🍺", x + 44 * s, y - 24 * s); return { x0: x - 54 * s, x1: x + 60 * s, y0: y - 64 * s, y1: y + 38 }; },
    warehouse(c, x, y, s) { G3.box(c, x, y, 40 * s, 22 * s, 22 * s, "#a98a5a"); G3.roof(c, x, y, 40 * s, 22 * s, 22 * s, 14 * s, "#6a4a2a"); c.fillStyle = "#3a2a18"; c.fillRect(x - 12 * s, y - 14 * s, 24 * s, 20 * s); for (let i = 0; i < 3; i++) G3.box(c, x + 50 * s - (i % 2) * 8, y + 12 + i * 3, 7, 4, 8, "#c28a46"); return { x0: x - 56 * s, x1: x + 64 * s, y0: y - 56 * s, y1: y + 40 }; },
    hospital(c, x, y, s) { G3.box(c, x, y, 38 * s, 22 * s, 26 * s, "#f4f1ea"); G3.roof(c, x, y, 38 * s, 22 * s, 26 * s, 16 * s, "#4aa0c8"); c.fillStyle = "#d62f2f"; c.fillRect(x - 3, y - 26 * s - 20 * s + 8, 6, 18); c.fillRect(x - 9, y - 26 * s - 20 * s + 14, 18, 6); c.fillStyle = "#4a2f1b"; c.fillRect(x - 6 * s, y - 12 * s, 12 * s, 16 * s); return { x0: x - 54 * s, x1: x + 54 * s, y0: y - 72 * s, y1: y + 36 }; },
    market(c, x, y, s, t) { for (let i = -1; i <= 1; i++) { const sx = x + i * 30 * s, col = ["#c0392b", "#2980b9", "#27ae60"][i + 1]; G3.box(c, sx, y + 4 - Math.abs(i) * 6, 12 * s, 7 * s, 8 * s, "#a98a5a"); G3.poly(c, [[sx - 15 * s, y - 14 - Math.abs(i) * 6], [sx + 15 * s, y - 14 - Math.abs(i) * 6], [sx + 11 * s, y - 4 - Math.abs(i) * 6], [sx - 11 * s, y - 4 - Math.abs(i) * 6]], col, "rgba(0,0,0,.3)", 1); c.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 4; k++) c.fillRect(sx - 14 * s + k * 8 * s, y - 14 - Math.abs(i) * 6, 4 * s, 9); } c.font = "14px " + EMOJI_FONT; c.textAlign = "center"; c.fillText("💰", x, y - 30 * s + Math.sin(t * 3) * 2); return { x0: x - 54 * s, x1: x + 54 * s, y0: y - 44 * s, y1: y + 28 }; },
    farm(c, x, y, s, t, L) { for (let i = 0; i < 4; i++) { const fx = x - 62 + (i % 2) * 44, fy = y + 26 + Math.floor(i / 2) * 22; G3.poly(c, [[fx - 24, fy], [fx, fy - 12], [fx + 24, fy], [fx, fy + 12]], i % 2 ? "#d9bf48" : "#b4a238", "rgba(80,60,20,.5)", 1); c.strokeStyle = "rgba(90,70,20,.5)"; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(fx + k * 7 - 10, fy - 5 + Math.abs(k)); c.lineTo(fx + k * 7 + 10, fy + 5 - Math.abs(k)); c.stroke(); } } G3.box(c, x, y, 34 * s, 20 * s, 22 * s, "#c4553a"); G3.roof(c, x, y, 34 * s, 20 * s, 22 * s, 16 * s, "#6a3a1a"); c.fillStyle = "#f0e0b8"; c.fillRect(x - 9 * s, y - 12 * s, 14 * s, 14 * s); G3.tower(c, x + 46 * s, y + 4, 7 * s, 42 * s, "#8a8f99", "#cfcabb"); return { x0: x - 70, x1: x + 62, y0: y - 64 * s, y1: y + 56 }; },
    lumber(c, x, y, s, t) { G3.box(c, x, y, 34 * s, 20 * s, 20 * s, "#a97b4c"); G3.roof(c, x, y, 34 * s, 20 * s, 20 * s, 14 * s, "#5a3a22"); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#8a5a30" : "#a06c3a"; c.beginPath(); c.ellipse(x + 48 * s - (i % 3) * 9, y + 6 - Math.floor(i / 3) * 7, 8, 4, 0, 0, 6.3); c.fill(); c.fillStyle = "#d9b27a"; c.beginPath(); c.ellipse(x + 48 * s - (i % 3) * 9 - 6, y + 6 - Math.floor(i / 3) * 7, 2.4, 3.6, 0, 0, 6.3); c.fill(); } c.save(); c.translate(x - 44 * s, y + 6); c.rotate(t * 5); c.strokeStyle = "#cfd2d8"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 9, 0, 6.3); c.stroke(); for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(Math.cos(k * 0.785) * 9, Math.sin(k * 0.785) * 9); c.lineTo(Math.cos(k * 0.785) * 12, Math.sin(k * 0.785) * 12); c.stroke(); } c.restore(); return { x0: x - 62, x1: x + 66, y0: y - 52 * s, y1: y + 36 }; },
    quarry(c, x, y, s) { G3.shadow(c, x, y + 6, 58 * s, 15 * s); for (const [dx, dy, w, h, c1, c2] of [[-20, 2, 30, 34, "#a2a2aa", "#7e7e88"], [14, 6, 34, 44, "#9a9aa2", "#74747e"], [34, 2, 22, 22, "#b2b2ba", "#8a8a94"]]) { G3.poly(c, [[x + (dx - w / 2) * s, y + dy], [x + dx * s, y + dy - h * s], [x + (dx + w / 2) * s, y + dy]], c1, "rgba(0,0,0,.3)", 1); G3.poly(c, [[x + dx * s, y + dy - h * s], [x + (dx + w / 2) * s, y + dy], [x + dx * s, y + dy]], c2); } c.strokeStyle = "#6b4a2b"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 44 * s, y + 8); c.lineTo(x - 44 * s, y - 30 * s); c.lineTo(x - 14 * s, y - 36 * s); c.stroke(); for (let i = 0; i < 3; i++) G3.box(c, x - 40 * s + i * 7, y + 14 - (i % 2) * 3, 5, 3, 5, "#c9c9d2"); return { x0: x - 60 * s, x1: x + 56 * s, y0: y - 52 * s, y1: y + 22 }; },
    mine(c, x, y, s, t) { G3.shadow(c, x, y + 8, 56 * s, 14 * s); G3.mountain(c, x - 8 * s, y + 6, 54 * s, false); c.fillStyle = "#14100c"; c.beginPath(); c.moveTo(x - 20 * s, y + 6); c.lineTo(x - 20 * s, y - 14 * s); c.quadraticCurveTo(x - 8 * s, y - 26 * s, x + 4 * s, y - 14 * s); c.lineTo(x + 4 * s, y + 6); c.fill(); c.strokeStyle = "#7a5230"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 22 * s, y + 6); c.lineTo(x - 22 * s, y - 15 * s); c.lineTo(x + 6 * s, y - 15 * s); c.lineTo(x + 6 * s, y + 6); c.stroke(); c.strokeStyle = "#555"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 8 * s, y + 6); c.lineTo(x + 44 * s, y + 20); c.stroke(); G3.box(c, x + 24 * s, y + 14, 8, 5, 7, "#444a58"); c.fillStyle = "#6a6f7a"; c.fillRect(x + 20 * s, y + 4, 10, 4); return { x0: x - 66 * s, x1: x + 60 * s, y0: y - 60 * s, y1: y + 30 }; }
  },
  wallsView(c, t, plot, working) {
    const L = plot.level, wh = 24 + L * 1.6, wy = 112, P = G3.poly;
    c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(-10, wy + 4, 440, 12);
    c.fillStyle = G3.lg(c, 0, wy - wh, 0, wy, "#f1e9d0", "#bdb190"); c.fillRect(-10, wy - wh, 440, wh);
    c.strokeStyle = "rgba(0,0,0,.14)"; c.lineWidth = 1; for (let y = wy - wh + 7; y < wy; y += 8) { c.beginPath(); c.moveTo(-10, y); c.lineTo(430, y); c.stroke(); } for (let x = -10; x < 430; x += 26) for (let k = 0; k < wh / 8; k++) { c.beginPath(); c.moveTo(x + (k % 2) * 13, wy - wh + k * 8); c.lineTo(x + (k % 2) * 13, wy - wh + k * 8 + 8); c.stroke(); }
    for (let x = -10; x < 440; x += 22) { c.fillStyle = "#ece4cb"; c.fillRect(x + 2, wy - wh - 8, 13, 9); c.fillStyle = "#c9bf9f"; c.fillRect(x + 11, wy - wh - 8, 4, 9); }
    for (const tx of [40, 380]) { G3.tower(c, tx, wy + 14, 22, wh + 30, "#a3321f", "#e6dec6"); G3.flag(c, tx, wy - wh - 56, state.player.flag, t, 18, 11, 12); }
    const gx = 210; G3.tower(c, gx - 34, wy + 16, 15, wh + 12, "#2f64b8", "#e6dec6"); G3.tower(c, gx + 34, wy + 16, 15, wh + 12, "#2f64b8", "#e6dec6"); c.fillStyle = "#e0d8bd"; c.fillRect(gx - 34, wy - wh - 2, 68, wh + 14); c.fillStyle = "#2a1a0e"; c.beginPath(); c.moveTo(gx - 20, wy + 16); c.lineTo(gx - 20, wy - 12); c.quadraticCurveTo(gx, wy - 38, gx + 20, wy - 12); c.lineTo(gx + 20, wy + 16); c.fill(); c.strokeStyle = "#8a8f99"; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(gx + i * 8, wy - 16 - (2 - Math.abs(i)) * 3); c.lineTo(gx + i * 8, wy + 16); c.stroke(); }
    return { x0: 0, x1: 420, y0: wy - wh - 64, y1: wy + 36 };
  },
  scaffold(c, x, y, t, w = 48) { G3.poly(c, [[x, y - w * 0.5], [x + w, y], [x, y + w * 0.5], [x - w, y]], "#b99d62", "rgba(0,0,0,.4)", 1.5); c.strokeStyle = "#e6be5a"; c.lineWidth = 2.4; for (const [dx, dy] of [[-w * 0.75, 0], [w * 0.75, 0], [0, w * 0.38], [0, -w * 0.38]]) { c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + dx, y + dy - 44); c.stroke(); } c.beginPath(); c.moveTo(x - w * 0.75, y - 30); c.lineTo(x, y + w * 0.38 - 30); c.lineTo(x + w * 0.75, y - 30); c.stroke(); c.font = "22px " + EMOJI_FONT; c.textAlign = "center"; c.fillText("🔨", x, y - 52 + Math.sin(t * 6) * 3); },
  draw(t, dt) {
    if (!this.ctx) return; if (!this.cw) this.resize(); if (!this.cw) return; const mode = this.mode; if (!this.bgs[mode]) this.bgs[mode] = this.renderBg(mode);
    const ctx = this.ctx, d = this.dpr, L = dayLight(), lit = L < 0.45, P = G3.poly, sen = state.player.buildings.senate;
    ctx.setTransform(d * this.sc, 0, 0, d * this.sc, d * this.ox, d * this.oy);
    ctx.drawImage(this.bgs[mode], 0, 0, this.W, this.H);
    ctx.strokeStyle = `rgba(200,235,255,${0.12 + 0.08 * Math.sin(t * 2)})`; ctx.lineWidth = 5; ctx.beginPath(); if (mode === "domain") { ctx.moveTo(430, 140); ctx.bezierCurveTo(300, 260, 60, 280, 80, 420); ctx.bezierCurveTo(100, 560, 330, 540, 300, 740); } else { ctx.moveTo(-10, 700); ctx.bezierCurveTo(120, 668, 260, 720, 430, 686); } ctx.stroke();
    this.boxes = []; const working = {}; for (const q of state.queues.build) working[q.plot] = q;
    const plots = state.plots.filter(p => p.zone === mode), items = [];
    for (const p of plots) items.push({ y: p.id === "c_walls" ? 112 : p.y, p });
    items.sort((a, b) => a.y - b.y);
    for (const { p } of items) {
      const x = p.x, y = p.y, wk = working[p.id], built = p.type && p.level > 0, unlocked = sen >= p.req || p.fixed;
      if (p.id === "c_walls") { const r = this.wallsView(ctx, t, p, !!wk); this.boxes.push({ ...r, id: p.id }); this.badge(ctx, 252, 112 - 24 - p.level * 1.6 - 16, p.level, !!wk); if (wk) { ctx.font = "22px " + EMOJI_FONT; ctx.textAlign = "center"; ctx.fillText("🔨", 210, 70 + Math.sin(t * 6) * 3); } continue; }
      if (built) {
        const s = 1 + Math.min(0.42, (p.level - 1) * 0.04), r = this.defs[p.type](ctx, x, y, s, t, p.level); this.boxes.push({ x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1, id: p.id });
        if (wk) { ctx.strokeStyle = "rgba(230,190,90,.95)"; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * 14, y + 10); ctx.lineTo(x + k * 14, r.y0 + 24); ctx.stroke(); } ctx.font = "22px " + EMOJI_FONT; ctx.textAlign = "center"; ctx.fillText("🔨", x, r.y0 + 6 + Math.sin(t * 6) * 3); }
        this.badge(ctx, r.x0 + 6, r.y0 + 22, p.level, !!wk); this.label(ctx, BUILDINGS[p.type].name, x, y + 26, !!wk);
      } else if (p.type && wk) { this.scaffold(ctx, x, y, t); this.boxes.push({ x0: x - 56, x1: x + 56, y0: y - 70, y1: y + 34, id: p.id }); this.label(ctx, BUILDINGS[p.type].name, x, y + 30, true); }
      else if (unlocked) { // terrain vide
        ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -t * 6; ctx.lineWidth = 2; P(ctx, [[x, y - 24], [x + 50, y], [x, y + 24], [x - 50, y]], "rgba(255,255,255,.1)", "rgba(255,255,255,.75)", 2); ctx.restore();
        const pu = 1 + Math.sin(t * 3 + x) * 0.06; ctx.fillStyle = "#2fbf4f"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 6, 14 * pu, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.fillRect(x - 7, y - 7.5, 14, 3); ctx.fillRect(x - 1.5, y - 13, 3, 14);
        this.label(ctx, "Terrain libre", x, y + 34, false); this.boxes.push({ x0: x - 56, x1: x + 56, y0: y - 40, y1: y + 40, id: p.id });
      } else { P(ctx, [[x, y - 22], [x + 46, y], [x, y + 22], [x - 46, y]], "rgba(20,20,30,.35)", "rgba(255,255,255,.25)", 1.5); ctx.font = "18px " + EMOJI_FONT; ctx.textAlign = "center"; ctx.fillText("🔒", x, y + 4); this.label(ctx, `Sénat niv. ${p.req}`, x, y + 32, false); this.boxes.push({ x0: x - 50, x1: x + 50, y0: y - 30, y1: y + 36, id: p.id }); }
    }
    // marchands IA devant la porte (ville)
    if (mode === "city" && state.merchants) state.merchants.forEach((m, i) => { const x = 110 + i * 100, y = 184 + (i % 2) * 10, bob = Math.sin(t * 2 + i) * 1.5; G3.shadow(ctx, x, y + 6, 24, 6); ctx.fillStyle = "#8a5a35"; ctx.fillRect(x - 16, y - 12, 26, 9); ctx.fillStyle = "#e6d3a1"; ctx.beginPath(); ctx.ellipse(x - 3, y - 12, 14, 10, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#3a2a1a"; for (const wx of [-10, 4]) { ctx.beginPath(); ctx.arc(x + wx, y - 2, 4, 0, 6.3); ctx.fill(); } Tactical.drawUnit(ctx, x + 22, y + 2, { col: "#c9a24a" }, "mages", t + i, 0.5, 0, -1, false);
      ctx.font = "13px " + EMOJI_FONT; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "#000"; const bx = x + 4, by = y - 44 + bob; ctx.fillStyle = "#f9d466"; ctx.beginPath(); ctx.arc(bx, by, 12, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#000"; ctx.fillText(RES_ICON[m.res], bx, by + 5); this.label(ctx, m.name.split(" ")[0], x, y + 20, false); this.boxes.push({ x0: x - 34, x1: x + 40, y0: y - 60, y1: y + 28, id: m.id, act: "merchant" }); });
    // fumées, habitants, oiseaux
    if (mode === "city" && Math.random() < dt * 6) { const fp = state.plots.find(p => p.type === "forge" && p.level > 0), tp = state.plots.find(p => p.type === "tavern" && p.level > 0), s = [fp && [fp.x + 18, fp.y - 52], tp && [tp.x + 20, tp.y - 50], [190, 190]].filter(Boolean); const q = s[Math.floor(Math.random() * s.length)]; this.smoke.push({ x: q[0], y: q[1], a: 0 }); }
    for (const p of this.smoke) { p.a += dt * 0.45; p.y -= dt * 16; p.x += dt * 6; ctx.fillStyle = `rgba(240,240,240,${0.5 * (1 - p.a)})`; ctx.beginPath(); ctx.arc(p.x, p.y, 4 + p.a * 9, 0, 6.3); ctx.fill(); } this.smoke = this.smoke.filter(p => p.a < 1);
    const pop = Math.min(this.folk.length, Math.round(8 + population() / 45));
    for (let i = 0; i < pop; i++) { const f = this.folk[i]; f.x += f.vx * dt; if (f.x > 440) f.x = -20; if (f.x < -20) f.x = 440; const bob = Math.abs(Math.sin(t * 8 + f.x * 0.3)) * 2, sg = Math.sign(f.vx); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(f.x - 3, f.y, 7, 2); ctx.fillStyle = "#3a3340"; ctx.fillRect(f.x - 2.5, f.y - 3 + Math.sin(t * 9 + f.x) * 1, 2, 3.4); ctx.fillRect(f.x + 0.6, f.y - 3 - Math.sin(t * 9 + f.x) * 1, 2, 3.4); ctx.fillStyle = f.c; ctx.fillRect(f.x - 2.8, f.y - 12 - bob, 5.6, 9.5); ctx.fillStyle = "#f0c9a0"; ctx.beginPath(); ctx.arc(f.x, f.y - 15 - bob, 3, 0, 6.3); ctx.fill(); if (f.hat) { ctx.fillStyle = "#8a6a3a"; ctx.fillRect(f.x - 4, f.y - 17.5 - bob, 8, 1.8); ctx.fillRect(f.x - 2.4, f.y - 20 - bob, 4.8, 3); } if (f.k < 0.2) { ctx.fillStyle = "#c28a46"; ctx.fillRect(f.x + sg * 3, f.y - 11 - bob, 4, 4); } }
    ctx.strokeStyle = "rgba(20,20,20,.7)"; ctx.lineWidth = 1.3; for (const b of this.birds) { b.x += b.v * dt; if (b.x > 440) b.x = -10; const f = Math.sin(t * 9 + b.x) * 3; ctx.beginPath(); ctx.moveTo(b.x - 5, b.y - f); ctx.quadraticCurveTo(b.x, b.y + 1, b.x + 5, b.y - f); ctx.stroke(); }
    if (L < 0.45) { ctx.fillStyle = `rgba(6,10,40,${(0.45 - L) * 0.25})`; ctx.fillRect(-60, -60, this.W + 120, this.H + 120); }
  }
};
