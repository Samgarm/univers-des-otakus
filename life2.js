'use strict';
/* ===== Le Cercle — ENTREPRISE PRO (fournisseurs, TVA, employés, crédit clients, concurrents, investisseurs) ===== */
const BT={boutique:{n:'Boutique',e:'🏪',item:'articles',setup:8000,price:1500,uc:850,dem:11,rent:2200,cap:12,spoil:.01},restaurant:{n:'Maquis-restaurant',e:'🍲',item:'repas',setup:12000,price:2500,uc:1100,dem:9,rent:2800,cap:8,spoil:.06},atelier:{n:'Atelier de couture',e:'🧵',item:'tenues',setup:18000,price:9000,uc:4200,dem:3.8,rent:2500,cap:2,spoil:0}};
const SUP=[{k:'gross',n:'Grossiste Diallo',e:'🧺',pm:1,q:60,rel:.8,vat:0,formal:0,min:10,note:'Prix moyen, livraison parfois en retard'},{k:'paysan',n:'Paysan Kouamé',e:'👨‍🌾',pm:.8,q:50,rel:.6,vat:0,formal:0,min:5,note:'Pas cher mais irrégulier'},{k:'import',n:'Importateur Cercle SARL',e:'🏢',pm:1.25,q:90,rel:.96,vat:1,formal:1,min:20,credit:1,note:'Cher, très fiable, facture avec TVA, paiement à 7 jours possible'}];
const ADS=[[0,1],[1500,1.15],[3000,1.35],[6000,1.6]],ADN=['Aucune','Affiches','Réseaux sociaux','Radio + réseaux'];
const B2EV=[{t:'🎉 Fête dans le quartier',dm:1.5},{t:'🌧️ Pluie battante',dm:.6},{t:'💍 Mariage au village',dm:1.8},{t:'🚛 Grève des transporteurs',late:1},{t:'🧾 Contrôle sanitaire',fee:2500},{t:'🦹 Vol dans le stock',loss:.1},{t:'📦 Pénurie au marché de gros',idx:1.25},{t:'🌾 Grosse récolte : prix en baisse',idx:.85}];
const NAMES=['Awa','Koffi','Mariam','Yao','Fanta','Kader','Adjoua','Seydou','Nadège','Moussa','Aïcha','Ismaël','Rose','Ibrahim'];
const CNAMES=['Chez Bamba','Marché Express','Super Kouassi','Le Bon Prix','Mama Services'];
const WK=[1,.9,.9,1,1.15,1.35,1.1];
function b2Equity(b){const sv=b.stock.q*b.stock.uc,rec=b.rec.reduce((a,x)=>a+x.amt,0),sd=b.sd.reduce((a,x)=>a+x.amt,0);return Math.round(b.cash+sv+rec-sd)}
function b2New(t,ap){const l=L(),T=BT[t];if(l.cash<T.setup+ap)return toast('Il faut '+F(T.setup+ap)+' dans ton portefeuille');cash(-(T.setup+ap),'Ouverture : '+T.n);
 S.b2={t,name:T.n+' de '+S.me.name,open:1,cash:ap,stock:{q:0,qual:60,uc:T.uc},price:T.price,emp:[],cands:[],ad:0,rep:30,day:1,sup:'gross',pend:[],rec:[],sd:[],cred:0,formal:0,vatCol:0,vatDed:0,profW:0,arrears:0,idx:1,comps:[{n:pk(CNAMES),price:T.price*1.02,q:60}],inv:[],hist:[],last:null,ev:null};b2Cands();save();toast('🎉 '+T.n+' ouverte !');rr()}
function b2Cands(){const b=S.b2;b.cands=[0,1,2].map(()=>{const s=ri(1,3);return{n:pk(NAMES),skill:s,wage:Math.round((1200+600*s)/10)*10}})}
function b2Cap(b){const l=L(),T=BT[b.t];let f=l.job?.5:1;b.emp.forEach(e=>f+=(.8+.2*e.skill)*(e.mo<30?.7:1));return Math.max(1,Math.round(T.cap*f))}
function b2Day(){const l=L(),b=S.b2,T=BT[b.t],v=vS(),out=[];b.day++;const r={day:b.day,notes:[]};
 b.idx=cl(b.idx*(1+gauss()*.04)+(1-b.idx)*.1,.7,1.6);
 b.comps.forEach(c=>{c.price=cl(c.price*(1+gauss()*.02),T.price*.7,T.price*1.4);c.q=cl(c.q+gauss()*2,30,95)});
 let ev=null,dm=1;if(Math.random()<.25){ev=pk(B2EV);r.notes.push(ev.t);if(ev.dm)dm=ev.dm;if(ev.idx)b.idx=cl(b.idx*ev.idx,.7,1.6)}
 if(Math.random()<.05&&b.comps.length<4){const c={n:pk(CNAMES),price:T.price*rnd(.9,1.1),q:ri(45,80)};b.comps.push(c);r.notes.push('🏁 Nouveau concurrent : '+c.n)}else if(Math.random()<.04&&b.comps.length>1){const c=b.comps.shift();r.notes.push('👋 '+c.n+' a fermé')}
 /* livraisons */
 const late=ev&&ev.late?1:0;b.pend.forEach(p=>{if(late&&!p.l){p.arrive++;p.l=1}});
 const arr=b.pend.filter(p=>p.arrive<=b.day);b.pend=b.pend.filter(p=>p.arrive>b.day);arr.forEach(p=>{const tot=b.stock.q+p.qty;b.stock.qual=Math.round((b.stock.qual*b.stock.q+p.q*p.qty)/tot);b.stock.uc=(b.stock.uc*b.stock.q+p.uc*p.qty)/tot;b.stock.q=tot;r.notes.push('📦 Livraison reçue : '+p.qty+' '+T.item+(p.short?' (partielle)':''))});
 if(ev&&ev.loss){const x=Math.round(b.stock.q*ev.loss);b.stock.q-=x;if(x)r.notes.push('−'+x+' '+T.item+' volés')}
 const sp=Math.round(b.stock.q*T.spoil);if(sp){b.stock.q-=sp;r.spoil=sp}
 /* demande */
 const ref=T.price*b.idx,pf=cl(Math.pow(ref/b.price,1.6),.15,2),qf=.8+.4*(b.stock.qual/100),wk=WK[b.day%7];
 const share=b.comps.reduce((a,c)=>a+.15*((c.price<b.price?1.3:.8)*(c.q/70)),0);
 let D=T.dem*1.6*(.5+b.rep/100)*ADS[b.ad][1]*pf*qf*wk*dm*(1+.03*(v.works.marche||0))*(1+(b.cred/20)*.08)*(b.formal?1.05:1)/(1+share);
 D*=0.85+Math.random()*.3;const want=Math.round(D),cap=b2Cap(b),sold=Math.max(0,Math.min(want,b.stock.q,cap));
 const rev=sold*b.price,cogs=Math.round(sold*b.stock.uc),cs=Math.round(sold*b.cred/100),cashRev=(sold-cs)*b.price;
 b.stock.q-=sold;if(cs)b.rec.push({amt:cs*b.price,due:b.day+7,risk:cl(.15-b.rep/1000,.04,.2)});
 let ex=0,wages=0;
 b.emp.forEach(e=>wages+=e.wage);const rent=Math.round(T.rent*v.rentMul*(b.day<=15?0:.6)),ad=ADS[b.ad][0];
 b.cash+=cashRev;
 /* créances */
 let bad=0,rcv=0;b.rec=b.rec.filter(x=>{if(x.due>b.day)return true;if(Math.random()<x.risk){bad+=x.amt}else{rcv+=x.amt;b.cash+=x.amt}return false});
 if(rcv)r.notes.push('💳 Clients à crédit qui paient : +'+F(rcv));if(bad)r.notes.push('❌ Impayés de clients : −'+F(bad));
 /* charges */
 const pay=(a,w)=>{if(b.cash>=a){b.cash-=a;return 0}const p=Math.max(0,b.cash);b.cash-=p;return a-p};
 const uw=pay(wages,'w');if(uw){b.emp.forEach(e=>{e.mo-=20});r.notes.push('😠 Salaires impayés : '+F(uw))}else b.emp.forEach(e=>{e.mo=cl(e.mo+3,0,100)});
 b.emp=b.emp.filter(e=>{if(e.mo<10){r.notes.push('🚪 '+e.n+' a démissionné');return false}return true});
 const ur=pay(rent,'r');b.arrears+=ur;pay(ad,'a');
 if(ur)r.notes.push('🏚️ Loyer impayé : '+F(ur));else if(b.arrears&&b.cash>b.arrears){b.cash-=b.arrears;b.arrears=0}
 if(ev&&ev.fee&&b.t==='restaurant'){pay(ev.fee);ex+=ev.fee}
 if(!b.formal&&b.day>20&&Math.random()<.02){const f=Math.max(2000,Math.round(Math.max(b.cash,0)*.12));pay(f);ex+=f;r.notes.push('👮 Contrôle : entreprise non déclarée, amende '+F(f)+'. Formalise-toi !')}
 /* réputation */
 if(want>b.stock.q+sold&&sold<want){b.rep-=2;r.notes.push('😕 Rupture de stock : clients perdus')}
 else if(sold&&b.stock.qual>=60&&b.price<=ref*1.1)b.rep+=.8;if(b.stock.qual<45&&sold)b.rep-=1.5;if(b.price>ref*1.35)b.rep-=.8;if(b.emp.some(e=>e.mo<30))b.rep-=.5;b.rep=cl(Math.round(b.rep*10)/10,0,100);
 /* TVA */
 if(b.formal)b.vatCol+=rev*18/118;
 let profit=rev-cogs-wages-rent-ad-ex-bad-(r.spoil||0)*b.stock.uc;b.profW+=profit;
 if(b.day%7===0){if(b.formal){const vd=Math.max(0,Math.round(b.vatCol-b.vatDed)),tx=Math.round(Math.max(0,b.profW)*.05),tot=vd+tx;let up=pay(tot);if(up){const pen=Math.round(up*.1);b.sd.push({amt:up+pen,due:b.day+3,tax:1});b.rep-=5;r.notes.push('⚠️ Impôts non payés : pénalité '+F(pen))}if(tot)r.notes.push('🏛️ Déclaration : TVA '+F(vd)+' + impôt '+F(tx));vPay(tx);}
  b.vatCol=0;b.vatDed=0;b.profW=0}
 b.sd=b.sd.filter(s=>{if(s.due>b.day||b.cash<s.amt)return s.due>b.day||(s.amt=Math.round(s.amt*1.05),s.due=b.day+2,l.rep=cl(l.rep-1,0,100),true);b.cash-=s.amt;r.notes.push('🧾 Dette payée : '+F(s.amt));return false});
 /* dividendes */
 if(profit>0&&b.inv.length&&FR&&FR.user&&typeof sendMoney==='function')b.inv.forEach(i=>{const d=Math.round(profit*i.pct*.7);if(d>0&&b.cash>=d){b.cash-=d;sendMoney(null,d,'div','Dividende '+b.name,i.uid,i.name).catch(()=>{b.cash+=d});r.notes.push('🤝 Dividende à '+i.name+' : '+F(d))}});
 if(b.day%3===0)b2Cands();
 Object.assign(r,{want,sold,rev,cogs,exp:wages+rent+ad+ex,profit:Math.round(profit),stock:b.stock.q});
 b.hist.push({day:b.day,rev,profit:Math.round(profit)});if(b.hist.length>14)b.hist.shift();b.last=r;
 if(b.arrears>T.rent*v.rentMul*25||b.cash<-200000){out.push('💥 Ton entreprise a fait faillite (loyers impayés). Le local est saisi.');l.rep=cl(l.rep-15,0,100);S.b2=null;return out}
 out.push('🏭 '+b.name+' : '+sold+' vendus, bénéfice '+(profit<0?'−':'+')+F(Math.abs(profit)));if(b.cash<0)b.cash=0;
 return out}
function b2order(k,qty){const b=S.b2,T=BT[b.t],s=SUP.find(x=>x.k===b.sup);if(qty<s.min)return toast('Minimum '+s.min+' chez ce fournisseur');if(s.formal&&!b.formal)return toast('Réservé aux entreprises formelles');
 const unit=Math.round(T.uc*s.pm*b.idx*dp()),tot=unit*qty,credit=k==='credit';if(credit&&!(s.credit&&b.formal))return toast('Crédit fournisseur : entreprise formelle + Importateur');
 if(!credit&&b.cash<tot)return toast('Pas assez dans la caisse ('+F(tot)+' nécessaires)');
 if(credit){if(b.sd.reduce((a,x)=>a+x.amt,0)+tot>60000)return toast('Plafond de dette fournisseur : 60 000 F');b.sd.push({amt:tot,due:b.day+7})}else b.cash-=tot;
 if(s.vat&&b.formal)b.vatDed+=tot*18/118;
 const r=Math.random();let q=qty,arrive=b.day+1,short=0;if(r>=s.rel){if(r<s.rel+(1-s.rel)/2)arrive++;else{q=Math.round(qty*.7);short=1}}
 b.pend.push({qty:q,q:s.q,uc:unit,arrive,short});save();rr();toast('📦 Commande passée ('+F(tot)+')'+(arrive>b.day+1?' — livraison retardée':'')+(short?' — livraison partielle':''))}
const B2S=[['main','📊 Bilan'],['stock','📦 Stock'],['team','👥 Équipe'],['fin','💶 Finances'],['mkt','🛍️ Marché']];
EXT.ov.biz2=function(v){const l=L(),b=S.b2;
 if(!b){setOv(page('🏭 Entreprise','Crée ton activité',`<p class="note">Ta fortune : ${F(l.cash)} dans ton portefeuille. Tu choisis une activité et un <b>apport</b> pour la caisse. Fournisseurs, employés, TVA, crédit clients, concurrents et investisseurs sont inclus.</p>${Object.entries(BT).map(([k,t])=>`<div class="card2"><b>${t.e} ${t.n}</b><p class="note">Installation ${F(t.setup)} · prix conseillé ${F(t.price)} · loyer ${F(t.rent)}/j</p><div class="row2">${[10000,20000].map(a=>`<button class="ghost" data-act="L" data-k="b2new" data-t="${k}" data-v="${a}">Ouvrir avec ${F(a)} d’apport</button>`).join('')}</div></div>`).join('')}`));return}
 const T=BT[b.t],s=v.s||'main',ref=Math.round(T.price*b.idx),l2=b.last;
 const tabs=`<div class="row2" style="flex-wrap:wrap">${B2S.map(([k,n])=>`<button class="${s===k?'cta':'ghost'}" data-act="L" data-k="b2s" data-v="${k}" style="padding:8px">${n}</button>`).join('')}</div>`;let body='';
 if(s==='main')body=`<div class="kpis"><div><small>Caisse</small><b>${F(b.cash)}</b></div><div><small>Stock</small><b>${b.stock.q}</b></div><div><small>Réputation</small><b>${Math.round(b.rep)}</b></div></div>
 <div class="ctl"><span>Prix de vente<br><small>Marché : ~${F(ref)}</small></span><div><button data-act="L" data-k="pr" data-v="-100">−100</button><b>${F(b.price)}</b><button data-act="L" data-k="pr" data-v="100">+100</button></div></div>
 <div class="ctl"><span>Publicité</span><div><button data-act="L" data-k="ad">${ADN[b.ad]} (${F(ADS[b.ad][0])}/j) ↻</button></div></div>
 <div class="ctl"><span>Vente à crédit</span><div><button data-act="L" data-k="cred">${b.cred} % des ventes ↻</button></div></div>
 ${l.job?`<p class="note">⏱️ Tu as un métier : tu ne peux t’occuper de la boutique qu’à mi-temps, et ton salaire de métier est réduit de moitié.</p>`:''}
 <p class="note">🏁 Concurrents : ${b.comps.map(c=>`${esc(c.n)} (${F(Math.round(c.price))}, qualité ${Math.round(c.q)})`).join(' · ')}</p>
 <p class="note">Capacité : ${b2Cap(b)} ventes/jour · Statut : <b>${b.formal?'formel (TVA 18 %, impôt 5 %)':'informel (risque de contrôle)'}</b></p>
 <p class="note">🌙 Les journées passent avec « Finir la journée » dans <b>Ma vie</b>.</p>
 ${l2?`<h3>Bilan du jour ${l2.day-1}</h3><table class="tbl"><tr><td>Clients voulant acheter</td><td>${l2.want}</td></tr><tr><td>Ventes</td><td>${l2.sold}</td></tr><tr><td>Chiffre d’affaires</td><td>${F(l2.rev)}</td></tr><tr><td>Coût des produits</td><td>−${F(l2.cogs)}</td></tr><tr><td>Charges (loyer, salaires, pub…)</td><td>−${F(l2.exp)}</td></tr><tr class="tt"><td>Bénéfice</td><td class="${l2.profit<0?'neg':'pos'}">${l2.profit<0?'−':'+'}${F(Math.abs(l2.profit))}</td></tr></table>${l2.notes.map(n=>`<p class="note">${n}</p>`).join('')}`:''}
 <p class="note">Évolution : ${b.hist.map(h=>h.profit<0?'🟥':'🟩').join('')||'—'}</p>`;
 if(s==='stock'){const sp=SUP.find(x=>x.k===b.sup);body=`<p class="note">Stock : <b>${b.stock.q} ${T.item}</b> · qualité ${b.stock.qual}/100 · coût moyen ${F(Math.round(b.stock.uc))}</p>
 <h3>Fournisseur</h3>${SUP.map(x=>`<button class="dom wide" data-act="L" data-k="sup" data-v="${x.k}" style="${b.sup===x.k?'outline:2px solid var(--vi)':''}"><span>${x.e}</span><b>${x.n}</b><small>${x.note} · qualité ${x.q} · fiabilité ${Math.round(x.rel*100)} %${x.formal?' · formel':''}</small></button>`).join('')}
 <p class="note">Prix unitaire aujourd’hui chez ${sp.n} : <b>${F(Math.round(T.uc*sp.pm*b.idx*dp()))}</b> (min. ${sp.min})</p>
 <div class="row2">${[10,25,50].map(q=>`<button class="ghost" data-act="L" data-k="ord" data-v="${q}">Commander ${q}</button>`).join('')}</div>
 ${sp.credit?`<div class="row2">${[20,50].map(q=>`<button class="ghost" data-act="L" data-k="ordc" data-v="${q}">${q} à crédit (7 j)</button>`).join('')}</div>`:''}
 ${b.pend.length?`<h3>En route</h3>${b.pend.map(p=>`<p class="note">📦 ${p.qty} ${T.item} — jour ${p.arrive}</p>`).join('')}`:''}`}
 if(s==='team')body=`<h3>Employés (${b.emp.length}/5)</h3>${b.emp.map((e,i)=>`<div class="ctl"><span>${esc(e.n)} · niv. ${e.skill}<br><small>${F(e.wage)}/j · moral ${Math.round(e.mo)}</small></span><div><button data-act="L" data-k="raise" data-v="${i}">+10 %</button><button data-act="L" data-k="train" data-v="${i}" ${e.skill>=3?'disabled':''}>Former 5 000</button><button data-act="L" data-k="fire" data-v="${i}">✕</button></div></div>`).join('')||'<p class="note">Aucun employé : tu travailles seul·e.</p>'}<h3>Candidats</h3>${b.cands.map((c,i)=>`<div class="ctl"><span>${esc(c.n)} · niv. ${c.skill}<br><small>${F(c.wage)}/j</small></span><div><button data-act="L" data-k="hire" data-v="${i}" ${b.emp.length>=5?'disabled':''}>Embaucher</button></div></div>`).join('')}<p class="note">Un employé non payé perd le moral, puis démissionne. Plus le niveau est haut, plus il vend.</p>`;
 if(s==='fin'){const vat=Math.round(b.vatCol-b.vatDed);body=`<div class="kpis"><div><small>Valeur</small><b>${F(b2Equity(b))}</b></div><div><small>TVA à payer</small><b>${F(Math.max(0,vat))}</b></div><div><small>Dettes</small><b>${F(b.sd.reduce((a,x)=>a+x.amt,0))}</b></div></div>
 <div class="row2"><button class="ghost" data-act="L" data-k="dep2" data-v="5000">+5 000 en caisse</button><button class="ghost" data-act="L" data-k="wd2" data-v="5000">Retirer 5 000</button></div><div class="row2"><button class="ghost" data-act="L" data-k="dep2" data-v="20000">+20 000</button><button class="ghost" data-act="L" data-k="wd2" data-v="20000">Retirer 20 000</button></div>
 ${b.formal?'':`<button class="cta" data-act="L" data-k="formal">📜 Formaliser l’entreprise (15 000 F)</button><p class="note">Formel = TVA 18 % + impôt 5 % du bénéfice, mais : fournisseur Importateur, crédit fournisseur et investisseurs accessibles, plus de contrôles.</p>`}
 <h3>Clients qui te doivent</h3>${b.rec.map(x=>`<p class="note">${F(x.amt)} — échéance jour ${x.due}</p>`).join('')||'<p class="note">Aucun.</p>'}
 <h3>Dettes</h3>${b.sd.map(x=>`<p class="note">${F(x.amt)} — jour ${x.due}${x.tax?' (impôts)':''}</p>`).join('')||'<p class="note">Aucune.</p>'}
 <h3>Investisseurs</h3>${b.inv.map(i=>`<p class="note">🤝 ${esc(i.name)} : ${(i.pct*100).toFixed(1)} % · mis ${F(i.amt)}</p>`).join('')||`<p class="note">${b.formal?'Un ami peut investir via son Portefeuille (ton numéro). Il reçoit 70 % de sa part des bénéfices.':'Il faut formaliser l’entreprise.'}</p>`}
 <button class="ghost danger" data-act="L" data-k="b2close">Fermer l’entreprise (vendre le stock à 50 %)</button>`}
 if(s==='mkt')body=typeof mktHTML==='function'?mktHTML():'<p class="note">Marché indisponible.</p>';
 setOv(page(T.e+' '+esc(b.name),'Jour '+b.day+' · valeur '+F(b2Equity(b)),tabs+body))};
function b2act(k,a){const l=L(),b=S.b2,v=a.dataset.v;
 switch(k){case 'b2new':b2New(a.dataset.t,+v);return 1;case 'b2s':view.ov.s=v;return 2;
 case 'pr':b.price=Math.max(100,b.price+ +v);return 1;case 'ad':b.ad=(b.ad+1)%4;return 1;case 'cred':b.cred=(b.cred+20)%60;return 1;
 case 'sup':if(SUP.find(x=>x.k===v).formal&&!b.formal)return toast('Réservé aux entreprises formelles'),0;b.sup=v;return 1;
 case 'ord':b2order('cash',+v);return 0;case 'ordc':b2order('credit',+v);return 0;
 case 'hire':{const c=b.cands[+v];b.emp.push({n:c.n,skill:c.skill,wage:c.wage,mo:70});b.cands.splice(+v,1);return 1}
 case 'fire':b.emp.splice(+v,1);return 1;case 'raise':{const e=b.emp[+v];e.wage=Math.round(e.wage*1.1/10)*10;e.mo=cl(e.mo+15,0,100);return 1}
 case 'train':{const e=b.emp[+v];if(b.cash<5000)return toast('Caisse insuffisante'),0;b.cash-=5000;e.skill++;e.mo=cl(e.mo+5,0,100);return 1}
 case 'dep2':if(l.cash<+v)return toast('Portefeuille insuffisant'),0;cash(-v,'Apport en caisse');b.cash+= +v;return 1;
 case 'wd2':if(b.cash<+v)return toast('Caisse insuffisante'),0;b.cash-= +v;cash(+v,'Retrait de caisse');return 1;
 case 'formal':if(b.cash+l.cash<15000)return toast('Il faut 15 000 F'),0;if(b.cash>=15000)b.cash-=15000;else cash(-15000,'Formalisation');b.formal=1;toast('📜 Entreprise formalisée');return 1;
 case 'b2close':if(!confirm('Fermer l’entreprise ?'))return 0;cash(Math.round(Math.max(0,b.cash)+b.stock.q*b.stock.uc*.5-b.sd.reduce((a,x)=>a+x.amt,0)),'Fermeture entreprise');S.b2=null;return 1}
 return 0}
