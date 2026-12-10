'use strict';
/* ===== Le Cercle — extensions (entreprise, bourse, guerre, village, jeux, événements, groupe, souvenirs, voix) ===== */
const EXT={ov:{},act:{}};
const fmt=n=>Math.round(n).toLocaleString('fr-FR');
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
function gauss(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function page(title,sub,body){return `<div class="page"><div class="ch"><button class="bk" data-act="back">←</button><div class="ci"><b>${title}</b><small>${sub||''}</small></div></div><div class="pad">${body}</div></div>`}
function setOv(h){const o=$('#ov');if(o){o.innerHTML=h;o.scrollTop=0}}
function remember(emo,text){S.album=S.album||[];S.album.push({ts:Date.now(),emo,text});if(S.album.length>200)S.album.shift()}
const PROVERBS=['Seul on va plus vite, ensemble on va plus loin.','Petit à petit, l’oiseau fait son nid.','Celui qui pose une question est bête cinq minutes ; celui qui n’en pose pas l’est toute sa vie.','Un arbre qui tombe fait plus de bruit qu’une forêt qui pousse.','La patience est la clé du bonheur.','On ne se baigne jamais deux fois dans la même eau.','Mieux vaut tard que jamais.','Une main seule n’applaudit pas.','Quand on veut, on peut.','Chaque jour est une page blanche.','Qui veut aller loin ménage sa monture.','La parole est d’argent, le silence est d’or.'];
const proverb=()=>PROVERBS[Math.floor(Date.now()/864e5)%PROVERBS.length];

/* ================= ENTREPRISE ================= */
const BIZ_T={boutique:{n:'Boutique',e:'🏪',cost:900,price:1500,dem:14,rent:2500},restaurant:{n:'Restaurant',e:'🍲',cost:1200,price:2800,dem:10,rent:3500},atelier:{n:'Atelier',e:'🛠️',cost:2500,price:5500,dem:5,rent:3000}};
const BIZ_EV=[{t:'Fête dans le quartier',txt:'Une fête attire du monde.',dm:1.5},{t:'Un concurrent baisse ses prix',txt:'Un concurrent casse les prix.',dm:.7},{t:'Contrôle d’hygiène',txt:'Amende de 3 000 F.',fee:3000},{t:'Vol dans le stock',txt:'3 articles ont disparu.',loss:3},{t:'Pluie battante',txt:'Moins de passage aujourd’hui.',dm:.75},{t:'Grosse commande',txt:'Un client fidèle commande beaucoup.',dm:1.3}];
const AD_COST=[0,1500,3000,6000],AD_BOOST=[1,1.15,1.35,1.6],AD_NAME=['Aucune','Affiches','Réseaux sociaux','Radio + réseaux'];
function bizNew(t){const T=BIZ_T[t];S.biz={type:t,cash:100000,stock:20,price:T.price,staff:0,ad:0,day:1,rep:50,loan:0,hist:[],last:null}}
const bizRef=b=>BIZ_T[b.type].cost*1.7;
function bizDay(){const b=S.biz,T=BIZ_T[b.type];
 const ev=Math.random()<.35?pick(BIZ_EV):null;
 if(ev&&ev.loss)b.stock=Math.max(0,b.stock-ev.loss);
 const priceF=clamp(Math.pow(bizRef(b)/b.price,1.6),.05,2.5);
 const demand=T.dem*AD_BOOST[b.ad]*(1+.2*b.staff)*(.6+b.rep/100*.8)*priceF*rnd(.8,1.2)*((ev&&ev.dm)||1);
 const cap=8+b.staff*8,want=Math.max(0,Math.round(demand)),sold=Math.min(b.stock,want,cap);
 const rev=sold*b.price,cogs=sold*T.cost,wages=b.staff*2000,adc=AD_COST[b.ad],fee=(ev&&ev.fee)||0,exp=T.rent+wages+adc+fee,profit=rev-cogs-exp;
 b.cash+=rev-exp;b.stock-=sold;const miss=want-sold;
 if(miss>2)b.rep=clamp(b.rep-2,0,100);else if(b.price>bizRef(b)*1.6)b.rep=clamp(b.rep-1,0,100);else b.rep=clamp(b.rep+1,0,100);
 b.last={day:b.day,sold,want,rev,cogs,exp,profit,ev:ev&&ev.t,evtxt:ev&&ev.txt,miss};
 b.hist.push(profit);if(b.hist.length>14)b.hist.shift();
 b.day++;if(profit>0){addStars(2);addXp(3)}else addXp(1);
 if(b.cash>=200000&&!b.m200){b.m200=1;addStars(25);addXp(30);remember('💼','Ton entreprise a dépassé 200 000 F de trésorerie.');toast('🏆 200 000 F de trésorerie ! +25 ✨',3500)}
 if(b.cash<-10000)b.bk=1;
 save()}
function bizAdvice(b){const l=b.last,T=BIZ_T[b.type];if(!l)return'Commence par un prix un peu au-dessus de ton coût d’achat, vérifie ton stock, puis passe ta première journée.';
 const a=[];if(l.profit<0)a.push('Journée en perte : tes charges ('+fmt(l.exp)+' F) dépassent ta marge brute ('+fmt(l.rev-l.cogs)+' F).');else a.push('Bénéfice de '+fmt(l.profit)+' F, soit '+(l.rev?Math.round(l.profit/l.rev*100):0)+' % du chiffre d’affaires.');
 if(l.miss>2)a.push('Tu as raté '+l.miss+' ventes faute de stock ou de personnel : réapprovisionne ou embauche.');
 if(b.stock>40)a.push('Beaucoup de stock immobilisé : c’est de l’argent qui dort.');
 if(b.price<T.cost*1.2)a.push('Ton prix est presque égal à ton coût : ta marge est trop mince.');
 if(b.price>bizRef(b)*1.6)a.push('Ton prix est élevé : les clients hésitent et ta réputation baisse.');
 if(b.cash<10000)a.push('Trésorerie basse : attention à ne pas tomber à sec.');
 return a.join(' ')}
EXT.ov.biz=function(){const b=S.biz;
 if(!b){setOv(page('💼 Entreprise','Apprends la gestion en jouant',`<p class="note">Tu démarres avec 100 000 F <b>virtuels</b>. Choisis ton activité :</p>${Object.entries(BIZ_T).map(([k,t])=>`<button class="dom wide" data-act="biz" data-k="new" data-t="${k}"><span>${t.e}</span><b>${t.n}</b><small>Coût d’achat ${fmt(t.cost)} F · prix conseillé ${fmt(t.price)} F · loyer ${fmt(t.rent)} F/jour</small></button>`).join('')}`));return}
 const T=BIZ_T[b.type],l=b.last;
 setOv(page(T.e+' '+T.n,'Jour '+b.day+' · Mariam te conseille',`
 <div class="kpis"><div><small>Trésorerie</small><b class="${b.cash<0?'neg':''}">${fmt(b.cash)} F</b></div><div><small>Stock</small><b>${b.stock}</b></div><div><small>Réputation</small><b>${b.rep}/100</b></div></div>
 ${b.bk?`<div class="warn">💥 Faillite : ta trésorerie est trop négative. Mariam : « Ça arrive. Analyse ce qui a manqué (stock, prix, charges) et recommence plus prudemment. »</div><button class="cta" data-act="biz" data-k="reset">Recommencer</button>`:`
 <div class="ctl"><span>Prix de vente</span><div><button data-act="biz" data-k="pm">−100</button><b>${fmt(b.price)} F</b><button data-act="biz" data-k="pp">+100</button></div></div>
 <div class="ctl"><span>Employés (2 000 F/jour)</span><div><button data-act="biz" data-k="fire">−</button><b>${b.staff}</b><button data-act="biz" data-k="hire">+</button></div></div>
 <div class="ctl"><span>Publicité</span><div><button data-act="biz" data-k="ad">${AD_NAME[b.ad]} ↻</button></div></div>
 <div class="row2"><button class="ghost" data-act="biz" data-k="r10">+10 stock (${fmt(10*T.cost)} F)</button><button class="ghost" data-act="biz" data-k="r50">+50 stock (${fmt(50*T.cost)} F)</button></div>
 <div class="row2">${b.loan?`<button class="ghost" data-act="biz" data-k="repay">Rembourser ${fmt(b.loan)} F</button>`:`<button class="ghost" data-act="biz" data-k="loan">Emprunter 50 000 F (rendre 55 000)</button>`}</div>
 <button class="cta" data-act="biz" data-k="day">▶ Passer à la journée suivante</button>`}
 <div class="mar"><b>🧮 Mariam</b><p>${bizAdvice(b)}</p></div>
 ${l?`<h3>Bilan du jour ${l.day}</h3><table class="tbl"><tr><td>Clients voulant acheter</td><td>${l.want}</td></tr><tr><td>Ventes réalisées</td><td>${l.sold}</td></tr><tr><td>Chiffre d’affaires</td><td>${fmt(l.rev)} F</td></tr><tr><td>Coût des produits vendus</td><td>−${fmt(l.cogs)} F</td></tr><tr><td>Charges (loyer, salaires, pub…)</td><td>−${fmt(l.exp)} F</td></tr><tr class="tt"><td>Bénéfice</td><td class="${l.profit<0?'neg':'pos'}">${l.profit<0?'−':'+'}${fmt(Math.abs(l.profit))} F</td></tr></table>${l.ev?`<p class="note">📰 ${l.ev} : ${l.evtxt}</p>`:''}`:''}
 <details class="glos"><summary>📖 Comprendre les mots</summary><p><b>Chiffre d’affaires</b> : tout l’argent encaissé grâce aux ventes.</p><p><b>Marge brute</b> : chiffre d’affaires moins le coût d’achat des produits vendus.</p><p><b>Charges</b> : ce que tu paies pour faire tourner l’activité (loyer, salaires, publicité).</p><p><b>Bénéfice</b> : marge brute moins charges. S’il est négatif, c’est une perte.</p><p><b>Trésorerie</b> : l’argent disponible tout de suite. Une entreprise rentable peut quand même manquer de trésorerie.</p><p><b>Emprunt</b> : de l’argent tout de suite, mais tu rends plus que tu as reçu (ici 10 % de plus).</p></details>
 <p class="note">Jeu éducatif avec de l’argent virtuel.</p><button class="ghost danger" data-act="biz" data-k="reset">Recommencer à zéro</button>`))};
EXT.act.biz=function(a){const b=S.biz,k=a.dataset.k,T=b&&BIZ_T[b.type];
 if(k==='new')bizNew(a.dataset.t);else if(!b)return;
 else if(k==='r10'||k==='r50'){const n=k==='r10'?10:50,c=n*T.cost;if(b.cash<c)return toast('Pas assez de trésorerie');b.cash-=c;b.stock+=n}
 else if(k==='pm')b.price=Math.max(T.cost,b.price-100);else if(k==='pp')b.price+=100;
 else if(k==='hire'){if(b.staff>=5)return toast('Maximum 5 employés');b.staff++}else if(k==='fire')b.staff=Math.max(0,b.staff-1);
 else if(k==='ad')b.ad=(b.ad+1)%4;
 else if(k==='loan'){if(b.loan)return;b.cash+=50000;b.loan=55000;toast('Emprunt : +50 000 F, à rendre 55 000 F')}
 else if(k==='repay'){if(!b.loan)return;if(b.cash<b.loan)return toast('Pas assez pour rembourser');b.cash-=b.loan;b.loan=0}
 else if(k==='day')bizDay();
 else if(k==='reset'){if(!confirm('Recommencer une entreprise ?'))return;S.biz=null}
 save();EXT.ov.biz()};

/* ================= BOURSE (simulation éducative) ================= */
const STK=[{s:'AGRI',n:'AgriPlus',sec:'Agriculture',vol:.025,p:1800},{s:'TELE',n:'TéléCom Afrique',sec:'Télécom',vol:.02,p:3200},{s:'BANK',n:'Banque Soleil',sec:'Banque',vol:.018,p:2500},{s:'MINE',n:'Mines d’Or SA',sec:'Mines',vol:.04,p:1200},{s:'TECH',n:'NovaTech',sec:'Technologie',vol:.055,p:900},{s:'ENER',n:'Énergie Verte',sec:'Énergie',vol:.035,p:2000}];
const NEWS=[['AGRI',.07,'Récolte exceptionnelle : AgriPlus annonce des ventes record.'],['AGRI',-.07,'Sécheresse : AgriPlus revoit ses prévisions à la baisse.'],['TELE',.06,'TéléCom Afrique signe avec trois nouveaux pays.'],['TELE',-.05,'Panne géante chez TéléCom Afrique.'],['BANK',.05,'Banque Soleil publie des bénéfices en hausse.'],['BANK',-.06,'Banque Soleil : hausse des crédits impayés.'],['MINE',.09,'Mines d’Or SA découvre un nouveau gisement.'],['MINE',-.08,'Grève dans les Mines d’Or SA.'],['TECH',.1,'NovaTech lance un produit qui cartonne.'],['TECH',-.1,'NovaTech : un concurrent plus puissant arrive.'],['ENER',.07,'Énergie Verte remporte un grand projet solaire.'],['ENER',-.06,'Énergie Verte : retard sur un chantier.']];
function bNew(){const prices={},mar={},yao={};STK.forEach(x=>{prices[x.s]=[x.p];mar[x.s]=100000/STK.length/x.p});yao.TECH=50000/900;yao.MINE=50000/1200;S.bourse={cash:100000,day:1,hold:{},prices,news:[],mar,yao,m110:0}}
const bP=s=>{const a=S.bourse.prices[s];return a[a.length-1]};
function bEq(){const B=S.bourse;let v=B.cash;for(const s in B.hold)v+=B.hold[s].q*bP(s);return v}
const bSim=h=>{let v=0;for(const s in h)v+=h[s]*bP(s);return v};
function bDay(){const B=S.bourse,nw=Math.random()<.5?pick(NEWS):null;B.news=nw?[{s:nw[0],t:nw[2],e:nw[1]}]:[];
 STK.forEach(x=>{let r=.0004+x.vol*gauss();if(nw&&nw[0]===x.s)r+=nw[1];r=clamp(r,-.2,.2);B.prices[x.s].push(Math.max(50,Math.round(bP(x.s)*(1+r))));if(B.prices[x.s].length>40)B.prices[x.s].shift()});
 B.day++;if(bEq()>=110000&&!B.m110){B.m110=1;addStars(20);addXp(20);remember('📈','Ton portefeuille virtuel a gagné 10 %.');toast('📈 +10 % : +20 ✨',3000)}save()}
function spark(arr){const w=84,h=26,mn=Math.min(...arr),mx=Math.max(...arr),d=mx-mn||1;const pts=arr.map((v,i)=>(i/(arr.length-1||1)*w).toFixed(1)+','+(h-2-(v-mn)/d*(h-4)).toFixed(1)).join(' ');const up=arr[arr.length-1]>=arr[0];return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${up?'#34d399':'#f87171'}" stroke-width="2" points="${pts}"/></svg>`}
EXT.ov.bourse=function(){if(!S.bourse)bNew();const B=S.bourse,eq=bEq(),pl=(eq-100000)/1000,mq=bSim(B.mar)+0,yq=bSim(B.yao);
 let warn='';const tot=eq-B.cash;if(tot>0)for(const s in B.hold){if(B.hold[s].q*bP(s)/tot>.6&&Object.keys(B.hold).length<=2)warn='⚠️ Analyste : presque tout ton argent investi est sur une seule action. Si elle chute, tu perds beaucoup. C’est le risque de concentration.'}
 const sign=n=>(n>=0?'+':'−')+Math.abs(n).toFixed(1)+' %';
 setOv(page('📈 Bourse','Simulation avec argent virtuel · Jour '+B.day,`
 <div class="warn soft">Simulation éducative avec de l’argent virtuel. Ce n’est pas un conseil financier : sur de vrais marchés, on peut perdre de l’argent.</div>
 <div class="kpis"><div><small>Valeur totale</small><b>${fmt(eq)} F</b></div><div><small>Liquidités</small><b>${fmt(B.cash)} F</b></div><div><small>Résultat</small><b class="${pl<0?'neg':'pos'}">${sign(pl)}</b></div></div>
 ${B.news.length?`<div class="mar"><b>📰 Actualité</b><p>${B.news[0].t}</p></div>`:''}${warn?`<div class="mar"><b>🧐 Analyste</b><p>${warn}</p></div>`:''}
 <button class="cta" data-act="bj">▶ Jour suivant</button>
 <h3>Marché</h3><div class="stks">${STK.map(x=>{const a=B.prices[x.s],p=a[a.length-1],pr=a.length>1?a[a.length-2]:p,ch=(p-pr)/pr*100,h=B.hold[x.s];return `<button class="stk" data-act="bstk" data-s="${x.s}"><div><b>${x.n}</b><small>${x.sec}${h?' · '+h.q+' détenues':''}</small></div>${spark(a)}<div class="pr"><b>${fmt(p)} F</b><small class="${ch<0?'neg':'pos'}">${sign(ch)}</small></div></button>`}).join('')}</div>
 <h3>Classement (même départ)</h3><table class="tbl"><tr><td>🧮 Mariam (tout réparti)</td><td>${fmt(mq)} F</td></tr><tr><td>🎲 Yao (tout sur 2 actions)</td><td>${fmt(yq)} F</td></tr><tr class="tt"><td>🙂 Toi</td><td>${fmt(eq)} F</td></tr></table>
 <details class="glos"><summary>🎓 Leçons courtes</summary><p><b>1. Diversifier</b> : ne mets pas tous tes œufs dans le même panier. Répartir limite les dégâts si une entreprise va mal.</p><p><b>2. Risque et rendement</b> : ce qui peut rapporter beaucoup peut aussi faire perdre beaucoup (regarde NovaTech).</p><p><b>3. Intérêts composés</b> : les gains génèrent à leur tour des gains. Le temps est ton meilleur allié.</p><p><b>4. Inflation</b> : les prix montent avec le temps. De l’argent qui dort perd du pouvoir d’achat.</p><p><b>5. Règle d’or</b> : n’investis jamais l’argent dont tu as besoin pour vivre.</p></details>
 <button class="ghost danger" data-act="breset">Recommencer à zéro</button>`))};
function bTradeSheet(s){const B=S.bourse,x=STK.find(z=>z.s===s),p=bP(s),h=B.hold[s],max=Math.floor(B.cash/p);
 sheet(`<h3>${x.n}</h3><p class="sub">${fmt(p)} F l’action · ${h?h.q+' détenues (prix moyen '+fmt(h.avg)+' F)':'aucune détenue'}</p>${spark(B.prices[s])}
 <p class="note">Acheter</p><div class="row2"><button class="ghost" data-act="btr" data-s="${s}" data-q="1" data-m="b">1</button><button class="ghost" data-act="btr" data-s="${s}" data-q="5" data-m="b">5</button><button class="ghost" data-act="btr" data-s="${s}" data-q="${max}" data-m="b">Max (${max})</button></div>
 ${h?`<p class="note">Vendre</p><div class="row2"><button class="ghost" data-act="btr" data-s="${s}" data-q="1" data-m="s">1</button><button class="ghost" data-act="btr" data-s="${s}" data-q="${Math.min(5,h.q)}" data-m="s">5</button><button class="ghost" data-act="btr" data-s="${s}" data-q="${h.q}" data-m="s">Tout (${h.q})</button></div>`:''}`)}
EXT.act.bj=()=>{bDay();EXT.ov.bourse()};
EXT.act.breset=()=>{if(confirm('Recommencer la bourse ?')){S.bourse=null;save();EXT.ov.bourse()}};
EXT.act.bstk=a=>bTradeSheet(a.dataset.s);
EXT.act.btr=a=>{const B=S.bourse,s=a.dataset.s,q=+a.dataset.q,p=bP(s);if(!(q>0))return toast('Quantité nulle');
 if(a.dataset.m==='b'){if(B.cash<q*p)return toast('Pas assez de liquidités');B.cash-=q*p;const h=B.hold[s]||(B.hold[s]={q:0,avg:0});h.avg=(h.avg*h.q+q*p)/(h.q+q);h.q+=q}
 else{const h=B.hold[s];if(!h||h.q<q)return;B.cash+=q*p;h.q-=q;if(!h.q)delete B.hold[s]}
 save();bTradeSheet(s);EXT.ov.bourse()};

/* ================= GUERRE (tactique contre un général) ================= */
const WU=[['inf','🛡️','Infanterie'],['cav','🐎','Cavalerie'],['arc','🏹','Archers']],WN={inf:'infanterie',cav:'cavalerie',arc:'archers'};
const BEAT={inf:'cav',cav:'arc',arc:'inf'};
const TERR={plaine:{n:'Plaine',e:'🌾',m:{inf:1,cav:1.3,arc:1}},foret:{n:'Forêt',e:'🌲',m:{inf:1.15,cav:.7,arc:.9}},colline:{n:'Colline',e:'⛰️',m:{inf:1,cav:.85,arc:1.3}}};
const FORM={ligne:['Ligne','Équilibrée'],coin:['Coin','Frappe fort, flancs fragiles'],embus:['Embuscade','Redoutable en forêt, faible ailleurs'],defense:['Défense','Encaisse, frappe moins']};
const WENEMY=['Capitaine Brou','Général Kassi','Seigneur Zadi','Reine Abla','Seigneur Dagri','Maréchal Tano'];
const wM=(a,b)=>a===b?1:BEAT[a]===b?1.5:BEAT[b]===a?.67:1;
function wNorm(o){const t=(o.inf+o.cav+o.arc)||1;return{inf:o.inf/t,cav:o.cav/t,arc:o.arc/t}}
function wNew(){const W=S.war=S.war||{w:0,l:0,lv:1};const dom=pick(['inf','cav','arc']),c={inf:15,cav:15,arc:15};c[dom]=40+Math.min(20,(W.lv||1)*3)+ri(0,10);
 const hint=Math.random()<.75?dom:pick(['inf','cav','arc']);
 W.cur={enemy:{name:pick(WENEMY),comp:wNorm(c),dom,terrain:pick(['plaine','foret','colline']),hint},my:{inf:34,cav:33,arc:33},form:'ligne'}}
EXT.ov.war=function(){const W=S.war=S.war||{w:0,l:0,lv:1};if(!W.cur)wNew();const c=W.cur,E=c.enemy,t=TERR[E.terrain],sh=wNorm(c.my);
 setOv(page('⚔️ Guerre','Niveau '+(W.lv||1)+' · '+W.w+' victoires · '+W.l+' défaites',`
 <div class="mar"><b>🦉 Stratège (Maître Doumbia)</b><p>Triangle de la guerre : l’<b>infanterie</b> bat la cavalerie, la <b>cavalerie</b> bat les archers, les <b>archers</b> battent l’infanterie. Choisis ton armée selon l’ennemi.</p></div>
 <div class="card2"><b>${E.name}</b> t’attend sur : <b>${t.e} ${t.n}</b><p class="note">🔭 Éclaireurs : « on a surtout vu de la ${WN[E.hint]} » (information pas toujours exacte).</p><p class="note">Le terrain avantage : ${Object.entries(t.m).filter(([k,v])=>v>1).map(([k])=>WN[k]).join(', ')||'personne'}${Object.entries(t.m).some(([k,v])=>v<1)?' · pénalise : '+Object.entries(t.m).filter(([k,v])=>v<1).map(([k])=>WN[k]).join(', '):''}.</p></div>
 <h3>Ton armée</h3>${WU.map(([k,e,n])=>`<div class="rg"><span>${e} ${n} <b id="w_${k}">${Math.round(sh[k]*100)} %</b></span><input type="range" min="0" max="100" value="${c.my[k]}" data-w="${k}"></div>`).join('')}
 <h3>Formation</h3><div class="seg" id="wForm">${Object.entries(FORM).map(([k,v])=>`<button data-act="wform" data-k="${k}" class="${c.form===k?'on':''}">${v[0]}</button>`).join('')}</div><p class="note" id="wFd">${FORM[c.form][1]}</p>
 <button class="cta" data-act="wgo">⚔️ Lancer la bataille</button>
 <p class="note">Duels contre tes amis : disponibles quand la connexion entre amis sera ajoutée.</p>`))};
function wBattle(){const W=S.war,c=W.cur,E=c.enemy,my=wNorm(c.my),tm=TERR[E.terrain].m;
 const fm={ligne:[1,1],coin:[1.15,.9],embus:[E.terrain==='foret'?1.3:.85,1],defense:[.85,1.15]}[c.form],ef=pick([[1,1],[1.15,.9],[.85,1.15]]);
 let mp=0,ep=0;for(const A of ['inf','cav','arc']){let a1=0,a2=0;for(const B of ['inf','cav','arc']){a1+=E.comp[B]*wM(A,B);a2+=my[B]*wM(A,B)}mp+=my[A]*a1*tm[A];ep+=E.comp[A]*a2*tm[A]}
 mp*=fm[0]*rnd(.9,1.1);ep*=ef[0]*(1+.06*((W.lv||1)-1))*rnd(.9,1.1);
 const win=mp>ep,r=mp/(mp+ep),myLeft=Math.round(clamp(win?55+(r-.5)*80:30-(.5-r)*60,5,95)),enLeft=Math.round(clamp(win?30-(r-.5)*60:55+(.5-r)*80,5,95));
 const D=E.dom,C=Object.keys(BEAT).find(k=>BEAT[k]===D);
 const lines=['Terrain : '+TERR[E.terrain].n+'.',my[C]>.34?`Ta ${WN[C]} a écrasé leur ${WN[D]} (${WN[C]} bat ${WN[D]}).`:`Leur ${WN[D]} n’a rencontré que peu de ${WN[C]} : c’était la bonne réponse, tu en avais trop peu.`,win?`Victoire ! ${E.name} bat en retraite.`:`Défaite… ${E.name} tient le terrain.`];
 const tip=`Leur armée était surtout de la ${WN[D]}. La meilleure réponse était la ${WN[C]}.`;
 if(win){W.w++;W.lv=(W.lv||1)+1;addStars(15+5*Math.min(W.lv,10));addXp(15);remember('⚔️','Victoire contre '+E.name+'.')}else{W.l++;addXp(5)}
 W.cur=null;save();
 sheet(`<h3>${win?'🏆 Victoire':'💀 Défaite'}</h3><div class="bars"><div><small>Ton armée</small><i><u style="width:100%" data-to="${myLeft}"></u></i></div><div><small>${E.name}</small><i><u class="en" style="width:100%" data-to="${enLeft}"></u></i></div></div><p>${lines.join('<br>')}</p><div class="mar"><b>🦉 Doumbia</b><p>${tip} ${win?'Tu progresses.':'Une défaite bien comprise vaut une victoire.'}</p></div><button class="cta" data-act="wnext">Nouvelle bataille</button>`);
 setTimeout(()=>{document.querySelectorAll('.bars u').forEach(u=>{u.style.width=u.dataset.to+'%'})},80)}
EXT.act.wform=a=>{const c=S.war.cur;c.form=a.dataset.k;$('#wForm').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===c.form));$('#wFd').textContent=FORM[c.form][1];save()};
EXT.act.wgo=()=>wBattle();
EXT.act.wnext=()=>{closeSheet();EXT.ov.war()};
document.addEventListener('input',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.w;if(!k||!S.war||!S.war.cur)return;S.war.cur.my[k]=+e.target.value;const sh=wNorm(S.war.cur.my);WU.forEach(([q])=>{const el=$('#w_'+q);if(el)el.textContent=Math.round(sh[q]*100)+' %'});save()});

/* ================= VILLAGE ================= */
const VB={farm:{n:'Ferme',e:'🌾',res:'food',rate:20,cost:{wood:30}},wood:{n:'Scierie',e:'🪵',res:'wood',rate:15,cost:{wood:20,stone:5}},mine:{n:'Carrière',e:'⛏️',res:'stone',rate:8,cost:{wood:40,stone:10}},house:{n:'Maisons',e:'🏠',res:null,rate:0,cost:{wood:30,food:20}}};
const RN={food:'🍞 Nourriture',wood:'🪵 Bois',stone:'🪨 Pierre'};
function vNew(){S.village={res:{food:60,wood:60,stone:20},b:{farm:1,wood:1,mine:0,house:1},t:Date.now()}}
function vPend(){const v=S.village,h=Math.min(8,(Date.now()-v.t)/36e5),o={food:0,wood:0,stone:0};for(const k in VB){const b=VB[k];if(b.res)o[b.res]+=Math.floor(b.rate*v.b[k]*h)}return o}
const vCost=(k,lv)=>{const o={};for(const r in VB[k].cost)o[r]=VB[k].cost[r]*(lv+1);return o};
EXT.ov.village=function(){if(!S.village)vNew();const v=S.village,p=vPend(),lv=Object.values(v.b).reduce((a,b)=>a+b,0),pop=v.b.house*6,pros=lv*10+pop;
 setOv(page('🏰 Village','Prospérité '+pros,`<div class="kpis">${Object.keys(RN).map(r=>`<div><small>${RN[r]}</small><b>${v.res[r]}</b></div>`).join('')}</div>
 <p class="sub">👥 Population : ${pop} · Production en attente (max 8 h) : ${Object.keys(p).filter(r=>p[r]).map(r=>RN[r].split(' ')[0]+' '+p[r]).join(' · ')||'rien pour l’instant'}</p>
 <button class="cta" data-act="vcol">📦 Récolter</button><h3>Bâtiments</h3>
 ${Object.entries(VB).map(([k,b])=>{const c=vCost(k,v.b[k]);return `<div class="ctl"><span>${b.e} ${b.n} · niv. ${v.b[k]}<small>${b.res?'+'+b.rate*v.b[k]+' '+RN[b.res].split(' ')[1].toLowerCase()+'/h':'+6 habitants/niv.'}</small></span><button class="ghost sm" data-act="vup" data-k="${k}">Améliorer<br><small>${Object.entries(c).map(([r,n])=>RN[r].split(' ')[0]+n).join(' ')}</small></button></div>`}).join('')}
 <div class="mar"><b>🌸 Awa</b><p>Un village vit quand on revient le voir. Reviens récolter plusieurs fois par jour : la production s’arrête au bout de 8 heures.</p></div>`))};
EXT.act.vcol=()=>{const v=S.village,p=vPend();let t=0;for(const r in p){v.res[r]+=p[r];t+=p[r]}v.t=Date.now();if(t){addXp(2);toast('📦 +'+t+' ressources')}else toast('Rien à récolter pour le moment');save();EXT.ov.village()};
EXT.act.vup=a=>{const v=S.village,k=a.dataset.k,c=vCost(k,v.b[k]);for(const r in c)if(v.res[r]<c[r])return toast('Ressources insuffisantes');
 const p=vPend();for(const r in p)v.res[r]+=p[r];v.t=Date.now();for(const r in c)v.res[r]-=c[r];v.b[k]++;addXp(4);addStars(2);
 const pr=Object.values(v.b).reduce((x,y)=>x+y,0)*10+v.b.house*6;if(pr>=80&&!v.m80){v.m80=1;remember('🏰','Ton village a atteint 80 de prospérité.');addStars(20)}save();EXT.ov.village()};

/* ================= JEUX ================= */
const QZ_BANK=[['Quelle est la capitale de la Côte d’Ivoire ?','Yamoussoukro',['Abidjan','Bouaké','San-Pédro']],['Quel est le plus haut sommet d’Afrique ?','Le Kilimandjaro',['Le mont Kenya','Le Toubkal','Le mont Cameroun']],['Quelle planète est surnommée la planète rouge ?','Mars',['Vénus','Jupiter','Mercure']],['Quelle est la capitale du Sénégal ?','Dakar',['Bamako','Conakry','Banjul']],['Combien de joueurs par équipe sur le terrain au football ?','11',['9','10','12']],['Quel est le symbole chimique de l’or ?','Au',['Or','Ag','Go']],['Quel est le plus grand océan ?','Le Pacifique',['L’Atlantique','L’océan Indien','L’Arctique']],['Combien y a-t-il de continents (modèle courant) ?','7',['5','6','8']],['Quelle est la capitale du Mali ?','Bamako',['Niamey','Ouagadougou','Nouakchott']],['Quel est le plus grand pays d’Afrique par la superficie ?','L’Algérie',['Le Nigéria','L’Éthiopie','L’Égypte']],['Qui a écrit « Le Petit Prince » ?','Antoine de Saint-Exupéry',['Victor Hugo','Molière','Voltaire']],['Quelle est la capitale du Burkina Faso ?','Ouagadougou',['Bobo-Dioulasso','Lomé','Accra']],['Combien de côtés a un hexagone ?','6',['5','7','8']],['Quel fleuve traverse l’Égypte ?','Le Nil',['Le Niger','Le Congo','Le Zambèze']],['En quelle année a eu lieu la première Coupe du monde de football ?','1930',['1950','1920','1966']],['Quelle est la langue la plus parlée au monde en langue maternelle ?','Le mandarin',['L’anglais','L’espagnol','Le français']],['Quelle est la formule chimique de l’eau ?','H2O',['CO2','O2','NaCl']],['Quelle est la capitale du Togo ?','Lomé',['Cotonou','Accra','Kara']]];
const ACTIONS=['Envoie un message gentil à quelqu’un que tu apprécies.','Fais 10 squats ou 10 pompes.','Écris trois choses pour lesquelles tu es reconnaissant.','Chante un bout de ta chanson préférée.','Bois un grand verre d’eau.','Raconte une blague (même mauvaise).','Fais un compliment sincère à quelqu’un aujourd’hui.'];
const TRUTHS=['Quel est ton plus beau souvenir ?','Qu’est-ce qui te fait rire à coup sûr ?','Quel rêve n’as-tu jamais dit à personne ?','Quelle qualité aimerais-tu avoir en plus ?','Qui t’a le plus inspiré dans ta vie ?','Quelle est ta plus grande fierté ?'];
let QZ={q:[],i:0,s:0},RPS={w:0,l:0,n:0},GS={t:0,n:0};
EXT.ov.games=function(){setOv(page('🎮 Jeux','Gagne des ✨ en t’amusant',`<div class="grid g2"><button class="dom" data-act="gm" data-k="quiz"><span>🧠</span><b>Quiz culture</b><small>5 questions</small></button><button class="dom" data-act="gm" data-k="rps"><span>✂️</span><b>Pierre-feuille-ciseaux</b><small>Meilleur des 5</small></button><button class="dom" data-act="gm" data-k="guess"><span>🔢</span><b>Devine le nombre</b><small>1 à 50, 6 essais</small></button><button class="dom" data-act="gm" data-k="aov"><span>🎭</span><b>Action ou vérité</b><small>Version douce</small></button></div>`))};
function quizShow(){if(QZ.i>=5){const g=QZ.s*3+(QZ.s===5?5:0);addStars(g);addXp(QZ.s*2);save();sheet(`<h3>Quiz terminé</h3><p>Score : <b>${QZ.s}/5</b> · +${g} ✨</p><button class="cta" data-act="gm" data-k="quiz">Rejouer</button>`);return}
 const q=QZ.q[QZ.i],opts=[q[1],...q[2]].sort(()=>Math.random()-.5);
 sheet(`<h3>Question ${QZ.i+1}/5</h3><p>${q[0]}</p>${opts.map(o=>`<button data-act="qa" data-a="${esc(o)}">${esc(o)}</button>`).join('')}`)}
EXT.act.qa=a=>{const q=QZ.q[QZ.i],ok=a.dataset.a===q[1];if(ok)QZ.s++;toast(ok?'✅ Bonne réponse !':'❌ C’était : '+q[1],1800);QZ.i++;setTimeout(quizShow,500)};
EXT.act.gm=a=>{const k=a.dataset.k;
 if(k==='quiz'){QZ={q:[...QZ_BANK].sort(()=>Math.random()-.5).slice(0,5),i:0,s:0};quizShow()}
 else if(k==='rps'){RPS={w:0,l:0,n:0};rpsShow()}
 else if(k==='guess'){GS={t:ri(1,50),n:0};guessShow('Je pense à un nombre entre 1 et 50.')}
 else if(k==='aov')aovShow()};
function rpsShow(msg){sheet(`<h3>Pierre-feuille-ciseaux</h3><p class="sub">Manche ${RPS.n+1}/5 · Toi ${RPS.w} – ${RPS.l} Koffi</p><p>${msg||'Koffi : « Tu vas perdre ! 😎 »'}</p><div class="row2"><button class="ghost" data-act="rp" data-c="0">✊</button><button class="ghost" data-act="rp" data-c="1">✋</button><button class="ghost" data-act="rp" data-c="2">✌️</button></div>`)}
EXT.act.rp=a=>{const m=+a.dataset.c,k=ri(0,2),E=['✊','✋','✌️'];let r='Égalité 🤝';if(m!==k){if((m-k+3)%3===1){RPS.w++;r='Manche pour toi ✅'}else{RPS.l++;r='Manche pour Koffi 😎'}}RPS.n++;
 if(RPS.n>=5||RPS.w>=3||RPS.l>=3){const w=RPS.w>RPS.l;if(w){addStars(8);addXp(6)}else addXp(2);save();sheet(`<h3>${w?'🏆 Tu as gagné !':RPS.w===RPS.l?'Égalité':'Koffi gagne 😎'}</h3><p>${RPS.w} – ${RPS.l}${w?' · +8 ✨':''}</p><button class="cta" data-act="gm" data-k="rps">Rejouer</button>`)}else rpsShow('Toi '+E[m]+' · Koffi '+E[k]+' → '+r)};
function guessShow(msg){sheet(`<h3>Devine le nombre</h3><p>${msg}</p><p class="sub">Essais : ${GS.n}/6</p><input id="gIn" type="number" inputmode="numeric" min="1" max="50" placeholder="Ton nombre"><button class="cta" data-act="gg" style="margin-top:10px">Valider</button>`)}
EXT.act.gg=()=>{const v=Math.round(+($('#gIn').value||0));if(!(v>=1&&v<=50))return toast('Entre un nombre de 1 à 50');GS.n++;
 if(v===GS.t){const g=Math.max(2,10-GS.n*1.5)|0;addStars(g);addXp(5);save();sheet(`<h3>🎉 Bravo !</h3><p>C’était ${GS.t}, trouvé en ${GS.n} essai(s). +${g} ✨</p><button class="cta" data-act="gm" data-k="guess">Rejouer</button>`)}
 else if(GS.n>=6)sheet(`<h3>Perdu…</h3><p>Le nombre était ${GS.t}.</p><button class="cta" data-act="gm" data-k="guess">Rejouer</button>`);else guessShow(v<GS.t?'Plus grand ⬆️':'Plus petit ⬇️')};
function aovShow(t){const a=t||pick([...ACTIONS.map(x=>['Action',x]),...TRUTHS.map(x=>['Vérité',x])]);sheet(`<h3>🎭 ${a[0]}</h3><p style="font-size:18px">${a[1]}</p><div class="row2"><button class="ghost" data-act="aovn">Autre</button><button class="cta" data-act="aovd">Fait ✓ (+2 ✨)</button></div>`)}
EXT.act.aovn=()=>aovShow();EXT.act.aovd=()=>{addStars(2);addXp(2);save();toast('+2 ✨');aovShow()};

/* ================= SOUVENIRS ================= */
EXT.ov.album=function(){const A=(S.album||[]).slice().reverse();setOv(page('📸 Souvenirs','Les moments qui comptent',A.length?A.map(m=>`<div class="jn"><small>${new Date(m.ts).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</small><p>${m.emo} ${esc(m.text)}</p></div>`).join(''):'<p class="empty">Pas encore de souvenir. Rencontre quelqu’un, relève un défi, gagne un niveau…</p>'))};

/* ================= ÉVÉNEMENTS DU MONDE ================= */
const EVENTS=[
 {id:'party',t:'🎉 Koffi organise une soirée samedi',d:'Il compte sur toi pour mettre l’ambiance.',ch:[{t:'J’y serai !',aff:{koffi:3},mood:{koffi:1},stars:5,msg:{koffi:'Yesss ! Ça va être chaud 🔥 Tu vas voir !'},mem:'Tu as accepté la soirée de Koffi.'},{t:'Je reste tranquille',msg:{koffi:'Pas de souci, ce sera pour la prochaine fois 😎'}}]},
 {id:'sneakers',t:'👟 Yao te propose des baskets en promo',d:'« Une affaire en or, frère ! » dit-il.',ch:[{t:'Acheter (10 ✨)',cost:10,aff:{yao:3},xp:5,msg:{yao:'Tu as du goût ! Tu vas faire des jaloux 😂'}},{t:'Non merci',aff:{yao:-1},msg:{yao:'T’inquiète, la prochaine fois 😅'}}]},
 {id:'challenge',t:'📒 Mariam te lance un défi',d:'Écrire dans ton journal aujourd’hui.',ch:[{t:'Défi accepté',aff:{mariam:3},xp:10,msg:{mariam:'Bien. La régularité, c’est ce qui construit une vie.'}},{t:'Pas aujourd’hui',aff:{mariam:-1},msg:{mariam:'Je note. Mais ne laisse pas traîner.'}}]},
 {id:'awasad',t:'🌧️ Awa a l’air triste aujourd’hui',d:'Son statut est plus sombre que d’habitude.',ch:[{t:'Lui écrire un mot',aff:{awa:4},mood:{awa:1},msg:{awa:'Merci d’avoir pensé à moi… ça me touche vraiment 🌸'},mem:'Tu as pris des nouvelles d’Awa quand elle n’allait pas bien.'},{t:'Attendre un peu',aff:{awa:-1}}]},
 {id:'riddle',t:'🦉 Maître Doumbia te pose une énigme',d:'« Plus on m’enlève, plus je grandis. Que suis-je ? »',ch:[{t:'Un trou',xp:15,stars:5,aff:{doum:3},msg:{doum:'Bien vu. Un trou, en effet.'}},{t:'Une ombre',aff:{doum:1},msg:{doum:'Presque… mais pense à ce que l’on creuse.'}},{t:'Un nuage',aff:{doum:1},msg:{doum:'Poétique, mais non. On enlève de la terre…'}}]},
 {id:'quarrel',t:'⚽ Koffi et Yao se disputent',d:'À propos d’un match. Ils te demandent de trancher.',ch:[{t:'Koffi a raison',aff:{koffi:2,yao:-1}},{t:'Yao a raison',aff:{yao:2,koffi:-1}},{t:'Calmez-vous : match nul',aff:{koffi:1,yao:1},xp:5,msg:{koffi:'Bon… d’accord 😅',yao:'Ouais, t’as raison, désolé frère.'}}]},
 {id:'stranger',t:'💌 Quelqu’un t’a écrit',d:'Une personne que tu ne connais pas veut faire ta connaissance.',ch:[{t:'Voir son profil',newdate:1},{t:'Ignorer'}]},
 {id:'birthday',partner:1,t:'🎂 C’est l’anniversaire de {p}',d:'Un jour important.',ch:[{t:'Offrir un cadeau (10 ✨)',cost:10,paff:5,pmsg:'Oh… merci, c’est adorable 🥰',mem:'Tu as offert un cadeau pour l’anniversaire de {p}.'},{t:'Un message tendre',paff:3,pmsg:'Tes mots me vont droit au cœur ❤️'},{t:'Oublier',paff:-6,pmood:-1,pmsg:'Tu as oublié… ça me fait de la peine.'}]}];
function evText(s){return s.replace(/\{p\}/g,S.partner&&getDef(S.partner)?getDef(S.partner).name:'')}
function evEnsure(){const today=dayOf();S.ev=S.ev||{day:'',cur:null,last:[]};if(S.ev.day===today)return;S.ev.day=today;
 const ok=EVENTS.filter(e=>(!e.partner||S.partner)&&!(S.ev.last||[]).includes(e.id));const e=ok.length?pick(ok):null;S.ev.cur=e?{id:e.id,done:false,out:''}:null;if(e){S.ev.last=[...(S.ev.last||[]),e.id].slice(-5)}}
function evCard(){const c=S.ev&&S.ev.cur;if(!c)return'';const e=EVENTS.find(x=>x.id===c.id);if(!e)return'';
 if(c.done)return `<div class="ev done">✅ ${esc(evText(e.t))} · <small>${esc(c.out)}</small></div>`;
 return `<div class="ev"><small>📰 Actualité du Cercle</small><b>${esc(evText(e.t))}</b><p>${esc(e.d)}</p><div class="evb">${e.ch.map((h,i)=>`<button data-act="evch" data-i="${i}">${esc(h.t)}</button>`).join('')}</div></div>`}
EXT.act.evch=a=>{const c=S.ev.cur,e=EVENTS.find(x=>x.id===c.id),h=e.ch[+a.dataset.i];if(!h||c.done)return;
 if(h.cost){if(S.me.stars<h.cost)return toast('Il te faut '+h.cost+' ✨');addStars(-h.cost)}
 for(const id in (h.aff||{}))if(S.c[id])S.c[id].aff=clamp(S.c[id].aff+h.aff[id],0,100);
 for(const id in (h.mood||{}))if(S.c[id])S.c[id].mood=clamp(S.c[id].mood+h.mood[id],-3,3);
 if(h.stars)addStars(h.stars);if(h.xp)addXp(h.xp);
 const P=S.partner;if(P&&S.c[P]){if(h.paff)S.c[P].aff=clamp(S.c[P].aff+h.paff,0,100);if(h.pmood)S.c[P].mood=clamp(S.c[P].mood+h.pmood,-3,3);if(h.pmsg)setTimeout(()=>addMsg(P,{f:'them',type:'text',t:h.pmsg}),1200)}
 for(const id in (h.msg||{}))if(S.chats[id])setTimeout(()=>addMsg(id,{f:'them',type:'text',t:h.msg[id]}),1200);
 if(h.mem)remember('📰',evText(h.mem));
 c.done=true;c.out=h.t;if(h.newdate){const g=genChar(S.me.pref);S.chars[g.id]=g;S.deck.unshift(g.id);view.tab='meet';toast('💌 Un nouveau profil t’attend dans Rencontres',3000)}
 save();render()};

/* ================= GROUPE ================= */
const GROUP=['awa','koffi','doum','mariam','yao'];
const BANTER=[[['koffi','Yao, tu as vu le match hier ? 😂'],['yao','Ne m’en parle pas Koffi 😭 l’arbitre était aveugle']],[['mariam','Petit rappel : on met un peu d’argent de côté ce mois-ci.'],['yao','Mariam… laisse-moi respirer 😅']],[['awa','Bonne journée à tous 🌸'],['doum','Que cette journée vous soit légère, mes enfants.']],[['yao','Qui est chaud pour un défi ce soir ?'],['koffi','Moi ! Prépare-toi à perdre 😎']]];
const REL={awa:'Tu es proche de Mariam et tu trouves Koffi drôle mais immature.',koffi:'Yao est ton meilleur ami ; tu taquines Mariam parce qu’elle est trop sérieuse.',doum:'Tu as été le professeur de Mariam ; tu aimes Awa comme ta fille ; Koffi et Yao te font rire.',mariam:'Tu t’entends bien avec Awa ; tu trouves Yao dépensier ; Maître Doumbia était ton professeur.',yao:'Koffi est ton meilleur ami ; Mariam te sermonne sur ton argent ; tu admires Maître Doumbia.'};
function groupSys(){return `Tu écris les messages d’un groupe de discussion d’amis dans l’application Le Cercle (personnages fictifs créés par Samuel). Membres : Awa (chaleureuse, curieuse), Koffi (blagueur, taquin), Maître Doumbia (sage, parle par images), Mariam (rigoureuse, directe, parle d’argent), Yao (enthousiaste, bruyant, aime les baskets et le foot). Koffi et Yao sont meilleurs amis. Écris de 2 à 4 courtes répliques de membres différents, qui peuvent se répondre entre eux et à ${S.me.name}. FORMAT STRICT : une réplique par ligne, "Nom: message". Noms autorisés : Awa, Koffi, Doumbia, Mariam, Yao. Français naturel de messagerie, ton amical, jamais méchant, sans markdown.`}
function groupParse(out){const map={awa:'awa',koffi:'koffi',doumbia:'doum',maitre:'doum',mariam:'mariam',yao:'yao'};const r=[];
 for(const line of out.split('\n')){const m=line.match(/^\s*\**([A-Za-zÀ-ÿ ]{2,20})\**\s*:\s*(.+)$/);if(!m)continue;const k=norm(m[1]).split(' ').pop();const id=map[k]||map[norm(m[1]).split(' ')[0]];if(id)r.push([id,m[2].replace(/\*+/g,'').trim().slice(0,300)])}return r.slice(0,4)}
async function groupReply(text,f){
 let lines=null;
 if(S.set.ai&&aiAvail()&&!(f.crisis||f.abuse)){try{const hist=S.chats.group.slice(-12).map(m=>({role:m.f==='me'?'user':'assistant',content:m.f==='me'?m.t:(getDef(m.by)?getDef(m.by).name:'?')+': '+m.t}));
   lines=groupParse(await aiCall([{role:'system',content:groupSys()},...hist],{max:260}));if(!lines.length)lines=null}catch(e){aiErr(e)}}
 if(!lines){const ids=[...GROUP].sort(()=>Math.random()-.5).slice(0,f.crisis||f.abuse?1:2);lines=ids.map(id=>[id,ruleReply(getDef(id),cst(id),f,null,{name:S.me.name})[0]])}
 for(let i=0;i<lines.length;i++){await sleep(700+Math.min(1500,lines[i][1].length*15));addMsg('group',{f:'them',by:lines[i][0],type:'text',t:lines[i][1]})}}
function groupBanter(){const st=S.c.group;if(!st||!S.chats.group.length||Date.now()-st.last<5*36e5||Math.random()>.7)return;const s=pick(BANTER);s.forEach(([id,t])=>{addMsgSilent('group',{f:'them',by:id,type:'text',t});});st.unread=(st.unread||0)+2}

/* ================= MÉMOIRE ================= */
function quickFacts(text){const out=[];const re=/\b(je travaille|je suis|j[’']habite|je vis|j[’']aime|j[’']adore|je veux|mon rêve|mon projet|mon anniversaire|ma copine|mon frère|ma sœur|mon travail|je rêve)\b[^.!?\n]{3,70}/gi;let m;while((m=re.exec(text))&&out.length<2)out.push(m[0].trim());return out}
function addFacts(id,list){if(!list.length)return;const st=cst(id);st.facts=st.facts||[];S.me.facts=S.me.facts||[];for(const f of list){const k=norm(f);if(!st.facts.some(x=>norm(x)===k))st.facts.push(f);if(!S.me.facts.some(x=>norm(x)===k))S.me.facts.push(f)}st.facts=st.facts.slice(-12);S.me.facts=S.me.facts.slice(-14)}
async function learn(id){if(!(S.set.ai&&aiAvail()))return;try{const u=S.chats[id].filter(m=>m.f==='me'&&m.type==='text').slice(-12).map(m=>m.t).join('\n');if(u.length<30)return;
 const out=await aiCall([{role:'system',content:'Tu extrais des faits durables sur l’utilisateur à partir de ses messages (métier, ville, projets, goûts, dates, proches). Réponds UNIQUEMENT par un tableau JSON de 0 à 5 phrases courtes à la troisième personne, sans rien d’autre.'},{role:'user',content:u}],{temp:.2,max:200,timeout:12000});
 const m=out.match(/\[[\s\S]*\]/);if(!m)return;const arr=JSON.parse(m[0]).filter(x=>typeof x==='string').map(x=>x.slice(0,100));addFacts(id,arr);save()}catch(e){}}

/* ================= VOIX ================= */
function speak(text,def){if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){toast('Voix indisponible sur ce téléphone');return}
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text).replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu,''));u.lang='fr-FR';u.pitch=def&&def.g==='f'?1.2:.85;u.rate=1.02;const v=(speechSynthesis.getVoices()||[]).find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}

/* ================= THÈMES ================= */
const THEMES={violet:['#8b5cf6','#ec4899','#f59e0b'],ocean:['#0ea5e9','#6366f1','#22d3ee'],sunset:['#f97316','#ef4444','#ec4899'],foret:['#10b981','#14b8a6','#a3e635']};
function applyTheme(){const t=THEMES[(S&&S.set&&S.set.theme)||'violet']||THEMES.violet,r=document.documentElement.style;r.setProperty('--vi',t[0]);r.setProperty('--pk',t[1]);r.setProperty('--g','linear-gradient(135deg,'+t[0]+','+t[1]+' 60%,'+t[2]+')')}
const RSHOW={awa:'Proche de Mariam, trouve Koffi drôle',koffi:'Meilleur ami de Yao',doum:'Mentor du groupe, ancien professeur de Mariam',mariam:'Amie d’Awa, ancienne élève de Doumbia',yao:'Meilleur ami de Koffi'};
