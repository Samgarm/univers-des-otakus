'use strict';
/* ===== Le Cercle — EN LIGNE : connexion, portefeuille, marché, duels, village en ligne, notifications, bouton retour ===== */
const VAPID_PUB='BLSFoNbC3YWL7v7A-Ckwv7taoE5S13ewg9CoRkTl_OF4tRTfch_B3hNVF7fht51OyxMkUJYMnbNO-yGuIo_96ag';
const LO={seen:{},mkt:[],duels:[],sc:{},uid:'',draft:{inf:40,cav:30,arc:30,form:'eq'},bet:0};
const online=()=>!!(typeof FR!=='undefined'&&FR.user&&FR.db);
const u8=b=>{const p='='.repeat((4-b.length%4)%4),r=atob((b+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
const val=id=>{const e=document.getElementById(id);return e?e.value:''};
/* ---------- Notifications push (via ton relais Cloudflare) ---------- */
async function notify(uid,title,body){try{if(!uid||!proxyUrl())return;const p=LO.sc[uid]||(LO.sc[uid]=FR.db.collection('users').doc(uid).get().then(s=>s.exists&&s.data().push?JSON.parse(s.data().push):null).catch(()=>null));const sub=await p;if(!sub)return;fetch(proxyUrl(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'push',sub,title,body:String(body).slice(0,120)})}).then(r=>r.json().then(j=>{window.PUSHLAST={ok:r.ok,status:r.status,j}}).catch(()=>{window.PUSHLAST={ok:r.ok,status:r.status}})).catch(e=>{window.PUSHLAST={err:String(e&&e.message||e)}})}catch(e){window.PUSHLAST={err:String(e&&e.message||e)}}}
async function pushEnable(){try{if(!online())return toast('Connecte-toi d’abord');if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return toast('Notifications non prises en charge ici');
 const p=await Notification.requestPermission();if(p!=='granted')return toast('Notifications refusées dans le navigateur');
 const reg=await navigator.serviceWorker.ready;const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID_PUB)});
 await FR.db.collection('users').doc(FR.user.uid).set({push:JSON.stringify(sub.toJSON())},{merge:true});S.set.push=1;save();toast('🔔 Notifications activées');if(view.ov&&view.ov.t==='opts')rr()}catch(e){toast('Notifications : '+(e.message||e))}}
/* ---------- Portefeuille ---------- */
async function sendMoney(phone,amt,kind,memo,toUid,toName){if(!online())throw new Error('Connecte-toi (menu Moi)');amt=Math.round(+amt);if(!(amt>0))throw new Error('Montant invalide');const l=L();
 if(!toUid){const d=String(phone).replace(/\D/g,'');if(d.length<6)throw new Error('Numéro invalide');const s=await FR.db.collection('phones').doc(d).get();if(!s.exists)throw new Error('Numéro introuvable : ton ami doit créer son compte');toUid=s.data().uid;toName=s.data().name}
 if(toUid===FR.user.uid)throw new Error('C’est ton propre numéro');
 const w=['pay','invest','sale','duel'].includes(kind);if(w){if(l.cash<amt)throw new Error('Solde insuffisant');cash(-amt,({pay:'Envoi à ',invest:'Investissement chez ',sale:'Achat à ',duel:'Duel perdu contre '}[kind])+toName)}
 try{await FR.db.collection('transfers').add({from:FR.user.uid,fromName:S.me.name,to:toUid,toName:toName||'',amt,kind,memo:String(memo||'').slice(0,80),ts:Date.now(),claimed:false})}catch(e){if(w)cash(amt);throw new Error(frErr(e))}
 if(kind==='pay')l.sent++;save();notify(toUid,'💸 '+S.me.name,'t’envoie '+fmt(amt)+' F'+(memo?' — '+memo:''));checkAch();return toUid}
function lifeOnlineStart(){if(!online())return;if(LO.uid===FR.user.uid)return;LO.uid=FR.user.uid;const uid=FR.user.uid,db=FR.db;
 try{db.collection('transfers').where('to','==',uid).where('claimed','==',false).onSnapshot(s=>s.docChanges().forEach(ch=>{if(ch.type==='added')claimT(Object.assign({id:ch.doc.id},ch.doc.data()))}),()=>{});
 db.collection('market').where('open','==',true).limit(40).onSnapshot(s=>{LO.mkt=s.docs.map(d=>Object.assign({id:d.id},d.data()));if(view.ov&&view.ov.t==='biz2'&&view.ov.s==='mkt')rr()},()=>{});
 db.collection('duels').where('ps','array-contains',uid).limit(30).onSnapshot(s=>{LO.duels=s.docs.map(d=>Object.assign({id:d.id},d.data())).sort((a,b)=>b.ts-a.ts);duelSync();if(view.ov&&view.ov.t==='duel')rr()},()=>{})}catch(e){}
 if(S.vr&&S.vr.code)vWatch(S.vr.code);
 if(S.set.push&&'Notification' in window&&Notification.permission==='granted')pushEnable();lifePublish()}
async function claimT(d){if(LO.seen[d.id])return;LO.seen[d.id]=1;const ref=FR.db.collection('transfers').doc(d.id);
 try{await FR.db.runTransaction(async t=>{const s=await t.get(ref);if(!s.exists||s.data().claimed)throw new Error('x');t.update(ref,{claimed:true})})}catch(e){return}
 const l=L(),a=d.amt;
 if(d.kind==='invest'){const b=S.b2,tot=b?b.inv.reduce((x,i)=>x+i.pct,0):1;if(b&&b.formal&&tot<.49){const pct=Math.min(.49-tot,a/(Math.max(b2Equity(b),20000)+a));b.cash+=a;b.inv.push({uid:d.from,name:d.fromName,pct,amt:a});toast('🤝 '+d.fromName+' investit '+F(a)+' ('+(pct*100).toFixed(1)+' %)');notify(d.from,'🤝 '+S.me.name,'accepte ton investissement');checkAch()}
  else sendMoney(null,a,'refund','Investissement refusé (entreprise non formelle ou complète)',d.from,d.fromName).catch(()=>{});save();return}
 cash(a,({pay:'Reçu de ',div:'Dividende de ',sale:'Vente à ',duel:'Gain de duel contre ',refund:'Remboursement de ',prize:'Prix de '}[d.kind]||'Reçu de ')+d.fromName);
 toast('👛 +'+F(a)+' de '+d.fromName+(d.memo?' — '+d.memo:''),4000);save();if(view.ov&&['wallet','life','bank'].includes(view.ov.t))rr()}
EXT.ov.wallet=function(){const l=L(),on=online();setOv(page('👛 Portefeuille','Argent virtuel entre amis',`
 <div class="kpis"><div><small>Disponible</small><b>${F(l.cash)}</b></div><div><small>Épargne</small><b>${F(l.sav)}</b></div><div><small>Fortune</small><b>${F(nw())}</b></div></div>
 ${on?`<h3>Envoyer de l’argent</h3><input id="wP" type="tel" placeholder="Numéro de ton ami" inputmode="tel"><input id="wA" type="number" placeholder="Montant en F" inputmode="numeric"><input id="wM" maxlength="60" placeholder="Message (facultatif)"><button class="cta" data-act="L" data-k="wsend">Envoyer</button>
 <h3>Investir dans l’entreprise d’un ami</h3><input id="iP" type="tel" placeholder="Numéro du patron" inputmode="tel"><input id="iA" type="number" placeholder="Montant en F" inputmode="numeric"><button class="ghost" data-act="L" data-k="winv">Investir</button><p class="note">Ta part = ton montant ÷ (valeur de l’entreprise + ton montant). Son entreprise doit être <b>formelle</b>, sinon tu es remboursé·e. Tu touches 70 % de ta part des bénéfices chaque jour.</p>
 <h3>Investisseurs dans mon entreprise</h3>${S.b2&&S.b2.inv.length?S.b2.inv.map(i=>`<p class="note">${esc(i.name)} : ${(i.pct*100).toFixed(1)} %</p>`).join(''):'<p class="note">Aucun.</p>'}`:'<p class="note">Pour envoyer et recevoir de l’argent entre amis, crée ton compte ou connecte-toi (onglet Moi).</p>'}
 <h3>Historique</h3><table class="tbl">${l.tx.slice(0,15).map(t=>`<tr><td>${esc(t.t)}</td><td class="${t.a<0?'neg':'pos'}">${t.a<0?'−':'+'}${fmt(Math.abs(t.a))}</td></tr>`).join('')||'<tr><td>—</td></tr>'}</table>
 <p class="note">Argent de jeu uniquement : il ne s’échange pas contre de l’argent réel.</p>`))};
/* ---------- Marché entre joueurs ---------- */
function b2Add(n,q,uc){const b=S.b2,t=b.stock.q+n;b.stock.qual=Math.round((b.stock.qual*b.stock.q+q*n)/t);b.stock.uc=(b.stock.uc*b.stock.q+uc*n)/t;b.stock.q=t}
function mktHTML(){const b=S.b2,T=BT[b.t];if(!online())return '<p class="note">Connecte-toi (onglet Moi) pour vendre et acheter entre joueurs.</p>';const me=FR.user.uid;
 const mine=LO.mkt.filter(x=>x.sUid===me),oth=LO.mkt.filter(x=>x.sUid!==me);
 return `<h3>Vendre mon stock aux joueurs</h3><p class="note">Stock : ${b.stock.q} ${T.item}</p><input id="mN" type="number" placeholder="Quantité" inputmode="numeric"><input id="mP" type="number" placeholder="Prix unitaire en F" inputmode="numeric" value="${Math.round(b.stock.uc*1.3)}"><button class="ghost" data-act="L" data-k="mlist">Mettre en vente</button>
 ${mine.map(x=>`<div class="ctl"><span>${x.qty} ${esc(x.item)} à ${F(x.price)}</span><div><button data-act="L" data-k="mcancel" data-v="${x.id}">Retirer</button></div></div>`).join('')}
 <h3>Offres des autres joueurs</h3>${oth.map(x=>`<div class="card2"><b>${esc(x.biz)}</b><br><small>${x.qty} ${esc(x.item)} · qualité ${x.q} · ${F(x.price)}/u · vendeur ${esc(x.sName)}</small><div class="row2">${[1,5,10].filter(n=>n<=x.qty).map(n=>`<button class="ghost" data-act="L" data-k="mbuy" data-v="${x.id}" data-n="${n}">Acheter ${n} (${F(n*x.price)})</button>`).join('')}</div></div>`).join('')||'<p class="note">Aucune offre pour l’instant.</p>'}`}
async function mList(){const b=S.b2,T=BT[b.t],n=Math.round(+val('mN')),p=Math.round(+val('mP'));if(!online())return;if(!(n>0&&p>0))return toast('Quantité et prix');if(n>b.stock.q)return toast('Stock insuffisant');
 b.stock.q-=n;try{await FR.db.collection('market').add({sUid:FR.user.uid,sName:S.me.name,biz:b.name,type:b.t,item:T.item,qty:n,price:p,q:b.stock.qual,open:true,ts:Date.now()});toast('🛍️ Mis en vente')}catch(e){b.stock.q+=n;toast(frErr(e))}save();rr()}
async function mCancel(id){const ref=FR.db.collection('market').doc(id);try{const s=await ref.get();if(s.exists&&s.data().sUid===FR.user.uid){S.b2.stock.q+=s.data().qty;await ref.delete();save()}}catch(e){toast(frErr(e))}rr()}
async function mBuy(id,n){const l=L(),ref=FR.db.collection('market').doc(id);let o;
 try{await FR.db.runTransaction(async t=>{const s=await t.get(ref);if(!s.exists)throw new Error('Offre disparue');o=s.data();if(!o.open||o.qty<n)throw new Error('Plus assez de stock');if(l.cash<n*o.price)throw new Error('Solde insuffisant');t.update(ref,{qty:o.qty-n,open:o.qty-n>0})});
  await sendMoney(null,n*o.price,'sale',n+' '+o.item,o.sUid,o.sName);
  if(S.b2){b2Add(n,o.q,o.price)}else{if(o.type==='restaurant')l.sat=cl(l.sat+25*n,0,100);else if(o.type==='atelier')l.mo=cl(l.mo+15*n,0,100);else l.mo=cl(l.mo+3*n,0,100)}
  toast('✅ Achat de '+n+' '+o.item);save()}catch(e){toast(e.message||frErr(e))}rr()}
/* ---------- Duels ---------- */
const DU={inf:['🛡️','Infanterie'],cav:['🐎','Cavalerie'],arc:['🏹','Archers']};
function duelCalc(d){let h=0;for(const c of d.id)h=(h*31+c.charCodeAt(0))>>>0;const terr=['plaine','forêt','colline'][h%3],tm={plaine:{inf:1,cav:1.25,arc:1},'forêt':{inf:1,cav:.85,arc:1.3},colline:{inf:1.25,cav:.9,arc:1.05}}[terr];
 const FM={off:[1.1,.9],eq:[1,1],def:[.9,1.1]},beats={inf:'cav',cav:'arc',arc:'inf'},by={cav:'inf',arc:'cav',inf:'arc'};
 const part=(X,Y)=>{const o={};for(const t in beats)o[t]=X[t]*tm[t]*(1+.6*Y[beats[t]]/100-.6*Y[by[t]]/100);return o};
 const pa=part(d.aArmy,d.bArmy),pb=part(d.bArmy,d.aArmy),sum=o=>o.inf+o.cav+o.arc,nz=((h>>3)%1000)/1000-.5;
 const sa=sum(pa)*FM[d.aArmy.form][0]/FM[d.bArmy.form][1]*(1+nz*.12),sb=sum(pb)*FM[d.bArmy.form][0]/FM[d.aArmy.form][1]*(1-nz*.12);
 const log=['Terrain : '+terr+'.'];[['arc','🏹 Les archers ouvrent le feu'],['cav','🐎 La cavalerie charge'],['inf','🛡️ Les fantassins s’affrontent']].forEach(([t,x])=>{log.push(x+' : avantage '+(Math.abs(pa[t]-pb[t])<2?'nul':(pa[t]>pb[t]?d.aName:d.bName)))});
 return{terr,sa:Math.round(sa),sb:Math.round(sb),w:Math.abs(sa-sb)<1?'d':sa>sb?'a':'b',log}}
function duelSync(){const l=L();if(!online())return;const me=FR.user.uid;LO.duels.forEach(d=>{if(d.status!=='done'||l.duelPaid[d.id])return;l.duelPaid[d.id]=1;const r=duelCalc(d);if(r.w==='d')return save();const iA=d.a===me,won=(r.w==='a')===iA;
 if(won){l.wins++;addXp(15);toast('🏆 Duel gagné contre '+(iA?d.bName:d.aName),4000);checkAch()}else{l.losses++;const pay=Math.min(d.bet,Math.max(0,l.cash));toast('💀 Duel perdu contre '+(iA?d.bName:d.aName));if(pay>0)sendMoney(null,pay,'duel','Duel',iA?d.b:d.a,iA?d.bName:d.aName).catch(()=>{})}
 lifePublish();save()})}
const armyBox=()=>{const d=LO.draft,t=d.inf+d.cav+d.arc;return `<div class="card2">${Object.entries(DU).map(([k,n])=>`<div class="ctl"><span>${n[0]} ${n[1]}</span><div><button data-act="L" data-k="dr" data-v="${k}:-10">−</button><b>${d[k]}</b><button data-act="L" data-k="dr" data-v="${k}:10" ${t>=100?'disabled':''}>+</button></div></div>`).join('')}<p class="note">Points : <b class="${t===100?'pos':'neg'}">${t}/100</b> · Triangle : 🛡️ bat 🐎, 🐎 bat 🏹, 🏹 bat 🛡️</p><div class="row2">${[['off','Offensive'],['eq','Équilibrée'],['def','Défensive']].map(([k,n])=>`<button class="${d.form===k?'cta':'ghost'}" data-act="L" data-k="dr" data-v="form:${k}">${n}</button>`).join('')}</div></div>`};
EXT.ov.duel=function(){const l=L();if(!online()){setOv(page('⚔️ Duels','Affronte tes amis','<p class="note">Connecte-toi (onglet Moi) pour défier de vrais amis.</p>'));return}
 const me=FR.user.uid;setOv(page('⚔️ Duels','Victoires : '+l.wins+' · Défaites : '+l.losses,`<h3>Ton armée (100 points)</h3>${armyBox()}
 <h3>Défier un ami</h3><input id="dP" type="tel" placeholder="Numéro de ton ami" inputmode="tel"><div class="row2">${[0,1000,5000,20000].map(b=>`<button class="${LO.bet===b?'cta':'ghost'}" data-act="L" data-k="dbet" data-v="${b}">Mise ${b?fmt(b):'0'}</button>`).join('')}</div><button class="cta" data-act="L" data-k="dnew">⚔️ Lancer le défi</button>
 <h3>Mes combats</h3>${LO.duels.map(d=>{const iA=d.a===me,opp=iA?d.bName:d.aName;let s;
  if(d.status==='open')s=iA?`<p class="note">⏳ Défi envoyé à ${esc(opp)} · mise ${F(d.bet)}</p>`:`<p class="note">📨 ${esc(opp)} te défie · mise ${F(d.bet)} (règle ton armée ci-dessus)</p><div class="row2"><button class="cta" data-act="L" data-k="dacc" data-v="${d.id}">Accepter</button><button class="ghost" data-act="L" data-k="ddec" data-v="${d.id}">Refuser</button></div>`;
  else if(d.status==='done'){const r=duelCalc(d),won=r.w!=='d'&&((r.w==='a')===iA);s=`<p class="note">${r.w==='d'?'🤝 Égalité':won?'🏆 Victoire':'💀 Défaite'} contre ${esc(opp)} · ${r.sa} contre ${r.sb}</p><p class="note">${r.log.join('<br>')}</p>`}
  else s='<p class="note">Refusé</p>';return `<div class="card2"><b>${esc(d.aName)} ⚔️ ${esc(d.bName)}</b>${s}</div>`}).join('')||'<p class="note">Aucun combat pour l’instant.</p>'}`))};
async function duelNew(){const d=LO.draft,t=d.inf+d.cav+d.arc;if(t!==100)return toast('Répartis exactement 100 points');const bet=LO.bet||0,l=L();if(l.cash<bet)return toast('Mise trop haute');
 const ph=val('dP').replace(/\D/g,'');if(ph.length<6)return toast('Numéro invalide');try{const s=await FR.db.collection('phones').doc(ph).get();if(!s.exists)return toast('Numéro introuvable');const o=s.data();if(o.uid===FR.user.uid)return toast('C’est toi !');
  await FR.db.collection('duels').add({ps:[FR.user.uid,o.uid],a:FR.user.uid,b:o.uid,aName:S.me.name,bName:o.name,bet,aArmy:{inf:d.inf,cav:d.cav,arc:d.arc,form:d.form},bArmy:null,status:'open',ts:Date.now()});notify(o.uid,'⚔️ '+S.me.name,'te défie en duel'+(bet?' (mise '+fmt(bet)+' F)':''));toast('⚔️ Défi envoyé')}catch(e){toast(frErr(e))}}
async function duelAcc(id){const d=LO.draft,t=d.inf+d.cav+d.arc;if(t!==100)return toast('Répartis exactement 100 points');const x=LO.duels.find(z=>z.id===id);if(L().cash<x.bet)return toast('Tu n’as pas la mise');
 try{await FR.db.collection('duels').doc(id).update({bArmy:{inf:d.inf,cav:d.cav,arc:d.arc,form:d.form},status:'done'});notify(x.a,'⚔️ '+S.me.name,'a accepté ton duel')}catch(e){toast(frErr(e))}}
/* ---------- Village en ligne ---------- */
function vWatch(code){if(FR.unsub.vil)FR.unsub.vil();FR.unsub.vil=FR.db.collection('villages').doc(code).onSnapshot(s=>{if(!s.exists){FR.vil=null;return}const o=s.data();FR.vil=o;const me=FR.user.uid,cnt={};Object.entries(o.votes||{}).forEach(([u,c])=>{if((o.members||[]).includes(c))cnt[c]=(cnt[c]||0)+1});
  const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];if(top&&top!==o.mayor&&cnt[top]>(cnt[o.mayor]||0)&&(o.members||[]).includes(me))s.ref.update({mayor:top,mayorName:(o.names||{})[top]||''}).catch(()=>{});
  if(o.mayor===me&&!L().wasMayor){L().wasMayor=1;checkAch();toast('👑 Tu es élu·e maire !')}if(view.ov&&view.ov.t==='vrp')rr()},()=>{})}
/* ---------- Connexion / inscription ---------- */
function authScreen(){const m=view.auth||'up',eye=id=>`<button type="button" class="lnk" data-act="eye" data-t="${id}" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:20px">👁</button>`;
 return `<div class="onb"><div class="logo">✦</div><h1>Le Cercle</h1><p>Ton monde de rencontres, d’amis et de projets.</p>
 <div class="row2"><button class="${m==='up'?'cta':'ghost'}" data-act="amode" data-v="up">Créer un compte</button><button class="${m==='in'?'cta':'ghost'}" data-act="amode" data-v="in">Se connecter</button></div>
 ${m==='up'?'<label>Ton nom ou prénom</label><input id="aN" maxlength="20" placeholder="Samuel" autocomplete="off">':''}
 <label>Numéro de téléphone</label><input id="aP" type="tel" inputmode="tel" placeholder="Ex : 0707070707" autocomplete="off">
 <label>Mot de passe</label><div style="position:relative"><input id="aW" type="password" placeholder="6 caractères minimum" autocomplete="off" style="padding-right:48px">${eye('#aW')}</div>
 ${m==='up'?'<label>Tu veux rencontrer</label><div class="seg" id="oPref"><button data-v="f">Des femmes</button><button data-v="m">Des hommes</button><button class="on" data-v="tous">Tout le monde</button></div><p class="note">Pas de SMS : ton numéro est ton identifiant. Les personnages sont fictifs, créés avec l’IA.</p>':''}
 <p class="note" id="aM"></p><button class="cta" data-act="asub">${m==='up'?'Créer mon compte et entrer':'Me connecter'}</button>
 <button class="lnk" data-act="aoff" style="margin-top:14px">Continuer sans compte (hors ligne)</button></div>`}
EXT.act.amode=a=>{view.auth=a.dataset.v;render()};
EXT.act.aoff=()=>{view.auth='off';render()};
EXT.act.eye=a=>{const i=document.querySelector(a.dataset.t);if(i)i.type=i.type==='password'?'text':'password'};
EXT.act.asub=async()=>{const m=view.auth||'up',msg=t=>{const e=document.getElementById('aM');if(e)e.textContent=t};msg('Un instant…');
 try{if(m==='up'){const n=val('aN').trim();if(!n)return msg('Entre ton nom');S.me.name=n;S.me.pref=(document.querySelector('#oPref .on')||{dataset:{v:'tous'}}).dataset.v;await frSign('up',val('aP'),val('aW'))}
  else{await frSign('in',val('aP'),val('aW'));let n='';try{const s=await FR.db.collection('users').doc(FR.auth.currentUser.uid).get();n=s.exists?s.data().name:''}catch(e){}S.me.name=n||'Ami';S.me.pref='tous'}
  startWorld();onOpen();save();render()}catch(e){if(m==='up')S.me.name='';msg('⚠️ '+e.message)}};
/* ---------- Actions du jeu ---------- */
EXT.act.L=function(a){const l=L(),k=a.dataset.k,v=a.dataset.v;let done=0;
 try{switch(k){
 case 'buy':buy(a.dataset.s,a.dataset.i);return;
 case 'dep':if(l.cash<+v)return toast('Solde insuffisant');cash(-v,'Épargne');l.sav+= +v;done=1;break;
 case 'wd':if(l.sav<+v)return toast('Épargne insuffisante');l.sav-= +v;cash(+v,'Retrait épargne');done=1;break;
 case 'loan':l.loan=Math.round(+v*1.08);l.due=l.day+10;cash(+v,'Prêt');done=1;break;
 case 'pay':{const x=Math.min(+v,l.loan,Math.max(0,l.cash));if(x<=0)return toast('Rien à payer');cash(-x,'Remboursement');l.loan-=x;if(l.loan<=0){l.loan=0;l.loans++;l.score=Math.min(100,l.score+5);toast('✅ Prêt remboursé')}done=1;break}
 case 'job':l.job=v;done=1;break;
 case 'home':l.home=v;done=1;break;
 case 'talk':{const n=NPCS.find(x=>x.id===v);if(l.talk[v]===l.day)return toast(n.n+' : « On s’est déjà parlé aujourd’hui ! »');l.talk[v]=l.day;l.rep=cl(l.rep+1,0,100);l.cnt.talk=(l.cnt.talk||0)+1;toast(n.e+' '+n.n+' : « '+pk(n.lines)+' »',4000);done=1;break}
 case 'svc':{const n=NPCS.find(x=>x.id===v),s=n.sv;if(l.cash<s[1])return toast('Pas assez d’argent');if(s[1])cash(-s[1],n.n);s[2](l);if(v!=='kader')toast('✅ '+s[0].split(' (')[0]);done=1;break}
 case 'claim':{const q=l.qs[+v],t=QT.find(x=>x.k===q.k);if((l.cnt[q.k]||0)<t.n||l.done[v])return;cash(t.r,'Quête');l.rep=cl(l.rep+2,0,100);l.done[v]=1;addXp(5);toast('🎁 +'+F(t.r));done=1;break}
 case 'donate':if(l.cash<+v)return toast('Solde insuffisant');cash(-v,'Don au village');vPay(+v);l.cnt.donate=1;l.rep=cl(l.rep+(+v>=2000?3:1),0,100);toast('🤝 Merci !');done=1;break;
 case 'build':{const vs=vS(),c=20000*((vs.works[v]||0)+1);if(vs.treasury<c)return;if(vs.on)FR.db.collection('villages').doc(S.vr.code).update({treasury:firebase.firestore.FieldValue.increment(-c),['works.'+v]:(vs.works[v]||0)+1}).catch(e=>toast(frErr(e)));else{S.vr.treasury-=c;S.vr.works[v]=(S.vr.works[v]||0)+1}toast('🏗️ Travaux terminés');done=1;break}
 case 'tax':case 'rent':{const vs=vS(),f=k==='tax'?'tax':'rentMul',nv=k==='tax'?cl(vs.tax+ +v,0,30):Math.round(cl(vs.rentMul+ +v,.5,2)*10)/10;if(vs.on)FR.db.collection('villages').doc(S.vr.code).update({[f]:nv}).catch(e=>toast(frErr(e)));else S.vr[f]=nv;done=1;break}
 case 'elect':{if(l.cash<5000)return toast('Campagne : 5 000 F');cash(-5000,'Campagne électorale');S.vr.elDay=l.day;if(Math.random()<(window.winP?winP():cl((l.rep-40)/60,.1,.85))){S.vr.mayor='me';S.vr.term=0;l.wasMayor=1;toast('👑 Tu es élu·e maire !',4000);checkAch()}else toast('🗳️ Battu·e cette fois. Gagne en réputation.');done=1;break}
 case 'vote':FR.db.collection('villages').doc(S.vr.code).update({['votes.'+FR.user.uid]:v}).catch(e=>toast(frErr(e)));return;
 case 'vcreate':{if(!online())return;const n=val('vN').trim()||'Village de '+S.me.name,code=Math.random().toString(36).slice(2,7).toUpperCase(),me=FR.user.uid;FR.db.collection('villages').doc(code).set({name:n,mayor:me,mayorName:S.me.name,tax:10,rentMul:1,treasury:0,works:{},members:[me],names:{[me]:S.me.name},votes:{},ts:Date.now()}).then(()=>{S.vr.code=code;save();vWatch(code);toast('🏘️ Village créé. Code : '+code)}).catch(e=>toast(frErr(e)));return}
 case 'vjoin':{const code=val('vC').trim().toUpperCase(),me=FR.user.uid;if(!code)return;FR.db.collection('villages').doc(code).update({members:firebase.firestore.FieldValue.arrayUnion(me),['names.'+me]:S.me.name}).then(()=>{S.vr.code=code;save();vWatch(code);toast('🏘️ Bienvenue !')}).catch(()=>toast('Village introuvable ou refusé'));return}
 case 'vleave':if(FR.unsub.vil)FR.unsub.vil();FR.vil=null;S.vr.code='';done=1;break;
 case 'day':{const left=l.lastDay+RATE[l.rate][0]-Date.now();if(left>0)return toast('Pas encore…');lifeDay();return}
 case 'rate':l.rate=v;done=1;break;case 'diff':l.diff=v;done=1;break;
 case 'resetlife':if(!confirm('Tout recommencer (argent, entreprise, village) ?'))return;S.life=null;S.b2=null;S.vr=null;L();done=1;break;
 case 'wsend':sendMoney(val('wP'),val('wA'),'pay',val('wM')).then(()=>{toast('✅ Envoyé');rr()}).catch(e=>toast(e.message));return;
 case 'winv':sendMoney(val('iP'),val('iA'),'invest','Investissement').then(()=>{toast('🤝 Proposition envoyée');rr()}).catch(e=>toast(e.message));return;
 case 'mlist':mList();return;case 'mcancel':mCancel(v);return;case 'mbuy':mBuy(v,+a.dataset.n);return;
 case 'dr':{const[f,x]=v.split(':'),d=LO.draft;if(f==='form')d.form=x;else{const nv=d[f]+ +x;if(nv<0||nv>100)return;if(+x>0&&d.inf+d.cav+d.arc>=100)return;d[f]=nv}rr();return}
 case 'dbet':LO.bet=+v;rr();return;case 'dnew':duelNew();return;case 'dacc':duelAcc(v);return;
 case 'ddec':FR.db.collection('duels').doc(v).update({status:'refused'}).catch(()=>{});return;
 case 'push':pushEnable();return;
 default:{const r=(S.b2||k==='b2new')?b2act(k,a):0;if(r===2){rr();return}done=r}}
 }catch(e){console.error(e);toast('⚠️ '+(e.message||e))}
 if(done){checkAch();save();rr()}};
/* ---------- Bouton retour du téléphone ---------- */
let ovKey='',prevOv=null,ovStack=[],hd=0,skipPush=0,ignorePop=0,exitArm=0;
const keyOf=v=>v?v.t+':'+(v.id||''):'';
const _renderOv=renderOv;
renderOv=function(){const v=view.ov,k=keyOf(v);
 if(!skipPush&&k!==ovKey){if(v){if(prevOv)ovStack.push(prevOv);try{history.pushState({cl:1},'')}catch(e){}hd++}else if(hd>0){const n=hd;hd=0;ovStack=[];ignorePop++;try{history.go(-n)}catch(e){ignorePop--}}}
 ovKey=k;prevOv=v;_renderOv()};
function closeTop(){if(ovStack.length){skipPush=1;view.ov=ovStack.pop();renderOv();skipPush=0}else{if(typeof openChat!=='undefined'&&openChat)openChat=null;skipPush=1;view.ov=null;renderOv();skipPush=0;renderMain();render()}}
function goBack(){if(hd>0)history.back();else closeTop()}
window.addEventListener('popstate',()=>{if(ignorePop>0){ignorePop--;return}
 if(view.ov){hd=Math.max(0,hd-1);closeTop();return}
 try{history.pushState({cl:1,g:1},'')}catch(e){}
 if(view.tab!=='home'){view.tab='home';renderMain();render();return}
 if(!exitArm){exitArm=1;toast('Appuie encore pour quitter');setTimeout(()=>exitArm=0,2200)}else{exitArm=0;ignorePop+=2;history.go(-2)}});
try{history.replaceState({cl:1,root:1},'');history.pushState({cl:1,g:1},'')}catch(e){}
/* ---------- Branchements ---------- */
const _frStart=frStart;frStart=function(){_frStart.apply(this,arguments);try{lifeOnlineStart()}catch(e){}};
const _frSend=frSend;frSend=async function(chatId,m){await _frSend(chatId,m);try{const c=FR.chats[chatId]||{};(c.members||[]).filter(u=>u!==FR.user.uid).forEach(u=>notify(u,c.group?(c.title||'Groupe')+' · '+S.me.name:S.me.name,m.type==='text'?m.t:m.type==='img'?'📷 Photo':'🎤 Vocal'))}catch(e){}};
if(FR&&FR.user)try{lifeOnlineStart()}catch(e){}
safeRender();
