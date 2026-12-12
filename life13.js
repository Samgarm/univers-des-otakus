/* Le Cercle — life13 : l'argent compte (train de vie, obligations, budget d'État), numéros & Mobile Money avec les IA, conjoint qui travaille, journal du pays */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
const ZA=window.ZA=window.ZA||{};
if(!EXT.act.Z)EXT.act.Z=function(a,e){const f=ZA[a.dataset.k];if(f)f(a,e)};
const ro=(n,u)=>Math.round(n/u)*u,cl_=(x,a,b)=>Math.max(a,Math.min(b,x));
const W=()=>{const w=S.w13=S.w13||{};w.ph=w.ph||{};w.giv=w.giv||{};w.sol=w.sol||[];w.soc=w.soc||{};w.crisis=w.crisis||0;return w};
const NMF=['Tonton Yao','Maman','Cousin Serge','Tantie Fanta','Ismaël (ami d’enfance)','Grand-père Konan','Beau-frère Moussa','Nièce Adjoua'];
const WHY=['les frais de scolarité des enfants','des soins à l’hôpital','le toit de la maison qui fuit','des funérailles au village','le baptême du petit dernier','une moto-taxi en panne','les semences de la saison','un mariage dans la famille'];
const wf=()=>{const w=window.netWorth?netWorth():L().cash;return Math.max(1,Math.pow(Math.max(w,30000)/300000,.55))};
/* ===== Journal du pays (local + publication éventuelle) ===== */
window.news=function(ic,t,o){o=o||{};const n=S.news=S.news||[];n.unshift({ts:Date.now(),day:L().day,ic,t,k:o.k||'',me:o.me?1:0});if(n.length>160)n.length=160;try{if(o.pub&&window.newsPub)newsPub(ic,t)}catch(e){}};
/* ===== Numéros ===== */
const hs=s=>{let h=7;for(const c of String(s))h=(h*131+c.charCodeAt(0))%100000000;return h};
const grp=d=>d.match(/../g).join(' ');
window.phoneOf=id=>'07 '+grp(String(hs('cercle:'+id)).padStart(8,'0'));
window.myPhone=()=>{try{if(FR&&FR.user&&FR.user.email){const d=FR.user.email.replace(/\D/g,'');if(d.length>=8)return d.length>10?d:d.replace(/(\d\d)(?=\d)/g,'$1 ')}}catch(e){}return '05 '+grp(String(hs('moi:'+(S.me.name||''))).padStart(8,'0'))};
function numToId(raw){const dg=String(raw).replace(/\D/g,'');if(dg.length<8)return null;for(const id of Object.keys(S.c)){if(!getDef(id)||['coach','rose','group'].includes(id))continue;if(phoneOf(id).replace(/\D/g,'')===dg)return id}return null}
function inc(id,t,x){if(!S.c[id])ensureChar(id,20);addMsg(id,Object.assign({f:'them',type:'text',t},x||{}))}
const isChar=id=>{const d=getDef(id);return d&&d.kind!=='group'&&!['coach','rose','group'].includes(id)};
const sup=s=>s.replace(/^\S/,c=>c.toUpperCase());
/* menu argent : numéro + gros montants */
const _ms=moneySheet;moneySheet=function(id){_ms(id);const sh=document.querySelector('#sheet .sh');if(!sh||!isChar(id))return;const w=W(),cl=sh.querySelector('[data-act="closesheet"]'),l=L(),box=document.createElement('div');
 box.innerHTML='<h3>📱 Numéro</h3>'+(w.ph[id]?`<p class="note">Son numéro : <b>${phoneOf(id)}</b></p>`:`<button data-act="Z" data-k="getnum" data-id="${id}">📱 Demander son numéro</button>`)+(w.giv[id]?'<p class="note">Il/elle a ton numéro : peut t’envoyer de l’argent ou t’en demander.</p>':`<button data-act="Z" data-k="givnum" data-id="${id}">📲 Donner mon numéro (${myPhone()})</button>`)+(w.ph[id]?'<h3>Gros envoi</h3>'+[50000,500000,5000000].map(a=>`<button data-act="Z" data-k="sendai" data-id="${id}" data-v="${a}" ${l.cash>=a?'':'disabled'}>💸 Envoyer ${F_(a)}</button>`).join(''):'');
 if(cl)sh.insertBefore(box,cl);else sh.appendChild(box)};
ZA.getnum=a=>{const id=a.dataset.id,st=cst(id),w=W();closeSheet();
 if(st.aff>=20||st.couple){w.ph[id]=1;inc(id,pk(['Bien sûr ! C’est le '+phoneOf(id)+' 📱','Voilà mon numéro : '+phoneOf(id)+'. Appelle-moi quand tu veux 😊','Note : '+phoneOf(id)+'. Je te donne ça parce que tu es sympa 😉']));toast('📱 Numéro enregistré')}
 else inc(id,pk(['Hmm, on se connaît à peine 😅 Plus tard peut-être.','Mon numéro ? Pas encore, apprenons à nous connaître d’abord.']));save()};
ZA.givnum=a=>{const id=a.dataset.id;W().giv[id]=1;closeSheet();inc(id,pk(['Merci, je l’ai enregistré 📲','Parfait, je te save ! 😊']));if(!W().ph[id]&&cst(id).aff>=15)W().ph[id]=1;save()};
ZA.sendai=a=>{const id=a.dataset.id,v=+a.dataset.v,l=L(),st=cst(id);if(l.cash<v)return toast('Solde insuffisant');cash(-v,'Envoi à '+getDef(id).name);l.sent=(l.sent||0)+v;
 const pts=Math.min(6,Math.max(.5,v/(Math.max(30000,l.cash+v)*.08)*4));st.aff=cl_(st.aff+pts,0,100);st.mood=cl_(st.mood+1,-3,3);closeSheet();toast('📲 '+F_(v)+' envoyés à '+getDef(id).name);remember('💸','Envoi de '+F_(v)+' à '+getDef(id).name);
 setTimeout(()=>{inc(id,pk(['Wow… '+F_(v)+' ? Merci infiniment 😭🙏','Tu es incroyable, je n’oublierai pas ça 💞','Reçu ! Merci du fond du cœur 🙏']));save()},900);save()};
/* écran Mobile Money */
EXT.ov.phone=function(){const w=W(),l=L(),ids=Object.keys(w.ph).filter(isChar);
 setOv(page('📱 Mobile Money','Ton numéro : '+myPhone(),`<div class="kpis"><div><small>Portefeuille</small><b>${F_(l.cash)}</b></div><div><small>Envoyé</small><b>${F_(l.sent||0)}</b></div><div><small>Contacts</small><b>${ids.length}</b></div></div>
 <p class="note">Donne ton numéro aux personnages que tu apprécies : ils peuvent t’envoyer de l’argent… ou t’en demander (tu choisis d’accepter ou non). Pour envoyer, il te faut leur numéro : demande-le dans leur menu 💰.</p>
 <h3>Envoyer par numéro</h3><input id="pn" class="inp" inputmode="tel" placeholder="Numéro (07 …)" style="width:100%;margin:4px 0"><input id="pa" class="inp" inputmode="numeric" placeholder="Montant en F" style="width:100%;margin:4px 0"><button class="cta" style="width:100%" data-act="Z" data-k="sendnum">Envoyer</button>
 <h3>Mes contacts</h3>${ids.map(id=>{const d=getDef(id);return `<div class="ctl"><span>${d.emo||''} <b>${esc(d.name)}</b><br><small>${phoneOf(id)}${w.giv[id]?' · a ton numéro':''}</small></span><div><button class="ghost" data-act="Z" data-k="openc" data-id="${id}">💬</button></div></div>`}).join('')||'<p class="note">Aucun numéro enregistré pour l’instant.</p>'}
 <h3>Derniers mouvements</h3><table class="tbl">${l.tx.filter(t=>/Envoi|Mobile|Reçu|Remb/.test(t.t)).slice(0,8).map(t=>`<tr><td>${esc(t.t)}</td><td class="${t.a<0?'neg':'pos'}">${t.a<0?'−':'+'}${fmt(Math.abs(t.a))}</td></tr>`).join('')||'<tr><td>Rien pour l’instant</td></tr>'}</table>`))};
ZA.openc=a=>{view.ov={t:'chat',id:a.dataset.id};renderOv()};
ZA.sendnum=()=>{const n=document.getElementById('pn'),m=document.getElementById('pa');if(!n||!m)return;const id=numToId(n.value),v=Math.round(+m.value.replace(/\D/g,''));
 if(!id)return toast('Numéro inconnu. Demande-le à la personne.');if(!(v>0))return toast('Montant invalide');if(L().cash<v)return toast('Solde insuffisant');ZA.sendai({dataset:{id,v}});setTimeout(()=>rr(),50)};
/* demandes d'argent des IA (boutons Accepter / Refuser) */
const _bub=bub;bub=function(m){let h=_bub(m);if(m.ask){const s=m.ask.s,id=m.ask.a;const st=s===1?'<small class="aks ok">✔ Envoyé</small>':s===2?'<small class="aks no">✖ Refusé</small>':s===3?'<small class="aks">⏳ Plus tard</small>':'';
  const btn=s===0||s===3?`<div class="akb"><button data-act="Z" data-k="askpay" data-m="${m.id}">Envoyer ${F_(id)}</button><button class="ghost" data-act="Z" data-k="askno" data-m="${m.id}">Refuser</button><button class="ghost" data-act="Z" data-k="asklater" data-m="${m.id}">Plus tard</button></div>`:'';
  h=h.replace('<span class="tm">','<div class="ask">🙏 '+F_(id)+btn+st+'</div><span class="tm">')}return h};
function findAsk(a){const id=openChat;if(!id)return null;const m=(S.chats[id]||[]).find(x=>x.id===a.dataset.m);return m&&m.ask?{id,m}:null}
ZA.askpay=a=>{const f=findAsk(a);if(!f||(f.m.ask.s!==0&&f.m.ask.s!==3))return;const v=f.m.ask.a,l=L();if(l.cash<v)return toast('Solde insuffisant');const st=cst(f.id);cash(-v,'Envoi à '+getDef(f.id).name);l.sent=(l.sent||0)+v;f.m.ask.s=1;st.aff=cl_(st.aff+2.5,0,100);st.mood=cl_(st.mood+1,-3,3);remember('🙏','Tu as aidé '+getDef(f.id).name+' ('+F_(v)+')');save();refreshChat();
 setTimeout(()=>{inc(f.id,pk(['Merci énormément 🙏 Je te le rends dès que possible.','Tu me sauves, vraiment. Merci 😭','C’est reçu ! Tu as un cœur en or 💛']))},900)};
ZA.askno=a=>{const f=findAsk(a);if(!f)return;f.m.ask.s=2;const st=cst(f.id);st.aff=cl_(st.aff-1.2,0,100);st.mood=cl_(st.mood-.6,-3,3);save();refreshChat();setTimeout(()=>inc(f.id,pk(['D’accord… je comprends. Je me débrouillerai.','Ok, pas de souci 😕','Hmm. Bon. Tant pis.'])),700)};
ZA.asklater=a=>{const f=findAsk(a);if(!f)return;f.m.ask.s=3;f.m.ask.later=L().day;save();refreshChat();toast('Tu répondras plus tard')};
/* ===== Solliciations de la famille, dépenses sociales, affaires troubles ===== */
function newSol(){const w=W(),l=L();if(w.sol.length>=3||Math.random()>.28)return;const base=ro(cl_((window.netWorth?netWorth():l.cash)*.004,4000,2500000),1000);
 w.sol.push({id:Date.now()+''+Math.floor(Math.random()*99),who:pk(NMF),why:pk(WHY),amt:base,day:l.day});toast('🤝 Une sollicitation t’attend (Obligations)',3500)}
ZA.sol=a=>{const w=W(),l=L(),i=w.sol.findIndex(x=>x.id===a.dataset.id);if(i<0)return;const s=w.sol[i],k=a.dataset.v;const fam=/Maman|Tonton|Grand|Tantie/.test(s.who);
 if(k==='full'||k==='half'){const v=k==='full'?s.amt:Math.round(s.amt/2);if(l.cash<v)return toast('Solde insuffisant');cash(-v,'Aide à '+s.who);l.rep=cl_(l.rep+(k==='full'?3:1),0,100);l.mo=cl_(l.mo+(k==='full'?5:2),0,100);toast('🤝 '+s.who+' te remercie !');addXp(5)}
 else{l.rep=cl_(l.rep-(fam?4:2),0,100);l.mo=cl_(l.mo-(fam?6:3),0,100);toast(fam?'La famille n’a pas apprécié…':'Tu as refusé.')}
 w.sol.splice(i,1);save();renderOv()};
const SOC=[['don','🏛️ Don au trésor du village',200000,'Le trésor reçoit la somme · réputation +4'],['fete','🥁 Fête pour tout le quartier',30000,'Moral +10 · réputation +4'],['mar','💍 Payer le mariage d’un cousin',60000,'Réputation +6 · moral +6'],['fun','⚰️ Funérailles dignes d’un ancien',80000,'Réputation +8 (très respecté au pays)'],['bourse','🎓 Bourses d’études pour 10 élèves',100000,'Réputation +5 · XP +30'],['chef','🎁 Cadeaux aux chefs coutumiers',50000,'Réputation +5 · soutien aux élections'],['sport','⚽ Maillots pour l’équipe du quartier',30000,'Moral +5 · réputation +2']];
ZA.soc=a=>{const w=W(),l=L(),x=SOC.find(s=>s[0]===a.dataset.v);if(!x)return;const c=ro(x[2]*wf(),1000);if(l.cash<c)return toast('Il faut '+F_(c));if((w.soc[x[0]]||0)>l.day-2)return toast('Laisse passer un peu de temps (2 jours)');
 cash(-c,x[1].replace(/^\S+\s/,''));w.soc[x[0]]=l.day;const k=x[0];
 if(k==='don'){if(window.vPay)vPay(c);l.rep=cl_(l.rep+4,0,100);news('🏛️',S.me.name+' a fait un don de '+F_(c)+' au village.',{me:1,pub:1})}
 else if(k==='fete'){l.mo=cl_(l.mo+10,0,100);l.rep=cl_(l.rep+4,0,100)}else if(k==='mar'){l.rep=cl_(l.rep+6,0,100);l.mo=cl_(l.mo+6,0,100)}else if(k==='fun'){l.rep=cl_(l.rep+8,0,100);l.mo=cl_(l.mo+3,0,100)}
 else if(k==='bourse'){l.rep=cl_(l.rep+5,0,100);addXp(30);news('🎓','Des bourses d’études offertes à 10 élèves par '+S.me.name+'.',{me:1,pub:1})}
 else if(k==='chef'){l.rep=cl_(l.rep+5,0,100);S.camp=(S.camp||0)+.04}else{l.mo=cl_(l.mo+5,0,100);l.rep=cl_(l.rep+2,0,100)}
 toast('✅ '+x[1].replace(/^\S+\s/,''),3000);save();renderOv()};
ZA.shady=a=>{const l=L(),v=vS();if(!v.me)return;const k=a.dataset.v,w=W();if((w.soc['s'+k]||0)>l.day-3)return toast('Pas deux fois de suite…');w.soc['s'+k]=l.day;
 if(k==='bribe'){const g=ro(350000*Math.pow(wf(),.7),10000);cash(g,'Pot-de-vin (permis)');if(Math.random()<.3){const fine=g*2;cash(-fine,'Amende (corruption)');l.rep=cl_(l.rep-18,0,100);news('🕵️','Scandale : le maire '+S.me.name+' pris la main dans le sac (pot-de-vin).',{me:1,pub:1});toast('🕵️ Scandale ! Amende '+F_(fine),4500)}else{l.rep=cl_(l.rep-2,0,100);toast('💼 +'+F_(g)+' (discret…)',3500)}}
 else{const g=Math.min(Math.max(0,v.treasury)*.06,5000000);if(g<=0)return toast('Trésor vide');vPay(-Math.round(g));cash(Math.round(g),'Marché public gonflé');if(Math.random()<.4){l.rep=cl_(l.rep-20,0,100);cash(-Math.round(g*1.5),'Amende (détournement)');news('🕵️','Enquête : le trésor de '+v.name+' amputé, le maire soupçonné.',{me:1,pub:1});toast('🕵️ Enquête ! Amende '+F_(g*1.5),4500)}else{l.rep=cl_(l.rep-4,0,100);toast('💼 +'+F_(g))}}
 save();renderOv()};
EXT.ov.obl=function(){const w=W(),l=L(),v=vS(),f=wf();
 setOv(page('🤝 Obligations et dépenses','Le train de vie, la famille, le pays',`<div class="kpis"><div><small>Portefeuille</small><b>${F_(l.cash)}</b></div><div><small>Fortune</small><b>${F_(window.netWorth?netWorth():l.cash)}</b></div><div><small>Réputation</small><b>${Math.round(l.rep)}</b></div></div>
 <p class="note">Plus tu es riche, plus on attend de toi. Les montants montent avec ta fortune. Une sollicitation ignorée plus de 3 jours est refusée automatiquement.</p>
 <h3>Sollicitations</h3>${w.sol.map(s=>`<div class="card2"><b>${esc(s.who)}</b><p class="note">demande ${F_(s.amt)} pour ${esc(s.why)}</p><div class="row2"><button data-act="Z" data-k="sol" data-id="${s.id}" data-v="full" ${l.cash>=s.amt?'':'disabled'}>Donner ${F_(s.amt)}</button><button class="ghost" data-act="Z" data-k="sol" data-id="${s.id}" data-v="half">Moitié</button><button class="ghost" data-act="Z" data-k="sol" data-id="${s.id}" data-v="no">Refuser</button></div></div>`).join('')||'<p class="note">Personne ne demande rien pour l’instant.</p>'}
 <h3>Dépenses sociales</h3>${SOC.map(x=>{const c=ro(x[2]*f,1000),cd=(w.soc[x[0]]||0)>l.day-2;return `<div class="ctl"><span>${x[1]}<br><small>${x[3]}</small></span><div><button data-act="Z" data-k="soc" data-v="${x[0]}" ${l.cash>=c&&!cd?'':'disabled'}>${F_(c)}</button></div></div>`}).join('')}
 ${v.me?`<h3>Affaires troubles</h3><p class="note">⚠️ Risque de scandale, d’amende et de chute de popularité. Tout finit par se savoir dans un petit pays.</p><div class="row2"><button class="ghost" data-act="Z" data-k="shady" data-v="bribe">💼 Pot-de-vin d’un entrepreneur</button><button class="ghost" data-act="Z" data-k="shady" data-v="gonfle">🧾 Marché public gonflé</button></div>`:''}`))};
/* ===== Budget du village : le Trésor paie conseillers, équipe de cabinet et policiers ===== */
window.payrollMonth=function(){const v=vS(),r=vrNew();let dep=0;if(v.me){for(const k in (r.cons||{}))dep+=Math.round(r.cons[k].sal/10);if(window.staffCost)dep+=staffCost()}return dep};
EXT.ov.budget=function(){const v=vS(),r=vrNew(),rev=VIL.rev(v),pay=payrollMonth(),pol=((r.pol||{}).ag||0)*800,tr=Math.round(v.treasury);
 const net=rev.net-pay/2;
 setOv(page('📒 Budget du village',v.me?'Tu es le maire':'Consultation',`<div class="kpis"><div><small>Trésor</small><b>${F_(tr)}</b></div><div><small>Recettes/jour</small><b>${F_(rev.imp+rev.tva+rev.pat+(rev.usi||0))}</b></div><div><small>Solde/jour</small><b class="${net<0?'neg':'pos'}">${F_(Math.round(net))}</b></div></div>
 <p class="note">Impôts ${F_(rev.imp)} · TVA ${F_(rev.tva)} · patentes ${F_(rev.pat)} · entretien −${F_(rev.cost)} (dont police ${F_(pol)}).<br>Salaires publics (conseillers et cabinet) : <b>${F_(pay)}</b> par mois (2 jours), <b>payés par le trésor, pas par toi</b>.${r.arr?'<br>⚠️ Arriérés de salaires : <b>'+F_(r.arr)+'</b> — les agents sont mécontents et le bonheur baisse.':''}</p>
 ${v.me?'<p class="note">Ton traitement de maire est versé chaque jour par l’État : il ne dépend pas du trésor du village.</p>':''}
 <h3>Leviers</h3><div class="row2"><button class="ghost" data-act="dom" data-d="conseil">🧑🏾‍💼 Conseil</button><button class="ghost" data-act="dom" data-d="equipe">👥 Cabinet</button></div><div class="row2"><button class="ghost" data-act="dom" data-d="vrp">⚙️ Impôts</button><button class="ghost" data-act="dom" data-d="police">🚓 Police</button></div>`))};
const _hp=VIL.happy;VIL.happy=function(v){let h=_hp(v);const a=(S.vr&&S.vr.arr)||0;if(a>0)h-=Math.min(12,a/40000);const c=W().crisis;if(c>0)h-=4;return Math.round(cl_(h,0,100))};
const _rv=VIL.rev;VIL.rev=function(v){const r=_rv(v);if(W().crisis>0){r.imp=Math.round(r.imp*.75);r.tva=Math.round(r.tva*.75);r.net=Math.round(r.net*.75)}return r};
/* ===== Journal du pays : écran ===== */
EXT.ov.news=function(){const n=(S.news||[]).slice(0,60),on=(window.NEWSR||[]).slice(0,40);
 const row=x=>`<div class="ctl"><span>${x.ic||'📰'} ${esc(x.t)}<br><small>${x.by?esc(x.by)+' · ':''}${x.day!=null?'Jour '+x.day:new Date(x.ts).toLocaleDateString('fr-FR')}${x.me?' · toi':''}</small></span></div>`;
 setOv(page('📰 Journal du pays','Ce qui s’est vraiment passé',`<p class="note">Seuls des faits réels du jeu apparaissent ici : mariages, naissances, scandales, élections, faillites… Quand tu es connecté, les grands événements sont partagés avec les autres joueurs.</p>
 ${on.length?'<h3>🌍 Autres joueurs</h3>'+on.map(row).join(''):''}<h3>🏡 Chez toi</h3>${n.map(row).join('')||'<p class="note">Rien pour l’instant.</p>'}`))};
/* ===== Conjoint qui travaille ===== */
const _cp=EXT.ov.couple;EXT.ov.couple=function(){_cp.apply(this,arguments);const id=S.partner,c=S.cp;if(!id||!c||c.id!==id||!cst(id).couple)return;const d=getDef(id),pad=document.querySelector('#ov .pad');if(!pad)return;const sal=pSal(d,c);
 const div=document.createElement('div');div.innerHTML=`<h3>💼 Son travail</h3><div class="ctl"><span><b>${esc(sup(d.job||'sans emploi'))}</b> · niveau ${(c.wk||0)+1}<br><small>Rapporte ${F_(sal)}/jour à la caisse commune (70 %)</small></span></div>`;pad.insertBefore(div,pad.querySelector('h3:nth-of-type(2)')||null)};
function pSal(d,c){const base=3500+(hs(d.job||d.id)%6000);return Math.round(base*(1+.22*(c.wk||0)))}
/* ===== Passage d'une journée ===== */
const _l=lifeDay;lifeDay=function(){_l();const l=L(),v=vS(),out=l.last||[],w=W(),worth=window.netWorth?netWorth():l.cash;
 /* train de vie selon le rang */
 const t=window.socialTier?socialTier():0;let ls=[0,2500,18000,110000,450000][t]||0;if(v.me)ls+=Math.round(.06*3000000*(.6+(window.approvalNow?approvalNow():60)/150));
 if(worth>20000000)ls+=Math.round((worth-20000000)*.0012);
 if(ls>0){cash(-ls,'Train de vie');out.push('🥂 Train de vie ('+(['Modeste','Aisé·e','Notable','Riche','Élite'][t])+') : −'+F_(ls))}
 /* sollicitations */
 w.sol=w.sol.filter(s=>{if(l.day-s.day>3){l.rep=cl_(l.rep-2,0,100);out.push('🤝 '+s.who+' : demande ignorée.');return false}return true});newSol();
 /* crises */
 if(w.crisis>0){w.crisis--;if(!w.crisis){out.push('📈 La crise économique est terminée.');news('📈','Fin de la crise économique.',{pub:1})}}
 else if(Math.random()<.035){w.crisis=6;for(const k in l.px)l.px[k]=Math.min(1.8,l.px[k]*1.12);out.push('📉 Crise économique : prix en hausse, recettes en baisse.');news('📉','Crise économique : le coût de la vie s’envole.',{pub:1})}
 /* argent et demandes des IA */
 for(const id of Object.keys(S.c)){if(!w.giv[id]||!isChar(id))continue;const d=getDef(id),st=S.c[id],tr=(d.traits||[]).join(' ').toLowerCase(),gen=/généreu|attention|chaleureu|bienveill|loyal|fidèle/.test(tr)?1.6:1,cheap=/économe|prudent|radin|calcul/.test(tr);
  if(st.aff>=40&&Math.random()<(.025+st.aff/4000)*gen&&!cheap){const a=ro(cl_(2000+st.aff*400+Math.random()*8000,2000,60000),500);cash(a,'Reçu de '+d.name);inc(id,pk(['Je t’envoie '+F_(a)+' par Mobile Money, offert de bon cœur 💛','Tiens, un petit cadeau : '+F_(a)+' 📲 Prends soin de toi !','J’ai pensé à toi : '+F_(a)+' viennent d’arriver 🎁']));out.push('📲 '+d.name+' t’a envoyé '+F_(a))}
  else if(st.aff>=15&&Math.random()<.05){const a=ro(cl_(worth*.004,3000,2000000),1000),pend=(S.chats[id]||[]).some(m=>m.ask&&(m.ask.s===0||m.ask.s===3));if(!pend){inc(id,pk(['Dis, tu peux me dépanner de '+F_(a)+' ? C’est un peu serré en ce moment 🙏','Je n’aime pas demander mais… '+F_(a)+' pour finir le mois, ça se peut ? 🙏','Petit coup de pouce de '+F_(a)+' s’il te plaît ? Je te remercie d’avance 🙏']),{ask:{a,s:0,day:l.day,n:0}})}}
  /* relance si pas de réponse */
  (S.chats[id]||[]).forEach(m=>{if(m.ask&&(m.ask.s===0||m.ask.s===3)&&l.day-(m.ask.later||m.ask.day)>=2&&m.ask.n<2){m.ask.n++;m.ask.later=l.day;st.mood=cl_(st.mood-.4,-3,3);inc(id,pk(['Alors, pour tout à l’heure… tu as vu mon message ? 🥺','Je t’ai écrit pour l’argent, tu m’as oublié(e) ? 😕','Je relance gentiment… c’est important pour moi 🙏']))}})}
 /* conjoint qui travaille */
 const c=S.cp;if(c&&S.partner&&c.id===S.partner&&cst(c.id).couple){const d=getDef(c.id),sal=pSal(d,c);c.joint=(c.joint||0)+Math.round(sal*.7);out.push('💼 '+d.name+' travaille ('+(d.job||'emploi')+') : +'+F_(Math.round(sal*.7))+' pour la caisse commune');
  if(Math.random()<.025&&(c.wk||0)<5){c.wk=(c.wk||0)+1;out.push('🎉 '+d.name+' a obtenu une promotion !');news('🎉',d.name+' (conjoint·e de '+S.me.name+') est promu·e.',{me:1})}}
 l.last=out;save();if(typeof rr==='function')rr()};
})();
