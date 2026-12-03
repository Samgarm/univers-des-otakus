"use strict";
/* =========================================================
   COMBAT TACTIQUE : la bataille se déroule dans la ville (ou sur le terrain pour un monstre).
   Deux armées face à face. Tu donnes des ordres à chaque unité : avancer / tenir / retraite, et choisis les cibles.
   Les compétences viennent des ÉQUIPEMENTS (inversion des rôles, faille temporelle…) et du héros.
   ========================================================= */
const TAC = {
  R: 6, // secondes par « round » (durée des effets de compétence)
  units: { fantassins: { spd: 7, range: 4 }, piquiers: { spd: 6, range: 5 }, archers: { spd: 6, range: 30 }, cavaliers: { spd: 15, range: 4 }, cavaliersBlindes: { spd: 11, range: 4 }, balistes: { spd: 3, range: 38 }, mages: { spd: 5, range: 26 }, golems: { spd: 3.4, range: 5 } },
  lane: ["fantassins", "piquiers", "cavaliersBlindes", "cavaliers", "golems", "archers", "mages", "balistes"],
  ranged: ["archers", "mages", "balistes"], deftarget: { cavaliers: "ranged", cavaliersBlindes: "ranged", balistes: "heavy", mages: "heavy" },
  gateP: 56
};
const ORDERS = { advance: ["⚔️", "Avancer"], hold: ["🛡️", "Tenir"], retreat: ["↩️", "Retraite"] };
const TARGETS = { nearest: ["📍", "Proche"], ranged: ["🏹", "Tireurs"], heavy: ["🗿", "Lourds"] };

function shade(hex, amt) { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return hex; const n = parseInt(m[1], 16), c = v => Math.max(0, Math.min(255, v + amt)); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; }
const Tactical = {
  headless: false, snd(n) { if (!this.headless) Sound.play(n); },
  active: false, S: null, canvas: null, ctx: null, W: 0, H: 0, bgKey: "", bg: null, resolve: null, lastSig: "", hudT: 0,

  fight(o) { return new Promise(resolve => { try { this.begin(o, resolve); } catch (e) { console.error(e); this.cleanup(); resolve(simulateBattle(o)); } }); },
  abort() { this.cleanup(); },
  cleanup() { this.active = false; this.S = null; const el = document.getElementById("tactical"); if (el) el.classList.add("hidden"); },

  /* ---------- mise en place ---------- */
  mkSide(key, name, troops, hero, formation, isAtt, o) {
    const squads = [];
    const city = o.terrain === "city";
    for (const [type, n] of Object.entries(troops)) {
      if (!n || n <= 0 || !TROOPS[type]) continue;
      const u = TAC.units[type], ranged = TAC.ranged.includes(type); let p;
      if (isAtt) p = ranged ? 8 : type === "cavaliers" || type === "cavaliersBlindes" ? 12 : 17;
      else if (city) p = ranged ? (type === "balistes" ? 90 : 84) : type === "golems" ? 72 : 68;
      else p = ranged ? 90 : 80;
      squads.push({ side: key, type, n, maxN: n, hp: n * TROOPS[type].hp, home: p, p, lane: TAC.lane.indexOf(type), order: "advance", holdP: p, target: TAC.deftarget[type] || "nearest", cd: Math.random(), flash: 0, lunge: 0, lost: 0 });
    }
    const sk = skillList(hero), side = { key, name, hero, isAtt, formation, initial: { ...troops }, squads, takenMul: 1, crit: 0, rift: null, burn: null, atkM0: (isAtt ? o.attackerAtkMul : o.defenderAtkMul) || 1, defM0: (isAtt ? o.attackerDefMul : o.defenderDefMul) || 1,
      fx: { atkMul: 1, atkUntil: 0, immuneUntil: 0, swapUntil: 0, typeMul: null, typeUntil: 0 }, skills: [], hb: heroBonusFor(hero, false), col: key === "a" ? (o.aCol || "#3f86e8") : (o.dCol || "#e0524f"), aiT: 0 };
    for (const s of sk) {
      if (s.effect === "shield") side.takenMul = Math.min(side.takenMul, s.params.taken || 0.9);
      else if (s.effect === "crit") side.crit = Math.max(side.crit, s.params.chance || 0.15);
      else if (s.effect === "time_rift") side.rift = { ...s.params, used: false, name: s.name, icon: s.icon };
      else side.skills.push({ ...s, used: false });
    }
    return side;
  },
  simulate(o) {
    this.headless = true; try { this.begin(o, null, true); const S = this.S; S.auto = true; S.introT = 0; while (!S.over && S.t < 400) { S.t += 0.05; this.step(0.05); } if (!S.over) this.finish(troopPower(this.troopsOf(S.A)) >= troopPower(this.troopsOf(S.D))); const r = this.result(); return r; } finally { this.headless = false; this.S = null; this.active = false; }
  },
  begin(o, resolve, headless) {
    this.resolve = resolve; if (!headless) { this.canvas = document.getElementById("tacCanvas"); this.ctx = this.canvas.getContext("2d"); }
    const A = this.mkSide("a", o.attackerName, o.attackerTroops, o.attackerHero, o.formation || "equilibree", true, o), D = this.mkSide("d", o.defenderName, o.defenderTroops, o.defenderHero, o.defenderFormation || "murs", false, o);
    const city = o.terrain === "city", fort = o.fortification || 0, wl = o.wallLevel || fort;
    const S0 = this.S = { o, t: 0, speed: 1, paused: false, auto: false, over: null, overT: 0, A, D, sides: { a: A, d: D }, me: o.playerSide || "a", city,
      gate: city ? { max: 350 + fort * 170 + wl * 130, hp: 350 + fort * 170 + wl * 130, broken: false } : null, proj: [], floaters: [], sparks: [], fires: [], log: [], skillsUsed: 0, banner: null, flash: 0, shake: 0, rounds: [], nextRound: TAC.R, started: false, introT: 2.2, rings: [] };
    for (const sd of [A, D]) for (const sq of sd.squads) sq.holdP = sq.p;
    S0.rec = { meta: { a: A.name, d: D.name, ca: A.col, cd: D.col, city, gate: city ? S0.gate.max : 0, place: o.place || "", mIcon: o.monsterIcon || "", me: o.playerSide || "a", sq: [...A.squads, ...D.squads].map(q => [q.side, q.type, q.maxN, q.lane, q.home]), ia: A.initial, id: D.initial, ha: A.hero ? A.hero.icon : "", hd: D.hero ? D.hero.icon : "" }, frames: [], ev: [] }; S0.recNext = 0;
    S0.log.push(`⚔️ ${A.name} attaque ${D.name} à ${o.place || "la ville"}.`);
    if (headless) { this.active = false; return; }
    this.active = true; this.lastSig = ""; document.getElementById("tactical").classList.remove("hidden"); this.resize(); this.bgKey = "";
    document.getElementById("tacPanel").onclick = e => this.onPanel(e);
    document.getElementById("tacPause").onclick = () => { this.S.paused = !this.S.paused; this.hud(true); };
    document.getElementById("tacSpeed").onclick = () => { this.S.speed = this.S.speed >= 4 ? 1 : this.S.speed * 2; this.hud(true); };
    document.getElementById("tacAuto").onclick = () => { this.S.auto = !this.S.auto; this.hud(true); };
    document.getElementById("tacSkip").onclick = () => { this.S.auto = true; this.S.speed = 16; this.S.paused = false; this.hud(true); };
    Tactical.snd("horn"); this.hud(true);
  },
  resize() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; const dpr = Math.min(2, window.devicePixelRatio || 1); c.width = w * dpr; c.height = h * dpr; this.dpr = dpr; this.W = w; this.H = h; this.bgKey = ""; },

  /* ---------- logique ---------- */
  alive(side) { return side.squads.filter(s => s.n > 0); },
  total(side) { return side.squads.reduce((s, q) => s + Math.max(0, q.n), 0); },
  swapActive() { const S = this.S; return S.A.fx.swapUntil > S.t || S.D.fx.swapUntil > S.t; },
  roleAtt(side) { return side.isAtt !== this.swapActive(); },
  enemyOf(side) { return side === this.S.A ? this.S.D : this.S.A; },
  pickTarget(sq, enemy, pool) {
    const al = pool || this.alive(enemy); if (!al.length) return null; let c = al;
    if (sq.target === "ranged") { const r = al.filter(e => TAC.ranged.includes(e.type)); if (r.length) c = r; }
    else if (sq.target === "heavy") { const r = al.filter(e => !TAC.ranged.includes(e.type)); if (r.length) c = r; }
    return c.reduce((b, e) => Math.abs(e.p - sq.p) < Math.abs(b.p - sq.p) ? e : b, c[0]);
  },
  dmgFactor(sq, side, tgt, enemy) {
    const S = this.S, t = S.t, fx = side.fx, o = S.o, mods = formationModifiers(side.formation, Object.fromEntries(this.alive(side).map(q => [q.type, q.n])), this.roleAtt(side));
    let m = mods.attack * (1 + side.hb.attack) * side.atkM0; if (fx.atkUntil > t) m *= fx.atkMul; if (fx.typeMul && fx.typeUntil > t && fx.typeMul[sq.type]) m *= fx.typeMul[sq.type];
    m *= 1 + side.crit * 0.5; const ty = sq.type, tt = tgt.type;
    if (ty === "piquiers" && (tt === "cavaliers" || tt === "cavaliersBlindes")) m *= 1.7; if (ty === "cavaliers" && TAC.ranged.includes(tt)) m *= 1.35; if (ty === "cavaliersBlindes" && (tt === "archers" || tt === "mages")) m *= 1.25;
    if (ty === "archers" && (tt === "cavaliers" || tt === "cavaliersBlindes")) m *= 1.12; if (ty === "golems" && tt === "fantassins") m *= 1.1;
    if (ty === "balistes" && o.operation === "siege" && side.isAtt) m *= 1.65; if (o.operation === "raid" && side.isAtt && ty === "cavaliers") m *= 1.15; if (o.operation === "recon" && side.isAtt) m *= 0.72;
    if (S.city && !side.isAtt && TAC.ranged.includes(ty)) m *= 1.2; // tireurs sur les remparts
    return m;
  },
  defOf(tgt, tsd, srcRoleAtt) {
    const o = this.S.o, mods = formationModifiers(tsd.formation, Object.fromEntries(this.alive(tsd).map(q => [q.type, q.n])), !srcRoleAtt);
    let def = TROOPS[tgt.type].defense * mods.defense * (1 + tsd.hb.defense) * tsd.defM0;
    if (srcRoleAtt) def = def * (1 + (o.defenderBonus || 0)) + (o.fortification || 0) * 2.3;
    return def;
  },
  step(dt) {
    const S = this.S, t = S.t; const A = S.A, D = S.D;
    // IA (adversaire ou auto)
    for (const sd of [A, D]) { if (sd.key !== S.me || S.auto) { sd.aiT -= dt; if (sd.aiT <= 0) { sd.aiT = 1.2; this.ai(sd); } } }
    for (const sd of [A, D]) {
      const en = this.enemyOf(sd);
      if (sd.burn && sd.burn.until > t) for (const q of this.alive(en)) this.hurt(q, q.hp * (sd.burn.pct / TAC.R) * dt, true);
      for (const sq of sd.squads) {
        if (sq.n <= 0) continue; sq.flash = Math.max(0, sq.flash - dt * 3); sq.lunge = Math.max(0, sq.lunge - dt * 4);
        const u = TAC.units[sq.type], enemies = this.alive(en); if (!enemies.length) continue;
        const inR = enemies.filter(e => Math.abs(e.p - sq.p) <= u.range + 0.001);
        const dir = sd.isAtt ? 1 : -1;
        // déplacement
        let want = 0;
        if (sq.order === "retreat") { want = Math.sign(sq.home - sq.p); if (Math.abs(sq.home - sq.p) < 0.5) want = 0; }
        else if (sq.order === "advance") { if (!inR.length) { const tg = this.pickTarget(sq, en); if (tg) want = Math.sign(tg.p - sq.p) || dir; } }
        sq.moving = !!want;
        if (want) {
          let np = sq.p + want * u.spd * dt * (sq.order === "retreat" ? 1 : 1);
          if (S.gate && !S.gate.broken && sd.isAtt && np > TAC.gateP - 3) np = Math.min(np, TAC.gateP - 3);
          if (S.gate && !S.gate.broken && !sd.isAtt && np < TAC.gateP + 4 && sq.order !== "advance") np = Math.max(np, TAC.gateP + 4);
          sq.p = clampN(np, 2, 98);
        }
        // attaque
        sq.cd -= dt;
        const targets = inR.length ? inR : [];
        const gateHit = S.gate && !S.gate.broken && sd.isAtt && !TAC.ranged.includes(sq.type) && sq.p >= TAC.gateP - 6;
        if (targets.length || gateHit) {
          const tg = targets.length ? this.pickTarget(sq, en, targets) : null;
          const base = sq.n * TROOPS[sq.type].attack * 0.55;
          if (tg) {
            if (en.fx.immuneUntil > t) { if (sq.cd <= 0) { sq.cd = 0.7; this.floater(tg, "🛡️", "#ffd24a"); } }
            else {
              const att = this.roleAtt(sd), eff = base * this.dmgFactor(sq, sd, tg, en) / (1 + this.defOf(tg, en, att) / 25) * en.takenMul * dt;
              this.hurt(tg, eff, false, sq);
            }
            sq.lunge = Math.max(sq.lunge, 0.5);
            if (sq.cd <= 0) { sq.cd = TAC.ranged.includes(sq.type) ? 0.85 : 0.55; this.fxHit(sq, tg); }
          } else if (gateHit) {
            const mult = sq.type === "golems" || sq.type === "cavaliersBlindes" ? 2.6 : 1; S.gate.hp -= base * mult * 0.9 * dt; sq.lunge = 0.5;
            if (sq.cd <= 0) { sq.cd = 0.6; S.sparks.push({ p: TAC.gateP, lane: sq.lane, t: 0, kind: "wood" }); }
            if (S.gate.hp <= 0) { S.gate.broken = true; S.gate.hp = 0; S.shake = 10; S.flash = 0.6; S.log.push("💥 La porte de la ville est enfoncée !"); Tactical.snd("clash"); for (let i = 0; i < 8; i++) S.fires.push({ p: TAC.gateP, lane: 3 + Math.random() * 2, t: Math.random() }); }
          }
        }
      }
      // balistes/mages/golems : dégâts de siège aux remparts
    }
    // faille temporelle / fin
    for (const sd of [A, D]) if (!this.total(sd) && sd.rift && !sd.rift.used) {
      sd.rift.used = true; for (const sq of sd.squads) { sq.n = Math.floor(sq.maxN * (sd.rift.revive == null ? 1 : sd.rift.revive)); sq.hp = sq.n * TROOPS[sq.type].hp; sq.flash = 1; }
      sd.fx.atkMul = sd.rift.atk || 4; sd.fx.atkUntil = t + (sd.rift.rounds || 2) * TAC.R; sd.fx.immuneUntil = Math.max(sd.fx.immuneUntil, t + (sd.rift.immune || sd.rift.rounds || 2) * TAC.R); S.shake = 12; S.flash = 1; S.skillsUsed++; this.banner(sd, sd.rift.name, sd.rift.icon, "FAILLE TEMPORELLE"); S.log.push(`⏳ ${sd.name} : « ${sd.rift.name} » ! L'armée renaît (${Math.round((sd.rift.revive || 0.4) * 100)} %).`);
    }
    if (t >= S.recNext) { S.recNext = t + 0.6; this.recFrame(); }
    if (t >= S.nextRound) { S.nextRound += TAC.R; S.rounds.push(this.snapshot()); }
    if (!S.over) {
      if (!this.total(A) || !this.total(D)) this.finish(this.total(A) > 0);
      else if (t > 260) { const pa = troopPower(this.troopsOf(A)), pd = troopPower(this.troopsOf(D)); this.finish(pa >= pd * (S.city ? 1.0 : 0.9)); }
    }
  },
  recFrame() {
    const S = this.S, t = S.t, f = [Math.round(t * 10) / 10, S.gate ? Math.round(S.gate.hp) : 0, this.swapActive() ? 1 : 0, S.A.fx.immuneUntil > t ? 1 : 0, S.D.fx.immuneUntil > t ? 1 : 0, S.A.fx.atkUntil > t && S.A.fx.atkMul > 1.4 ? 1 : 0, S.D.fx.atkUntil > t && S.D.fx.atkMul > 1.4 ? 1 : 0];
    for (const sd of [S.A, S.D]) for (const q of sd.squads) f.push(Math.round(q.p * 10) / 10, Math.max(0, q.n));
    S.rec.frames.push(f);
  },
  hurt(q, dmg, silent, src) {
    if (q.n <= 0 || dmg <= 0) return; const hpu = TROOPS[q.type].hp, before = q.n; q.hp = Math.max(0, q.hp - dmg); q.n = Math.ceil(q.hp / hpu - 1e-6); q.flash = Math.max(q.flash, 0.4);
    if (q.n < before) { q.lost += before - q.n; if (before - q.n >= 1 && (!q.fl || this.S.t - q.fl > 0.7)) { q.fl = this.S.t; this.floater(q, "-" + q.lost, "#ff9d8a"); q.lost = 0; } if (q.n <= 0) this.S.log.push(`${TROOPS[q.type].icon} ${TROOPS[q.type].name} de ${this.S.sides[q.side].name} sont anéantis.`); }
  },
  floater(q, text, col) { this.S.floaters.push({ p: q.p, lane: q.lane, t: 0, text, col }); },
  fxHit(sq, tg) {
    const S = this.S; if (S.proj.length > 60) return;
    if (TAC.ranged.includes(sq.type)) { S.proj.push({ from: { p: sq.p, lane: sq.lane }, to: { p: tg.p, lane: tg.lane }, t: 0, dur: sq.type === "balistes" ? 0.6 : sq.type === "mages" ? 0.7 : 0.5, kind: sq.type }); }
    else S.sparks.push({ p: tg.p, lane: tg.lane, t: 0, kind: "hit" });
    if (Math.random() < 0.25) Tactical.snd("clash");
  },
  troopsOf(sd) { const r = {}; for (const q of sd.squads) r[q.type] = Math.max(0, q.n); return r; },
  snapshot() { const S = this.S; return { number: S.rounds.length + 1, a: this.troopsOf(S.A), d: this.troopsOf(S.D), moraleA: 80, moraleD: 80, lostA: 0, lostD: 0, events: [], swapped: this.swapActive() }; },

  /* ---------- IA ---------- */
  ai(sd) {
    const S = this.S, en = this.enemyOf(sd), t = S.t, enemies = this.alive(en); if (!enemies.length) return;
    for (const sq of this.alive(sd)) {
      const u = TAC.units[sq.type], ranged = TAC.ranged.includes(sq.type), nearest = enemies.reduce((m, e) => Math.min(m, Math.abs(e.p - sq.p)), 999);
      if (sd.isAtt) { sq.order = ranged ? (nearest <= u.range * 0.95 ? "hold" : "advance") : "advance"; }
      else if (S.gate && !S.gate.broken) { sq.order = ranged ? "hold" : (this.total(sd) > this.total(en) * 1.6 && t > 15 ? "advance" : "hold"); if (!ranged) sq.holdP = sq.p; }
      else { sq.order = ranged ? (nearest <= u.range * 0.95 ? "hold" : "advance") : "advance"; }
    }
    // compétences
    const myP = troopPower(this.troopsOf(sd)), enP = troopPower(this.troopsOf(en)), contact = enemies.some(e => this.alive(sd).some(q => Math.abs(e.p - q.p) <= 36));
    for (const sk of sd.skills) {
      if (sk.used) continue;
      const lossRatio = 1 - this.total(sd) / Math.max(1, Object.values(sd.initial).reduce((a, b) => a + b, 0));
      const risky = ["swap", "counter"].includes(sk.effect) ? (contact && (myP < enP * 0.9 || t > 22)) : sk.effect === "veil" ? (contact && lossRatio > 0.2) : contact;
      if (risky) this.useSkill(sd, sk);
    }
  },
  useSkill(sd, sk) {
    const S = this.S, t = S.t, fx = sd.fx, p = sk.params || {}, en = this.enemyOf(sd), R = TAC.R; if (sk.used) return; sk.used = true; S.skillsUsed++;
    switch (sk.effect) {
      case "swap": case "counter": fx.swapUntil = t + (p.rounds || 3) * R; fx.atkMul = Math.max(fx.atkMul, p.atk || 2); fx.atkUntil = fx.swapUntil; fx.immuneUntil = Math.max(fx.immuneUntil, t + (p.immune || 1) * R); S.rings.push({ t: 0, col: "#b57be0" }); break;
      case "domination": fx.atkMul = Math.max(fx.atkMul, p.atk || 1.7); fx.atkUntil = t + (p.rounds || 4) * R; sd.takenMul = Math.min(sd.takenMul, p.taken || 0.8); S.rings.push({ t: 0, col: "#f0c040" }); break;
      case "rage": { const fr = sd.squads.reduce((a, q) => a + q.n, 0) / Math.max(1, sd.squads.reduce((a, q) => a + q.maxN, 0)); fx.atkMul = Math.max(fx.atkMul, 1 + (1 - fr) * (p.max || 3)); fx.atkUntil = t + 4 * R; S.rings.push({ t: 0, col: "#e03030" }); break; }
      case "execute": { fx.immuneUntil = Math.max(fx.immuneUntil, t + (p.immune || 1) * R); const al = this.alive(en).sort((a, b) => b.hp - a.hp)[0]; if (al) { this.hurt(al, al.hp * (p.pct || 0.45), true); S.sparks.push({ p: al.p, lane: al.lane, t: 0, kind: "boom" }); } S.rings.push({ t: 0, col: "#6a3fb0" }); break; }
      case "volley": fx.typeMul = { archers: p.mul || 2, balistes: p.mul || 2 }; fx.typeUntil = t + 3 * R; break;
      case "charge": fx.typeMul = { cavaliers: p.mul || 2, cavaliersBlindes: p.mul || 2 }; fx.typeUntil = t + 3 * R; break;
      case "veil": fx.immuneUntil = Math.max(fx.immuneUntil, t + (p.immune || 1) * R); if (p.heal) for (const q of sd.squads) { const lost = Math.max(0, q.maxN - q.n); if (q.n > 0 && lost) { q.n += Math.floor(lost * p.heal); q.hp = q.n * TROOPS[q.type].hp; } } break;
      case "roar": fx.atkMul = Math.max(fx.atkMul, p.atk || 1.3); fx.atkUntil = t + (p.rounds || 3) * R; break;
      case "meteor": for (const q of this.alive(en)) { this.hurt(q, q.hp * 0.08 + 1, true); S.sparks.push({ p: q.p, lane: q.lane, t: 0, kind: "boom" }); } S.shake = 8; break;
      case "burn": fx.atkMul = Math.max(fx.atkMul, p.atk || 1.3); fx.atkUntil = t + 3 * R; sd.burn = { until: t + 3 * R, pct: p.pct || 0.04 }; break;
    }
    this.banner(sd, sk.name, sk.icon, sd.hero ? sd.hero.name : sd.name); S.flash = 0.5; S.shake = Math.max(S.shake, 6); Tactical.snd("skill");
    S.log.push(`✨ ${sd.hero ? sd.hero.name : sd.name} déclenche « ${sk.name} » ! ${sk.desc || ""}`);
  },
  banner(sd, name, icon, who) { if (this.S.rec) this.S.rec.ev.push([Math.round(this.S.t * 10) / 10, name, icon, who, sd.col]); this.S.banner = { t: 0, name, icon, who, col: sd.col, swap: this.swapActive() }; },
  finish(attWins) {
    const S = this.S; this.recFrame(); S.rec.won = attWins ? 1 : 0; S.rec.end = S.t; S.over = attWins ? "a" : "d"; S.overT = 0; const meWin = (S.me === "a") === attWins; Tactical.snd(meWin ? "win" : "lose"); S.log.push(attWins ? `🏆 ${S.A.name} remporte la bataille.` : `🛡️ ${S.D.name} tient la ville.`);
    S.rounds.push(this.snapshot());
  },
  result() {
    const S = this.S, A = S.A, D = S.D, ta = this.troopsOf(A), td = this.troopsOf(D);
    for (const k of Object.keys(A.initial)) if (ta[k] === undefined) ta[k] = 0; for (const k of Object.keys(D.initial)) if (td[k] === undefined) td[k] = 0;
    return { a: { ...A, troops: ta }, d: { ...D, troops: td }, initialA: A.initial, initialD: D.initial, replay: S.rec, log: S.log, rounds: S.rounds.length ? S.rounds : [this.snapshot()], won: S.over === "a", skillsUsed: S.skillsUsed };
  },

  /* ---------- interface ---------- */
  onPanel(e) {
    const S = this.S; if (!S) return; const b = e.target.closest("button"); if (!b) return; Tactical.snd("click"); const me = S.sides[S.me];
    if (b.dataset.sq !== undefined) { const sq = me.squads[+b.dataset.sq]; if (!sq || sq.n <= 0) return; if (b.dataset.ord) { sq.order = b.dataset.ord; sq.holdP = sq.p; S.auto = false; } else if (b.dataset.tg) { const keys = Object.keys(TARGETS); sq.target = keys[(keys.indexOf(sq.target) + 1) % keys.length]; } }
    else if (b.dataset.all) { for (const sq of me.squads) if (sq.n > 0) { sq.order = b.dataset.all; sq.holdP = sq.p; } S.auto = false; }
    else if (b.dataset.sk !== undefined) { const sk = me.skills[+b.dataset.sk]; if (sk && !sk.used && !S.over) this.useSkill(me, sk); }
    this.hud(true);
  },
  hud(force) {
    const S = this.S; if (!S || !this.canvas) return; const me = S.sides[S.me], A = S.A, D = S.D, set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== v) el.textContent = v; };
    const ia = Object.values(A.initial).reduce((a, b) => a + b, 0), id = Object.values(D.initial).reduce((a, b) => a + b, 0);
    set("tacA", A.name); set("tacD", D.name); set("tacAc", `${fmt(this.total(A))} 🗡️`); set("tacDc", `${fmt(this.total(D))} 🗡️`);
    document.getElementById("tacAb").style.width = pct(this.total(A), ia) + "%"; document.getElementById("tacDb").style.width = pct(this.total(D), id) + "%";
    set("tacTime", `${Math.floor(S.t / 60)}:${String(Math.floor(S.t % 60)).padStart(2, "0")}`); set("tacPause", S.paused ? "▶️" : "⏸"); set("tacSpeed", `⏩ ×${S.speed}`); set("tacAuto", S.auto ? "🤖 Auto" : "🎮 Manuel");
    let gt = ""; if (S.gate) gt = S.gate.broken ? "🚪 Porte brisée" : `🚪 Porte ${Math.round(pct(S.gate.hp, S.gate.max))} %`; set("tacGate", gt);
    if (S.replay) { set("tacAuto", "🎬 Rediffusion"); if (force || this.lastSig !== "r") { this.lastSig = "r"; document.getElementById("tacPanel").innerHTML = `<div class="tacall"><button data-again="1">🔁 Revoir</button><button data-close="1">✖ Fermer</button></div><div class="tachint">Rediffusion du combat · tu peux mettre en pause et accélérer.</div>`; } return; }
    const sig = me.squads.map(q => `${q.n}${q.order}${q.target}`).join("|") + me.skills.map(s => s.used ? 1 : 0).join("") + S.auto;
    if (force || sig !== this.lastSig) {
      this.lastSig = sig;
      const cards = me.squads.map((q, i) => { const u = TROOPS[q.type]; return `<div class="sq ${q.n <= 0 ? "dead" : ""}"><div class="sqh"><span class="sqi">${u.icon}</span><b>${fmt(q.n)}</b><button data-sq="${i}" data-tg="1" title="Cible">${TARGETS[q.target][0]}</button></div><i class="bar"><u style="width:${pct(q.hp, q.maxN * u.hp)}%"></u></i><div class="ords">${Object.entries(ORDERS).map(([k, [ic]]) => `<button class="${q.order === k ? "on" : ""}" data-sq="${i}" data-ord="${k}">${ic}</button>`).join("")}</div></div>`; }).join("");
      const sks = me.skills.map((s, i) => `<button class="tsk ${s.used ? "used" : ""}" data-sk="${i}" ${s.used ? "disabled" : ""} title="${escapeHTML(s.desc || "")}"><span>${s.icon}</span><small>${escapeHTML(s.name)}</small></button>`).join("") + (me.rift ? `<div class="tsk passive ${me.rift.used ? "used" : ""}"><span>${me.rift.icon}</span><small>${escapeHTML(me.rift.name)} (auto)</small></div>` : "");
      document.getElementById("tacPanel").innerHTML = `<div class="tacall"><button data-all="advance">⚔️ Tous avancer</button><button data-all="hold">🛡️ Tous tenir</button><button data-all="retreat">↩️ Retraite</button></div><div class="sqs">${cards}</div>${sks ? `<div class="tsks">${sks}</div>` : ""}`;
    }
  },

  /* ---------- REDIFFUSION (courrier) ---------- */
  replay(rec) {
    if (this.active || !rec || !rec.frames || rec.frames.length < 2) return false;
    this.headless = false; this.canvas = document.getElementById("tacCanvas"); this.ctx = this.canvas.getContext("2d");
    const m = rec.meta, mk = (key, name, col, init) => ({ key, name, col, hero: null, isAtt: key === "a", initial: init, squads: [], fx: { atkMul: 1, atkUntil: 0, immuneUntil: 0, swapUntil: 0 }, skills: [], rift: null, hb: { attack: 0, defense: 0 }, formation: "equilibree", crit: 0, takenMul: 1 });
    const A = mk("a", m.a, m.ca, m.ia), D = mk("d", m.d, m.cd, m.id);
    m.sq.forEach(([side, type, mx, ln, home], i) => { (side === "a" ? A : D).squads.push({ side, type, n: mx, maxN: mx, hp: mx * TROOPS[type].hp, home, p: home, lane: ln, order: "advance", target: "nearest", flash: 0, lunge: 0, lost: 0, cd: Math.random(), moving: false }); });
    this.S = { replay: true, rec, o: { place: m.place, monsterIcon: m.mIcon }, t: 0, speed: 1, paused: false, auto: false, over: null, overT: 0, A, D, sides: { a: A, d: D }, me: m.me, city: m.city, gate: m.city ? { max: m.gate, hp: m.gate, broken: false } : null, proj: [], floaters: [], sparks: [], fires: [], log: [], banner: null, flash: 0, shake: 0, rings: [], introT: 1.4, evI: 0, fi: 0, pcd: 0 };
    this.active = true; this.lastSig = ""; this.bgKey = ""; document.getElementById("tactical").classList.remove("hidden"); this.resize();
    document.getElementById("tacPanel").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.close) this.cleanup(); else if (b.dataset.again) { const r = rec; this.cleanup(); this.replay(r); } };
    document.getElementById("tacPause").onclick = () => { this.S.paused = !this.S.paused; this.hud(true); };
    document.getElementById("tacSpeed").onclick = () => { this.S.speed = this.S.speed >= 4 ? 1 : this.S.speed * 2; this.hud(true); };
    document.getElementById("tacAuto").onclick = () => { };
    document.getElementById("tacSkip").onclick = () => { this.S.t = rec.end || rec.frames[rec.frames.length - 1][0]; this.S.introT = 0; };
    this.hud(true); return true;
  },
  replayStep(dt) {
    const S = this.S, fr = S.rec.frames, end = S.rec.end || fr[fr.length - 1][0];
    if (S.introT > 0) S.introT -= dt; else if (!S.paused && !S.over) S.t += dt * S.speed;
    if (S.t >= end && !S.over) { S.t = end; S.over = S.rec.won ? "a" : "d"; S.overT = 0; }
    while (S.fi < fr.length - 2 && fr[S.fi + 1][0] <= S.t) S.fi++;
    const f0 = fr[S.fi], f1 = fr[Math.min(S.fi + 1, fr.length - 1)], u = f1[0] > f0[0] ? clampN((S.t - f0[0]) / (f1[0] - f0[0]), 0, 1) : 0, t = S.t;
    if (S.gate) { S.gate.hp = f0[1]; S.gate.broken = S.gate.max > 0 && f0[1] <= 0; }
    const sw = f0[2], X = 1.2; S.A.fx.swapUntil = S.D.fx.swapUntil = sw ? t + X : 0; S.A.fx.immuneUntil = f0[3] ? t + X : 0; S.D.fx.immuneUntil = f0[4] ? t + X : 0; S.A.fx.atkUntil = f0[5] ? t + X : 0; S.A.fx.atkMul = 2; S.D.fx.atkUntil = f0[6] ? t + X : 0; S.D.fx.atkMul = 2;
    const all = [...S.A.squads, ...S.D.squads];
    all.forEach((q, i) => { const pi = 7 + i * 2, np = f0[pi] + (f1[pi] - f0[pi]) * u, prev = q.n; q.moving = Math.abs(np - q.p) > 0.01 && !S.paused; q.p = np; q.n = f0[pi + 1]; q.hp = q.n * TROOPS[q.type].hp; if (q.n < prev && !S.paused) { this.floater(q, "-" + (prev - q.n), "#ff9d8a"); q.flash = 0.4; } q.flash = Math.max(0, q.flash - dt * 3); q.lunge = Math.max(0, q.lunge - dt * 4); });
    // coups décoratifs : tirs et mêlées proches
    S.pcd -= dt; if (S.pcd <= 0 && !S.paused && S.introT <= 0) { S.pcd = 0.28 / S.speed; for (const q of all) { if (q.n <= 0) continue; const en = (q.side === "a" ? S.D : S.A).squads.filter(e => e.n > 0), rng = TAC.units[q.type].range; const tg = en.reduce((b, e) => !b || Math.abs(e.p - q.p) < Math.abs(b.p - q.p) ? e : b, null); if (!tg || Math.abs(tg.p - q.p) > rng + 0.5) continue; q.lunge = 0.5; if (Math.random() < 0.6) { if (TAC.ranged.includes(q.type)) { if (S.proj.length < 30) S.proj.push({ from: { p: q.p, lane: q.lane }, to: { p: tg.p, lane: tg.lane }, t: 0, dur: 0.5, kind: q.type }); } else S.sparks.push({ p: tg.p, lane: tg.lane, t: 0, kind: "hit" }); } } }
    while (S.evI < S.rec.ev.length && S.rec.ev[S.evI][0] <= S.t) { const e = S.rec.ev[S.evI++]; S.banner = { t: 0, name: e[1], icon: e[2], who: e[3], col: e[4], swap: false }; S.flash = 0.5; S.shake = 6; }
    if (S.gate && !S.gate.broken) S.fires = []; else if (S.gate && !S.fires.length) for (let i = 0; i < 8; i++) S.fires.push({ p: TAC.gateP, lane: 3 + Math.random() * 2, t: Math.random() });
  },

  /* ---------- boucle ---------- */
  frame(ts, dt) {
    const S = this.S; if (!S) return;
    try {
      if (!this.W) this.resize();
      if (S.replay) this.replayStep(dt); else if (!S.paused) { S.introT -= dt; if (S.introT <= 0) { S.started = true; let rem = Math.min(dt, 0.1) * S.speed; while (rem > 1e-6 && !S.over) { const d = Math.min(0.05, rem); S.t += d; this.step(d); rem -= d; } } }
      if (S.over) { S.overT += dt; if (!S.replay && S.overT > 2.6) { const r = this.result(), res = this.resolve; this.cleanup(); res(r); return; } }
      for (const f of S.floaters) f.t += dt; S.floaters = S.floaters.filter(f => f.t < 1.1); for (const p of S.proj) p.t += dt; S.proj = S.proj.filter(p => p.t < p.dur); for (const sp of S.sparks) sp.t += dt; S.sparks = S.sparks.filter(s => s.t < 0.7);
      for (const r of S.rings) r.t += dt; S.rings = S.rings.filter(r => r.t < 1.2); if (S.banner) { S.banner.t += dt; if (S.banner.t > 2.4) S.banner = null; } S.flash = Math.max(0, S.flash - dt); S.shake = Math.max(0, S.shake - dt * 14);
      this.hudT -= dt; if (this.hudT <= 0) { this.hudT = 0.2; this.hud(false); }
      this.draw(ts);
    } catch (e) { console.error(e); const r = simulateBattle(S.o), res = this.resolve; this.cleanup(); res(r); }
  },

  /* ---------- dessin ---------- */
  yOf(p) { return this.H * 0.80 - (p / 100) * this.H * 0.60; },
  sOf(p) { return 1.15 - (p / 100) * 0.5; },
  xOf(lane) { return 26 + (lane + 0.5) * (this.W - 52) / 8; },
  renderBg() {
    const S = this.S, W = this.W, H = this.H, c = document.createElement("canvas"); c.width = W * this.dpr; c.height = H * this.dpr; const g = c.getContext("2d"); g.scale(this.dpr, this.dpr); const r = seeded(hashStr(S.o.place || "x"));
    if (S.city) {
      const wy = this.yOf(TAC.gateP);
      const sky = g.createLinearGradient(0, 0, 0, H * 0.2); sky.addColorStop(0, "#6aa7e0"); sky.addColorStop(1, "#cfe6f5"); g.fillStyle = sky; g.fillRect(0, 0, W, H * 0.22);
      g.fillStyle = "#6e6a62"; g.beginPath(); g.moveTo(0, H * 0.2); for (let x = 0; x <= W; x += 20) g.lineTo(x, H * 0.14 - Math.abs(Math.sin(x * 0.03)) * 18); g.lineTo(W, H * 0.22); g.fill();
      g.fillStyle = "#8d836d"; g.fillRect(0, H * 0.2, W, wy - H * 0.2); // cour
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "60,52,40" : "190,175,140"},.18)`; g.fillRect(r() * W, H * 0.2 + r() * (wy - H * 0.2), 10 + r() * 14, 5 + r() * 5); }
      // bâtiments de la ville
      const row = (y, sc, n) => { for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n + (r() - 0.5) * 10, w = (36 + r() * 26) * sc, h = (28 + r() * 26) * sc; g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x - w / 2 + 3, y - h + 3, w, h); g.fillStyle = ["#d9cfb2", "#cdbf9c", "#e2d6b8"][i % 3]; g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = ["#a3321f", "#8a4a2a", "#2f64b8"][(i + Math.floor(r() * 3)) % 3]; g.beginPath(); g.moveTo(x - w / 2 - 4, y - h); g.lineTo(x, y - h - 20 * sc); g.lineTo(x + w / 2 + 4, y - h); g.fill(); g.fillStyle = "#3a2a1c"; g.fillRect(x - 5 * sc, y - 14 * sc, 10 * sc, 14 * sc); g.fillStyle = "#7a98b5"; g.fillRect(x - w / 2 + 6, y - h + 8, 7 * sc, 8 * sc); } };
      row(H * 0.30, 0.9, 6); row(H * 0.41, 1.05, 5);
      // route pavée centrale
      g.fillStyle = "rgba(190,170,125,.5)"; g.fillRect(W * 0.42, H * 0.2, W * 0.16, wy - H * 0.2);
      // extérieur
      const gr = g.createLinearGradient(0, wy, 0, H); gr.addColorStop(0, "#5c9438"); gr.addColorStop(1, "#4a7e2e"); g.fillStyle = gr; g.fillRect(0, wy, W, H - wy);
      for (let i = 0; i < 400; i++) { g.strokeStyle = r() < 0.5 ? "rgba(40,95,30,.4)" : "rgba(175,220,95,.4)"; g.beginPath(); const x = r() * W, y = wy + r() * (H - wy); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 4); g.stroke(); }
      g.fillStyle = "rgba(190,165,115,.75)"; g.beginPath(); g.moveTo(W * 0.42, wy); g.lineTo(W * 0.58, wy); g.lineTo(W * 0.72, H); g.lineTo(W * 0.28, H); g.fill();
      const tree = (x, y, s) => { g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(x + 3 * s, y + 6 * s, 9 * s, 3 * s, 0, 0, 6.3); g.fill(); g.fillStyle = "#4a3320"; g.fillRect(x - 1.5 * s, y - 2 * s, 3 * s, 8 * s); for (let k = 0; k < 3; k++) { g.fillStyle = "#1f5230"; g.beginPath(); g.moveTo(x, y - 20 * s + k * 7 * s); g.lineTo(x + 11 * s, y - 2 * s + k * 5 * s); g.lineTo(x - 11 * s, y - 2 * s + k * 5 * s); g.fill(); } };
      for (let i = 0; i < 14; i++) tree(r() < 0.5 ? r() * W * 0.2 : W - r() * W * 0.2, wy + 20 + r() * (H - wy - 30), 0.9 + r() * 0.6);
    } else {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#7fb55c"); gr.addColorStop(0.5, "#5c9438"); gr.addColorStop(1, "#4a7e2e"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 700; i++) { g.strokeStyle = r() < 0.5 ? "rgba(40,95,30,.4)" : "rgba(175,220,95,.4)"; g.beginPath(); const x = r() * W, y = r() * H; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 4); g.stroke(); }
      for (let i = 0; i < 40; i++) { const x = r() * W, y = H * 0.15 + r() * H * 0.7, s = 0.7 + r() * 0.6; g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(x + 3, y + 6, 9 * s, 3 * s, 0, 0, 6.3); g.fill(); g.fillStyle = "#4a3320"; g.fillRect(x - 1.5, y - 2, 3, 8); g.fillStyle = "#245a2d"; g.beginPath(); g.moveTo(x, y - 22 * s); g.lineTo(x + 11 * s, y); g.lineTo(x - 11 * s, y); g.fill(); }
    }
    this.bg = c; this.bgKey = `${W}x${H}${S.city}`;
  },
  drawUnit(ctx, x, y, sd, type, t, sc, lunge, face, moving) {
    const col = sd.col, dk = shade(col, -55), lt = shade(col, 45), ph = t * (moving ? 11 : 2.4) + x * 0.37, sw = Math.sin(ph) * (moving ? 3.2 : 0.5), bob = Math.abs(Math.sin(ph)) * (moving ? 1.6 : 0.5);
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    // ombre allongée (lumière en haut à gauche)
    ctx.fillStyle = "rgba(0,0,0,.32)"; ctx.beginPath(); ctx.ellipse(4, 9, type === "golems" ? 13 : 9.5, 3.2, -0.15, 0, 6.3); ctx.fill();
    const grad = (x0, x1, c0, c1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
    const rr = (a, b, w, h, r, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(a, b, w, h, r) : ctx.rect(a, b, w, h); ctx.fill(); };
    const outline = "rgba(10,10,20,.55)";
    if (type === "golems") {
      const arm = Math.sin(ph * 0.5) * 3 - lunge * 6;
      rr(-9, -4 - bob, 7, 13, 2, grad(-9, -2, "#8d8a84", "#5f5c57")); rr(2, -4 - bob, 7, 13, 2, grad(2, 9, "#8d8a84", "#5f5c57"));
      rr(-12 - arm * 0.3, -22 - bob, 24, 22, 5, grad(-12, 12, "#a3a099", "#5c5954")); ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-4, -20 - bob); ctx.lineTo(0, -10 - bob); ctx.lineTo(-5, -4 - bob); ctx.moveTo(6, -18 - bob); ctx.lineTo(3, -9 - bob); ctx.stroke();
      ctx.fillStyle = `rgba(255,${150 + 60 * Math.sin(t * 4)},40,.95)`; ctx.beginPath(); ctx.arc(0, -13 - bob, 3.4, 0, 6.3); ctx.fill();
      rr(-16 + arm, -20 - bob, 7, 17, 3, grad(-16, -9, "#9a978f", "#615e59")); rr(9 - arm, -20 - bob, 7, 17, 3, grad(9, 16, "#9a978f", "#615e59")); rr(-7, -32 - bob, 14, 11, 4, grad(-7, 7, "#b0ada5", "#6a6761"));
      ctx.fillStyle = "#ffb04a"; ctx.fillRect(-4.5, -28 - bob, 3, 2.2); ctx.fillRect(1.5, -28 - bob, 3, 2.2); ctx.fillStyle = col; ctx.fillRect(-12, -3 - bob, 24, 3);
    } else if (type === "balistes") {
      const rot = moving ? t * 7 : 0;
      for (const wx of [-9, 9]) { ctx.fillStyle = "#3a2a18"; ctx.beginPath(); ctx.arc(wx, 5, 5, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 1.5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(wx, 5); ctx.lineTo(wx + Math.cos(rot + k * 1.57) * 4.6, 5 + Math.sin(rot + k * 1.57) * 4.6); ctx.stroke(); } }
      rr(-12, -3, 24, 6, 2, grad(-12, 12, "#9a7040", "#6a4824")); rr(-2, -11, 4, 10, 1, "#7a5230");
      ctx.strokeStyle = "#d6b06e"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-14, -12); ctx.quadraticCurveTo(0, -6 + face * 0 - lunge * 4, 14, -12); ctx.stroke(); ctx.strokeStyle = "#eee"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(face * (lunge > 0 ? -8 : 0), -4); ctx.lineTo(14, -12); ctx.stroke();
      ctx.fillStyle = "#6b4a2b"; ctx.fillRect(-1, -9, face * 12, 2); ctx.fillStyle = "#cfd2d8"; ctx.beginPath(); ctx.moveTo(face * 12, -10); ctx.lineTo(face * 17, -8); ctx.lineTo(face * 12, -6); ctx.fill();
      rr(-5, -17, 7, 11, 2, grad(-5, 2, lt, dk)); ctx.fillStyle = "#f0c9a0"; ctx.beginPath(); ctx.arc(-1.5, -20, 3.2, 0, 6.3); ctx.fill(); ctx.fillStyle = dk; ctx.beginPath(); ctx.arc(-1.5, -21, 3.4, Math.PI, 0); ctx.fill();
    } else {
      const horse = type === "cavaliers" || type === "cavaliersBlindes", heavy = type === "cavaliersBlindes" || type === "fantassins" || type === "piquiers";
      let yb = 0;
      if (horse) {
        const gl = Math.sin(ph) * (moving ? 5 : 1), coat = type === "cavaliers" ? ["#a06a3c", "#6a4222"] : ["#5a6070", "#2f3440"];
        ctx.strokeStyle = coat[1]; ctx.lineWidth = 3; ctx.lineCap = "round";
        for (const [lx, sg] of [[-9, 1], [-5, -1], [6, 1], [10, -1]]) { ctx.beginPath(); ctx.moveTo(lx, 2); ctx.lineTo(lx + gl * sg * 0.9, 11); ctx.stroke(); }
        ctx.fillStyle = grad(-13, 13, coat[0], coat[1]); ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, 6.3); ctx.fill();
        ctx.beginPath(); ctx.moveTo(face * 10, -3); ctx.lineTo(face * 17, -12); ctx.lineTo(face * 21, -9); ctx.lineTo(face * 15, 1); ctx.fill(); ctx.beginPath(); ctx.ellipse(face * 20, -9, 4.5, 2.6, face * 0.5, 0, 6.3); ctx.fill();
        ctx.strokeStyle = "#241810"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, -2); ctx.quadraticCurveTo(-19, 1 + gl * 0.3, -17, 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(face * 12, -9); ctx.lineTo(face * 8, -3); ctx.stroke();
        if (type === "cavaliersBlindes") { ctx.fillStyle = "rgba(190,200,215,.9)"; ctx.fillRect(-9, -5, 18, 8); ctx.fillStyle = col; ctx.fillRect(-9, -1, 18, 2.4); } else { ctx.fillStyle = col; ctx.fillRect(-6, -7, 12, 3); }
        yb = -9 - bob * 0.4;
      } else {
        // jambes
        ctx.fillStyle = "#3a3a46"; ctx.fillRect(-4.2 + sw * 0.5, -1, 3.4, 10 - Math.max(0, sw * 0.3)); ctx.fillRect(0.8 - sw * 0.5, -1, 3.4, 10 + Math.min(0, sw * 0.3)); ctx.fillStyle = "#2a1c10"; ctx.fillRect(-4.8 + sw * 0.5, 7, 4.4, 2.4); ctx.fillRect(0.4 - sw * 0.5, 7, 4.4, 2.4);
        yb = -bob;
      }
      const robe = type === "mages";
      // buste dégradé + plastron / tabard
      rr(-5.4, yb - 14, 10.8, robe ? 17 : 14, 3, grad(-5.4, 5.4, robe ? "#8e5fd0" : heavy ? "#c9ced8" : lt, robe ? "#4a2a80" : heavy ? "#6f7684" : dk));
      if (!robe) { rr(-5.4, yb - 9, 10.8, 7.5, 2, grad(-5.4, 5.4, lt, dk)); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-3.8, yb - 13, 2, 9); ctx.strokeStyle = outline; ctx.lineWidth = 0.7; ctx.strokeRect(-5.4, yb - 14, 10.8, 14); ctx.fillStyle = "#6b4a2b"; ctx.fillRect(-5.4, yb - 4.6, 10.8, 1.8); }
      else { ctx.fillStyle = "rgba(255,230,140,.8)"; ctx.fillRect(-5.4, yb - 6, 10.8, 1.4); }
      // bras + arme
      const ang = -0.9 + lunge * 2.2, ax = face * 5.5, ay = yb - 10;
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(face * ang);
      ctx.fillStyle = "#f0c9a0"; ctx.fillRect(-1.2, 0, 2.6, 5);
      if (type === "archers") { ctx.restore(); ctx.strokeStyle = "#e0c080"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(face * 6, yb - 8, 8, -1.3 + (face < 0 ? Math.PI : 0), 1.3 + (face < 0 ? Math.PI : 0)); ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 0.7; const bx = face * (6 + 8 * Math.cos(1.3)); ctx.beginPath(); ctx.moveTo(bx, yb - 8 - 8 * Math.sin(1.3)); ctx.lineTo(bx - face * (lunge > 0 ? 4 : 0), yb - 8); ctx.lineTo(bx, yb - 8 + 8 * Math.sin(1.3)); ctx.stroke(); ctx.fillStyle = "#6b4a2b"; ctx.fillRect(face > 0 ? -9 : 4, yb - 12, 4, 10); }
      else if (type === "mages") { ctx.restore(); ctx.strokeStyle = "#caa86a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(face * 7, yb + 3); ctx.lineTo(face * 7, yb - 24); ctx.stroke(); const og = ctx.createRadialGradient(face * 7, yb - 26, 0, face * 7, yb - 26, 6); og.addColorStop(0, "#fff"); og.addColorStop(0.4, "#c9a0ff"); og.addColorStop(1, "rgba(160,100,255,0)"); ctx.fillStyle = og; ctx.beginPath(); ctx.arc(face * 7, yb - 26, 5.5 + Math.sin(t * 8) * 1.2, 0, 6.3); ctx.fill(); }
      else if (type === "piquiers" || type === "cavaliers") { ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-2, 6); ctx.lineTo(type === "cavaliers" ? 24 : 4, type === "cavaliers" ? -4 : -22); ctx.stroke(); ctx.fillStyle = "#e6e8ee"; ctx.beginPath(); ctx.moveTo(type === "cavaliers" ? 24 : 4, type === "cavaliers" ? -4 : -22); ctx.lineTo(type === "cavaliers" ? 29 : 2.6, type === "cavaliers" ? -5 : -29); ctx.lineTo(type === "cavaliers" ? 24 : 5.4, type === "cavaliers" ? -7 : -22); ctx.fill(); ctx.restore(); }
      else { const gr = ctx.createLinearGradient(0, 0, 0, -16); gr.addColorStop(0, "#9aa3b0"); gr.addColorStop(0.5, "#f4f6fa"); gr.addColorStop(1, "#c9ced8"); ctx.strokeStyle = gr; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(1, -17); ctx.stroke(); ctx.strokeStyle = "#caa24a"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-2.6, 2); ctx.lineTo(2.6, 2); ctx.stroke(); ctx.restore(); }
      // bouclier (fantassins, piquiers, cavaliers blindés)
      if (type === "fantassins" || type === "piquiers" || type === "cavaliersBlindes") { const sx = -face * 5.6, sy = yb - 7; ctx.fillStyle = grad(sx - 5, sx + 5, lt, dk); ctx.beginPath(); ctx.ellipse(sx, sy, 4.8, 6.4, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = "#d8dce4"; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = "#f1d27a"; ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, 6.3); ctx.fill(); }
      // tête + casque
      ctx.fillStyle = grad(-3.6, 3.6, "#f6d6b0", "#c99870"); ctx.beginPath(); ctx.arc(0, yb - 17.4, 4.2, 0, 6.3); ctx.fill();
      if (robe) { ctx.fillStyle = grad(-5, 5, "#7a4cc2", "#3a1e6e"); ctx.beginPath(); ctx.moveTo(-5.6, yb - 19); ctx.lineTo(0, yb - 31); ctx.lineTo(5.6, yb - 19); ctx.closePath(); ctx.fill(); ctx.fillRect(-6.4, yb - 20, 12.8, 2); ctx.fillStyle = "#ffe08a"; ctx.fillRect(-1, yb - 21, 2, 2); }
      else if (type === "archers") { ctx.fillStyle = grad(-4.5, 4.5, lt, dk); ctx.beginPath(); ctx.arc(0, yb - 18, 4.8, Math.PI, 0); ctx.lineTo(face * 5.5, yb - 14); ctx.lineTo(-face * 4, yb - 14); ctx.fill(); }
      else { ctx.fillStyle = grad(-4.8, 4.8, "#e6eaf2", "#7b8494"); ctx.beginPath(); ctx.arc(0, yb - 18, 4.9, Math.PI, 0); ctx.lineTo(4.9, yb - 16); ctx.lineTo(-4.9, yb - 16); ctx.fill(); ctx.fillStyle = "#59606e"; ctx.fillRect(face * 1.2 - 0.6, yb - 18, 1.4, 4.6); if (type === "fantassins" || type === "cavaliersBlindes") { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-1, yb - 22.5); ctx.quadraticCurveTo(-face * 6, yb - 26 - Math.sin(t * 6) * 1.5, -face * 8, yb - 17); ctx.lineTo(-1, yb - 19); ctx.fill(); } }
      if (horse) ctx.strokeStyle = "transparent";
    }
    ctx.restore();
  },
  draw(ts) {
    const S = this.S, ctx = this.ctx, W = this.W, H = this.H, d = this.dpr, t = ts; if (!W) return;
    if (this.bgKey !== `${W}x${H}${S.city}`) this.renderBg();
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
    ctx.drawImage(this.bg, 0, 0, W, H);
    // muraille + porte
    if (S.city) {
      const wy = this.yOf(TAC.gateP), wh = 46, g = S.gate;
      ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(0, wy + 2, W, 12);
      ctx.fillStyle = "#cfc6aa"; ctx.fillRect(0, wy - wh, W, wh); ctx.fillStyle = "#b0a688"; ctx.fillRect(0, wy - 10, W, 10);
      for (let x = 0; x < W; x += 24) { ctx.fillStyle = "#cfc6aa"; ctx.fillRect(x + 3, wy - wh - 9, 14, 10); }
      ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 1; for (let y = wy - wh + 8; y < wy - 8; y += 10) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      for (const tx of [22, W - 22]) { ctx.fillStyle = "#d9d0b0"; ctx.fillRect(tx - 20, wy - wh - 24, 40, wh + 26); ctx.fillStyle = "#a3321f"; ctx.beginPath(); ctx.moveTo(tx - 24, wy - wh - 24); ctx.lineTo(tx, wy - wh - 52); ctx.lineTo(tx + 24, wy - wh - 24); ctx.fill(); ctx.fillStyle = S.D.col; ctx.fillRect(tx, wy - wh - 70, 2, 20); ctx.beginPath(); ctx.moveTo(tx + 2, wy - wh - 70); ctx.lineTo(tx + 18 + Math.sin(t * 5) * 2, wy - wh - 64); ctx.lineTo(tx + 2, wy - wh - 58); ctx.fill(); }
      const gx = W / 2, gw = 62;
      ctx.fillStyle = "#e6ddc0"; ctx.fillRect(gx - gw / 2 - 8, wy - wh - 14, gw + 16, wh + 14);
      if (!g.broken) { const hpP = g.hp / g.max; ctx.fillStyle = "#4a2f1b"; ctx.beginPath(); ctx.moveTo(gx - gw / 2, wy); ctx.lineTo(gx - gw / 2, wy - 30); ctx.quadraticCurveTo(gx, wy - 50, gx + gw / 2, wy - 30); ctx.lineTo(gx + gw / 2, wy); ctx.fill(); ctx.strokeStyle = "#2a1a0e"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, wy - 42); ctx.lineTo(gx, wy); ctx.stroke(); ctx.fillStyle = "#8a8f99"; for (let y = wy - 32; y < wy - 4; y += 12) { ctx.fillRect(gx - gw / 2, y, gw, 3); }
        if (hpP < 0.6) { ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx - 14, wy - 36); ctx.lineTo(gx - 4, wy - 18); ctx.lineTo(gx - 12, wy - 6); ctx.stroke(); }
        ctx.fillStyle = "#000a"; ctx.fillRect(gx - 28, wy - wh - 30, 56, 6); ctx.fillStyle = hpP > 0.4 ? "#e8b84a" : "#e0524f"; ctx.fillRect(gx - 27, wy - wh - 29, 54 * hpP, 4); }
      else { ctx.fillStyle = "#3a2a1c"; ctx.beginPath(); ctx.moveTo(gx - gw / 2, wy); ctx.lineTo(gx - gw / 2, wy - 30); ctx.quadraticCurveTo(gx, wy - 50, gx + gw / 2, wy - 30); ctx.lineTo(gx + gw / 2, wy); ctx.fill(); ctx.fillStyle = "#6a5a48"; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(gx - 24 + i * 8, wy - 2 - (i % 2) * 5, 7, 4, 0, 0, 6.3); ctx.fill(); } }
      for (const f of S.fires) { const k = (t * 2 + f.t) % 1, x = this.xOf(f.lane), y = this.yOf(f.p) - 6; ctx.fillStyle = `rgba(255,${120 + k * 90},30,${0.85 - k * 0.6})`; ctx.beginPath(); ctx.arc(x, y - k * 24, 7 - k * 4, 0, 6.3); ctx.fill(); }
    }
    // unités triées par profondeur (loin d'abord)
    const draws = [];
    for (const sd of [S.A, S.D]) for (const sq of sd.squads) { if (sq.n <= 0) continue; draws.push({ p: sq.p, sq, sd }); }
    draws.sort((a, b) => b.p - a.p);
    const monster = !S.city && S.o.monsterIcon;
    for (const { sq, sd } of draws) {
      const x0 = this.xOf(sq.lane), y0 = this.yOf(sq.p), sc = this.sOf(sq.p) * 1.2, face = sd.isAtt ? 1 : -1, per = Math.max(1, Math.ceil(sq.maxN / 9)), k = Math.min(12, Math.max(1, Math.ceil(sq.n / per))), cols = k <= 3 ? k : k <= 8 ? 3 : 4;
      if (sq.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${sq.flash * 0.35})`; ctx.beginPath(); ctx.ellipse(x0, y0, 26 * sc, 14 * sc, 0, 0, 6.3); ctx.fill(); }
      if (sd.fx.immuneUntil > S.t) { ctx.strokeStyle = `rgba(255,214,90,${0.6 + 0.3 * Math.sin(t * 8)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x0, y0 - 6, 30 * sc, 22 * sc, 0, 0, 6.3); ctx.stroke(); }
      if (sd.fx.atkUntil > S.t && sd.fx.atkMul > 1.4) { ctx.fillStyle = `rgba(255,90,60,${0.14 + 0.08 * Math.sin(t * 9)})`; ctx.beginPath(); ctx.ellipse(x0, y0 - 4, 30 * sc, 20 * sc, 0, 0, 6.3); ctx.fill(); }
      if (monster && !sd.isAtt) { ctx.font = `${Math.min(86, 34 + Math.sqrt(sq.n) * 4) * sc * 0.8}px ${EMOJI_FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(S.o.monsterIcon, x0, y0 - 10 + Math.sin(t * 3) * 2); }
      else for (let i = 0; i < k; i++) { const cx = (i % cols - (cols - 1) / 2) * 11 * sc, cy = Math.floor(i / cols) * 9 * sc * (sd.isAtt ? 1 : -1); this.drawUnit(ctx, x0 + cx, y0 + cy, sd, sq.type, t + i * 0.3, sc, sq.lunge > 0 ? Math.sin(sq.lunge * 6) : 0, face, sq.moving); }
      ctx.font = "bold 10px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.8)"; const lb = `${TROOPS[sq.type].icon} ${fmt(sq.n)}`; const ly = y0 + (sd.isAtt ? 18 : -34) * sc; ctx.strokeText(lb, x0, ly); ctx.fillStyle = "#fff"; ctx.fillText(lb, x0, ly);
      ctx.fillStyle = "#000a"; ctx.fillRect(x0 - 16, ly + 3, 32, 4); ctx.fillStyle = sd.col; ctx.fillRect(x0 - 15, ly + 4, 30 * pct(sq.hp, sq.maxN * TROOPS[sq.type].hp) / 100, 2);
      if (S.me === sd.key && sq.order === "hold") { ctx.font = "10px " + EMOJI_FONT; ctx.fillText("🛡️", x0 + 20, ly - 2); }
    }
    // projectiles
    for (const p of S.proj) { const u = p.t / p.dur, x = this.xOf(p.from.lane) + (this.xOf(p.to.lane) - this.xOf(p.from.lane)) * u, y = this.yOf(p.from.p) + (this.yOf(p.to.p) - this.yOf(p.from.p)) * u - Math.sin(u * Math.PI) * 26;
      if (p.kind === "mages") { ctx.fillStyle = "#c9a0ff"; ctx.shadowColor = "#a070ff"; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0; }
      else { const dx = this.xOf(p.to.lane) - this.xOf(p.from.lane), dy = this.yOf(p.to.p) - this.yOf(p.from.p), a = Math.atan2(dy, dx); ctx.strokeStyle = p.kind === "balistes" ? "#6b4a2b" : "#e8dcb0"; ctx.lineWidth = p.kind === "balistes" ? 3 : 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * 9, y - Math.sin(a) * 9); ctx.stroke(); } }
    for (const sp of S.sparks) { const x = this.xOf(sp.lane), y = this.yOf(sp.p) - 8, k = sp.t / 0.7; if (sp.kind === "boom") { ctx.fillStyle = `rgba(255,150,40,${1 - k})`; ctx.beginPath(); ctx.arc(x, y, 8 + k * 34, 0, 6.3); ctx.fill(); } else { ctx.strokeStyle = `rgba(255,${sp.kind === "wood" ? 190 : 240},120,${1 - k})`; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = i * 1.26 + sp.p; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (4 + k * 12), y + Math.sin(a) * (4 + k * 12)); ctx.stroke(); } } }
    for (const f of S.floaters) { const x = this.xOf(f.lane), y = this.yOf(f.p) - 30 - f.t * 26; ctx.globalAlpha = 1 - f.t / 1.1; ctx.font = "bold 13px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "#000"; ctx.strokeText(f.text, x, y); ctx.fillStyle = f.col; ctx.fillText(f.text, x, y); ctx.globalAlpha = 1; }
    ctx.restore();
    // effets plein écran
    if (S.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${S.flash * 0.5})`; ctx.fillRect(0, 0, W, H); }
    for (const r of S.rings) { ctx.strokeStyle = `rgba(190,130,255,${1 - r.t / 1.2})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W / 2, H * 0.5, r.t * W * 0.8, 0, 6.3); ctx.stroke(); }
    if (this.swapActive()) { ctx.fillStyle = "rgba(160,90,255,.08)"; ctx.fillRect(0, 0, W, H); ctx.font = "bold 13px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#e6c8ff"; ctx.lineWidth = 3; ctx.strokeStyle = "#2a0a4a"; ctx.strokeText("🌀 RÔLES INVERSÉS", W / 2, H * 0.14); ctx.fillText("🌀 RÔLES INVERSÉS", W / 2, H * 0.14); }
    if (S.banner) { const b = S.banner, a = Math.min(1, b.t * 4, (2.4 - b.t) * 3), y = H * 0.36; ctx.globalAlpha = a; const gr = ctx.createLinearGradient(0, y - 36, 0, y + 36); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(10,10,30,.85)"); gr.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gr; ctx.fillRect(0, y - 40, W, 80); ctx.fillStyle = b.col; ctx.fillRect(0, y - 1, W, 2); ctx.textAlign = "center"; ctx.font = `30px ${EMOJI_FONT}`; ctx.fillStyle = "#fff"; ctx.fillText(b.icon, W / 2 - 4, y + 8); ctx.font = "bold 17px Poppins, sans-serif"; ctx.fillStyle = "#ffe08a"; ctx.fillText(b.name, W / 2, y + 30); ctx.font = "11px Poppins, sans-serif"; ctx.fillStyle = "#cfd8e6"; ctx.fillText(b.who, W / 2, y - 24); ctx.globalAlpha = 1; }
    if (S.introT > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(0.6, S.introT / 2.2)})`; ctx.fillRect(0, 0, W, H); ctx.textAlign = "center"; ctx.font = "bold 22px Poppins, sans-serif"; ctx.fillStyle = "#fff"; ctx.lineWidth = 4; ctx.strokeStyle = "#000"; const tx = S.o.place || "Bataille"; ctx.strokeText(tx, W / 2, H * 0.4); ctx.fillText(tx, W / 2, H * 0.4); ctx.font = "13px Poppins, sans-serif"; ctx.fillStyle = "#ffe08a"; const sub = S.me === "a" ? "Prépare tes ordres : ils prennent effet dès le début" : "Défends ta ville !"; ctx.fillText(sub, W / 2, H * 0.4 + 26); }
    if (S.over) { const win = (S.me === "a") === (S.over === "a"); ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(0, H * 0.4, W, 90); ctx.textAlign = "center"; ctx.font = "bold 40px Poppins, sans-serif"; ctx.lineWidth = 5; ctx.strokeStyle = "#000"; ctx.fillStyle = win ? "#ffd24a" : "#ff6a5a"; const tx = win ? "VICTOIRE" : "DÉFAITE"; ctx.strokeText(tx, W / 2, H * 0.4 + 56); ctx.fillText(tx, W / 2, H * 0.4 + 56); }
  }
};
window.addEventListener("resize", () => { if (Tactical.active) Tactical.resize(); });
