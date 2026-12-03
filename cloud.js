"use strict";
/* =========================================================
   FIREBASE : sauvegarde cloud + classement des vrais joueurs
   Le jeu fonctionne aussi sans Firebase (sauvegarde locale).
   Dans la console Firebase il faut activer :
     - Authentication > Méthode de connexion > Anonyme
     - Firestore Database (voir les règles dans LISEZMOI.txt)
   ========================================================= */
const Cloud = {
  ready: false, uid: null, db: null, status: "Connexion au cloud…", lastPush: 0,

  async init() {
    try {
      if (!window.firebase) throw new Error("Firebase non chargé (hors ligne ?)");
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      const cred = await firebase.auth().signInAnonymously();
      this.uid = cred.user.uid;
      this.db = firebase.firestore();
      this.ready = true;
      this.setStatus("☁️ Cloud connecté");
      const pulled = await this.pull(true);
      if (pulled === "newer") return "newer";
    } catch (e) {
      console.warn("Cloud indisponible :", e);
      this.ready = false;
      this.setStatus("💾 Sauvegarde locale (cloud indisponible)");
    }
    return null;
  },

  setStatus(t) { this.status = t; const el = document.getElementById("cloudStatus"); if (el) el.textContent = t; },

  summary() {
    const p = state.player;
    return {
      name: p.name, avatar: p.avatar, title: RANKS[rankIndex()].name,
      power: Math.round(troopPower(p.troops)), prestige: p.prestige, victories: p.victories,
      territories: ownedTerritories().length, development: Object.values(p.buildings).reduce((s, n) => s + n, 0),
      updatedAt: Date.now()
    };
  },

  async push() {
    if (!this.ready) return false;
    try {
      const slim = JSON.parse(JSON.stringify(state));
      slim.player.battleReports = slim.player.battleReports.slice(0, 15).map(r => ({ ...r, log: (r.log || []).slice(0, 20) }));
      slim.news = (slim.news || []).slice(0, 20);
      await this.db.collection("lyon_players").doc(this.uid).set({ ...this.summary(), save: JSON.stringify(slim), savedAt: state.savedAt || Date.now() });
      this.lastPush = Date.now(); this.setStatus("☁️ Sauvegardé dans le cloud");
      return true;
    } catch (e) { console.warn(e); this.setStatus("⚠️ Cloud : écriture refusée (règles Firestore ?)"); return false; }
  },

  /* récupère la sauvegarde cloud ; si elle est plus récente que la locale on la propose */
  async pull(checkOnly) {
    if (!this.ready) return null;
    try {
      const snap = await this.db.collection("lyon_players").doc(this.uid).get();
      if (!snap.exists) return "none";
      const d = snap.data();
      if (d.save && (d.savedAt || 0) > (state.savedAt || 0) + 5000) {
        if (checkOnly) { this.pending = d; return "newer"; }
        return this.apply(d);
      }
      return "same";
    } catch (e) { console.warn(e); return null; }
  },
  apply(d) { try { state = migrate(JSON.parse(d.save)); return "applied"; } catch (e) { return null; } },

  async leaderboard(field) {
    if (!this.ready) return null;
    try {
      const q = await this.db.collection("lyon_players").orderBy(field, "desc").limit(20).get();
      return q.docs.map(x => ({ uid: x.id, ...x.data() }));
    } catch (e) { console.warn(e); return null; }
  }
};
