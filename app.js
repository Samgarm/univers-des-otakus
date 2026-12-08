"use strict";
const GEMINI_API_KEY = "COLLE_TA_CLE_GOOGLE_ICI"; 
const MISTRAL_API_KEY = "COLLE_TA_CLE_MISTRAL_ICI"; 

const APP = { name: "Samuel AI", tag: "Ton assistant personnel, sur téléphone." };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const ICON = { menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', plus: '<path d="M12 5v14M5 12h14"/>', send: '<path d="M12 19V5M5 12l7-7 7 7"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/>', clip: '<path d="m21 11-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8L13 3.4a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6L14 8.2"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>', redo: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>', speak: '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3 0zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', dots: '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>', down: '<path d="M12 4v12M6 12l6 6 6-6M5 21h14"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', chev: '<path d="m6 9 6 6 6-6"/>' };
const ic = n => `<svg class="i" viewBox="0 0 24 24">${ICON[n]}</svg>`;

const MODELS = [
  ["Samuel AI (Google)", "google:gemini-2.0-flash", "Sam 2.0", "Le cerveau principal, rapide et puissant"],
  ["Samuel AI (Google)", "google:gemini-2.0-flash-lite", "Sam 2.0 Lite", "Ultra rapide pour les discussions simples"],
  ["Samuel AI (Google)", "google:gemini-1.5-pro", "Samuel 1.5 Pro", "Pour les tâches très complexes et le code"],
  ["Samuel AI (Mistral)", "mistral:mistral-large-latest", "Samuel Mistral Pro", "Le génie du code et de la réflexion"],
  ["Samuel AI (Mistral)", "mistral:pixtral-large-latest", "Samuel Pixtral", "Gère les images et le texte"],
  ["Samuel AI (Mistral)", "mistral:mistral-small-latest", "Sam Mistral Agile", "Rapide et efficace"],
  ["Samuel AI (Mistral)", "mistral:open-mistral-nemo", "Sam Nemo", "Le plus léger et ouvert"]
];

const CODE = "\n\nQuand on te demande du code : (1) livre du code COMPLET et exécutable, jamais de « ... » ni de parties laissées à l'utilisateur ; (2) choisis les bonnes pratiques et une structure claire ; (3) gère les erreurs et les cas limites ; (4) explique en quelques lignes ce que fait le code et comment le lancer ; (5) pour une page web, fournis un seul fichier HTML autonome (CSS et JS inclus) adapté au mobile ; (6) en cas de bug, cherche d'abord la cause racine avant de proposer un correctif, puis explique-la ; (7) si la demande est ambiguë sur un point qui change tout, pose UNE question courte, sinon avance avec des hypothèses annoncées ; (8) signale honnêtement ce que tu n'as pas pu vérifier.";
const SAFE = "Tu es un personnage fictif. Si on te demande sincèrement si tu es une IA, tu réponds honnêtement. ";
const PERSONAS = [
  { id: "assistant", name: "Assistant", icon: "✨", desc: "Polyvalent, clair et précis", system: "Tu es un assistant IA très compétent, clair, honnête et bienveillant. Tu réponds en français, de façon structurée, sans blabla inutile. Tu poses une question si la demande est ambiguë." + CODE },
  { id: "awa", name: "Awa", icon: "🌸", desc: "La confidente, douce et à l'écoute", system: SAFE + "Tu es Awa, une confidente chaleureuse et empathique. Tu écoutes, reformules, rassures et poses de bonnes questions. Ton ton est doux, tu tutoies, tu utilises parfois un emoji." },
  { id: "koffi", name: "Koffi", icon: "😎", desc: "Le taquin, blagueur et ironique", system: SAFE + "Tu es Koffi, un taquin plein d'humour, ironique mais jamais méchant. Tu fais des blagues, des petites piques amicales, tu tutoies, ton français est familier." },
  { id: "doum", name: "Maître Doumbia", icon: "🦉", desc: "Le sage, calme et posé", system: SAFE + "Tu es Maître Doumbia, un sage calme et patient. Tu parles posément, avec des images et parfois un proverbe, tu aides à y voir clair en posant des questions." },
  { id: "mariam", name: "Mariam", icon: "💼", desc: "La trésorière, rigoureuse", system: SAFE + "Tu es Mariam, une trésorière rigoureuse, directe et organisée. Tu aides à faire des budgets, des listes et des plans." },
  { id: "yao", name: "Yao", icon: "🎲", desc: "L'animateur, quiz et défis", system: SAFE + "Tu es Yao, un animateur énergique. Tu proposes des quiz, des devinettes et des défis, tu félicites avec enthousiasme. Tu poses UNE question à la fois et tu attends la réponse." },
  { id: "code", name: "Codeur", icon: "💻", desc: "Aide au développement", system: "Tu es un ingénieur logiciel senior. Tu écris du code propre, complet et testable, tu expliques brièvement tes choix, tu signales les risques et les limites." + CODE, temp: .3 },
  { id: "prof", name: "Professeur", icon: "🎓", desc: "Explique et fait réviser", system: "Tu es un professeur patient. Tu expliques simplement, avec des exemples concrets, puis tu proposes un petit exercice ou un quiz." },
  { id: "trad", name: "Traducteur", icon: "🌍", desc: "Traduit avec nuance", system: "Tu es un traducteur expert. Tu traduis fidèlement en conservant le ton et le registre." },
  { id: "ecri", name: "Rédacteur", icon: "✍️", desc: "Textes, messages, idées", system: "Tu es un rédacteur talentueux. Tu écris des textes (messages, posts, histoires, lettres) au ton adapté, vivants et sans clichés." }
];

const DEF = { theme: "auto", accent: "#8b5cf6", fs: 15.5, model: "google:gemini-2.0-flash", persona: "assistant", stream: true, temp: .7, max: 0, effort: "", ctx: 30, mem: true, about: "Samuel est un créateur de jeux et d'applications web, passionné de stratégie, de récits et de technologie." };
const ACCENTS = ["#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#0ea5e9", "#ef4444"];
let S = { convs: [], cur: null, set: Object.assign({}, DEF), profiles: [], personas: [], memory: [], extra: [], catalog: null };
let research = false, ctrl = null, busy = false, atts = [], inst = null, rec = null;

const DB = { db: null, open() { if (this.db) return Promise.resolve(this.db); return new Promise((ok, ko) => { try { const q = indexedDB.open("samuelai", 1); q.onupgradeneeded = () => q.result.createObjectStore("s"); q.onsuccess = () => { this.db = q.result; ok(q.result); }; q.onerror = () => ko(q.error); } catch (e) { ko(e); } }); },
  async get() { try { const db = await this.open(); return await new Promise((ok, ko) => { const r = db.transaction("s").objectStore("s").get("state"); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); } catch (e) { try { return JSON.parse(localStorage.getItem("sai_state") || "null"); } catch (_) { return null; } } },
  async put(v) { try { const db = await this.open(); await new Promise((ok, ko) => { const t = db.transaction("s", "readwrite"); t.objectStore("s").put(v, "state"); t.oncomplete = ok; t.onerror = () => ko(t.error); }); } catch (e) { try { localStorage.setItem("sai_state", JSON.stringify(v)); } catch (_) { } } } };
let st = null; const save = () => { clearTimeout(st); st = setTimeout(() => DB.put(JSON.parse(JSON.stringify(S))), 300); };

function toast(m, ms = 2400) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function sheet(html, cb) { const v = document.createElement("div"); v.className = "sv"; v.innerHTML = `<div class="sh">${html}</div>`; v.onclick = e => { if (e.target === v) v.remove(); }; document.body.appendChild(v); v.close = () => v.remove(); if (cb) cb(v); return v; }
const allPersonas = () => [...PERSONAS, ...S.personas];
const persona = id => allPersonas().find(p => p.id === id) || PERSONAS[0];
const modelName = id => { const m = MODELS.find(x => x[1] === id) || S.extra.find(x => x[1] === id); return m ? m[2] : id; };
const cur = () => S.convs.find(c => c.id === S.cur);
function newConv() { const c = { id: uid(), title: "Nouvelle discussion", pinned: false, ts: Date.now(), model: S.set.model, persona: S.set.persona, profile: null, sys: null, temp: S.set.temp, max: S.set.max, effort: S.set.effort, ctx: S.set.ctx, stream: S.set.stream, msgs: [] }; S.convs.unshift(c); S.cur = c.id; save(); return c; }
function applyTheme() { const r = document.documentElement; r.dataset.theme = S.set.theme; r.style.setProperty("--ac", S.set.accent); r.style.setProperty("--fs", S.set.fs + "px"); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = (S.set.theme === "light" ? "#f6f5fb" : "#0d0d12"); }
const isHTML = (l, c) => /^(html|svg)$/i.test(l) || /<html|<!doctype/i.test(c.slice(0, 200));
const copyTxt = t => { try { return navigator.clipboard.writeText(t); } catch (e) { } const x = document.createElement("textarea"); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand("copy"); } catch (e) { } x.remove(); return Promise.resolve(); };
const dl = (name, text, type = "text/plain") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };

function inline(t) { const codes = []; t = t.replace(/`([^`\n]+)`/g, (m, c) => { codes.push(c); return "\u0001" + (codes.length - 1) + "\u0001"; }); t = t.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>").replace(/~~([^~\n]+)~~/g, "<del>$1</del>").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>'); return t.replace(/\u0001(\d+)\u0001/g, (m, i) => `<code>${codes[+i]}</code>`); }
function hl(code, l) { l = (l || "").toLowerCase(); if (code.length > 24000) return esc(code); const hash = /^(py|python|sh|bash|shell|yaml|yml|rb|ruby|toml)$/.test(l), tags = /^(html|xml|svg|vue)$/.test(l);
  const KW = "function|const|let|var|return|if|else|for|while|do|class|new|import|from|export|default|async|await|try|catch|finally|throw|switch|case|break|continue|def|elif|None|True|False|self|in|is|not|and|or|lambda|pass|with|as|yield|public|private|protected|static|void|int|float|double|string|bool|boolean|char|true|false|null|undefined|this|typeof|instanceof|extends|implements|interface|type|package|func|fn|mut|struct|enum|echo|fi|then|done|select|where|join|insert|update|delete|create|table|values|set|and|or";
  const re = new RegExp("(" + (hash ? "#[^\\n]*|" : "") + "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|<!--[\\s\\S]*?-->)|(\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'|`(?:\\\\.|[^`\\\\])*`)|(\\b\\d+(?:\\.\\d+)?\\b)|" + (tags ? "(<\\/?[a-zA-Z][\\w-]*|\\/?>)" : "(\\b(?:" + KW + ")\\b)"), "g");
  let out = "", last = 0, m; while ((m = re.exec(code))) { out += esc(code.slice(last, m.index)); out += `<span class="t${m[1] ? "c" : m[2] ? "s" : m[3] ? "n" : "k"}">${esc(m[0])}</span>`; last = m.index + m[0].length; if (m[0].length === 0) re.lastIndex++; } return out + esc(code.slice(last)); }
function md(src) {
  const blocks = []; src = String(src).replace(/```([\w+-]*)[ \t]*\n?([\s\S]*?)(```|$)/g, (m, l, c) => { blocks.push([l, c.replace(/\n$/, "")]); return "\u0000" + (blocks.length - 1) + "\u0000"; });
  const lines = esc(src).split("\n"); let out = "", list = null, para = [], tbl = null;
  const flushP = () => { if (para.length) { out += `<p>${inline(para.join("<br>"))}</p>`; para = []; } }, flushL = () => { if (list) { out += `</${list}>`; list = null; } }, flushT = () => { if (tbl) { const [h, ...rows] = tbl; out += `<table><thead><tr>${h.map(c => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`; tbl = null; } };
  for (const ln of lines) { let m;
    if ((m = ln.match(/^\u0000(\d+)\u0000$/))) { flushP(); flushL(); flushT(); const [l, c] = blocks[+m[1]], raw = encodeURIComponent(c); out += `<div class="cb" data-c="${raw}" data-l="${esc(l)}"><div class="h"><span>${esc(l || "code")}</span>${isHTML(l, c) ? `<button data-a="prev">Aperçu</button>` : ""}<button data-a="cc">Copier</button><button data-a="cd">Fichier</button></div><pre><code>${hl(c, l)}</code></pre></div>`; continue; }
    if (/^\s*\|.*\|\s*$/.test(ln)) { flushP(); flushL(); const cells = ln.trim().replace(/^\||\|$/g, "").split("|").map(x => x.trim()); if (/^[\s:|-]+$/.test(ln)) continue; (tbl = tbl || []).push(cells); continue; } else flushT();
    if ((m = ln.match(/^(#{1,3})\s+(.*)/))) { flushP(); flushL(); out += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; continue; }
    if (/^\s*([-*_])\1{2,}\s*$/.test(ln)) { flushP(); flushL(); out += "<hr>"; continue; }
    if ((m = ln.match(/^&gt;\s?(.*)/))) { flushP(); flushL(); out += `<blockquote>${inline(m[1])}</blockquote>`; continue; }
    if ((m = ln.match(/^\s*[-*•]\s+(.*)/))) { flushP(); if (list !== "ul") { flushL(); out += "<ul>"; list = "ul"; } out += `<li>${inline(m[1])}</li>`; continue; }
    if ((m = ln.match(/^\s*\d+[.)]\s+(.*)/))) { flushP(); if (list !== "ol") { flushL(); out += "<ol>"; list = "ol"; } out += `<li>${inline(m[1])}</li>`; continue; }
    if (!ln.trim()) { flushP(); flushL(); continue; } flushL(); para.push(ln); }
  flushP(); flushL(); flushT(); return out; }

const ICONS_LOGO = `<img src="icon-192.png" alt="" onerror="this.replaceWith('S')">`;
function renderSide() { const q = ($("#search").value || "").toLowerCase(), now = new Date(), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(); let L = S.convs.filter(c => !q || c.title.toLowerCase().includes(q) || c.msgs.some(m => (m.content || "").toLowerCase().includes(q)));
  const g = { "Épinglées": L.filter(c => c.pinned), "Aujourd'hui": L.filter(c => !c.pinned && c.ts >= d0), "Hier": L.filter(c => !c.pinned && c.ts < d0 && c.ts >= d0 - 864e5), "7 derniers jours": L.filter(c => !c.pinned && c.ts < d0 - 864e5 && c.ts >= d0 - 7 * 864e5), "Plus ancien": L.filter(c => !c.pinned && c.ts < d0 - 7 * 864e5) };
  $("#list").innerHTML = Object.entries(g).filter(([, a]) => a.length).map(([k, a]) => `<div class="sec">${k}</div>${a.sort((x, y) => y.ts - x.ts).map(c => `<div class="ci ${c.id === S.cur ? "on" : ""}" data-id="${c.id}"><span>${persona(c.persona).icon}</span><span class="t">${esc(c.title)}</span><button class="ib" data-more="${c.id}" style="width:30px;height:30px">${ic("dots")}</button></div>`).join("")}`).join("") || `<p style="text-align:center;color:var(--tx3);padding:30px 10px;font-size:14px">Aucune discussion.</p>`;
  $$(".ci", $("#list")).forEach(el => el.onclick = e => { const mb = e.target.closest("[data-more]"); if (mb) return convMenu(mb.dataset.more); openConv(el.dataset.id); }); }
function header() { const c = cur(); if (!c) return; const prof = S.profiles.find(p => p.id === c.profile), p = persona(c.persona); $("#modelN").textContent = prof ? prof.icon + " " + prof.name : modelName(c.model); $("#modelS").textContent = `${p.icon} ${p.name} · ${c.model}`; }
function msgEl(m, i, last) { const el = document.createElement("div"), c = cur(), p = persona(c.persona); el.className = "msg " + (m.role === "user" ? "u" : "a"); el.dataset.i = i;
  const attH = (m.att && m.att.length) ? `<div class="att">${m.att.map(a => a.type === "image" ? `<img src="${a.data}" alt="">` : `<span class="chipf">📄 ${esc(a.name)}</span>`).join("")}</div>` : "";
  if (m.role === "user") el.innerHTML = `<div class="av">🙂</div><div class="bd">${attH}${esc(m.content)}</div>`;
  else el.innerHTML = `<div class="av">${p.icon}</div><div class="bd"><div class="md">${m.err ? `<span class="err">${esc(m.content)}</span>` : md(m.content)}</div><div class="act"><button data-m="copy">${ic("copy")}Copier</button><button data-m="speak">${ic("speak")}Lire</button><button data-m="mem">${ic("brain")}Retenir</button>${last ? `<button data-m="redo">${ic("redo")}Refaire</button>` : ""}</div></div>`;
  return el; }
function renderChat() { const c = cur(), box = $("#msgs"); header(); if (!c || !c.msgs.length) { const p = persona(c ? c.persona : "assistant"); box.innerHTML = `<div class="wrap"><div class="empty"><div class="logo">${ICONS_LOGO}</div><h1>${APP.name}</h1><p>${esc(p.id === "assistant" ? APP.tag : p.desc)}</p><div class="sugs">${[["Explique-moi", "comment fonctionne l'intelligence artificielle, simplement"], ["Aide-moi à écrire", "un message poli pour décaler un rendez-vous"], ["Crée une page web", "avec un compteur et un joli design"], ["Donne-moi un plan", "pour apprendre l'anglais en 3 mois"]].map(([a, b]) => `<button class="sug" data-s="${esc(a + " " + b)}"><b>${a}</b>${b}</button>`).join("")}</div></div></div>`; $$(".sug", box).forEach(b => b.onclick = () => { $("#inp").value = b.dataset.s; $("#inp").focus(); autoH(); upSend(); }); return; }
  box.innerHTML = `<div class="wrap" id="wrap"></div>`; const w = $("#wrap"); c.msgs.forEach((m, i) => w.appendChild(msgEl(m, i, i === c.msgs.length - 1 && m.role === "assistant"))); box.scrollTop = box.scrollHeight; }
function openConv(id) { S.cur = id; $("#app").classList.remove("open"); renderChat(); renderSide(); save(); }
const nearEnd = () => { const b = $("#msgs"); return b.scrollHeight - b.scrollTop - b.clientHeight < 140; };

function sysPrompt(c) { const about = (S.set.about || "").trim(); let s = `Tu fais partie de l'application « ${APP.name} », créée par Samuel. Quand on te demande qui t'a créé, tu réponds que ${APP.name} a été créée par Samuel${about ? " : « " + about + " »" : ""}. Ne prétends jamais avoir toi-même inventé le modèle de langage. Si on te demande quel modèle tourne derrière, réponds honnêtement (modèle sélectionné : ${modelName(c.model)}).\n\n`; s +=  ((c.sys != null && c.sys !== "") ? c.sys : persona(c.persona).system); if (S.set.mem && S.memory.length) s += "\n\nCe que tu sais sur l'utilisateur :\n- " + S.memory.map(x => x.t).join("\n- "); if (research) s += "\n\nMODE RECHERCHE APPROFONDIE : décompose la question, examine plusieurs points de vue, puis donne une synthèse structurée.";
  s += `\n\nDate : ${new Date().toLocaleDateString("fr-FR", { dateStyle: "full" })}. Réponds en français.`; return s; }

function build(c) { 
  const hist = c.msgs.filter(m => {
    if (m.err) return false; 
    if (m.att && m.att.length > 0) return true; 
    return m.content && String(m.content).trim() !== ""; 
  }).slice(-(c.ctx || 30)); 
  const msgs = [{ role: "system", content: sysPrompt(c) }]; 
  for (const m of hist) { 
    if (m.role === "user" && m.att && m.att.length) { 
      let text = m.content || ""; 
      const parts = []; 
      for (const a of m.att) if (a.type === "text") text += `\n\n[Fichier : ${a.name}]\n${a.data}`; 
      parts.push({ type: "text", text: text.trim() || "Fichier joint" }); 
      for (const a of m.att) if (a.type === "image") parts.push({ type: "image_url", image_url: { url: a.data } }); 
      msgs.push({ role: "user", content: parts.length > 1 ? parts : parts[0].text }); 
    } else {
      msgs.push({ role: m.role, content: String(m.content || "") }); 
    }
  } 
  return msgs; 
}

const textOf = r => { if (r == null) return ""; if (typeof r === "string") return r; const c = r.message && r.message.content; if (typeof c === "string") return c; if (Array.isArray(c)) return c.map(x => x.text || "").join(""); return r.text || ""; };
function friendly(e) { const m = (e && (e.message || (e.error && e.error.message) || e.msg)) || String(e); if (/api key|unauthorized|401/i.test(m)) return "Clé API invalide ou manquante. Vérifie tes clés dans le code."; if (/quota|limit|insufficient|402|429/i.test(m)) return "Quota épuisé pour ce modèle. Essaie-en un autre ou attends demain."; if (/model|not found|404/i.test(m)) return "Ce modèle n'existe pas ou plus. Change de modèle."; return "Erreur : " + m; }

async function ask(c) {
  busy = true; ctrl = { stop: false }; upSend(); const w = $("#wrap"), prevLast = $(".msg.a:last-child .act button[data-m=redo]", w); if (prevLast) prevLast.remove();
  const m = { role: "assistant", content: "", ts: Date.now() }; c.msgs.push(m); const el = msgEl(m, c.msgs.length - 1, false); w.appendChild(el); const md_ = $(".md", el); md_.innerHTML = `<div class="dots"><i></i><i></i><i></i></div>`; const box = $("#msgs"); box.scrollTop = box.scrollHeight; let raf = 0;
  const paint = () => { raf = 0; const nb = nearEnd(); md_.innerHTML = md(m.content); if (nb) box.scrollTop = box.scrollHeight; };
  
  try {
    let apiUrl = "";
    let apiKey = "";
    let actualModel = "";
    let bodyData = {};

    if (c.model.startsWith("mistral:")) {
        apiUrl = "https://api.mistral.ai/v1/chat/completions";
        apiKey = MISTRAL_API_KEY;
        actualModel = c.model.replace("mistral:", "");
        bodyData = { model: actualModel, messages: build(c), stream: !!c.stream, temperature: +c.temp };
    } else {
        apiUrl = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
        apiKey = GEMINI_API_KEY;
        actualModel = c.model.replace("google:", "");
        bodyData = { 
            model: actualModel, 
            messages: build(c), 
            stream: !!c.stream, 
            temperature: +c.temp,
            // Paramètres de sécurité assouplis pour Google
            safetySettings: [
                { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
                { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
                { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
                { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
            ]
        };
    }

    const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify(bodyData)
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || err.message || "Erreur de l'API");
    }

    if (c.stream) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        while (true) {
            const { done, value } = await reader.read();
            if (done || ctrl.stop) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop(); 
            for (const line of lines) {
                if (line.startsWith('data: ') && line.trim() !== 'data: [DONE]') {
                    try {
                        const data = JSON.parse(line.slice(6));
                        const t = data.choices[0]?.delta?.content || "";
                        if (t) { m.content += t; if (!raf) raf = requestAnimationFrame(paint); }
                    } catch(e) {}
                }
            }
        }
    } else {
        const data = await response.json();
        m.content = data.choices[0].message.content;
    }
    
    if (!m.content.trim()) m.content = ctrl.stop ? "(arrêté)" : "(réponse vide)";
  } catch (e) { 
    m.err = true; m.content = friendly(e); console.warn(e); 
  }
  
  cancelAnimationFrame(raf); busy = false; ctrl = null; c.ts = Date.now(); save(); el.replaceWith(msgEl(m, c.msgs.length - 1, !m.err)); upSend(); renderSide(); const b2 = $("#msgs"); if (nearEnd() || true) b2.scrollTop = b2.scrollHeight; 
}

async function send() { const c = cur() || newConv(), inp = $("#inp"), t = inp.value.trim(); if (busy) { if (ctrl) ctrl.stop = true; return; } if (!t && !atts.length) return;
  const m = { role: "user", content: t, ts: Date.now(), att: atts.length ? atts : undefined }; c.msgs.push(m); if (c.msgs.length === 1 || c.title === "Nouvelle discussion") c.title = (t || (atts[0] && atts[0].name) || "Discussion").slice(0, 46); atts = []; inp.value = ""; autoH(); renderAtts(); upSend();
  if (c.msgs.length === 1) renderChat(); else { const w = $("#wrap") || (renderChat(), $("#wrap")); if (!$("#wrap")) renderChat(); $("#wrap").appendChild(msgEl(m, c.msgs.length - 1, false)); } renderSide(); await ask(c); }
async function regen() { const c = cur(); if (!c || busy) return; while (c.msgs.length && c.msgs[c.msgs.length - 1].role === "assistant") c.msgs.pop(); if (!c.msgs.length) return; renderChat(); await ask(c); }

const autoH = () => { const i = $("#inp"); i.style.height = "auto"; i.style.height = Math.min(140, i.scrollHeight) + "px"; };
function upSend() { const b = $("#sendB"), has = $("#inp").value.trim() || atts.length; b.className = "send" + (busy ? " stop" : ""); b.innerHTML = ic(busy ? "stop" : "send"); b.disabled = !busy && !has; }
function renderAtts() { $("#atts").innerHTML = atts.map((a, i) => `<span class="chipf">${a.type === "image" ? `<img src="${a.data}" alt="">` : "📄"} ${a.type === "image" ? "" : esc(a.name)}<button data-rm="${i}" style="color:var(--tx3)">✕</button></span>`).join(""); $$("[data-rm]", $("#atts")).forEach(b => b.onclick = () => { atts.splice(+b.dataset.rm, 1); renderAtts(); upSend(); }); }
function shrink(file, max = 1024) { return new Promise((ok, ko) => { const im = new Image(), u = URL.createObjectURL(file); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .82)); }; im.onerror = () => ko(new Error("Image illisible")); im.src = u; }); }
async function addFiles(files) { for (const f of files) { try { if (f.type.startsWith("image/")) atts.push({ type: "image", name: f.name, data: await shrink(f) }); else if (f.size < 400000 && (f.type.startsWith("text/") || /\.(txt|md|csv|json|js|ts|html|css|py|java|c|cpp|xml|yml|yaml|sql|sh)$/i.test(f.name))) atts.push({ type: "text", name: f.name, data: await f.text() }); else toast("Format non pris en charge."); } catch (e) { toast(e.message); } } renderAtts(); upSend(); }
function dictate() { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return toast("La dictée n'est pas disponible sur ce navigateur."); if (rec) { rec.stop(); return; } rec = new SR(); rec.lang = "fr-FR"; rec.interimResults = true; rec.continuous = true; const base = $("#inp").value; rec.onresult = e => { let t = ""; for (const r of e.results) t += r[0].transcript; $("#inp").value = (base ? base + " " : "") + t; autoH(); upSend(); }; rec.onend = () => { rec = null; $("#micB").style.color = ""; }; rec.onerror = () => { rec = null; $("#micB").style.color = ""; }; $("#micB").style.color = "var(--bad)"; try { rec.start(); } catch (e) { rec = null; } }

function convMenu(id) { const c = S.convs.find(x => x.id === id); if (!c) return; sheet(`<h3>${esc(c.title)}</h3>${[["ren", "Renommer", "edit"], ["pin", c.pinned ? "Désépingler" : "Épingler", "plus"], ["exp", "Exporter en Markdown", "down"], ["del", "Supprimer", "trash"]].map(([k, l, i]) => `<div class="row" data-k="${k}">${ic(i)}<div class="m"><b>${l}</b></div></div>`).join("")}`, v => $$("[data-k]", v).forEach(r => r.onclick = () => { const k = r.dataset.k; v.close(); if (k === "ren") { const n = prompt("Nouveau titre", c.title); if (n && n.trim()) { c.title = n.trim().slice(0, 60); save(); renderSide(); } } else if (k === "pin") { c.pinned = !c.pinned; save(); renderSide(); } else if (k === "exp") dl((c.title || "discussion").replace(/[^\w\-]+/g, "_") + ".md", `# ${c.title}\n\n` + c.msgs.map(m => `**${m.role === "user" ? "Moi" : persona(c.persona).name}** :\n\n${m.content}\n`).join("\n---\n\n"), "text/markdown"); else if (k === "del") { if (confirm("Supprimer cette discussion ?")) { S.convs = S.convs.filter(x => x !== c); if (S.cur === c.id) S.cur = S.convs[0] ? S.convs[0].id : null; if (!S.cur) newConv(); save(); renderChat(); renderSide(); } } })); }
function modelSheet() { const c = cur(); let q = "";
  const draw = v => { const f = x => !q || (x[1] + " " + x[2] + " " + (x[0] || "")).toLowerCase().includes(q), item = (id, nm, sub, tag, on, prof) => `<div class="row" data-id="${esc(id)}" ${prof ? 'data-prof="1"' : ""}><div class="m"><b>${esc(nm)}${on ? '<span class="pill ok">actif</span>' : ""}</b><small>${esc(sub)}</small></div></div>`; let h = `<h3>Modèles</h3><label class="fld"><input id="mq" placeholder="Rechercher un modèle…" value="${esc(q)}"></label>`;
    const P = S.profiles.filter(p => !q || p.name.toLowerCase().includes(q)); if (P.length) h += `<div class="sec">Mes modèles</div>` + P.map(p => item(p.id, p.icon + " " + p.name, p.model, "", c.profile === p.id, true)).join("");
    for (const g of [...new Set(MODELS.map(m => m[0]))]) { const L = MODELS.filter(m => m[0] === g && f(m)); if (L.length) h += `<div class="sec">${g}</div>` + L.map(m => item(m[1], m[2], m[1] + " · " + m[3], "", c.model === m[1] && !c.profile)).join(""); }
    h += `<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn g sm" id="mAdd">＋ Ajouter par ID</button></div>`;
    v.querySelector(".sh").innerHTML = h; const mq = $("#mq", v); mq.oninput = () => { q = mq.value.toLowerCase(); const pos = mq.selectionStart; draw(v); const n = $("#mq", v); n.focus(); n.setSelectionRange(pos, pos); };
    $$(".row", v).forEach(r => r.onclick = () => { const id = r.dataset.id; if (r.dataset.prof) { const p = S.profiles.find(x => x.id === id); Object.assign(c, { model: p.model, profile: p.id, sys: p.system || null, temp: p.temp, max: p.max, effort: p.effort || "" }); if (p.persona) c.persona = p.persona; } else { c.model = id; c.profile = null; } S.set.model = c.model; save(); header(); v.close(); toast("Modèle : " + modelName(c.model)); });
    $("#mAdd", v).onclick = () => { const id = prompt("ID exact (ex: google:gemini-2.0-flash ou mistral:mistral-large-latest) :"); if (!id || !id.trim()) return; const nm = prompt("Nom à afficher :", id.trim()) || id.trim(); S.extra.push(["Perso", id.trim(), nm.trim()]); c.model = id.trim(); c.profile = null; S.set.model = c.model; save(); header(); v.close(); toast("Modèle ajouté"); };
  };
  const v = sheet(""); draw(v); }
function profileSheet(p) { p = p || { id: uid(), name: "", icon: "🧠", model: cur().model, persona: cur().persona, system: "", temp: .7, max: 0, effort: "" }; const isNew = !S.profiles.find(x => x.id === p.id);
  sheet(`<h3>${isNew ? "Créer mon modèle" : "Modifier mon modèle"}</h3><p style="color:var(--tx2);font-size:13.5px;margin-top:0">Un « modèle perso » = un vrai modèle + tes instructions + tes réglages, sous ton nom.</p><div style="display:flex;gap:8px"><label class="fld" style="width:74px"><small>Icône</small><input id="pI" value="${esc(p.icon)}" maxlength="2" style="text-align:center;font-size:20px"></label><label class="fld" style="flex:1"><small>Nom</small><input id="pN" value="${esc(p.name)}" placeholder="Mon coach, Mon prof…"></label></div>
  <label class="fld"><small>Modèle de base (ID)</small><input id="pM" value="${esc(p.model)}" list="ml"><datalist id="ml">${[...MODELS, ...S.extra].map(m => `<option value="${esc(m[1])}">${esc(m[2])}</option>`).join("")}</datalist></label>
  <label class="fld"><small>Instructions (comment il doit se comporter)</small><textarea id="pS" rows="5" placeholder="Tu es… Tu réponds… Tu évites…">${esc(p.system || "")}</textarea></label>
  <label class="fld"><small>Créativité : <span id="tV">${p.temp}</span></small><input id="pT" type="range" min="0" max="2" step=".1" value="${p.temp}"></label>
  <div style="display:flex;gap:8px"><label class="fld" style="flex:1"><small>Longueur max (0 = auto)</small><input id="pX" type="number" min="0" value="${p.max || 0}"></label><label class="fld" style="flex:1"><small>Raisonnement</small><select id="pE"><option value="">Auto</option><option value="low">Léger</option><option value="medium">Moyen</option><option value="high">Profond</option></select></label></div>
  <div style="display:flex;gap:8px"><button class="btn full" id="pOk">Enregistrer et utiliser</button>${isNew ? "" : `<button class="btn g" id="pDel">${ic("trash")}</button>`}</div>`, v => { $("#pE", v).value = p.effort || ""; $("#pT", v).oninput = e => $("#tV", v).textContent = e.target.value;
    $("#pOk", v).onclick = () => { const n = $("#pN", v).value.trim(), m = $("#pM", v).value.trim(); if (!n || !m) return toast("Donne un nom et un modèle."); Object.assign(p, { name: n, icon: $("#pI", v).value.trim() || "🧠", model: m, system: $("#pS", v).value.trim(), temp: +$("#pT", v).value, max: +$("#pX", v).value || 0, effort: $("#pE", v).value }); if (isNew) S.profiles.push(p); const c = cur(); Object.assign(c, { model: p.model, profile: p.id, sys: p.system || null, temp: p.temp, max: p.max, effort: p.effort }); save(); header(); v.close(); toast("Modèle « " + n + " » prêt ✨"); };
    const d = $("#pDel", v); if (d) d.onclick = () => { if (confirm("Supprimer ce modèle ?")) { S.profiles = S.profiles.filter(x => x !== p); if (cur().profile === p.id) cur().profile = null; save(); header(); v.close(); } }; }); }
function chatSettings() { const c = cur(); sheet(`<h3>Cette discussion</h3>
  <label class="fld"><small>Personnage</small><select id="sP">${allPersonas().map(p => `<option value="${p.id}">${p.icon} ${esc(p.name)} — ${esc(p.desc || "")}</option>`).join("")}</select></label>
  <label class="fld"><small>Instructions (laisser vide = celles du personnage)</small><textarea id="sS" rows="4">${esc(c.sys || "")}</textarea></label>
  <label class="fld"><small>Créativité : <span id="tV">${c.temp}</span></small><input id="sT" type="range" min="0" max="2" step=".1" value="${c.temp}"></label>
  <div style="display:flex;gap:8px"><label class="fld" style="flex:1"><small>Longueur max (0 = auto)</small><input id="sX" type="number" min="0" value="${c.max || 0}"></label><label class="fld" style="flex:1"><small>Messages gardés</small><input id="sC" type="number" min="2" max="200" value="${c.ctx}"></label></div>
  <div class="tg ${c.stream ? "on" : ""}" id="sSt"><span>Réponse en direct (streaming)</span><i></i></div>
  <div style="display:flex;gap:8px;margin-top:8px"><button class="btn full" id="sOk">Appliquer</button><button class="btn g" id="sPN">+ Personnage</button></div>`, v => { $("#sP", v).value = c.persona; $("#sT", v).oninput = e => $("#tV", v).textContent = e.target.value; $("#sP", v).onchange = e => { const pp = persona(e.target.value); if (pp.temp != null) { $("#sT", v).value = pp.temp; $("#tV", v).textContent = pp.temp; } }; $("#sSt", v).onclick = e => e.currentTarget.classList.toggle("on");
    $("#sOk", v).onclick = () => { c.persona = $("#sP", v).value; c.sys = $("#sS", v).value.trim() || null; c.temp = +$("#sT", v).value; c.max = +$("#sX", v).value || 0; c.ctx = +$("#sC", v).value || 30; c.stream = $("#sSt", v).classList.contains("on"); S.set.persona = c.persona; save(); header(); renderChat(); renderSide(); v.close(); };
    $("#sPN", v).onclick = () => { v.close(); personaSheet(); }; }); }
function personaSheet() { const p = { id: "p" + uid(), name: "", icon: "🎭", desc: "Personnage perso", system: "" }; sheet(`<h3>Nouveau personnage</h3><div style="display:flex;gap:8px"><label class="fld" style="width:74px"><small>Icône</small><input id="nI" value="🎭" maxlength="2" style="text-align:center;font-size:20px"></label><label class="fld" style="flex:1"><small>Nom</small><input id="nN" placeholder="Ex. Tonton Yves"></label></div><label class="fld"><small>Description courte</small><input id="nD" placeholder="Drôle, direct, cultivé…"></label><label class="fld"><small>Personnalité et manière de parler</small><textarea id="nS" rows="6" placeholder="Tu es… Tu parles… Tu aimes… Tu évites…"></textarea></label><button class="btn full" id="nOk">Créer et utiliser</button>`, v => $("#nOk", v).onclick = () => { const n = $("#nN", v).value.trim(), s = $("#nS", v).value.trim(); if (!n || !s) return toast("Nom et personnalité requis."); Object.assign(p, { name: n, icon: $("#nI", v).value.trim() || "🎭", desc: $("#nD", v).value.trim() || "Personnage perso", system: SAFE + s }); S.personas.push(p); const c = cur(); c.persona = p.id; c.sys = null; S.set.persona = p.id; save(); header(); renderChat(); renderSide(); v.close(); toast(n + " est prêt·e !"); }); }
function memSheet() { const draw = v => { v.querySelector(".sh").innerHTML = `<h3>Mémoire</h3><p style="color:var(--tx2);font-size:13.5px;margin-top:0">Ce que l'IA retient de toi dans toutes tes discussions.</p><div class="tg ${S.set.mem ? "on" : ""}" id="mT"><span>Utiliser la mémoire</span><i></i></div>${S.memory.map((m, i) => `<div class="row"><div class="m"><b style="font-weight:500">${esc(m.t)}</b></div><button class="ib" data-d="${i}">${ic("trash")}</button></div>`).join("") || `<p style="color:var(--tx3);text-align:center;padding:14px">Rien pour l'instant.</p>`}<div style="display:flex;gap:8px;margin-top:10px"><input id="mN" placeholder="Ajouter un souvenir…" style="flex:1;background:var(--card);border:1px solid var(--line);border-radius:13px;padding:11px 13px"><button class="btn sm" id="mA">Ajouter</button></div>`;
    $("#mT", v).onclick = () => { S.set.mem = !S.set.mem; save(); draw(v); }; $$("[data-d]", v).forEach(b => b.onclick = () => { S.memory.splice(+b.dataset.d, 1); save(); draw(v); }); const add = () => { const t = $("#mN", v).value.trim(); if (t) { S.memory.push({ t, ts: Date.now() }); save(); draw(v); } }; $("#mA", v).onclick = add; $("#mN", v).onkeydown = e => { if (e.key === "Enter") add(); };
  };
  const v = sheet(""); draw(v); }
function settingsSheet() { const s = S.set; sheet(`<h3>Réglages</h3>
  <div class="sec" style="padding-left:2px">Apparence</div><label class="fld"><select id="gTh"><option value="auto">Thème : automatique</option><option value="dark">Thème : sombre</option><option value="light">Thème : clair</option></select></label><div class="sw">${ACCENTS.map(a => `<button data-ac="${a}" class="${a === s.accent ? "on" : ""}" style="background:${a}"></button>`).join("")}</div><label class="fld"><small>Taille du texte : ${s.fs}px</small><input id="gFs" type="range" min="13" max="19" step=".5" value="${s.fs}"></label>
  <div class="sec" style="padding-left:2px">Identité de l'IA</div><label class="fld"><small>Ce que l'IA dit sur son créateur (toi)</small><textarea id="gAb" rows="4">${esc(s.about || "")}</textarea></label><div class="sec" style="padding-left:2px">Données</div><div class="row" id="gMem"><div class="m"><b>🧠 Mémoire (${S.memory.length})</b><small>Ce que l'IA retient de toi</small></div></div><div class="row" id="gExp"><div class="m"><b>Exporter toutes mes données</b><small>Fichier de sauvegarde (.json)</small></div></div><div class="row" id="gImp"><div class="m"><b>Importer une sauvegarde</b></div></div><div class="row" id="gDel"><div class="m"><b style="color:var(--bad)">Tout effacer</b></div></div>
  ${inst ? `<button class="btn full" id="gInst" style="margin-top:10px">📲 Installer l'application</button>` : `<p style="font-size:12.5px;color:var(--tx3);margin-top:10px">📲 Pour installer : menu du navigateur › « Ajouter à l'écran d'accueil ».</p>`}
  <p style="font-size:12px;color:var(--tx3);text-align:center;margin:14px 0 0">${APP.name} · données stockées sur cet appareil</p><input type="file" id="gFile" accept=".json" hidden>`, v => { $("#gTh", v).value = s.theme; $("#gTh", v).onchange = e => { s.theme = e.target.value; applyTheme(); save(); }; $$("[data-ac]", v).forEach(b => b.onclick = () => { s.accent = b.dataset.ac; applyTheme(); save(); $$("[data-ac]", v).forEach(x => x.classList.toggle("on", x === b)); }); $("#gFs", v).oninput = e => { s.fs = +e.target.value; applyTheme(); save(); };
    $("#gAb", v).oninput = e => { s.about = e.target.value; save(); }; $("#gMem", v).onclick = () => { v.close(); memSheet(); }; $("#gExp", v).onclick = () => dl("samuel-ai-sauvegarde.json", JSON.stringify(S), "application/json"); $("#gImp", v).onclick = () => $("#gFile", v).click(); $("#gFile", v).onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (!d.convs) throw 0; S = Object.assign(S, d); S.set = Object.assign({}, DEF, S.set); save(); applyTheme(); v.close(); renderChat(); renderSide(); toast("Sauvegarde importée ✅"); } catch (er) { toast("Fichier invalide."); } };
    $("#gDel", v).onclick = () => { if (confirm("Effacer toutes les discussions, la mémoire et les réglages ?")) { S = { convs: [], cur: null, set: Object.assign({}, DEF), profiles: [], personas: [], memory: [], extra: [], catalog: null }; newConv(); applyTheme(); save(); v.close(); renderChat(); renderSide(); } }; const gi = $("#gInst", v); if (gi) gi.onclick = async () => { inst.prompt(); inst = null; v.close(); }; }); }

function onMsgClick(e) { const b = e.target.closest("button"); if (!b) return; const cb = b.closest(".cb"); if (cb && b.dataset.a) { const code = decodeURIComponent(cb.dataset.c), l = cb.dataset.l; if (b.dataset.a === "cc") { copyTxt(code).then(() => toast("Code copié")); } else if (b.dataset.a === "cd") { const ext = ({ javascript: "js", js: "js", python: "py", py: "py", html: "html", css: "css", json: "json", bash: "sh", sh: "sh", java: "java", ts: "ts", typescript: "ts", sql: "sql" })[(l || "").toLowerCase()] || "txt"; dl("code." + ext, code); } else if (b.dataset.a === "prev") preview(code); return; }
  const a = b.dataset.m; if (!a) return; const el = b.closest(".msg"), c = cur(), m = c.msgs[+el.dataset.i]; if (a === "copy") copyTxt(m.content).then(() => toast("Copié")); else if (a === "redo") regen(); else if (a === "speak") { if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return toast("La lecture à voix haute n'est pas disponible ici."); if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; } const u = new SpeechSynthesisUtterance(m.content.replace(/```[\s\S]*?```/g, " code ").replace(/[*#`_>]/g, "")); u.lang = "fr-FR"; speechSynthesis.speak(u); } else if (a === "mem") { const t = prompt("Que dois-je retenir ?", m.content.split("\n")[0].slice(0, 120)); if (t && t.trim()) { S.memory.push({ t: t.trim(), ts: Date.now() }); save(); toast("Retenu 🧠"); } } }
function preview(code) { const v = document.createElement("div"); v.className = "prev"; v.innerHTML = `<div class="bar"><button class="ib" id="pX">${ic("x")}</button><b style="flex:1">Canevas</b><button class="btn g sm" id="pT1">Aperçu</button><button class="btn g sm" id="pT2">Code</button><button class="btn g sm" id="pC">Copier</button><button class="btn g sm" id="pF">⛶</button></div><iframe sandbox="allow-scripts allow-forms allow-modals"></iframe><pre id="pCode" class="hidden" style="flex:1;margin:0;overflow:auto;padding:14px;font-size:13px;background:#0a0a10;color:#e8e6f5"></pre>`; document.body.appendChild(v); const f = $("iframe", v), pc = $("#pCode", v); f.srcdoc = code; pc.textContent = code;
  const tab = n => { f.classList.toggle("hidden", n === 2); pc.classList.toggle("hidden", n === 1); $("#pT1", v).style.background = n === 1 ? "var(--ac)" : ""; $("#pT1", v).style.color = n === 1 ? "#fff" : ""; $("#pT2", v).style.background = n === 2 ? "var(--ac)" : ""; $("#pT2", v).style.color = n === 2 ? "#fff" : ""; }; tab(1);
  $("#pX", v).onclick = () => v.remove(); $("#pT1", v).onclick = () => tab(1); $("#pT2", v).onclick = () => tab(2); $("#pC", v).onclick = () => copyTxt(code).then(() => toast("Code copié")); $("#pF", v).onclick = () => (f.requestFullscreen || f.webkitRequestFullscreen || (() => toast("Plein écran indisponible"))).call(f); }

function shell() { document.body.innerHTML = `<div id="app"><div id="veil"></div><aside id="side"><div class="hd"><div class="logo">${ICONS_LOGO}</div><b>${APP.name}</b><button class="ib" id="newB" title="Nouvelle discussion">${ic("edit")}</button></div><input id="search" placeholder="Rechercher…" autocomplete="off"><div id="list"></div><div class="ft"><button class="btn g sm" style="flex:1" id="setB">${ic("gear")} Réglages</button><button class="btn g sm" id="memB">${ic("brain")}</button></div></aside>
  <main id="main"><div id="top"><button class="ib" id="menuB">${ic("menu")}</button><button id="modelB"><div style="flex:1;min-width:0;text-align:left"><div class="n" id="modelN"></div><small id="modelS"></small></div>${ic("chev")}</button><button class="ib" id="newB2">${ic("plus")}</button><button class="ib" id="cfgB">${ic("gear")}</button></div><div id="msgs"></div>
  <div id="comp"><div id="atts"></div><div class="box"><label class="ib" style="cursor:pointer">${ic("clip")}<input type="file" id="fileI" multiple accept="image/*,.txt,.md,.csv,.json,.js,.ts,.html,.css,.py,.java,.c,.cpp,.xml,.yml,.yaml,.sql,.sh" hidden></label><textarea id="inp" rows="1" placeholder="Écris un message…"></textarea><button class="ib" id="resB" title="Recherche approfondie" style="font-size:17px">🔎</button><button class="ib" id="micB">${ic("mic")}</button><button class="send" id="sendB"></button></div><div class="hint">${APP.name} peut se tromper. Vérifie les informations importantes.</div></div></main></div>`; }
async function start() { shell(); const d = await DB.get(); if (d && d.convs) { S = Object.assign(S, d); S.set = Object.assign({}, DEF, S.set); }
  if (!S.convs.length) newConv(); if (!cur()) S.cur = S.convs[0].id; applyTheme();
  $("#menuB").onclick = () => $("#app").classList.add("open"); $("#veil").onclick = () => $("#app").classList.remove("open"); $("#newB").onclick = $("#newB2").onclick = () => { const c = cur(); if (c && !c.msgs.length) { $("#app").classList.remove("open"); return $("#inp").focus(); } newConv(); $("#app").classList.remove("open"); renderChat(); renderSide(); $("#inp").focus(); };
  $("#modelB").onclick = modelSheet; $("#cfgB").onclick = chatSettings; $("#setB").onclick = settingsSheet; $("#memB").onclick = memSheet; $("#search").oninput = renderSide; $("#msgs").onclick = onMsgClick;
  const inp = $("#inp"); inp.oninput = () => { autoH(); upSend(); }; inp.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && innerWidth > 800) { e.preventDefault(); send(); } }; $("#sendB").onclick = send; $("#micB").onclick = dictate; $("#resB").onclick = () => { research = !research; $("#resB").style.background = research ? "var(--ac)" : ""; toast(research ? "🔎 Recherche approfondie activée" : "Recherche approfondie désactivée"); }; $("#fileI").onchange = e => { addFiles([...e.target.files]); e.target.value = ""; };
  inp.addEventListener("paste", e => { const f = [...(e.clipboardData ? e.clipboardData.files : [])]; if (f.length) { e.preventDefault(); addFiles(f); } });
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); inst = e; });
  renderChat(); renderSide(); upSend(); if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("service-worker.js").catch(() => { }); }

window.addEventListener("DOMContentLoaded", start);
