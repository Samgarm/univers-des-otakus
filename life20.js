/* Le Cercle — life20 : la voiture sert (déplacements, voyages) + nommer / aider n'importe qui (IA, habitants, enfants, inconnus) */
(function(){
'use strict';
const F_=n=>{n=Math.round(n);const a=Math.abs(n),sg=n<0?'−':'';if(a>=1e9)return sg+(a/1e9).toFixed(1).replace('.',',').replace(/,0$/,'')+' Md F';if(a>=1e6)return sg+(a/1e6).toFixed(a>=1e8?0:1).replace('.',',').replace(/,0$/,'')+' M F';return typeof F==='function'?F(n):String(n)};
const ZA=window.ZA=window.ZA||{};
const cl_=(x,a,b)=>Math.max(a,Math.min(b,x)),pk_=a=>a[Math.floor(Math.random()*a.length)],R_=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function inc(id,t,x){if(!S.c[id])return;addMsg(id,Object.assign({f:'them',type:'text',t},x||{}))}
const NMS=['Kouassi','Koffi','Yao','Konan','Traoré','Koné','Ouattara','Bamba','Diabaté','N’Guessan','Aka','Tano','Sylla','Camara'],PNS=['Awa','Mariam','Fanta','Adjoua','Aya','Amani','Jean','Paul','Serge','Ibrahim','Moussa','Désiré','Salif','Edwige'];
const nm=()=>pk_(PNS)+' '+pk_(NMS);
const Q=()=>{const s=S.p20=S.p20||{};if(!s.init){Object.assign(s,{init:1,pos:{},trips:{d:0,n:0},help:{},rnd:{d:0,l:[]},visits:0})}return s};
const carK=()=>{try{return (S.car&&S.car.k)||'none'}catch(e){return 'none'}};
const CARS={none:['🚶🏾 À pied / gbaka',0,0,0],occ:['🚗 Voiture d’occasion',1,.18,0],seda:['🚙 Berline',2,.08,.05],suv:['🚐 4×4',3,.04,.1],lux:['🏎️ Voiture de luxe',5,.01,.2]};
const row=(t,sub,b)=>`<div class="ctl"><span>${t}${sub?`<br><small>${sub}</small>`:''}</span><div>${b}</div></div>`;
const btn=(k,v,t,dis)=>`<button class="ghost" data-act="Z" data-k="${k}" data-v="${v}" ${dis?'disabled':''}>${t}</button>`;
/* ================= DÉPLACEMENTS ================= */
const CITY=[['Abidjan','🌆',45000,2,'affaires'],['Bouaké','🏙️',30000,1,'commerce'],['Yamoussoukro','⛪',28000,1,'calme'],['San Pedro','⚓',40000,2,'port'],['Korhogo','🌾',38000,2,'marché'],['Grand-Bassam','🏖️',18000,1,'détente']];
const TRIP_MAX=2;
function trips(){const q=Q(),l=L();if(q.trips.d!==l.day)q.trips={d:l.day,n:0};return q.trips}
EXT.ov.go=function(){const q=Q(),l=L(),k=carK(),c=CARS[k],t=trips(),left=TRIP_MAX-t.n,fuel=k==='none'?0:6000;
 setOv(page('🚗 Déplacements',c[0]+' · '+left+' sortie'+(left>1?'s':'')+' restante'+(left>1?'s':'')+' aujourd’hui',`<p class="note">${k==='none'?'Sans véhicule, tu prends le gbaka ou le taxi : c’est lent, ça coûte plus cher par trajet et ça te fatigue.':'Ton véhicule te fait gagner du temps, de l’argent et du moral. Chaque trajet consomme du carburant et la panne est possible.'}</p>
 <h3>🧭 Dans le coin</h3>
 ${row('🧺 Faire les courses au grand marché','Économies et provisions',btn('go','market','Y aller',left<1))}
 ${row('🏥 Consulter un médecin en ville','Soigner et récupérer',btn('go','doc','Y aller',left<1))}
 ${row('💼 Rendez-vous d’affaires','Une opportunité peut en sortir',btn('go','biz','Y aller',left<1))}
 ${S.partner&&cst(S.partner)&&cst(S.partner).couple?row('💑 Sortie romantique à deux','Lien avec ton conjoint',btn('go','love','Partir',left<1)):''}
 ${(S.kids||[]).length?row('👨‍👩‍👧 Emmener les enfants en sortie','Joie et lien',btn('go','kids','Partir',left<1)):''}
 <h3>🗺️ Voyages</h3>
 ${CITY.map(x=>row(x[1]+' '+x[0],x[4]+' · coût '+F_(Math.round(x[2]*(k==='none'?1.6:.5))+fuel*x[3]),btn('trip',x[0],'Partir',left<1||l.cash<Math.round(x[2]*(k==='none'?1.6:.5))+fuel*x[3]))).join('')}
 <h3>👥 Rendre visite</h3><p class="note">Va voir un personnage en personne : avec une voiture, tu arrives avec un cadeau et le lien grandit plus vite.</p>
 ${visitList().slice(0,6).map(i=>row(esc(i.n),'Lien '+Math.round(i.aff),btn('visit',i.id,'Visiter',left<1))).join('')||'<p class="note">Aucun contact à visiter.</p>'}`))};
function visitList(){return Object.keys(S.c||{}).filter(id=>getDef(id)&&!getDef(id).minor&&getDef(id).kind!=='pres').map(id=>({id,n:getDef(id).name,aff:S.c[id].aff||0})).sort((a,b)=>b.aff-a.aff)}
function travel(base){const l=L(),k=carK(),c=CARS[k],q=Q(),t=trips();t.n++;const fuel=k==='none'?0:6000,cost=k==='none'?Math.round(base*1.6):Math.round(base*.5)+fuel;
 if(l.cash<cost){toast('Pas assez d’argent pour le trajet');t.n--;return false}cash(-cost,k==='none'?'Transport (gbaka/taxi)':'Carburant et déplacement');
 if(k==='none'){l.mo=cl_(l.mo-3,0,100);l.sat=cl_(l.sat-4,0,100)}else{l.mo=cl_(l.mo+2+c[1],0,100);if(Math.random()<c[2]){const rep=Math.round(40000*(1+c[1]));cash(-rep,'Réparation (panne)');toast('🔧 Panne en route : réparation '+F_(rep),4000)}}
 q.k=(q.k||0)+1;return true}
ZA.go=a=>{const k=a.dataset.v,l=L(),c=CARS[carK()],st=S.partner?cst(S.partner):null;if(trips().n>=TRIP_MAX)return;
 if(k==='market'){if(!travel(8000))return;const g=Math.round(40000*(1+c[3]*3));cash(g,'Économies au grand marché');l.sat=cl_(l.sat+10,0,100);toast('🧺 Provisions et affaires : +'+F_(g)+' d’économies')}
 else if(k==='doc'){if(!travel(12000))return;l.hp=cl_(l.hp+14,0,100);toast('🏥 Consultation faite : santé +14')}
 else if(k==='biz'){if(!travel(15000))return;const lux=CARS[carK()][1];if(Math.random()<.35+lux*.07+(l.rep/300)){const g=Math.round(250000*(1+lux)*(.6+Math.random()));cash(g,'Affaire conclue');toast('💼 Affaire conclue : +'+F_(g),4500)}else toast('💼 Rendez-vous sans suite…')}
 else if(k==='love'){if(!travel(10000)||!st)return;st.aff=cl_(st.aff+4+c[1],0,100);st.mood=Math.min(3,st.mood+1);l.mo=cl_(l.mo+6,0,100);toast('💑 Belle sortie à deux !');inc(S.partner,pk_(['Merci pour cette sortie, c’était parfait 🥰','J’ai adoré notre escapade en '+(carK()==='none'?'gbaka':'voiture')+' 💕']))}
 else if(k==='kids'){if(!travel(9000))return;(S.kids||[]).forEach(x=>{x.joy=cl_((x.joy||50)+8,0,100);x.bond=cl_((x.bond||50)+4+c[1],0,100)});toast('👨‍👩‍👧 Les enfants sont ravis !')}
 save();renderOv()};
ZA.trip=a=>{const x=CITY.find(y=>y[0]===a.dataset.v),l=L();if(!x||trips().n>=TRIP_MAX)return;if(!travel(x[2]*0+x[2]))return;
 const c=CARS[carK()];l.mo=cl_(l.mo+6+c[1],0,100);const r=Math.random();
 if(r<.4){const g=Math.round((120000+x[2]*4)*(1+c[1]*.4)*(.6+Math.random()));cash(g,'Gains à '+x[0]);toast('🗺️ '+x[0]+' : bonne affaire, +'+F_(g),5000)}
 else if(r<.7){const id=pk_(Object.keys(S.chars||{}).concat(Object.keys(BASEMAP||{})));const d=id&&getDef(id);if(d&&!d.minor){ensureChar(id,20);S.c[id].aff=cl_(S.c[id].aff+8,0,100);toast('🗺️ À '+x[0]+', tu as revu '+d.name+' : le lien grandit.',5000)}else toast('🗺️ Belle journée à '+x[0])}
 else if(r<.85){l.rep=cl_(l.rep+(c[1]>=3?4:1),0,100);toast('🗺️ '+x[0]+' : '+(c[1]>=3?'ton arrivée en '+CARS[carK()][0].replace(/^\S+\s/,'')+' fait sensation (+réputation)':'agréable séjour')+'.',5000)}
 else toast('🗺️ '+x[0]+' : journée tranquille, moral en hausse.');
 if(window.news&&Math.random()<.3)news('🗺️',S.me.name+' en déplacement à '+x[0]+'.',{me:1,pub:1});save();renderOv()};
ZA.visit=a=>{const id=a.dataset.v,l=L(),c=CARS[carK()];if(trips().n>=TRIP_MAX)return;if(!travel(6000))return;const st=cst(id),d=getDef(id);st.aff=cl_(st.aff+5+c[1]*1.5,0,100);if(c[1]>=2){cash(-20000,'Cadeau de visite');st.aff=cl_(st.aff+3,0,100)}
 inc(id,pk_(['Ça fait plaisir de te voir en vrai ! 😄','Tu es venu·e jusqu’ici ? Merci, ça me touche 🥹','Entre, entre ! Raconte-moi tout.']));toast('👥 Visite chez '+d.name+' réussie');save();renderOv()};
/* ================= NOMMER / AIDER N'IMPORTE QUI ================= */
const MP=[['adj','👔 Adjoint·e au maire',400000,'Aide à bien gérer : bonheur du village +'],['sg','📑 Secrétaire général',300000,'Moins de gaspillage'],['pol','🚓 Chef de la police municipale',350000,'Sécurité +'],['mkt','🧺 Directeur·trice du marché',250000,'Recettes +'],['trv','🏗️ Chef des travaux',300000,'Chantiers plus fréquents']];
const PP=[['sante','🏥 Ministre de la Santé',0,'min'],['edu','🎓 Ministre de l’Éducation',0,'min'],['eco','💹 Ministre de l’Économie',0,'min'],['secu','🛡️ Ministre de la Sécurité',0,'min'],['pm','🏛️ Premier ministre',0,'pm'],['gen','⭐ Général d’armée',2e9,'gen'],['amb','🌍 Ambassadeur·drice',60e6,'amb'],['pre','🗺️ Préfet·e',40e6,'pre'],['cab','📋 Directeur·trice de cabinet',50e6,'cab'],['con','🧠 Conseiller·ère du président',45e6,'con']];
const GP=[['dg','🏢 Directeur·trice général·e de mon groupe',700000,'Réputation du groupe +'],['gar','🧑🏾‍💼 Gérant·e de boutique',250000,'Petit revenu pour toi'],['int','🛡️ Responsable de ma sécurité',300000,'Moral +']];
const WF=['Boutique','Commerce','Élevage','Transport','Atelier','Restaurant'];
const pk=(t,id)=>t+':'+id;
const ageK=k=>Math.floor((L().day-k.born)*(typeof SCALE!=='undefined'?SCALE:.72));
function people(){const q=Q(),l=L(),out=[];
 Object.keys(S.c||{}).forEach(id=>{const d=getDef(id);if(!d||d.kind==='pres'||d.kid)return;out.push({key:pk('c',id),id,n:d.name,e:d.emo||'🙂',j:d.job||'',minor:!!d.minor,t:'c',aff:S.c[id].aff||0})});
 (S.kids||[]).forEach(k=>{const a=ageK(k);out.push({key:pk('k',k.id),id:k.id,n:k.n,e:k.g==='f'?'👧🏾':'👦🏾',j:'ton enfant · '+a+' ans',minor:a<18,t:'k',kid:k})});
 if(S.partner&&S.partner!==undefined&&getDef(S.partner)&&!out.find(x=>x.id===S.partner))out.push({key:pk('c',S.partner),id:S.partner,n:getDef(S.partner).name,e:'💍',j:'conjoint·e',minor:false,t:'c',aff:100});
 if(q.rnd.d!==l.day){q.rnd={d:l.day,l:[0,1,2,3].map(()=>({n:nm(),j:pk_(['sans emploi','vendeur·se ambulant·e','jeune diplômé·e','mécanicien·ne','couturier·ère','chauffeur de taxi'])}))}}
 q.rnd.l.forEach((x,i)=>out.push({key:pk('v',x.n),id:x.n,n:x.n,e:'🧑🏾',j:x.j+' · habitant·e',minor:false,t:'v'}));
 return out}
function find(key){return people().find(p=>p.key===key)||Q().pos[key]&&{key,n:Q().pos[key].n,t:Q().pos[key].t,id:Q().pos[key].id,minor:false,e:'🙂',j:''}}
function postsFor(p){const l=L(),v=(()=>{try{return vS()}catch(e){return{me:false}}})(),pres=!!(S.nation&&S.nation.president),out=[];
 if(p.minor){return [['stage','📚 Bourse d’études / stage',0,'Paie ses études : éducation +']]}
 if(v.me)MP.forEach(x=>out.push(['m_'+x[0],x[1],x[2],x[3],'mairie']));
 if(pres)PP.forEach(x=>out.push(['p_'+x[0],x[1],x[2],'Nomination d’État','etat']));
 if((S.grp&&S.grp.list&&S.grp.list.length))GP.forEach(x=>out.push(['g_'+x[0],x[1],x[2],x[3],'cash']));
 if(!out.length)out.push(['rec','🤝 Le recommander (piston)',0,'Un coup de pouce : il trouve un bon emploi','cash']);
 return out}
const posOf=key=>Q().pos[key];
EXT.ov.nomm=function(){const q=Q(),sel=view.ov&&view.ov.sel,P_=people(),mine=Object.entries(q.pos);
 if(sel){const p=find(sel);if(p){const ps=postsFor(p),ex=posOf(sel);
  return setOv(page('🎖️ '+esc(p.n),p.j||'Personne',`${ex?`<div class="card2"><b>Poste actuel : ${esc(ex.label)}</b><small> · ${esc(ex.perf>=70?'excellent':ex.perf>=40?'correct':'en difficulté')} (${Math.round(ex.perf)}/100) · ${ex.pay?F_(ex.pay)+'/jour':'sans salaire'}</small><div class="row2">${btn('nrev',sel,'Révoquer')}</div></div>`:''}
  <h3>Nommer à un poste</h3>${ps.map(x=>row(x[1],(x[2]?F_(x[2])+'/jour · ':'')+x[3],btn('nset',sel+'|'+x[0],ex&&ex.pid===x[0]?'✅ En poste':'Nommer',ex&&ex.pid===x[0]))).join('')}
  <h3>💝 Faire quelque chose pour lui/elle</h3>
  ${row('🎓 Payer ses études','2 M · compétence et avenir',btn('nhelp',sel+'|study','Payer',L().cash<2e6))}
  ${row('🏪 Financer un commerce','3 M · il/elle te reverse des dividendes',p.minor?'<small>Plus tard</small>':btn('nhelp',sel+'|biz','Financer',L().cash<3e6))}
  ${row('🏠 Offrir une maison','8 M · sa vie change',btn('nhelp',sel+'|home','Offrir',L().cash<8e6))}
  ${row('🎁 Un coup de pouce','200 000 F',btn('nhelp',sel+'|gift','Donner',L().cash<2e5))}
  <div class="row2"><button class="ghost" data-act="Z" data-k="nback">← Retour</button></div>`))}}
 setOv(page('🎖️ Nommer et aider','Donne un poste à n’importe qui : IA, habitants, enfants, inconnus',`<p class="note">Choisis une personne, puis un poste ou un coup de pouce. Elle peut réussir sa vie grâce à toi, et s’en souviendra. Les postes de mairie sont payés par le Trésor, ceux de l’État par la caisse de l’État, ceux de ton groupe par toi.</p>
 ${mine.length?`<h3>Mes nominations</h3>${mine.map(([k,x])=>row(esc(x.n),esc(x.label)+' · '+Math.round(x.perf)+'/100',btn('nsel',k,'Voir'))).join('')}`:''}
 <h3>Personnes</h3>${P_.map(p=>row(p.e+' '+esc(p.n),esc(p.j||''),btn('nsel',p.key,'Choisir'))).join('')||'<p class="note">Personne pour l’instant.</p>'}`))};
ZA.nsel=a=>{view.ov={t:'nomm',sel:a.dataset.v};renderOv()};
ZA.nback=a=>{view.ov={t:'nomm'};renderOv()};
ZA.nrev=a=>{const q=Q(),x=q.pos[a.dataset.v];if(!x)return;undo(a.dataset.v,x);delete q.pos[a.dataset.v];if(x.t==='c')try{inc(x.id,'Je suis déçu·e d’avoir été remplacé·e… mais merci quand même.')}catch(e){}toast('Poste retiré');save();renderOv()};
function undo(key,x){const n=S.nation;if(x.pid&&x.pid.startsWith('p_')&&n){const k=x.pid.slice(2);if(n.min&&n.min[k]&&n.min[k].n===x.n)delete n.min[k];if(k==='pm'&&n.pm&&n.pm.n===x.n)n.pm=null;if(k==='gen'&&S.p19)S.p19.gens=S.p19.gens.filter(g=>g.n!==x.n)}}
ZA.nset=a=>{const [key,pid]=a.dataset.v.split('|'),p=find(key),q=Q();if(!p)return;const ps=postsFor(p),d=ps.find(x=>x[0]===pid);if(!d)return;
 const ex=q.pos[key];if(ex)undo(key,ex);
 const comp=p.t==='k'?cl_(Math.round((p.kid.edu||40)/20),1,5):p.t==='c'?cl_(1+Math.floor((S.c[p.id].aff||0)/30)+R_(0,2),1,5):R_(1,5);
 const lab=d[1].replace(/^\S+\s/,'');const x={n:p.n,t:p.t,id:p.id,pid,label:lab,pay:d[2],src:d[4]||'cash',perf:35+comp*8,sk:comp,day:L().day,done:0};
 /* effet d'État : branche sur le système de la Nation (ministres, PM, généraux) */
 if(pid.startsWith('p_')){const n=S.nation,k=pid.slice(2);if(['sante','edu','eco','secu'].includes(k)){n.min=n.min||{};n.min[k]={n:p.n,sk:comp,loy:70}}else if(k==='pm')n.pm={n:p.n,sk:comp,loy:70};else if(k==='gen'){const pp=S.p19=S.p19||{gens:[]};pp.gens=pp.gens||[];if(pp.gens.length>=3)pp.gens.shift();pp.gens.push({n:p.n,sk:comp})}}
 if(pid==='stage'){x.pay=0;x.label='Bourse d’études';if(p.kid){p.kid.edu=cl_((p.kid.edu||40)+8,0,100);cash(-1e6,'Bourse d’études')}else cash(-1e6,'Bourse d’études')}
 if(pid==='rec'){const g=Math.round(150000*(1+comp));x.pay=0;x.label='Recommandé·e';x.one=1;toast('🤝 '+p.n+' décroche un bon emploi')}
 q.pos[key]=x;
 if(p.t==='c'){const st=cst(p.id);st.aff=cl_(st.aff+10,0,100);st.mood=Math.min(3,st.mood+1);inc(p.id,pk_(['Tu me nommes… '+lab+' ? Merci du fond du cœur, je ne te décevrai pas ! 🙏','Je n’en reviens pas : '+lab+' ! Tu changes ma vie 🥹','Merci pour ta confiance. Je ferai honneur à ce poste.']));st.unread=(st.unread||0)+1}
 if(p.t==='k'){p.kid.bond=cl_((p.kid.bond||50)+8,0,100);p.kid.job=lab;try{if(S.c[p.id])inc(p.id,'Papa/maman, merci pour ce poste de '+lab+' ! Je vais tout donner 💪')}catch(e){}}
 news('🎖️',S.me.name+' nomme '+p.n+' : '+lab+'.',{me:1,pub:1});toast('🎖️ '+p.n+' nommé·e : '+lab,4000);addXp(8);save();view.ov={t:'nomm',sel:key};renderOv()};
ZA.nhelp=a=>{const [key,k]=a.dataset.v.split('|'),p=find(key),l=L(),q=Q();if(!p)return;const h=q.help[key]=q.help[key]||{};
 const C={study:2e6,biz:3e6,home:8e6,gift:2e5}[k];if(l.cash<C)return;cash(-C,'Aide à '+p.n);
 if(k==='study'){if(p.kid)p.kid.edu=cl_((p.kid.edu||40)+12,0,100);h.study=1;const pos=q.pos[key];if(pos)pos.perf=cl_(pos.perf+8,0,100);toast('🎓 Études financées pour '+p.n)}
 else if(k==='biz'){h.biz=1;news('🏪',p.n+' ouvre un commerce grâce à '+S.me.name+'.',{me:1,pub:1});toast('🏪 '+p.n+' lance : '+pk_(WF))}
 else if(k==='home'){h.home=1;news('🏠',S.me.name+' offre une maison à '+p.n+'.',{me:1,pub:1});toast('🏠 '+p.n+' est comblé·e')}
 else{toast('🎁 Merci !')}
 if(p.t==='c'){const st=cst(p.id);st.aff=cl_(st.aff+(k==='gift'?3:9),0,100);inc(p.id,pk_(['Je ne sais pas comment te remercier… 🥹','Tu es incroyable, merci !','Tu m’as changé la vie ❤️']))}
 if(p.t==='k')p.kid.bond=cl_((p.kid.bond||50)+6,0,100);
 l.rep=cl_(l.rep+(k==='gift'?0:1),0,100);save();renderOv()};
/* ---- cycle quotidien : salaires, performances, réussite de vie ---- */
const _ld=lifeDay;lifeDay=function(){_ld();const q=Q(),l=L(),out=l.last||[],n=S.nation,v=(()=>{try{return vS()}catch(e){return{me:false}}})();
 Object.entries(q.pos).forEach(([key,x])=>{
  if(x.one){delete q.pos[key];return}
  let paid=true;if(x.pay>0){if(x.src==='etat'){if(n&&n.president&&n.tr>=x.pay)n.tr-=x.pay;else paid=false}else if(x.src==='mairie'){if(v.me&&v.treasury>=x.pay&&window.vPay)vPay(-x.pay);else paid=false}else{if(l.cash>=x.pay)cash(-x.pay,'Salaire : '+x.n);else paid=false}}
  if(!paid){x.perf-=4;if(x.perf<=10){out.push('✊ '+x.n+' quitte son poste (salaire impayé).');if(x.t==='c')try{inc(x.id,'Je démissionne : je n’ai pas été payé·e.')}catch(e){}undo(key,x);delete q.pos[key];return}}
  x.perf=cl_(x.perf+(x.sk-2.5)*.35+(Math.random()-.45)*2.2,0,100);
  const eff=x.perf/100;
  if(x.pid&&x.pid.startsWith('m_')){const r=vrNew(),k=x.pid.slice(2);if(k==='adj'||k==='pol')r.hb=cl_((r.hb||0)+.04*x.sk*eff,-5,15);if(k==='mkt'&&window.vPay)vPay(Math.round(9000*x.sk*eff));if(k==='sg'&&window.vPay)vPay(Math.round(5000*x.sk*eff))}
  if(x.pid==='p_amb'&&n){n.intl=cl_(n.intl+.06*x.sk*eff,0,100)}
  if(x.pid==='p_pre'&&S.p19)S.p19.unr=cl_(S.p19.unr-.25*x.sk*eff,0,100);
  if(x.pid==='p_con'&&n)n.dpts=(n.dpts||0)+.04*x.sk*eff;
  if(x.pid==='g_dg'&&S.grp)S.grp.list.forEach(f=>f.rep=cl_(f.rep+.1*x.sk*eff,0,100));
  if(x.pid==='g_gar')cash(Math.round(260000*x.sk*eff/2),'Boutique de '+x.n);
  if(x.pid==='g_int')l.mo=cl_(l.mo+.5,0,100);
  /* réussite de vie */
  if(!x.done&&l.day-x.day>=20&&x.perf>=65){x.done=1;const g=Math.round(300000*x.sk);cash(g,'Remerciement de '+x.n);out.push('🌟 '+x.n+' a réussi sa vie grâce à toi : cadeau de remerciement +'+F_(g));news('🌟',x.n+' a réussi sa vie grâce à '+S.me.name+'.',{me:1,pub:1});l.rep=cl_(l.rep+3,0,100);if(x.t==='c'){const st=cst(x.id);st.aff=cl_(st.aff+15,0,100);inc(x.id,'Je tenais à te dire : tout ce que je suis devenu·e, je te le dois. Merci ❤️ (je t’ai envoyé un petit quelque chose)')}if(x.t==='k'){const kk=(S.kids||[]).find(z=>z.id===x.id);if(kk){kk.bond=cl_(kk.bond+10,0,100)}}}
  if(Math.random()<.015&&x.perf<35){out.push('🚨 Scandale : '+x.n+' ('+x.label+') fait parler de lui/elle.');news('🚨',x.n+' ('+x.label+') au centre d’une polémique.',{me:1,pub:1});l.rep=cl_(l.rep-3,0,100)}
 });
 /* dividendes de commerces financés */
 Object.entries(q.help).forEach(([key,h])=>{if(h.biz){const d=Math.round(70000*(.6+Math.random()*.8));cash(d,'Dividendes (commerce financé)')}});
 const bz=Object.values(q.help).filter(h=>h.biz).length;if(bz)out.push('🏪 Commerces financés : +'+F_(bz*70000)+' environ');
 l.last=out;save()};
const _sy=sys;sys=function(def,st,dir){let t=_sy(def,st,dir);const x=def&&(Q().pos[pk('c',def.id)]||Q().pos[pk('k',def.id)]);if(x)t+='\nLe joueur t\'a nommé·e « '+x.label+' ». Tu lui dois ta réussite, tu es loyal·e et reconnaissant·e, et tu en parles avec fierté. '+(x.perf<35?'Tu as du mal dans ce poste et tu le confies.':'Tu t\'en sors bien.');const h=def&&Q().help[pk('c',def.id)];if(h&&h.home)t+='\nIl/elle t\'a offert une maison : tu y repenses avec émotion.';return t};
})();
