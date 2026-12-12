/* Le Cercle — life15 : actions sur les messages (copier, épingler, répondre, modifier, transférer), premium (✨), vidéos, jeux, fil social, réponse aux statuts, place du village, doléances, campagne */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
const ZA=window.ZA=window.ZA||{};
const ro=(n,u)=>Math.round(n/u)*u,cl_=(x,a,b)=>Math.max(a,Math.min(b,x));
const pk_=a=>a[Math.floor(Math.random()*a.length)];
const wf=()=>{const w=window.netWorth?netWorth():L().cash;return Math.max(1,Math.pow(Math.max(w,30000)/300000,.55))};
const $$=s=>document.querySelector(s);
const PM=()=>{const p=S.prem=S.prem||{own:{},th:'',bs:'',pins:3};p.own=p.own||{};return p};
const inFR=()=>!!document.getElementById('rmsgs')&&!!openRC;
function ctx(){if(inFR())return{fr:1,key:'r:'+openRC,list:FR.msgs[openRC]||[]};return{fr:0,key:openChat,list:S.chats[openChat]||[]}}
const findM=id=>ctx().list.find(m=>String(m.id)===String(id));
const txt=m=>m?(m.type==='text'?m.t:m.type==='img'?'📷 Photo':m.type==='vid'?'🎬 Vidéo':m.type==='voice'?'🎤 Vocal':''):'';
/* ===== Thèmes et styles premium (appliqués au <body>) ===== */
function applyPrem(){const p=PM();document.body.dataset.th=p.th||'';document.body.dataset.bs=p.bs||''}
applyPrem();setTimeout(applyPrem,500);
const THEMES=[['','🌌 Nuit (par défaut)',0],['savane','🌅 Savane',60],['ocean','🌊 Océan',60],['aurore','🌈 Aurore',90],['cacao','🍫 Cacao',90]];
const BSTYLE=[['','💬 Classique',0],['or','🥇 Or',90],['neon','💠 Néon',110],['braise','🔥 Braise',110],['glace','🧊 Glace',90]];
EXT.ov.prem=function(){const p=PM(),s=Math.floor(S.me.stars),c=ro(20000*wf(),1000);
 const row=(grp,list,cur)=>list.map(x=>{const own=x[2]===0||p.own[grp+':'+x[0]];return `<div class="ctl"><span>${x[1]}</span><div>${cur===x[0]&&own?'<b>✔</b>':own?`<button data-act="Z" data-k="pequip" data-g="${grp}" data-v="${x[0]}">Choisir</button>`:`<button data-act="Z" data-k="pbuy" data-g="${grp}" data-v="${x[0]}" data-p="${x[2]}" ${s>=x[2]?'':'disabled'}>${x[2]} ✨</button>`}</div></div>`}).join('');
 setOv(page('✦ Premium','Cosmétiques et pouvoirs (avec tes ✨)',`<div class="kpis"><div><small>Tes étoiles</small><b>${s} ✨</b></div><div><small>Épingles max</small><b>${p.pins}</b></div><div><small>Message spécial</small><b>3 ✨</b></div></div>
 <p class="note">Aucun vrai argent : les ✨ se gagnent en jouant (coffre du jour, jeux, couple). Tu peux aussi en acheter avec ton argent de jeu.</p>
 <h3>Thèmes de discussion</h3>${row('th',THEMES,p.th)}<h3>Style de tes bulles</h3>${row('bs',BSTYLE,p.bs)}
 <h3>Pouvoirs</h3><div class="ctl"><span>📌 10 messages épinglés par discussion</span><div>${p.pins>=10?'<b>✔</b>':`<button data-act="Z" data-k="ppin" ${s>=100?'':'disabled'}>100 ✨</button>`}</div></div>
 <div class="ctl"><span>✨ Message spécial doré (animé)<br><small>Bouton ✨ dans la barre de saisie · 3 ✨ ou 60 000 F par message</small></span></div>
 <h3>Acheter des ✨ avec ton argent de jeu</h3><div class="ctl"><span>10 ✨<br><small>${F_(c)}</small></span><div><button data-act="Z" data-k="bstar" ${L().cash>=c?'':'disabled'}>Acheter</button></div></div>`))};
ZA.pbuy=a=>{const p=PM(),g=a.dataset.g,v=a.dataset.v,pr=+a.dataset.p;if(S.me.stars<pr)return toast('Il te faut '+pr+' ✨');S.me.stars-=pr;p.own[g+':'+v]=1;p[g]=v;applyPrem();toast('✦ Débloqué !');save();renderOv()};
ZA.pequip=a=>{const p=PM();p[a.dataset.g]=a.dataset.v;applyPrem();save();renderOv()};
ZA.ppin=()=>{if(S.me.stars<100)return;S.me.stars-=100;PM().pins=10;toast('📌 10 épingles !');save();renderOv()};
ZA.bstar=()=>{const c=ro(20000*wf(),1000);if(L().cash<c)return;cash(-c,'Achat de 10 ✨');S.me.stars+=10;toast('+10 ✨');save();renderOv()};
/* ===== Actions sur les messages ===== */
window.MA={
 COPY(id){const m=findM(id),t=txt(m);if(!t)return;const done=()=>toast('📋 Copié');try{navigator.clipboard.writeText(t).then(done,()=>{fb(t);done()})}catch(e){fb(t);done()}},
 PIN(id){const c=ctx(),p=PM(),a=S.pins=S.pins||{},l=a[c.key]=a[c.key]||[];const i=l.indexOf(String(id));if(i>=0){l.splice(i,1);toast('Épingle retirée')}else{if(l.length>=p.pins)return toast('Maximum '+p.pins+' épingles (Premium : 10)');l.unshift(String(id));toast('📌 Épinglé')}save();paintPin()},
 REPLY(id){const m=findM(id);if(!m)return;const c=ctx(),me=c.fr?m.from===FR.user.uid:m.f==='me';REP={key:c.key,q:{w:me?'Toi':(c.fr?(m.fname||'Ami'):(getDef(openChat)||{name:''}).name),t:String(txt(m)).slice(0,90)}};EDT=null;banner();const i=$$('#inp')||$$('#rinp');if(i)i.focus()},
 EDIT(id){const m=findM(id);if(!m||m.type!=='text'||m.f!=='me'||inFR())return;EDT={chat:openChat,id:m.id};REP=null;banner();const i=$$('#inp');if(i){i.value=m.t;i.focus()}},
 FWD(id){const m=findM(id),t=txt(m);if(!t||m.type!=='text')return;const ids=Object.keys(S.c).filter(x=>getDef(x)&&S.chats[x]&&x!==openChat&&x!=='group');sheet('<h3>➡️ Transférer à…</h3>'+ids.slice(0,14).map(x=>`<button data-act="Z" data-k="fwdto" data-id="${x}" data-t="${esc(t).replace(/"/g,'&quot;')}">${esc(getDef(x).name)}</button>`).join('')+'<button class="ghost" data-act="closesheet">Annuler</button>')}};
function fb(t){const e=document.createElement('textarea');e.value=t;e.style.cssText='position:fixed;opacity:0';document.body.appendChild(e);e.select();try{document.execCommand('copy')}catch(x){}e.remove()}
ZA.fwdto=a=>{closeSheet();const t=a.dataset.t;sendUser(a.dataset.id,'↪️ '+t);toast('Transféré à '+getDef(a.dataset.id).name)};
let REP=null,EDT=null;
function banner(){const old=document.getElementById('rbn');if(old)old.remove();if(!REP&&!EDT)return;const comp=document.querySelector('.chat .comp');if(!comp)return;const b=document.createElement('div');b.id='rbn';b.className='rbn';
 b.innerHTML=(REP?'<div><b>↩️ '+esc(REP.q.w)+'</b><span>'+esc(REP.q.t)+'</span></div>':'<div><b>✏️ Modifier le message</b></div>')+'<button type="button" aria-label="Annuler">✕</button>';b.querySelector('button').onclick=()=>{REP=null;EDT=null;b.remove();const i=$$('#inp');if(i&&EDT===null)i.value=''};comp.parentNode.insertBefore(b,comp)}
function paintPin(){const old=document.getElementById('pinb');if(old)old.remove();const chat=document.querySelector('.chat');if(!chat)return;const c=ctx(),l=(S.pins||{})[c.key]||[];const items=l.map(id=>c.list.find(m=>String(m.id)===id)).filter(Boolean);if(!items.length)return;
 const m=items[0],b=document.createElement('div');b.id='pinb';b.className='pinbar';b.innerHTML='<span>📌</span><div><small>Épinglé'+(items.length>1?' ('+items.length+')':'')+'</small>'+esc(String(txt(m)).slice(0,70))+'</div><button type="button" aria-label="Retirer">✕</button>';
 b.onclick=e=>{if(e.target.closest('button')){MA.PIN(m.id);return}const el=document.querySelector('[data-m="'+m.id+'"]');if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1400)}};
 const h=chat.querySelector('.ch');h.parentNode.insertBefore(b,h.nextSibling)}
/* envoi : réponse, modification, message spécial */
const _su=sendUser;sendUser=function(id,text,extra){
 if(EDT&&!extra&&EDT.chat===id){const m=(S.chats[id]||[]).find(x=>x.id===EDT.id),t=String(text).trim();if(m&&t){m.t=t;m.ed=1;save()}EDT=null;banner();refreshChat();return}
 if(!extra&&String(text).trim()){const p=PM();let x=null;if(REP&&REP.key===id){x={type:'text',t:String(text).trim(),q:REP.q};REP=null;banner()}
  if(p.spOn&&(S.me.stars>=3||L().cash>=60000)){x=x||{type:'text',t:String(text).trim()};x.sp=1;if(S.me.stars>=3)S.me.stars-=3;else cash(-60000,'Message spécial');p.spOn=0;const b=document.getElementById('spb');if(b)b.classList.remove('on')}
  if(x)return _su(id,text,x)}
 return _su(id,text,extra)};
const _rs=EXT.act.rsend;EXT.act.rsend=function(){const i=$$('#rinp');if(REP&&i&&REP.key==='r:'+openRC&&i.value.trim()){const t=i.value.trim();i.value='';i.style.height='auto';const q=REP.q;REP=null;banner();frSend(openRC,{type:'text',t,q}).catch(e=>toast(frErr(e)));return}return _rs.apply(this,arguments)};
/* rendu des bulles : citation, modifié, spécial, vidéo, épingle */
const _bub=bub;bub=function(m){let h;
 if(m.type==='vid'){const me=m.f==='me';h=`<div data-m="${m.id}" class="b ${me?'me':'th'}"><video class="mimg" controls playsinline preload="metadata" data-mid="${m.media}"></video><span class="tm">${hm(m.ts)}</span></div>`}
 else h=_bub(m);
 if(m.q)h=h.replace(/(<div[^>]*class="b [^"]*"[^>]*>)/,'$1<div class="qt"><b>'+esc(m.q.w)+'</b>'+esc(m.q.t)+'</div>');
 if(m.ed)h=h.replace('<span class="tm">','<span class="tm">modifié · ');
 if(m.sp)h=h.replace('class="b ','class="b sp ');
 return h};
const _rb=rbub;rbub=function(m){let h=_rb(m);if(m.q&&h)h=h.replace(/(<div[^>]*class="b [^"]*"[^>]*>)/,'$1<div class="qt"><b>'+esc(m.q.w)+'</b>'+esc(m.q.t)+'</div>');return h};
/* séparateurs de date + coches de lecture */
const DN=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function dlabel(ts){const d=new Date(ts),n=new Date(),y=new Date(Date.now()-864e5),k=x=>x.getFullYear()*400+x.getMonth()*32+x.getDate();return k(d)===k(n)?'Aujourd’hui':k(d)===k(y)?'Hier':DN[d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1)}
function decorate(box,list){if(!box)return;const byId={};list.forEach(m=>byId[String(m.id)]=m);let last='',lastThem=-1;const kids=[...box.children];
 kids.forEach((el,i)=>{const m=byId[el.dataset&&el.dataset.m];if(!m)return;const k=new Date(m.ts).toDateString();if(k!==last){last=k;const s=document.createElement('div');s.className='dsep';s.innerHTML='<span>'+dlabel(m.ts)+'</span>';box.insertBefore(s,el)}});
 const els=[...box.querySelectorAll('.b[data-m]')];for(let i=els.length-1;i>=0;i--){if(els[i].classList.contains('th')){lastThem=i;break}}
 els.forEach((el,i)=>{if(el.classList.contains('me')&&!el.querySelector('.tk')){const mm=byId[el.dataset.m],t=document.createElement('i');t.className='tk'+(i<lastThem?' rd':'');t.textContent=(mm&&mm.dl===0)?'✓':'✓✓';el.appendChild(t)}else if(el.classList.contains('me')){const mm=byId[el.dataset.m],t=el.querySelector('.tk');if(t&&mm&&mm.dl!=null&&!document.getElementById('rmsgs'))t.textContent=mm.dl===0?'✓':'✓✓'}})}
const _rc=refreshChat;refreshChat=function(){_rc.apply(this,arguments);try{decorate($$('#msgs'),S.chats[openChat]||[]);paintPin()}catch(e){}};
const _rrc=refreshRC;refreshRC=function(){_rrc.apply(this,arguments);try{decorate($$('#rmsgs'),FR.msgs[openRC]||[]);paintPin()}catch(e){}};
/* barre de saisie enrichie : vidéo, message spécial, jeux */
const _oc=ovChat;ovChat=function(id){_oc(id);try{const comp=document.querySelector('.chat .comp');if(!comp||comp.dataset.x)return;comp.dataset.x=1;const ta=comp.querySelector('textarea');
 const mk=(h,cb)=>{const w=document.createElement('span');w.innerHTML=h;const e=w.firstChild;comp.insertBefore(e,ta);return e};
 mk('<label class="ic">🎬<input type="file" accept="video/*" id="fVid" hidden></label>');mk(`<button class="ic ${PM().spOn?'on':''}" id="spb" type="button" aria-label="Message spécial">✨</button>`);
 $$('#fVid').addEventListener('change',onVid);$$('#spb').onclick=()=>{const p=PM();p.spOn=!p.spOn;$$('#spb').classList.toggle('on',!!p.spOn);if(p.spOn&&S.me.stars<3&&L().cash<60000){p.spOn=0;$$('#spb').classList.remove('on');toast('Il te faut 3 ✨ ou 60 000 F')}else toast(p.spOn?'✨ Message spécial activé ('+(S.me.stars>=3?'3 ✨':'60 000 F')+')':'Désactivé')}}catch(e){}};
async function onVid(e){const f=e.target.files[0];e.target.value='';if(!f||!openChat)return;if(f.size>8e6)return toast('Vidéo trop lourde (8 Mo max)');
 try{const url=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)});const mid='v'+Date.now();await IDB.put(mid,url);const id=openChat;addMsg(id,{f:'me',type:'vid',media:mid});S.q.msgs++;addXp(3);
  setTimeout(()=>{if(S.c[id]&&getDef(id).kind!=='group')addMsg(id,{f:'them',type:'text',t:pk_(['Haha j’adore cette vidéo 😂','Waouh, belle vidéo ! 🎬','Je l’ai regardée deux fois 😄','Tu m’as fait sourire avec ça 😊'])})},1800)}catch(er){toast('Vidéo impossible')}}
/* ===== Menu long-press : on ajoute les actions (voir life5.js) ===== */
/* ===== Réponse aux statuts ===== */
const _ovs=ovStatusViewer;ovStatusViewer=function(){_ovs();try{const s=sv.list[sv.i],host=document.querySelector('#ov .sv');if(!host)return;const d=document.createElement('div');d.className='svr';d.innerHTML='<input id="svin" type="text" maxlength="200" placeholder="Répondre à ce statut…" autocomplete="off"><button type="button" data-act="Z" data-k="svsend" aria-label="Envoyer">➤</button>';host.appendChild(d);
 const i=d.querySelector('input');i.addEventListener('focus',()=>clearTimeout(svTimer));i.addEventListener('blur',()=>{if(!i.value)playSv()});i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ZA.svsend()}});
 const lk=host.querySelector('.lk');if(lk&&s.liked){lk.textContent='💖';lk.classList.add('on')}}catch(e){}};
ZA.svsend=async()=>{const i=document.getElementById('svin');if(!i||!sv)return;const t=i.value.trim();if(!t)return;const s=sv.list[sv.i],q={w:'Statut',t:String(s.text||'📷 Photo').slice(0,80)};i.value='';
 if(s.by!=='me'&&S.c[s.by]){sendUser(s.by,t,{type:'text',t,q});toast('💬 Réponse envoyée à '+getDef(s.by).name)}
 else if(s.uid&&FR.user){try{const id=await frOpenWith(s.uid,s.rname);await frSend(id,{type:'text',t,q});toast('💬 Réponse envoyée à '+s.rname)}catch(e){toast('Envoi impossible')}}
 else toast('Réponse enregistrée');if(typeof playSv==='function')playSv()};
const _svl=svLike;svLike=function(){const s=sv&&sv.list[sv.i];_svl();if(s&&!s.liked){s.liked=1;const lk=document.querySelector('#ov .sv .lk');if(lk){lk.textContent='💖';lk.classList.add('on')}}};
/* ===== Fil du Cercle (publications avec photos, likes, commentaires) ===== */
const PS=()=>S.posts=S.posts||[];
const SCN=['boxe:🥊','couture:🧵','buvette:🍹','cours du soir:📚','moto:🏍️','chorale:🎶','tontine:🤝','dispute:💢','emploi:💼','palu:🤒','dette:💸','maraîchage:🥬','promo:🎉','foot:⚽'];
const scn=k=>{const x=SCN.find(s=>s.startsWith(k+':'));return x?x.split(':')[1]:'📸'};
function aiPosts(){const w=(S.w14||{}).feed||[],l=L(),ps=PS();w.slice(0,6).forEach(f=>{if(f.mood<0||ps.some(p=>p.src===f.ts))return;if(Math.random()<.6)ps.unshift({id:'p'+Date.now()+Math.floor(Math.random()*999),by:f.id,t:(f.emo||'')+' '+pk_(['Nouvelle étape : ','Je partage avec vous : ','Grosse nouvelle ! '])+f.t.replace(/^a /,'j’ai ').replace(/^s’est /,'je me suis ').replace(/^est /,'je suis ')+' '+scn(f.k),ts:Date.now(),big:scn(f.k),src:f.ts,likes:[],cm:[],hue:Math.floor(Math.random()*360)})});if(ps.length>50)ps.length=50}
EXT.ov.feed=function(){const ps=PS(),me=S.me.name;
 setOv(page('📸 Fil du Cercle','Publie, aime, commente',`<div class="postbox"><textarea id="pt" rows="2" maxlength="280" placeholder="Quoi de neuf, ${esc(me)} ?"></textarea><div class="row2"><label class="ghost lbl">📷 Photo<input type="file" accept="image/*" id="pph" hidden></label><button class="cta" data-act="Z" data-k="ppost">Publier</button></div></div>
 ${ps.map((p,i)=>{const mine=p.by==='me',d=mine?null:getDef(p.by),liked=p.likes.includes('me');return `<div class="post"><div class="ph"><div class="av sm" style="--h:${mine?270:(d?d.hue:200)}">${mine?'🙂':d?d.emo:'🙂'}</div><b>${esc(mine?me:d?d.name:'Ami')}</b><time>${new Date(p.ts).toLocaleDateString('fr-FR')}</time></div>
 <p>${esc(p.t)}</p>${p.media?`<img class="mimg" data-mid="${p.media}" alt="photo">`:p.big?`<div class="scene" style="--h:${p.hue||200}"><span>${p.big}</span></div>`:''}
 <div class="pa"><button class="${liked?'on':''}" data-act="Z" data-k="plike" data-i="${i}">${liked?'❤️':'🤍'} ${p.likes.length}</button><span>💬 ${p.cm.length}</span></div>
 ${p.cm.map(c=>`<div class="pc"><b>${esc(c.by==='me'?me:(getDef(c.by)||{name:'Ami'}).name)}</b> ${esc(c.t)}</div>`).join('')}
 <div class="pcin"><input id="pc${i}" placeholder="Commenter…" maxlength="140"><button data-act="Z" data-k="pcom" data-i="${i}">➤</button></div></div>`}).join('')||'<p class="note">Aucune publication. Sois le premier !</p>'}`));
 const f=document.getElementById('pph');if(f)f.onchange=async e=>{const x=e.target.files[0];if(!x)return;try{const u=await shrink(x,720),mid='i'+Date.now();await IDB.put(mid,u);window._pm=mid;toast('📷 Photo prête')}catch(er){toast('Image impossible')}};hydrate(document.getElementById('ov'))};
ZA.ppost=()=>{const t=(document.getElementById('pt')||{}).value||'';if(!t.trim()&&!window._pm)return;const p={id:'p'+Date.now(),by:'me',t:t.trim(),ts:Date.now(),likes:[],cm:[],media:window._pm||''};window._pm='';PS().unshift(p);addXp(4);save();
 const ids=Object.keys(S.c).filter(id=>getDef(id)&&!['coach','rose','group'].includes(id)&&!getDef(id).kid&&S.c[id].aff>=10);
 ids.forEach(id=>{const st=S.c[id];if(Math.random()<.25+st.aff/200)setTimeout(()=>{if(!p.likes.includes(id)){p.likes.push(id);if(Math.random()<.5)p.cm.push({by:id,t:pk_(['Magnifique 😍','Bravo !','J’adore 👏','Tu es au top 🔥','Trop bien 😄'])});st.aff=cl_(st.aff+.3,0,100);save();if(view.ov&&view.ov.t==='feed')rr()}},2500+Math.random()*9000)});if(typeof newsPub==='function'&&false)0;rr()};
ZA.plike=a=>{const p=PS()[+a.dataset.i];if(!p)return;const i=p.likes.indexOf('me');if(i>=0)p.likes.splice(i,1);else{p.likes.push('me');if(p.by!=='me'&&S.c[p.by]){const st=S.c[p.by];st.aff=cl_(st.aff+.5,0,100)}const r=a.getBoundingClientRect();if(window.heart)heart(r.left+12,r.top)}save();rr()};
ZA.pcom=a=>{const p=PS()[+a.dataset.i],inp=document.getElementById('pc'+a.dataset.i);if(!p||!inp||!inp.value.trim())return;p.cm.push({by:'me',t:inp.value.trim()});if(p.by!=='me'&&S.c[p.by]){S.c[p.by].aff=cl_(S.c[p.by].aff+.6,0,100);setTimeout(()=>{p.cm.push({by:p.by,t:pk_(['Merci 😊','Haha merci à toi !','Tu es adorable 💛'])});save();if(view.ov&&view.ov.t==='feed')rr()},3000)}save();rr()};
/* ===== Cinéma : regarder une vidéo ensemble ===== */
function embed(u){u=(u||'').trim();let m=u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);if(m)return `<iframe src="https://www.youtube.com/embed/${m[1]}" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;if(/^https?:\/\/.+\.(mp4|webm|ogg)(\?.*)?$/i.test(u))return `<video src="${esc(u)}" controls playsinline></video>`;return ''}
EXT.ov.cine=function(v){const cur=S.cine||'',e=embed(cur),ids=Object.keys(S.c).filter(id=>getDef(id)&&!['coach','rose','group'].includes(id)).slice(0,6);
 setOv(page('🎬 Cinéma','Regarde une vidéo (lien YouTube ou .mp4)',`<input id="cu" class="inp" style="width:100%;margin:4px 0" placeholder="Colle un lien vidéo" value="${esc(cur)}"><button class="cta" style="width:100%" data-act="Z" data-k="cplay">▶ Regarder</button>${e?`<div class="vidbox">${e}</div>`:'<p class="note">Colle le lien d’une vidéo YouTube ou d’un fichier .mp4 pour la regarder ici.</p>'}
 ${e&&ids.length?`<h3>Partager avec…</h3><div class="row2" style="flex-wrap:wrap">${ids.map(id=>`<button class="ghost" data-act="Z" data-k="cshare" data-id="${id}">${esc(getDef(id).name.split(' ')[0])}</button>`).join('')}</div>`:''}`))};
ZA.cplay=()=>{S.cine=(document.getElementById('cu')||{}).value||'';if(S.cine&&!embed(S.cine))toast('Lien non reconnu');save();rr()};
ZA.cshare=a=>{if(!S.cine)return;sendUser(a.dataset.id,'🎬 Regarde cette vidéo : '+S.cine);toast('Envoyé')};
/* ===== Mini-jeux ===== */
const QZ=[['Quelle est la capitale politique de la Côte d’Ivoire ?',['Yamoussoukro','Abidjan','Bouaké','Korhogo'],0],['Quelle est la monnaie utilisée ?',['Le franc CFA','Le dinar','Le cedi','Le naira'],0],['Quel produit la Côte d’Ivoire exporte-t-elle le plus ?',['Le cacao','Le pétrole','Le blé','Le coton uniquement'],0],['Comment s’appelle l’équipe nationale de football ?',['Les Éléphants','Les Lions','Les Aigles','Les Panthères'],0],['Quel est le plat à base de manioc râpé ?',['L’attiéké','Le foutou banane','Le kédjenou','L’alloco'],0],['En quelle année la Côte d’Ivoire est-elle devenue indépendante ?',['1960','1945','1975','1990'],0],['Qui fut le premier président ?',['Félix Houphouët-Boigny','Laurent Gbagbo','Alassane Ouattara','Henri Konan Bédié'],0],['Quel fleuve traverse le centre du pays ?',['Le Bandama','Le Niger','Le Congo','Le Nil'],0],['Quelle ville est le grand port du pays ?',['Abidjan','Man','Odienné','Bondoukou'],0],['Le kédjenou est un plat cuit…',['à l’étouffée','frit','cru','au micro-ondes'],0],['Quelle langue est officielle ?',['Le français','L’anglais','Le baoulé','L’arabe'],0],['Quel arbre produit les noix de cajou ?',['L’anacardier','Le baobab','Le kapokier','Le palmier'],0]];
let MG={g:'menu',opp:null};
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const win=b=>{for(const l of lines)if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[0]]===b[l[2]])return b[l[0]];return b.every(x=>x)?'D':''};
function mm(b,me){const w=win(b);if(w==='O')return 1;if(w==='X')return -1;if(w==='D')return 0;let best=me?-2:2;for(let i=0;i<9;i++)if(!b[i]){b[i]=me?'O':'X';const s=mm(b,!me);b[i]='';best=me?Math.max(best,s):Math.min(best,s)}return best}
function aiMove(b,easy){const e=[];for(let i=0;i<9;i++)if(!b[i])e.push(i);if(easy&&Math.random()<.45)return pk_(e);let bs=-2,bm=e[0];e.forEach(i=>{b[i]='O';const s=mm(b,false);b[i]='';if(s>bs){bs=s;bm=i}});return bm}
EXT.ov.mg=function(){const opp=MG.opp?getDef(MG.opp):null,nm=opp?opp.name.split(' ')[0]:'Solo';let h='';
 if(MG.g==='menu')h=`<p class="note">${opp?'Jouer avec <b>'+esc(opp.name)+'</b>. Gagner rapproche : +lien et +✨.':'Choisis un jeu.'}</p><div class="gtiles">${[['ttt','⭕','Morpion','Contre '+nm],['rps','✊','Pierre-feuille-ciseaux','Au meilleur de 3'],['qz','🇨🇮','Quiz Côte d’Ivoire','5 questions'],['pm','🔢','Plus ou moins','Devine le nombre']].map(x=>`<button class="gtile" data-act="Z" data-k="mgs" data-v="${x[0]}"><i>${x[1]}</i><b>${x[2]}</b><small>${x[3]}</small></button>`).join('')}</div>`;
 else if(MG.g==='ttt')h=`<p class="note">${MG.end?(MG.end==='X'?'🎉 Tu as gagné !':MG.end==='O'?nm+' a gagné…':'Égalité'):'À toi de jouer (X)'}</p><div class="ttt">${MG.b.map((c,i)=>`<button data-act="Z" data-k="tt" data-i="${i}" ${c||MG.end?'disabled':''}>${c}</button>`).join('')}</div><button class="ghost" style="width:100%;margin-top:10px" data-act="Z" data-k="mgs" data-v="ttt">Rejouer</button>`;
 else if(MG.g==='rps'){const E={r:'✊',p:'✋',s:'✌️'};h=`<p class="note">Manche ${Math.min(3,MG.n+1)}/3 · Toi ${MG.a} – ${MG.c} ${nm}</p>${MG.last?`<p style="font-size:34px;text-align:center">${E[MG.last[0]]} vs ${E[MG.last[1]]}</p>`:''}${MG.end?`<p class="note">${MG.a>MG.c?'🎉 Victoire !':MG.a<MG.c?'Défaite…':'Égalité'}</p><button class="cta" style="width:100%" data-act="Z" data-k="mgs" data-v="rps">Rejouer</button>`:`<div class="row2">${['r','p','s'].map(x=>`<button class="ghost" style="font-size:34px" data-act="Z" data-k="rp" data-v="${x}">${E[x]}</button>`).join('')}</div>`}`}
 else if(MG.g==='qz'){const q=MG.q[MG.i];h=MG.i>=MG.q.length?`<p class="note">Score : <b>${MG.s}/${MG.q.length}</b></p><button class="cta" style="width:100%" data-act="Z" data-k="mgs" data-v="qz">Rejouer</button>`:`<p class="note">Question ${MG.i+1}/${MG.q.length}</p><h3>${esc(q[0])}</h3>${q[3].map(o=>`<button class="ghost" style="width:100%;margin:4px 0" data-act="Z" data-k="qa" data-v="${o[1]}">${esc(o[0])}</button>`).join('')}`}
 else if(MG.g==='pm')h=`<p class="note">J’ai choisi un nombre entre 1 et 100. Essais : ${MG.n}</p><p class="note"><b>${MG.msg||'Propose un nombre'}</b></p>${MG.end?`<button class="cta" style="width:100%" data-act="Z" data-k="mgs" data-v="pm">Rejouer</button>`:`<input id="pmi" class="inp" inputmode="numeric" style="width:100%;margin:4px 0" placeholder="Ton nombre"><button class="cta" style="width:100%" data-act="Z" data-k="pmg">Valider</button>`}`;
 setOv(page('🎮 Jeux',opp?'Avec '+esc(opp.name):'Pour s’amuser',h+(MG.g!=='menu'?'<button class="ghost" style="width:100%;margin-top:10px" data-act="Z" data-k="mgs" data-v="menu">← Choisir un autre jeu</button>':'')))};
function mgReward(won,w){if(!won)return;S.me.stars+=w;if(MG.opp&&S.c[MG.opp]){S.c[MG.opp].aff=cl_(S.c[MG.opp].aff+2,0,100)}addXp(5);toast('🎮 Victoire ! +'+w+' ✨')}
ZA.mgs=a=>{const g=a.dataset.v;MG.g=g;MG.end='';if(g==='ttt'){MG.b=Array(9).fill('')}if(g==='rps'){MG.n=0;MG.a=0;MG.c=0;MG.last=null}if(g==='qz'){MG.q=QZ.slice().sort(()=>Math.random()-.5).slice(0,5).map(q=>[q[0],q[1],q[2],q[1].map((o,i)=>[o,i===q[2]?1:0]).sort(()=>Math.random()-.5)]);MG.i=0;MG.s=0}if(g==='pm'){MG.t=1+Math.floor(Math.random()*100);MG.n=0;MG.msg=''}save();rr()};
ZA.tt=a=>{const i=+a.dataset.i,b=MG.b;if(b[i]||MG.end)return;b[i]='X';let w=win(b);if(!w){b[aiMove(b,L().diff==='facile')]='O';w=win(b)}if(w){MG.end=w;mgReward(w==='X',4)}rr()};
ZA.rp=a=>{const m=a.dataset.v,c=pk_(['r','p','s']);MG.last=[m,c];MG.n++;if(m!==c){if((m==='r'&&c==='s')||(m==='p'&&c==='r')||(m==='s'&&c==='p'))MG.a++;else MG.c++}if(MG.n>=3||MG.a>=2||MG.c>=2){MG.end=1;mgReward(MG.a>MG.c,3)}rr()};
ZA.qa=a=>{if(+a.dataset.v)MG.s++;MG.i++;if(MG.i>=MG.q.length)mgReward(MG.s>=4,5);rr()};
ZA.pmg=()=>{const v=+(document.getElementById('pmi')||{}).value;if(!v)return;MG.n++;if(v===MG.t){MG.msg='🎉 Bravo, c’était '+v+' !';MG.end=1;mgReward(MG.n<=7,3)}else MG.msg=v<MG.t?'⬆️ Plus grand':'⬇️ Plus petit';rr()};
const _menu=menu;menu=function(id){_menu(id);const d=getDef(id),sh=document.querySelector('#sheet .sh');if(!d||d.kind==='group'||!sh||sh.querySelector('[data-k="mgo"]'))return;const b=document.createElement('button');b.dataset.act='Z';b.dataset.k='mgo';b.dataset.id=id;b.textContent='🎮 Jouer avec '+d.name.split(' ')[0];const cl=sh.querySelector('[data-act="closesheet"]');sh.insertBefore(b,cl)};
ZA.mgo=a=>{closeSheet();MG={g:'menu',opp:a.dataset.id};view.ov={t:'mg'};renderOv()};
/* ===== Place du village : habitants IA ===== */
const CIT=[['Mamie Adjoua','👵🏾','vendeuse au marché','marche'],['Tonton Yao','👨🏾‍🌾','planteur de cacao','route'],['Dr Kra','👨🏾‍⚕️','infirmier','dispensaire'],['Maître Koné','👨🏾‍🏫','instituteur','ecole'],['Awa la couturière','👩🏾','couturière','lampes'],['Sékou','🧑🏾','chauffeur de gbaka','gare'],['Chef Gnamien','👴🏾','chef de terre','culte'],['Fanta','👩🏾‍🦱','coiffeuse','solaire'],['Brahima','🧔🏾','boutiquier','gros'],['Ismaël','👦🏾','lycéen','stade'],['Mariam','👩🏾‍🍳','tient un maquis','hotel'],['Adjudant Bamba','👮🏾','agent de sécurité','commissariat']];
const VC=()=>S.vc=S.vc||[];
const crimeNow=v=>{try{return window.crimeNow?crimeNow(v):0}catch(e){return 0}};
function vstate(){const v=vS(),r=vrNew(),hp=VIL.happy(v),w=v.works||{},mayor=v.mayor,me=v.me,pr=(r.prom||[]).filter(p=>!p.done);return{v,hp,w,me,mayor,tax:v.tax,arr:r.arr||0,rep:L().rep,trust:r.trust||0}}
function mkLines(n){const s=vstate(),out=[],mn=s.me?'le maire '+S.me.name:s.mayor;
 const pool=[];
 if(s.me){
  if(s.hp<40)pool.push(['Ça ne va plus, '+mn+' nous laisse tomber. Rien ne bouge !','neg'],['Le village est triste en ce moment. Il faut que le maire agisse.','neg']);
  if(s.hp>=70)pool.push(['Vraiment, '+mn+' est bon. On voit les efforts, merci !','pos'],['Le village est joyeux, on n’avait pas vu ça depuis longtemps 👏','pos']);
  if(s.tax>15)pool.push(['Les impôts à '+s.tax+' %, c’est trop lourd, maire !','neg']);
  if(s.tax<=8)pool.push(['Des impôts bas, enfin un maire qui pense au peuple !','pos']);
  if(s.arr>0)pool.push(['Les employés de la mairie ne sont pas payés, c’est honteux !','neg']);
  if(s.rep<30)pool.push(['On raconte des choses sur le maire… sa réputation fait peur.','neg']);
  if(s.rep>=70)pool.push(['Le maire a une belle réputation, il mérite son mandat.','pos'])}
 else{pool.push(['On parle beaucoup de '+S.me.name+' pour la mairie. Qu’en pensez-vous ?','neu']);
  if(s.rep>=50)pool.push(['Moi je vote '+S.me.name+' ! Il/elle écoute les gens.','pos']);
  if(s.rep<30)pool.push(['Je ne sais pas si '+S.me.name+' est sérieux·se… sa réputation est faible.','neg']);
  if(s.hp<45)pool.push(['Avec le maire actuel ça ne va pas. Il faut du changement !','neg']);
  if(s.hp>=65)pool.push(['Le maire actuel s’en sort bien, pourquoi changer ?','neu'])}
 CIT.forEach((c,i)=>{if(!s.w[c[3]])pool.push([`Pour mon métier de ${c[2]}, il nous faudrait vraiment : ${(window.WORKS&&WORKS[c[3]]?WORKS[c[3]][0]:c[3])}.`,'neg',i]);else pool.push([`Grâce à ${(window.WORKS&&WORKS[c[3]]?WORKS[c[3]][0]:c[3])}, mon travail de ${c[2]} va mieux. Merci !`,'pos',i])});
 const res=[];for(let k=0;k<n&&pool.length;k++){const j=Math.floor(Math.random()*pool.length),p=pool.splice(j,1)[0],ci=p[2]!=null?p[2]:Math.floor(Math.random()*CIT.length);res.push({ci,t:p[0],m:p[1]})}return res}
function vcPush(ci,t,m){const c=VC();c.push({ts:Date.now(),by:ci,t,m,day:L().day,lk:0});if(c.length>80)c.splice(0,c.length-80)}
async function vcGen(n){const ls=mkLines(n);let done=0;
 if(typeof aiAvail==='function'&&aiAvail()&&S.set&&S.set.ai&&n>1){try{const s=vstate(),ctxt=`Village : ${s.v.name}. Maire : ${s.me?S.me.name+' (le joueur)':s.mayor}. Bonheur ${s.hp}/100, impôts ${s.tax} %, réputation du joueur ${s.rep}/100. Bâtiments manquants ou présents : ${CIT.map(c=>c[3]+':'+(s.w[c[3]]||0)).join(', ')}. Arriérés de salaires : ${s.arr}.`;
  const names=ls.map(l=>CIT[l.ci][0]).join(', ');const out=await aiCall([{role:'system',content:'Tu écris des messages courts de habitants ivoiriens d’un village dans un groupe de discussion. Ton vrai, familier, une phrase chacun (max 22 mots), sans markdown. Format strict : une ligne par message "Prénom: message". Reste cohérent avec les faits donnés et ne les invente pas.'},{role:'user',content:ctxt+'\nÉcris '+ls.length+' messages, un pour chacun de ces habitants : '+names+'. Idées de sujet de départ : '+ls.map(l=>l.t).join(' / ')}],{max:320,temp:.9,timeout:12000});
  const rows=out.split('\n').map(x=>x.trim()).filter(x=>/^[^:]{2,30}:/.test(x));rows.forEach((r,i)=>{const nm=r.split(':')[0].replace(/[*_]/g,''),idx=CIT.findIndex(c=>c[0].toLowerCase().startsWith(nm.toLowerCase().slice(0,5)));const ci=idx>=0?idx:ls[i%ls.length].ci;vcPush(ci,r.slice(r.indexOf(':')+1).trim().replace(/\*+/g,''),ls[i%ls.length].m);done++})}catch(e){}}
 if(!done)ls.forEach(l=>vcPush(l.ci,l.t,l.m))}
EXT.ov.vchat=function(){const c=VC().slice(-40),s=vstate(),nm=S.me.name;
 setOv(`<div class="page"><div class="ch"><button class="bk" data-act="back">←</button><div class="ci"><b>🗣️ Place du village</b><small>${esc(s.v.name)} · ${s.hp} % de bonheur · ${s.me?'tu es le maire':'maire : '+esc(s.mayor)}</small></div><button class="bk" data-act="Z" data-k="vcgen" aria-label="Actualiser">↻</button></div>
 <div class="vcw" id="vcw">${c.map((x,i)=>{const mine=x.by==='me',ci=CIT[x.by];return `<div class="vcb ${mine?'me':''}"><div class="av sm" style="--h:${mine?270:(x.by*31)%360}">${mine?'🙂':ci[1]}</div><div><b>${mine?esc(nm):esc(ci[0])}</b><span class="vct ${x.m||''}">${esc(x.t)}</span></div></div>`}).join('')||'<p class="note" style="padding:16px">La place est calme. Touche ↻ pour écouter les habitants.</p>'}</div>
 <div class="comp"><input id="vci" class="inp" placeholder="Parle aux habitants…" maxlength="200" style="flex:1"><button class="send" data-act="Z" data-k="vcsay">➤</button></div></div>`);const w=document.getElementById('vcw');if(w)w.scrollTop=w.scrollHeight;
 const i=document.getElementById('vci');if(i)i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ZA.vcsay()}})};
ZA.vcgen=async()=>{toast('Les habitants parlent…');await vcGen(4);save();rr()};
ZA.vcsay=async()=>{const i=document.getElementById('vci');if(!i||!i.value.trim())return;const t=i.value.trim();vcPush('me',t,'');i.value='';rr();
 const s=vstate(),ci=Math.floor(Math.random()*CIT.length),c=CIT[ci];let ans='';
 if(typeof aiAvail==='function'&&aiAvail()&&S.set&&S.set.ai){try{ans=(await aiCall([{role:'system',content:`Tu es ${c[0]}, ${c[2]} dans le village ivoirien de ${s.v.name}. ${s.me?'Le joueur est votre maire.':'Le joueur est un habitant qui peut se présenter à la mairie.'} Bonheur du village ${s.hp}/100, impôts ${s.tax} %. Réponds en une phrase courte, naturelle, honnête (tu peux critiquer ou féliciter selon la situation), sans markdown.`},{role:'user',content:t}],{max:90,timeout:10000})).replace(/\*+/g,'').trim()}catch(e){}}
 if(!ans){const l=mkLines(1)[0];ans=l?l.t:'Merci de nous écouter.'}vcPush(ci,ans,'');save();rr()};
/* ===== Doléances : le maire répond ===== */
const TOP={impots:['💸 Impôts','Les impôts sont trop lourds.',s=>s.tax>12],sante:['🏥 Santé','Le dispensaire manque de moyens.',s=>!s.w.dispensaire],ecole:['📚 École','Les enfants n’ont pas assez de classes.',s=>(s.w.ecole||0)<2],secu:['🚓 Sécurité','Il y a trop de vols au marché.',s=>!s.w.commissariat],route:['🛣️ Route','La route est impraticable.',s=>(s.w.route||0)<2],salaires:['💼 Salaires','Les agents de la mairie ne sont pas payés.',s=>s.arr>0]};
const OK={impots:s=>s.tax<=10,sante:s=>!!s.w.dispensaire,ecole:s=>(s.w.ecole||0)>=2,secu:s=>!!s.w.commissariat,route:s=>(s.w.route||0)>=2,salaires:s=>!s.arr};
const DL=()=>S.dol=S.dol||[];
function dolGen(){const s=vstate();if(!s.me)return;const r=vrNew(),d=DL();if(d.filter(x=>!x.st).length>=4||Math.random()>.35)return;const open=Object.keys(TOP).filter(k=>TOP[k][2](s)&&!d.some(x=>!x.st&&x.k===k));if(!open.length)return;const k=pk_(open),ci=Math.floor(Math.random()*CIT.length);d.push({id:Date.now()+''+Math.floor(Math.random()*99),k,ci,t:TOP[k][1],day:L().day,st:0});toast('🗣️ Un habitant a une doléance',3000)}
EXT.ov.dol=function(){const v=vS(),d=DL().filter(x=>!x.st),r=vrNew(),pr=(r.prom||[]).filter(p=>!p.done),tr=r.trust||0;
 setOv(page('📩 Réponses du maire','Les préoccupations des habitants',`<div class="kpis"><div><small>Confiance</small><b class="${tr<0?'neg':'pos'}">${tr>0?'+':''}${Math.round(tr)}</b></div><div><small>Doléances</small><b>${d.length}</b></div><div><small>Promesses</small><b>${pr.length}</b></div></div>
 <p class="note">${v.me?'Réponds aux habitants : une promesse tenue gagne leur confiance, une promesse oubliée la détruit.':'Seul le maire répond aux doléances.'}</p>
 ${v.me?d.map(x=>`<div class="card2"><b>${CIT[x.ci][1]} ${esc(CIT[x.ci][0])}</b> <small>· ${TOP[x.k][0]}</small><p class="note">« ${esc(x.t)} »</p><div class="row2" style="flex-wrap:wrap"><button data-act="Z" data-k="dr" data-id="${x.id}" data-v="prom">🤝 Promettre d’agir (6 j)</button><button class="ghost" data-act="Z" data-k="dr" data-id="${x.id}" data-v="exp">💬 Expliquer</button><button class="ghost" data-act="Z" data-k="dr" data-id="${x.id}" data-v="no">🚫 Refuser</button><button class="ghost" data-act="Z" data-k="dr" data-id="${x.id}" data-v="bl">👉 Accuser le passé</button></div></div>`).join('')||'<p class="note">Aucune doléance pour l’instant.</p>':''}
 ${pr.length?'<h3>Promesses en cours</h3>'+pr.map(p=>`<div class="ctl"><span>${TOP[p.k][0]}<br><small>à tenir avant le jour ${p.due}</small></span></div>`).join(''):''}`))};
ZA.dr=a=>{const d=DL(),x=d.find(y=>y.id===a.dataset.id);if(!x)return;const r=vrNew(),k=a.dataset.v,c=CIT[x.ci];x.st=1;r.trust=r.trust||0;
 if(k==='prom'){r.prom=r.prom||[];r.prom.push({k:x.k,due:L().day+6});r.trust+=2;vcPush(x.ci,pk_(['Merci maire, on compte sur vous !','Promesse entendue, on verra les résultats 🙏']),'pos');toast('🤝 Promesse faite : tu as 6 jours')}
 else if(k==='exp'){const ok=OK[x.k](vstate());r.trust+=ok?3:.5;vcPush(x.ci,ok?'Ok, avec ces explications je comprends mieux.':'On a entendu… mais il faut des actes.',ok?'pos':'neu')}
 else if(k==='no'){r.trust-=3;vcPush(x.ci,pk_(['Refuser comme ça, c’est du mépris !','Le maire nous ignore…']),'neg')}
 else{r.trust-=1;vcPush(x.ci,'Toujours la faute des autres ! Et vous, qu’avez-vous fait ?','neg')}
 r.trust=cl_(r.trust,-20,20);save();renderOv()};
const _an=window.approvalNow;window.approvalNow=function(){return cl_(Math.round((_an?_an():60)+((vrNew().trust)||0)),0,100)};
/* ===== Campagne électorale (quand tu n'es pas maire) ===== */
EXT.ov.camp=function(){const v=vS(),l=L(),camp=Math.round((S.camp||0)*100),f=wf(),dc=S.campDay||{};
 const A=[['mt','📣 Meeting public',60000,.045,'Réputation +2'],['pp','🚪 Porte-à-porte',0,.012,'Gratuit · 1 fois par jour'],['rz','🍚 Distribuer du riz',40000,.03,'Efficace… mais risqué (scandale possible)'],['db','🎤 Débat avec le maire',0,.03,'Réussit mieux avec une bonne réputation']];
 setOv(page('🗳️ Campagne','Convaincs les habitants',`<div class="kpis"><div><small>Soutien</small><b>+${camp} pts</b></div><div><small>Tes chances</small><b>${Math.round(winP()*100)} %</b></div><div><small>Bonheur village</small><b>${VIL.happy(v)} %</b></div></div>
 ${v.me?'<p class="note">Tu es déjà maire : la campagne sert pour la réélection.</p>':''}${A.map(x=>{const c=ro(x[2]*f,1000);return `<div class="ctl"><span>${x[1]}<br><small>${x[4]}</small></span><div><button data-act="Z" data-k="cmp" data-v="${x[0]}" ${(dc[x[0]]===l.day)||l.cash<c?'disabled':''}>${c?F_(c):'Gratuit'}</button></div></div>`}).join('')}`))};
ZA.cmp=a=>{const l=L(),k=a.dataset.v,f=wf(),dc=S.campDay=S.campDay||{};const cost={mt:60000,pp:0,rz:40000,db:0}[k]*f,c=ro(cost,1000);if(dc[k]===l.day||l.cash<c)return;if(c)cash(-c,'Campagne');dc[k]=l.day;
 const g={mt:.045,pp:.012,rz:.03,db:.03*(l.rep>=50?1.6:.4)}[k];S.camp=(S.camp||0)+g;
 if(k==='mt')l.rep=cl_(l.rep+2,0,100);
 if(k==='rz'&&Math.random()<.3){l.rep=cl_(l.rep-10,0,100);S.camp=Math.max(0,S.camp-.04);news('🕵️',S.me.name+' accusé d’acheter des voix avec du riz.',{me:1,pub:1});toast('🕵️ Scandale : achat de voix !',4000)}
 else toast('🗳️ +'+Math.round(g*100)+' pts de soutien');
 if(vstate().rep>=40)vcPush(Math.floor(Math.random()*CIT.length),pk_(['J’étais à son meeting, ça m’a convaincu !','Cette campagne me plaît.']),'pos');save();renderOv()};
/* ===== Passage d'une journée ===== */
const _l=lifeDay;lifeDay=function(){_l();const l=L(),out=l.last||[];
 try{const r=vrNew();if(r.prom){const s=vstate();r.prom.forEach(p=>{if(p.done)return;if(OK[p.k](s)){p.done=1;r.trust=cl_((r.trust||0)+6,-20,20);out.push('✅ Promesse tenue ('+TOP[p.k][0]+') : confiance +6');vcPush(Math.floor(Math.random()*CIT.length),'Le maire a tenu sa promesse sur '+TOP[p.k][0].replace(/^\S+\s/,'').toLowerCase()+' ! Respect.','pos')}else if(l.day>p.due){p.done=1;r.trust=cl_((r.trust||0)-10,-20,20);out.push('❌ Promesse non tenue ('+TOP[p.k][0]+') : confiance −10');vcPush(Math.floor(Math.random()*CIT.length),'Le maire avait promis… et rien. On s’en souviendra.','neg')}});r.prom=r.prom.filter(p=>!p.done||l.day-p.due<12);r.trust=(r.trust||0)*.97}
  dolGen();if(Math.random()<.8)vcGen(1+Math.floor(Math.random()*2));aiPosts()}catch(e){console.error(e)}
 l.last=out;save();if(typeof rr==='function')rr()};
})();
