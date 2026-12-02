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

/* ---------- petit soldat dessiné (partagé par la carte) ---------- */
function drawSoldier(ctx, x, y, col, type, t, dir, lunge, sc = 1) {
  const bob = Math.sin(t * 8 + x * 0.3) * 1.2 * sc;
  ctx.save(); ctx.translate(x + lunge * dir, y + bob); ctx.scale(sc, sc);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(0, 11, 8, 3, 0, 0, 6.3); ctx.fill();
  if (type === "golems") { ctx.fillStyle = "#6e6a62"; ctx.fillRect(-9, -16, 18, 26); ctx.fillStyle = "#8a857b"; ctx.fillRect(-6, -24, 12, 9); ctx.fillStyle = "#ffb04a"; ctx.fillRect(-3, -21, 6, 2); }
  else if (type === "balistes") { ctx.fillStyle = "#7a5230"; ctx.fillRect(-9, 0, 18, 5); ctx.strokeStyle = "#c9a36a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(dir * 14, -2); ctx.lineTo(-6, 4); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-3, -6, 6, 6); }
  else {
    const horse = type === "cavaliers" || type === "cavaliersBlindes";
    if (horse) { ctx.fillStyle = type === "cavaliers" ? "#8a5a35" : "#444a58"; ctx.beginPath(); ctx.ellipse(0, 3, 13, 7, 0, 0, 6.3); ctx.fill(); ctx.fillRect(dir * 9, -6, 5, 9); }
    const yb = horse ? -8 : 0;
    ctx.fillStyle = col; ctx.fillRect(-4, yb - 12, 8, 14);
    ctx.fillStyle = type === "mages" ? "#c9b4ff" : "#f0c9a0"; ctx.beginPath(); ctx.arc(0, yb - 16, 4.5, 0, 6.3); ctx.fill();
    if (type === "mages") { ctx.fillStyle = "#b07cff"; ctx.beginPath(); ctx.arc(dir * 9, yb - 12, 3.5 + Math.sin(t * 10), 0, 6.3); ctx.fill(); }
    else if (type === "archers") { ctx.strokeStyle = "#e0c080"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(dir * 7, yb - 8, 7, dir > 0 ? -1.3 : Math.PI - 1.3, dir > 0 ? 1.3 : Math.PI + 1.3); ctx.stroke(); }
    else if (type === "piquiers") { ctx.strokeStyle = "#ddd"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(dir * 4, yb + 2); ctx.lineTo(dir * 22, yb - 22); ctx.stroke(); }
    else { ctx.strokeStyle = "#e6e6e6"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dir * 4, yb - 6); ctx.lineTo(dir * 14, yb - 14); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-dir * 4, yb - 6, 5, 0, 6.3); ctx.fill(); }
  }
  ctx.restore();
}

/* =========================================================
   CARTE
   ========================================================= */
const World = {
  canvas: null, ctx: null, bg: null, cam: { x: 1000, y: 700, z: 1 }, goal: null, minZ: 0.4, edges: [], clouds: [], birds: [], ambient: [],
  pointers: new Map(), dragMoved: false, lastPinch: 0, spawnT: 0, W: 0, H: 0, started: false, hits: [], fx: null, river: [],

  init() {
    this.canvas = document.getElementById("worldCanvas"); if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");
    this.buildEdges(); this.renderBackground();
    const r = seeded(7);
    for (let i = 0; i < 9; i++) this.clouds.push({ x: r() * WORLD.w, y: r() * WORLD.h, s: 0.8 + r() * 1.2, v: 5 + r() * 8 });
    for (let i = 0; i < 10; i++) this.birds.push({ x: r() * WORLD.w, y: r() * WORLD.h, a: r() * 6.28, v: 24 + r() * 20 });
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
    this.minZ = Math.max(w / WORLD.w, h / WORLD.h) * 1.02;
    if (!this.started) { this.cam.z = Math.max(this.minZ, 1); this.started = true; this.focus("capital", 1); }
    this.clampCam();
  },
  clampCam() {
    const c = this.cam; c.z = clampN(c.z, this.minZ, 3.2); const vw = this.W / c.z, vh = this.H / c.z;
    c.x = clampN(c.x, vw / 2, Math.max(vw / 2, WORLD.w - vw / 2)); c.y = clampN(c.y, vh / 2, Math.max(vh / 2, WORLD.h - vh / 2));
  },
  zoomAt(sx, sy, f) { const b = this.toWorld(sx, sy); this.cam.z *= f; this.clampCam(); const a = this.toWorld(sx, sy); this.cam.x += b.x - a.x; this.cam.y += b.y - a.y; this.clampCam(); },
  zoomBy(f) { this.goal = null; this.zoomAt(this.W / 2, this.H / 2, f); },
  focusXY(x, y, z) { this.goal = { x, y, z: z || this.cam.z }; },
  focus(id, z) { const p = targetPos("city", id); if (p) { this.cam.x = p.x; this.cam.y = p.y; if (z) this.cam.z = Math.max(this.minZ, z); this.clampCam(); } },
  toWorld(sx, sy) { return { x: (sx - this.W / 2) / this.cam.z + this.cam.x, y: (sy - this.H / 2) / this.cam.z + this.cam.y }; },
  onMove(e) {
    const p = this.pointers.get(e.pointerId); if (!p) return; const nx = e.offsetX, ny = e.offsetY;
    if (this.pointers.size === 1) { const dx = nx - p.x, dy = ny - p.y; if (Math.abs(nx - p.sx) + Math.abs(ny - p.sy) > 8) this.dragMoved = true; if (this.dragMoved) { this.cam.x -= dx / this.cam.z; this.cam.y -= dy / this.cam.z; this.clampCam(); } }
    else if (this.pointers.size === 2) { this.dragMoved = true; p.x = nx; p.y = ny; const [a, b] = [...this.pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (this.lastPinch) this.zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / this.lastPinch); this.lastPinch = d; }
    p.x = nx; p.y = ny;
  },
  onTap(sx, sy) {
    if (this.fx) return;
    const w = this.toWorld(sx, sy); let best = null, bd = 1e9;
    for (const h of this.hits) { const d = Math.hypot(h.x - w.x, h.y - w.y); if (d < h.r + 14 / this.cam.z && d < bd) { bd = d; best = h; } }
    if (best) { Sound.play("click"); openTarget(best.kind, best.id); }
  },

  /* routes décoratives */
  buildEdges() {
    const T = TERRITORY_SEED, set = new Set(), edges = [];
    const add = (a, b) => { const k = [a.id, b.id].sort().join("|"); if (a.id !== b.id && !set.has(k)) { set.add(k); edges.push([a.id, b.id]); } };
    for (const t of T) { T.filter(o => o !== t).sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y)).slice(0, t.id === "capital" ? 5 : 2).forEach(n => add(t, n)); }
    this.edges = edges;
  },
  seedPos(id) { return TERRITORY_SEED.find(x => x.id === id); },
  ctrl(a, b) { const A = this.seedPos(a), B = this.seedPos(b), r = seeded(hashStr([a, b].sort().join("|"))); const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, off = (r() - 0.5) * 120; return { x: mx - dy / len * off, y: my + dx / len * off }; },
  pointOn(a, b, u) { const A = this.seedPos(a), B = this.seedPos(b), C = this.ctrl(a, b), k = 1 - u; return { x: k * k * A.x + 2 * k * u * C.x + u * u * B.x, y: k * k * A.y + 2 * k * u * C.y + u * u * B.y }; },

  /* ---------- décor pré-rendu ---------- */
  renderBackground() {
    const S = 1.25, c = document.createElement("canvas"); c.width = WORLD.w * S; c.height = WORLD.h * S;
    const g = c.getContext("2d"); g.scale(S, S); const r = seeded(42);
    // herbe
    const grad = g.createLinearGradient(0, 0, 0, WORLD.h); grad.addColorStop(0, "#68a23c"); grad.addColorStop(0.5, "#76ad45"); grad.addColorStop(1, "#5a9238");
    g.fillStyle = grad; g.fillRect(0, 0, WORLD.w, WORLD.h);
    for (let i = 0; i < 700; i++) { const lite = r() < 0.5; g.fillStyle = lite ? `rgba(150,195,80,${0.06 + r() * 0.1})` : `rgba(30,70,30,${0.06 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * WORLD.w, r() * WORLD.h, 40 + r() * 140, 20 + r() * 70, r() * 3, 0, 6.3); g.fill(); }
    for (let i = 0; i < 45; i++) { g.fillStyle = `rgba(190,170,110,${0.1 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * WORLD.w, r() * WORLD.h, 30 + r() * 60, 14 + r() * 30, r() * 3, 0, 6.3); g.fill(); }
    g.lineCap = "round";
    for (let i = 0; i < 9000; i++) { const x = r() * WORLD.w, y = r() * WORLD.h, l = 3 + r() * 5, a = -Math.PI / 2 + (r() - 0.5) * 1.2; g.strokeStyle = r() < 0.5 ? "rgba(40,90,30,.45)" : "rgba(170,215,90,.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    // rivières (polylignes échantillonnées)
    const riv = (pts, w) => { const out = []; for (let i = 0; i < pts.length - 3; i += 3) for (let u = 0; u <= 1; u += 0.04) { const a = pts[i], b = pts[i + 1], c2 = pts[i + 2], d = pts[i + 3], k = 1 - u; out.push({ x: k * k * k * a[0] + 3 * k * k * u * b[0] + 3 * k * u * u * c2[0] + u * u * u * d[0], y: k * k * k * a[1] + 3 * k * k * u * b[1] + 3 * k * u * u * c2[1] + u * u * u * d[1] }); } this.river.push(...out.map(p => ({ ...p, w }))); return out; };
    const r1 = riv([[850, 0], [900, 160], [760, 260], [820, 420], [940, 480], [840, 640], [900, 800], [860, 900], [760, 1000], [800, 1150], [900, 1300], [860, 1400]], 26);
    const r2 = riv([[2000, 900], [1800, 880], [1650, 960], [1500, 900], [1380, 1010], [1250, 1060], [1180, 1000], [1150, 1100]].concat([[1100, 1150]]).slice(0, 7), 18);
    for (const [pts, w] of [[r1, 26], [r2, 18]]) {
      g.lineJoin = "round"; g.strokeStyle = "rgba(20,60,40,.55)"; g.lineWidth = w + 7; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke();
      g.strokeStyle = "#2f6fa3"; g.lineWidth = w; g.stroke(); g.strokeStyle = "rgba(140,200,240,.55)"; g.lineWidth = w * 0.4; g.stroke();
    }
    // lacs
    for (const [x, y, rx, ry] of [[300, 880, 120, 70], [1560, 560, 90, 50], [620, 120, 80, 40], [1880, 1180, 100, 60]]) {
      g.fillStyle = "rgba(20,60,40,.5)"; g.beginPath(); g.ellipse(x, y, rx + 8, ry + 8, 0.2, 0, 6.3); g.fill();
      const lg = g.createRadialGradient(x, y, 5, x, y, rx); lg.addColorStop(0, "#4a93c8"); lg.addColorStop(1, "#2a6a9c"); g.fillStyle = lg; g.beginPath(); g.ellipse(x, y, rx, ry, 0.2, 0, 6.3); g.fill();
      g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x - 10 + k * 8, y + k * 6 - 8, rx * 0.4, ry * 0.15, 0.2, 0, Math.PI); g.stroke(); }
    }
    // routes
    const nearRiver = (x, y, d) => this.river.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < (d + p.w) ** 2);
    for (const [a, b] of this.edges) {
      const A = this.seedPos(a), B = this.seedPos(b), C = this.ctrl(a, b);
      g.strokeStyle = "rgba(70,50,25,.5)"; g.lineWidth = 11; g.beginPath(); g.moveTo(A.x, A.y); g.quadraticCurveTo(C.x, C.y, B.x, B.y); g.stroke();
      g.strokeStyle = "#cdb27a"; g.lineWidth = 7; g.stroke(); g.strokeStyle = "rgba(255,240,200,.35)"; g.lineWidth = 2; g.stroke();
    }
    // arbres / montagnes (évitent villes et rivières)
    const fixed = TERRITORY_SEED.map(t => [t.x, t.y]);
    const free = (x, y, d) => !fixed.some(([fx, fy]) => (fx - x) ** 2 + (fy - y) ** 2 < d * d) && !nearRiver(x, y, 14);
    const tree = (x, y, s) => {
      g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(x + 3 * s, y + 7 * s, 8 * s, 3 * s, 0, 0, 6.3); g.fill();
      g.fillStyle = "#4a3320"; g.fillRect(x - 1.5 * s, y, 3 * s, 7 * s);
      const cols = [["#1d4a27", "#2e6b37"], ["#245a2d", "#3a8040"]][r() < 0.5 ? 0 : 1];
      for (let k = 0; k < 3; k++) { g.fillStyle = cols[0]; g.beginPath(); g.moveTo(x, y - 16 * s + k * 6 * s); g.lineTo(x + (9 - k) * s, y + k * 5 * s); g.lineTo(x - (9 - k) * s, y + k * 5 * s); g.fill(); g.fillStyle = cols[1]; g.beginPath(); g.moveTo(x, y - 16 * s + k * 6 * s); g.lineTo(x + (9 - k) * s, y + k * 5 * s); g.lineTo(x, y + k * 5 * s); g.fill(); }
    };
    const forest = (cx, cy, n, rad) => { const pts = []; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * rad; pts.push([cx + Math.cos(a) * d * 1.6, cy + Math.sin(a) * d]); } pts.sort((p, q) => p[1] - q[1]); for (const [x, y] of pts) if (free(x, y, 70)) tree(x, y, 0.8 + r() * 0.6); };
    forest(1440, 260, 160, 130); forest(300, 340, 90, 90); forest(1700, 1000, 100, 100); forest(180, 760, 70, 80); forest(1100, 330, 70, 70);
    forest(520, 700, 80, 80); forest(1560, 640, 40, 60); forest(380, 1230, 90, 90); forest(1000, 1250, 70, 80); forest(1850, 250, 80, 80); forest(700, 560, 50, 60);
    for (let i = 0; i < 220; i++) { const x = r() * WORLD.w, y = r() * WORLD.h; if (free(x, y, 90)) tree(x, y, 0.7 + r() * 0.5); }
    const mount = (cx, cy, n, rad) => { const pts = []; for (let i = 0; i < n; i++) pts.push([cx + (r() - 0.5) * rad * 2.4, cy + (r() - 0.5) * rad * 1.1, 24 + r() * 34]); pts.sort((p, q) => p[1] - q[1]); for (const [x, y, h] of pts) { if (!free(x, y, 70)) continue; g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(x + h * 0.2, y + 2, h * 1.0, h * 0.25, 0, 0, 6.3); g.fill(); g.fillStyle = "#6d6862"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.9, y); g.lineTo(x - h * 0.9, y); g.fill(); g.fillStyle = "#8d877f"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.9, y); g.lineTo(x + h * 0.1, y); g.fill(); g.fillStyle = "#f2f2f2"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.28, y - h * 0.68); g.lineTo(x - h * 0.28, y - h * 0.68); g.fill(); } };
    mount(1640, 700, 36, 120); mount(1790, 450, 18, 70); mount(250, 560, 14, 70); mount(1200, 120, 10, 70); mount(620, 1250, 10, 70);
    // champs près de la capitale, fleurs, rochers
    for (let i = 0; i < 6; i++) { const fx = 880 + (i % 3) * 36, fy = 780 + Math.floor(i / 3) * 30; g.fillStyle = i % 2 ? "#cdb64a" : "#a9983a"; g.fillRect(fx, fy, 32, 24); g.strokeStyle = "rgba(80,60,20,.5)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(fx, fy + k * 5); g.lineTo(fx + 32, fy + k * 5); g.stroke(); } }
    for (let i = 0; i < 700; i++) { const x = r() * WORLD.w, y = r() * WORLD.h; if (!free(x, y, 40)) continue; g.fillStyle = ["#fff", "#ffe36b", "#ff9bd0", "#b9a5ff"][Math.floor(r() * 4)]; g.beginPath(); g.arc(x, y, 1.3, 0, 6.3); g.fill(); }
    for (let i = 0; i < 80; i++) { const x = r() * WORLD.w, y = r() * WORLD.h; if (!free(x, y, 50)) continue; g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(x + 2, y + 3, 7, 3, 0, 0, 6.3); g.fill(); g.fillStyle = "#8c8780"; g.beginPath(); g.ellipse(x, y, 6, 4.5, 0, 0, 6.3); g.fill(); g.fillStyle = "#aaa59c"; g.beginPath(); g.ellipse(x - 1, y - 1.5, 3.5, 2, 0, 0, 6.3); g.fill(); }
    this.bg = c;
  },

  /* ---------- éléments dynamiques ---------- */
  drawCity(ctx, tt, t) {
    const own = tt.owner === "player", lord = tt.owner.startsWith("lord:") ? LORDS.find(l => "lord:" + l.id === tt.owner) : null, rival = tt.owner === "rival", cap = tt.id === "capital";
    const claimed = own || lord || rival, col = own ? "#3f86e8" : lord ? lord.color : rival ? "#e0a437" : "#8c9096";
    const lvl = cap ? Math.max(1, state.player.buildings.senate) : tt.level, s = cap ? 1.3 : 0.78 + Math.min(lvl, 6) * 0.09, bub = isBubble(tt);
    const W = 54 * s, H = 28 * s, hw = 17 * s, dd = 9 * s, hh = 17 * s + Math.min(lvl, 8) * 1.6 * s, rh = 17 * s;
    ctx.save(); ctx.translate(tt.x, tt.y);
    const poly = (pts, fill, stroke, lw) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } };
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(4, 6, W * 1.02, H * 1.05, 0, 0, 6.3); ctx.fill();
    if (claimed) {
      // terrain clôturé
      poly([[0, -H], [W, 0], [0, H], [-W, 0]], "#b99d62", "#7a5b30", 2);
      poly([[0, -H * 0.82], [W * 0.84, 0], [0, H * 0.82], [-W * 0.84, 0]], "#86b04e");
      ctx.strokeStyle = "#5b3d1c"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-W, 0); ctx.lineTo(0, -H); ctx.lineTo(W, 0); ctx.stroke();
      ctx.strokeStyle = "#8a6232"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-W, -3); ctx.lineTo(0, -H - 3); ctx.lineTo(W, -3); ctx.stroke();
      for (let i = 0; i <= 8; i++) { const u = i / 8; for (const sg of [-1, 1]) { const px = sg * W * (1 - u), py = -H * u; if (sg === 1 && i === 8) continue; ctx.fillStyle = "#7a5224"; ctx.fillRect(px - 1.4, py - 8, 2.8, 9); } }
      // maison à toit coloré
      const wl = "#f2ead2", wd = "#d1c29c", rf = own ? "#2f64b8" : lord ? lord.color : "#c8412f";
      const by = 8 * s, lx = cap ? -12 * s : 0;
      ctx.save(); ctx.translate(lx, by);
      poly([[-hw, -hh], [0, -hh + dd], [0, dd], [-hw, 0]], wl, "rgba(0,0,0,.25)", 0.8); poly([[hw, -hh], [0, -hh + dd], [0, dd], [hw, 0]], wd, "rgba(0,0,0,.25)", 0.8);
      ctx.fillStyle = "#4a2f1b"; ctx.fillRect(-hw * 0.5, -hh * 0.5 + dd * 0.35, hw * 0.3, hh * 0.45); ctx.fillStyle = "#7a98b5"; ctx.fillRect(hw * 0.25, -hh * 0.75 + dd * 0.4, hw * 0.3, hh * 0.28);
      poly([[0, -hh - dd - 2], [hw + 3, -hh], [0, -hh + dd + 2], [-hw - 3, -hh]], "#a3321f"); const A = [0, -hh - rh];
      poly([[-hw - 3, -hh], [0, -hh + dd + 2], A], rf, "rgba(0,0,0,.3)", 0.8); poly([[hw + 3, -hh], [0, -hh + dd + 2], A], "rgba(0,0,0,.28)"); poly([[hw + 3, -hh], [0, -hh + dd + 2], A], rf, "rgba(0,0,0,.3)", 0.8); poly([[hw + 3, -hh], [0, -hh + dd + 2], A], "rgba(0,0,0,.25)");
      if (lvl >= 3 || cap) for (const sx of [-1, 1]) { const tx = sx * W * 0.62, ty = 2; ctx.fillStyle = wl; ctx.fillRect(tx - 5 * s, ty - 24 * s, 10 * s, 24 * s); ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(tx, ty - 24 * s, 5 * s, 24 * s); poly([[tx - 7 * s, ty - 24 * s], [tx, ty - 38 * s], [tx + 7 * s, ty - 24 * s]], rf, "rgba(0,0,0,.3)", 0.8); }
      if (cap) { ctx.save(); ctx.translate(26 * s, 4 * s); poly([[-10 * s, -10 * s], [0, -10 * s + 5 * s], [0, 5 * s], [-10 * s, 0]], wl); poly([[10 * s, -10 * s], [0, -10 * s + 5 * s], [0, 5 * s], [10 * s, 0]], wd); poly([[0, -10 * s - 6 * s], [12 * s, -10 * s], [0, -10 * s + 6 * s], [-12 * s, -10 * s]], "#a3321f"); poly([[-12 * s, -10 * s], [0, -10 * s + 6 * s], [0, -26 * s]], rf); poly([[12 * s, -10 * s], [0, -10 * s + 6 * s], [0, -26 * s]], "rgba(0,0,0,.25)"); ctx.restore(); }
      ctx.restore();
      // drapeau
      const fy = by - hh - rh; ctx.strokeStyle = "#ddd"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(lx, fy); ctx.lineTo(lx, fy - 16); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(lx, fy - 16); for (let i = 0; i <= 8; i++) ctx.lineTo(lx + i * 1.5, fy - 16 + Math.sin(t * 5 + i * 0.6) * 1.6); for (let i = 8; i >= 0; i--) ctx.lineTo(lx + i * 1.5, fy - 10 + Math.sin(t * 5 + i * 0.6) * 1.6); ctx.fill();
      // petites dépendances
      if (lvl >= 2) { for (const [px, py] of [[-W * 0.55, H * 0.1], [W * 0.5, H * 0.28]]) { ctx.fillStyle = "#e0d4b0"; ctx.fillRect(px - 5, py - 7, 10, 7); poly([[px - 7, py - 7], [px, py - 14], [px + 7, py - 7]], "#9c3b27"); } }
    } else { // ruines
      poly([[0, -H * 0.7], [W * 0.7, 0], [0, H * 0.7], [-W * 0.7, 0]], "#8d8868");
      ctx.fillStyle = "#a8a398"; ctx.fillRect(-14, -12, 10, 14); ctx.fillRect(6, -20, 10, 24); ctx.fillStyle = "#85807a"; ctx.fillRect(-3, -6, 6, 8); ctx.fillStyle = "#6e6a62"; ctx.beginPath(); ctx.moveTo(6, -20); ctx.lineTo(11, -27); ctx.lineTo(16, -20); ctx.fill();
    }
    // bulle de protection
    if (bub) {
      const R = 64 * s, cy = -14 * s, dg = ctx.createRadialGradient(-R * 0.25, cy - R * 0.3, R * 0.1, 0, cy, R); dg.addColorStop(0, "rgba(220,245,255,.26)"); dg.addColorStop(0.7, "rgba(170,225,255,.16)"); dg.addColorStop(1, "rgba(235,250,255,.55)");
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, cy, R, 0, 6.3); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.2 * Math.sin(t * 2)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, cy, R * 0.84, 3.7, 4.6); ctx.stroke();
    }
    ctx.restore();
    if (own) for (let i = 0; i < 3; i++) { const p = ((t * 0.4 + i / 3) % 1); ctx.fillStyle = `rgba(235,235,235,${0.35 * (1 - p)})`; ctx.beginPath(); ctx.arc(tt.x + 12 + Math.sin(p * 6 + i) * 5, tt.y - 38 * s - p * 26, 2.5 + p * 5, 0, 6.3); ctx.fill(); }
    if (own) { const by = Math.sin(t * 3) * 3, py = tt.y - 78 * s + by; ctx.fillStyle = "#2fbf4f"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tt.x, py, 8, 0, 6.3); ctx.moveTo(tt.x - 6, py + 4); ctx.lineTo(tt.x, py + 16); ctx.lineTo(tt.x + 6, py + 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(tt.x, py, 3, 0, 6.3); ctx.fill(); }
    ctx.font = "bold 10.5px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; const label = cap ? "Lyon" : tt.name, ly = tt.y + H + 14;
    ctx.lineWidth = 3.2; ctx.strokeStyle = "rgba(10,20,10,.85)"; ctx.strokeText(label, tt.x, ly); ctx.fillStyle = own ? "#9fd0ff" : "#fff"; ctx.fillText(label, tt.x, ly);
    if (claimed) { ctx.fillStyle = "#b8281f"; ctx.beginPath(); ctx.arc(tt.x - W - 2, tt.y - 6, 8, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#ffe2b0"; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "bold 10px Poppins, sans-serif"; ctx.fillText(lvl, tt.x - W - 2, tt.y - 2.6); }
    if (lord) { ctx.font = `12px ${EMOJI_FONT}`; ctx.fillText(lord.icon, tt.x + W - 2, tt.y - 6); }
    return 60 * s;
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
  drawTroop(ctx, x, y, col, n, dir, t, icon) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 6, 6 + n * 2.2, 3, 0, 0, 6.3); ctx.fill();
    for (let i = 0; i < n; i++) { const ox = (i % 3 - 1) * 8 - dir * Math.floor(i / 3) * 8, oy = Math.floor(i / 3) * 3 + Math.sin(t * 9 + i) * 1.2 - 4; ctx.fillStyle = col; ctx.fillRect(ox - 2, oy - 7, 4, 8); ctx.fillStyle = "#f0c9a0"; ctx.beginPath(); ctx.arc(ox, oy - 10, 2.7, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#ddd"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox + dir * 3, oy - 2); ctx.lineTo(ox + dir * 3, oy - 15); ctx.stroke(); }
    ctx.strokeStyle = "#ddd"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -28); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(dir * 13, -24 + Math.sin(t * 6) * 1.5); ctx.lineTo(0, -19); ctx.fill();
    if (icon) { ctx.fillStyle = "rgba(10,10,20,.85)"; ctx.beginPath(); ctx.arc(0, -38, 10, 0, 6.3); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); ctx.font = `12px ${EMOJI_FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(icon, 0, -37); }
    ctx.restore();
  },
  drawCart(ctx, x, y, dir, t) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = "#8a5a35"; ctx.fillRect(-8, -8, 16, 7); ctx.fillStyle = "#e6d3a1"; ctx.beginPath(); ctx.arc(0, -9, 7, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(-5, 0, 3, 0, 6.3); ctx.arc(5, 0, 3, 0, 6.3); ctx.fill(); ctx.fillStyle = "#6b4a2b"; ctx.beginPath(); ctx.ellipse(dir * 14, -3 + Math.sin(t * 8) * 0.8, 6, 4, 0, 0, 6.3); ctx.fill(); ctx.restore();
  },
  spawnAmbient() {
    const pick = this.edges[Math.floor(Math.random() * this.edges.length)], rev = Math.random() < 0.5, lord = Math.random() < 0.6 ? LORDS[Math.floor(Math.random() * LORDS.length)] : null;
    this.ambient.push({ a: rev ? pick[1] : pick[0], b: rev ? pick[0] : pick[1], u: 0, v: 0.05 + Math.random() * 0.04, lord, n: 3 + Math.floor(Math.random() * 4) });
    if (lord && Math.random() < 0.3) addNews(NEWS_TEMPLATES.wander[Math.floor(Math.random() * 2)].replace("{lord}", lord.name).replace("{place}", getTerritory(pick[0]).name), "world");
  },

  /* ========================== DESSIN ========================== */
  draw(t, dt) {
    if (!this.ctx || !this.W) { this.resize(); return; }
    const ctx = this.ctx, c = this.cam, dpr = this.dpr;
    if (this.goal) { const k = 1 - Math.pow(0.001, dt); c.x += (this.goal.x - c.x) * k; c.y += (this.goal.y - c.y) * k; c.z += (this.goal.z - c.z) * k; this.clampCam(); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#1c2a1a"; ctx.fillRect(0, 0, this.W, this.H);
    ctx.save(); ctx.translate(this.W / 2, this.H / 2); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y);
    if (this.fx && this.fx.shake > 0) ctx.translate(rnd(-this.fx.shake, this.fx.shake), rnd(-this.fx.shake, this.fx.shake));
    ctx.drawImage(this.bg, 0, 0, WORLD.w, WORLD.h);
    const vx0 = c.x - this.W / c.z / 2 - 80, vx1 = c.x + this.W / c.z / 2 + 80, vy0 = c.y - this.H / c.z / 2 - 80, vy1 = c.y + this.H / c.z / 2 + 120;
    const vis = e => e.x > vx0 && e.x < vx1 && e.y > vy0 && e.y < vy1;

    // trafic ambiant
    this.spawnT -= dt; if (this.spawnT <= 0 && this.ambient.length < 9) { this.spawnAmbient(); this.spawnT = 2 + Math.random() * 4; }
    for (const e of this.ambient) e.u += e.v * dt; this.ambient = this.ambient.filter(e => e.u < 1);

    this.hits = [];
    const items = [];
    for (const tt of state.territories) { items.push({ y: tt.y, f: () => { const r = this.drawCity(ctx, tt, t); } }); this.hits.push({ kind: "city", id: tt.id, x: tt.x, y: tt.y, r: tt.id === "capital" ? 70 : 52 }); }
    for (const m of state.monsters) if (m.alive !== false) { items.push({ y: m.y, f: () => this.drawMonster(ctx, m, t) }); this.hits.push({ kind: "monster", id: m.id, x: m.x, y: m.y, r: 30 }); }
    for (const n of state.nodes) { items.push({ y: n.y, f: () => this.drawNode(ctx, n, t) }); this.hits.push({ kind: "node", id: n.id, x: n.x, y: n.y, r: 20 }); }
    for (const e of this.ambient) { const p = this.pointOn(e.a, e.b, e.u), q = this.pointOn(e.a, e.b, Math.min(1, e.u + 0.02)), dir = q.x >= p.x ? 1 : -1; items.push({ y: p.y, f: () => e.lord ? this.drawTroop(ctx, p.x, p.y, e.lord.color, e.n, dir, t, e.lord.icon) : this.drawCart(ctx, p.x, p.y, dir, t) }); }
    items.sort((a, b) => a.y - b.y); for (const it of items) it.f();

    // marches du joueur : chemin pointillé cyan comme dans les jeux de guerre
    for (const m of state.marches) {
      const A = targetPos("city", "capital"), B = targetPos(m.kind, m.tid), back = m.phase === "back";
      ctx.save(); ctx.strokeStyle = back ? "rgba(255,220,120,.9)" : "rgba(90,230,255,.95)"; ctx.lineWidth = 3.2; ctx.setLineDash([2, 9]); ctx.lineCap = "round"; ctx.lineDashOffset = (back ? 1 : -1) * t * 22;
      ctx.shadowColor = back ? "#ffcc55" : "#23d6ff"; ctx.shadowBlur = 6; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); ctx.restore();
      const u = clampN((Date.now() - m.start) / (m.end - m.start), 0, 1), p = { x: A.x + (B.x - A.x) * (back ? 1 - u : u), y: A.y + (B.y - A.y) * (back ? 1 - u : u) };
      const dir = (B.x - A.x) * (back ? -1 : 1) >= 0 ? 1 : -1;
      this.drawTroop(ctx, p.x, p.y, back ? "#ffd24a" : "#3f86e8", Math.min(8, 3 + Math.floor(totalTroops(m.troops) / 40)), dir, t, heroData(m.heroId) ? heroData(m.heroId).icon : "⚔️");
      ctx.font = "bold 11px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.8)"; ctx.fillStyle = "#fff"; const txt = fmtDuration((m.end - Date.now()) / 1000); ctx.strokeText(txt, p.x, p.y - 56); ctx.fillText(txt, p.x, p.y - 56);
    }

    if (this.fx) this.drawFx(ctx, t, dt);

    ctx.strokeStyle = "rgba(20,20,20,.7)"; ctx.lineWidth = 1.4;
    for (const b of this.birds) { b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt * 0.5; b.a += (Math.random() - 0.5) * 0.05; if (b.x < -20) b.x = WORLD.w + 10; if (b.x > WORLD.w + 20) b.x = -10; if (b.y < 0) b.y = WORLD.h; if (b.y > WORLD.h) b.y = 0; if (!vis(b)) continue; const f = Math.sin(t * 9 + b.x) * 3; ctx.beginPath(); ctx.moveTo(b.x - 5, b.y - f); ctx.quadraticCurveTo(b.x, b.y + 1, b.x + 5, b.y - f); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,.17)";
    for (const cl of this.clouds) { cl.x += cl.v * dt; if (cl.x > WORLD.w + 160) cl.x = -180; if (!vis(cl)) continue; ctx.beginPath(); ctx.ellipse(cl.x, cl.y, 80 * cl.s, 28 * cl.s, 0, 0, 6.3); ctx.ellipse(cl.x + 46 * cl.s, cl.y + 7, 56 * cl.s, 22 * cl.s, 0, 0, 6.3); ctx.fill(); }
    ctx.restore();

    const light = dayLight(); if (light < 0.85) { ctx.fillStyle = `rgba(8,12,40,${(0.85 - light) * 0.2})`; ctx.fillRect(0, 0, this.W, this.H); }
    if (this.fx) this.drawFxScreen(ctx);
    const cc = document.getElementById("mapCoords"); if (cc) cc.textContent = `X:${Math.round(c.x)}  Y:${Math.round(c.y)}  ·  ×${c.z.toFixed(1)}`;
  },

  /* ================= COMBAT SUR LA CARTE ================= */
  startBattleFx(o) {
    return new Promise(resolve => {
      const to = targetPos(o.kind, o.tid), from = o.from || targetPos("city", "capital");
      let dx = from.x - to.x, dy = from.y - to.y; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const scale = Math.max(1, Math.max(totalTroops(o.result.initialA), totalTroops(o.result.initialD)) / 70);
      this.fx = { o, to, L: { x: dx, y: dy }, P: { x: -dy, y: dx }, scale, round: -1, start: performance.now(), speed: 1, banner: null, floaters: [], sparks: [], flames: [], shake: 0, flash: 0, ended: false, outcomeT: 0, resolve, maxR: o.result.rounds.length, ROUND_MS: 1600, snap: null };
      this.fx.snap = this.snapshot(-1);
      this.goal = { x: to.x + dx * 30, y: to.y + dy * 30, z: Math.min(2.4, Math.max(this.cam.z, 1.7)) };
      const h = document.getElementById("mapBattle"); h.classList.remove("hidden");
      document.getElementById("mbA").textContent = o.aName; document.getElementById("mbD").textContent = o.dName;
      document.getElementById("mbSpeed").onclick = () => { this.fx.speed = this.fx.speed >= 2 ? 1 : 2.4; document.getElementById("mbSpeed").textContent = this.fx.speed > 1 ? "⏩ ×2" : "⏩"; };
      document.getElementById("mbSkip").onclick = () => { this.fx.speed = 14; };
      this.setHud(this.fx.snap); Sound.play("horn");
    });
  },
  snapshot(i) { const o = this.fx.o.result; if (i < 0) return { a: o.initialA, d: o.initialD, ma: 85, md: 85, round: 0 }; const r = o.rounds[Math.min(i, o.rounds.length - 1)]; return { a: r.a, d: r.d, ma: r.moraleA, md: r.moraleD, round: r.number }; },
  setHud(s) {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set("mbAc", `${totalTroops(s.a).toLocaleString("fr-FR")} 🗡️`); set("mbDc", `${totalTroops(s.d).toLocaleString("fr-FR")} 🗡️`); set("mbRound", s.round ? `Round ${s.round}` : "En position");
    document.getElementById("mbAm").style.width = Math.max(0, s.ma) + "%"; document.getElementById("mbDm").style.width = Math.max(0, s.md) + "%";
  },
  enterRound(i) {
    const f = this.fx, r = f.o.result.rounds[i]; f.round = i; f.snap = this.snapshot(i); this.setHud(f.snap);
    const idx = f.o.result.log.indexOf(`ROUND ${r.number}`), logLine = f.o.result.log.slice(idx + 1).find(l => !l.startsWith("ROUND")) || "";
    document.getElementById("mbLog").textContent = logLine.slice(0, 90);
    for (const ev of r.events) {
      if (ev.type === "skill") { f.banner = { t: 0, text: ev.skill, icon: ev.skillIcon, hero: ev.hero, heroIcon: ev.heroIcon, side: ev.side }; f.flash = 1; f.shake = 8; Sound.play("skill"); f.ring = { t: 0, side: ev.side }; }
      else if (ev.type === "burn") { for (let k = 0; k < 14; k++) f.flames.push(this.newFlame(f.to, 40)); }
      else if (ev.type === "hit") {
        if (ev.losses > 0 || ev.immune) { const side = ev.side === "a" ? 1 : -1; const pos = ev.side === "a" ? this.groupPos("d", 0, 0) : this.groupPos("a", 0, 0); f.floaters.push({ t: 0, x: pos.x + rnd(-14, 14), y: pos.y - 30 + rnd(-8, 8), text: ev.immune ? "IMMUNISÉ" : `-${ev.losses}`, col: ev.immune ? "#7fe0ff" : "#ff6b6b" }); }
        const ranged = ["archers", "balistes", "mages"].includes(ev.unit); if (ranged) for (let k = 0; k < 5; k++) f.floaters.push({ shot: true, t: -k * 0.09, from: ev.side, unit: ev.unit, y: rnd(-18, 18) });
      }
    }
    Sound.play("clash");
  },
  groupPos(side, col, row) {
    const f = this.fx, L = f.L, P = f.P, base = side === "a" ? 78 : 26, sign = side === "a" ? 1 : 0;
    const d = base + col * 15 * (side === "a" ? 1 : -1) * -1;
    const lunge = this.lungeAmt();
    const along = (side === "a" ? 78 - lunge : 26 + lunge * 0.4) + (side === "a" ? col * 15 : -col * 15);
    return { x: f.to.x + L.x * along + P.x * (row - 1.5) * 17, y: f.to.y + L.y * along + P.y * (row - 1.5) * 17 + 6 };
  },
  lungeAmt() { const f = this.fx; if (!f) return 0; const ph = ((performance.now() - f.start) * f.speed % f.ROUND_MS) / f.ROUND_MS; return ph > 0.1 && ph < 0.55 ? Math.sin((ph - 0.1) / 0.45 * Math.PI) * 26 : 0; },
  newFlame(to, spread) { return { x: to.x + rnd(-spread, spread), y: to.y + rnd(-10, 10), vy: rnd(14, 34), life: 0, max: rnd(0.8, 1.6), r: rnd(3, 8) }; },

  drawFx(ctx, t, dt) {
    const f = this.fx, o = f.o, res = o.result, now = performance.now(), el = (now - f.start) * f.speed;
    const idx = Math.floor(el / f.ROUND_MS);
    if (!f.ended) {
      if (idx > f.round && f.round < f.maxR - 1) this.enterRound(f.round + 1);
      if (f.round >= f.maxR - 1 && el > (f.maxR + 0.5) * f.ROUND_MS) { f.ended = true; f.outcomeT = 0; f.snap = { a: res.a.troops, d: res.d.troops, ma: res.a.morale, md: res.d.morale, round: f.maxR }; this.setHud(f.snap); Sound.play(res.won ? "win" : "lose"); }
      if (!f.maxR) { f.ended = true; }
    }
    const d = dt * f.speed;
    f.shake = Math.max(0, f.shake - d * 20); f.flash = Math.max(0, f.flash - d * 2); if (f.banner) { f.banner.t += d; if (f.banner.t > 1.7) f.banner = null; }
    if (f.ring) { f.ring.t += d; if (f.ring.t > 1) f.ring = null; }
    const phase = ((el % f.ROUND_MS) / f.ROUND_MS), swapped = f.round >= 0 && res.rounds[f.round] && res.rounds[f.round].swapped, lunge = f.ended ? 0 : this.lungeAmt();
    const monster = o.kind === "monster" ? MONSTER_TYPES.find(m => m.id === o.monsterType) : null;
    const to = f.to;
    // flammes sur la cible
    const prog = f.maxR ? Math.max(0, f.round + 1) / f.maxR : 0;
    if (Math.random() < d * (3 + prog * 22) && !(monster && !f.ended)) f.flames.push(this.newFlame(to, 36));
    for (const fl of f.flames) { fl.life += d; fl.y -= fl.vy * d; }
    f.flames = f.flames.filter(fl => fl.life < fl.max);
    for (const fl of f.flames) { const p = fl.life / fl.max; ctx.fillStyle = p < 0.35 ? `rgba(255,${200 - p * 300 | 0},60,${0.85 - p})` : `rgba(${90 + (1 - p) * 100 | 0},70,60,${0.55 * (1 - p)})`; ctx.beginPath(); ctx.arc(fl.x + Math.sin(fl.life * 9) * 2, fl.y, fl.r * (1 - p * 0.5), 0, 6.3); ctx.fill(); }
    // armées
    const kinds = Object.keys(TROOPS), aKinds = kinds.filter(k => (f.snap.a[k] || 0) > 0), dKinds = kinds.filter(k => (f.snap.d[k] || 0) > 0);
    const draw = (side, counts, ks, col) => {
      let i = 0; const dir = side === "a" ? (f.L.x > 0 ? -1 : 1) : (f.L.x > 0 ? 1 : -1);
      for (const k of ks) { const n = Math.max(1, Math.ceil(counts[k] / f.scale)); for (let j = 0; j < n && i < 40; j++, i++) { const col2 = Math.floor(i / 4), row = i % 4, pos = this.groupPos(side, col2, row); drawSoldier(ctx, pos.x + (col2 % 2) * 4, pos.y, col, k, t, dir, 0, 0.95); } }
    };
    draw("a", f.snap.a, aKinds, swapped ? "#e8b84a" : (f.o.aCol || "#3f86e8"));
    if (monster) {
      const hp = f.ended ? (res.won ? 0 : 1) : clampN(totalTroops(f.snap.d) / Math.max(1, totalTroops(res.initialD)), 0, 1);
      if (hp > 0 || !f.ended) { const sh = f.ended ? 0 : Math.sin(t * 30) * (lunge > 4 ? 2 : 0); ctx.save(); ctx.translate(to.x + f.L.x * 30 + sh, to.y + f.L.y * 30); ctx.font = `${60 * (0.6 + hp * 0.5)}px ${EMOJI_FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(monster.icon, 0, -8); ctx.fillStyle = "#000a"; ctx.fillRect(-24, 26, 48, 6); ctx.fillStyle = hp > 0.4 ? "#4bc97a" : "#e05252"; ctx.fillRect(-23, 27, 46 * hp, 4); ctx.restore(); }
    } else draw("d", f.snap.d, dKinds, f.o.dCol || "#e0524f");
    // projectiles
    for (const s of f.floaters) {
      if (!s.shot) continue; s.t += d; if (s.t < 0) continue; const p = s.t / 0.55; if (p > 1) continue;
      const fromA = s.from === "a", A = this.groupPos("a", 1, 1.5), D = this.groupPos("d", 0, 1.5), a = fromA ? A : D, b = fromA ? D : A;
      const x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p - Math.sin(p * Math.PI) * 30 + s.y * 0.3;
      if (s.unit === "mages") { ctx.fillStyle = "#c79bff"; ctx.shadowColor = "#b07cff"; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0; }
      else { ctx.strokeStyle = "#f5e9c0"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (b.x - a.x) * 0.06, y + 2); ctx.stroke(); }
    }
    // étincelles de choc
    if (!f.ended && lunge > 20 && Math.random() < 0.7) { const m = { x: to.x + f.L.x * 52, y: to.y + f.L.y * 52 }; for (let k = 0; k < 4; k++) f.sparks.push({ x: m.x + rnd(-14, 14), y: m.y + rnd(-14, 14) - 10, vx: rnd(-60, 60), vy: rnd(-80, -10), life: 0 }); }
    for (const s of f.sparks) { s.life += d; s.x += s.vx * d; s.y += s.vy * d; s.vy += 160 * d; }
    f.sparks = f.sparks.filter(s => s.life < 0.5);
    ctx.fillStyle = "#ffe9a0"; for (const s of f.sparks) ctx.fillRect(s.x, s.y, 2.2, 2.2);
    if (!f.ended && lunge > 18) { const m = { x: to.x + f.L.x * 52, y: to.y + f.L.y * 52 - 14 }; ctx.font = `20px ${EMOJI_FONT}`; ctx.textAlign = "center"; ctx.fillText("⚔️", m.x, m.y); }
    // anneau de compétence
    if (f.ring) { const m = f.ring.side === "a" ? this.groupPos("a", 1, 1.5) : this.groupPos("d", 0, 1.5), p = f.ring.t; ctx.strokeStyle = `rgba(255,215,100,${1 - p})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(m.x, m.y, 20 + p * 90, 0, 6.3); ctx.stroke(); }
    // dégâts flottants
    ctx.font = "bold 16px Poppins, sans-serif"; ctx.textAlign = "center";
    for (const s of f.floaters) { if (s.shot) continue; s.t += d; ctx.globalAlpha = clampN(1 - s.t / 1.2, 0, 1); ctx.lineWidth = 3; ctx.strokeStyle = "#000c"; ctx.strokeText(s.text, s.x, s.y - s.t * 34); ctx.fillStyle = s.col; ctx.fillText(s.text, s.x, s.y - s.t * 34); }
    ctx.globalAlpha = 1; f.floaters = f.floaters.filter(s => s.shot ? s.t < 0.7 : s.t < 1.2);
    // fin
    if (f.ended) { f.outcomeT += dt; if (f.outcomeT > 1.6 && !f.done) { f.done = true; this.endFx(); } }
  },
  drawFxScreen(ctx) {
    const f = this.fx; if (!f) return;
    if (f.flash > 0) { ctx.fillStyle = `rgba(255,230,160,${f.flash * 0.4})`; ctx.fillRect(0, 0, this.W, this.H); }
    if (f.banner) {
      const p = f.banner.t / 1.7, a = p < 0.12 ? p / 0.12 : p > 0.8 ? (1 - p) / 0.2 : 1; ctx.globalAlpha = clampN(a, 0, 1);
      const y = this.H * 0.3; const gg = ctx.createLinearGradient(0, 0, this.W, 0); gg.addColorStop(0, "rgba(10,8,20,0)"); gg.addColorStop(0.2, "rgba(10,8,20,.88)"); gg.addColorStop(0.8, "rgba(10,8,20,.88)"); gg.addColorStop(1, "rgba(10,8,20,0)");
      ctx.fillStyle = gg; ctx.fillRect(0, y, this.W, 74); ctx.textAlign = "center";
      ctx.fillStyle = "#ffd978"; ctx.font = "bold 22px Cinzel, serif"; ctx.fillText(`${f.banner.icon} ${f.banner.text}`, this.W / 2, y + 34); ctx.fillStyle = "#fff"; ctx.font = "13px Poppins, sans-serif"; ctx.fillText(`${f.banner.heroIcon} ${f.banner.hero}`, this.W / 2, y + 56); ctx.globalAlpha = 1;
    }
    if (f.ended) { const won = f.o.playerWon; ctx.textAlign = "center"; ctx.font = "bold 40px Cinzel, serif"; ctx.lineWidth = 6; ctx.strokeStyle = "rgba(0,0,0,.8)"; const txt = won ? "VICTOIRE" : "DÉFAITE"; ctx.globalAlpha = clampN(f.outcomeT * 2, 0, 1); ctx.strokeText(txt, this.W / 2, this.H * 0.4); ctx.fillStyle = won ? "#ffd24a" : "#ff6b6b"; ctx.fillText(txt, this.W / 2, this.H * 0.4); ctx.globalAlpha = 1; }
    const sw = f.round >= 0 && f.o.result.rounds[f.round] && f.o.result.rounds[f.round].swapped;
    if (sw && !f.ended) { ctx.textAlign = "center"; ctx.fillStyle = "rgba(190,120,255,.95)"; ctx.font = "bold 13px Poppins, sans-serif"; ctx.fillText("🌀 RÔLES INVERSÉS", this.W / 2, this.H * 0.2); }
  },
  endFx(abort) {
    const f = this.fx; if (!f) return;
    this.fx = null; document.getElementById("mapBattle").classList.add("hidden"); f.resolve();
  }
};

/* =========================================================
   VILLE (vue portrait, bâtiments cliquables)
   ========================================================= */
const City = {
  canvas: null, ctx: null, W: 420, H: 720, folk: [], smoke: [], birds: [], boxes: [], sc: 1, ox: 0, oy: 0,
  pos: { senate: [210, 250], barracks: [100, 370], forge: [320, 375], tavern: [100, 495], farm: [322, 500], lumber: [98, 625], quarry: [320, 630], walls: [210, 112] },
  init() {
    this.canvas = document.getElementById("cityCanvas"); if (!this.canvas) return; this.ctx = this.canvas.getContext("2d");
    const r = seeded(3);
    for (let i = 0; i < 16; i++) this.folk.push({ x: r() * 420, y: 330 + r() * 330, vx: (r() < 0.5 ? -1 : 1) * (8 + r() * 12), c: ["#c0504d", "#4f81bd", "#9bbb59", "#8064a2", "#f79646"][i % 5] });
    for (let i = 0; i < 4; i++) this.birds.push({ x: r() * 420, y: 40 + r() * 80, v: 18 + r() * 14 });
    this.bg = null;
    const c = this.canvas;
    c.addEventListener("pointerup", e => { const w = this.toLogical(e.offsetX, e.offsetY); for (const b of [...this.boxes].reverse()) if (w.x > b.x0 && w.x < b.x1 && w.y > b.y0 && w.y < b.y1) { Sound.play("click"); openBuilding(b.id); return; } });
    window.addEventListener("resize", () => this.resize()); this.resize();
  },
  resize() { if (!this.canvas) return; const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return; const dpr = Math.min(2, window.devicePixelRatio || 1); this.canvas.width = w * dpr; this.canvas.height = h * dpr; this.dpr = dpr; this.sc = Math.max(w / this.W, h / this.H); this.ox = (w - this.W * this.sc) / 2; this.oy = (h - this.H * this.sc) / 2; this.cw = w; this.ch = h; },
  toLogical(x, y) { return { x: (x - this.ox) / this.sc, y: (y - this.oy) / this.sc }; },
  poly(ctx, pts, fill, stroke, lw) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } },
  /* boîte isométrique : (x,y) = centre du sol */
  iso(ctx, x, y, fw, h, wl, wr, roof, rh, roofCol) {
    const fd = fw / 2, P = this.poly; ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(fw * 0.25, fd * 0.3, fw * 1.1, fd * 1.15, 0, 0, 6.3); ctx.fill();
    P(ctx, [[-fw, -h], [0, -h + fd], [0, fd], [-fw, 0]], wl, "rgba(0,0,0,.3)", 0.8); P(ctx, [[fw, -h], [0, -h + fd], [0, fd], [fw, 0]], wr, "rgba(0,0,0,.3)", 0.8);
    const A = [0, -h - rh], ov = fw * 0.12;
    P(ctx, [[0, -h - fd - ov], [fw + ov, -h], [0, -h + fd + ov], [-fw - ov, -h]], "rgba(0,0,0,.45)");
    P(ctx, [[-fw - ov, -h], [0, -h + fd + ov], A], roofCol, "rgba(0,0,0,.35)", 0.8); P(ctx, [[fw + ov, -h], [0, -h + fd + ov], A], roofCol, "rgba(0,0,0,.35)", 0.8); P(ctx, [[fw + ov, -h], [0, -h + fd + ov], A], "rgba(0,0,0,.3)");
    ctx.restore(); return { x0: x - fw - ov - 4, x1: x + fw + ov + 4, y0: y - h - rh - 8, y1: y + fd + 6, top: y - h - rh };
  },
  badge(ctx, x, y, lv, working) { ctx.fillStyle = working ? "#e0a020" : "#2e9a45"; ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "bold 11px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(lv, x, y + 0.5); },
  label(ctx, id, x, y, working) {
    const txt = BUILDINGS[id].name; ctx.font = "bold 10px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.lineWidth = 3; ctx.strokeStyle = working ? "rgba(90,50,0,.95)" : "rgba(10,25,10,.85)"; ctx.strokeText(txt, x, y); ctx.fillStyle = "#fff"; ctx.fillText(txt, x, y);
  },
  renderBg() {
    const c = document.createElement("canvas"); c.width = this.W * 2; c.height = this.H * 2; const g = c.getContext("2d"); g.scale(2, 2); const r = seeded(11);
    const gr = g.createLinearGradient(0, 0, 0, this.H); gr.addColorStop(0, "#5f9a3a"); gr.addColorStop(0.5, "#74ab44"); gr.addColorStop(1, "#5c9438"); g.fillStyle = gr; g.fillRect(0, 0, this.W, this.H);
    for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? `rgba(160,205,85,${0.08 + r() * 0.1})` : `rgba(30,80,30,${0.07 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 420, r() * 720, 20 + r() * 50, 10 + r() * 24, r() * 3, 0, 6.3); g.fill(); }
    for (let i = 0; i < 3000; i++) { const x = r() * 420, y = r() * 720; g.strokeStyle = r() < 0.5 ? "rgba(40,95,30,.4)" : "rgba(175,220,95,.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 3); g.stroke(); }
    // falaise / montagne en haut
    g.fillStyle = "#6a6559"; g.beginPath(); g.moveTo(0, 0); g.lineTo(420, 0); g.lineTo(420, 54); for (let x = 420; x >= 0; x -= 14) g.lineTo(x, 54 + Math.sin(x * 0.07) * 8 + r() * 6); g.fill();
    g.fillStyle = "#85806f"; g.beginPath(); g.moveTo(0, 0); g.lineTo(420, 0); g.lineTo(420, 30); for (let x = 420; x >= 0; x -= 14) g.lineTo(x, 28 + Math.sin(x * 0.05) * 6); g.fill();
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 56, 420, 6);
    // rivière en bas avec pont
    g.strokeStyle = "rgba(20,60,40,.5)"; g.lineWidth = 40; g.lineCap = "round"; g.beginPath(); g.moveTo(-10, 700); g.bezierCurveTo(120, 668, 260, 720, 430, 686); g.stroke();
    g.strokeStyle = "#2f74ab"; g.lineWidth = 32; g.stroke(); g.strokeStyle = "rgba(160,215,245,.5)"; g.lineWidth = 11; g.stroke();
    // routes en terre
    g.strokeStyle = "#cdb27a"; g.lineCap = "round"; g.lineWidth = 22; g.beginPath(); g.moveTo(210, 120); g.lineTo(210, 300); g.bezierCurveTo(210, 340, 200, 380, 205, 430); g.lineTo(210, 660); g.stroke();
    g.lineWidth = 14; g.beginPath(); g.moveTo(100, 380); g.lineTo(320, 385); g.moveTo(100, 505); g.lineTo(322, 510); g.moveTo(98, 632); g.lineTo(320, 638); g.stroke();
    g.strokeStyle = "rgba(255,240,200,.3)"; g.lineWidth = 4; g.beginPath(); g.moveTo(210, 120); g.lineTo(210, 660); g.stroke();
    // arbres
    const tree = (x, y, s) => { g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(x + 3 * s, y + 6 * s, 9 * s, 3 * s, 0, 0, 6.3); g.fill(); g.fillStyle = "#4a3320"; g.fillRect(x - 1.5 * s, y - 2 * s, 3 * s, 8 * s); for (let k = 0; k < 3; k++) { g.fillStyle = "#1f5230"; g.beginPath(); g.moveTo(x, y - 20 * s + k * 7 * s); g.lineTo(x + (11 - k * 1.5) * s, y - 2 * s + k * 5 * s); g.lineTo(x - (11 - k * 1.5) * s, y - 2 * s + k * 5 * s); g.fill(); g.fillStyle = "#347a45"; g.beginPath(); g.moveTo(x, y - 20 * s + k * 7 * s); g.lineTo(x + (11 - k * 1.5) * s, y - 2 * s + k * 5 * s); g.lineTo(x, y - 2 * s + k * 5 * s); g.fill(); } };
    const trees = []; for (const [cx, cy, n, rad] of [[40, 160, 14, 40], [385, 170, 12, 36], [30, 440, 8, 30], [395, 440, 8, 30], [210, 690, 0, 1]]) for (let i = 0; i < n; i++) trees.push([cx + (r() - 0.5) * rad * 2, cy + (r() - 0.5) * rad * 2, 0.8 + r() * 0.5]);
    for (const [x, y] of [[20, 300], [400, 300], [30, 565], [395, 570], [160, 440], [262, 445], [160, 575], [262, 570]]) trees.push([x, y, 0.8 + r() * 0.4]);
    trees.sort((a, b) => a[1] - b[1]); for (const [x, y, s] of trees) tree(x, y, s);
    // parcelles libres (diamants pointillés)
    g.strokeStyle = "rgba(255,255,255,.5)"; g.setLineDash([5, 4]); g.lineWidth = 1.5; for (const [x, y] of [[210, 345], [210, 450], [210, 560]]) { g.beginPath(); g.moveTo(x - 38, y); g.lineTo(x, y - 19); g.lineTo(x + 38, y); g.lineTo(x, y + 19); g.closePath(); g.stroke(); } g.setLineDash([]);
    this.bg = c;
  },
  draw(t, dt) {
    if (!this.ctx) return; if (!this.cw) this.resize(); if (!this.cw) return; if (!this.bg) this.renderBg();
    const ctx = this.ctx, d = this.dpr, L = dayLight(), B = state.player.buildings, lit = L < 0.45, P = (a, f, s, l) => this.poly(ctx, a, f, s, l);
    ctx.setTransform(d * this.sc, 0, 0, d * this.sc, d * this.ox, d * this.oy);
    ctx.drawImage(this.bg, 0, 0, this.W, this.H);
    ctx.strokeStyle = `rgba(200,235,255,${0.12 + 0.08 * Math.sin(t * 2)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, 700); ctx.bezierCurveTo(120, 668, 260, 720, 430, 686); ctx.stroke();
    this.boxes = []; const working = new Set(state.queues.build.map(q => q.id));
    // remparts + porte
    const wl = B.walls, wh = 22 + wl * 1.8, wy = 112;
    for (let x = -10; x < 440; x += 30) { P([[x, wy - wh], [x + 15, wy - wh + 8], [x + 15, wy + 8], [x, wy]], "#e9e2cc", "rgba(0,0,0,.25)", 0.7); P([[x + 15, wy - wh + 8], [x + 30, wy - wh], [x + 30, wy], [x + 15, wy + 8]], "#c9bf9f", "rgba(0,0,0,.25)", 0.7); P([[x + 2, wy - wh - 6], [x + 10, wy - wh - 2], [x + 10, wy - wh + 4], [x + 2, wy - wh + 1]], "#e9e2cc"); }
    P([[170, wy - wh - 10], [210, wy - wh + 10], [250, wy - wh - 10], [250, wy + 6], [210, wy + 26], [170, wy + 6]], "#d9d0b0", "rgba(0,0,0,.35)", 1); P([[190, wy - 8], [210, wy + 2], [230, wy - 8], [230, wy + 12], [210, wy + 22], [190, wy + 12]], "#4a2f1b", "#2a1a0e", 1);
    ctx.fillStyle = "#7a2f2f"; for (const tx of [40, 380]) { P([[tx - 22, wy - wh - 24], [tx, wy - wh - 12], [tx + 22, wy - wh - 24], [tx, wy - wh - 54]], "#a3321f", "rgba(0,0,0,.3)", 1); P([[tx - 20, wy - wh - 22], [tx, wy - wh - 10], [tx, wy + 20], [tx - 20, wy + 6]], "#ece5d0", "rgba(0,0,0,.3)", 1); P([[tx + 20, wy - wh - 22], [tx, wy - wh - 10], [tx, wy + 20], [tx + 20, wy + 6]], "#c9bf9f", "rgba(0,0,0,.3)", 1); }
    this.boxes.push({ id: "walls", x0: 0, x1: 420, y0: wy - wh - 54, y1: wy + 28 }); this.badge(ctx, 250, wy - wh - 14, wl, working.has("walls")); if (working.has("walls")) { ctx.font = "20px " + EMOJI_FONT; ctx.fillText("🔨", 210, wy - wh - 14 + Math.sin(t * 6) * 3); }
    // champs de la ferme
    const fp = this.pos.farm; for (let i = 0; i < 4; i++) { const fx = fp[0] - 62 + (i % 2) * 40, fy = fp[1] + 28 + Math.floor(i / 2) * 20; P([[fx - 24, fy], [fx, fy - 12], [fx + 24, fy], [fx, fy + 12]], i % 2 ? "#d9bf48" : "#b4a238", "rgba(80,60,20,.5)", 1); }
    // bâtiments triés par profondeur
    const items = [];
    const lvl = id => B[id], gs = id => 1 + Math.min(0.4, (lvl(id) - 1) * 0.035);
    const defs = {
      senate: (x, y) => { const s = gs("senate"), r = this.iso(ctx, x, y, 56 * s, 42 * s, "#f3ecd8", "#d8ccaa", true, 20 * s, "#2f64b8");
        for (const sx of [-1, 1]) { const tx = x + sx * 56 * s, ty = y + 2; ctx.fillStyle = "#efe8d2"; ctx.fillRect(tx - 7 * s, ty - 40 * s, 14 * s, 40 * s); ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(tx, ty - 40 * s, 7 * s, 40 * s); P([[tx - 9 * s, ty - 40 * s], [tx, ty - 60 * s], [tx + 9 * s, ty - 40 * s]], "#2f64b8", "rgba(0,0,0,.3)", 1); }
        ctx.fillStyle = "#ffd24a"; ctx.fillRect(x - 1, r.top - 18, 2, 18); ctx.fillStyle = "#c0392b"; ctx.fillRect(x + 1, r.top - 18, 11 + Math.sin(t * 5) * 1.5, 7); ctx.fillStyle = lit ? "#ffd56a" : "#35507a"; ctx.fillRect(x - 36 * s, y - 24 * s, 9 * s, 12 * s); ctx.fillRect(x + 24 * s, y - 26 * s, 9 * s, 12 * s); ctx.fillStyle = "#4a2f1b"; ctx.fillRect(x - 9 * s, y - 17 * s, 18 * s, 22 * s); r.y0 -= 30; r.x0 -= 20; r.x1 += 20; return r; },
      barracks: (x, y) => { const s = gs("barracks"), r = this.iso(ctx, x, y, 38 * s, 24 * s, "#8a909c", "#6a707c", true, 17 * s, "#a8352a"); ctx.strokeStyle = "#ddd"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 46 * s, y + 2); ctx.lineTo(x + 46 * s, y - 24 * s); ctx.stroke(); ctx.fillStyle = "#c0392b"; ctx.fillRect(x + 46 * s, y - 24 * s, 10, 7); ctx.fillStyle = "#4a2f1b"; ctx.fillRect(x - 8 * s, y - 14 * s, 14 * s, 17 * s); return r; },
      forge: (x, y) => { const s = gs("forge"), r = this.iso(ctx, x, y, 34 * s, 22 * s, "#6e6660", "#524b46", true, 14 * s, "#3d3d46"); ctx.fillStyle = "#4a4543"; ctx.fillRect(x + 12 * s, r.top - 14, 9 * s, 24); ctx.fillStyle = `rgba(255,${120 + 60 * Math.sin(t * 8)},30,.95)`; ctx.fillRect(x - 12 * s, y - 14 * s, 13 * s, 11 * s); return r; },
      tavern: (x, y) => { const s = gs("tavern"), r = this.iso(ctx, x, y, 36 * s, 28 * s, "#d1ae72", "#aa8650", true, 18 * s, "#8a4a2a"); ctx.fillStyle = lit ? "#ffd56a" : "#6d4a28"; ctx.fillRect(x - 24 * s, y - 20 * s, 8 * s, 9 * s); ctx.fillRect(x + 12 * s, y - 20 * s, 8 * s, 9 * s); ctx.fillStyle = "#4a2f1b"; ctx.fillRect(x - 7 * s, y - 15 * s, 13 * s, 17 * s); ctx.font = "13px " + EMOJI_FONT; ctx.textAlign = "center"; ctx.fillText("🍺", x + 34 * s, y - 14 * s); return r; },
      farm: (x, y) => { const s = gs("farm"), r = this.iso(ctx, x, y, 34 * s, 20 * s, "#c4553a", "#9a3f2a", true, 15 * s, "#6a3a1a"); ctx.fillStyle = "#f0e0b8"; ctx.fillRect(x - 8 * s, y - 12 * s, 14 * s, 14 * s); ctx.fillStyle = "#6a3a1a"; ctx.fillRect(x - 1, y - 12 * s, 2, 14 * s); return r; },
      lumber: (x, y) => { const s = gs("lumber"), r = this.iso(ctx, x, y, 34 * s, 20 * s, "#a97b4c", "#7e5834", true, 14 * s, "#5a3a22"); for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? "#8a5a30" : "#a06c3a"; ctx.beginPath(); ctx.ellipse(x + 46 * s - (i % 2) * 8, y - 3 - Math.floor(i / 2) * 7, 8, 4, 0, 0, 6.3); ctx.fill(); } return r; },
      quarry: (x, y) => { const s = gs("quarry"); ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(x, y + 6, 54 * s, 15 * s, 0, 0, 6.3); ctx.fill(); for (const [dx, dy, w, h, c1, c2] of [[-20, 2, 30, 34, "#a2a2aa", "#7e7e88"], [14, 6, 34, 44, "#9a9aa2", "#74747e"], [34, 2, 22, 22, "#b2b2ba", "#8a8a94"]]) { P([[x + (dx - w / 2) * s, y + dy], [x + dx * s, y + dy - h * s], [x + (dx + w / 2) * s, y + dy]], c1, "rgba(0,0,0,.3)", 1); P([[x + dx * s, y + dy - h * s], [x + (dx + w / 2) * s, y + dy], [x + dx * s, y + dy]], c2); } return { x0: x - 54 * s, x1: x + 52 * s, y0: y - 52 * s, y1: y + 12, top: y - 48 * s }; }
    };
    for (const id of Object.keys(defs)) items.push({ id, y: this.pos[id][1] });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) {
      const [x, y] = this.pos[it.id], r = defs[it.id](x, y); this.boxes.push({ id: it.id, x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1 });
      const wk = working.has(it.id);
      if (wk) { ctx.strokeStyle = "rgba(230,190,90,.95)"; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * 14, y + 10); ctx.lineTo(x + k * 14, r.top + 16); ctx.stroke(); } ctx.font = "22px " + EMOJI_FONT; ctx.textAlign = "center"; ctx.fillText("🔨", x, r.top - 8 + Math.sin(t * 6) * 3); }
      this.badge(ctx, r.x0 + 4, r.top + 8, lvl(it.id), wk); this.label(ctx, it.id, x, y + 24, wk);
    }
    if (Math.random() < dt * 6) { const s = [[this.pos.forge[0] + 14, this.pos.forge[1] - 44], [this.pos.tavern[0] + 18, this.pos.tavern[1] - 46], [this.pos.senate[0] - 40, this.pos.senate[1] - 80]][Math.floor(Math.random() * 3)]; this.smoke.push({ x: s[0], y: s[1], a: 0 }); }
    for (const p of this.smoke) { p.a += dt * 0.45; p.y -= dt * 16; p.x += dt * 6; ctx.fillStyle = `rgba(240,240,240,${0.5 * (1 - p.a)})`; ctx.beginPath(); ctx.arc(p.x, p.y, 4 + p.a * 9, 0, 6.3); ctx.fill(); }
    this.smoke = this.smoke.filter(p => p.a < 1);
    for (const f of this.folk) { f.x += f.vx * dt; if (f.x > 440) f.x = -20; if (f.x < -20) f.x = 440; const bob = Math.abs(Math.sin(t * 8 + f.x)) * 2; ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(f.x - 3, f.y, 6, 2); ctx.fillStyle = f.c; ctx.fillRect(f.x - 2.5, f.y - 11 - bob, 5, 9); ctx.fillStyle = "#f0c9a0"; ctx.beginPath(); ctx.arc(f.x, f.y - 14 - bob, 3, 0, 6.3); ctx.fill(); }
    ctx.strokeStyle = "rgba(20,20,20,.7)"; ctx.lineWidth = 1.3; for (const b of this.birds) { b.x += b.v * dt; if (b.x > 440) b.x = -10; const f = Math.sin(t * 9 + b.x) * 3; ctx.beginPath(); ctx.moveTo(b.x - 5, b.y - f); ctx.quadraticCurveTo(b.x, b.y + 1, b.x + 5, b.y - f); ctx.stroke(); }
    if (L < 0.45) { ctx.fillStyle = `rgba(6,10,40,${(0.45 - L) * 0.25})`; ctx.fillRect(-60, -60, this.W + 120, this.H + 120); }
  }
};
