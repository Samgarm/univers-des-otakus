// Cloud Functions Firebase (forfait Blaze) — résolution SÉCURISÉE des attaques entre joueurs.
// Déploiement : firebase init functions  →  copier ce fichier  →  firebase deploy --only functions
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin"); admin.initializeApp(); const db = admin.firestore();
const POWER = { fantassins: 9, piquiers: 11, archers: 11, cavaliers: 14, cavaliersBlindes: 20, balistes: 22, mages: 18, golems: 30 };
const power = t => Object.entries(t || {}).reduce((s, [k, n]) => s + (POWER[k] || 10) * Math.max(0, +n || 0), 0);
// Le serveur lit lui-même la sauvegarde des deux joueurs : le navigateur ne décide plus du résultat.
exports.resolveAttack = onDocumentCreated("lyon_attacks/{id}", async (ev) => {
  const a = ev.data.data(); if (!a || !a.from || !a.to || a.from === a.to) return;
  const [A, V] = await Promise.all([db.collection("lyon_players").doc(a.from).get(), db.collection("lyon_players").doc(a.to).get()]); if (!A.exists || !V.exists) return;
  const sa = JSON.parse(A.data().save), sv = JSON.parse(V.data().save);
  const atk = Math.min(power(a.troops), power(sa.player.troops) * 3 + 1) * (0.9 + Math.random() * 0.2), def = power(sv.player.troops) * (1 + (sv.player.buildings.senate || 1) * 0.04);
  const won = atk > def, loot = {};
  if (won) { for (const r of ["gold", "food", "wood", "stone"]) { const q = Math.min(3000, Math.floor((sv.player[r] || 0) * 0.12)); loot[r] = q; sv.player[r] -= q; } for (const k of Object.keys(sv.player.troops)) sv.player.troops[k] = Math.floor(sv.player.troops[k] * 0.75); }
  await db.collection("lyon_players").doc(a.to).update({ save: JSON.stringify(sv) });
  await db.collection("lyon_results").add({ to: a.from, from: a.to, victim: V.data().name || "joueur", won, loot, t: Date.now(), server: true });
});
