/* Le Cercle — life5 : défilement du chat, réactions, vie de couple, économie du maire */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
/* ===== 1. Chat : défilement stable + animation des nouveaux messages ===== */
const SCR={};
refreshChat=function(first){
 const id=openChat;if(!id||!$('#msgs'))return;const d=getDef(id),st=cst(id),box=$('#msgs');
 const msgs=S.chats[id]||[],prevN=+box.dataset.n||0,prevId=box.dataset.cid,same=prevId===id&&!first;
 const prevTop=box.scrollTop,near=box.scrollHeight-box.scrollTop-box.clientHeight<120;
 const last=msgs[msgs.length-1],mine=same&&last&&last.f==='me'&&msgs.length>prevN;
 box.innerHTML=msgs.map(bub).join('')+(liveText[id]?`<div class="b th live">${esc(liveText[id])}</div>`:typingOn[id]?'<div class="b th typ"><i></i><i></i><i></i></div>':'');
 if(same&&msgs.length>prevN){const kids=box.children;for(let i=prevN;i<msgs.length&&i<kids.length;i++)kids[i].classList.add('pop')}
 box.dataset.n=msgs.length;box.dataset.cid=id;
 const sub=$('#chSub');if(sub)sub.textContent=typingOn[id]?'écrit…':d.kind==='group'?'Awa, Koffi, Doumbia, Mariam, Yao':(moodEmoji(st.mood)+' '+moodLabel(st.mood,d.g)+' · '+relLabel(relOf(st,d),d.g));
 hydrate(box);
 const bottom=()=>{box.scrollTop=box.scrollHeight};
 if(!same){bottom()}
 else if(mine){box.scrollTop=prevTop;box.scrollTo({top:box.scrollHeight,behavior:'smooth'})}
 else if(near){box.scrollTop=prevTop;box.scrollTo({top:box.scrollHeight,behavior:msgs.length>prevN?'smooth':'auto'})}
 else box.scrollTop=prevTop;
 box.querySelectorAll('img').forEach(im=>{if(!im.complete)im.addEventListener('load',()=>{if(near&&same)bottom()},{once:true})});
 st.unread=0};
/* ===== 2. Réactions aux messages ===== */
const RX=['❤️','😂','😮','😢','👍','🔥'];
const _bub=bub;
bub=function(m){let h=_bub(m);h=h.replace('<div class="b ','<div data-m="'+m.id+'" class="b ');
 if(m.rx)h=h.replace(/<span class="tm">/,'<span class="rx">'+m.rx+'</span><span class="tm">');return h};
function react(mid,e){const id=openChat;if(!id)return;const m=(S.chats[id]||[]).find(x=>x.id===mid);if(!m)return;
 const off=m.rx===e;m.rx=off?'':e;
 if(!off&&m.f==='them'){const st=cst(id);m.rxd=m.rxd||0;if(!m.rxd){m.rxd=1;st.aff=Math.min(100,st.aff+.3)}}
 save();refreshChat()}
function picker(el){closePick();const r=el.getBoundingClientRect(),p=document.createElement('div');p.id='rxp';p.className='rxp';
 const mine=el.classList.contains('me'),fr=!!el.closest('#rmsgs');const ac=[['COPY','📋 Copier'],['REPLY','↩️ Répondre'],['PIN','📌 Épingler'],['FAV','⭐ Favori']];if(!fr)ac.push(['FWD','➡️ Transférer']);if(mine&&!fr&&el.querySelector('.qt,.mimg,video,.vp')==null)ac.push(['EDIT','✏️ Modifier']);
 p.innerHTML=(fr?[]:RX).map(e=>`<button data-e="${e}" data-m="${el.dataset.m}">${e}</button>`).join('')+(mine?`<button data-e="DEL" data-m="${el.dataset.m}">🗑️</button>`:'')+'<div class="rxa">'+ac.map(x=>`<button data-e="${x[0]}" data-m="${el.dataset.m}">${x[1]}</button>`).join('')+'</div>';
 document.body.appendChild(p);const w=p.offsetWidth;p.style.top=Math.max(8,r.top-(fr?96:100))+'px';p.style.left=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8)+'px'}
function closePick(){const p=document.getElementById('rxp');if(p)p.remove()}
let lp=0,lpEl=null,lt=0,ltEl=null,moved=0;
document.addEventListener('pointerdown',e=>{
 const rp=e.target.closest('#rxp button');if(rp){e.preventDefault();if(rp.dataset.e==='DEL'&&window.delMsg)delMsg(rp.dataset.m);else if(window.MA&&MA[rp.dataset.e])MA[rp.dataset.e](rp.dataset.m);else react(rp.dataset.m,rp.dataset.e);closePick();return}
 if(!e.target.closest('#rxp'))closePick();
 const b=e.target.closest('#msgs .b[data-m],#rmsgs .b[data-m]');if(!b||e.target.closest('button,audio,a'))return;
 moved=0;lpEl=b;clearTimeout(lp);lp=setTimeout(()=>{if(!moved&&lpEl){picker(lpEl);if(navigator.vibrate)try{navigator.vibrate(12)}catch(x){}lpEl=null}},480)},true);
document.addEventListener('pointermove',()=>{moved=1;clearTimeout(lp)},true);
document.addEventListener('pointerup',e=>{clearTimeout(lp);const b=e.target.closest('#msgs .b[data-m],#rmsgs .b[data-m]');if(!b||e.target.closest('button,audio,a'))return;
 const t=Date.now();if(ltEl===b&&t-lt<320){const m=(S.chats[openChat]||[]).find(x=>x.id===b.dataset.m);if(!b.closest('#rmsgs')&&m&&m.rx!=='❤️'){const r=b.getBoundingClientRect();if(window.heart)heart(r.left+r.width/2,r.top)}if(!b.closest('#rmsgs'))react(b.dataset.m,'❤️');lt=0;ltEl=null}else{lt=t;ltEl=b}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest('#msgs .b[data-m],#rmsgs .b[data-m]'))e.preventDefault()});
/* ===== 3. Argent : demander à un personnage ===== */
const _ms=moneySheet;
moneySheet=function(id){_ms(id);const sh=document.querySelector('#sheet .sh');if(!sh)return;const cl_=sh.querySelector('[data-act="closesheet"]');
 const box=document.createElement('div');box.innerHTML='<h3>Demander</h3>'+[2000,5000,10000].map(a=>`<button data-act="askm" data-id="${id}" data-v="${a}">🙏 Demander ${F_(a)}</button>`).join('')+(cst(id).couple?`<h3>Couple</h3><button data-act="cpl" data-k="open" data-id="${id}">💞 Vie de couple (maison, épargne, famille)</button>`:'');
 if(cl_)sh.insertBefore(box,cl_);else sh.appendChild(box)};
EXT.act.askm=a=>{const id=a.dataset.id,v=+a.dataset.v;closeSheet();
 sendUser(id,pk(['Peux-tu m’envoyer '+v+' F s’il te plaît ? J’ai besoin d’un petit dépannage 🙏','S’il te plaît, envoie-moi '+v+' F, je te rembourse dès que possible 🙏','J’ai un coup dur, tu peux me prêter '+v+' F ? Merci d’avance 🙏']))};
/* ===== 4. Vie de couple ===== */
const CP=()=>S.cp=S.cp||null;
function cpGet(){const id=S.partner,c=CP();if(!id||!c||c.id!==id)return null;return c}
function cpInit(id){const c=CP();if(!c||c.id!==id)S.cp={id,since:L().day,live:0,liveDay:0,joint:0,goal:0,stage:'',stageDay:0,kids:0,house:0};return S.cp}
const STG={'':'En couple',fiance:'Fiancé(e)s',marie:'Marié(e)s'};
EXT.ov.couple=function(){const id=S.partner,l=L();
 if(!id||!cst(id).couple){setOv(page('💞 Vie de couple','Pas de partenaire',`<p class="note">Tu n’as pas encore de partenaire. Passe du temps avec quelqu’un dans l’onglet Rencontres : quand le lien est assez fort, vous pouvez devenir un couple. Ensuite, tu pourras emménager ensemble, avoir une caisse commune, te fiancer, te marier et fonder une famille.</p>`));return}
 const d=getDef(id),st=cst(id),c=cpInit(id),days=l.day-c.since,live=c.live,dz=l.day-c.liveDay,sd=l.day-c.stageDay;
 const can={live:!live&&st.aff>=70&&days>=3,house:live&&!c.house&&dz>=5&&c.stage,fi:!c.stage&&st.aff>=85&&days>=7,ma:c.stage==='fiance'&&sd>=7,kid:c.stage==='marie'&&c.kids<4&&sd>=10};
 const row=(t,s,btn)=>`<div class="ctl"><span>${t}<br><small>${s}</small></span><div>${btn}</div></div>`;
 const B=(k,txt,ok,cost)=>`<button data-act="cpl" data-k="${k}" ${ok&&(!cost||l.cash>=cost)?'':'disabled'}>${txt}</button>`;
 setOv(page('💞 Vie de couple',esc(d.name)+' · '+STG[c.stage||''],`
 <div class="kpis"><div><small>Ensemble</small><b>${days} j</b></div><div><small>Caisse commune</small><b>${F_(c.joint)}</b></div><div><small>Enfants</small><b>${c.kids}</b></div></div>
 <p class="note">Habitation : <b>${c.house?'🏡 maison commune (plus de loyer)':live?'🏠 vous vivez ensemble (loyer partagé)':'chacun chez soi'}</b></p>
 <h3>Habiter ensemble</h3>
 ${row('🏠 Emménager ensemble','Loyer divisé par 2 · +lien chaque jour · il faut un attachement ≥ 70 et 3 jours de couple',live?'<b>✔</b>':B('live','Proposer',can.live))}
 ${row('🏡 Maison commune','Achat à deux : 150 000 F · plus de loyer, +santé, +moral · vivre ensemble depuis 5 jours + être fiancés',c.house?'<b>✔</b>':B('house','Acheter',can.house,150000))}
 <h3>Épargne à deux</h3>
 <p class="note">La caisse commune rapporte 0,6 % par jour. Ton/ta partenaire y verse parfois de l’argent quand le lien est fort. En cas de rupture, elle est partagée en deux.</p>
 <div class="row2">${[1000,5000,20000].map(a=>`<button class="ghost" data-act="cpl" data-k="dep" data-v="${a}" ${l.cash>=a?'':'disabled'}>＋ ${F_(a)}</button>`).join('')}</div>
 <div class="row2">${[1000,5000,20000].map(a=>`<button class="ghost" data-act="cpl" data-k="wd" data-v="${a}" ${c.joint>=a?'':'disabled'}>− ${F_(a)}</button>`).join('')}</div>
 ${row('🎯 Objectif d’épargne',c.goal?('Objectif : '+F_(c.goal)+' ('+Math.min(100,Math.round(c.joint/c.goal*100))+' %)'):'Choisis un projet commun',`<button data-act="cpl" data-k="goal" data-v="${c.goal===100000?500000:c.goal===500000?2000000:100000}">${c.goal?'Changer':'Fixer'}</button>`)}
 <h3>Famille</h3>
 ${row('💍 Fiançailles','30 000 F · attachement ≥ 85 et 7 jours de couple',c.stage?'<b>✔</b>':B('fi','Demander',can.fi,30000))}
 ${row('👰 Mariage','150 000 F · 7 jours après les fiançailles',c.stage==='marie'?'<b>✔</b>':B('ma','Se marier',can.ma,150000))}
 ${row('👶 Avoir un enfant','50 000 F · coût de 1 500 F/jour par enfant · mariés depuis 10 jours · max 4',B('kid','Accueillir',can.kid,50000))}
 <button class="ghost" data-act="open" data-id="${id}">💬 Parler à ${esc(d.name)}</button>`))};
EXT.act.cpl=a=>{const k=a.dataset.k,l=L();if(k==='open'){closeSheet();view.ov={t:'couple'};renderOv();return}
 const id=S.partner;if(!id||!cst(id).couple)return;const d=getDef(id),st=cst(id),c=cpInit(id),v=+a.dataset.v;let msg=null,done=0;
 const say=(label,key,txt,fixed)=>{msg=[id,label,key,txt,fixed.map(x=>fill(x,d,st,{name:uname(st)}))]};
 switch(k){
 case 'live':c.live=1;c.liveDay=l.day;st.aff=Math.min(100,st.aff+4);st.mood=Math.min(3,st.mood+1);remember('🏠','On a emménagé ensemble, '+d.name);toast('🏠 Vous vivez ensemble !');say('(Et si on emménageait ensemble ?)','cpl','La personne que tu aimes te propose d’emménager ensemble. Tu acceptes avec émotion, tu parles de la décoration ou de petites habitudes à deux. Reste tendre et non explicite.',['Oui {n} ! J’en rêvais 🥹 On va bien s’organiser, tu verras.','Emménager ensemble ? Avec plaisir 💞 Dès demain on commence les cartons !']);done=1;break;
 case 'house':if(l.cash<150000)return toast('150 000 F nécessaires');l.cash-=150000;c.house=1;st.aff=Math.min(100,st.aff+6);l.mo=Math.min(100,l.mo+10);remember('🏡','Maison commune achetée avec '+d.name);addXp(20);toast('🏡 Maison commune !',4000);say('(Notre maison est à nous !)','cpl','Vous venez d’acheter ensemble votre maison commune. Tu es ému(e), fier(ère), tu parles de ce que vous allez y faire (jardin, chambre, cuisine).',['Notre maison… à nous deux 😭💞 Je suis tellement fier(ère) de nous, {n} !']);done=1;break;
 case 'dep':if(l.cash<v)return toast('Solde insuffisant');cash(-v,'Caisse commune');c.joint+=v;done=1;break;
 case 'wd':if(c.joint<v)return;c.joint-=v;cash(v,'Retrait caisse commune');done=1;break;
 case 'goal':c.goal=v;done=1;break;
 case 'fi':if(l.cash<30000)return toast('30 000 F nécessaires');cash(-30000,'Bague de fiançailles');c.stage='fiance';c.stageDay=l.day;st.aff=100;st.mood=3;remember('💍','Fiançailles avec '+d.name);addXp(25);toast('💍 Fiançailles !',4000);say('(Veux-tu m’épouser ? 💍)','cpl','La personne te demande en fiançailles avec une bague. Tu es bouleversé(e) et tu dis OUI avec émotion, dans ton style.',['OUI {n} ! Mille fois oui 😭💍','Tu me demandes… oui, oui, oui ! 💞']);done=1;break;
 case 'ma':if(l.cash<150000)return toast('150 000 F nécessaires');cash(-150000,'Mariage');c.stage='marie';c.stageDay=l.day;st.aff=100;st.mood=3;l.rep=Math.min(100,l.rep+6);remember('👰','Mariage avec '+d.name);addXp(40);toast('👰 Vous êtes mariés !',5000);say('(C’est le jour de notre mariage !)','cpl','C’est le jour de votre mariage, une grande fête au village. Tu es radieux(se), tu remercies les invités et ta famille. Style chaleureux, pas explicite.',['C’est le plus beau jour de ma vie, {n} 😭💞 Toute la famille est là, on danse jusqu’à l’aube !']);done=1;break;
 case 'kid':if(l.cash<50000)return toast('50 000 F nécessaires');cash(-50000,'Naissance');c.kids++;st.aff=100;l.mo=Math.min(100,l.mo+10);remember('👶','Naissance de notre enfant #'+c.kids);addXp(30);toast('👶 Bienvenue au bébé !',4000);say('(Notre bébé est né !)','cpl','Votre enfant vient de naître. Tu es ému(e) aux larmes, tu décris un petit détail du bébé et tu parles de votre famille.',['Il/elle est magnifique {n}… notre famille grandit 🥹👶💞']);done=1;break}
 if(done){save();checkAch&&checkAch();renderOv();if(msg)sendSys(...msg)}};
/* rupture : partage de la caisse commune */
const _bu=breakUp;breakUp=function(id){const c=cpGet();if(c&&c.id===id){const l=L(),back=Math.round(c.joint/2)+(c.house?75000:0);if(back>0){cash(back,'Partage après rupture');toast('💔 Tu récupères '+F_(back)+' (caisse commune'+(c.house?' + maison':'')+')',4500)}S.cp=null}_bu(id)};
/* ===== 5. Économie du maire ===== */
Object.assign(WORKS,{dispensaire:['🏥 Dispensaire','+4 santé/jour par niveau'],stade:['⚽ Stade','+3 moral/jour par niveau'],mairie:['🏛️ Mairie','+15 % d’impôts collectés par niveau'],gros:['🏬 Marché de gros','+3 commerçants patentés par niveau'],lampes:['💡 Éclairage public','+1 réputation/jour par niveau']});
function mayRev(v){return window.VIL?VIL.rev(v):mayRevOld(v)}
function mayRevOld(v){const w=v.works||{},pop=150+20*(v.n||7)+25*(w.marche||0)+10*(w.ecole||0);
 const k=Math.max(.3,1-Math.max(0,v.tax-20)*.04);
 const imp=Math.round(pop*900*(v.tax/100)*(1+.15*(w.mairie||0))*k);
 const tva=Math.round(pop*22*(1+.1*(w.marche||0)));
 const merch=8+3*(w.gros||0),pat=Math.round(merch*6000/7);
 const lv=Object.values(w).reduce((a,b)=>a+(+b||0),0),cost=4000+1200*lv;
 return{pop,imp,tva,merch,pat,cost,net:imp+tva+pat-cost}}
window.mayorPanel=function(v){if(!v.me)return '';const r=mayRev(v),l=L();
 return `<h3>👑 Finances du maire</h3>
 <div class="kpis"><div><small>Habitants</small><b>${r.pop}</b></div><div><small>Trésor</small><b>${F_(v.treasury)}</b></div><div><small>Net / jour</small><b>${F_(r.net)}</b></div></div>
 <p class="note">Chaque jour, le trésor encaisse : impôts <b>${F_(r.imp)}</b> · TVA <b>${F_(r.tva)}</b> · patentes <b>${F_(r.pat)}</b> (${r.merch} commerçants), et paie l’entretien du village (<b>${F_(r.cost)}</b>). Tu es <b>exonéré·e d’impôt et de patente</b> et ton traitement est versé chaque jour par l’État (pas par le trésor). Au-dessus de 20 % d’impôt, les gens fuient et la collecte baisse.</p>
 <div class="row2">${[10000,50000].map(a=>`<button class="ghost" data-act="my" data-k="take" data-v="${a}" ${v.treasury>=a?'':'disabled'}>💼 Prélever ${F_(a)}</button>`).join('')}</div>
 <p class="note">⚠️ Prélever dans le trésor fait baisser ta réputation. En dessous de 30, une enquête peut te destituer.</p>`};
EXT.act.my=a=>{const v=vS();if(!v.me)return;const x=+a.dataset.v;if(a.dataset.k==='take'){if(v.treasury<x)return;vPay(-x);cash(x,'Prélèvement du trésor');const l=L();l.rep=Math.max(0,l.rep-Math.ceil(x/10000)*2);toast('💼 +'+F_(x)+' · réputation −'+Math.ceil(x/10000)*2);save();rr()}};
const _ld=lifeDay;lifeDay=function(){const v0=vS(),l=L();_ld();
 const out=l.last||[],v=vS();
 /* effets des bâtiments pour tous les habitants */
 const w=v.works||{};if(w.dispensaire)l.hp=Math.min(100,l.hp+4*w.dispensaire);if(w.stade)l.mo=Math.min(100,l.mo+3*w.stade);if(w.lampes)l.rep=Math.min(100,l.rep+w.lampes);
 /* patente de l'entreprise du joueur (hors maire) */
 if(S.b2&&S.b2.formal&&!v.me&&l.day%7===0){cash(-2000,'Patente');vPay(2000);out.push('🧾 Patente : −'+F_(2000))}
 /* maire : encaissement quotidien */
 if(v.me&&(!v.on||v.me)){const r=mayRev(v);vPay(r.net);const ind=0;
  out.push('🏛️ Trésor : +'+F_(r.imp+r.tva+r.pat)+' encaissés ('+F_(r.imp)+' d’impôts, '+F_(r.tva)+' de TVA, '+F_(r.pat)+' de patentes) − '+F_(r.cost)+' d’entretien');
  if(l.rep<30&&Math.random()<.35&&!v.on){const vr=vrNew();vr.mayor='npc';vr.term=0;vr.elDay=l.day;out.push('⚖️ Enquête sur le trésor : tu es destitué·e.')}}
 /* couple */
 const c=cpGet();if(c){const st=cst(c.id),home=HOMES[l.home][1]*v.rentMul;
  if(c.house){cash(Math.round(home),'Maison commune (pas de loyer)');l.hp=Math.min(100,l.hp+2);l.mo=Math.min(100,l.mo+3);st.aff=Math.min(100,st.aff+.3);out.push('🏡 Maison commune : pas de loyer')}
  else if(c.live){cash(Math.round(home/2),'Loyer partagé');l.mo=Math.min(100,l.mo+2);st.aff=Math.min(100,st.aff+.4);out.push('🏠 Loyer partagé : +'+F_(Math.round(home/2)))}
  if(c.joint>0)c.joint=Math.round(c.joint*1.006);
  if(c.kids&&!window.kidCost){const cost=1500*c.kids;cash(-cost,'Enfants');l.mo=Math.min(100,l.mo+c.kids);out.push('👶 Enfants : −'+F_(cost))}
  if(st.aff>=60&&l.day%7===0){const g=Math.round((1000+Math.random()*2000)/100)*100;c.joint+=g;out.push('💞 '+getDef(c.id).name+' a versé '+F_(g)+' dans la caisse commune')}
  if(c.goal&&c.joint>=c.goal&&!c.goalDone){c.goalDone=c.goal;remember('🎯','Objectif d’épargne atteint avec '+getDef(c.id).name);toast('🎯 Objectif d’épargne atteint !',4500);c.goal=0}
  if(c.goalDone&&c.goal)c.goalDone=0}
 l.last=out;save();if(typeof rr==='function')rr()};
})();
