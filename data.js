"use strict";
/* =========================================================
   LYON : L'ÉVEIL v4 — DONNÉES (tout l'équilibrage est ici)
   ========================================================= */
const SAVE_KEY = "lyon_eveil_v6";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCHw1y_HTgPvtFrn18QOR5y7mvMo53p01A",
  authDomain: "univers-des-otakus-90640.firebaseapp.com",
  projectId: "univers-des-otakus-90640",
  storageBucket: "univers-des-otakus-90640.firebasestorage.app",
  messagingSenderId: "55096557900",
  appId: "1:55096557900:web:c3a96817c1c21522564fe9"
};

const RES = ["gold", "food", "wood", "stone", "iron"];
const RESOURCE_NAMES = { gold: "Or", food: "Nourriture", wood: "Bois", stone: "Pierre", iron: "Fer", gem: "Gemmes" };
const RES_ICON = { gold: "🪙", food: "🌾", wood: "🪵", stone: "🪨", iron: "⚒️", gem: "💎" };

const TROOPS = {
  fantassins: { name: "Fantassins", icon: "🛡️", attack: 7, defense: 8, hp: 55, time: 3, cost: { gold: 35, food: 15 }, description: "Infanterie polyvalente." },
  piquiers: { name: "Piquiers", icon: "🔱", attack: 8, defense: 12, hp: 65, time: 4, cost: { gold: 45, food: 18, wood: 3 }, description: "Redoutables contre la cavalerie." },
  archers: { name: "Archers", icon: "🏹", attack: 11, defense: 3, hp: 35, time: 4, cost: { gold: 50, food: 15, wood: 5 }, description: "Tirent à distance, ciblent les unités fragiles." },
  cavaliers: { name: "Cavaliers", icon: "🐎", attack: 14, defense: 7, hp: 50, time: 7, cost: { gold: 90, food: 30, iron: 5 }, description: "Rapides, efficaces sur les flancs." },
  cavaliersBlindes: { name: "Cavaliers blindés", icon: "🐴", attack: 17, defense: 14, hp: 90, time: 11, cost: { gold: 150, food: 40, iron: 15 }, description: "Cavalerie lourde très résistante." },
  balistes: { name: "Balistes", icon: "🎯", attack: 16, defense: 3, hp: 45, time: 10, cost: { gold: 120, wood: 20, iron: 12 }, description: "Armes de siège contre les défenses." },
  mages: { name: "Mages", icon: "🔮", attack: 19, defense: 2, hp: 30, time: 12, cost: { gold: 170, food: 15, iron: 5 }, description: "Lourds dégâts magiques." },
  golems: { name: "Golems", icon: "🗿", attack: 13, defense: 23, hp: 150, time: 18, cost: { gold: 240, stone: 20, iron: 20 }, description: "Colosses presque indestructibles." }
};

/* zone : city (dans la ville) ou domain (champs du royaume). unlock = niveau du Sénat requis pour construire. max = exemplaires autorisés */
const BUILDINGS = {
  senate: { name: "Sénat", icon: "🏛️", zone: "city", fixed: true, max: 1, unlock: 1, description: "Cœur du royaume : or, entrepôts et chantiers en parallèle. Son niveau limite celui des autres bâtiments.", base: { gold: 250, wood: 100, stone: 100 }, effect: "+60 or/h et +2 500 de stockage par niveau. 2ᵉ chantier au niv. 3, 3ᵉ au niv. 6." },
  walls: { name: "Remparts", icon: "🧱", zone: "city", fixed: true, max: 1, unlock: 1, description: "Protègent Lyon des raids. Ils décident aussi de la résistance de ta porte en cas de siège.", base: { gold: 220, stone: 150, wood: 50 }, effect: "+4 % de défense de la capitale et +porte renforcée par niveau." },
  barracks: { name: "Caserne", icon: "⚔️", zone: "city", max: 2, unlock: 1, description: "Forme les soldats plus vite et moins cher.", base: { gold: 200, wood: 120, stone: 50 }, effect: "-5 % de coût en or et -6 % de temps d'entraînement par niveau." },
  tavern: { name: "Taverne", icon: "🍺", zone: "city", max: 1, unlock: 1, description: "Les héros viennent s'y proposer. Plus haut niveau, meilleurs héros.", base: { gold: 180, wood: 100 }, effect: "+40 or/h. Niv. 1 : héros 1-2★, niv. 3 : 3★, niv. 5 : 4★, niv. 7 : 5★." },
  forge: { name: "Forge", icon: "⚒️", zone: "city", max: 1, unlock: 2, description: "Fabrique les équipements et forge les héros mythiques.", base: { gold: 200, wood: 100, stone: 60 }, effect: "Niv. 1-2 : équipements 1-2★ · 3 : 3★ · 5 : 4★ · 7 : 5★ et héros mythiques." },
  warehouse: { name: "Entrepôt", icon: "📦", zone: "city", max: 3, unlock: 2, description: "Augmente la capacité de stockage et protège tes ressources du pillage.", base: { gold: 150, wood: 150, stone: 80 }, effect: "+3 000 de stockage et -10 % de pillage par niveau (cumulable)." },
  hospital: { name: "Hôpital", icon: "🏥", zone: "city", max: 1, unlock: 3, description: "Soigne peu à peu tes blessés, gratuitement.", base: { gold: 260, wood: 120, stone: 120 }, effect: "Soigne 30 blessés/h par niveau." },
  market: { name: "Marché", icon: "🏪", zone: "city", max: 1, unlock: 4, description: "Les marchands rapportent de l'or et échangent tes ressources.", base: { gold: 320, wood: 200, stone: 150 }, effect: "+50 or/h par niveau. Permet l'échange de ressources." },
  farm: { name: "Ferme", icon: "🌾", zone: "domain", max: 4, unlock: 1, description: "Nourrit le peuple et l'armée.", base: { gold: 120, wood: 90 }, effect: "Produit de la nourriture." },
  lumber: { name: "Scierie", icon: "🪵", zone: "domain", max: 4, unlock: 1, description: "Fournit le bois des constructions.", base: { gold: 120, wood: 50 }, effect: "Produit du bois." },
  quarry: { name: "Carrière", icon: "🪨", zone: "domain", max: 3, unlock: 1, description: "Extrait la pierre des montagnes.", base: { gold: 140, wood: 60 }, effect: "Produit de la pierre." },
  mine: { name: "Mine de fer", icon: "⛏️", zone: "domain", max: 3, unlock: 1, description: "Extrait le minerai de fer nécessaire à la forge et aux armées.", base: { gold: 160, wood: 80, stone: 40 }, effect: "Produit du fer." }
};
const PRODUCER = { farm: ["food", 180], lumber: ["wood", 150], quarry: ["stone", 120], mine: ["iron", 90] };
const MAX_BUILDING_LEVEL = 15;
/* Terrains constructibles : [x, y, senateRequis]. Les deux zones ont leur propre décor (vue portrait 420 × 720) */
const CITY_PLOTS = [
  { id: "c_senate", type: "senate", x: 210, y: 250, fixed: true }, { id: "c_walls", type: "walls", x: 210, y: 112, fixed: true },
  { id: "c0", x: 100, y: 372, req: 1 }, { id: "c1", x: 320, y: 376, req: 1 }, { id: "c2", x: 100, y: 496, req: 1 }, { id: "c3", x: 322, y: 500, req: 2 },
  { id: "c4", x: 98, y: 626, req: 3 }, { id: "c5", x: 320, y: 630, req: 4 }, { id: "c6", x: 70, y: 250, req: 5 }, { id: "c7", x: 350, y: 250, req: 6 }, { id: "c8", x: 210, y: 440, req: 8 }, { id: "c9", x: 210, y: 575, req: 10 }
];
const DOMAIN_PLOTS = [
  { id: "d0", x: 105, y: 190, req: 1 }, { id: "d1", x: 315, y: 215, req: 1 }, { id: "d2", x: 90, y: 340, req: 1 }, { id: "d3", x: 330, y: 360, req: 1 },
  { id: "d4", x: 205, y: 300, req: 2 }, { id: "d5", x: 100, y: 490, req: 3 }, { id: "d6", x: 320, y: 500, req: 3 }, { id: "d7", x: 210, y: 430, req: 4 },
  { id: "d8", x: 95, y: 630, req: 5 }, { id: "d9", x: 325, y: 635, req: 6 }, { id: "d10", x: 210, y: 570, req: 7 }, { id: "d11", x: 210, y: 150, req: 8 }
];
const START_PLOTS = { c_senate: 1, c_walls: 1, c0: ["barracks", 1], c1: ["tavern", 1], d0: ["farm", 1], d1: ["lumber", 1], d2: ["quarry", 1], d3: ["mine", 1] };

/* Rangs de noblesse : cities = nombre maximal de villes conquises (hors capitale), tier = plus grand type de ville capturable */
const RANKS = [
  { name: "Citoyen",   prestige: 0,    victories: 0,  senate: 1,  cities: 0,  tier: "none" },
  { name: "Chevalier", prestige: 30,   victories: 1,  senate: 2,  cities: 1,  tier: "pv" },
  { name: "Baronnet",  prestige: 90,   victories: 3,  senate: 3,  cities: 2,  tier: "pv" },
  { name: "Baron",     prestige: 200,  victories: 6,  senate: 4,  cities: 3,  tier: "pv" },
  { name: "Vicomte",   prestige: 380,  victories: 10, senate: 6,  cities: 4,  tier: "pv" },
  { name: "Comte",     prestige: 650,  victories: 16, senate: 7,  cities: 6,  tier: "gva" },
  { name: "Marquis",   prestige: 1000, victories: 24, senate: 9,  cities: 8,  tier: "gva" },
  { name: "Duc",       prestige: 1500, victories: 34, senate: 10, cities: 10, tier: "gva" },
  { name: "Archiduc",  prestige: 2200, victories: 48, senate: 12, cities: 12, tier: "tgv" },
  { name: "Prince",    prestige: 3200, victories: 65, senate: 14, cities: 15, tier: "tgv" },
  { name: "Roi",       prestige: 4800, victories: 90, senate: 15, cities: 20, tier: "tgv" }
];
const TIERS = { pv: { name: "Petite ville", short: "PV", order: 1, radius: 0 }, gva: { name: "Grande ville gardée", short: "GVA", order: 2, radius: 380 }, tgv: { name: "Très grande ville", short: "TGV", order: 3, radius: 540 } };
const CITY_STAGES = [ // apparence selon le niveau du Sénat
  { min: 1, name: "Hameau" }, { min: 3, name: "Village" }, { min: 5, name: "Bourg" }, { min: 8, name: "Cité fortifiée" }, { min: 12, name: "Cité royale" }
];
const cityStage = lv => { let s = 0; CITY_STAGES.forEach((c, i) => { if (lv >= c.min) s = i; }); return s; };

/* ---------------- HÉROS ----------------
   stats.atk / stats.def : base ; effect : compétence active (voir battle.js)
   params : réglages de la compétence ; round : round de déclenchement ; mythic : se forge */
const HEROES = [
  { id: "paysan", name: "Paysan Révolté", icon: "🧑‍🌾", stars: 1, role: "Base", stats: { atk: 5, def: 5 }, skill: { name: "Coup de fourche", icon: "🌾", effect: "none", desc: "Aucun effet spécial." } },
  { id: "archer_novice", name: "Archer Novice", icon: "🏹", stars: 1, role: "Base", stats: { atk: 7, def: 3 }, skill: { name: "Tir simple", icon: "🎯", effect: "none", desc: "Aucun effet spécial." } },
  { id: "eclaireur", name: "Éclaireur", icon: "🧝", stars: 2, role: "Reconnaissance", stats: { atk: 9, def: 4 }, skill: { name: "Œil de lynx", icon: "👁️", effect: "crit", params: { chance: 0.15 }, desc: "15 % de chances de coup critique (×1,5)." } },
  { id: "garde", name: "Garde Municipal", icon: "💂", stars: 2, role: "Tank", stats: { atk: 6, def: 12 }, skill: { name: "Bouclier", icon: "🛡️", effect: "shield", params: { taken: 0.9 }, desc: "-10 % de dégâts subis." } },
  { id: "sergent", name: "Sergent Pierre", icon: "🪖", stars: 3, role: "Officier", stats: { atk: 14, def: 12 }, skill: { name: "Ordre de bataille", icon: "📣", effect: "roar", round: 1, params: { atk: 1.15, rounds: 3 }, desc: "+15 % d'attaque pendant 3 rounds, moral +20." } },
  { id: "pretresse", name: "Prêtresse Anya", icon: "⛪", stars: 3, role: "Soin", stats: { atk: 5, def: 10 }, skill: { name: "Bénédiction", icon: "✨", effect: "veil", round: 1, params: { immune: 1 }, desc: "Immunité pendant 1 round." } },
  { id: "gareth", name: "Gareth le Mur", icon: "🛡️", stars: 4, role: "Tank", stats: { atk: 12, def: 30 }, skill: { name: "Mur de Fer", icon: "🧱", effect: "veil", round: 1, params: { immune: 2 }, desc: "Immunité pendant 2 rounds." } },
  { id: "lyra", name: "Lyra Ombrelune", icon: "🏹", stars: 4, role: "Assassin", stats: { atk: 28, def: 5 }, skill: { name: "Pluie de Flèches", icon: "🌧️", effect: "volley", round: 1, params: { mul: 2.4 }, desc: "Archers et balistes ×2,4 de dégâts pendant 3 rounds." } },
  { id: "magnus", name: "Magnus Brisefer", icon: "⚒️", stars: 4, role: "Berserk", stats: { atk: 25, def: 15 }, skill: { name: "Charge Sanglante", icon: "🩸", effect: "charge", round: 1, params: { mul: 2.2 }, desc: "Cavalerie ×2,2 de dégâts pendant 3 rounds." } },
  { id: "selene", name: "Sélène d'Ambre", icon: "🔮", stars: 5, role: "Soutien", stats: { atk: 20, def: 22 }, skill: { name: "Voile Protecteur", icon: "🛡️", effect: "veil", round: 1, params: { immune: 2, heal: 0.25 }, desc: "Immunité 2 rounds et récupération de 25 % des pertes." } },
  { id: "maelis", name: "Maëlys de Valombre", icon: "🦅", stars: 5, role: "Siège", stats: { atk: 24, def: 14 }, skill: { name: "Pluie d'Étoiles", icon: "☄️", effect: "volley", round: 1, params: { mul: 2.4 }, desc: "Archers et balistes ×2,4 pendant 3 rounds, moral ennemi -8." } },
  { id: "kael", name: "Kaël le Rouge", icon: "🐺", stars: 5, role: "Cavalerie", stats: { atk: 30, def: 10 }, skill: { name: "Charge", icon: "🩸", effect: "charge", round: 1, params: { mul: 2.2 }, desc: "Cavalerie ×2,2 pendant 3 rounds." } },
  { id: "roly", name: "Roly Lyon", icon: "🦁", stars: 6, role: "Commandant", stats: { atk: 45, def: 38 }, mythic: true, forgeCost: { iron: 800, gold: 2500, gem: 30 }, skill: { name: "Cri du Lion", icon: "🦁", effect: "roar", round: 1, params: { atk: 1.35, rounds: 4 }, desc: "+35 % d'attaque pendant 4 rounds, moral +20." } },
  { id: "orion", name: "Orion le Sage", icon: "🧙‍♂️", stars: 6, role: "Mage", stats: { atk: 60, def: 15 }, mythic: true, forgeCost: { stone: 600, iron: 600, gem: 25 }, skill: { name: "Météore", icon: "☄️", effect: "meteor", round: 2, params: {}, desc: "Frappe toute l'armée ennemie (-8 % de chaque unité, moral ennemi -10) et ton moral +20." } },
  { id: "valeria", name: "Valeria l'Éternelle", icon: "👸", stars: 6, role: "Reine", stats: { atk: 35, def: 45 }, mythic: true, forgeCost: { gold: 3000, gem: 40 }, skill: { name: "Aube Éternelle", icon: "🌅", effect: "veil", round: 2, params: { immune: 2, heal: 0.35 }, desc: "Immunité 2 rounds et récupération de 35 % des pertes." } },
  { id: "kronos", name: "Kronos", icon: "⏰", stars: 6, role: "Temps", stats: { atk: 40, def: 40 }, mythic: true, forgeCost: { iron: 1200, stone: 800, gem: 50 }, skill: { name: "Maître de Guerre", icon: "⏰", effect: "roar", round: 1, params: { atk: 1.5, rounds: 3 }, desc: "+50 % d'attaque pendant 3 rounds." } },
  { id: "drakar", name: "Drakar", icon: "🐉", stars: 6, role: "Dragon", stats: { atk: 55, def: 30 }, mythic: true, forgeCost: { iron: 1000, gem: 35 }, skill: { name: "Souffle Ardent", icon: "🔥", effect: "burn", round: 1, params: { atk: 1.3, pct: 0.04 }, desc: "+30 % d'attaque, et l'ennemi brûle : -4 % de ses troupes par round pendant 3 rounds." } },
  { id: "aria", name: "Aria la Juste", icon: "⚖️", stars: 6, role: "Juge", stats: { atk: 38, def: 38 }, mythic: true, forgeCost: { gold: 2500, wood: 1000, gem: 30 }, skill: { name: "Jugement", icon: "⚖️", effect: "meteor", round: 2, params: {}, desc: "Frappe toute l'armée ennemie (-8 % de chaque unité) et ruine son moral." } },
  { id: "nexus", name: "Nexus Primordial", icon: "👁️", stars: 6, role: "Ancien", stats: { atk: 50, def: 50 }, mythic: true, forgeCost: { gold: 5000, iron: 1500, gem: 100 }, skill: { name: "Œil du Néant", icon: "🌌", effect: "burn", round: 1, params: { atk: 1.4, pct: 0.05 }, desc: "+40 % d'attaque, l'ennemi brûle : -5 % de ses troupes par round." } },
];
const heroData = id => HEROES.find(h => h.id === id);

/* ---------------- ÉQUIPEMENTS ----------------
   6 emplacements. Les compétences (effect) sont portées par l'ÉQUIPEMENT, pas par le héros :
   swap/counter (inversion des rôles), time_rift (faille temporelle), roar, charge, volley, veil, shield, crit, meteor, burn.
   forge = niveau de Forge requis · stars = rareté */
const SLOTS = { weapon: "⚔️ Arme", armor: "🥋 Armure", helmet: "⛑️ Casque", shield: "🛡️ Bouclier", boots: "👢 Bottes", relic: "🔮 Relique" };
const RARITY = { 1: ["Commun", "#9aa3ad"], 2: ["Inhabituel", "#4fae5a"], 3: ["Rare", "#4b9be0"], 4: ["Épique", "#b57be0"], 5: ["Légendaire", "#f0a830"] };
const EQUIPMENTS = [
  // armes
  { id: "epee_fer", name: "Épée de fer", icon: "🗡️", slot: "weapon", stars: 1, stats: { atk: 5 }, cost: { iron: 60 }, forge: 1 },
  { id: "epee_acier", name: "Épée d'acier", icon: "⚔️", slot: "weapon", stars: 2, stats: { atk: 12 }, cost: { iron: 150, gold: 100 }, forge: 2 },
  { id: "lame_croise", name: "Lame du Croisé", icon: "🗡️", slot: "weapon", stars: 3, stats: { atk: 20 }, cost: { iron: 300, gold: 300 }, forge: 3, effect: "roar", params: { atk: 1.2, rounds: 3 }, desc: "Cri de guerre : +20 % d'attaque pendant 3 rounds." },
  { id: "lance_cavalier", name: "Lance du Cavalier", icon: "🔱", slot: "weapon", stars: 3, stats: { atk: 18 }, cost: { iron: 320, wood: 200 }, forge: 3, effect: "charge", params: { mul: 2 }, desc: "Cavalerie ×2 de dégâts pendant 3 rounds." },
  { id: "arc_lune", name: "Arc de Lune", icon: "🏹", slot: "weapon", stars: 4, stats: { atk: 26 }, cost: { wood: 500, iron: 300, gem: 6 }, forge: 5, effect: "volley", params: { mul: 2.4 }, desc: "Archers et balistes ×2,4 pendant 3 rounds." },
  { id: "lame_runique", name: "Lame Runique", icon: "⚔️", slot: "weapon", stars: 4, stats: { atk: 32 }, cost: { iron: 700, gold: 800, gem: 8 }, forge: 5, effect: "burn", params: { atk: 1.3, pct: 0.04 }, desc: "+30 % d'attaque, l'ennemi brûle (-4 % par round)." },
  { id: "excalibur", name: "Excalibur — Renversement du Destin", icon: "🗡️", slot: "weapon", stars: 5, stats: { atk: 45 }, cost: { iron: 1500, gold: 2500, gem: 40 }, forge: 7, effect: "swap", params: { atk: 4, rounds: 5, immune: 3 }, desc: "L'attaquant devient le défenseur et inversement pendant 5 rounds : +300 % d'attaque et immunité 3 rounds." },
  // armures
  { id: "cuir", name: "Cotte de cuir", icon: "🥋", slot: "armor", stars: 1, stats: { def: 6 }, cost: { wood: 40, iron: 20 }, forge: 1 },
  { id: "mailles", name: "Cotte de mailles", icon: "🦺", slot: "armor", stars: 2, stats: { def: 14 }, cost: { iron: 160, gold: 100 }, forge: 2 },
  { id: "plastron", name: "Plastron du Gardien", icon: "🛡️", slot: "armor", stars: 3, stats: { def: 22 }, cost: { iron: 320, gold: 300 }, forge: 3, effect: "shield", params: { taken: 0.88 }, desc: "Passif : -12 % de dégâts subis." },
  { id: "armure_dragon", name: "Armure d'Écailles", icon: "🐉", slot: "armor", stars: 4, stats: { def: 34 }, cost: { iron: 700, gold: 700, gem: 8 }, forge: 5, effect: "veil", params: { immune: 2, heal: 0.25 }, desc: "Immunité 2 rounds et récupération de 25 % des pertes." },
  { id: "armure_destin", name: "Armure du Contre-Destin", icon: "🪞", slot: "armor", stars: 5, stats: { def: 48 }, cost: { iron: 1400, stone: 800, gem: 40 }, forge: 7, effect: "counter", params: { atk: 3, rounds: 5, immune: 3 }, desc: "Inverse les rôles, +200 % d'attaque et immunité 3 rounds." },
  // casques
  { id: "casque_cuir", name: "Casque de cuir", icon: "🪖", slot: "helmet", stars: 1, stats: { def: 3, atk: 2 }, cost: { wood: 40, iron: 20 }, forge: 1 },
  { id: "casque_fer", name: "Heaume de fer", icon: "⛑️", slot: "helmet", stars: 2, stats: { def: 8, atk: 3 }, cost: { iron: 120, gold: 80 }, forge: 2 },
  { id: "casque_or", name: "Casque doré", icon: "👑", slot: "helmet", stars: 3, stats: { def: 10, atk: 6 }, cost: { gold: 400, iron: 100 }, forge: 3, effect: "crit", params: { chance: 0.12 }, desc: "Passif : 12 % de coups critiques (×1,5)." },
  { id: "couronne_guerre", name: "Couronne de Guerre", icon: "👑", slot: "helmet", stars: 4, stats: { def: 16, atk: 12 }, cost: { gold: 900, iron: 400, gem: 8 }, forge: 5, effect: "roar", params: { atk: 1.35, rounds: 3 }, desc: "+35 % d'attaque pendant 3 rounds." },
  { id: "couronne_temps", name: "Couronne du Temps", icon: "⏳", slot: "helmet", stars: 5, stats: { def: 25, atk: 20 }, cost: { gold: 2000, iron: 900, gem: 35 }, forge: 7, effect: "time_rift", params: { revive: 1, atk: 4, rounds: 2, immune: 2 }, desc: "Faille temporelle : si l'armée est anéantie, TOUTE l'armée renaît intacte, +300 % d'attaque et immortelle pendant 2 rounds (une fois par bataille)." },
  // boucliers
  { id: "bouclier_bois", name: "Bouclier de bois", icon: "🛡️", slot: "shield", stars: 1, stats: { def: 5 }, cost: { wood: 50 }, forge: 1 },
  { id: "bouclier_acier", name: "Bouclier d'acier", icon: "🛡️", slot: "shield", stars: 2, stats: { def: 14 }, cost: { iron: 120, wood: 80 }, forge: 2 },
  { id: "ecu_gardien", name: "Écu du Gardien", icon: "🛡️", slot: "shield", stars: 3, stats: { def: 22 }, cost: { iron: 300, stone: 150 }, forge: 3, effect: "veil", params: { immune: 1 }, desc: "Immunité 1 round en début de combat." },
  { id: "egide", name: "Égide Sacrée", icon: "✨", slot: "shield", stars: 4, stats: { def: 34 }, cost: { iron: 650, gold: 600, gem: 8 }, forge: 5, effect: "veil", params: { immune: 2, heal: 0.2 }, desc: "Immunité 2 rounds, soigne 20 % des pertes." },
  { id: "bouclier_miroir", name: "Bouclier-Miroir du Destin", icon: "🪞", slot: "shield", stars: 5, stats: { def: 46 }, cost: { iron: 1300, stone: 900, gem: 38 }, forge: 7, effect: "counter", params: { atk: 3, rounds: 4, immune: 2 }, desc: "Inverse les rôles 4 rounds : +200 % d'attaque, immunité 2 rounds." },
  // bottes
  { id: "bottes_cuir", name: "Bottes de cuir", icon: "👢", slot: "boots", stars: 1, stats: { def: 2, atk: 2 }, cost: { wood: 40 }, forge: 1 },
  { id: "bottes_marche", name: "Bottes de marche", icon: "🥾", slot: "boots", stars: 2, stats: { def: 5, atk: 5 }, cost: { wood: 120, iron: 60 }, forge: 2 },
  { id: "bottes_cavalier", name: "Bottes du Cavalier", icon: "👢", slot: "boots", stars: 3, stats: { def: 8, atk: 10 }, cost: { iron: 260, gold: 250 }, forge: 3, effect: "charge", params: { mul: 1.8 }, desc: "Cavalerie ×1,8 pendant 3 rounds." },
  { id: "bottes_ailees", name: "Bottes Ailées", icon: "🪽", slot: "boots", stars: 4, stats: { def: 12, atk: 16 }, cost: { gold: 800, iron: 400, gem: 7 }, forge: 5, effect: "roar", params: { atk: 1.3, rounds: 4 }, desc: "+30 % d'attaque pendant 4 rounds." },
  // reliques
  { id: "amulette_vie", name: "Amulette de vie", icon: "📿", slot: "relic", stars: 3, stats: {}, cost: { gold: 500, gem: 5 }, forge: 3, effect: "veil", params: { immune: 1 }, desc: "Immunité 1 round en début de combat." },
  { id: "talisman_moral", name: "Talisman de Moral", icon: "🪬", slot: "relic", stars: 3, stats: {}, cost: { gold: 600, food: 200 }, forge: 3, effect: "roar", params: { atk: 1.15, rounds: 3 }, desc: "+15 % d'attaque pendant 3 rounds." },
  { id: "coeur_dragon", name: "Cœur de Dragon", icon: "🔥", slot: "relic", stars: 4, stats: { atk: 10 }, cost: { gold: 1000, iron: 500, gem: 10 }, forge: 5, effect: "burn", params: { atk: 1.3, pct: 0.04 }, desc: "+30 % d'attaque, l'ennemi brûle." },
  { id: "miroir_contre", name: "Miroir du Contre", icon: "🪞", slot: "relic", stars: 4, stats: {}, cost: { stone: 300, gold: 500, gem: 8 }, forge: 5, effect: "counter", params: { atk: 3, rounds: 5, immune: 3 }, desc: "Inverse les rôles, +200 % d'attaque, immunité 3 rounds." },
  { id: "faille_temporelle", name: "Faille Temporelle", icon: "⏳", slot: "relic", stars: 5, stats: {}, cost: { iron: 500, gold: 1000, gem: 15 }, forge: 7, effect: "time_rift", params: { revive: 1, atk: 4, rounds: 2, immune: 2 }, desc: "Faille temporelle : si l'armée est anéantie, TOUTE l'armée renaît intacte, +300 % d'attaque et immortelle pendant 2 rounds (une fois par bataille)." },
  { id: "sablier_eternite", name: "Sablier d'Éternité", icon: "⌛", slot: "relic", stars: 5, stats: { def: 15 }, cost: { gold: 2500, stone: 600, gem: 45 }, forge: 7, effect: "swap", params: { atk: 3, rounds: 3, immune: 2 }, desc: "Inversion des rôles pendant 3 rounds, +200 % d'attaque." },
  { id: "meteore", name: "Orbe Météorique", icon: "☄️", slot: "relic", stars: 5, stats: { atk: 20 }, cost: { gold: 2000, iron: 800, gem: 40 }, forge: 7, effect: "meteor", params: {}, desc: "Frappe toute l'armée ennemie (-8 % de chaque unité)." }
];
const equipData = id => EQUIPMENTS.find(e => e.id === id);

/* ---------------- OBJETS (boutique en gemmes) ----------------
   minutes : accélération · give : ressources · buff : bonus temporaire · permanent : bonus définitif du commandant · troops : soldats
   xp : expérience du commandant · chest : coffre d'équipement (étoiles max) */
const ITEMS = {};
const _add = (id, o) => { ITEMS[id] = o; };
// Accélérations
for (const [k, m, p, n] of [["5m", 5, 3, "5 min"], ["15m", 15, 8, "15 min"], ["1h", 60, 30, "1 h"], ["3h", 180, 80, "3 h"], ["8h", 480, 190, "8 h"], ["24h", 1440, 520, "24 h"]]) _add("speed_" + k, { name: "Accélération " + n, icon: "⏱️", tab: "speed", desc: `Réduit de ${n} le chantier ou l'entraînement le plus proche.`, price: p, minutes: m });
// Ressources
for (const [r, ic, nm, amts] of [["food", "🌾", "nourriture", [2000, 10000, 50000]], ["wood", "🪵", "bois", [2000, 10000, 50000]], ["stone", "🪨", "pierre", [1500, 8000, 40000]], ["iron", "⚒️", "fer", [1000, 5000, 25000]], ["gold", "🪙", "or", [5000, 25000, 120000]]])
  amts.forEach((v, i) => _add(`${r}_pack${i + 1}`, { name: ["Petit", "Grand", "Énorme"][i] + " lot de " + nm, icon: ic, tab: "res", desc: `Ouvre-le pour recevoir ${v.toLocaleString("fr-FR")} de ${nm}.`, price: [10, 45, 200][i] + (r === "gold" ? 10 * (i + 1) : 0), give: { [r]: v } }));
// Bonus temporaires
_add("boost_atk", { name: "Bravoure +25 %", icon: "✊", tab: "special", desc: "Augmente l'attaque de tes héros et de ton armée de 25 % pendant 24 h.", price: 34, buff: "atk", hours: 24, power: true });
_add("boost_atk2", { name: "Fureur de guerre +50 %", icon: "🔥", tab: "special", desc: "Attaque +50 % pendant 8 h. Ne se cumule pas avec Bravoure.", price: 60, buff: "atk", hours: 8, mult: 1.5, power: true });
_add("boost_def", { name: "Garde de fer +25 %", icon: "🛡️", tab: "special", desc: "Défense de tes armées et de ta capitale +25 % pendant 24 h.", price: 34, buff: "def", hours: 24, power: true });
_add("boost_train", { name: "Levée rapide", icon: "📣", tab: "special", desc: "Entraînement des troupes 50 % plus rapide pendant 24 h.", price: 30, buff: "train", hours: 24 });
_add("boost_xp", { name: "Sagesse du stratège", icon: "📖", tab: "special", desc: "Expérience des héros +50 % pendant 24 h.", price: 28, buff: "xp", hours: 24, power: true });
_add("boost_tax", { name: "Édit de collecte", icon: "💰", tab: "special", desc: "Or produit +30 % pendant 24 h.", price: 26, buff: "tax", hours: 24 });
_add("boost_prod", { name: "Récolte +25 %", icon: "🌾", tab: "special", desc: "Production de toutes les ressources +25 % pendant 24 h.", price: 30, buff: "prod", hours: 24 });
_add("boost_slot", { name: "Équipe de construction mobile", icon: "🔨", tab: "special", desc: "Ajoute un chantier de construction pendant 3 jours.", price: 51, buff: "slot", hours: 72 });
// Guerre
_add("heal_all", { name: "Potion de soin", icon: "🧪", tab: "war", desc: "Soigne instantanément tous tes blessés.", price: 15 });
_add("shield3", { name: "Bouclier de paix (8 h)", icon: "🔰", tab: "war", desc: "Aucun seigneur ne t'attaquera pendant 8 h.", price: 40, buff: "peace", hours: 8 });
_add("shield24", { name: "Bouclier de paix (24 h)", icon: "🔰", tab: "war", desc: "Aucun seigneur ne t'attaquera pendant 24 h.", price: 100, buff: "peace", hours: 24 });
_add("levy_inf", { name: "Bannière d'infanterie", icon: "🛡️", tab: "war", desc: "Rejoins immédiatement : 150 fantassins.", price: 40, troops: { fantassins: 150 } });
_add("levy_cav", { name: "Bannière de cavalerie", icon: "🐎", tab: "war", desc: "Rejoins immédiatement : 80 cavaliers.", price: 70, troops: { cavaliers: 80 } });
_add("levy_arc", { name: "Bannière d'archers", icon: "🏹", tab: "war", desc: "Rejoins immédiatement : 120 archers.", price: 55, troops: { archers: 120 } });
_add("levy_mage", { name: "Cercle de mages", icon: "🔮", tab: "war", desc: "Rejoins immédiatement : 40 mages.", price: 90, troops: { mages: 40 } });
// Héros : expérience et puissance permanente
_add("hero_book", { name: "Livre de sagesse", icon: "📖", tab: "hero", desc: "Donne 150 XP à ton commandant.", price: 12, xp: 150 });
_add("hero_book2", { name: "Grand livre de sagesse", icon: "📚", tab: "hero", desc: "Donne 600 XP à ton commandant.", price: 40, xp: 600 });
_add("hero_book3", { name: "Codex du Stratège", icon: "📜", tab: "hero", desc: "Donne 2 500 XP à ton commandant.", price: 150, xp: 2500 });
_add("scroll_atk", { name: "Parchemin de Bravoure", icon: "💪", tab: "hero", desc: "Ton commandant gagne +2 d'attaque de façon définitive (max +40).", price: 45, permanent: { atk: 2 }, power: true });
_add("scroll_def", { name: "Parchemin de Garde", icon: "🛡️", tab: "hero", desc: "Ton commandant gagne +2 de défense de façon définitive (max +40).", price: 45, permanent: { def: 2 }, power: true });
_add("elixir_force", { name: "Élixir du Colosse", icon: "🧪", tab: "hero", desc: "Ton commandant gagne +5 d'attaque ET +5 de défense définitivement.", price: 160, permanent: { atk: 5, def: 5 }, power: true });
_add("soul_stone", { name: "Pierre d'âme", icon: "💎", tab: "hero", desc: "Ton commandant gagne +12 d'attaque et +12 de défense définitivement.", price: 480, permanent: { atk: 12, def: 12 }, power: true });
// Trésors
_add("chest_gear", { name: "Coffre d'équipement commun", icon: "🧰", tab: "treasure", desc: "Contient un équipement aléatoire (1 à 2★).", price: 12, chest: 2 });
_add("chest_gear3", { name: "Coffre d'équipement rare", icon: "🎁", tab: "treasure", desc: "Contient un équipement aléatoire (2 à 3★).", price: 40, chest: 3, minStars: 2 });
_add("chest_gear4", { name: "Coffre épique", icon: "💼", tab: "treasure", desc: "Contient un équipement épique (4★) garanti.", price: 130, chest: 4, minStars: 4 });
_add("chest_gear5", { name: "Coffre légendaire", icon: "👑", tab: "treasure", desc: "Contient un équipement légendaire (5★) garanti, souvent doté d'une compétence rare.", price: 420, chest: 5, minStars: 5 });
_add("chest_mat", { name: "Coffre de matériaux", icon: "📦", tab: "treasure", desc: "Contient du bois, de la pierre et du fer.", price: 35, give: { wood: 4000, stone: 3000, iron: 2000 } });
const ITEM_TABS = [["special", "Spécial"], ["speed", "Accélération"], ["res", "Ressources"], ["war", "Guerre"], ["hero", "Héros"], ["treasure", "Trésor"]];

/* ---------------- DRAPEAUX ---------------- */
const FLAG_COLORS = ["#c0392b", "#e67e22", "#f1c40f", "#27ae60", "#16a085", "#2980b9", "#8e44ad", "#d81b78", "#ecf0f1", "#34495e", "#7f4a2a", "#111111"];
const FLAG_EMBLEMS = ["🦁", "🐺", "🦅", "🐉", "⚔️", "👑", "🔥", "🌙", "☀️", "🛡️", "🐻", "🌹"];
const FLAG_PATTERNS = [["plain", "Uni"], ["split", "Coupé"], ["stripes", "Bandes"], ["cross", "Croix"]];
const AVATARS = ["👑", "🦁", "🐺", "🦅", "🐉", "⚔️", "🛡️", "🏰", "🔥", "🧙", "🧔", "👸", "🤴", "🥷"];

/* ---------------- CARTE : monde 2000 × 1400 ---------------- */
const WORLD = { w: 4000, h: 2800 };
const TERRITORY_SEED = [
  { id: "capital", name: "Lyon", kind: "Capitale", x: 1000, y: 700, resource: "gold", level: 1, strength: 0, tier: "pv" },
  { id: "hameau", name: "Hameau des Brumes", kind: "Hameau", x: 1160, y: 470, resource: "food", level: 1, strength: 70, tier: "pv" },
  { id: "tour", name: "Tour de Guet", kind: "Avant-poste", x: 700, y: 800, resource: "wood", level: 1, strength: 80, tier: "pv" },
  { id: "plaine", name: "Plaine d'Or", kind: "Terres agricoles", x: 560, y: 380, resource: "food", level: 1, strength: 90, tier: "pv" },
  { id: "gue", name: "Gué du Corbeau", kind: "Gué fortifié", x: 840, y: 1130, resource: "stone", level: 1, strength: 110, tier: "pv" },
  { id: "foret", name: "Forêt Noire", kind: "Forêt", x: 1440, y: 310, resource: "wood", level: 1, strength: 120, tier: "pv" },
  { id: "marais", name: "Marais d'Émeraude", kind: "Terres sauvages", x: 430, y: 1020, resource: "food", level: 1, strength: 190, tier: "pv" },
  { id: "forteresse", name: "Forteresse Rouge", kind: "Grande ville gardée", x: 1420, y: 1130, resource: "iron", level: 5, strength: 2600, tier: "gva" },
  { id: "citadelle", name: "Citadelle du Nord", kind: "Grande ville gardée", x: 250, y: 620, resource: "iron", level: 5, strength: 2400, tier: "gva" },
  { id: "carriere", name: "Monts de Fer", kind: "Grande ville gardée", x: 1640, y: 730, resource: "stone", level: 4, strength: 1900, tier: "gva" },
  { id: "mine", name: "Place forte d'Argent", kind: "Grande ville gardée", x: 1270, y: 930, resource: "gold", level: 4, strength: 2000, tier: "gva" },
  { id: "port", name: "Capitale des Brumes", kind: "Très grande ville", x: 900, y: 190, resource: "gold", level: 9, strength: 8000, tier: "tgv" },
  { id: "cristal", name: "Capitale de Cristal", kind: "Très grande ville", x: 1790, y: 450, resource: "stone", level: 9, strength: 9000, tier: "tgv" },
  { id: "sud", name: "Capitale du Sud", kind: "Très grande ville", x: 350, y: 1250, resource: "food", level: 8, strength: 7000, tier: "tgv" },
  { id: "c4992383", name: "c4992383", kind: "Ville de joueur", x: 1210, y: 640, resource: "gold", level: 4, strength: 220, tier: "pv", town: true },
  { id: "c1546686", name: "c1546686", kind: "Ville de joueur", x: 800, y: 520, resource: "food", level: 2, strength: 130, tier: "pv", town: true },
  { id: "c9757436", name: "c9757436", kind: "Ville de joueur", x: 480, y: 700, resource: "wood", level: 1, strength: 85, tier: "pv", town: true },
  { id: "c7423336", name: "c7423336", kind: "Ville de joueur", x: 1130, y: 1010, resource: "stone", level: 5, strength: 265, tier: "pv", town: true },
  { id: "c1205994", name: "c1205994", kind: "Ville de joueur", x: 1560, y: 540, resource: "iron", level: 3, strength: 175, tier: "pv", town: true },
  { id: "c8065338", name: "c8065338", kind: "Ville de joueur", x: 720, y: 300, resource: "food", level: 2, strength: 130, tier: "pv", town: true },
  { id: "c5561312", name: "c5561312", kind: "Ville de joueur", x: 1700, y: 1000, resource: "wood", level: 1, strength: 85, tier: "pv", town: true },
  { id: "c5501611", name: "c5501611", kind: "Ville de joueur", x: 260, y: 300, resource: "stone", level: 4, strength: 220, tier: "pv", town: true },
  { id: "c4761208", name: "c4761208", kind: "Ville de joueur", x: 1750, y: 230, resource: "gold", level: 2, strength: 130, tier: "pv", town: true },
  { id: "c2187976", name: "c2187976", kind: "Ville de joueur", x: 1500, y: 700, resource: "food", level: 3, strength: 175, tier: "pv", town: true },
  { id: "c5694524", name: "c5694524", kind: "Ville de joueur", x: 1020, y: 430, resource: "wood", level: 1, strength: 85, tier: "pv", town: true },
  { id: "c5554865", name: "c5554865", kind: "Ville de joueur", x: 380, y: 480, resource: "stone", level: 2, strength: 130, tier: "pv", town: true },
  { id: "c3448715", name: "c3448715", kind: "Ville de joueur", x: 1330, y: 230, resource: "iron", level: 4, strength: 220, tier: "pv", town: true },
  { id: "c4062802", name: "c4062802", kind: "Ville de joueur", x: 600, y: 900, resource: "gold", level: 2, strength: 130, tier: "pv", town: true },
  { id: "c4267438", name: "c4267438", kind: "Ville de joueur", x: 1750, y: 1230, resource: "food", level: 1, strength: 85, tier: "pv", town: true },
  { id: "c3189766", name: "c3189766", kind: "Ville de joueur", x: 1180, y: 1260, resource: "wood", level: 3, strength: 175, tier: "pv", town: true },
  { id: "c5752075", name: "c5752075", kind: "Ville de joueur", x: 1900, y: 720, resource: "gold", level: 5, strength: 265, tier: "pv", town: true }
];
const TERRITORY_OWNERS = { forteresse: "lord:aurel", citadelle: "lord:isolde", carriere: "lord:marcus", marais: "lord:gris", mine: "ai", port: "ai", cristal: "ai", sud: "ai", c4992383: "rival", c1546686: "rival", c9757436: "rival", c7423336: "rival", c1205994: "rival", c8065338: "rival", c5561312: "rival", c5501611: "rival", c4761208: "rival", c2187976: "rival", c5694524: "rival", c5554865: "rival", c3448715: "rival", c4062802: "rival", c4267438: "rival", c3189766: "rival", c5752075: "rival" };

const LORDS = [
  { id: "aurel", name: "Aurel le Conquérant", icon: "🦅", color: "#d14b4b", trait: "agressif", aggression: 0.9, power: 900, home: "forteresse" },
  { id: "isolde", name: "Dame Isolde", icon: "🦢", color: "#b57be0", trait: "prudente", aggression: 0.35, power: 700, home: "citadelle" },
  { id: "marcus", name: "Marcus de Fer", icon: "🛡️", color: "#5aa0e0", trait: "bâtisseur", aggression: 0.5, power: 650, home: "carriere" },
  { id: "gris", name: "Le Baron Gris", icon: "🐺", color: "#9aa3ad", trait: "pillard", aggression: 0.8, power: 500, home: "marais" }
];

/* Monstres de la carte : army = répartition de la puissance */
const MONSTER_TYPES = [
  { id: "barbare", name: "Scorpion géant", icon: "🦂", mix: { fantassins: 0.6, archers: 0.2, piquiers: 0.2 } },
  { id: "centaure", name: "Sanglier furieux", icon: "🐗", mix: { cavaliers: 0.55, archers: 0.3, cavaliersBlindes: 0.15 } },
  { id: "dryade", name: "Araignée venimeuse", icon: "🕷️", mix: { mages: 0.35, archers: 0.4, piquiers: 0.25 } },
  { id: "ogre", name: "Mammouth", icon: "🦣", mix: { golems: 0.35, fantassins: 0.5, piquiers: 0.15 } },
  { id: "nain", name: "Taureau sauvage", icon: "🐂", mix: { piquiers: 0.4, balistes: 0.2, fantassins: 0.4 } },
  { id: "loup", name: "Meute de loups", icon: "🐺", mix: { cavaliers: 0.7, fantassins: 0.3 } }
];
const NODE_TYPES = {
  food: { name: "Champs", icon: "🌾", color: "#d9b441" },
  wood: { name: "Bois", icon: "🪵", color: "#8a5a35" },
  stone: { name: "Carrière", icon: "🪨", color: "#8f949c" },
  iron: { name: "Filon de fer", icon: "⚒️", color: "#6d7a8c" },
  gold: { name: "Rivière d'or", icon: "🪙", color: "#e0b34a" }
};

const QUESTS = [
  { id: "q_build3", title: "Maître bâtisseur", text: "Améliore 3 bâtiments.", stat: "buildingsUpgraded", goal: 3, reward: { gold: 400, wood: 300 }, prestige: 10 },
  { id: "q_recruit50", title: "Levée en masse", text: "Recrute 50 soldats.", stat: "recruited", goal: 50, reward: { gold: 500, food: 400 }, prestige: 10 },
  { id: "q_monster", title: "Chasseur de monstres", text: "Terrasse 3 monstres.", stat: "monstersKilled", goal: 3, reward: { gold: 700, gem: 10 }, prestige: 15 },
  { id: "q_gather", title: "Récolteur", text: "Rapporte 2 récoltes de la carte.", stat: "gathered", goal: 2, reward: { food: 800, wood: 800 }, prestige: 10 },
  { id: "q_win1", title: "Première victoire", text: "Gagne une bataille.", stat: "wins", goal: 1, reward: { gold: 600, iron: 100 }, prestige: 15 },
  { id: "q_hero", title: "La cour s'agrandit", text: "Recrute un héros à la taverne.", stat: "heroesRecruited", goal: 1, reward: { gold: 600, gem: 8 }, prestige: 15 },
  { id: "q_terr3", title: "Seigneur de guerre", text: "Contrôle 3 territoires.", stat: "ownedCount", goal: 3, reward: { gold: 900, stone: 400 }, prestige: 25 },
  { id: "q_skill", title: "Pouvoir du héros", text: "Déclenche une compétence de héros.", stat: "skillsUsed", goal: 1, reward: { gold: 700, iron: 150 }, prestige: 20 },
  { id: "q_defend", title: "Rempart de Lyon", text: "Repousse un raid sur ta ville.", stat: "defended", goal: 1, reward: { gold: 800, stone: 300, gem: 10 }, prestige: 25 },
  { id: "q_forge5", title: "Maître forgeron", text: "Forge un équipement 4★ ou 5★.", stat: "forged5", goal: 1, reward: { gold: 1500, gem: 20 }, prestige: 60 },
  { id: "q_win10", title: "Légende vivante", text: "Gagne 10 batailles.", stat: "wins", goal: 10, reward: { gold: 2500, iron: 500, gem: 25 }, prestige: 60 },
  { id: "q_trade", title: "Négociant", text: "Vends des ressources à 3 marchands.", stat: "traded", goal: 3, reward: { gold: 800, gem: 10 }, prestige: 20 },
  { id: "q_chev", title: "Adoubement", text: "Deviens Chevalier.", stat: "rank", goal: 1, reward: { gold: 1000, gem: 15 }, prestige: 30 },
  { id: "q_gva", title: "Maître d'une grande ville", text: "Capture une grande ville gardée (GVA).", stat: "gvaHeld", goal: 1, reward: { gold: 5000, iron: 1500, gem: 60 }, prestige: 150 },
  { id: "q_set", title: "Panoplie complète", text: "Forge 6 équipements.", stat: "forgedAny", goal: 6, reward: { gold: 1200, gem: 12 }, prestige: 30 },
  { id: "q_senate5", title: "Capitale florissante", text: "Sénat niveau 5.", stat: "senate", goal: 5, reward: { gold: 3000, wood: 1500, stone: 1500 }, prestige: 80 }
];

const NEWS_TEMPLATES = {
  wander: ["Des éclaireurs signalent une armée de {lord} près de {place}.", "Un convoi de {lord} traverse les routes du royaume."],
  rumor: ["À la taverne, on dit que {lord} prépare une grande offensive.", "Une rumeur parle d'un trésor oublié dans les Monts de Fer.", "Le peuple fête la récolte à Lyon.", "Un barde chante tes exploits dans toutes les auberges.", "Des marchands racontent avoir croisé un ogre près de la forêt."]
};

/* ================= TERRITOIRES (futurs serveurs) : 4 royaumes sur une grande carte ================= */
const REGIONS = [
  { id: 0, name: "Royaume de Lyon", ox: 0, oy: 0, col: "#3f86e8" },
  { id: 1, name: "Terres d'Aurore", ox: 2000, oy: 0, col: "#e0a437" },
  { id: 2, name: "Marches du Sud", ox: 0, oy: 1400, col: "#4fae5a" },
  { id: 3, name: "Empire des Cendres", ox: 2000, oy: 1400, col: "#d14b4b" }
];
const regionAt = (x, y) => (x >= 2000 ? 1 : 0) + (y >= 1400 ? 2 : 0);
(function () {
  const base = TERRITORY_SEED.slice(1), r = (() => { let s = 2024; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  const PVN = ["Hameau", "Tour", "Bourg", "Gué", "Val", "Mont", "Clairière", "Moulin", "Pont", "Vigie"], PVS = ["des Écoutes", "du Faucon", "de l'Aube", "des Pins", "du Roi", "Sombre", "d'Argile", "des Cerfs", "du Vent", "de Cendre"];
  const GVN = [["Forteresse d'Aube", "Rempart d'Or", "Bastion Doré", "Citadelle du Soleil"], ["Fort Vert", "Donjon des Sources", "Rocher Sylvestre", "Château des Prairies"], ["Forge Noire", "Bastion de Cendre", "Fort Charbon", "Donjon Écarlate"]];
  const TGN = [["Aurore-la-Grande", "Solaris", "Héliopolis"], ["Verdemer", "Capitale du Sud-Vert", "Sylvanor"], ["Cendrefort", "Nécropole Rouge", "Ignis"]];
  for (const t of TERRITORY_SEED) t.region = 0;
  for (let k = 1; k <= 3; k++) {
    const R = REGIONS[k]; let gi = 0, ti = 0;
    for (const t of base) {
      const x = R.ox + t.x + (r() - 0.5) * 60, y = R.oy + t.y + (r() - 0.5) * 50, mult = 1 + k * 0.28;
      let name = t.name, kind = t.kind;
      if (t.tier === "gva") name = GVN[k - 1][gi++ % 4]; else if (t.tier === "tgv") name = TGN[k - 1][ti++ % 3]; else if (!t.town) name = PVN[Math.floor(r() * PVN.length)] + " " + PVS[Math.floor(r() * PVS.length)];
      else name = "c" + Math.floor(r() * 9e7 + 1e7);
      const id = (t.town ? "c" + Math.floor(r() * 9e7 + 1e7) : t.id + "_r" + k) + (t.town ? "_" + k : "");
      TERRITORY_SEED.push({ ...t, id, name: t.town ? id.split("_")[0] : name, x: Math.round(x), y: Math.round(y), strength: Math.round(t.strength * mult), region: k, level: Math.min(10, t.level + (k > 1 ? 1 : 0)) });
      TERRITORY_OWNERS[id] = t.tier === "tgv" || t.tier === "gva" ? "ai" : t.town ? "rival" : "neutral";
    }
  }
  for (const t of TERRITORY_SEED) t.region = regionAt(t.x, t.y);
})();
/* le capital du joueur peut être placé dans n'importe quel territoire */
function placeCapital(region) { const R = REGIONS[region] || REGIONS[0], c = TERRITORY_SEED[0]; c.x = R.ox + 1000; c.y = R.oy + 700; c.region = R.id; }

/* ================= SETS D'ÉQUIPEMENT : 6 pièces (arme, armure, casque, bouclier, bottes, relique) ================= */
const SETS = [
  { id: "aventurier", name: "Panoplie de l'Aventurier", icon: "🎒", stars: 1, forge: 1, theme: "Équipement de départ", pieces: ["Épée d'écuyer", "Gilet matelassé", "Calot de fer", "Rondache", "Souliers cloutés", "Médaille de recrue"], b6: { effect: "roar", params: { atk: 1.12, rounds: 3 }, name: "Élan de l'Aventurier", icon: "🎒", desc: "Cri de guerre : +12 % d'attaque pendant 3 rounds." } },
  { id: "legionnaire", name: "Légion de Fer", icon: "🛡️", stars: 2, forge: 2, theme: "Défense solide", pieces: ["Glaive de légion", "Cuirasse de légion", "Casque de légion", "Scutum", "Jambières de fer", "Aigle de bronze"], b6: { effect: "shield", params: { taken: 0.9 }, name: "Formation Tortue", icon: "🐢", desc: "Passif : -10 % de dégâts subis." } },
  { id: "croise", name: "Armure du Croisé", icon: "✝️", stars: 3, forge: 3, theme: "Attaque équilibrée", pieces: ["Épée sainte", "Cotte du Croisé", "Heaume à croix", "Écu à croix", "Bottes de pèlerin", "Reliquaire"], b6: { effect: "roar", params: { atk: 1.3, rounds: 3 }, name: "Croisade", icon: "✝️", desc: "+30 % d'attaque pendant 3 rounds." } },
  { id: "chevauchee", name: "Chevauchée Royale", icon: "🐎", stars: 3, forge: 3, theme: "Cavalerie", pieces: ["Lance de joute", "Barde de cuir", "Cimier plumé", "Targe de cavalier", "Éperons d'argent", "Fanion royal"], b6: { effect: "charge", params: { mul: 2.2 }, name: "Charge Royale", icon: "🐎", desc: "Cavaliers ×2,2 de dégâts pendant 3 rounds." } },
  { id: "gardien", name: "Rempart du Gardien", icon: "🏯", stars: 4, forge: 5, theme: "Défense & soin", pieces: ["Marteau du Gardien", "Plastron du Rempart", "Heaume du Rempart", "Grand Pavois", "Solerets du Rempart", "Sceau du Gardien"], b6: { effect: "veil", params: { immune: 2, heal: 0.3 }, name: "Mur Vivant", icon: "🏯", desc: "Immunité 2 rounds et soigne 30 % des pertes." } },
  { id: "lune", name: "Chasseur de Lune", icon: "🌙", stars: 4, forge: 5, theme: "Archers & balistes", pieces: ["Arc de lune", "Veste d'ombre", "Capuche lunaire", "Brassard d'archer", "Bottes silencieuses", "Carquois d'argent"], b6: { effect: "volley", params: { mul: 2.6 }, name: "Pluie d'Étoiles", icon: "🌙", desc: "Archers et balistes ×2,6 pendant 3 rounds." } },
  { id: "dragon", name: "Écailles de Dragon", icon: "🐉", stars: 4, forge: 5, theme: "Brûlure & rage", pieces: ["Croc de dragon", "Écailles de dragon", "Casque cornu", "Bouclier-écaille", "Griffes de dragon", "Cœur de braise"], b6: { effect: "burn", params: { atk: 1.35, pct: 0.05 }, name: "Souffle de Dragon", icon: "🐉", desc: "+35 % d'attaque, l'ennemi brûle (-5 % par round)." } },
  { id: "tempete", name: "Tempête Astrale", icon: "☄️", stars: 5, forge: 7, theme: "Magie", pieces: ["Bâton astral", "Robe d'étoiles", "Diadème astral", "Grimoire-bouclier", "Sandales célestes", "Orbe astral"], b6: { effect: "meteor", params: {}, name: "Pluie de Météores", icon: "☄️", desc: "Frappe toute l'armée ennemie (-8 % de chaque unité)." } },
  { id: "contredestin", name: "Contre-Destin", icon: "🪞", stars: 5, forge: 7, theme: "Contre-attaque / inversion", pieces: ["Lame-Miroir", "Cuirasse-Miroir", "Heaume-Miroir", "Bouclier du Contre", "Bottes du Reflet", "Éclat du Contre"], b6: { effect: "counter", params: { atk: 3, rounds: 5, immune: 3 }, name: "Contre-Attaque", icon: "🪞", desc: "Inverse les rôles 5 rounds : +200 % d'attaque, immunité 3 rounds." } },
  { id: "renversement", name: "Renversement du Destin", icon: "🌀", stars: 5, forge: 7, theme: "Inversion des rôles", pieces: ["Épée du Destin", "Manteau du Destin", "Couronne du Destin", "Égide du Destin", "Bottes du Destin", "Sceau du Destin"], b6: { effect: "swap", params: { atk: 4, rounds: 5, immune: 3 }, name: "Renversement du Destin", icon: "🌀", desc: "L'attaquant devient défenseur (et inversement) 5 rounds : +300 % d'attaque, immunité 3 rounds." } },
  { id: "faille", name: "Faille Temporelle", icon: "⏳", stars: 5, forge: 7, theme: "Résurrection", pieces: ["Faux du Temps", "Armure Chronos", "Casque Chronos", "Bouclier Horloge", "Bottes Sablier", "Médaillon Temporel"], b6: { effect: "time_rift", params: { revive: 1, atk: 4, rounds: 2, immune: 2 }, name: "Faille Temporelle", icon: "⏳", desc: "Faille temporelle : si l'armée est anéantie, TOUTE l'armée renaît intacte, +300 % d'attaque et immortelle pendant 2 rounds (une fois par bataille)." } },
  { id: "conquerant", name: "Roi Conquérant", icon: "👑", stars: 5, forge: 7, theme: "Domination & commandement", pieces: ["Épée de souveraineté", "Armure du roi conquérant", "Couronne du conquérant", "Bouclier du suzerain", "Bottes du conquérant", "Médaillon de domination"], b6: { effect: "domination", params: { atk: 1.7, rounds: 4, taken: 0.8 }, name: "Domination royale", icon: "👑", desc: "+70 % d'attaque pendant 4 rounds et −20 % de dégâts subis." } },
  { id: "immortel", name: "Immortel", icon: "♾️", stars: 5, forge: 7, theme: "Résistance & survie", pieces: ["Épée éternelle", "Armure de l'immortel", "Casque de l'immortel", "Égide éternelle", "Bottes de régénération", "Médaillon de vie éternelle"], b6: { effect: "time_rift", params: { revive: 1, atk: 4, rounds: 2, immune: 2 }, name: "Résurrection immortelle", icon: "♾️", desc: "Faille temporelle : si l'armée est anéantie, TOUTE l'armée renaît intacte, +300 % d'attaque et immortelle pendant 2 rounds (une fois par bataille)." } },
  { id: "berserker", name: "Berserker", icon: "🪓", stars: 5, forge: 7, theme: "Rage & destruction", pieces: ["Hache du carnage", "Armure du berserker", "Casque de rage", "Bouclier fracassé", "Bottes de fureur", "Médaillon de rage"], b6: { effect: "rage", params: { max: 3 }, name: "Rage absolue", icon: "🪓", desc: "Plus l'armée est blessée, plus l'attaque monte (jusqu'à ×4)." } },
  { id: "assassin", name: "Assassin", icon: "🗡️", stars: 5, forge: 7, theme: "Furtivité & élimination", pieces: ["Lame de l'assassin", "Armure des ombres", "Masque de l'ombre", "Targe d'ombre", "Bottes silencieuses", "Médaillon de l'assassin"], b6: { effect: "execute", params: { pct: 0.45, immune: 1 }, name: "Exécution silencieuse", icon: "🗡️", desc: "Invulnérable 1 round et frappe l'escouade ennemie la plus forte (−45 %)." } },
];
const SET_SLOTS = ["weapon", "armor", "helmet", "shield", "boots", "relic"], SET_ICONS = { weapon: "⚔️", armor: "🥋", helmet: "⛑️", shield: "🛡️", boots: "👢", relic: "🔮" };
(function () {
  const A = [0, 5, 12, 22, 34, 48], D = [0, 6, 14, 24, 36, 50];
  for (const s of SETS) {
    const a = A[s.stars], d = D[s.stars], bias = { dragon: [1.15, 0.9], gardien: [0.8, 1.25], lune: [1.1, 0.9], tempete: [1.15, 0.9], legionnaire: [0.85, 1.2] }[s.id] || [1, 1];
    s.b2 = { def: Math.round(d * 0.5 * bias[1]) }; s.b4 = { atk: Math.round(a * 0.6 * bias[0]), def: Math.round(d * 0.5 * bias[1]) };
    s.pieceIds = [];
    SET_SLOTS.forEach((slot, i) => {
      const st = slot === "weapon" ? { atk: a } : slot === "armor" ? { def: d } : slot === "helmet" ? { atk: Math.round(a * 0.35), def: Math.round(d * 0.4) } : slot === "shield" ? { def: Math.round(d * 0.8) } : slot === "boots" ? { atk: Math.round(a * 0.3), def: Math.round(d * 0.3) } : { atk: Math.round(a * 0.4), def: Math.round(d * 0.4) };
      if (st.atk) st.atk = Math.round(st.atk * bias[0]); if (st.def) st.def = Math.round(st.def * bias[1]);
      const k = s.stars, cost = { iron: 40 * k * k, gold: 60 * k * (k - 0.5) }; if (k === 4) cost.gem = 3; if (k === 5) cost.gem = 10;
      const id = `${s.id}_${slot}`; s.pieceIds.push(id);
      EQUIPMENTS.push({ id, name: s.pieces[i], icon: i === 0 ? ({ dragon: "🐲", lune: "🏹", tempete: "🪄", chevauchee: "🔱", faille: "🔪" }[s.id] || "⚔️") : SET_ICONS[slot], slot, stars: k, stats: st, cost, forge: s.forge, set: s.id, desc: `Pièce du set « ${s.name} ».` });
    });
  }
})();
const setData = id => SETS.find(s => s.id === id);
function setBonusLines(s) { const f = o => Object.entries(o).map(([k, v]) => (k === "atk" ? "⚔️ +" : "🛡️ +") + v).join(" "); return [[2, f(s.b2)], [4, f(s.b4)], [6, `${s.b6.icon} ${s.b6.name} — ${s.b6.desc}`]]; }

/* ================= MARCHANDS IA ================= */
const MERCHANTS = [
  { name: "Gaspard le Drapier", icon: "🧔" }, { name: "Dame Perrine", icon: "👩‍🌾" }, { name: "Ibrahim de Tyr", icon: "🧕" }, { name: "Maître Orlando", icon: "👨‍🍳" },
  { name: "Frère Anselme", icon: "🧙‍♂️" }, { name: "Nadia la Caravanière", icon: "👩‍🦰" }, { name: "Le Baron Colporteur", icon: "🤵" }, { name: "Yaw l'Ashanti", icon: "👳" }
];
