/* Le Cercle — life12 : niveaux sociaux et patrimoine (achats selon ton rang, via ton agent d'affaires) */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
const TIERS=[['Modeste','🌱',0],['Aisé·e','🏠',500000],['Notable','🎩',3000000],['Riche','💎',15000000],['Élite','👑',60000000]];
const CAT=[
 ['terrain','🌍 Terrain constructible','Prend de la valeur chaque jour',1,800000,0,0,0,1],
 ['maison','🏡 Maison de ville','Loyers réguliers',1,2500000,15000,1000,1,2],
 ['montre','⌚ Montre de luxe','Prestige',2,1500000,0,0,2,3],
 ['villa','🏖️ Villa',' Loyers + prestige',2,8000000,40000,5000,3,4],
 ['immeuble','🏢 Immeuble locatif','Gros loyers',2,18000000,120000,10000,2,2],
 ['plantation','🌴 Plantation de cacao','Récoltes régulières',2,12000000,90000,12000,2,2],
 ['domaine','🏰 Domaine de luxe','Loyers et grand prestige',3,45000000,260000,20000,6,5],
 ['yacht','🛥️ Yacht','Prestige et détente (entretien élevé)',3,80000000,0,40000,8,6],
 ['hotel','🏨 Hôtel privé','Revenus importants',3,120000000,700000,80000,5,3],
 ['jet','✈️ Jet privé','Statut absolu',4,400000000,0,150000,12,8],
 ['ile','🏝️ Île privée','Le paradis pour toi',4,900000000,0,200000,20,10],
 ['palais','🏯 Palais','Revenus et gloire',4,1500000000,2500000,300000,25,10],
 ['boutique','🏪 Boutique de quartier','Petit revenu régulier',1,1200000,7000,1500,1,1],
 ['taxi','🚕 Flotte de 3 taxis','Revenus journaliers',1,3500000,22000,4000,1,1],
 ['radio','📻 Radio locale','Influence et publicité',2,25000000,130000,25000,4,2],
 ['fondation','🕊️ Fondation caritative','Très grosse réputation',2,30000000,0,40000,12,6],
 ['ecolep','🏫 École privée','Revenus et prestige',2,40000000,220000,60000,6,3],
 ['clinique','🏥 Clinique privée','Revenus solides',3,90000000,600000,180000,8,3],
 ['foot','⚽ Club de football','Gloire populaire',3,150000000,400000,250000,15,8],
 ['export','🚢 Société d’export de cacao','Gros revenus, risques de marché',3,220000000,1500000,350000,6,2],
 ['tv','📺 Chaîne de télévision','Influence nationale',4,600000000,4000000,800000,14,4],
 ['banque','🏦 Banque privée','Revenus massifs',4,800000000,6000000,900000,10,3]];
const PT=()=>S.patri=S.patri||{own:{},seed:0,offers:[]};
function worth(){const l=L(),p=PT();let w=l.cash+(l.sav||0)-(l.loan||0);for(const k in p.own){const c=CAT.find(x=>x[0]===k);if(c)w+=Math.round(c[4]*(p.own[k].v||1))}return w}
function tier(){const l=L(),w=worth();let t=0;TIERS.forEach((x,i)=>{if(w>=x[2])t=i});if(vS().me)t=Math.max(t,2);if((S.nation&&S.nation.president))t=4;return t}
window.socialTier=tier;window.netWorth=worth;
function offers(){const p=PT(),l=L();if(!p.offers.length||l.day-p.seed>=7){p.seed=l.day;const t=tier(),pool=CAT.filter(c=>c[3]<=t+1).sort(()=>Math.random()-.5).slice(0,5);p.offers=pool.map(c=>[c[0],Math.round(.9+Math.random()*.25)*1+0])}return p.offers}
EXT.ov.patri=function(){const p=PT(),l=L(),t=tier(),T=TIERS[t],nx=TIERS[t+1],w=worth();
 const own=Object.keys(p.own).map(k=>{const c=CAT.find(x=>x[0]===k);return `<div class="ctl"><span>${c[1]}<br><small>${c[5]?'+'+F_(c[5])+'/jour':'Prestige'}${c[6]?' · entretien '+F_(c[6])+'/jour':''} · valeur ${F_(Math.round(c[4]*(p.own[k].v||1)))}</small></span><div><button class="ghost" data-act="pat" data-k="sell" data-v="${k}">Vendre</button></div></div>`}).join('')||'<p class="note">Tu ne possèdes encore aucun bien.</p>';
 const sh=CAT.map(c=>{const owned=!!p.own[c[0]],ok=t>=c[3],price=c[4];return `<div class="ctl"><span>${c[1]}<br><small>${ok?F_(price)+' · '+c[2]:'🔒 Réservé au rang '+TIERS[c[3]][0]}</small></span><div>${owned?'<b>✔</b>':ok?`<button data-act="pat" data-k="buy" data-v="${c[0]}" ${l.cash>=price?'':'disabled'}>Acheter</button>`:''}</div></div>`}).join('');
 setOv(page('💎 Patrimoine et rang social','Ton agent d’affaires',`<div class="hero gold"><div class="hi">${T[1]}</div><div><b>Rang : ${T[0]}</b><small>Fortune : ${F_(w)}${nx?' · prochain rang : '+nx[0]+' à '+F_(nx[2]):''}</small></div></div>
 <p class="note">Ton agent n’achète que ce qui correspond à ton rang. Monte en fortune, en réputation et en pouvoir pour débloquer des biens plus prestigieux. Les biens rapportent des revenus ou du prestige, mais coûtent de l’entretien.</p><h3>Mes biens</h3>${own}<h3>Catalogue de l’agent</h3>${sh}`))};
EXT.act.pat=a=>{const p=PT(),k=a.dataset.v,c=CAT.find(x=>x[0]===k),l=L();if(!c)return;
 if(a.dataset.k==='buy'){if(tier()<c[3]||l.cash<c[4]||p.own[k])return;cash(-c[4],c[1].replace(/^\S+\s/,''));p.own[k]={v:1,day:l.day};l.rep=Math.min(100,l.rep+c[7]);l.mo=Math.min(100,l.mo+Math.min(15,c[7]));remember('💎','Achat : '+c[1]);addXp(10+c[3]*10);toast('💎 '+c[1]+' acquis !',3500);if(c[4]>=40000000&&window.news)news('💎',S.me.name+' vient d’acquérir : '+c[1].replace(/^\S+\s/,'')+'.',{me:1,pub:1});if(window.confetti)confetti()}
 else if(a.dataset.k==='sell'&&p.own[k]){cash(Math.round(c[4]*(p.own[k].v||1)*.85),'Vente de '+c[1]);delete p.own[k];toast('Bien vendu (−15 % de frais)')}
 save();renderOv()};
const _l=lifeDay;lifeDay=function(){_l();const l=L(),p=PT(),out=l.last||[];let inc=0,up=0;
 for(const k in p.own){const c=CAT.find(x=>x[0]===k);if(!c)continue;inc+=c[5];up+=c[6];if(k==='terrain')p.own[k].v=Math.min(4,(p.own[k].v||1)*1.003);if(k==='plantation'&&Math.random()<.05){inc-=c[5]*2;out.push('🌧️ Mauvaise récolte à la plantation')}}
 if(inc||up){cash(inc-up,'Patrimoine');if(inc)out.push('💎 Revenus de ton patrimoine : +'+F_(inc)+(up?' (entretien −'+F_(up)+')':''))}
 const pr=PT().own;if(pr.yacht||pr.jet||pr.ile)l.mo=Math.min(100,l.mo+1);
 l.last=out;save();if(typeof rr==='function')rr()};
/* les véhicules suivent le rang social */
const NEED={occ:0,seda:1,suv:2,lux:3};const _vb=EXT.act.vbuy;EXT.act.vbuy=function(a){const k=a.dataset.k;if(NEED[k]!==undefined&&tier()<NEED[k])return toast('Réservé au rang '+TIERS[NEED[k]][0]);return _vb(a)};
})();
