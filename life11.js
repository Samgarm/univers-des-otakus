/* Le Cercle — life11 : Pouvoir et carrière (hub), salaire du maire, conseillers, équipe, candidature libre */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
/* 1 mois de jeu = 2 jours ; 1 an = 24 jours ; mandat = 5 ans = 120 jours */
const PAYDAY=l=>l.day%2===0;
const SAL_MAIRE=3000000;
/* ===== Chances d'élection : défi contre le maire en place, ou réélection ===== */
const _wp=window.winP;window.winP=function(){const v=vrNew(),l=L(),hp=VIL.happy(v);
 if(v.bilan&&v.lastApproval!=null&&v.mayor==='npc'&&v.bilan.day>=l.day-12)return _wp();
 const staff=(S.staff||{}).secretaire?.06:0;return Math.max(.08,Math.min(.9,.45*(l.rep-25)/75+.45*(70-hp)/70+.1+staff))};
/* ===== Conseillers ===== */
const ROLES=[['finance','💼 Finances','+4 % de revenus par niveau'],['sante','🏥 Santé','+1,5 bonheur par niveau'],['secu','🛡️ Sécurité','+1,2 bonheur par niveau'],['edu','🎓 Éducation','Population en hausse'],['travaux','🏗️ Travaux publics','+2 000 F/jour au trésor par niveau'],['culture','🎭 Culture','+1 bonheur et fêtes plus fortes']];
const NM=['Kouassi','Koffi','Yao','Konan','Traoré','Koné','Ouattara','Bamba','Diabaté','N’Guessan','Aka','Tano'],PN=['Awa','Mariam','Fanta','Adjoua','Aya','Amani','Jean','Paul','Serge','Ibrahim','Moussa','Désiré'];
const V=()=>{const r=vrNew();r.cons=r.cons||{};r.cand=r.cand||{};return r};
function cands(role){const r=V();if(!r.cand[role]||r.cand[role].day!==L().day){r.cand[role]={day:L().day,l:[0,1,2].map(()=>{const sk=1+Math.floor(Math.random()*5);return{n:pk(PN)+' '+pk(NM),sk,sal:100000*sk}})}}return r.cand[role].l}
EXT.ov.conseil=function(){const v=vS(),r=V(),l=L();
 setOv(page('🧑🏾‍💼 Conseil du maire','Payés par le Trésor, tous les mois (2 jours)',`<p class="note">Nomme des conseillers compétents : chacun renforce un domaine de ton village. Leur salaire est payé par le Trésor du village (pas par ta poche) ; si le trésor est vide, les arriérés s’accumulent. Un bon choix améliore le village, un mauvais choix te coûte cher.</p>`+ROLES.map(R=>{const c=r.cons[R[0]];return `<h3>${R[1]}</h3>`+(c?`<div class="ctl"><span><b>${esc(c.n)}</b> · niveau ${c.sk}/5<br><small>${R[2]} · ${F_(Math.round(c.sal/10))}/mois · payé par le Trésor</small></span><div><button class="ghost" data-act="cns" data-k="fire" data-r="${R[0]}">Renvoyer</button></div></div>`:v.me?cands(R[0]).map((x,i)=>`<div class="ctl"><span><b>${esc(x.n)}</b> · niveau ${x.sk}/5<br><small>${F_(Math.round(x.sal/10))}/mois · payé par le Trésor</small></span><div><button data-act="cns" data-k="hire" data-r="${R[0]}" data-i="${i}">Nommer</button></div></div>`).join(''):'<p class="note">Seul le maire nomme des conseillers.</p>')}).join('')))};
EXT.act.cns=a=>{const r=V(),k=a.dataset.k,ro=a.dataset.r;if(k==='fire'){delete r.cons[ro]}else{const x=cands(ro)[+a.dataset.i];if(!x||!vS().me)return;r.cons[ro]=x;delete r.cand[ro];toast('🧑🏾‍💼 '+x.n+' nommé·e conseiller')}save();renderOv()};
const lv=k=>((V().cons[k])||{}).sk||0;
const _h=VIL.happy;VIL.happy=function(v){return Math.max(0,Math.min(100,Math.round(_h(v)+1.5*lv('sante')+1.2*lv('secu')+1*lv('culture'))))};
const _r=VIL.rev;VIL.rev=function(v){const r=_r(v),f=1+.04*lv('finance');r.imp=Math.round(r.imp*f);r.tva=Math.round(r.tva*f);r.net=Math.round(r.net*f)+2000*lv('travaux');r.hp=VIL.happy(v);return r};
/* ===== Équipe personnelle : embaucher ===== */
const STAFF=[['chauffeur','🚘 Chauffeur','+2 moral par jour',120000],['garde','🕶️ Garde du corps','Réputation +0,4/jour',150000],['secretaire','📋 Secrétaire','Meilleures chances aux élections',100000],['cuisiniere','👩🏾‍🍳 Cuisinière','Santé et faim améliorées chaque jour',80000],['jardinier','🌿 Jardinier','+1 moral par jour',60000],['comptable','🧮 Comptable','+3 % sur les prélèvements de ton trésor',200000]];
const ST=()=>S.staff=S.staff||{};
EXT.ov.equipe=function(){const s=ST(),l=L();
 setOv(page('👥 Mon équipe','Embauche des gens du village',`<p class="note">Embauche des personnes pour t’aider. Tant que tu es maire, ton cabinet est payé par le Trésor (pas par toi). Sinon, c’est toi qui paies : sans argent, elles partent.</p>`+STAFF.map(x=>{const on=s[x[0]];return `<div class="ctl"><span>${x[1]}${on?' · <b>'+esc(on.n)+'</b>':''}<br><small>${x[2]} · ${F_(vS().me?Math.round(x[3]/10):x[3])}/mois${vS().me?' · cabinet payé par le Trésor':''}</small></span><div>${on?`<button class="ghost" data-act="stf" data-k="fire" data-r="${x[0]}">Licencier</button>`:`<button data-act="stf" data-k="hire" data-r="${x[0]}" ${vS().me||l.cash>=x[3]?'':'disabled'}>Embaucher</button>`}</div></div>`}).join('')))};
EXT.act.stf=a=>{const s=ST(),r=a.dataset.r,x=STAFF.find(y=>y[0]===r);if(a.dataset.k==='fire')delete s[r];else{if(!vS().me&&L().cash<x[3])return;s[r]={n:pk(PN)+' '+pk(NM)};toast('👥 '+s[r].n+' embauché·e')}save();renderOv()};
/* ===== Hub : Pouvoir et carrière ===== */
EXT.ov.gov=function(){const v=vS(),l=L(),r=V(),mayor=v.me,j=JOBS[l.job],left=Math.max(0,120-(v.term||0)),hp=VIL.happy(v);
 const chances=Math.round(winP()*100),nc=Object.keys(r.cons).length,ns=Object.keys(ST()).length;
 const tile=(i,t,s,d)=>`<button class="gtile" data-act="dom" data-d="${d}"><i>${i}</i><b>${t}</b><small>${s}</small></button>`;
 setOv(page('🏛️ Pouvoir et carrière',mayor?'Maire de '+esc(v.name):'Citoyen de '+esc(v.name),`
 <div class="hero ${mayor?'gold':''}"><div class="hi">${mayor?'👑':'💼'}</div><div><b>${mayor?'Maire de '+esc(v.name):(j?j[0]:'Sans emploi')}</b><small>${mayor?'Tu ne travailles plus : tu diriges. Traitement : '+F_(Math.round(SAL_MAIRE*(.6+(window.approvalNow?approvalNow():60)/150)))+' par jour (versé par l’État)':j?'Salaire de base : '+F_(j[1])+' / jour':'Choisis un métier dans « Ma vie »'}</small></div></div>
 ${mayor?`<div class="kpis"><div><small>Mandat restant</small><b>${left} j</b></div><div><small>Bonheur</small><b>${hp} %</b></div><div><small>Trésor</small><b>${F_(v.treasury)}</b></div></div>`:`<div class="kpis"><div><small>Maire actuel</small><b>${esc(v.mayor==='npc'?'PNJ':v.mayor)}</b></div><div><small>Bonheur village</small><b>${hp} %</b></div><div><small>Tes chances</small><b>${chances} %</b></div></div>`}
 ${mayor?'':`<button class="cta" style="width:100%;margin:8px 0" data-act="L" data-k="elect">🗳️ Poser ma candidature maintenant (5 000 F)</button><p class="note">Tu peux te présenter à tout moment contre le maire en place. Plus le village est mécontent et plus ta réputation est bonne, plus tu as de chances.</p>`}
 <div class="gtiles">${tile('🗺️','Mon village','Carte et constructions','vil')}${tile('📣','Opinion publique','Critiques du maire','opinion')}${tile('📊','Bilan de mandat','Réélection','bilan')}${tile('🚓','Police','Sécurité','police')}${tile('🧑🏾‍💼','Conseil '+(nc?'('+nc+')':''),'Nommer des conseillers','conseil')}${tile('👥','Mon équipe '+(ns?'('+ns+')':''),'Embaucher des gens','equipe')}${tile('💎','Patrimoine','Rang social et biens','patri')}${tile('📒','Budget du village','Recettes, salaires publics','budget')}${tile('🤝','Obligations','Famille, dons, affaires','obl')}${tile('🧰','Ma vie et mon métier','Salaire, besoins','life')}${tile('🚗','Garage et formations','Voiture, diplômes','garage')}${tile('⚙️','Réglages du village','Impôts, loyers','vrp')}</div>`))};
/* ===== Paie : traitement du maire chaque jour (État) ; salaires publics payés par le Trésor tous les 2 jours ===== */
const salOf=x=>Math.round(x/10);
window.staffCost=()=>{let d=0;for(const k in ST())d+=salOf((STAFF.find(x=>x[0]===k)||[0,0,0,0])[3]);return d};
const _l=lifeDay;lifeDay=function(){_l();const l=L(),v=vS(),out=l.last||[],r=V();
 if(v.me){const A=(window.approvalNow?approvalNow():60),sal=Math.round(SAL_MAIRE*(.6+A/150));cash(sal,'Traitement du maire');out.push('👑 Traitement du maire (État) : +'+F_(sal))}
 else r.cons={};
 if(PAYDAY(l)){
  if(v.me){let dep=0;for(const k in r.cons)dep+=salOf(r.cons[k].sal);dep+=staffCost();const due=dep+(r.arr||0);
   if(due>0){const paid=Math.min(due,Math.max(0,Math.round(v.treasury)));if(paid>0)vPay(-paid);r.arr=due-paid;
    out.push('🏛️ Salaires publics payés par le Trésor : −'+F_(paid)+(r.arr?' (⚠️ arriérés '+F_(r.arr)+')':''));
    if(r.arr>dep*3&&dep>0){r.cons={};const s0=ST();for(const k in s0)delete s0[k];r.arr=0;out.push('✊ Grève : conseillers et cabinet démissionnent faute de salaires.');if(window.news)news('✊','Grève des agents de '+v.name+' : salaires impayés.',{me:1,pub:1})}}}
  else{let dep=0;for(const k in ST())dep+=(STAFF.find(x=>x[0]===k)||[0,0,0,0])[3];
   if(dep){if(l.cash>=dep){cash(-dep,'Salaires de ton équipe');out.push('👥 Salaires de ton équipe : −'+F_(dep))}else{const s=ST();for(const k in s)delete s[k];out.push('⚠️ Tu n’as pas pu payer ton équipe : tous partent.')}}}}
 const s=ST();if(s.chauffeur)l.mo=Math.min(100,l.mo+2);if(s.jardinier)l.mo=Math.min(100,l.mo+1);if(s.garde)l.rep=Math.min(100,l.rep+.4);if(s.cuisiniere){l.hp=Math.min(100,l.hp+2);l.sat=Math.min(100,l.sat+6)}
 const e=lv('edu');if(e){V().popx=(V().popx||0)+Math.round(e*.6)}
 l.last=out;save();if(typeof rr==='function')rr()};
})();
