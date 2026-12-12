'use strict';
/* ===== Le Cercle — amis réels (Firebase : numéro + mot de passe) ===== */
const FB_CONF={apiKey:"AIzaSyApZ3YAv6JufyarD3mh1YizWlRarVu5sOM",authDomain:"le-cercle-446de.firebaseapp.com",projectId:"le-cercle-446de",storageBucket:"le-cercle-446de.firebasestorage.app",messagingSenderId:"761408762278",appId:"1:761408762278:web:420b59cf8368ebe9a65f67"};
const FBV='10.12.2';
const FR={loading:null,user:null,chats:{},msgs:{},status:[],unsub:{},err:'',lastTs:{},fund:null,fundE:[]};
let openRC=null;
const hueOf=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
const frEmail=p=>String(p).replace(/\D/g,'')+'@lecercle.app';
function frErr(e){const c=(e&&e.code)||'',m=(e&&e.message)||'';return c.includes('email-already')?'Ce numéro a déjà un compte : connecte-toi.':/wrong-password|invalid-credential|invalid-login/.test(c)?'Numéro ou mot de passe incorrect.':c.includes('user-not-found')?'Aucun compte avec ce numéro.':c.includes('operation-not-allowed')?'Dans Firebase, active « E-mail/Mot de passe » (Authentication).':c.includes('weak-password')?'Mot de passe trop faible (6 caractères minimum).':/network|unavailable/.test(c)?'Pas de connexion.':c.includes('permission')?'Règles Firestore à publier (voir le guide).':c.includes('too-many')?'Trop d’essais, patiente un peu.':(m||'Erreur')}
function frLoad(){
 if(FR.loading)return FR.loading;
 const add=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Connexion impossible : vérifie ton réseau.'));document.head.appendChild(s)});
 FR.loading=(async()=>{
  if(!window.firebase){const b='https://www.gstatic.com/firebasejs/'+FBV+'/';await add(b+'firebase-app-compat.js');await add(b+'firebase-auth-compat.js');await add(b+'firebase-firestore-compat.js')}
  if(!firebase.apps.length)firebase.initializeApp(FB_CONF);
  FR.auth=firebase.auth();FR.db=firebase.firestore();
  FR.auth.onAuthStateChanged(u=>{FR.user=u;if(u)frStart();else frStop();frRefresh()});
 })().catch(e=>{FR.loading=null;FR.err=e.message;throw e});
 return FR.loading}
function frRefresh(){try{if(typeof view!=='undefined'&&!view.ov&&(view.tab==='chats'||view.tab==='me'||view.tab==='status'))renderMain()}catch(e){}}
function frStop(){Object.values(FR.unsub).forEach(f=>{try{f()}catch(e){}});FR.unsub={};FR.chats={};FR.msgs={};FR.status=[]}
function frStart(){
 frStop();const u=FR.user;
 FR.unsub.chats=FR.db.collection('chats').where('members','array-contains',u.uid).onSnapshot(s=>{
  s.docChanges().forEach(ch=>{const d=Object.assign({id:ch.doc.id},ch.doc.data()),old=FR.lastTs[d.id];
   FR.chats[d.id]=d;FR.lastTs[d.id]=d.lastTs||0;
   if(old!==undefined&&d.lastTs>old&&d.lastFrom&&d.lastFrom!==u.uid&&openRC!==d.id&&S.set.notif)toast('👤 '+frTitle(d)+' : '+(d.lastText||'').slice(0,50))});
  frRefresh()},e=>{FR.err=frErr(e);frRefresh()});
 FR.unsub.status=FR.db.collection('status').where('ts','>',Date.now()-864e5).onSnapshot(s=>{FR.status=s.docs.map(d=>Object.assign({id:d.id},d.data()));frRefresh()},()=>{})}
async function frSign(mode,phone,pw){
 const digits=String(phone).replace(/\D/g,'');
 if(digits.length<6)throw new Error('Numéro invalide');if(String(pw).length<6)throw new Error('Mot de passe : 6 caractères minimum');
 await frLoad();
 try{
  if(mode==='up'){const c=await FR.auth.createUserWithEmailAndPassword(frEmail(digits),pw);
   await FR.db.collection('users').doc(c.user.uid).set({name:S.me.name,phone:digits,nameL:norm(S.me.name),ts:Date.now()});
   await FR.db.collection('phones').doc(digits).set({uid:c.user.uid,name:S.me.name})}
  else await FR.auth.signInWithEmailAndPassword(frEmail(digits),pw);
  S.me.fr=1;S.me.phone=digits;save()}catch(e){throw new Error(frErr(e))}}
const frOther=c=>(c.members||[]).find(u=>u!==FR.user.uid);
const frTitle=c=>c.group?(c.title||'Groupe'):((c.names||{})[frOther(c)]||'Ami');
const frUnread=c=>!!(c.lastTs&&c.lastFrom&&c.lastFrom!==FR.user.uid&&c.lastTs>((S.me.rread||{})[c.id]||0));
function frContacts(){const m={};Object.values(FR.chats).forEach(c=>{if(!c.group){const o=frOther(c);if(o)m[o]=frTitle(c)}});return Object.entries(m).map(([uid,name])=>({uid,name}))}
async function frOpenWith(uid,name){
 const id=[FR.user.uid,uid].sort().join('_');
 await FR.db.collection('chats').doc(id).set({members:[FR.user.uid,uid],names:{[FR.user.uid]:S.me.name,[uid]:name},group:false},{merge:true});
 return id}
async function frSend(chatId,m){
 m.from=FR.user.uid;m.ts=Date.now();m.fname=S.me.name;
 await FR.db.collection('chats').doc(chatId).collection('m').add(m);
 await FR.db.collection('chats').doc(chatId).update({lastTs:m.ts,lastFrom:m.from,lastText:m.type==='text'?String(m.t).slice(0,60):m.type==='img'?'📷 Photo':'🎤 Vocal'})}
function frSendBlob(blob,dur){const r=new FileReader();r.onload=()=>{if(String(r.result).length>700000)return toast('Vocal trop long');frSend(openRC,{type:'voice',data:r.result,dur}).catch(e=>toast(frErr(e)))};r.readAsDataURL(blob)}
function frListen(id){frUnlisten(id);FR.unsub['m'+id]=FR.db.collection('chats').doc(id).collection('m').orderBy('ts').limitToLast(150).onSnapshot(s=>{FR.msgs[id]=s.docs.map(d=>Object.assign({id:d.id},d.data()));if(openRC===id){S.me.rread=S.me.rread||{};S.me.rread[id]=Date.now();refreshRC()}},e=>toast(frErr(e)))}
function frUnlisten(id){const f=FR.unsub['m'+id];if(f){try{f()}catch(e){}delete FR.unsub['m'+id]}}
function frPublish(s,img){const im=img||s._img;delete s._img;if(!FR.user)return;const d={uid:FR.user.uid,name:S.me.name,text:s.text||'',bg:s.bg||'',ts:s.ts};if(im&&im.length<650000)d.data=im;FR.db.collection('status').add(d).catch(e=>toast(frErr(e)))}

/* ---------- blocs d'interface ---------- */
FR.listHTML=function(){
 if(!S.me.fr)return `<div class="ev"><small>👥 Amis</small><b>Retrouve tes vrais amis</b><p>Crée ton compte avec ton numéro pour discuter, partager des statuts, faire des groupes et gérer une caisse commune.</p><div class="evb"><button data-act="tab" data-k="me">Créer mon compte</button></div></div>`;
 if(!FR.user)return `<p class="note" style="margin:0 16px">${FR.err?'⚠️ '+esc(FR.err)+' <button class="lnk" data-act="frretry">Réessayer</button>':'Connexion à tes amis…'}</p>`;
 const list=Object.values(FR.chats).sort((a,b)=>(b.lastTs||0)-(a.lastTs||0));
 return `<div class="frh"><b>👥 Mes amis</b><span><button data-act="fradd">➕ Ajouter</button><button data-act="frgrp">👥 Groupe</button></span></div>${FR.err?`<p class="note" style="margin:0 16px">⚠️ ${esc(FR.err)}</p>`:''}
 ${list.map(c=>`<button class="row" data-act="ropen" data-id="${c.id}"><div class="av" style="--h:${hueOf(frTitle(c))}">${c.group?'👥':'🙂'}</div><div class="rc"><div class="rt"><b>${esc(frTitle(c))}</b><time>${c.lastTs?hm(c.lastTs):''}</time></div><div class="rs">${esc(c.lastText||'Dis bonjour 👋')}</div></div>${frUnread(c)?'<b class="badge">●</b>':''}</button>`).join('')||'<p class="note" style="margin:0 16px 8px">Aucun ami pour l’instant. Touche « Ajouter » et cherche un nom ou un numéro.</p>'}
 <div class="sep"></div>`};
FR.statusHTML=function(){
 if(!FR.user)return'';const ok=new Set();Object.values(FR.chats).forEach(c=>(c.members||[]).forEach(u=>ok.add(u)));
 const by={};FR.status.filter(s=>s.uid!==FR.user.uid&&ok.has(s.uid)).sort((a,b)=>a.ts-b.ts).forEach(s=>{(by[s.uid]=by[s.uid]||[]).push(s)});
 const ids=Object.keys(by);if(!ids.length)return'';
 return `<h3>Amis</h3>`+ids.map(u=>{const l=by[u][by[u].length-1];return `<button class="row" data-act="frsv" data-u="${u}"><div class="av ring" style="--h:${hueOf(l.name)}">🙂</div><div class="rc"><div class="rt"><b>${esc(l.name)}</b><time>${hm(l.ts)}</time></div><div class="rs">${esc(l.text||'📷 Photo')}</div></div></button>`}).join('')};
FR.meHTML=function(){
 if(S.me.fr&&FR.user)return `<h3>Mon compte Le Cercle</h3><p class="sub">✅ Connecté · +${esc(S.me.phone||'')}</p><div class="row2"><button class="ghost" data-act="fradd">➕ Ajouter un ami</button><button class="ghost" data-act="frgrp">👥 Nouveau groupe</button></div><button class="ghost" data-act="L" data-k="push" style="width:100%;margin-bottom:8px">🔔 Activer les notifications</button><button class="ghost danger" data-act="frout" style="width:100%">Se déconnecter</button>`;
 return `<h3>Mon compte Le Cercle</h3><p class="note">Pas de SMS : ton numéro sert d’identifiant, avec un mot de passe que tu choisis (6 caractères minimum). Tes amis te retrouvent avec ce numéro.</p>
 <label>Numéro de téléphone</label><input id="frP" type="tel" inputmode="tel" placeholder="Ex : 0707070707" value="${esc(S.me.phone||'')}" autocomplete="off">
 <label>Mot de passe</label><input id="frW" type="password" placeholder="6 caractères minimum" autocomplete="off">
 <div class="row2"><button class="cta" data-act="frup">Créer mon compte</button><button class="ghost" data-act="frin">Me connecter</button></div><p class="note" id="frM">${S.me.fr&&!FR.user?(FR.err?'⚠️ '+esc(FR.err):'Connexion…'):''}</p>`};

/* ---------- écrans ---------- */
function rbub(m){const me=m.from===FR.user.uid,c=FR.chats[openRC];let b;
 if(m.type==='img'&&/^data:image\//.test(m.data||''))b=`<img class="mimg" src="${esc(m.data)}" alt="photo">`;
 else if(m.type==='voice'&&/^data:audio\//.test(m.data||''))b=`<audio controls src="${esc(m.data)}"></audio>`;
 else b=esc(m.t||'').replace(/\n/g,'<br>');
 const who=!me&&c&&c.group?`<b class="who" style="color:hsl(${hueOf(m.from)} 80% 70%)">${esc(m.fname||'')}</b>`:'';
 return `<div class="b ${me?'me':'th'}">${who}${b}<span class="tm">${hm(m.ts)}</span></div>`}
function refreshRC(){const box=$('#rmsgs');if(!box||!openRC)return;const near=box.scrollHeight-box.scrollTop-box.clientHeight<140||!box.children.length;box.innerHTML=(FR.msgs[openRC]||[]).map(rbub).join('');if(near)box.scrollTop=box.scrollHeight}
EXT.ov.rchat=function(v){
 const c=FR.chats[v.id];if(!c){setOv(page('Discussion','','<p class="empty">Chargement…</p>'));return}
 openRC=v.id;S.me.rread=S.me.rread||{};S.me.rread[v.id]=Date.now();save();
 setOv(`<div class="chat"><div class="ch"><button class="bk" data-act="back">←</button><div class="av sm" style="--h:${hueOf(frTitle(c))}">${c.group?'👥':'🙂'}</div><div class="ci"><b>${esc(frTitle(c))}</b><small>${c.group?(c.members||[]).length+' membres':'ami(e) réel(le)'}</small></div></div>
 <div class="msgs" id="rmsgs"></div><div class="comp"><label class="ic">📷<input type="file" accept="image/*" id="rImg" hidden></label><textarea id="rinp" rows="1" placeholder="Message"></textarea><button class="ic" id="mic" data-act="mic">🎤</button><button class="send" data-act="rsend">➤</button></div></div>`);
 frListen(v.id);refreshRC();
 const i=$('#rinp');i.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();EXT.act.rsend()}});
 i.addEventListener('input',()=>{i.style.height='auto';i.style.height=Math.min(120,i.scrollHeight)+'px'});
 $('#rImg').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const d=await shrink(f,720);if(d.length>700000)return toast('Image trop lourde');await frSend(openRC,{type:'img',data:d})}catch(er){toast(frErr(er))}})};
EXT.act.rsend=function(){const i=$('#rinp');if(!i||!openRC)return;const t=i.value.trim();if(!t)return;i.value='';i.style.height='auto';frSend(openRC,{type:'text',t}).catch(e=>toast(frErr(e)))};
EXT.act.ropen=a=>{view.ov={t:'rchat',id:a.dataset.id};renderOv()};
EXT.act.frretry=()=>{FR.err='';frLoad().then(frRefresh).catch(e=>{FR.err=e.message;frRefresh()})};
EXT.act.frsv=a=>{const u=a.dataset.u,list=FR.status.filter(s=>s.uid===u).sort((x,y)=>x.ts-y.ts).map(s=>({by:'r',uid:s.uid,rname:s.name,hue:hueOf(s.name),text:s.text,bg:s.bg||BGS[0],ts:s.ts,data:s.data}));if(!list.length)return;sv={list,i:0};view.ov={t:'sv'};renderOv();playSv()};
EXT.act.frup=EXT.act.frin=async function(a){const m=$('#frM'),p=($('#frP')||{}).value,w=($('#frW')||{}).value;if(m)m.textContent='Un instant…';
 try{await frSign(a.dataset.act==='frup'?'up':'in',p,w);toast('✅ Connecté');frRefresh();renderMain()}catch(e){if(m)m.textContent='⚠️ '+e.message}};
EXT.act.frout=async()=>{try{await FR.auth.signOut()}catch(e){}S.me.fr=0;save();renderMain()};
EXT.act.fradd=function(){
 if(!FR.user)return toast('Connecte-toi d’abord (onglet Moi)');
 view.ov={t:'addfriend'};renderOv()};
EXT.ov.addfriend=function(){setOv(page('➕ Ajouter un ami','Cherche par nom ou numéro',`<input id="frQ" placeholder="Nom ou numéro de téléphone" autocomplete="off"><button class="cta" data-act="frsearch" style="margin-top:10px">Chercher</button><div id="frR" style="margin-top:12px"></div>`))};
EXT.act.frsearch=async function(){const q=($('#frQ').value||'').trim(),box=$('#frR');if(!q)return;box.innerHTML='<p class="note">Recherche…</p>';
 try{let res=[];const digits=q.replace(/\D/g,'');
  if(digits.length>=6){const d=await FR.db.collection('phones').doc(digits).get();if(d.exists)res.push({uid:d.data().uid,name:d.data().name})}
  else{const n=norm(q),s=await FR.db.collection('users').where('nameL','>=',n).where('nameL','<=',n+'').limit(10).get();s.forEach(d=>res.push({uid:d.id,name:d.data().name}))}
  res=res.filter(r=>r.uid!==FR.user.uid);
  box.innerHTML=res.length?res.map(r=>`<button class="row" data-act="frstart" data-u="${esc(r.uid)}" data-n="${esc(r.name)}"><div class="av" style="--h:${hueOf(r.name)}">🙂</div><div class="rc"><div class="rt"><b>${esc(r.name)}</b></div><div class="rs">Toucher pour discuter</div></div></button>`).join(''):'<p class="empty">Personne trouvé. Vérifie le numéro (ton ami doit avoir créé son compte).</p>'}
 catch(e){box.innerHTML='<p class="note">⚠️ '+esc(frErr(e))+'</p>'}};
EXT.act.frstart=async function(a){try{const id=await frOpenWith(a.dataset.u,a.dataset.n);FR.chats[id]=FR.chats[id]||{id,members:[FR.user.uid,a.dataset.u],names:{[FR.user.uid]:S.me.name,[a.dataset.u]:a.dataset.n},group:false};view.ov={t:'rchat',id};renderOv()}catch(e){toast(frErr(e))}};
EXT.act.frgrp=function(){if(!FR.user)return toast('Connecte-toi d’abord (onglet Moi)');view.ov={t:'newgroup'};renderOv()};
EXT.ov.newgroup=function(){const cs=frContacts();setOv(page('👥 Nouveau groupe','Choisis tes amis',`<input id="gT" placeholder="Nom du groupe" maxlength="30">${cs.length?cs.map(c=>`<label class="chk row"><input type="checkbox" class="gm" value="${esc(c.uid)}" data-n="${esc(c.name)}"> ${esc(c.name)}</label>`).join(''):'<p class="empty">Ajoute d’abord des amis.</p>'}<button class="cta" data-act="grmake" style="margin-top:10px">Créer le groupe</button>`))};
EXT.act.grmake=async function(){const t=($('#gT').value||'').trim()||'Groupe',sel=[...document.querySelectorAll('.gm:checked')];if(!sel.length)return toast('Choisis au moins un ami');
 const names={[FR.user.uid]:S.me.name};sel.forEach(x=>names[x.value]=x.dataset.n);
 try{const ref=FR.db.collection('chats').doc();await ref.set({members:[FR.user.uid,...sel.map(x=>x.value)],names,group:true,title:t,lastTs:Date.now(),lastFrom:'',lastText:'Groupe créé'});FR.chats[ref.id]={id:ref.id,members:[FR.user.uid,...sel.map(x=>x.value)],names,group:true,title:t};view.ov={t:'rchat',id:ref.id};renderOv()}catch(e){toast(frErr(e))}};

/* ---------- caisse partagée ---------- */
function fundStop(){['fund','fundE'].forEach(k=>{if(FR.unsub[k]){try{FR.unsub[k]()}catch(e){}delete FR.unsub[k]}})}
function fundWatch(id){fundStop();FR.unsub.fund=FR.db.collection('funds').doc(id).onSnapshot(d=>{FR.fund=d.exists?Object.assign({id:d.id},d.data()):null;if(view.ov&&view.ov.t==='sfund')EXT.ov.sfund()},e=>toast(frErr(e)));
 FR.unsub.fundE=FR.db.collection('funds').doc(id).collection('e').orderBy('ts').limitToLast(100).onSnapshot(s=>{FR.fundE=s.docs.map(d=>Object.assign({id:d.id},d.data()));if(view.ov&&view.ov.t==='sfund')EXT.ov.sfund()},()=>{})}
EXT.act.sfund=function(){if(!FR.user)return toast('Connecte-toi d’abord (onglet Moi)');view.ov={t:'sfund'};renderOv();if(S.me.fundId&&!FR.unsub.fund)fundWatch(S.me.fundId)};
EXT.ov.sfund=function(){
 if(!S.me.fundId||!FR.fund){setOv(page('🌐 Caisse partagée','Avec tes amis',`<p class="note">Crée une caisse (tu en deviens le gérant) ou rejoins celle d’un ami avec son code.</p><input id="sfN" placeholder="Nom de la caisse (ex : Caisse du groupe)"><button class="cta" data-act="sfnew" style="margin:10px 0">Créer une caisse</button><input id="sfC" placeholder="Code d’une caisse existante"><button class="ghost" data-act="sfjoin" style="margin-top:10px;width:100%">Rejoindre</button>`));return}
 const f=FR.fund,uid=FR.user.uid,mgr=f.managerUid===uid,E=FR.fundE,bal=E.reduce((a,e)=>a+(e.type==='in'?e.amt:-e.amt),0);
 setOv(page('🌐 '+esc(f.name),'Gérant : '+esc(f.managerName||'?')+' · Code : '+esc(f.id),`<div class="bal"><small>Solde</small><b>${fmt(bal)} F</b></div>
 <label>Nouvelle opération</label><input id="sfL" placeholder="Libellé"><input id="sfA" type="number" inputmode="numeric" placeholder="Montant en F">
 <div class="row2"><button class="cta" data-act="sfin">➕ Entrée</button><button class="ghost" data-act="sfout" ${mgr?'':'disabled style="opacity:.5"'}>➖ Dépense${mgr?'':' (gérant)'}</button></div>
 ${mgr?`<label>Nommer un autre gérant (son numéro)</label><div class="row2"><input id="sfM" type="tel" placeholder="Numéro"><button class="ghost" data-act="sfmgr">Nommer</button></div>`:''}
 <p class="note">Donne le code ${esc(f.id)} à tes amis pour qu’ils rejoignent. Seul le gérant peut enregistrer une dépense (vérifié côté serveur).</p>
 ${E.slice().reverse().map(e=>`<div class="fe ${e.type}"><span>${esc(e.label)}<small>${esc(e.byName||'')} · ${new Date(e.ts).toLocaleDateString('fr-FR')}</small></span><b>${e.type==='in'?'+':'−'}${fmt(e.amt)} F</b></div>`).join('')}
 <button class="ghost danger" data-act="sfquit" style="width:100%;margin-top:12px">Quitter cette caisse (sur ce téléphone)</button>`))};
EXT.act.sfnew=async function(){const n=($('#sfN').value||'').trim()||'Caisse du groupe',id=Math.random().toString(36).slice(2,8).toUpperCase();
 try{await FR.db.collection('funds').doc(id).set({name:n,managerUid:FR.user.uid,managerName:S.me.name,members:[FR.user.uid],ts:Date.now()});S.me.fundId=id;save();fundWatch(id)}catch(e){toast(frErr(e))}};
EXT.act.sfjoin=async function(){const id=($('#sfC').value||'').trim().toUpperCase();if(!id)return;
 try{const ref=FR.db.collection('funds').doc(id),d=await ref.get();if(!d.exists)return toast('Code introuvable');await ref.update({members:firebase.firestore.FieldValue.arrayUnion(FR.user.uid)});S.me.fundId=id;save();fundWatch(id)}catch(e){toast(frErr(e))}};
async function sfAdd(type){const l=($('#sfL').value||'').trim(),a=Math.round(+$('#sfA').value);if(!l||!(a>0))return toast('Libellé et montant requis');
 try{await FR.db.collection('funds').doc(FR.fund.id).collection('e').add({type,label:l.slice(0,60),amt:a,by:FR.user.uid,byName:S.me.name,ts:Date.now()})}catch(e){toast(frErr(e))}}
EXT.act.sfin=()=>sfAdd('in');EXT.act.sfout=()=>sfAdd('out');
EXT.act.sfmgr=async function(){const p=($('#sfM').value||'').replace(/\D/g,'');if(p.length<6)return toast('Numéro invalide');
 try{const d=await FR.db.collection('phones').doc(p).get();if(!d.exists)return toast('Ce numéro n’a pas de compte');const u=d.data();
  await FR.db.collection('funds').doc(FR.fund.id).update({managerUid:u.uid,managerName:u.name,members:firebase.firestore.FieldValue.arrayUnion(u.uid)});toast('✅ '+u.name+' est le nouveau gérant')}catch(e){toast(frErr(e))}};
EXT.act.sfquit=function(){fundStop();S.me.fundId='';FR.fund=null;FR.fundE=[];save();EXT.ov.sfund()};

/* reprise automatique de la session */
function frInit(){if(typeof S!=='undefined'&&S.me&&S.me.fr)frLoad().catch(()=>{})}
