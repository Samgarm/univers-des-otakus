/* Le Cercle — life17 : présence (en ligne / reçu / lu), vidéos façon TikTok, navigateur intégré, stickers, cadeaux animés, éphémères, programmés, recherche, favoris, surnoms/secrets, défis, appel vocal */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
const ZA=window.ZA=window.ZA||{};
const ro=(n,u)=>Math.round(n/u)*u,cl_=(x,a,b)=>Math.max(a,Math.min(b,x));
const pk_=a=>a[Math.floor(Math.random()*a.length)];
const $q=s=>document.querySelector(s);
const hs=s=>{let h=7;for(const c of String(s))h=(h*131+c.charCodeAt(0))%1000003;return h};
const isChar=id=>{const d=getDef(id);return d&&d.kind!=='group'&&!['coach','rose','group'].includes(id)};
function inc(id,t,x){if(!S.c[id])return;addMsg(id,Object.assign({f:'them',type:'text',t},x||{}))}
const agoT=ts=>{const m=Math.max(1,Math.round((Date.now()-ts)/60000));return m<60?m+' min':m<1440?Math.round(m/60)+' h':Math.round(m/1440)+' j'};
/* ===== Présence des vrais amis (en ligne / vu) + reçu / lu ===== */
const PR={u:{},sub:{}};
function me(){try{return FR&&FR.user&&FR.db?FR.user.uid:null}catch(e){return null}}
function hb(){const u=me();if(!u||document.visibilityState!=='visible')return;try{FR.db.collection('users').doc(u).set({seen:Date.now()},{merge:true}).catch(()=>{})}catch(e){}}
setInterval(hb,40000);document.addEventListener('visibilitychange',()=>{hb();sync()});setTimeout(hb,4000);
function partner(id){const c=FR.chats&&FR.chats[id];return c&&!c.group?(c.members||[]).find(u=>u!==me()):null}
function watch(uid){if(!uid||PR.sub[uid])return;try{PR.sub[uid]=FR.db.collection('users').doc(uid).onSnapshot(s=>{PR.u[uid]=(s.data()||{}).seen||0;paintPR()},()=>{})}catch(e){}}
function paintPR(){if(!openRC)return;const p=partner(openRC),sm=$q('.chat .ch .ci small');if(!p||!sm)return;watch(p);const t=PR.u[p]||0;sm.innerHTML=Date.now()-t<95000?'<span class="pon">🟢 en ligne</span>':t?'⚪ vu il y a '+agoT(t):'⚪ hors ligne';ticksFR()}
function ticksFR(){const box=$q('#rmsgs');if(!box||!openRC)return;const c=FR.chats[openRC],p=partner(openRC);if(!c)return;const rd=((c.rd||{})[p])||0,dv=((c.dv||{})[p])||0,by={};(FR.msgs[openRC]||[]).forEach(m=>by[m.id]=m);
 box.querySelectorAll('.b.me[data-m]').forEach(el=>{const m=by[el.dataset.m];if(!m)return;let t=el.querySelector('.tk');if(!t){t=document.createElement('i');t.className='tk';el.appendChild(t)}const r=m.ts<=rd,d=m.ts<=dv||r;t.className='tk'+(r?' rd':'');t.textContent=d?'✓✓':'✓'})}
function sync(){const u=me();if(!u||document.visibilityState!=='visible')return;try{Object.keys(FR.chats||{}).forEach(id=>{const c=FR.chats[id];if(!c||c.group)return;const upd={};if(c.lastFrom&&c.lastFrom!==u&&(c.lastTs||0)>((c.dv||{})[u]||0))upd['dv.'+u]=Date.now();if(openRC===id&&c.lastFrom&&c.lastFrom!==u&&(c.lastTs||0)>((c.rd||{})[u]||0))upd['rd.'+u]=Date.now();if(Object.keys(upd).length)FR.db.collection('chats').doc(id).update(upd).catch(()=>{})})}catch(e){}}
setInterval(()=>{sync();paintPR()},4000);
const _rrc=refreshRC;refreshRC=function(){_rrc.apply(this,arguments);try{paintPR();ticksFR()}catch(e){}};
/* ===== Présence des personnages IA : en ligne ou hors ligne, avec reçu différé ===== */
window.aiOnline=function(id){const st=S.c[id]||{},h=new Date().getHours(),slot=Math.floor(Date.now()/(25*60000));let p=h<6?6:h<8?42:h>=23?32:74;if(st.couple)p+=14;if((st.aff||0)>=70)p+=8;return hs(id+'|'+slot)%100<p};
const _rc=refreshChat;refreshChat=function(){_rc.apply(this,arguments);try{const sm=$q('#chSub'),id=openChat;if(!sm||!id||!isChar(id))return;if(sm.dataset.pr!==String(hs(id)+aiOnline(id)))sm.dataset.pr=String(hs(id)+aiOnline(id));const on=aiOnline(id),slot=Math.floor(Date.now()/(25*60000));
 const pre=on?'<span class="pon">🟢 en ligne</span>':'⚪ vu il y a '+((hs(id+'a'+slot)%50)+5)+' min';if(!sm.dataset.b||!sm.querySelector('.pre')){sm.dataset.b=sm.textContent}sm.innerHTML='<span class="pre">'+pre+'</span>'+(sm.dataset.b?' · '+esc(sm.dataset.b):'')}catch(e){}};
const _br=botReply;botReply=async function(id,text,type,f){const ms=S.chats[id]||[];const mm=[...ms].reverse().find(m=>m.f==='me'&&m.dl==null);const on=isChar(id)?aiOnline(id):true;if(mm)mm.dl=on?1:0;
 if(!on){refreshChat&&openChat===id&&refreshChat();await new Promise(r=>setTimeout(r,15000+Math.random()*25000));ms.forEach(m=>{if(m.f==='me'&&m.dl===0)m.dl=1});if(openChat===id)refreshChat()}
 return _br(id,text,type,f)};
/* ===== Liens cliquables → navigateur intégré ===== */
const _bub=bub;bub=function(m){let h=_bub(m);if(m.type==='text'&&h&&/https?:\/\//.test(h))h=h.replace(/(?<![="'\/\w.-])(https?:\/\/[^\s<"']+)/g,(u)=>`<a class="lnk" data-act="Z" data-k="web" data-u="${u.replace(/"/g,'')}">${u.length>38?u.slice(0,36)+'…':u}</a>`);
 if(m.type==='stk')return `<div data-m="${m.id}" class="b stk ${m.f==='me'?'me':'th'}"><span class="stkx">${m.s}</span><span class="tm">${hm(m.ts)}</span></div>`;
 if(m.type==='gift')return `<div data-m="${m.id}" class="b gft ${m.f==='me'?'me':'th'}"><span class="stkx">${m.s}</span><small>${esc(m.t||'')}</small><span class="tm">${hm(m.ts)}</span></div>`;
 if(m.exp)h=h.replace('<span class="tm">','<span class="tm">⏱️ ');
 return h};
/* ===== Navigateur intégré ===== */
EXT.ov.web=function(){const u=S.web||'https://fr.m.wikipedia.org';const q=[['Wikipédia','https://fr.m.wikipedia.org'],['Actualités (RFI)','https://www.rfi.fr/fr/afrique/'],['Météo','https://www.meteoblue.com/fr/'],['OpenStreetMap','https://www.openstreetmap.org']];
 setOv(`<div class="page webp"><div class="ch"><button class="bk" data-act="back">←</button><input id="wu" class="inp" style="flex:1;margin:0 6px" value="${esc(u)}" inputmode="url"><button class="bk" data-act="Z" data-k="webgo">➜</button></div>
 <div class="row2 wq">${q.map(x=>`<button class="ghost" data-act="Z" data-k="web" data-u="${x[1]}">${x[0]}</button>`).join('')}</div>
 <iframe class="wfr" src="${esc(u)}" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>
 <p class="note" style="padding:6px 12px">Certains sites (Google, Facebook, YouTube…) refusent de s’afficher ici. <a class="lnk" href="${esc(u)}" target="_blank" rel="noopener">Ouvrir à l’extérieur</a></p></div>`)};
ZA.web=a=>{S.web=a.dataset.u;view.ov={t:'web'};renderOv()};
ZA.webgo=()=>{let u=($q('#wu')||{}).value||'';if(!u)return;if(!/^https?:\/\//.test(u))u=/\s|^[^.]+$/.test(u)?'https://fr.m.wikipedia.org/w/index.php?search='+encodeURIComponent(u):'https://'+u;S.web=u;rr()};
/* ===== Vidéos façon TikTok ===== */
const RV=()=>S.reels=S.reels||[];
let REM=[],REMT=0;
async function pullReels(){const u=me();if(!u||Date.now()-REMT<20000)return;REMT=Date.now();try{const q=await FR.db.collection('reels').orderBy('ts','desc').limit(20).get();REM=q.docs.map(d=>Object.assign({id:d.id,rem:1},d.data()));if(view.ov&&view.ov.t==='reels')rr()}catch(e){}}
const SCN=['Matin au marché 🌅|🥭','Match de quartier ⚽|⚽','Ça sent le kédjenou 😋|🍲','Sortie en moto 🏍️|🏍️','Fête au village 🥁|🥁','Cacao du jour 🍫|🍫','Retour du champ 🌾|🌾','Coiffure du dimanche 💇🏾‍♀️|💇🏾‍♀️'];
function aiClips(){const out=[],ids=Object.keys(S.c).filter(isChar).slice(0,8);ids.forEach((id,i)=>{const d=getDef(id),s=SCN[(hs(id)+Math.floor(Date.now()/864e5))%SCN.length].split('|');out.push({id:'ai'+id,ai:1,by:d.name,cap:s[0],big:s[1],hue:hs(id)%360,lk:(hs(id)%40)+3,uid:id})});return out}
function mine(){return RV().map(r=>Object.assign({mine:1},r))}
const feedList=()=>{const all=[...mine(),...REM.filter(r=>r.uid!==me()),...aiClips()];return all.sort((a,b)=>(a.ai?1:0)-(b.ai?1:0)||(b.ts||0)-(a.ts||0))};
EXT.ov.reels=function(){pullReels();const l=feedList();
 setOv(`<div class="reels-w"><div class="rtop"><button class="bk" data-act="back">←</button><b>🎬 Vidéos</b><label class="rup">＋<input type="file" accept="video/*" id="rvf" hidden></label><button class="bk" data-act="Z" data-k="rlink">🔗</button></div>
 <div class="reels" id="reels">${l.map((r,i)=>{const lk=r.mine?r.lk||0:r.ai?r.lk+(r.liked?1:0):(r.lk&&r.lk.length||0);const liked=r.liked||(Array.isArray(r.lk)&&r.lk.includes(me()));
  const media=r.mine?`<video class="rv" playsinline loop muted preload="metadata" data-mid="${r.mid}"></video>`:r.emb?`<div class="rv emb">${r.emb}</div>`:r.rem?`<video class="rv" playsinline loop muted preload="none" data-rid="${r.id}"></video>`:`<div class="rv scn" style="--h:${r.hue}"><span>${r.big}</span></div>`;
  return `<section class="reel" data-i="${i}">${media}<div class="rin"><b>@${esc(r.mine?S.me.name:r.by||'ami')}</b><p>${esc(r.cap||'')}</p>${r.ai?'<small>🤖 clip du personnage</small>':''}</div>
  <div class="rrail"><button class="${liked?'on':''}" data-act="Z" data-k="rlike" data-i="${i}">${liked?'❤️':'🤍'}<small>${Array.isArray(r.lk)?r.lk.length:lk}</small></button><button data-act="Z" data-k="rshare" data-i="${i}">↗<small>envoyer</small></button>${r.mine?`<button data-act="Z" data-k="rdel" data-i="${i}">🗑<small>suppr.</small></button>`:''}<button class="mu" data-act="Z" data-k="rmute">🔇<small>son</small></button></div></section>`}).join('')||'<p class="note" style="padding:20px">Aucune vidéo. Appuie sur ＋ pour publier la première.</p>'}</div></div>`);
 const f=document.getElementById('rvf');if(f)f.onchange=onReel;hydrate(document.getElementById('ov'));setupReels()};
let RM=true;
function setupReels(){const box=document.getElementById('reels');if(!box)return;const io=new IntersectionObserver(es=>{es.forEach(e=>{const v=e.target.querySelector('video');if(!v)return;if(e.isIntersecting&&e.intersectionRatio>.6){v.muted=RM;lazy(v);v.play().catch(()=>{})}else v.pause()})},{root:box,threshold:[.6]});box.querySelectorAll('.reel').forEach(s=>io.observe(s))}
async function lazy(v){if(v.dataset.rid&&!v.src){try{const d=await FR.db.collection('reels').doc(v.dataset.rid).collection('v').doc('0').get();if(d.exists)v.src=d.data().d}catch(e){}}}
ZA.rmute=()=>{RM=!RM;document.querySelectorAll('.reels video').forEach(v=>v.muted=RM);document.querySelectorAll('.rrail .mu').forEach(b=>b.firstChild.textContent=RM?'🔇':'🔊')};
function readURL(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)})}
async function squeeze(file){toast('Compression de la vidéo… (jusqu’à 12 s)',4000);const url=URL.createObjectURL(file),v=document.createElement('video');v.src=url;v.muted=true;v.playsInline=true;await new Promise((r,j)=>{v.onloadedmetadata=r;v.onerror=j});
 if(!v.captureStream||typeof MediaRecorder==='undefined')throw new Error('nocap');const mime=['video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));if(!mime)throw new Error('nomime');
 v.muted=false;v.volume=0.001;const st=v.captureStream(),rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:260000,audioBitsPerSecond:24000}),ch=[];rec.ondataavailable=e=>e.data.size&&ch.push(e.data);const done=new Promise(r=>rec.onstop=r);rec.start(500);await v.play();const lim=Math.min(12,v.duration||12)*1000;await new Promise(r=>{v.onended=r;setTimeout(r,lim+400)});v.pause();rec.stop();await done;URL.revokeObjectURL(url);return new Blob(ch,{type:'video/webm'})}
async function onReel(e){const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>40e6)return toast('Vidéo trop lourde (40 Mo max)');const cap=(prompt('Légende de ta vidéo ?','')||'').slice(0,100);let blob=f,pub=false;
 try{if(f.size>480000){try{blob=await squeeze(f)}catch(er){blob=f}}pub=blob.size<=520000&&!!me()}catch(er){}
 if(blob.size>8e6)return toast('Vidéo trop lourde');const url=await readURL(blob),mid='r'+Date.now();await IDB.put(mid,url);const r={id:'m'+Date.now(),mid,cap,ts:Date.now(),lk:0,pub:0};RV().unshift(r);addXp(6);
 if(pub){try{const doc=await FR.db.collection('reels').add({uid:me(),by:S.me.name||'Joueur',cap,ts:r.ts,lk:[]});await FR.db.collection('reels').doc(doc.id).collection('v').doc('0').set({d:url});r.pub=doc.id;toast('🎬 Publiée pour tes amis !',3500)}catch(er){toast('Enregistrée ici seulement (publication impossible)')}}
 else toast(me()?'🎬 Enregistrée chez toi (trop longue/lourde pour être partagée : 12 s max)':'🎬 Enregistrée chez toi (connecte-toi pour partager)',4000);save();rr()}
ZA.rlike=a=>{const r=feedList()[+a.dataset.i];if(!r)return;if(r.mine){const o=RV().find(x=>x.id===r.id);o.lk=(o.lk||0)+(o.liked?-1:1);o.liked=!o.liked}
 else if(r.ai){const k='aiv:'+r.id;S.vl=S.vl||{};S.vl[k]=!S.vl[k];if(S.vl[k]&&S.c[r.uid])S.c[r.uid].aff=cl_(S.c[r.uid].aff+.4,0,100)}
 else if(r.rem&&me()){const o=REM.find(x=>x.id===r.id),on=Array.isArray(o.lk)&&o.lk.includes(me());try{FR.db.collection('reels').doc(r.id).update({lk:on?firebase.firestore.FieldValue.arrayRemove(me()):firebase.firestore.FieldValue.arrayUnion(me())}).catch(()=>{})}catch(e){}o.lk=on?o.lk.filter(x=>x!==me()):[...(o.lk||[]),me()]}
 save();const box=document.getElementById('reels'),top=box&&box.scrollTop;rr();const b2=document.getElementById('reels');if(b2&&top)b2.scrollTop=top};
ZA.rshare=a=>{const r=feedList()[+a.dataset.i];if(!r)return;const ids=Object.keys(S.c).filter(isChar).slice(0,12);sheet('<h3>↗ Envoyer cette vidéo à…</h3>'+ids.map(x=>`<button data-act="Z" data-k="rsend" data-id="${x}" data-c="${esc(r.cap||'')}">${esc(getDef(x).name)}</button>`).join('')+'<button class="ghost" data-act="closesheet">Annuler</button>')};
ZA.rsend=a=>{closeSheet();sendUser(a.dataset.id,'🎬 Regarde cette vidéo : '+(a.dataset.c||'dans l’onglet Vidéos'));toast('Envoyé')};
ZA.rdel=a=>{const r=feedList()[+a.dataset.i];if(!r||!r.mine||!confirm('Supprimer ta vidéo ?'))return;S.reels=RV().filter(x=>x.id!==r.id);if(r.pub&&me())try{FR.db.collection('reels').doc(r.pub).delete().catch(()=>{})}catch(e){}save();rr()};
ZA.rlink=()=>{const u=prompt('Lien YouTube à ajouter à tes vidéos ?','');if(!u)return;const m=u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);if(!m)return toast('Lien non reconnu');RV().unshift({id:'e'+Date.now(),emb:`<iframe src="https://www.youtube.com/embed/${m[1]}?playsinline=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`,cap:'Lien YouTube',ts:Date.now(),lk:0,mine:1});save();rr()};
/* ===== Stickers ===== */
const PACK={base:['Base',0,['😂','😍','😭','😎','🥳','🙏','👍🏾','🔥','💯','🤝','😴','😡']],ivoire:['Côte d’Ivoire',60,['🇨🇮','🥁','🍲','🍌','🥭','🍫','🏍️','🌴','⚽','👑','🎶','🌾']],amour:['Amour',60,['💘','😘','💞','🌹','💍','🥰','💋','🫶🏾','💑','💌','😻','✨']],foot:['Foot',80,['🏆','🥅','🐘','⚽','🧤','📣','🏟️','🥇','🎽','🔥','😤','🎉']]};
const SP=()=>{const p=S.prem=S.prem||{own:{},th:'',bs:'',pins:3};p.own=p.own||{};return p};
function stkSheet(id){const p=SP();sheet('<h3>😀 Stickers</h3>'+Object.entries(PACK).map(([k,x])=>{const own=!x[1]||p.own['stk:'+k];return `<h3 style="font-size:13px;margin:8px 0 4px">${x[0]}${own?'':' · 🔒 '+x[1]+' ✨'}</h3>`+(own?`<div class="stkg">${x[2].map(e=>`<button data-act="Z" data-k="stk" data-id="${id}" data-s="${e}">${e}</button>`).join('')}</div>`:`<button data-act="Z" data-k="stkbuy" data-p="${k}" ${S.me.stars>=x[1]?'':'disabled'}>Débloquer (${x[1]} ✨)</button>`)}).join('')+'<button class="ghost" data-act="closesheet">Fermer</button>')}
ZA.stkbuy=a=>{const x=PACK[a.dataset.p];if(S.me.stars<x[1])return;S.me.stars-=x[1];SP().own['stk:'+a.dataset.p]=1;toast('😀 Pack débloqué');save();stkSheet(openChat||openRC)};
ZA.stk=a=>{const id=a.dataset.id,s=a.dataset.s;closeSheet();if(openRC&&!openChat){frSend(openRC,{type:'text',t:s}).catch(()=>{});return}
 addMsg(id,{f:'me',type:'stk',s});S.q.msgs++;addXp(1);setTimeout(()=>{if(S.c[id]&&isChar(id)&&aiOnline(id)){const pk=PACK.base[2];addMsg(id,{f:'them',type:'stk',s:pk_(pk)})}},1400+Math.random()*1500)};
const _oc=ovChat;ovChat=function(id){_oc(id);try{const comp=document.querySelector('.chat .comp'),ta=comp&&comp.querySelector('textarea');if(!comp||comp.querySelector('.stkb'))return;const b=document.createElement('button');b.type='button';b.className='ic stkb';b.textContent='😀';b.onclick=()=>stkSheet(id);comp.insertBefore(b,ta)}catch(e){}};
const _orc=EXT.ov.rchat;EXT.ov.rchat=function(v){_orc.apply(this,arguments);try{const comp=document.querySelector('.chat .comp'),ta=comp&&comp.querySelector('textarea');if(!comp||comp.querySelector('.stkb'))return;const b=document.createElement('button');b.type='button';b.className='ic stkb';b.textContent='😀';b.onclick=()=>stkSheet(v.id);comp.insertBefore(b,ta)}catch(e){}};
/* ===== Cadeaux animés ===== */
const GIFTS=[['🌹','Rose',5000],['🍫','Chocolats',20000],['🧸','Peluche',50000],['🎆','Feux d’artifice',200000],['💍','Bague',2000000],['🚗','Voiture',20000000]];
function giftSheet(id){const l=L();sheet('<h3>🎁 Offrir un cadeau</h3>'+GIFTS.map((g,i)=>`<button data-act="Z" data-k="gift" data-id="${id}" data-i="${i}" ${l.cash>=g[2]?'':'disabled'}>${g[0]} ${g[1]} — ${F_(g[2])}</button>`).join('')+'<button class="ghost" data-act="closesheet">Fermer</button>')}
ZA.gift=a=>{const id=a.dataset.id,g=GIFTS[+a.dataset.i],l=L();if(!g||l.cash<g[2])return;closeSheet();cash(-g[2],'Cadeau pour '+getDef(id).name);addMsg(id,{f:'me',type:'gift',s:g[0],t:g[1]});const st=cst(id),pts=cl_(Math.log10(g[2])*1.3-3,1,9);st.aff=cl_(st.aff+pts,0,100);st.mood=cl_(st.mood+1,-3,3);boom(g[0]);S.gifts=(S.gifts||0)+1;addXp(5);
 setTimeout(()=>inc(id,pk_(['Oh… c’est pour moi ? Merci '+g[0]+' ! 😭💞','Tu es fou/folle ! Merci '+g[0]+', j’adore 🥰','Je ne m’y attendais pas du tout, merci infiniment '+g[0]]),{}),1600)};
function boom(e){const w=document.createElement('div');w.className='boom';for(let i=0;i<22;i++){const s=document.createElement('span');s.textContent=e;s.style.cssText=`left:${Math.random()*100}%;animation-delay:${Math.random()*.6}s;font-size:${22+Math.random()*28}px`;w.appendChild(s)}document.body.appendChild(w);setTimeout(()=>w.remove(),2800)}
/* ===== Menu du chat : nouvelles entrées ===== */
const _menu=menu;menu=function(id){_menu(id);const sh=document.querySelector('#sheet .sh');if(!sh||!isChar(id)||sh.querySelector('[data-k="call"]'))return;const cl=sh.querySelector('[data-act="closesheet"]'),st=cst(id),add=(k,t)=>{const b=document.createElement('button');b.dataset.act='Z';b.dataset.k=k;b.dataset.id=id;b.textContent=t;sh.insertBefore(b,cl)};
 add('call','📞 Appeler (voix)');add('giftm','🎁 Offrir un cadeau');add('stkm','😀 Envoyer un sticker');add('eph',st.eph?'⏱️ Messages éphémères : activé (désactiver)':'⏱️ Messages éphémères (90 s)');add('schm','🕒 Programmer un message');add('srch','🔍 Rechercher dans les messages')};
ZA.giftm=a=>{closeSheet();giftSheet(a.dataset.id)};ZA.stkm=a=>{closeSheet();stkSheet(a.dataset.id)};
ZA.eph=a=>{const st=cst(a.dataset.id);st.eph=!st.eph;closeSheet();toast(st.eph?'⏱️ Les nouveaux messages disparaîtront après 90 s':'Messages normaux');save()};
ZA.srch=()=>{closeSheet();view.ov={t:'search'};renderOv()};
const _am=addMsg;addMsg=function(id,m){const st=S.c[id];if(st&&st.eph&&m&&m.type!=='gift')m.exp=Date.now()+90000;return _am(id,m)};
ZA.schm=a=>{closeSheet();sheet(`<h3>🕒 Programmer un message</h3><textarea id="sct" class="inp" rows="3" style="width:100%" placeholder="Ton message…"></textarea><div class="row2" style="flex-wrap:wrap">${[[1,'dans 1 min'],[5,'5 min'],[30,'30 min'],[120,'2 h']].map(x=>`<button data-act="Z" data-k="schgo" data-id="${a.dataset.id}" data-m="${x[0]}">${x[1]}</button>`).join('')}</div><p class="note">Le message part si l’app est ouverte à ce moment-là.</p><button class="ghost" data-act="closesheet">Annuler</button>`)};
ZA.schgo=a=>{const t=(document.getElementById('sct')||{}).value||'';if(!t.trim())return toast('Écris un message');(S.sched=S.sched||[]).push({id:a.dataset.id,t:t.trim(),at:Date.now()+ +a.dataset.m*60000});closeSheet();toast('🕒 Programmé');save()};
setInterval(()=>{try{const now=Date.now();let ch=false;(S.sched||[]).slice().forEach(x=>{if(x.at<=now){S.sched=S.sched.filter(y=>y!==x);if(S.c[x.id])sendUser(x.id,x.t)}});Object.keys(S.chats||{}).forEach(id=>{const a=S.chats[id],n=a.length;S.chats[id]=a.filter(m=>!(m.exp&&m.exp<now));if(S.chats[id].length!==n)ch=true});if(ch&&openChat)refreshChat()}catch(e){}},5000);
/* ===== Recherche, favoris ===== */
EXT.ov.search=function(){const q=(S._sq||'').toLowerCase(),res=[];if(q.length>=2)Object.keys(S.chats).forEach(id=>{const d=getDef(id);if(!d)return;S.chats[id].forEach(m=>{if(m.type==='text'&&m.t&&m.t.toLowerCase().includes(q))res.push({id,m,d})})});res.sort((a,b)=>b.m.ts-a.m.ts);
 setOv(page('🔍 Recherche','Dans toutes tes discussions',`<input id="sq" class="inp" style="width:100%;margin:4px 0" placeholder="Mot ou phrase" value="${esc(S._sq||'')}"><button class="cta" style="width:100%" data-act="Z" data-k="sqgo">Rechercher</button>${res.slice(0,40).map(r=>`<div class="ctl"><span><b>${esc(r.d.name)}</b> <small>${new Date(r.m.ts).toLocaleDateString('fr-FR')}</small><br>${esc(r.m.t.slice(0,120))}</span><div><button class="ghost" data-act="Z" data-k="openc" data-id="${r.id}">Ouvrir</button></div></div>`).join('')||(q.length>=2?'<p class="note">Aucun résultat.</p>':'')}`))};
ZA.sqgo=()=>{S._sq=($q('#sq')||{}).value||'';rr()};
const _MA=window.MA||{};_MA.FAV=function(id){const c=(openRC&&!openChat)?{key:'r:'+openRC,list:FR.msgs[openRC]||[]}:{key:openChat,list:S.chats[openChat]||[]},m=c.list.find(x=>String(x.id)===String(id));if(!m)return;const f=S.favs=S.favs||[],i=f.findIndex(x=>x.k===c.key&&x.m===String(id));if(i>=0){f.splice(i,1);toast('Retiré des favoris')}else{f.unshift({k:c.key,m:String(id),t:String(m.type==='text'?m.t:'[média]').slice(0,140),ts:m.ts});toast('⭐ Ajouté aux favoris')}save()};window.MA=_MA;
EXT.ov.favs=function(){const f=S.favs||[],pins=S.pins||{},rows=[];Object.keys(pins).forEach(k=>pins[k].forEach(mid=>{const m=(k.startsWith('r:')?[]:(S.chats[k]||[])).find(x=>String(x.id)===mid);if(m)rows.push({ic:'📌',k,t:m.type==='text'?m.t:'[média]',ts:m.ts})}));f.forEach(x=>rows.push({ic:'⭐',k:x.k,t:x.t,ts:x.ts}));
 setOv(page('⭐ Épinglés et favoris','Tes souvenirs importants',rows.map(r=>`<div class="ctl"><span>${r.ic} <b>${esc((getDef(r.k)||{name:'Ami'}).name)}</b><br>${esc(String(r.t).slice(0,140))}</span>${S.c[r.k]?`<div><button class="ghost" data-act="Z" data-k="openc" data-id="${r.k}">Ouvrir</button></div>`:''}</div>`).join('')||'<p class="note">Rien pour l’instant. Appui long sur un message → Épingler ou ⭐ Favori.</p>'))};
/* ===== Surnoms, secrets, rappels doux ===== */
const NICK={f:['ma puce','mon chou','champion','le boss'],m:['ma belle','chef','mon frère','la star']};
const SECR=['je rêve d’ouvrir un jour mon propre maquis','j’ai peur de l’orage depuis tout petit(e)','je n’ai jamais dit à ma famille que je veux partir en ville','j’écris des poèmes en cachette','je suis fan de Coupé-décalé, mais j’ai honte de danser'];
const _sy=sys;sys=function(def,st,dir){let t=_sy(def,st,dir);if(st&&st.nick&&!def.kid)t+='\nTu appelles le joueur « '+st.nick+' » de temps en temps (surnom affectueux que tu as choisi).';if(st&&st.secret&&!def.kid)t+='\nTu as confié ce secret au joueur : « '+st.secret+' ». Tu peux y faire allusion.';return t};
/* ===== Défis et badges ===== */
const BADGES=[['bav','🗣️ Bavard','Envoyer 50 messages',()=>S.q.msgs>=50],['bav2','💬 Moulin à paroles','Envoyer 300 messages',()=>S.q.msgs>=300],['gf','🎁 Généreux','Offrir 3 cadeaux',()=>(S.gifts||0)>=3],['stk','😀 Collectionneur','Débloquer 2 packs de stickers',()=>Object.keys(SP().own).filter(k=>k.startsWith('stk:')).length>=2],['vid','🎬 Réalisateur','Publier une vidéo',()=>RV().length>=1],['ser','🔥 Série de 7','7 jours de discussion d’affilée avec quelqu’un',()=>Object.values(S.c).some(s=>(s.str&&s.str.n>=7))],['sec','🤫 Confident','Découvrir 2 secrets',()=>Object.values(S.c).filter(s=>s.secret).length>=2]];
EXT.ov.defis=function(){const done=S.badges=S.badges||{};const top=Object.keys(S.c).filter(id=>isChar(id)&&S.c[id].str).sort((a,b)=>S.c[b].str.n-S.c[a].str.n).slice(0,5);
 setOv(page('🏅 Défis et badges','Chaque badge rapporte 20 ✨',`<h3>Badges</h3>${BADGES.map(b=>{const ok=b[3]();return `<div class="ctl"><span>${b[1]}<br><small>${b[2]}</small></span><div>${done[b[0]]?'<b>✔ obtenu</b>':ok?`<button data-act="Z" data-k="bdg" data-v="${b[0]}">Réclamer</button>`:'🔒'}</div></div>`}).join('')}<h3>Séries de discussion</h3>${top.map(id=>`<div class="ctl"><span>${getDef(id).emo||''} ${esc(getDef(id).name)}</span><b>🔥 ${S.c[id].str.n} j</b></div>`).join('')||'<p class="note">Écris tous les jours à quelqu’un pour lancer une série.</p>'}<h3>Secrets découverts</h3>${Object.keys(S.c).filter(id=>S.c[id].secret).map(id=>`<div class="ctl"><span>${esc(getDef(id).name)} : « ${esc(S.c[id].secret)} »</span></div>`).join('')||'<p class="note">Aucun secret pour l’instant : gagne leur confiance.</p>'}`))};
ZA.bdg=a=>{const b=BADGES.find(x=>x[0]===a.dataset.v);if(!b||!b[3]())return;(S.badges=S.badges||{})[b[0]]=1;S.me.stars+=20;toast('🏅 '+b[1]+' · +20 ✨',3500);save();rr()};
const _su=sendUser;sendUser=function(id,text,extra){try{const st=S.c[id];if(st){const k=new Date().toDateString(),s=st.str=st.str||{n:0,last:''};if(s.last!==k){const y=new Date(Date.now()-864e5).toDateString();s.n=s.last===y?s.n+1:1;s.last=k}}}catch(e){}return _su(id,text,extra)};
/* ===== Appel vocal avec un personnage ===== */
let CALL=null;
EXT.ov.call=function(v){const id=v.id,d=getDef(id),on=aiOnline(id);if(!d){view.ov=null;return renderOv()}
 setOv(`<div class="callw"><div class="callav"><div class="av" style="--h:${d.hue}">${d.emo||'🙂'}</div><h2>${esc(d.name)}</h2><p id="cst">${on?'Appel en cours…':'Pas de réponse… (hors ligne)'}</p></div><div class="callt" id="ctx"></div>
 <div class="callb"><button class="cbtn" data-act="Z" data-k="cmic" ${on?'':'disabled'}>🎙️<small>Parler</small></button><button class="cbtn" data-act="Z" data-k="ctxt" ${on?'':'disabled'}>⌨️<small>Écrire</small></button><button class="cbtn red" data-act="Z" data-k="cend">📵<small>Raccrocher</small></button></div></div>`);CALL={id,spk:true}};
ZA.call=a=>{closeSheet();view.ov={t:'call',id:a.dataset.id};renderOv();if(aiOnline(a.dataset.id))setTimeout(()=>say(a.dataset.id,pk_(['Allô ? Oh, salut toi ! Je t’écoute 😊','Allô ? Ça fait plaisir de t’entendre !'])),700)};
function say(id,t){const c=document.getElementById('ctx');if(c)c.textContent=getDef(id).name.split(' ')[0]+' : '+t;try{if(window.speechSynthesis&&CALL&&CALL.spk){const u=new SpeechSynthesisUtterance(t.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu,''));u.lang='fr-FR';u.pitch=getDef(id).g==='f'?1.25:.85;speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}
function ask(txt){if(!CALL)return;const id=CALL.id,n0=(S.chats[id]||[]).length;const c=document.getElementById('ctx');if(c)c.textContent='Toi : '+txt;sendUser(id,txt);const t0=Date.now(),iv=setInterval(()=>{const ms=S.chats[id]||[],nw=ms.slice(n0).filter(m=>m.f==='them'&&m.type==='text');if(nw.length||Date.now()-t0>30000||!CALL||CALL.id!==id){clearInterval(iv);if(nw.length&&CALL)say(id,nw.map(m=>m.t).join(' '))}},700)}
ZA.cmic=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast('Reconnaissance vocale non disponible ici : utilise « Écrire »');const r=new SR();r.lang='fr-FR';r.interimResults=false;const s=document.getElementById('cst');if(s)s.textContent='Je t’écoute…';r.onresult=e=>ask(e.results[0][0].transcript);r.onerror=()=>{if(s)s.textContent='Je n’ai pas compris, réessaie'};r.onend=()=>{if(s&&s.textContent==='Je t’écoute…')s.textContent='Appel en cours…'};try{r.start()}catch(e){}};
ZA.ctxt=()=>{const t=prompt('Ton message :','');if(t)ask(t)};
ZA.cend=()=>{try{speechSynthesis.cancel()}catch(e){}CALL=null;history.back&&0;view.ov=null;renderOv()};
/* ===== Saisons ===== */
(function(){const m=new Date().getMonth(),d=new Date().getDate();const se=m===11||(m===0&&d<=5)?'noel':m===7&&d>=3&&d<=9?'indep':'';if(se){document.body.dataset.se=se;if(se==='noel'&&!document.getElementById('snow')){const s=document.createElement('div');s.id='snow';s.innerHTML=Array.from({length:10},(_,i)=>`<i style="left:${i*10+Math.random()*8}%;animation-delay:${Math.random()*8}s;animation-duration:${9+Math.random()*7}s">❄</i>`).join('');document.body.appendChild(s)}}})();
/* ===== Passage d'une journée : surnom, secret, rappel doux ===== */
const _l=lifeDay;lifeDay=function(){_l();const l=L();try{Object.keys(S.c).filter(isChar).forEach(id=>{const st=S.c[id],d=getDef(id);if(d.kid)return;
  if(!st.nick&&st.aff>=35&&Math.random()<.2){st.nick=pk_(NICK[d.g==='f'?'f':'m']);inc(id,'Tu sais quoi ? Je vais t’appeler « '+st.nick+' » 😄')}
  if(!st.secret&&st.aff>=60&&Math.random()<.12){st.secret=pk_(SECR);inc(id,'Je ne dis ça à personne, mais… '+st.secret+' 🤫')}
  const ms=S.chats[id]||[],lastMe=[...ms].reverse().find(m=>m.f==='me');if(st.aff>=40&&lastMe&&Date.now()-lastMe.ts>36*36e5&&(!st.nudge||Date.now()-st.nudge>48*36e5)){st.nudge=Date.now();inc(id,pk_(['Tu m’as oublié(e) ? 🥺','Ça fait un moment… tout va bien de ton côté ?','Je pensais à toi, donne des nouvelles 💛']))}})}catch(e){}
 save()};
})();
