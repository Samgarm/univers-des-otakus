/* Le Cercle — life7 : boutique d'avatars, missions du maître du jeu, histoires, vie au pays, tontine */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
const msgsMe=()=>Object.values(S.chats||{}).reduce((a,c)=>a+c.filter(m=>m.f==='me').length,0);
const wsum=()=>{const v=vS();return Object.values(v.works||{}).reduce((a,b)=>a+(+b||0),0)};
const citMsgs=()=>{const r=S.vr&&S.vr.cch||{};return Object.values(r).reduce((a,c)=>a+c.filter(m=>m.me).length,0)};
/* ===== Boutique d'avatars ===== */
const OUT=[['🙂','Classique',0],['😎','Lunettes de soleil',3000],['🤠','Cow-boy',5000],['🥳','Fêtard',8000],['😇','Ange',12000],['🦁','Lion',30000],['🐘','Éléphant d’Or',60000],['👑','Couronne',150000]];
const FRM=[['','Aucun',0],['gold','Cadre doré',10000],['neon','Néon',25000],['rainbow','Arc-en-ciel',20000],['fire','Flammes',40000]];
const TIT=[['','Aucun',()=>1,''],['Maire','Maire',()=>S.vr&&S.vr.mayor==='me'||vS().me,'Deviens maire'],['Patron','Patron·ne',()=>!!S.b2,'Ouvre une entreprise'],['Millionnaire','Millionnaire',()=>L().cash>=1e6||(L().earned||0)>=1e6,'Gagne 1 000 000 F'],['Marié(e)','Marié(e)',()=>S.cp&&S.cp.stage==='marie','Marie-toi'],['Cœur d’or','Cœur d’or',()=>Object.values((S.vr&&S.vr.cl)||{}).reduce((a,b)=>a+b,0)>=10,'Aide les habitants'],['Lettré','Lettré·e',()=>lvl()>=5,'Atteins le niveau 5']];
const AV=()=>{S.av=S.av||{own:{},eq:{o:'🙂',f:'',t:''}};return S.av};
window.myAv=function(cls){const a=AV().eq;return `<div class="av ${cls||''} fr-${a.f||'none'}" style="--h:270">${a.o}</div>`};
const _vH=vHome;vHome=window.vHome=function(){let h=_vH();const a=AV().eq;return h.replace(/<div class="greet"><div>/,'<div class="greet"><div style="display:flex;gap:10px;align-items:center"><button data-act="dom" data-d="avshop" style="background:none;border:0;padding:0">'+myAv('')+'</button><div>').replace(/(<b>[^<]*👋<\/b>)<\/div>/,(m,x)=>x+(a.t?'<small style="display:block;color:#fbbf24">'+esc(a.t)+'</small>':'')+'</div></div>')};
EXT.ov.avshop=function(){const A=AV(),l=L(),it=(g,k,list)=>list.map(x=>{const id=g+':'+x[0],own=x[2]===0||A.own[id];const on=A.eq[k]===x[0];return `<div class="ctl"><span>${g==='o'?x[0]+' ':''}${x[1]}<br><small>${own?'Possédé':F_(x[2])}</small></span><div>${on?'<b>✔ Équipé</b>':own?`<button data-act="avq" data-g="${g}" data-v="${esc(x[0])}">Équiper</button>`:`<button data-act="avb" data-g="${g}" data-v="${esc(x[0])}" ${l.cash>=x[2]?'':'disabled'}>Acheter</button>`}</div></div>`}).join('');
 const tt=TIT.map(x=>{const ok=x[2]();const on=A.eq.t===x[0];return `<div class="ctl"><span>${x[1]}<br><small>${ok?'Débloqué':x[3]}</small></span><div>${on?'<b>✔</b>':ok?`<button data-act="avq" data-g="t" data-v="${esc(x[0])}">Choisir</button>`:'🔒'}</div></div>`}).join('');
 setOv(page('👗 Boutique d’avatars','Portefeuille : '+F_(l.cash),`<div style="display:grid;place-items:center;padding:14px"><div style="font-size:64px">${myAv('xl')}</div><b>${esc(S.me.name)}</b>${A.eq.t?`<small style="color:#fbbf24">${esc(A.eq.t)}</small>`:''}</div><h3>Tenues</h3>${it('o','o',OUT)}<h3>Cadres</h3>${it('f','f',FRM)}<h3>Titres</h3>${tt}`))};
EXT.act.avb=a=>{const A=AV(),g=a.dataset.g,v=a.dataset.v,list=g==='o'?OUT:FRM,x=list.find(y=>y[0]===v);if(!x||L().cash<x[2])return;cash(-x[2],'Avatar : '+x[1]);A.own[g+':'+v]=1;A.eq[g]=v;toast('✨ '+x[1]+' acheté');if(window.confetti)confetti();save();renderOv()};
EXT.act.avq=a=>{AV().eq[a.dataset.g]=a.dataset.v;save();renderOv()};
/* ===== Missions du maître du jeu ===== */
const FLV=['Le maître du jeu t’a préparé des défis pour aujourd’hui 🎲','La journée s’annonce pleine de possibilités, à toi de jouer !','Des opportunités t’attendent au village. Saisis-les !','Aujourd’hui, montre de quoi tu es capable 💪'];
function gmGen(){const l=L(),mayor=vS().me,G=S.gm={day:l.day,q:[],intro:FLV[l.day%FLV.length]};
 G.q.push({id:'chat',t:'Envoie 5 messages à tes amis',goal:5,base:msgsMe(),rew:1500,xp:10});
 G.q.push({id:'earn',t:'Gagne 5 000 F',goal:5000,base:l.earned||0,rew:2500,xp:15});
 G.q.push(mayor?{id:'build',t:'Construis ou améliore un bâtiment du village',goal:1,base:wsum(),rew:6000,xp:20}:{id:'cit',t:'Parle à 2 habitants du village',goal:2,base:citMsgs(),rew:2000,xp:15});
 if(S.cp&&S.partner)G.q.push({id:'love',t:'Verse de l’argent dans la caisse commune',goal:1,base:S.cp.joint||0,rew:2000,xp:10})}
function gmProg(q){const l=L();return Math.max(0,Math.min(q.goal,q.id==='chat'?msgsMe()-q.base:q.id==='earn'?(l.earned||0)-q.base:q.id==='build'?wsum()-q.base:q.id==='cit'?citMsgs()-q.base:q.id==='love'?((S.cp&&S.cp.joint)||0)>q.base?1:0:0))}
EXT.ov.gm=function(){if(!S.gm||S.gm.day!==L().day)gmGen();const G=S.gm,done=G.q.filter(q=>q.done).length;
 setOv(page('🎲 Missions du jour',done+'/'+G.q.length+' accomplies',`<p class="note">${esc(G.intro)}</p>`+G.q.map(q=>{const p=gmProg(q),ok=p>=q.goal;return `<div class="ctl"><span>${esc(q.t)}<br><small>${p}/${q.goal} · récompense ${F_(q.rew)} + ${q.xp} XP</small><i class="gauge"><i style="width:${Math.round(p/q.goal*100)}%;background:#8b5cf6"></i></i></span><div>${q.done?'<b>✔</b>':`<button data-act="gmc" data-id="${q.id}" ${ok?'':'disabled'}>Récupérer</button>`}</div></div>`}).join('')+(done===G.q.length?'<p class="note">🏆 Toutes les missions sont faites ! Reviens demain.</p>':'')))};
EXT.act.gmc=a=>{const q=(S.gm&&S.gm.q||[]).find(x=>x.id===a.dataset.id);if(!q||q.done||gmProg(q)<q.goal)return;q.done=1;cash(q.rew,'Mission : '+q.t);addXp(q.xp);toast('🎲 Mission accomplie ! +'+F_(q.rew),3500);if(S.gm.q.every(x=>x.done)&&window.confetti)confetti();save();renderOv()};
/* ===== Histoires à épisodes ===== */
const ST={abj:{n:'Premier jour à Abidjan',e:'🌆',s:'a1',N:{
 a1:{t:'Tu descends du car à la gare d’Adjamé, valise à la main, un peu perdu(e) dans le bruit. Un jeune propose de porter ta valise pour 1 000 F.',o:[['Accepter son aide','a2',{c:-1000}],['Refuser poliment et demander ton chemin à une dame','a3',{r:1}],['Marcher seul(e) avec ta valise','a2b',{m:-2}]]},
 a2:{t:'Il t’accompagne et te montre un gbaka pour Yopougon. En route, il te parle d’un petit boulot de livreur.',o:[['Prendre son contact','a4',{x:10}],['Le remercier et partir','a4',{}]]},
 a3:{t:'La dame te sourit : « Mon fils, prends le wôrô-wôrô, c’est moins cher ! » Elle t’explique tout et t’offre une banane.',o:[['La remercier chaleureusement','a4',{r:2,m:3}]]},
 a2b:{t:'La valise est lourde, tu transpires. Un chauffeur de taxi te propose une course à 3 000 F.',o:[['Accepter','a4',{c:-3000}],['Marcher encore','a4',{h:-8}]]},
 a4:{t:'Tu arrives chez ta tante à Yopougon. Elle a préparé du garba. « Demain, on te cherche du travail », dit-elle.',o:[['Dormir tôt et te lever motivé(e)','a5',{m:5}],['Sortir découvrir le quartier','a5',{c:-1500,x:15}]]},
 a5:{end:1,t:'Premier jour terminé : tu as découvert Abidjan et ses habitants. Ta nouvelle vie commence !',o:[]}}},
 vil:{n:'Le retour au village',e:'🌳',s:'v1',N:{
 v1:{t:'Après des années, tu reviens au village. Les enfants courent vers toi. Le chef Gnamien te salue : « On a besoin de toi pour régler un différend de champ. »',o:[['Accepter de médier','v2',{r:2}],['Dire que tu viens juste te reposer','v3',{m:2}]]},
 v2:{t:'Deux voisins se disputent une limite de champ. Chacun a sa version.',o:[['Écouter les deux et proposer un partage','v4',{r:4,x:15}],['Donner raison au plus âgé','v4',{r:1}],['Les inviter à partager un repas pour calmer les esprits','v4',{c:-2000,r:5,m:3}]]},
 v3:{t:'Tu te reposes sous le manguier. Mamie Adjoua t’apporte de l’attiéké et te raconte l’histoire de ton grand-père.',o:[['L’écouter jusqu’au bout','v4',{m:6,x:10}]]},
 v4:{t:'Le soir, tout le village se réunit. On te demande de dire quelques mots.',o:[['Parler avec le cœur','v5',{r:3,m:4}],['Promettre de revenir plus souvent','v5',{r:2}]]},
 v5:{end:1,t:'Le village t’a rouvert ses bras. Ta réputation grandit et tu te sens enfin chez toi.',o:[]}}},
 her:{n:'L’héritage du grand-père',e:'📜',s:'h1',N:{
 h1:{t:'Le notaire t’annonce que ton grand-père te laisse un petit terrain et une enveloppe fermée. « À n’ouvrir que si tu es prêt(e) », dit sa lettre.',o:[['Ouvrir l’enveloppe maintenant','h2',{m:3}],['Visiter d’abord le terrain','h3',{x:10}]]},
 h2:{t:'L’enveloppe contient 20 000 F et un mot : « Travaille avec honnêteté, partage avec générosité. »',o:[['Garder l’argent pour ton projet','h4',{c:20000}],['En donner la moitié à la famille','h4',{c:10000,r:5}]]},
 h3:{t:'Le terrain est couvert de manguiers. Un voisin propose de te l’acheter 30 000 F.',o:[['Vendre','h4',{c:30000,m:-3}],['Garder le terrain','h4',{r:2,m:4}]]},
 h4:{t:'Ton cousin t’appelle : il veut te proposer d’investir ensemble dans un petit commerce.',o:[['Accepter avec prudence','h5',{x:15}],['Refuser et suivre ton propre chemin','h5',{m:2}]]},
 h5:{end:1,t:'Tu as honoré la mémoire de ton grand-père. Cette histoire a changé ta façon de voir l’argent et la famille.',o:[]}}}};
function stApply(e){const l=L();if(!e)return;if(e.c)cash(e.c,'Histoire');if(e.r)l.rep=Math.max(0,Math.min(100,l.rep+e.r));if(e.m)l.mo=Math.max(0,Math.min(100,l.mo+e.m));if(e.h)l.hp=Math.max(0,Math.min(100,l.hp+e.h));if(e.x)addXp(e.x)}
EXT.ov.story=function(){const sd=S.story=S.story||{done:{}};
 if(!sd.id)return setOv(page('📖 Histoires','Tes choix comptent',Object.entries(ST).map(([k,s])=>`<div class="ctl"><span>${s.e} ${s.n}<br><small>${sd.done[k]?'Terminée ✔ (tu peux la rejouer)':'Nouvelle histoire'}</small></span><div><button data-act="stgo" data-k="${k}">Jouer</button></div></div>`).join('')+'<p class="note">Chaque choix change ton argent, ta réputation, ton moral ou ton expérience.</p>'));
 const s=ST[sd.id],n=s.N[sd.node];setOv(page(s.e+' '+s.n,'Épisode',`<div class="chatbox"><div class="b th">${esc(n.t)}</div></div>`+(n.end?`<button class="cta" data-act="stend">Terminer l’histoire</button>`:n.o.map((o,i)=>`<button class="ghost" style="width:100%;margin:6px 0;text-align:left" data-act="stch" data-i="${i}">${esc(o[0])}</button>`).join(''))))};
EXT.act.stgo=a=>{S.story=S.story||{done:{}};S.story.id=a.dataset.k;S.story.node=ST[a.dataset.k].s;renderOv()};
EXT.act.stch=a=>{const sd=S.story,n=ST[sd.id].N[sd.node],o=n.o[+a.dataset.i];stApply(o[2]);sd.node=o[1];sd.steps=(sd.steps||0)+1;save();renderOv()};
EXT.act.stend=()=>{const sd=S.story;sd.done[sd.id]=1;addXp(30);remember('📖','Histoire terminée : '+ST[sd.id].n);toast('📖 Histoire terminée ! +30 XP',3500);sd.id=null;save();renderOv()};
/* ===== Vie au pays : transport, santé, obligations sociales, famille, fêtes, tontine ===== */
const TR=[['pied','🚶🏾 À pied',0,'Gratuit, mais fatigant',-2],['gbaka','🚐 Gbaka',300,'Pas cher',0],['woro','🚕 Wôrô-wôrô',800,'Confortable',1],['moto','🏍️ Moto-taxi',1500,'Rapide, un peu risqué',1],['taxi','🚖 Taxi',2500,'Le plus confortable',3]];
const SOC=[['⚰️ Funérailles d’un voisin','Cotisation pour la famille endeuillée',[3000,8000]],['💍 Mariage d’un cousin','On compte sur toi pour la cotisation',[5000,15000]],['👶 Baptême chez un ami','Un petit geste pour le nouveau-né',[2000,6000]],['🎓 Réussite au BAC d’un neveu','La famille organise une petite fête',[2000,5000]]];
const FAM=[['📚 Ton petit frère a besoin de frais de scolarité',[10000,20000]],['🩺 Un parent doit payer des soins',[12000,30000]],['🏠 Ton oncle est en retard sur son loyer',[8000,15000]]];
const FEST=[[12,25,'🎄 Noël'],[1,1,'🎆 Nouvel An'],[8,7,'🇨🇮 Fête de l’Indépendance'],[5,1,'🛠️ Fête du Travail'],[12,31,'🎉 Saint-Sylvestre']];
const IV=()=>{S.ivo=S.ivo||{tr:'gbaka',ev:null,fam:50,tt:null,sick:0,imm:0};return S.ivo};
function fest(){const d=new Date();return FEST.find(f=>f[0]===d.getMonth()+1&&f[1]===d.getDate())}
EXT.ov.ivo=function(){const I=IV(),l=L(),f=fest(),ev=I.ev;
 const tr=TR.map(t=>`<button class="${I.tr===t[0]?'cta':'ghost'}" style="width:100%;margin:4px 0;text-align:left" data-act="ivtr" data-k="${t[0]}">${t[1]} · ${t[2]?F_(t[2])+'/jour':'gratuit'} <small style="opacity:.7">— ${t[3]}</small></button>`).join('');
 let evh='<p class="note">Rien d’urgent pour le moment. 🙂</p>';
 if(ev){if(ev.k==='soc'||ev.k==='fam')evh=`<div class="ctl"><span><b>${ev.t}</b><br><small>${ev.s||'Ta famille compte sur toi'} · ${F_(ev.a)}</small></span><div><button data-act="ivev" data-k="yes">Participer</button><button class="ghost" data-act="ivev" data-k="no">Refuser</button></div></div>`;
  else if(ev.k==='sick')evh=`<div class="ctl"><span><b>🤒 Tu as le palu</b><br><small>Fièvre et fatigue. Choisis comment te soigner.</small></span></div><button class="ghost" style="width:100%;margin:4px 0;text-align:left" data-act="ivev" data-k="ph">💊 Pharmacie · ${F_(2500)} (soigne en partie)</button><button class="ghost" style="width:100%;margin:4px 0;text-align:left" data-act="ivev" data-k="cs">🏥 Centre de santé · ${F_(6000)} (soigne bien)</button><button class="ghost" style="width:100%;margin:4px 0;text-align:left" data-act="ivev" data-k="hop">🏨 Hôpital · ${F_(25000)} (soigne + protège 30 jours)</button><button class="ghost" style="width:100%;margin:4px 0;text-align:left" data-act="ivev" data-k="ign">😬 Ne rien faire</button>`}
 const T=I.tt;const tt=T?`<p class="note">Tontine de 5 membres : tu cotises ${F_(T.amt)} par semaine. Semaine ${T.wk}/5 · ton tour : semaine ${T.pos}. ${T.got?'✅ Tu as reçu ta part.':''}</p>`:`<p class="note">Cotise chaque semaine avec 4 amis. Chacun reçoit la cagnotte à son tour, mais un membre peut parfois ne pas payer…</p><button class="cta" data-act="ivtt">🤝 Rejoindre une tontine (${F_(5000)}/semaine)</button>`;
 setOv(page('🇨🇮 Vie au pays','Jour '+l.day,`${f?`<div class="ctl"><span><b>${f[2]}</b><br><small>C’est la fête ! Moral en hausse chaque jour.</small></span></div>`:''}
 <h3>À faire</h3>${evh}<h3>Mon transport quotidien</h3>${tr}<h3>Famille</h3><p class="note">Lien avec ta famille : <b>${I.fam}</b>/100. Aider les tiens améliore ta réputation et ton moral.</p><h3>Tontine</h3>${tt}
 <h3>Autres</h3><div class="row2"><button class="ghost" data-act="dom" data-d="gm">🎲 Missions</button><button class="ghost" data-act="dom" data-d="story">📖 Histoires</button></div>`))};
EXT.act.ivtr=a=>{IV().tr=a.dataset.k;save();renderOv()};
EXT.act.ivev=a=>{const I=IV(),ev=I.ev,l=L(),k=a.dataset.k;if(!ev)return;
 if(k==='yes'){if(l.cash<ev.a)return toast('Pas assez d’argent');cash(-ev.a,ev.t);l.rep=Math.min(100,l.rep+(ev.k==='fam'?3:2));l.mo=Math.min(100,l.mo+3);if(ev.k==='fam')I.fam=Math.min(100,I.fam+8);toast('🙏 Merci pour ton geste !');I.ev=null}
 else if(k==='no'){l.rep=Math.max(0,l.rep-(ev.k==='fam'?4:3));if(ev.k==='fam')I.fam=Math.max(0,I.fam-10);toast('On a noté que tu n’as pas participé…');I.ev=null}
 else if(ev.k==='sick'){const o={ph:[2500,.5],cs:[6000,.85],hop:[25000,1],ign:[0,0]}[k];if(l.cash<o[0])return toast('Pas assez d’argent');cash(-o[0],'Soins');l.hp=Math.min(100,l.hp+Math.round(45*o[1]));if(k==='hop')I.imm=30;if(k==='ign'){l.hp=Math.max(5,l.hp-15);toast('Tu as très mal… le palu empire')}else toast('💊 Tu te sens mieux');I.ev=null}
 save();renderOv()};
EXT.act.ivtt=()=>{const I=IV();if(I.tt)return;I.tt={amt:5000,wk:0,pos:ri(1,5),got:0,pot:0};toast('🤝 Tu rejoins la tontine');save();renderOv()};
const _ld7=lifeDay;lifeDay=function(){_ld7();const l=L(),I=IV(),out=l.last||[];
 /* transport */
 const tr=TR.find(t=>t[0]===I.tr)||TR[1];if(tr[2]&&l.job){if(l.cash>=tr[2]){cash(-tr[2],'Transport');}else{l.mo=Math.max(0,l.mo-2)}}l.mo=Math.max(0,Math.min(100,l.mo+(tr[4]||0)*.5));
 if(I.tr==='moto'&&Math.random()<.02){l.hp=Math.max(5,l.hp-15);cash(-3000,'Accident de moto');out.push('🏍️ Petit accident de moto : −15 santé, −3 000 F')}
 /* palu */
 if(!I.ev&&!I.imm&&Math.random()<.04){I.ev={k:'sick'};out.push('🤒 Tu as de la fièvre : c’est peut-être le palu. Va dans « Vie au pays ».')}
 if(I.imm>0)I.imm--;
 if(I.ev&&I.ev.k==='sick'){l.hp=Math.max(5,l.hp-5)}
 /* obligations sociales et famille */
 if(!I.ev&&l.day%6===0&&Math.random()<.6){if(Math.random()<.5){const s=pk(SOC);I.ev={k:'soc',t:s[0],s:s[1],a:Math.round(ri(s[2][0],s[2][1])/500)*500};out.push('📩 '+s[0]+' : on compte sur toi. (Vie au pays)')}else{const f=pk(FAM);I.ev={k:'fam',t:f[0],a:Math.round(ri(f[1][0],f[1][1])/500)*500};out.push('📞 '+f[0]+' · '+F_(I.ev.a)+' (Vie au pays)')}}
 /* fêtes */
 const fs=fest();if(fs){l.mo=Math.min(100,l.mo+5);out.push(fs[2]+' : l’ambiance est à la fête !')}
 /* tontine */
 const T=I.tt;if(T&&l.day%7===0){T.wk++;if(l.cash>=T.amt){cash(-T.amt,'Tontine');T.pot+=T.amt;out.push('🤝 Tontine : −'+F_(T.amt))}else{l.rep=Math.max(0,l.rep-4);out.push('⚠️ Tontine : tu n’as pas pu cotiser, ta réputation baisse')}
  if(T.wk===T.pos){const def=Math.random()<.15?1:0,pot=T.amt*(4-def)+T.amt;cash(pot,'Cagnotte de la tontine');T.got=1;out.push('🎉 Tontine : tu reçois '+F_(pot)+(def?' (un membre n’a pas payé)':''))}
  if(T.wk>=5){out.push('🤝 La tontine est terminée.');I.tt=null}}
 l.last=out;save();if(typeof rr==='function')rr()};
/* quotidien : missions générées au changement de jour */
const _ld8=lifeDay;lifeDay=function(){_ld8();try{gmGen()}catch(e){}};
})();
