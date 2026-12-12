'use strict';
/* ===== Le Cercle — VIE (économie du quotidien, commerçants, banque, village RPG, succès, options) ===== */
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const F=n=>fmt(n)+' F';
const pk=a=>a[Math.floor(Math.random()*a.length)];
function L(){const l=S.life=S.life||{};if(!l.init)Object.assign(l,{init:1,day:1,cash:25000,sat:70,hp:90,mo:60,job:'',tool:0,moto:0,mous:0,home:'chambre',px:{food:1,med:1,mode:1,tools:1},sav:0,loan:0,due:0,score:60,rep:30,lastDay:0,rate:'normal',diff:'normal',tx:[],cnt:{},qs:[],done:{},ach:{},duelPaid:{},wins:0,losses:0,loans:0,sent:0,arrears:0,last:[],talk:{},wasMayor:0});return l}
function rr(){const v=view.ov;if(v&&EXT.ov[v.t])EXT.ov[v.t](v)}
const DIFF={facile:{p:.85,w:1.15,n:'Facile'},normal:{p:1,w:1,n:'Normal'},realiste:{p:1.2,w:.9,n:'Réaliste'}};
const RATE={rapide:[12e4,'Rapide (2 min)'],normal:[12e5,'Normal (20 min)'],realiste:[216e5,'Réaliste (6 h)']};
const dp=()=>DIFF[L().diff].p,dw=()=>DIFF[L().diff].w;
function tx(t,a){const l=L();l.tx.unshift({ts:Date.now(),t,a});if(l.tx.length>40)l.tx.pop()}
function cash(a,why){const l=L();l.cash+=a;if(why)tx(why,a);if(a>0)l.earned=(l.earned||0)+a}
function nw(){const l=L();return Math.round(l.cash+l.sav-l.loan+(S.b2&&typeof b2Equity==='function'?b2Equity(S.b2):0))}
/* ---------- Commerçants ---------- */
const SHOPS={
 epicerie:{n:'Épicerie de Mama Adjoua',e:'🛒',c:'food',items:[{k:'riz',n:'Plat riz-sauce',p:500,sat:35,mo:2},{k:'pain',n:'Pain + beurre',p:200,sat:15},{k:'poisson',n:'Poisson braisé',p:1200,sat:50,mo:6},{k:'fruits',n:'Fruits frais',p:400,sat:15,hp:4},{k:'eau',n:'Eau en sachet',p:100,sat:2,hp:1}]},
 pharma:{n:'Pharmacie du Dr Sylla',e:'💊',c:'med',items:[{k:'para',n:'Paracétamol',p:600,hp:12},{k:'kit',n:'Kit de soins',p:3000,hp:40},{k:'vit',n:'Vitamines',p:1500,hp:8,mo:5},{k:'mous',n:'Moustiquaire (protège du palu)',p:4000,perm:'mous'}]},
 mode:{n:'Boutique Style',e:'👕',c:'mode',items:[{k:'hab',n:'Tenue élégante',p:8000,mo:20,rep:3},{k:'tel',n:'Forfait data',p:1000,mo:5},{k:'cad',n:'Cadeau pour ton/ta partenaire',p:5000,gift:1}]},
 quinc:{n:'Quincaillerie de Bamba',e:'🔧',c:'tools',items:[{k:'outil',n:'Outils de travail (30 j : +25 % de salaire)',p:9000,tool:30},{k:'moto',n:'Moto (+15 % de salaire, permanent)',p:150000,perm:'moto'}]}};
const JOBS={fermier:['Cultivateur·rice',3500],marche:['Vendeur·se au marché',4000],forgeron:['Forgeron',5000],instit:['Instituteur·rice',5500],soin:['Aide-soignant·e',5200],garde:['Garde du village',4500],moto:['Conducteur de moto-taxi (moto requise)',4800]};
const GT=['Débutant','Confirmé','Senior','Chef'],gr=l=>Math.min(3,Math.floor(((l.jx||{})[l.job]||0)/12));
const HOMES={chambre:['Chambre',800,0],studio:['Studio',1600,1],maison:['Maison',3200,2]};
function price(shop,it){const l=L();return Math.round(it.p*l.px[SHOPS[shop].c]*dp()*(1-0.03*vWork('route')-0.03*(shop==='epicerie'?vWork('marche'):0))/10)*10||10}
EXT.ov.shops=function(){const l=L();setOv(page('🛒 Commerçants','Ton argent : '+F(l.cash),`<p class="note">Les prix bougent chaque jour (saisons, pénuries). Ce que tu achètes agit tout de suite sur ta faim, ta santé ou ton moral.</p>`+Object.entries(SHOPS).map(([k,s])=>`<div class="card2"><b>${s.e} ${s.n}</b><small> · prix ×${l.px[s.c].toFixed(2)}</small>${s.items.map(it=>{const owned=(it.perm&&l[it.perm])||0;return `<div class="ctl"><span>${it.n}<br><small>${[it.sat&&'🍽️+'+it.sat,it.hp&&'❤️+'+it.hp,it.mo&&'😊+'+it.mo].filter(Boolean).join(' ')}</small></span><div><button data-act="L" data-k="buy" data-s="${k}" data-i="${it.k}" ${owned?'disabled':''}>${owned?'✔ acquis':F(price(k,it))}</button></div></div>`}).join('')}</div>`).join(''))+'')};
function buy(sh,ik){const l=L(),it=SHOPS[sh].items.find(x=>x.k===ik),p=price(sh,it);if(l.cash<p)return toast('Pas assez d’argent. Il faut travailler 💪');
 if(it.gift){if(!S.partner)return toast('Tu n’as pas de partenaire');const st=S.c[S.partner];st.aff=cl(st.aff+8,0,100);st.mood=cl(st.mood+1,-3,3);toast('🎁 '+getDef(S.partner).name+' est touché·e !')}
 cash(-p,SHOPS[sh].n+' : '+it.n);if(it.sat)l.sat=cl(l.sat+it.sat,0,100);if(it.hp)l.hp=cl(l.hp+it.hp,0,100);if(it.mo)l.mo=cl(l.mo+it.mo,0,100);if(it.rep)l.rep=cl(l.rep+it.rep,0,100);if(it.perm)l[it.perm]=1;if(it.tool)l.tool=it.tool;
 l.cnt.buy=(l.cnt.buy||0)+1;save();rr();toast('✅ '+it.n)}
/* ---------- Banque ---------- */
EXT.ov.bank=function(){const l=L(),max=Math.round(l.score*1000);setOv(page('🏦 Banque du Cercle','Épargne et prêts (argent virtuel)',`
 <div class="kpis"><div><small>Portefeuille</small><b>${F(l.cash)}</b></div><div><small>Épargne</small><b>${F(l.sav)}</b></div><div><small>Dette</small><b class="${l.loan?'neg':''}">${F(l.loan)}</b></div></div>
 <p class="note">Épargne : +0,4 % par jour. Cote de crédit : <b>${l.score}/100</b> → prêt maximum ${F(max)}.</p>
 <div class="row2"><button class="ghost" data-act="L" data-k="dep" data-v="5000">Épargner 5 000</button><button class="ghost" data-act="L" data-k="dep" data-v="20000">Épargner 20 000</button></div>
 <div class="row2"><button class="ghost" data-act="L" data-k="wd" data-v="5000">Retirer 5 000</button><button class="ghost" data-act="L" data-k="wd" data-v="20000">Retirer 20 000</button></div>
 <h3>Prêt</h3>${l.loan?`<p class="note">À rembourser avant le <b>jour ${l.due}</b> (nous sommes au jour ${l.day}). Retard : +2 %/jour et ta cote baisse.</p><div class="row2"><button class="cta" data-act="L" data-k="pay" data-v="${Math.min(l.loan,l.cash)}">Rembourser ${F(Math.min(l.loan,l.cash))}</button></div>`:`<p class="note">Intérêt : 8 % pour 10 jours.</p><div class="row2">${[10000,25000,60000].map(v=>`<button class="ghost" data-act="L" data-k="loan" data-v="${v}" ${v>max?'disabled':''}>Emprunter ${F(v)}</button>`).join('')}</div>`}
 <h3>Derniers mouvements</h3><table class="tbl">${l.tx.slice(0,10).map(t=>`<tr><td>${esc(t.t)}</td><td class="${t.a<0?'neg':'pos'}">${t.a<0?'−':'+'}${fmt(Math.abs(t.a))}</td></tr>`).join('')||'<tr><td>Rien pour l’instant</td></tr>'}</table>`))};
/* ---------- Village : état unifié local / en ligne ---------- */
function vrNew(){S.vr=S.vr||{name:'Nouvelle-Aube',mayor:'npc',tax:10,rentMul:1,treasury:0,works:{puits:0,ecole:0,route:0,marche:0},term:0,elDay:0,code:''};return S.vr}
function vS(){const v=vrNew(),o=FR&&FR.vil&&v.code?FR.vil:null;if(o)return{on:1,name:o.name,mayor:o.mayorName||'—',me:o.mayor===(FR.user&&FR.user.uid),tax:o.tax,rentMul:o.rentMul,treasury:o.treasury||0,works:o.works||{},n:(o.members||[]).length,doc:o};return{on:0,name:v.name,mayor:v.mayor==='me'?S.me.name+' (toi)':'Papa Kader (PNJ)',me:v.mayor==='me',tax:v.tax,rentMul:v.rentMul,treasury:v.treasury,works:v.works,n:7}}
function vWork(k){try{return (vS().works[k])||0}catch(e){return 0}}
const WORKS={puits:['💧 Puits','+3 santé/jour par niveau'],ecole:['📚 École','+2 XP/jour par niveau'],route:['🛣️ Route','−3 % sur les prix par niveau'],marche:['🧺 Marché couvert','+3 % de salaire par niveau']};
const NPCS=[{id:'kader',n:'Papa Kader',r:'Maire (PNJ)',e:'👴',lines:['Les impôts font vivre le village, mon enfant.','Un village sans école est un village sans avenir.'],sv:['Parler des impôts',0,()=>toast('Papa Kader : « Impôt actuel : '+vS().tax+' % de tes revenus. »')]},
 {id:'adjoua',n:'Mama Adjoua',r:'Marchande',e:'👵',lines:['Mange bien, sinon tu ne tiendras pas la semaine !','Le riz est cher cette saison, hein.']},
 {id:'sylla',n:'Dr Sylla',r:'Infirmier',e:'🧑‍⚕️',lines:['Le palu ne prévient pas. Dors sous une moustiquaire.','Repose-toi, la santé passe avant l’argent.'],sv:['Consultation (1 000 F) : +20 santé',1000,l=>l.hp=cl(l.hp+20,0,100)]},
 {id:'konan',n:'Maître Konan',r:'Instituteur',e:'🧑‍🏫',lines:['Apprendre, c’est le meilleur investissement.','Sais-tu lire un bilan ? Moi, je t’apprends.'],sv:['Cours du soir (2 000 F) : +30 XP',2000,()=>addXp(30)]},
 {id:'bamba',n:'Bamba',r:'Forgeron',e:'🧔',lines:['Un bon outil double le travail.','Apporte-moi tes outils, je les remets à neuf.'],sv:['Réparer tes outils (3 000 F) : 30 jours',3000,l=>l.tool=30]},
 {id:'zeze',n:'Tantie Zézé',r:'Cultivatrice',e:'👩‍🌾',lines:['La terre ne ment jamais.','Viens m’aider aux champs un jour !'],sv:['Un panier de légumes (800 F) : +20 faim',800,l=>l.sat=cl(l.sat+20,0,100)]}];
const QT=[{k:'buy',n:3,t:'Faire 3 achats chez les commerçants',r:1500},{k:'talk',n:2,t:'Parler à 2 voisins',r:1000},{k:'donate',n:1,t:'Contribuer au village (500 F ou plus)',r:2500},{k:'eat',n:2,t:'Manger 2 fois',r:1200},{k:'work',n:1,t:'Finir une journée de travail',r:2000}];
EXT.ov.life=function(){const l=L(),v=vS(),left=Math.max(0,l.lastDay+RATE[l.rate][0]-Date.now()),job=JOBS[l.job],bar=(i,t,x,c)=>`<div class="ctl"><span>${i} ${t}</span><div style="flex:1;min-width:110px;margin:0 10px"><div class="gauge ${x<30?'lo':''}"><i style="width:${x}%;background:${x<30?'#ef4444':x<60?'#f59e0b':c}"></i></div></div><b>${Math.round(x)}</b></div>`;
 setOv(page('🏠 Ma vie','Jour '+l.day+' · '+esc(v.name),`
 <div class="kpis"><div><small>Portefeuille</small><b class="${l.cash<0?'neg':''}">${F(l.cash)}</b></div><div><small>Fortune</small><b>${F(nw())}</b></div><div><small>Réputation</small><b>${l.rep}</b></div></div>
 ${bar('🍽️','Faim',l.sat,'#f59e0b')}${bar('❤️','Santé',l.hp,'#ef4444')}${bar('😊','Moral',l.mo,'#8b5cf6')}
 <p class="note">Métier : <b>${v.me?'👑 Maire de '+esc(v.name):job?job[0]:'aucun'}</b> · Logement : <b>${HOMES[l.home][0]}</b>${l.tool?' · 🔧 outils '+l.tool+' j':''}${l.moto?' · 🏍️':''}${l.mous?' · 🦟 protégé·e':''}${l.loan?' · dette '+F(l.loan):''}</p>
 <button class="cta" data-act="L" data-k="day" ${left?'disabled':''}>${left?'⏳ Prochaine journée dans '+(left>6e4?Math.ceil(left/6e4)+' min':Math.ceil(left/1e3)+' s'):'🌙 Finir la journée'}</button>
 <div class="row2"><button class="ghost" data-act="dom" data-d="shops">🛒 Commerçants</button><button class="ghost" data-act="dom" data-d="bank">🏦 Banque</button></div>
 <div class="row2"><button class="ghost" data-act="dom" data-d="vrp">🏘️ Village</button><button class="ghost" data-act="dom" data-d="biz2">🏭 Entreprise</button></div>
 <div class="row2"><button class="ghost" data-act="dom" data-d="wallet">👛 Portefeuille</button><button class="ghost" data-act="dom" data-d="duel">⚔️ Duels</button></div>
 ${l.last.length?`<div class="mar"><b>📋 Dernière journée</b>${l.last.map(x=>`<p>${x}</p>`).join('')}</div>`:''}
 <p class="note">Jeu avec de l’argent <b>virtuel</b>. L’argent sert à manger, se soigner, payer le loyer, les impôts et à investir.</p>`))};
EXT.ov.vrp=function(){const l=L(),v=vS(),vr=vrNew();if(!l.qs.length||l.qDay!==l.day)genQ();
 const online=FR&&FR.user;
 setOv(page('🏘️ '+esc(v.name),(v.on?'Village en ligne · ':'Village local · ')+v.n+' habitants',`
 <div class="kpis"><div><small>Maire</small><b style="font-size:13px">${esc(v.mayor)}</b></div><div><small>Impôt</small><b>${v.tax} %</b></div><div><small>Loyer ×</small><b>${(+v.rentMul).toFixed(1)}</b></div></div>
 <p class="note">Trésor du village : <b>${F(v.treasury)}</b>. Les impôts (${v.tax} % de tes revenus) y vont. Le maire décide des taxes et des travaux.</p>
 <h3>Ton métier</h3><div class="chips">${Object.entries(JOBS).map(([k,j])=>`<button class="${l.job===k?'on':''}" data-act="L" data-k="job" data-v="${k}" style="padding:7px 10px;border-radius:12px;border:1px solid var(--line);background:${l.job===k?'var(--vi)':'var(--card)'};color:#fff">${j[0]} · ${F(Math.round(j[1]*(l.job===k?1+.2*gr(l):1)))}/j${l.job===k?' · '+GT[gr(l)]:''}</button>`).join('')}</div>
 <h3>Ton logement</h3><div class="row2">${Object.entries(HOMES).map(([k,h])=>`<button class="ghost" data-act="L" data-k="home" data-v="${k}" ${l.home===k?'disabled':''}>${h[0]}<br><small>${F(Math.round(h[1]*v.rentMul))}/j</small></button>`).join('')}</div>
 <h3>Habitants</h3>${NPCS.map(n=>`<div class="card2"><b>${n.e} ${n.n}</b> <small>${n.r}</small><div class="row2"><button class="ghost" data-act="L" data-k="talk" data-v="${n.id}">💬 Parler</button>${n.sv?`<button class="ghost" data-act="L" data-k="svc" data-v="${n.id}">${n.sv[0]}</button>`:''}</div></div>`).join('')}
 <h3>Tableau des quêtes</h3>${l.qs.map((q,i)=>{const t=QT.find(x=>x.k===q.k),n=Math.min(l.cnt[q.k]||0,t.n);return `<div class="ctl"><span>${l.done[i]?'✅':'📌'} ${t.t}<br><small>${n}/${t.n} · récompense ${F(t.r)}</small></span><div>${l.done[i]?'':`<button data-act="L" data-k="claim" data-v="${i}" ${n<t.n?'disabled':''}>Récupérer</button>`}</div></div>`}).join('')}
 <div class="row2"><button class="ghost" data-act="L" data-k="donate" data-v="500">🤝 Donner 500 F au village</button><button class="ghost" data-act="L" data-k="donate" data-v="2000">🤝 Donner 2 000 F</button></div>
 <h3>Travaux du village</h3>${Object.entries(WORKS).map(([k,w])=>{const lv=v.works[k]||0,c=20000*(lv+1);return `<div class="ctl"><span>${w[0]} niv. ${lv}<br><small>${w[1]}</small></span><div>${v.me?`<button data-act="L" data-k="build" data-v="${k}" ${v.treasury<c?'disabled':''}>Bâtir ${F(c)}</button>`:''}</div></div>`}).join('')}
 ${typeof mayorPanel==='function'?mayorPanel(v):''}
 <h3>Gouvernance</h3>${v.me?`<p class="note">👑 Tu es maire. Des impôts trop forts (&gt;20 %) ou des loyers trop chers rendent les habitants furieux.</p><div class="ctl"><span>Impôt</span><div><button data-act="L" data-k="tax" data-v="-2">−2</button><b>${v.tax} %</b><button data-act="L" data-k="tax" data-v="2">+2</button></div></div><div class="ctl"><span>Loyers</span><div><button data-act="L" data-k="rent" data-v="-0.1">−</button><b>×${(+v.rentMul).toFixed(1)}</b><button data-act="L" data-k="rent" data-v="0.1">+</button></div></div>`:`<p class="note">${v.on?'Chaque membre vote pour son maire.':'Maire PNJ en place. Tu peux te présenter à l’élection (5 000 F de campagne) avec une réputation ≥ 60.'}</p>`}
 ${v.on?voteHTML(v):`<button class="ghost" data-act="L" data-k="elect" ${v.me?'disabled':''}>🗳️ Me présenter à l’élection</button>`}
 <h3>Village entre amis ${online?'':'(connecte-toi dans « Moi » pour jouer en ligne)'}</h3>
 ${online?(vr.code?`<p class="note">Code : <b>${esc(vr.code)}</b> — donne-le à tes amis.</p><button class="ghost danger" data-act="L" data-k="vleave">Quitter le village en ligne</button>`:`<input id="vN" placeholder="Nom du village à créer"><button class="ghost" data-act="L" data-k="vcreate">Créer un village</button><input id="vC" placeholder="Code d’un village à rejoindre"><button class="ghost" data-act="L" data-k="vjoin">Rejoindre</button>`):''}`))};
function voteHTML(v){const o=v.doc,me=FR.user.uid,names=o.names||{},votes=o.votes||{},cnt={};Object.values(votes).forEach(x=>cnt[x]=(cnt[x]||0)+1);
 return `<h3>🗳️ Élection</h3>${Object.keys(names).map(u=>`<div class="ctl"><span>${esc(names[u])}${o.mayor===u?' 👑':''}<br><small>${cnt[u]||0} voix</small></span><div><button data-act="L" data-k="vote" data-v="${u}" ${votes[me]===u?'disabled':''}>${votes[me]===u?'✔ ton vote':'Voter'}</button></div></div>`).join('')}`}
function genQ(){const l=L();l.qDay=l.day;l.cnt={};l.done={};const a=QT.slice();l.qs=[];for(let i=0;i<3;i++)l.qs.push({k:a.splice(Math.floor(Math.random()*a.length),1)[0].k})}
/* ---------- Journée ---------- */
const LEV=[{t:'🥭 Pluie de mangues',x:'Les fruits sont abondants.',f:l=>l.sat=cl(l.sat+10,0,100)},{t:'🦟 Accès de palu',x:'Tu es cloué·e au lit.',pal:1},{t:'💌 Un cousin t’envoie de l’argent',x:'+5 000 F.',f:l=>cash(5000,'Cadeau de la famille')},{t:'🏍️ Panne de moto',x:'−6 000 F de réparation.',moto:1},{t:'🎉 Fête du village',x:'Tout le monde danse.',f:l=>{l.mo=cl(l.mo+15,0,100);l.sat=cl(l.sat+10,0,100)}},{t:'🍚 Pénurie de riz',x:'Les prix de la nourriture montent.',f:l=>l.px.food=cl(l.px.food*1.3,.8,1.8)},{t:'🔌 Coupure d’électricité',x:'Moral en baisse.',f:l=>l.mo=cl(l.mo-8,0,100)},{t:'🧰 Petit boulot',x:'+3 000 F.',f:l=>cash(3000,'Petit boulot')},{t:'🧾 Facture surprise',x:'−2 500 F.',f:l=>cash(-2500,'Facture surprise')},{t:'🌾 Bonne récolte',x:'Les prix de la nourriture baissent.',f:l=>l.px.food=cl(l.px.food*.8,.8,1.8)}];
function lifeDay(){const l=L(),v=vS(),out=[];l.day++;l.lastDay=Date.now();
 for(const k in l.px)l.px[k]=cl(l.px[k]*(1+gauss()*.03)+(1-l.px[k])*.1,.8,1.8);
 let w=0;const j=v.me?null:JOBS[l.job];
 if(j&&l.hp>=25&&!(l.job==='moto'&&!l.moto)){l.jx=l.jx||{};const g0=gr(l);l.jx[l.job]=(l.jx[l.job]||0)+1;const g1=gr(l);if(g1>g0)toast('📈 Promotion : '+GT[g1]+' !',4000);w=j[1]*dw()*(1+.2*g1)*(.6+.4*l.hp/100)*(1+(l.tool>0?.25:0)+(l.moto?.15:0)+.03*(v.works.marche||0));if(S.b2&&S.b2.open)w*=.5;w=Math.round(w);l.cnt.work=1;out.push('💼 Salaire : +'+F(w))}
 else if(l.job&&!v.me)out.push('🤒 Tu es trop faible pour travailler.');
 let tax=v.me?0:Math.round(w*v.tax/100);if(w){cash(w-tax,'Salaire (net)');if(tax)vPay(tax)}if(tax)out.push('🏛️ Impôt village : −'+F(tax));
 const rent=Math.round(HOMES[l.home][1]*v.rentMul);let pay=Math.min(Math.max(l.cash,0),rent);if(pay)cash(-pay,'Loyer');l.arrears+=rent-pay;out.push('🏠 Loyer : −'+F(pay)+(rent>pay?' (impayé '+F(rent-pay)+')':''));
 if(l.arrears>0&&l.cash>l.arrears){cash(-l.arrears,'Loyer en retard');l.arrears=0}
 if(l.arrears>rent*5){l.home='chambre';l.arrears=0;l.rep=cl(l.rep-10,0,100);out.push('🚪 Expulsé·e pour loyers impayés : retour en chambre.')}
 l.sat-=30;if(l.sat<=0){l.sat=0;l.hp-=20;out.push('🍽️ Tu as très faim : −20 santé.')}else if(l.sat<25){l.hp-=8;out.push('🍽️ Faim : −8 santé.')}else if(l.sat>60)l.hp+=3;
 l.hp+=3*(v.works.puits||0)+HOMES[l.home][2];if(v.works.ecole)addXp(2*v.works.ecole);
 l.mo+=(50-l.mo)*.1+HOMES[l.home][2];if(l.hp<30)l.mo-=5;if(l.arrears>0)l.mo-=6;
 if(l.tool>0)l.tool--;
 if(l.sav>0)l.sav=Math.round(l.sav*1.004);
 if(l.loan&&l.day>l.due){const pen=Math.round(l.loan*.02);l.loan+=pen;l.score=cl(l.score-3,10,100);out.push('⚠️ Prêt en retard : +'+F(pen)+' de pénalité.')}
 if(Math.random()<.5){const e=pk(LEV);let x=e.x;if(e.pal){if(l.mous)x='Protégé·e par ta moustiquaire.';else{l.hp-=25;cash(-1500,'Soins du palu');x='−25 santé et −1 500 F de soins.'}}else if(e.moto){if(!l.moto)x='Un voisin est en panne, pas toi.';else cash(-6000,'Panne de moto')}else e.f(l);out.push('📰 '+e.t+' : '+x)}
 if(v.me&&!v.on){const vr=vrNew();vr.term++;vr.treasury-=Math.min(vr.treasury,1500);cash(1500,'Indemnité de maire');if(vr.tax>20||vr.rentMul>1.5){l.rep=cl(l.rep-3,0,100);out.push('😠 Les habitants râlent contre tes taxes.')}if(vr.term>=120){if(window.mandateEnd)mandateEnd();vr.mayor='npc';vr.term=0;vr.elDay=l.day;out.push('👑 Ton mandat de maire est terminé.')}}
 l.hp=cl(l.hp,0,100);l.mo=cl(l.mo,0,100);
 if(l.hp<=0){const c=15000;cash(-c,'Hôpital');l.hp=45;l.sat=50;out.push('🏥 Évanoui·e : hôpital, −'+F(c));}
 if(S.b2&&typeof b2Day==='function')out.push(...b2Day());
 if(l.cash<-50000)l.cash=-50000;
 genQ();l.last=out;addXp(3);l.mo=cl(l.mo,0,100);checkAch();lifePublish();save();rr()}
function vPay(t){const v=vS();if(v.on&&FR.db&&FR.user)FR.db.collection('villages').doc(vrNew().code).update({treasury:firebase.firestore.FieldValue.increment(t)}).catch(()=>{});else vrNew().treasury+=t}
/* ---------- Succès + Options ---------- */
const ACH=[['rich','💎','Fortune de 100 000 F',()=>nw()>=1e5],['rich2','💰','Fortune de 1 000 000 F',()=>nw()>=1e6],['surv','🌅','Tenir 30 jours',()=>L().day>=31],['saver','🏦','Épargner 50 000 F',()=>L().sav>=5e4],['debt','🧾','Rembourser un prêt',()=>L().loans>=1],['biz','🏭','Ouvrir une entreprise',()=>!!S.b2],['formal','📜','Formaliser ton entreprise',()=>S.b2&&S.b2.formal],['staff','👥','Employer 3 personnes',()=>S.b2&&S.b2.emp.length>=3],['inv','🤝','Avoir un investisseur',()=>S.b2&&S.b2.inv.length],['mayor','👑','Devenir maire',()=>L().wasMayor],['duel','⚔️','Gagner un duel',()=>L().wins>=1],['sent','👛','Envoyer de l’argent à un ami',()=>L().sent>=1]];
function checkAch(){const l=L();for(const [k,e,t,f] of ACH)if(!l.ach[k]&&f()){l.ach[k]=1;addStars(10);toast('🏆 Succès : '+t+' (+10 ✨)',3500);remember(e,'Succès : '+t)}}
EXT.ov.rank=function(){const l=L(),on=FR&&FR.user;setOv(page('🏆 Succès et classement','Ta fortune : '+F(nw()),`<h3>Succès (${Object.keys(l.ach).length}/${ACH.length})</h3>${ACH.map(a=>`<div class="ctl"><span>${l.ach[a[0]]?a[1]:'🔒'} ${a[2]}</span></div>`).join('')}<h3>Classement des amis</h3><div id="rk"><p class="note">${on?'Chargement…':'Connecte-toi dans « Moi » pour voir le classement.'}</p></div>`));
 if(on)FR.db.collection('users').orderBy('nw','desc').limit(15).get().then(s=>{const e=$('#rk');if(!e)return;e.innerHTML='<table class="tbl">'+s.docs.map((d,i)=>{const u=d.data();return `<tr><td>${i+1}. ${esc(u.name)}${d.id===FR.user.uid?' (toi)':''}</td><td>${F(u.nw||0)} · ⚔️${u.wins||0}</td></tr>`}).join('')+'</table>'}).catch(()=>{const e=$('#rk');if(e)e.innerHTML='<p class="note">Classement indisponible (vérifie les règles Firestore).</p>'})};
EXT.ov.opts=function(){const l=L();setOv(page('⚙️ Options du jeu','Rythme et difficulté',`<h3>Rythme des journées</h3><div class="row2">${Object.entries(RATE).map(([k,r])=>`<button class="ghost" data-act="L" data-k="rate" data-v="${k}" ${l.rate===k?'disabled':''}>${r[1]}</button>`).join('')}</div><h3>Difficulté</h3><div class="row2">${Object.entries(DIFF).map(([k,d])=>`<button class="ghost" data-act="L" data-k="diff" data-v="${k}" ${l.diff===k?'disabled':''}>${d.n}</button>`).join('')}</div><p class="note">Facile : prix −15 %, salaires +15 %. Réaliste : prix +20 %, salaires −10 %.</p><button class="ghost danger" data-act="L" data-k="resetlife">Recommencer ma vie à zéro</button>`))};
function lifePublish(){try{if(FR&&FR.user&&FR.db)FR.db.collection('users').doc(FR.user.uid).set({nw:nw(),wins:L().wins},{merge:true}).catch(()=>{})}catch(e){}}
