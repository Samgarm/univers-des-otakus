"use strict";
/* LYON : L'ÉVEIL — comptes : inscription, connexion e-mail + mot de passe, invité, liaison d'un compte invité,
   mot de passe oublié, déconnexion. Charger APRÈS cloud.js (et avant le DOMContentLoaded du jeu). */
(function () {
const ERR = { "auth/email-already-in-use": "Cette adresse e-mail est déjà utilisée : connecte-toi.", "auth/invalid-email": "Adresse e-mail invalide.", "auth/weak-password": "Mot de passe trop faible (6 caractères minimum).", "auth/wrong-password": "Mot de passe incorrect.", "auth/invalid-credential": "E-mail ou mot de passe incorrect.", "auth/user-not-found": "Aucun compte avec cette adresse.", "auth/too-many-requests": "Trop d'essais. Réessaie dans quelques minutes.", "auth/network-request-failed": "Réseau indisponible.", "auth/operation-not-allowed": "Connexion e-mail non activée : active « E-mail/Mot de passe » dans Firebase → Authentication.", "auth/credential-already-in-use": "Cette adresse est déjà liée à un autre compte : connecte-toi." };
const tr = e => ERR[e && e.code] || (e && e.message) || "Erreur inconnue.";
const $$ = id => document.getElementById(id);
const okMail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

/* applique l'utilisateur Firebase à l'objet Cloud */
Cloud.attach = function (user) { this.user = user; this.uid = user.uid; this.db = firebase.firestore(); this.ready = true; this.setStatus(user.isAnonymous ? "☁️ Connecté (invité)" : "☁️ Connecté : " + user.email); };
/* après une connexion explicite : la partie du compte remplace la partie locale */
Cloud.loadAccountSave = async function () {
  const snap = await this.db.collection("lyon_players").doc(this.uid).get();
  if (snap.exists && snap.data().save) { if (state && state.setup && !confirm("Charger la partie de ce compte ? (la partie locale de cet appareil sera remplacée)")) return false; this.apply(snap.data()); saveGame(false, true); location.reload(); return "reload"; }
  await this.push(); return true;
};

/* ---------- écran de connexion ---------- */
function showAuth() {
  return new Promise(resolve => {
    let mode = "login"; const root = document.createElement("div"); root.id = "authScreen";
    root.innerHTML = `<div class="au-box"><h1>🏰 Lyon : L'Éveil</h1><p class="au-sub">Connecte-toi pour retrouver ton royaume sur tous tes appareils.</p>
    <div class="au-tabs"><button data-m="login" class="on">Connexion</button><button data-m="signup">Créer un compte</button></div>
    <div class="au-f" id="auPseudoW" style="display:none"><label>Nom de seigneur</label><input id="auPseudo" maxlength="18" placeholder="Seigneur"></div>
    <div class="au-f"><label>Adresse e-mail</label><input id="auMail" type="email" autocomplete="email" placeholder="toi@exemple.com"></div>
    <div class="au-f"><label>Mot de passe</label><input id="auPass" type="password" autocomplete="current-password" placeholder="6 caractères minimum"></div>
    <div class="au-f" id="auPass2W" style="display:none"><label>Confirmer le mot de passe</label><input id="auPass2" type="password" autocomplete="new-password"></div>
    <div id="auMsg" class="au-msg"></div>
    <button id="auGo" class="button primary big">Se connecter</button>
    <button id="auForgot" class="au-link">Mot de passe oublié ?</button>
    <div class="au-sep"><span>ou</span></div>
    <button id="auGuest" class="button">👤 Jouer en invité</button>
    <button id="auOff" class="au-link">Jouer hors ligne (sans cloud)</button></div>`;
    document.body.appendChild(root); const msg = (t, ok) => { const m = $$("auMsg"); m.textContent = t || ""; m.className = "au-msg" + (ok ? " ok" : ""); };
    const setMode = m => { mode = m; root.querySelectorAll(".au-tabs button").forEach(b => b.classList.toggle("on", b.dataset.m === m)); $$("auPseudoW").style.display = $$("auPass2W").style.display = m === "signup" ? "" : "none"; $$("auGo").textContent = m === "signup" ? "Créer mon compte" : "Se connecter"; $$("auForgot").style.display = m === "login" ? "" : "none"; msg(""); };
    root.querySelectorAll(".au-tabs button").forEach(b => b.onclick = () => setMode(b.dataset.m));
    const done = u => { root.remove(); resolve(u); };
    $$("auGo").onclick = async () => {
      const mail = $$("auMail").value.trim(), pw = $$("auPass").value; if (!okMail(mail)) return msg("Adresse e-mail invalide."); if (pw.length < 6) return msg("Mot de passe : 6 caractères minimum.");
      $$("auGo").disabled = true; msg("Connexion…", true);
      try {
        if (mode === "signup") { if (pw !== $$("auPass2").value) { $$("auGo").disabled = false; return msg("Les mots de passe ne correspondent pas."); } const pseudo = ($$("auPseudo").value.trim() || "Seigneur").slice(0, 18); const c = await firebase.auth().createUserWithEmailAndPassword(mail, pw); try { await c.user.updateProfile({ displayName: pseudo }); c.user.sendEmailVerification().catch(() => { }); } catch (e) { } window.__pendingName = pseudo; done(c.user); }
        else { const c = await firebase.auth().signInWithEmailAndPassword(mail, pw); window.__explicitLogin = true; done(c.user); }
      } catch (e) { $$("auGo").disabled = false; msg(tr(e)); }
    };
    $$("auForgot").onclick = async () => { const mail = $$("auMail").value.trim(); if (!okMail(mail)) return msg("Saisis ton adresse e-mail ci-dessus."); try { await firebase.auth().sendPasswordResetEmail(mail); msg("📧 E-mail de réinitialisation envoyé (vérifie aussi les spams).", true); } catch (e) { msg(tr(e)); } };
    $$("auGuest").onclick = async () => { try { const c = await firebase.auth().signInAnonymously(); done(c.user); } catch (e) { msg(tr(e)); } };
    $$("auOff").onclick = () => done(null);
  });
}

/* ---------- Cloud.init : remplace l'ancien (anonyme seul) ---------- */
Cloud.init = async function () {
  try {
    if (!window.firebase) throw new Error("Firebase non chargé (hors ligne ?)"); if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    const auth = firebase.auth(); let user = await new Promise(r => { const un = auth.onAuthStateChanged(u => { un(); r(u); }); });
    if (!user) user = await showAuth(); if (!user) throw new Error("mode hors ligne");
    this.attach(user);
    if (window.__pendingName && state && !state.setup) { const i = $$("crName"); if (i) i.value = window.__pendingName; state.player.name = window.__pendingName; }
    if (window.__explicitLogin) { const r = await this.loadAccountSave(); if (r === "reload") return null; if (r === false) { await auth.signOut(); location.reload(); return null; } }
    const pulled = await this.pull(true); if (pulled === "newer") return "newer";
  } catch (e) { console.warn("Cloud indisponible :", e); this.ready = false; this.setStatus("💾 Sauvegarde locale (cloud indisponible)"); }
  return null;
};

/* ---------- fiche « Compte » (paramètres) ---------- */
function accountSheet() {
  const u = window.firebase && firebase.apps.length ? firebase.auth().currentUser : null, anon = !u || u.isAnonymous;
  sheet("account", () => `${head("👤 Compte", anon ? "INVITÉ" : "CONNECTÉ")}${u && !anon ? `<div class="card"><b>${escapeHTML(u.displayName || state.player.name)}</b><small>📧 ${escapeHTML(u.email)} ${u.emailVerified ? "✅ vérifiée" : "⚠️ non vérifiée"}</small></div><div class="modal-actions col">${u.emailVerified ? "" : `<button class="button" id="acVerify">📧 Renvoyer l'e-mail de vérification</button>`}<button class="button" id="acReset">🔑 Changer le mot de passe (par e-mail)</button><button class="button danger" id="acOut">🚪 Se déconnecter</button></div>`
    : `<div class="warn">Tu joues en ${u ? "invité" : "mode local"}. Crée un compte pour sécuriser ta partie : ta progression actuelle est conservée.</div><div class="au-f"><label>Adresse e-mail</label><input id="acMail" type="email"></div><div class="au-f"><label>Mot de passe</label><input id="acPass" type="password"></div><div id="acMsg" class="au-msg"></div><div class="modal-actions col"><button class="button primary" id="acLink">✅ Créer mon compte avec cette partie</button><button class="button" id="acLogin">🔐 J'ai déjà un compte : me connecter</button></div>`}`);
  const m = (t, ok) => { const e = $$("acMsg"); if (e) { e.textContent = t; e.className = "au-msg" + (ok ? " ok" : ""); } };
  if ($$("acVerify")) $$("acVerify").onclick = async () => { try { await u.sendEmailVerification(); toast("📧 E-mail envoyé."); } catch (e) { toast(tr(e)); } };
  if ($$("acReset")) $$("acReset").onclick = async () => { try { await firebase.auth().sendPasswordResetEmail(u.email); toast("📧 E-mail de réinitialisation envoyé."); } catch (e) { toast(tr(e)); } };
  if ($$("acOut")) $$("acOut").onclick = async () => { if (!confirm("Se déconnecter ? Ta partie reste sauvegardée dans ton compte.")) return; saveGame(false, true); await Cloud.push(); await firebase.auth().signOut(); try { localStorage.removeItem(SAVE_KEY); } catch (e) { } location.reload(); };
  if ($$("acLink")) $$("acLink").onclick = async () => { const mail = $$("acMail").value.trim(), pw = $$("acPass").value; if (!u) return m("Cloud indisponible."); if (!okMail(mail)) return m("Adresse e-mail invalide."); if (pw.length < 6) return m("Mot de passe : 6 caractères minimum."); try { await u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(mail, pw)); try { await u.updateProfile({ displayName: state.player.name }); u.sendEmailVerification().catch(() => { }); } catch (e) { } Cloud.attach(firebase.auth().currentUser); await Cloud.push(); toast("✅ Compte créé ! Ta partie est sécurisée."); accountSheet(); } catch (e) { m(tr(e)); } };
  if ($$("acLogin")) $$("acLogin").onclick = async () => { const mail = $$("acMail").value.trim(), pw = $$("acPass").value; if (!okMail(mail) || pw.length < 6) return m("Saisis ton e-mail et ton mot de passe."); try { const c = await firebase.auth().signInWithEmailAndPassword(mail, pw); Cloud.attach(c.user); const r = await Cloud.loadAccountSave(); if (r === false) { await firebase.auth().signInAnonymously(); toast("Annulé."); } } catch (e) { m(tr(e)); } };
}
window.accountSheet = accountSheet;
window.addEventListener("load", () => { const _st = settingsSheet; settingsSheet = function () { _st(); const g = $$("modalContent").querySelector(".menu-grid"); if (g) { const b = document.createElement("button"); b.innerHTML = "<span>👤</span>Compte"; b.onclick = accountSheet; g.appendChild(b); } }; });
/* rappel unique pour les invités */
setTimeout(() => { try { const u = window.firebase && firebase.apps.length && firebase.auth().currentUser; if (u && u.isAnonymous && state && state.setup && !sessionStorage.getItem("authHint")) { sessionStorage.setItem("authHint", 1); toast("👤 Crée un compte (Réglages → Compte) pour sécuriser ta partie."); } } catch (e) { } }, 180000);
window.__showAuth = showAuth;
})();
