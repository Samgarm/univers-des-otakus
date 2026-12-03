"use strict";
/* =========================================================
   MOTEUR DE COMBAT (calcul) + SONS
   L'animation se fait directement sur la carte (world.js).
   ========================================================= */
const totalTroops = t => Object.values(t || {}).reduce((s, n) => s + Math.max(0, Number(n) || 0), 0);
const troopPower = t => Object.entries(t || {}).reduce((s, [k, n]) => s + (TROOPS[k] ? n * (TROOPS[k].attack + TROOPS[k].defense * 0.6) : 0), 0);
function rnd(a, b) { return a + Math.random() * (b - a); }

function chooseTarget(type, enemy) {
  const avail = Object.keys(enemy).filter(k => enemy[k] > 0);
  if (!avail.length) return null;
  const pr = {
    archers: ["cavaliers", "cavaliersBlindes", "mages", "archers", "fantassins"],
    balistes: ["golems", "cavaliersBlindes", "fantassins", "piquiers"],
    cavaliers: ["archers", "mages", "balistes", "fantassins"],
    cavaliersBlindes: ["archers", "mages", "fantassins", "piquiers"],
    piquiers: ["cavaliers", "cavaliersBlindes", "fantassins", "golems"],
    mages: ["golems", "cavaliersBlindes", "fantassins", "archers"],
    golems: ["fantassins", "piquiers", "archers", "cavaliers"],
    fantassins: ["fantassins", "archers", "piquiers", "cavaliers"]
  };
  for (const k of pr[type] || []) if (enemy[k] > 0) return k;
  return avail.sort((a, b) => enemy[b] - enemy[a])[0];
}

function formationModifiers(f, troops, attacking) {
  const cav = (troops.cavaliers || 0) + (troops.cavaliersBlindes || 0), arch = troops.archers || 0;
  let attack = 1, defense = 1, speed = 1;
  switch (f) {
    case "charge": attack *= cav ? 1.24 : 0.9; defense *= 0.91; speed *= 1.2; break;
    case "archers": attack *= arch ? 1.10 : 0.96; defense *= 1.13; break;
    case "flancs": attack *= cav ? 1.17 : 1.03; speed *= 1.15; break;
    case "defensive": case "murs": defense *= attacking ? 1.08 : 1.28; attack *= 0.93; break;
    case "contre": attack *= attacking ? 1.04 : 1.13; defense *= 1.09; break;
    case "preserver": attack *= 0.87; defense *= 1.2; break;
    case "dernier": attack *= attacking ? 1 : 1.12; defense *= attacking ? 1 : 1.2; break;
  }
  return { attack, defense, speed };
}

/* Bonus passif d'un héros : (stats + équipement) / 200, +6 % par niveau, +25 % si bravoure active */
function heroBonusFor(hero, atkBuff) {
  if (!hero) return { attack: 0, defense: 0 };
  const lv = 1 + ((hero.level || 1) - 1) * 0.06, g = hero.gear || { atk: 0, def: 0 };
  return {
    attack: Math.min(0.9, ((hero.stats.atk + g.atk) / 200) * lv * (atkBuff ? 1.25 : 1)),
    defense: Math.min(0.9, ((hero.stats.def + g.def) / 200) * lv)
  };
}

/* Liste des compétences d'un héros (compétence propre + relique équipée) */
function skillList(hero) {
  const out = [];
  if (!hero) return out;
  const s = hero.skill;
  if (s && s.effect !== "none") out.push({ effect: s.effect, params: s.params || {}, round: s.round || 1, name: s.name, icon: s.icon, desc: s.desc, used: false });
  for (const s2 of (hero.gearSkills || [])) out.push({ effect: s2.effect, params: s2.params || {}, round: 1, name: s2.name, icon: s2.icon, desc: s2.desc, used: false });
  return out;
}

function applyEffect(side, other, round, sk, log) {
  const fx = side.fx, p = sk.params;
  switch (sk.effect) {
    case "swap": case "counter":
      fx.swap = round + (p.rounds || 3) - 1; fx.mulUntil = fx.swap; fx.atkMul = Math.max(fx.atkMul, p.atk || 2); fx.immune = Math.max(fx.immune, round + (p.immune || 1) - 1); break;
    case "volley": fx.typeMul = { archers: p.mul || 2, balistes: p.mul || 2 }; fx.typeUntil = round + 2; other.morale = Math.max(0, other.morale - 8); break;
    case "charge": fx.typeMul = { cavaliers: p.mul || 2, cavaliersBlindes: p.mul || 2 }; fx.typeUntil = round + 2; break;
    case "veil":
      fx.immune = Math.max(fx.immune, round + (p.immune || 1) - 1);
      if (p.heal) for (const k of Object.keys(side.initial)) { const lost = Math.max(0, side.initial[k] - (side.troops[k] || 0)); side.troops[k] = (side.troops[k] || 0) + Math.floor(lost * p.heal); }
      break;
    case "roar": fx.atkMul = Math.max(fx.atkMul, p.atk || 1.3); fx.mulUntil = round + (p.rounds || 3) - 1; side.morale = Math.min(100, side.morale + 20); break;
    case "meteor":
      for (const k of Object.keys(other.troops)) other.troops[k] = Math.max(0, other.troops[k] - Math.floor(other.troops[k] * 0.08));
      other.morale = Math.max(0, other.morale - 10); side.morale = Math.min(100, side.morale + 20); break;
    case "burn": fx.atkMul = Math.max(fx.atkMul, p.atk || 1.3); fx.mulUntil = round + 2; side.burn = { until: round + 2, pct: p.pct || 0.04 }; break;
  }
  sk.used = true;
  log.push(`✨ ${side.hero ? side.hero.name : side.name} déclenche « ${sk.name} » ! ${sk.desc || ""}`);
  return { type: "skill", side: side.key, hero: side.hero ? side.hero.name : "", heroIcon: side.hero ? side.hero.icon : "", skill: sk.name, skillIcon: sk.icon, effect: sk.effect };
}

function simulateBattle(o) {
  const mk = (key, name, troops, hero, formation, isAtt) => {
    const s = {
      key, name, troops: { ...troops }, initial: { ...troops }, hero, formation, isAtt, morale: 85, atkM0: (isAtt ? o.attackerAtkMul : o.defenderAtkMul) || 1, defM0: (isAtt ? o.attackerDefMul : o.defenderDefMul) || 1, takenMul: 1, crit: 0, rift: null, burn: null,
      fx: { atkMul: 1, mulUntil: 0, immune: 0, swap: 0, typeMul: null, typeUntil: 0 }, skills: skillList(hero), skillUsed: false
    };
    // compétences passives
    s.skills = s.skills.filter(sk => {
      if (sk.effect === "shield") { s.takenMul = sk.params.taken || 0.9; return false; }
      if (sk.effect === "crit") { s.crit = sk.params.chance || 0.15; return false; }
      if (sk.effect === "time_rift") { s.rift = { ...sk.params, used: false, name: sk.name, icon: sk.icon }; return false; }
      return true;
    });
    return s;
  };
  const A = mk("a", o.attackerName, o.attackerTroops, o.attackerHero, o.formation || "equilibree", true);
  const D = mk("d", o.defenderName, o.defenderTroops, o.defenderHero, o.defenderFormation || "murs", false);
  const fort = o.fortification || 0, defBonus = o.defenderBonus || 0, op = o.operation || "assaut";
  const log = [], rounds = [];
  const hA = heroBonusFor(A.hero, o.attackerBuff), hD = heroBonusFor(D.hero, o.defenderBuff);

  if (!totalTroops(A.troops) || !totalTroops(D.troops)) {
    return { a: A, d: D, initialA: A.initial, initialD: D.initial, log: ["Une armée est absente."], rounds: [], won: totalTroops(A.troops) > 0, skillsUsed: 0 };
  }

  function strike(src, tgt, hs, ht, round, events) {
    const swapped = A.fx.swap >= round || D.fx.swap >= round;
    const srcAtt = src.isAtt !== swapped;
    const mods = formationModifiers(src.formation, src.troops, srcAtt), tmods = formationModifiers(tgt.formation, tgt.troops, !srcAtt);
    const order = Object.keys(src.troops).sort((x, y) => { const p = { balistes: 1, archers: 2, mages: 3, cavaliers: 4, cavaliersBlindes: 5, piquiers: 6, fantassins: 7, golems: 8 }; return (p[x] || 9) - (p[y] || 9); });
    for (const type of order) {
      const count = src.troops[type] || 0;
      if (!count || !totalTroops(tgt.troops)) continue;
      const tt = chooseTarget(type, tgt.troops); if (!tt) break;
      const u = TROOPS[type], eu = TROOPS[tt];
      let dmg = count * u.attack * (0.86 + Math.random() * 0.28);
      dmg *= mods.attack * (1 + hs.attack) * (0.65 + src.morale / 280) * src.atkM0;
      if (round <= src.fx.mulUntil) dmg *= src.fx.atkMul;
      if (src.fx.typeMul && round <= src.fx.typeUntil && src.fx.typeMul[type]) dmg *= src.fx.typeMul[type];
      if (src.crit && Math.random() < src.crit) dmg *= 1.5;
      if (type === "piquiers" && (tt === "cavaliers" || tt === "cavaliersBlindes")) dmg *= 1.7;
      if (type === "cavaliers" && ["archers", "mages", "balistes"].includes(tt)) dmg *= 1.35;
      if (type === "cavaliersBlindes" && ["archers", "mages"].includes(tt)) dmg *= 1.25;
      if (type === "archers" && (tt === "cavaliers" || tt === "cavaliersBlindes")) dmg *= 1.12;
      if (type === "balistes" && op === "siege" && src.isAtt) dmg *= 1.65;
      if (op === "raid" && src.isAtt && type === "cavaliers") dmg *= 1.15;
      if (op === "recon" && src.isAtt) dmg *= 0.72;
      if (type === "golems" && tt === "fantassins") dmg *= 1.1;
      dmg *= tgt.takenMul;
      let def = eu.defense * tmods.defense * (1 + ht.defense) * tgt.defM0;
      if (srcAtt) def = def * (1 + defBonus) + fort * 2.3;
      dmg = Math.max(0, dmg - tgt.troops[tt] * def * 0.18);
      const immune = round <= tgt.fx.immune;
      const losses = immune ? 0 : Math.min(tgt.troops[tt], Math.max(0, Math.floor(dmg / Math.max(15, eu.hp))));
      if (losses > 0) { tgt.troops[tt] -= losses; tgt.morale = Math.max(0, tgt.morale - losses * 0.45); log.push(`${u.icon} ${u.name} (${src.name}) éliminent ${losses} ${eu.name}.`); }
      else log.push(immune ? `🛡️ ${eu.name} de ${tgt.name} sont immunisés !` : `${u.icon} ${u.name} engagent les ${eu.name}, sans perte décisive.`);
      events.push({ type: "hit", side: src.key, unit: type, target: tt, losses, immune });
    }
  }

  let skillsUsed = 0;
  for (let round = 1; round <= 14; round++) {
    if (!totalTroops(A.troops) || !totalTroops(D.troops) || A.morale <= 0 || D.morale <= 0) break;
    const bA = { ...A.troops }, bD = { ...D.troops }, events = [];
    log.push(`ROUND ${round}`);
    for (const [s, other] of [[A, D], [D, A]]) {
      for (const sk of s.skills) if (!sk.used && round >= sk.round) { events.push(applyEffect(s, other, round, sk, log)); skillsUsed++; }
      if (s.burn && round <= s.burn.until) { for (const k of Object.keys(other.troops)) other.troops[k] = Math.max(0, other.troops[k] - Math.floor(other.troops[k] * s.burn.pct)); events.push({ type: "burn", side: s.key }); }
    }
    const swapped = A.fx.swap >= round || D.fx.swap >= round;
    const sA = formationModifiers(A.formation, A.troops, A.isAtt !== swapped).speed, sD = formationModifiers(D.formation, D.troops, D.isAtt !== swapped).speed;
    if (sA >= sD) { strike(A, D, hA, hD, round, events); if (totalTroops(D.troops)) strike(D, A, hD, hA, round, events); }
    else { strike(D, A, hD, hA, round, events); if (totalTroops(A.troops)) strike(A, D, hA, hD, round, events); }
    // Faille temporelle / renaissance
    for (const s of [A, D]) {
      if (!totalTroops(s.troops) && s.rift && !s.rift.used) {
        s.rift.used = true; for (const k of Object.keys(s.initial)) s.troops[k] = Math.floor(s.initial[k] * (s.rift.revive == null ? 1 : s.rift.revive));
        s.fx.atkMul = s.rift.atk || 4; s.fx.mulUntil = round + (s.rift.rounds || 2); s.fx.immune = Math.max(s.fx.immune, round + (s.rift.immune || s.rift.rounds || 2)); s.morale = 100; s.morale = Math.max(s.morale, 55); skillsUsed++;
        log.push(`⏳ ${s.hero ? s.hero.name : s.name} : « ${s.rift.name} » ! L'armée entière renaît intacte, immortelle et ×${s.rift.atk || 4} en attaque !`);
        events.push({ type: "skill", side: s.key, hero: s.hero ? s.hero.name : "", heroIcon: s.hero ? s.hero.icon : "", skill: s.rift.name, skillIcon: s.rift.icon, effect: "time_rift" });
      }
    }
    const lostA = totalTroops(bA) - totalTroops(A.troops), lostD = totalTroops(bD) - totalTroops(D.troops);
    A.morale = Math.max(0, A.morale - Math.max(0, lostA) * 0.12); D.morale = Math.max(0, D.morale - Math.max(0, lostD) * 0.12);
    if (A.hero && A.morale < 45) A.morale = Math.min(100, A.morale + 2);
    if (D.hero && D.morale < 45) D.morale = Math.min(100, D.morale + 2);
    rounds.push({ number: round, a: { ...A.troops }, d: { ...D.troops }, moraleA: A.morale, moraleD: D.morale, lostA, lostD, events, swapped });
  }
  const scA = troopPower(A.troops) * (0.4 + A.morale / 150), scD = troopPower(D.troops) * (0.4 + D.morale / 150);
  const won = totalTroops(A.troops) > 0 && (totalTroops(D.troops) === 0 || (A.morale > 0 && scA >= scD));
  log.push(won ? `🏆 ${A.name} remporte la bataille.` : `🛡️ ${D.name} tient le champ de bataille.`);
  return { a: A, d: D, initialA: A.initial, initialD: D.initial, log, rounds, won, skillsUsed };
}

function calculateLosses(initial, remaining) { const l = {}; for (const k of Object.keys(TROOPS)) l[k] = Math.max(0, (initial[k] || 0) - (remaining[k] || 0)); return l; }

/* ---------------- Sons synthétiques ---------------- */
const Sound = {
  ctx: null, muted: false,
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.muted = true; } } if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); },
  tone(f, d, type = "sine", vol = 0.15, slide = 0) {
    if (this.muted || !this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + d);
  },
  noise(d, vol = 0.12) {
    if (this.muted || !this.ctx) return;
    const n = Math.floor(this.ctx.sampleRate * d), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(this.ctx.destination); s.start();
  },
  play(name) {
    if (this.muted) return; this.init(); if (!this.ctx) return;
    switch (name) {
      case "click": this.tone(520, 0.06, "triangle", 0.08); break;
      case "ok": this.tone(660, 0.1, "triangle", 0.12); setTimeout(() => this.tone(990, 0.15, "triangle", 0.12), 90); break;
      case "err": this.tone(160, 0.2, "sawtooth", 0.1, -60); break;
      case "clash": this.noise(0.18, 0.14); this.tone(220, 0.12, "square", 0.05, -120); break;
      case "skill": this.tone(330, 0.5, "sawtooth", 0.12, 440); setTimeout(() => this.tone(880, 0.5, "triangle", 0.12), 150); break;
      case "horn": this.tone(130, 0.9, "sawtooth", 0.14, 20); this.tone(196, 0.9, "sawtooth", 0.08); break;
      case "win": [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, "triangle", 0.14), i * 130)); break;
      case "lose": [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, "sawtooth", 0.1), i * 200)); break;
      case "build": this.noise(0.08, 0.2); setTimeout(() => this.noise(0.08, 0.2), 140); this.tone(440, 0.1, "square", 0.05); break;
      case "coin": this.tone(988, 0.08, "square", 0.07); setTimeout(() => this.tone(1319, 0.18, "square", 0.07), 70); break;
    }
  }
};
