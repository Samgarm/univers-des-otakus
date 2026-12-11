'use strict';
/* ===== Le Cercle — design : splash, étoiles, accueil orbite, fil, confettis, ripples ===== */
(function(){
const $$=(s,r=document)=>r.querySelector(s);
/* fond animé */
function bg(){return;if($$('#stars'))return;const a=document.createElement('div');a.id='aurora';document.body.prepend(a);const s=document.createElement('div');s.id='stars';let h='';for(let i=0;i<55;i++){const z=1+Math.random()*1.8;h+=`<i style="left:${Math.random()*100}%;top:${Math.random()*100}%;width:${z}px;height:${z}px;--d:${3+Math.random()*5}s;--l:${-Math.random()*6}s;--o:${.3+Math.random()*.6}"></i>`}s.innerHTML=h;document.body.prepend(s)}
/* écran d'ouverture */
function splash(){let seen=0;try{seen=sessionStorage.getItem('sp')}catch(e){}if(seen)return;try{sessionStorage.setItem('sp','1')}catch(e){}
 const d=document.createElement('div');d.id='splash';d.innerHTML='<div class="sp"><div class="rg"></div><div class="rg"></div><div class="rg"></div><div class="orbit"><b></b></div><div class="orbit o2"><b></b></div><div class="orbit o3"><b></b></div><div class="lg">✦</div><div class="sp-t"><h1>Le Cercle</h1><p>Ton monde, tes amis, ton histoire</p></div></div>';document.body.appendChild(d);
 const end=()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)};d.addEventListener('pointerdown',end);setTimeout(end,1100)}
/* ripples, vibrations, confettis, cœurs */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||b.closest('.sat')||b.disabled)return;try{navigator.vibrate&&navigator.vibrate(6)}catch(x){}
 const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='rip';const z=Math.max(r.width,r.height)/2;s.style.cssText=`width:${z}px;height:${z}px;left:${e.clientX-r.left-z/2}px;top:${e.clientY-r.top-z/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),650)},{passive:true});
let cfT=0;window.confetti=function(){const n=Date.now();if(n-cfT<4000)return;cfT=n;const C=['#8b5cf6','#ec4899','#fbbf24','#38bdf8','#34d399'],f=document.createDocumentFragment();for(let i=0;i<38;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${Math.random()*100}vw;background:${C[i%5]};--x:${(Math.random()-.5)*160}px;--r:${Math.random()*900}deg;--t:${1.8+Math.random()*1.4}s;border-radius:${Math.random()<.4?'50%':'2px'};animation-delay:${Math.random()*.4}s`;f.appendChild(e);setTimeout(()=>e.remove(),3600)}document.body.appendChild(f)};
function heart(x,y){for(let i=0;i<5;i++){const e=document.createElement('span');e.className='hb';e.textContent=['❤️','💖','✨','💜'][i%4];e.style.cssText=`left:${x-10}px;top:${y-10}px;--x:${(Math.random()-.5)*70}px;animation-delay:${i*.05}s`;document.body.appendChild(e);setTimeout(()=>e.remove(),1200)}}
const _toast=toast;toast=function(t,ms){_toast(t,ms);if(/🏆|🎉|👑|📈|⭐|💞/.test(String(t)))confetti()};
/* navigation : onglet Cercle en premier, Monde pour les domaines */
TABS.length=0;TABS.push(['home','🌌','Cercle'],['chats','💬','Chats'],['status','🌟','Statuts'],['meet','💘','Rencontres'],['domains','🧭','Monde'],['me','👤','Moi']);
const EC={angry:'#ef4444',sad:'#60a5fa',hurt:'#a78bfa',jealous:'#22c55e',happy:'#fbbf24',arrogant:'#c084fc',clingy:'#f472b6',cold:'#94a3b8'};
const ago=ts=>{const m=Math.floor((Date.now()-ts)/6e4);return m<1?'à l’instant':m<60?m+' min':m<1440?Math.floor(m/60)+' h':Math.floor(m/1440)+' j'};
const gauge=(v,c)=>`<div class="gauge ${v<30?'lo':''}"><i style="width:${Math.round(v)}%;background:${v<30?'#ef4444':v<60?'#f59e0b':c}"></i></div>`;
function sat(id,a,R,T,dl){const d=getDef(id),st=S.c[id],e=typeof emoGet==='function'?emoGet(st):null,rc=e?EC[e.k]:st.couple?'#f472b6':st.aff>=60?'#a78bfa':'rgba(255,255,255,.28)',u=st.unread||0;
 return `<div class="sat" style="--a:${a}deg;--R:${R}"><button data-act="open" data-id="${id}" style="--rc:${rc};--T:${T}s;animation-delay:${dl}s">${av(d)}${u?`<i class="ub">${u}</i>`:''}${st.couple?'<span class="hrt">💞</span>':''}<span class="nm">${esc(d.name)}</span></button></div>`}
window.vHome=function(){const l=typeof L==='function'?L():{sat:70,hp:90,mo:60,cash:0},h=new Date().getHours(),hello=h<5?'Bonne nuit':h<12?'Bonjour':h<18?'Bon après-midi':'Bonsoir';
 const ids=Object.keys(S.c).filter(id=>{const d=getDef(id);return d&&d.kind!=='group'&&S.chats[id]&&(S.chats[id].length||S.c[id].couple)}).sort((a,b)=>((S.c[b].couple?1000:0)+S.c[b].aff)-((S.c[a].couple?1000:0)+S.c[a].aff));
 const inner=ids.slice(0,3),outer=ids.slice(3,8),t=Date.now()/1000,T1=70,T2=110,d1=-(t%T1),d2=-(t%T2);
 const sats=(arr,R,T,dl,off)=>arr.map((id,i)=>sat(id,off+i*(360/arr.length),R,T,dl)).join('');
 const un=Object.values(S.c).reduce((a,c)=>a+(c.unread||0),0);
 const posts=[];(S.status||[]).filter(s=>s.by&&s.by!=='me'&&getDef(s.by)).forEach(s=>posts.push({k:'s'+s.id,ts:s.ts,by:s.by,text:s.text,tag:'Statut'}));
 (S.album||[]).slice(-5).forEach(a=>posts.push({k:'a'+a.ts,ts:a.ts,by:'me',text:a.emo+' '+a.text,tag:'Souvenir'}));
 if(l.last&&l.last.length)posts.push({k:'j'+l.day,ts:l.lastDay||Date.now(),by:'me',text:l.last.slice(0,3).join(' · '),tag:'Ma journée'});
 posts.sort((a,b)=>b.ts-a.ts);S.likes=S.likes||{};
 const feed=posts.slice(0,10).map((p,i)=>{const d=p.by==='me'?{name:S.me.name,emo:'🙂',hue:270}:getDef(p.by),on=S.likes[p.k];return `<div class="post" style="animation-delay:${i*.05}s"><div class="av sm" style="--h:${d.hue}">${d.emo}</div><div class="pbd"><div class="ph"><b>${esc(d.name)}</b><small>${ago(p.ts)}</small></div><p>${esc(p.text)}</p><span class="tag">${p.tag}</span><div class="plk"><button class="${on?'on':''}" data-act="lk" data-k="${p.k}">${on?'❤️':'🤍'} <span>${on?'Aimé':'J’aime'}</span></button>${p.by!=='me'?`<button data-act="open" data-id="${p.by}">💬 Répondre</button>`:''}</div></div></div>`}).join('')||'<div class="post"><div class="pbd"><p style="color:var(--mu)">Ton cercle est calme pour l’instant… écris à un ami pour lancer la conversation ✨</p></div></div>';
 return `<div class="home"><div class="greet"><div><small>${hello}</small><b>${esc(S.me.name||'')} 👋</b></div><span class="chip">Niv. ${lvl()} · 🔥 ${S.me.streak||1} j${un?' · 💬 '+un:''}</span></div>
 <div class="strip"><button class="sti" data-act="newstatus"><div class="av" style="--h:270;font-size:24px">➕</div><span>Statut</span></button>${ids.slice(0,12).map(id=>{const d=getDef(id),st=S.c[id],u=st.unread||0;return `<button class="sti${u?' un':''}" data-act="open" data-id="${id}">${av(d)}${u?`<i class="ub">${u}</i>`:''}<span>${esc(d.name)}</span></button>`}).join('')}<button class="sti" data-act="tab" data-k="meet"><div class="av" style="--h:300;font-size:24px">🔍</div><span>Rencontrer</span></button></div>
 <div class="today"><div><small><span>🍽️ Faim</span><b>${Math.round(l.sat)}</b></small>${gauge(l.sat,'#f59e0b')}</div><div><small><span>❤️ Santé</span><b>${Math.round(l.hp)}</b></small>${gauge(l.hp,'#ef4444')}</div><div><small><span>😊 Moral</span><b>${Math.round(l.mo)}</b></small>${gauge(l.mo,'#8b5cf6')}</div></div>
 <div class="wal"><div><small>Portefeuille</small><br><b>${fmt(l.cash)} F</b></div><button class="cta" style="width:auto;padding:10px 16px" data-act="dom" data-d="life">🌙 Ma journée</button></div>
 <div class="qa"><button data-act="newstatus">➕ Statut</button><button data-act="dom" data-d="shops">🛒 Marché</button><button data-act="dom" data-d="biz2">🏭 Entreprise</button><button data-act="dom" data-d="vil">🗺️ Village</button><button data-act="dom" data-d="prof">🎓 Prof</button><button data-act="dom" data-d="wallet">👛 Argent</button><button data-act="dom" data-d="duel">⚔️ Duel</button></div>
 <h3>Dans ton cercle</h3><div class="feed">${feed}</div></div>`};
EXT.act.lk=function(a,e){S.likes=S.likes||{};const k=a.dataset.k;S.likes[k]=!S.likes[k];if(S.likes[k]){const r=a.getBoundingClientRect();heart(r.left+12,r.top)}save();renderMain()};
/* Monde : domaines par rubriques */
window.vDomains=function(){const C=(ic,t,s,d)=>`<button class="dom" data-act="dom" data-d="${d}"><span>${ic}</span><b>${t}</b><small>${s}</small></button>`,G=(t,a)=>`<h3>${t}</h3><div class="grid">${a.join('')}</div>`;
 return `<header><h2>Monde</h2><span class="chip">Niv. ${lvl()}</span></header><p class="prov">🦉 ${esc(proverb())}</p>
 ${G('Ma vie',[C('🏠','Ma vie','Besoins, journée','life'),C('🛒','Commerçants','Manger, se soigner','shops'),C('🏦','Banque','Épargne et prêts','bank'),C('🗺️','Mon village','Carte, construire, habitants','vil'),C('🏛️','Pouvoir et carrière','Métier, mandat, conseil, équipe','gov'),C('⚙️','Réglages du village','Impôts, loyers, travaux','vrp'),C('📣','Opinion publique','Critiques du maire','opinion'),C('📊','Bilan de mandat','Réélection','bilan'),C('🚓','Police','Sécurité du village','police')])}
 ${G('Business et argent',[C('🏭','Entreprise','Fournisseurs, TVA, équipe','biz2'),C('👛','Portefeuille','Argent entre amis','wallet'),C('📈','Bourse','Simulation éducative','bourse'),C('💰','Caisse','Argent du groupe','fund')])}
 ${G('Social et défis',[C('⚔️','Duels','Défie un ami','duel'),C('🏆','Succès','Classement','rank'),C('💞','Vie de couple','Maison, épargne, famille','couple'),C('🌹','Tantie Rose','Conseils relations','rose'),C('📸','Souvenirs','Tes moments clés','album')])}
 ${G('Apprendre et jouer',[C('🎓','Professeur','Cours, quiz, docteur','prof'),C('🧭','Coach de vie','Projets et objectifs','coach'),C('📓','Journal','Écris, Awa te répond','journal'),C('🎮','Jeux','Quiz, défis','games'),C('⚔️','Guerre','Tactique solo','war')])}
 ${G('Vie au pays',[C('🇨🇮','Vie au pays','Transport, santé, famille, tontine','ivo'),C('🎲','Missions du jour','Défis du maître du jeu','gm'),C('📖','Histoires','Tes choix comptent','story'),C('👗','Boutique d’avatars','Looks illustrés et légendaires','avshop'),C('🚗','Garage et formations','Voiture, diplômes, salaire','garage'),C('💎','Patrimoine','Rang social, biens, agent','patri')])}
 ${G('Réglages',[C('⚙️','Options','Rythme, difficulté','opts')])}`};
/* chat : teinte selon l'émotion */
const _ovChat=ovChat;ovChat=function(id){_ovChat(id);try{const c=$$('.chat'),e=typeof emoGet==='function'?emoGet(cst(id)):null;if(c)c.dataset.emo=e?e.k:(cst(id).mood>1?'happy':'')}catch(x){}};
window.heart=heart;bg();splash();
try{if(view.tab==='chats'&&!view.ov){view.tab='home'}render()}catch(e){console.error(e)}
})();
