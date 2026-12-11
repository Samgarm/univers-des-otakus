/* Le Cercle — life6 : vocaux, suppression, argent groupe, notifs amis, VILLAGE complet */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
const fT=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/* ===== 1. Lecteur vocal stable (ne se coupe plus quand l'écran se rafraîchit) ===== */
const VP={};
function vpBars(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;let o='';for(let i=0;i<30;i++)o+='<u style="height:'+(28+Math.abs(Math.sin(i*1.9+h))*72|0)+'%"></u>';return o}
function vpHtml(id,src,mid,dur){return `<div class="vp" data-vid="${esc(String(id))}" data-src="${esc(src||'')}" data-mid="${esc(mid||'')}" data-dur="${+dur||0}"><button class="vpb" type="button">▶</button><i class="vpbar">${vpBars(id)}</i><span class="vpt">${fT(dur)}</span><button class="vps" type="button">1×</button></div>`}
function vpPaint(id){const p=VP[id];if(!p)return;document.querySelectorAll('.vp').forEach(el=>{if(el.dataset.vid!==id)return;const d=p.dur||(isFinite(p.a.duration)?p.a.duration:0)||1;el.querySelector('.vpb').textContent=p.a.paused?'▶':'⏸';{const bs=el.querySelectorAll('.vpbar u'),n=Math.round(Math.min(1,p.a.currentTime/d)*bs.length);bs.forEach((u,i)=>u.classList.toggle('on',i<n))}el.querySelector('.vpt').textContent=fT(p.a.paused&&!p.a.currentTime?p.dur:p.a.currentTime);el.querySelector('.vps').textContent=p.a.playbackRate+'×'})}
async function vpGet(el){const id=el.dataset.vid;let p=VP[id];if(p)return p;let src=el.dataset.src;
 if(!src&&el.dataset.mid){const v=await IDB.get(el.dataset.mid);if(!v){toast('Vocal introuvable');return null}src=typeof v==='string'?v:URL.createObjectURL(v)}
 if(!src)return null;const a=new Audio();a.preload='auto';a.src=src;p=VP[id]={a,dur:+el.dataset.dur||0};
 ['timeupdate','play','pause','ended'].forEach(ev=>a.addEventListener(ev,()=>{if(ev==='ended')a.currentTime=0;vpPaint(id)}));return p}
document.addEventListener('click',async e=>{const el=e.target.closest('.vp');if(!el)return;e.preventDefault();e.stopPropagation();const id=el.dataset.vid;
 if(e.target.closest('.vps')){const p=await vpGet(el);if(!p)return;const r=p.a.playbackRate;p.a.playbackRate=r===1?1.5:r===1.5?2:1;vpPaint(id);return}
 if(e.target.closest('.vpbar')){const p=await vpGet(el);if(!p)return;const r=el.querySelector('.vpbar').getBoundingClientRect(),d=p.dur||p.a.duration||0;if(d&&isFinite(d))p.a.currentTime=Math.max(0,Math.min(d-.05,(e.clientX-r.left)/r.width*d));vpPaint(id);return}
 const p=await vpGet(el);if(!p)return;Object.keys(VP).forEach(k=>{if(k!==id&&!VP[k].a.paused)VP[k].a.pause()});
 if(p.a.paused){try{await p.a.play()}catch(x){toast('Lecture impossible, réessaie')}}else p.a.pause()},true);
const _b=bub;bub=function(m){let h=_b(m);if(m.type==='voice')h=h.replace(/<audio controls data-mid="([^"]*)"><\/audio>/,(x,mid)=>vpHtml(m.id,'',mid,m.dur));return h};
const _rb=rbub;rbub=function(m){if(S.me.hid&&S.me.hid[m.id])return '';let h=_rb(m);h=h.replace('<div class="b ','<div data-m="'+m.id+'" class="b ');if(m.type==='voice')h=h.replace(/<audio controls src="([^"]*)"><\/audio>/,(x,src)=>vpHtml(m.id,src.replace(/&amp;/g,'&'),'',m.dur));return h};
const _rc=refreshChat;refreshChat=function(f){_rc(f);Object.keys(VP).forEach(vpPaint)};
const _rrc=refreshRC;refreshRC=function(){_rrc();Object.keys(VP).forEach(vpPaint)};
/* ===== 2. Supprimer un message envoyé ===== */
window.delMsg=function(mid){
 if(openRC&&document.getElementById('rmsgs')){S.me.hid=S.me.hid||{};S.me.hid[mid]=1;save();refreshRC();let ok=0;
  try{FR.db.collection('chats').doc(openRC).collection('m').doc(mid).delete().then(()=>toast('🗑️ Supprimé pour tous')).catch(()=>toast('🗑️ Supprimé pour toi'))}catch(e){toast('🗑️ Supprimé pour toi')}return}
 const id=openChat;if(!id)return;S.chats[id]=(S.chats[id]||[]).filter(m=>m.id!==mid);save();refreshChat();toast('🗑️ Message supprimé')};
/* ===== 3. Notification aux amis quand tu leur écris ===== */
const _fs=frSend;frSend=async function(chatId,m){await _fs(chatId,m);try{const c=FR.chats[chatId];((c&&c.members)||[]).filter(u=>u!==FR.user.uid).forEach(u=>notify(u,(c.group?(c.name||'Groupe')+' · ':'')+S.me.name,m.type==='text'?m.t:m.type==='img'?'📷 Photo':'🎤 Message vocal'))}catch(e){}};
/* ===== 4. Argent demandé dans le groupe ===== */
const _gr=groupReply;groupReply=async function(text,f){
 if(typeof MONEYQ!=='undefined'&&MONEYQ.test(text)&&/(argent|franc|\bf\b|fcfa|envoi|envoy|pr[eê]te|d[ée]panne|momo|money|wave|transf)/i.test(text)){
  const named=GROUP.find(id=>new RegExp('\\b'+getDef(id).name+'\\b','i').test(text)),order=named?[named]:[...GROUP].sort(()=>Math.random()-.5).slice(0,3);let sent=0;
  for(const id of order){await sleep(800+Math.random()*900);const d=getDef(id),st=cst(id),r=lendDecision(d,st);let t;
   if(r.ok&&!sent){sent=1;cash(r.amt,'Envoyé par '+d.name);bond().lastIn=Date.now();st.lendAt=Date.now();toast('💸 '+d.name+' t’a envoyé '+F_(r.amt),4500);t=fill(pk(['Je t’envoie '+fmt(r.amt)+' F, {n} 🤝','Tiens, '+fmt(r.amt)+' F. Rends quand tu peux.','C’est fait, '+fmt(r.amt)+' F envoyés 💸']),d,st,{name:uname(st)})}
   else if(r.ok){t=pk(['Moi aussi je peux aider si besoin 👍','Je suis là aussi, {n} !']).replace('{n}',uname(st))}
   else t=fill(pk(r.lines),d,st,{name:uname(st)});
   addMsg('group',{f:'them',by:id,type:'text',t})}
  return}
 return _gr(text,f)};
/* ===== 5. VILLAGE ===== */
Object.assign(WORKS,{commissariat:['🚓 Commissariat','+4 sécurité par niveau'],logements:['🏘️ Cité de logements','+60 places d’habitants par niveau'],culte:['⛪ Lieu de culte','+2 bonheur par niveau, +1 moral/jour'],gare:['🚉 Gare routière','+8 % de revenus par niveau'],solaire:['☀️ Centrale solaire','−8 % d’entretien par niveau'],banque:['🏦 Banque du village','+0,3 %/jour d’intérêt sur le trésor par niveau'],hotel:['🏨 Hôtel','+1 500 F de TVA/jour par niveau'],usine:['🏭 Usine','+3 000 F/jour par niveau, −2 bonheur']});
const V=()=>{const r=vrNew();r.popx=r.popx||0;r.hb=r.hb||0;r.fete=r.fete||0;r.log=r.log||[];r.cl=r.cl||{};r.cch=r.cch||{};r.frac=r.frac||0;r.acc=r.acc||Date.now();r.subv=r.subv||0;return r};
const W=(v,k)=>+((v.works||{})[k]||0);
function vlog(t){const r=V();r.log.unshift({d:L().day,t});if(r.log.length>25)r.log.pop()}
const VIL={
 cap(v){return 300+60*W(v,'logements')+15*W(v,'marche')+10*W(v,'ecole')},
 pop(v){const r=V();const base=150+20*(v.n||7)+25*W(v,'marche')+10*W(v,'ecole');return Math.max(60,Math.min(VIL.cap(v),base+r.popx))},
 happy(v){const r=V();let h=50+4*W(v,'dispensaire')+3*W(v,'stade')+2*W(v,'lampes')+4*W(v,'commissariat')+2*W(v,'culte')+2*W(v,'puits')+1.5*W(v,'route')+1*W(v,'ecole')+1*W(v,'marche')-2*W(v,'usine');
  h+=v.tax>10?-(v.tax-10)*1.6:(10-v.tax)*.6;h+=r.fete+r.hb;if(v.rentMul>1)h-=(v.rentMul-1)*12;return Math.round(Math.max(0,Math.min(100,h)))},
 rev(v){const r=V(),pop=VIL.pop(v),hp=VIL.happy(v),k=Math.max(.3,1-Math.max(0,v.tax-20)*.04)*(.8+hp/250),g=1+.08*W(v,'gare')+(r.subv>0?.1:0);
  const imp=Math.round(pop*900*(v.tax/100)*(1+.15*W(v,'mairie'))*k*g),tva=Math.round(pop*22*(1+.1*W(v,'marche'))*g)+1500*W(v,'hotel');
  const merch=8+3*W(v,'gros')+W(v,'hotel'),pat=Math.round(merch*6000/7*g),usi=3000*W(v,'usine'),bq=Math.round(Math.max(0,v.treasury)*.003*W(v,'banque'));
  const lv=Object.values(v.works||{}).reduce((a,b)=>a+(+b||0),0),cost=Math.round((4000+1200*lv)*(1-.08*Math.min(5,W(v,'solaire'))));
  return{pop,hp,imp,tva,merch,pat,cost,usi,bq,net:imp+tva+pat+usi+bq-cost}}};
window.VIL=VIL;
/* trésor en temps réel (chaque minute réelle ≈ 1/120 de journée de revenus) */
function accrue(flush){const v=vS();if(!v.me)return;const r=V(),n=Date.now(),mins=Math.min(480,Math.max(0,(n-r.acc)/6e4));r.acc=n;if(mins>0){const net=VIL.rev(v).net;r.frac+=Math.max(0,net)*mins/120}
 const th=v.on?1000:1;if(r.frac>=th||flush&&r.frac>=1){const x=Math.floor(r.frac);r.frac-=x;vPay(x);save()}}
setInterval(()=>{try{accrue(false);const e=document.getElementById('vilT');if(e){const v=vS();e.textContent=F_(v.treasury+Math.floor(V().frac))}}catch(x){}},5000);
setTimeout(()=>{try{accrue(true)}catch(e){}},2500);
/* carte du village */
function vmap(v){const r=VIL.rev(v),pop=r.pop,S_=[[28,92],[78,70],[128,96],[180,68],[232,92],[284,72],[326,98],[52,128],[110,140],[170,126],[236,138],[300,130],[200,100]];
 const keys=Object.keys(WORKS);let b='';keys.forEach((k,i)=>{const lv=W(v,k);if(!lv)return;const p=S_[i%S_.length],ic=Array.from(WORKS[k][0])[0];b+=`<text x="${p[0]}" y="${p[1]}" font-size="${16+lv*3}" text-anchor="middle">${ic}</text><text x="${p[0]}" y="${p[1]+12}" font-size="8" fill="#fff" text-anchor="middle" opacity=".75">niv.${lv}</text>`});
 let h='';const n=Math.min(34,Math.floor(pop/9));for(let i=0;i<n;i++){const x=(i*47+13)%350+6,y=150+((i*29)%34);h+=`<text x="${x}" y="${y}" font-size="${11+(i%3)*2}">${i%7==0?'🌳':'🏠'}</text>`}
 const hp=r.hp,sky=hp>66?'#1e3a8a,#38bdf8':hp>40?'#312e81,#a78bfa':'#3f1d2e,#7f1d1d';const [c1,c2]=sky.split(',');
 return `<svg viewBox="0 0 360 200" style="width:100%;border-radius:18px;display:block"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="360" height="200" fill="url(#sk)"/><text x="320" y="30" font-size="22">${hp>50?'☀️':'☁️'}</text><rect y="108" width="360" height="92" fill="#14532d"/><path d="M0 150 Q90 130 180 150 T360 146" stroke="#a16207" stroke-width="10" fill="none"/>${h}${b}</svg>`}
const CIT=[['Mamie Adjoua','👵🏾','vendeuse au marché','marche'],['Tonton Yao','👨🏾‍🌾','planteur de cacao','route'],['Dr Kra','👨🏾‍⚕️','infirmier','dispensaire'],['Maître Koné','👨🏾‍🏫','instituteur','ecole'],['Awa la couturière','👩🏾','couturière','lampes'],['Sékou','🧑🏾','chauffeur de gbaka','gare'],['Chef Gnamien','👴🏾','chef de terre','culte'],['Fanta','👩🏾‍🦱','coiffeuse','solaire'],['Brahima','🧔🏾','boutiquier','gros'],['Ismaël','👦🏾','lycéen','stade'],['Mariam','👩🏾‍🍳','tient un maquis','hotel'],['Adjudant Bamba','👮🏾','agent de sécurité','commissariat']];
function citLine(i,v){const [n,e,j,w]=CIT[i],hp=VIL.happy(v);
 if(!W(v,w))return `Maire, pour mon métier de ${j}, il nous faudrait vraiment : ${WORKS[w][0]}. Ça aiderait tout le monde !`;
 if(v.tax>15)return `Les impôts sont lourds à ${v.tax} %. On a du mal à finir le mois, ${j} ce n’est pas facile…`;
 if(hp<40)return 'Franchement, les gens ne sont pas contents en ce moment. Il faut faire quelque chose !';
 if(hp>75)return `Le village est calme et joyeux. Merci pour ce que tu fais pour nous, on le voit 🙏`;
 return `Ça va à peu près. Avec ${WORKS[w][0]} amélioré, ce serait encore mieux pour un ${j}.`}
const DEC=[['fete','🎉 Organiser une fête','+bonheur pendant plusieurs jours',30000],['vivres','🍚 Distribuer des vivres','+10 bonheur',20000],['nett','🧹 Campagne de nettoyage','+4 bonheur',10000],['subv','🧺 Aide aux commerçants','+10 % de revenus pendant 7 jours',25000],['accueil','🚌 Campagne d’accueil','+15 habitants',15000]];
EXT.ov.vil=function(){const v=vS(),r=V(),R=VIL.rev(v),cap=VIL.cap(v),hp=R.hp,em=hp>75?'😄':hp>55?'🙂':hp>35?'😐':'😠',sp=r.spDay===L().day;
 const decs=v.me?DEC.map(d=>`<div class="ctl"><span>${d[1]}<br><small>${d[2]}</small></span><div><button data-act="vdec" data-k="${d[0]}" ${v.treasury>=d[3]?'':'disabled'}>${F_(d[3])}</button></div></div>`).join('')+`<div class="ctl"><span>🎤 Faire un discours<br><small>+2 bonheur · une fois par jour</small></span><div><button data-act="vdec" data-k="disc" ${sp?'disabled':''}>Parler</button></div></div>`:'<p class="note">Seul le maire peut décider et construire. Présente-toi à l’élection dans « Métier et maire ».</p>';
 const bl=Object.keys(WORKS).map(k=>{const lv=W(v,k),c=20000*(lv+1);return `<div class="ctl"><span>${WORKS[k][0]} · niv. ${lv}/5<br><small>${WORKS[k][1]}</small></span><div>${lv>=5?'<b>MAX</b>':`<button data-act="vb" data-k="${k}" ${v.me&&v.treasury>=c?'':'disabled'}>${lv?'Améliorer':'Construire'}<br><small>${F_(c)}</small></button>`}</div></div>`}).join('');
 const cits=CIT.map((c,i)=>{const mood=Math.max(0,Math.min(100,hp+(r.cl[i]||0)*2+(W(v,c[3])?5:-8)));return `<button class="row" data-act="cit" data-i="${i}"><div class="av" style="--h:${i*30}">${c[1]}</div><div class="rc"><div class="rt"><b>${esc(c[0])}</b><i>${mood>65?'😊':mood>40?'😐':'😠'}</i></div><div class="rs">${c[2]}</div></div></button>`}).join('');
 const lg=r.log.length?r.log.slice(0,12).map(x=>`<p class="note">📰 Jour ${x.d} : ${esc(x.t)}</p>`).join(''):'<p class="note">Rien à signaler pour le moment.</p>';
 setOv(page('🗺️ '+esc(v.name),'Maire : '+esc(v.mayor),`${vmap(v)}
 <div class="kpis"><div><small>Habitants</small><b>${R.pop}</b><small>/${cap}</small></div><div><small>Bonheur ${em}</small><b>${hp} %</b></div><div><small>Trésor</small><b id="vilT">${F_(v.treasury+Math.floor(r.frac))}</b></div></div>
 <p class="note">Revenus par jour : <b>${F_(R.net)}</b> (impôts ${F_(R.imp)}, TVA ${F_(R.tva)}, patentes ${F_(R.pat)}${R.usi?', usine '+F_(R.usi):''}${R.bq?', banque '+F_(R.bq):''} − entretien ${F_(R.cost)}). ${v.me?'Le trésor monte en direct, même quand tu n’es pas dans l’app.':''}</p>
 <h3>Décisions du maire</h3>${decs}
 <h3>Constructions</h3>${bl}
 <h3>Habitants</h3><div class="list">${cits}</div>
 <h3>Journal du village</h3>${lg}`))};
EXT.act.vb=a=>{const v=vS(),k=a.dataset.k,lv=W(v,k);if(!v.me)return toast('Seul le maire peut construire');if(lv>=5)return;const c=20000*(lv+1);if(v.treasury<c)return toast('Trésor insuffisant : '+F_(c));
 if(v.on)FR.db.collection('villages').doc(S.vr.code).update({treasury:firebase.firestore.FieldValue.increment(-c),['works.'+k]:lv+1}).catch(e=>toast(frErr(e)));else{S.vr.treasury-=c;S.vr.works[k]=lv+1}
 vlog(WORKS[k][0]+' niveau '+(lv+1)+' terminé');V().hb=Math.min(15,V().hb+2);toast('🏗️ '+WORKS[k][0]+' niv. '+(lv+1)+' !',3500);addXp(10);save();setTimeout(()=>{if(view.ov&&view.ov.t==='vil')renderOv()},v.on?500:0);if(!v.on)renderOv()};
EXT.act.vdec=a=>{const v=vS(),k=a.dataset.k,r=V();if(!v.me)return;
 if(k==='disc'){if(r.spDay===L().day)return;r.spDay=L().day;r.hb=Math.min(15,r.hb+2);L().rep=Math.min(100,L().rep+1);toast('🎤 Les habitants applaudissent');vlog('Discours du maire');save();renderOv();return}
 const d=DEC.find(x=>x[0]===k);if(!d||v.treasury<d[3])return toast('Trésor insuffisant');vPay(-d[3]);
 if(k==='fete'){r.fete=Math.min(30,r.fete+20);r.popx+=5}else if(k==='vivres')r.hb=Math.min(15,r.hb+10);else if(k==='nett')r.hb=Math.min(15,r.hb+4);else if(k==='subv')r.subv=7;else if(k==='accueil')r.popx+=15;
 vlog(d[1].replace(/^\S+\s/,'')+' ('+F_(d[3])+')');toast(d[1]+' ✔');save();if(!v.on)renderOv();else setTimeout(renderOv,500)};
/* habitants : discussion */
EXT.act.cit=a=>{view.ov={t:'cit',i:+a.dataset.i};renderOv()};
EXT.ov.cit=function(vw){const v=vS(),r=V(),i=vw.i,c=CIT[i],hist=(r.cch[i]||[]).slice(-6),first=!hist.length?citLine(i,v):'';
 setOv(page(c[1]+' '+esc(c[0]),c[2],`<div class="chatbox">${first?`<div class="b th">${esc(first)}</div>`:''}${hist.map(m=>`<div class="b ${m.me?'me':'th'}">${esc(m.t)}</div>`).join('')}</div>
 <div class="row2"><button data-act="citdo" data-i="${i}" data-k="promise">🤝 Promettre d’agir</button><button data-act="citdo" data-i="${i}" data-k="gift">🎁 Donner ${v.me?F_(3000)+' (trésor)':F_(2000)}</button></div>
 <div class="row2"><button class="ghost" data-act="citdo" data-i="${i}" data-k="news">📰 Des nouvelles ?</button><button class="ghost" data-act="citdo" data-i="${i}" data-k="refuse">🙅 Pas maintenant</button></div>
 <div class="comp" style="position:static;padding:8px 0"><input id="citIn" placeholder="Parle librement à ${esc(c[0])}…"><button class="cta" style="width:auto" data-act="citask" data-i="${i}">➤</button></div>`))};
function citAdd(i,me,t){const r=V();(r.cch[i]=r.cch[i]||[]).push({me,t});if(r.cch[i].length>30)r.cch[i].shift()}
EXT.act.citdo=a=>{const i=+a.dataset.i,k=a.dataset.k,v=vS(),r=V(),c=CIT[i];
 if(k==='promise'){r.cl[i]=(r.cl[i]||0)+1;r.hb=Math.min(15,r.hb+1);citAdd(i,1,'Je vais m’en occuper, c’est promis.');citAdd(i,0,pk(['Merci, on compte sur toi !','Dieu te garde. On attend de voir 🙏']))}
 else if(k==='gift'){if(v.me){if(v.treasury<3000)return toast('Trésor insuffisant');vPay(-3000)}else{if(L().cash<2000)return toast('2 000 F nécessaires');cash(-2000,'Don à '+c[0])}r.cl[i]=(r.cl[i]||0)+3;r.hb=Math.min(15,r.hb+1);L().rep=Math.min(100,L().rep+1);citAdd(i,1,'Tiens, un petit geste pour toi.');citAdd(i,0,pk(['Que Dieu te bénisse, tu es un grand cœur 🥹','Merci beaucoup ! Tout le village va le savoir.']))}
 else if(k==='news'){const R=VIL.rev(v);citAdd(i,1,'Des nouvelles du village ?');citAdd(i,0,`On est ${R.pop} habitants, ${R.hp>60?'l’ambiance est bonne':'l’ambiance est tendue'}. ${v.tax>15?'Les impôts font grincer des dents.':'Les impôts sont raisonnables.'}`)}
 else{r.cl[i]=(r.cl[i]||0)-1;citAdd(i,1,'Pas maintenant, je suis occupé(e).');citAdd(i,0,'Ah… d’accord. On comprend.')}
 save();renderOv()};
EXT.act.citask=async a=>{const i=+a.dataset.i,inp=document.getElementById('citIn'),t=(inp&&inp.value||'').trim();if(!t)return;const c=CIT[i],v=vS();citAdd(i,1,t);if(inp)inp.value='';renderOv();
 let rep=null;if(S.set.ai&&aiAvail()){try{rep=String(await aiCall([{role:'system',content:'Tu es '+c[0]+', '+c[2]+' dans le village ivoirien de '+v.name+'. Le maire s’appelle '+v.mayor+'. Bonheur du village : '+VIL.happy(v)+'/100, impôts '+v.tax+' %. Réponds en 1 à 2 phrases courtes, naturelles, en français simple avec une touche ivoirienne, selon ton métier.'},{role:'user',content:t}],{max:120})).trim()}catch(e){}}
 if(!rep)rep=pk(['Je comprends, maire. On en reparle bientôt.','Ça dépend, il faut voir avec tout le monde au village.','Si tu fais ça pour nous, on va te soutenir 🙏']);citAdd(i,0,rep);V().cl[i]=(V().cl[i]||0)+.5;save();if(view.ov&&view.ov.t==='cit')renderOv()};
/* journée : population, bonheur, événements, effets sur le joueur */
const _ld6=lifeDay;lifeDay=function(){_ld6();const l=L(),v=vS(),r=V(),out=l.last||[];
 r.fete=Math.max(0,r.fete-3);r.hb=r.hb>0?r.hb-1:0;if(r.subv>0)r.subv--;
 const hp=VIL.happy(v),cap=VIL.cap(v),pop=VIL.pop(v);
 if(hp>=60&&pop<cap)r.popx+=Math.max(1,Math.round(pop*.01*(hp-50)/10));else if(hp<35)r.popx-=Math.max(1,Math.round(pop*.01*(50-hp)/10));
 if(pop>=cap&&hp>=60&&Math.random()<.3)vlog('Plus assez de logements : des familles repartent (construis une cité).');
 l.mo=Math.max(0,Math.min(100,l.mo+(hp-50)/25+W(v,'culte')*.2));
 if(Math.random()<.07){const E=[['🌊 Fortes pluies : routes abîmées',()=>{const c=W(v,'route')>=2?0:Math.round(Math.max(0,v.treasury)*.08);if(c&&(v.me||!v.on))vPay(-c);r.hb-=2;return 'Fortes pluies'+(c?' : réparations '+F_(c):' : la route a tenu bon !')}],['🦠 Épidémie de paludisme',()=>{if(!W(v,'dispensaire')){r.popx-=Math.round(VIL.pop(v)*.03);r.hb-=4;return 'Épidémie : sans dispensaire, des habitants ont quitté le village'}return 'Épidémie vite maîtrisée grâce au dispensaire'}],['🔥 Incendie au marché',()=>{const c=W(v,'commissariat')?5000:15000;if(v.me||!v.on)vPay(-c);return 'Incendie au marché : '+F_(c)+' de dégâts'}],['🌾 Grosse récolte',()=>{if(v.me||!v.on)vPay(12000);r.hb=Math.min(15,r.hb+3);return 'Grosse récolte : +12 000 F au trésor'}],['🎓 Visite d’un ministre',()=>{r.popx+=10;l.rep=Math.min(100,l.rep+2);return 'Visite d’un ministre : le village est fier (+10 habitants)'}],['⚽ Victoire des Éléphants',()=>{r.hb=Math.min(15,r.hb+4);return 'Victoire des Éléphants : tout le village chante'}]],e=pk(E);const t=e[1]();vlog(t);out.push(e[0]+' — '+t)}
 l.last=out;save();if(typeof rr==='function')rr()};
})();
