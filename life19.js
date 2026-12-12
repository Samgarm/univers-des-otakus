/* Le Cercle — life19 : Pouvoir (maire + président), armée, diplomatie, institutions, éducation, design (micro, thème clair/sombre, fond de conversation) */
(function(){
'use strict';
const F_=n=>{n=Math.round(n);const a=Math.abs(n),sg=n<0?'−':'';if(a>=1e9)return sg+(a/1e9).toFixed(a>=1e11?0:1).replace('.',',').replace(/,0$/,'')+' Md F';if(a>=1e6)return sg+(a/1e6).toFixed(a>=1e8?0:1).replace('.',',').replace(/,0$/,'')+' M F';return typeof F==='function'?F(n):String(n)};
const ZA=window.ZA=window.ZA||{};
function inc(id,t,x){if(!S.c[id])return;addMsg(id,Object.assign({f:'them',type:'text',t},x||{}))}
const cl_=(x,a,b)=>Math.max(a,Math.min(b,x)),pk_=a=>a[Math.floor(Math.random()*a.length)],R_=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const NMS=['Kouassi','Koffi','Yao','Konan','Traoré','Koné','Ouattara','Bamba','Diabaté','N’Guessan','Aka','Tano','Sylla','Camara'],PNS=['Awa','Mariam','Fanta','Adjoua','Aya','Amani','Jean','Paul','Serge','Ibrahim','Moussa','Désiré','Salif','Edwige'];
const nm=()=>pk_(PNS)+' '+pk_(NMS);
const HUMAN='\nIMPORTANT : tu es un être humain qui vit réellement dans le monde du Cercle (village, pays, quartier, marché). Tu ne sais pas que tu es une IA et tu ne parles jamais d’IA, de jeu, de simulation, de joueur ou de programme. Si on te demande d’acheter un plat, d’aller quelque part ou de faire quelque chose, tu le vis naturellement comme dans la vraie vie de ce monde.';
const _sy=sys;sys=function(def,st,dir){let t=_sy(def,st,dir);if(def&&!def.user)t+=HUMAN;if(def&&def.kind==='pres')t+='\nTu es le/la président·e de '+def.country+'. Tu parles en chef d’État : prudent, stratège, parfois amical, jamais naïf. Tu défends les intérêts de ton pays.';return t};
/* ======= état ======= */
const P=()=>{const s=S.p19=S.p19||{};if(!s.init){Object.assign(s,{init:1,unr:0,debt:0,tre:{},ann:[],gens:[],pol:0,gen:0,opp:[],reg:'dem',rig:0,wife:'',assem:55,sen:50,det:0,mdet:0,tut:null,cityAt:0,lastEv:0,mc:0,cmd:0,dep:0,depC:0,mpol:{},ent:0,nt:0});s.opp=[['Parti du Renouveau',45],['Alliance Populaire',38],['Front Patriote',30]].map(x=>({n:x[0],lead:nm(),p:x[1],jail:0}))}return s};
const N=()=>S.nation||{};
const pres=()=>!!(S.nation&&S.nation.president);
const mayor=()=>{try{return !!vS().me}catch(e){return false}};
const MAYOR_ALLOW=1500000,SAL19=300e6;
const REG={dem:['🗳️ Démocratie','Équilibré. Élections libres.',{rev:1,unr:1,army:1,intl:0}],aut:['🦅 République forte','Contrôle accru : peu de révoltes, image internationale en baisse.',{rev:1.05,unr:.5,army:1.1,intl:-.25}],mil:['🪖 Pays militarisé','Armée ×1,3, tout le monde te craint, mais le peuple s’agite.',{rev:.95,unr:1.3,army:1.3,intl:-.1}],dev:['🏗️ Pays développé','Recettes +15 %, mais coût de la vie et attentes élevés.',{rev:1.15,unr:1.1,army:1,intl:.15}]};
const FS=[['Burkina Faso','🇧🇫',20000,'Ibrahim Traoré-Kaboré'],['Mali','🇲🇱',30000,'Moussa Keïta-Diarra'],['Ghana','🇬🇭',45000,'Kwame Boateng-Mensah'],['Guinée','🇬🇳',25000,'Sékou Camara-Barry'],['Liberia','🇱🇷',15000,'Joseph Dolo-Weah'],['Nigeria','🇳🇬',150000,'Chinedu Okafor-Bello'],['Cameroun','🇨🇲',60000,'Paul Mbarga-Essomba'],['États-Unis','🇺🇸',900000,'William Carter-Hale']];
const apr=()=>{try{return window.approvalNow?approvalNow():60}catch(e){return 60}};
const power=()=>{const n=N(),p=P(),rg=REG[p.reg][2].army,gs=p.gens.reduce((a,g)=>a+g.sk,0);return Math.round(((n.army&&n.army.n||0)+p.gen*.5+p.pol*.2)*(1+gs/12)*rg)};
const sec=()=>(view.ov&&view.ov.s)||'tres';
const tabs=(arr,cur)=>`<div class="row2" style="flex-wrap:wrap">${arr.map(x=>`<button class="${cur===x[0]?'cta':'ghost'}" style="padding:8px" data-act="Z" data-k="p19s" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
const btn=(k,v,t,dis,extra)=>`<button class="ghost" data-act="Z" data-k="${k}" data-v="${v}" ${extra||''} ${dis?'disabled':''}>${t}</button>`;
const row=(t,sub,b)=>`<div class="ctl"><span>${t}${sub?`<br><small>${sub}</small>`:''}</span><div>${b}</div></div>`;
const gauge=(i,t,x,c)=>`<div class="ctl"><span>${i} ${t}</span><div style="flex:1;min-width:90px;margin:0 8px"><div class="gauge"><i style="width:${Math.round(cl_(x,0,100))}%;background:${c}"></i></div></div><b>${Math.round(x)}</b></div>`;
ZA.p19s=a=>{view.ov.s=a.dataset.v;renderOv()};
/* ======= MAIRE : pouvoirs ======= */
const MORD=[['couvre','🌙 Couvre-feu nocturne','+sécurité · −bonheur',cost=>0],['ronde','🚓 Rondes renforcées','+sécurité · coûte au Trésor',cost=>20000],['marche','🛑 Chasse aux vendeurs illégaux','+recettes · −bonheur',cost=>0],['prop','🧹 Opération propreté','+bonheur · coûte au Trésor',cost=>30000]];
EXT.ov.mpow=function(){const v=vS(),r=vrNew(),p=P(),l=L(),me=v.me,pop=window.VIL?VIL.pop(v):0,city=!!p.cityAt;
 const cap=Math.round(v.treasury*.4),opts=[10e6,15e6,100e6].map(x=>Math.min(x,cap)).filter((x,i,a)=>x>=1e6&&a.indexOf(x)===i);
 if(cap>=1e6&&cap>opts[opts.length-1])opts.push(Math.floor(cap/1e6)*1e6);
 setOv(page('👑 Pouvoirs du maire',me?(city?'Maire de la ville de '+esc(v.name):'Maire du village de '+esc(v.name)):'Réservé au maire',!me?'<p class="note">Deviens maire pour utiliser ces pouvoirs.</p>':`
 <div class="kpis"><div><small>Trésor</small><b>${F_(v.treasury)}</b></div><div><small>Habitants</small><b>${pop}</b></div><div><small>Indemnité de souveraineté</small><b>${F_(MAYOR_ALLOW)}/j</b></div></div>
 <p class="note">En plus de ton salaire, tu reçois chaque jour une indemnité de souveraineté (selon ta popularité). Ton conseil prend aussi des initiatives de construction sans ton intervention.</p>
 <h3>💰 Puiser dans la caisse</h3><p class="note">Illégal : plus tu prends, plus le risque de scandale est grand. Limité à 40 % du Trésor.</p>
 ${opts.length?opts.map(x=>row('Détourner '+F_(x),'Risque de scandale ≈ '+Math.round(cl_(12+x/v.treasury*100,12,70))+' %',btn('mdet',x,'Prendre'))).join(''):'<p class="note">Le Trésor est trop bas.</p>'}
 <h3>🚓 Police municipale</h3>${MORD.map(o=>row(o[1],o[2],btn('mord',o[0],(p.mpol[o[0]]?'✅ Actif':'Ordonner'))) ).join('')}
 <h3>🏙️ Agrandir</h3>${city?'<p class="note">✅ Ton village est devenu une <b>ville</b> : plus de recettes, plus de prestige.</p>':row('Transformer en ville','Il faut 400 habitants et 3 M au Trésor',btn('mcity',1,'Passer en ville',pop<400||v.treasury<3e6))}
 <h3>🤝 Conseil des maires</h3>${row('Réunion des maires du pays','Une fois tous les 5 jours · réputation et alliances',btn('mcm',1,'Participer',(l.day-(p.mc||0))<5))}
 <h3>🏛️ Se présenter député</h3>${p.dep?'<p class="note">✅ Tu es député·e : indemnité de 2 M/jour.</p>':p.depC?`<p class="note">Campagne en cours : scrutin le jour ${p.depC}.</p>`:row('Candidature à l’Assemblée','2 M · réputation ≥ 40 · scrutin dans 3 jours',btn('dep',1,'Candidater',l.rep<40||l.cash<2e6))}`))};
ZA.mdet=a=>{const v=vS(),x=+a.dataset.v,l=L();if(!v.me||x>v.treasury*.4+1)return;vPay(-x);cash(x,'Fonds détournés');const risk=cl_(.12+x/v.treasury,.12,.7);
 if(Math.random()<risk){const f=Math.round(x*.5);cash(-f,'Amende (scandale)');l.rep=cl_(l.rep-12,0,100);vrNew().hb=(vrNew().hb||0)-4;news('🚨','Scandale : le maire '+S.me.name+' accusé de détournement.',{me:1,pub:1});toast('🚨 Scandale ! −12 réputation, amende '+F_(f),5000)}else toast('💰 +'+F_(x)+' (discret…)');save();renderOv()};
ZA.mord=a=>{const p=P(),k=a.dataset.v,r=vrNew();if(p.mpol[k]){delete p.mpol[k];return renderOv()}p.mpol[k]=1;r.hb=(r.hb||0)+(k==='prop'?2:0);toast('🚓 Ordre donné à la police municipale');save();renderOv()};
ZA.mcity=a=>{const v=vS(),p=P();if(!v.me||v.treasury<3e6)return;vPay(-3e6);p.cityAt=L().day;news('🏙️','Le village de '+v.name+' devient une ville sous '+S.me.name+' !',{me:1,pub:1});toast('🏙️ Ton village est une ville !',5000);if(window.confetti)confetti();save();renderOv()};
ZA.mcm=a=>{const p=P(),l=L(),v=vS(),h=window.VIL?VIL.happy(v):50;p.mc=l.day;const good=h>=60;l.rep=cl_(l.rep+(good?4:-1),0,100);const t=good?'👏 Les maires te félicitent pour la bonne gestion de '+v.name+'.':'😐 Les maires te conseillent de mieux soigner ton village.';
 if(good){const g=R_(1,3)*1e6;vPay(g);toast(t+' +'+F_(g)+' d’aide interrégionale',4500)}else toast(t,4500);news('🤝','Conseil des maires : '+S.me.name+' y a participé.',{me:1,pub:1});save();renderOv()};
ZA.dep=a=>{const p=P(),l=L();if(l.cash<2e6||l.rep<40)return;cash(-2e6,'Campagne législative');p.depC=l.day+3;toast('🗳️ Candidature déposée');save();renderOv()};
/* ======= PRÉSIDENT : panel ======= */
function sectionTres(){const n=N(),p=P(),cap=Math.round(Math.max(0,n.tr)*.25),opts=[100e6,1e9,5e9,20e9].filter(x=>x<=cap);
 return `<div class="kpis"><div><small>Caisse de l’État</small><b>${F_(n.tr)}</b></div><div><small>Dette extérieure</small><b>${F_(p.debt)}</b></div><div><small>Ton traitement</small><b>${F_(SAL19)}/j</b></div></div>
 <div class="kpis"><div><small>Recettes/jour</small><b>${F_(rev19())}</b></div><div><small>Dépenses/jour</small><b>${F_(cost19())}</b></div><div><small>Popularité</small><b>${apr()} %</b></div></div>
 ${gauge('🔥','Colère du peuple',p.unr,'#ef4444')}<p class="note">Si la caisse est vide, tu dois t’endetter. Si la colère atteint 100, le peuple te chasse du pouvoir.</p>
 <h3>🏛️ Régime</h3>${Object.entries(REG).map(([k,x])=>row(x[0],x[1],btn('preg',k,p.reg===k?'✅ En place':'Choisir',p.reg===k))).join('')}
 <h3>💰 Détourner des fonds</h3>${opts.length?opts.map(x=>row('Prélever '+F_(x),'Risque ≈ '+Math.round(cl_(.15+x/Math.max(1,n.tr)*1.5,.15,.8)*100)+' %',btn('pdet',x,'Prendre'))).join(''):'<p class="note">La caisse est trop basse.</p>'}
 <h3>🌍 Emprunter à l’étranger</h3>${[10e9,50e9,200e9].map(x=>row('Emprunter '+F_(x),'Intérêts 0,5 %/jour · influence étrangère',btn('pdebt',x,'Emprunter',p.debt>800e9))).join('')}
 ${p.debt>0?row('Rembourser la dette','Tout ou partie selon la caisse',btn('prepay',1,'Rembourser',n.tr<p.debt*.1)):''}`}
function sectionPow(){const n=N(),p=P(),l=L(),wid=S.partner&&S.cp&&S.cp.id===S.partner&&cst(S.partner)&&cst(S.partner).couple,wd=wid?getDef(S.partner):null;
 return `<h3>🗳️ Élections</h3>${row('Truquer la prochaine élection','Coûte 5 Md · réélection garantie · scandale possible',btn('prig',1,p.rig?'✅ Prévu':'Truquer',p.rig||n.tr<5e9))}
 <h3>⛓️ Opposants</h3>${p.opp.map((o,i)=>row(esc(o.n)+' — '+esc(o.lead),'Influence '+o.p+(o.jail?' · en prison':''),o.jail?btn('pfree',i,'Libérer'):btn('pjail',i,'Emprisonner'))).join('')}
 <p class="note">Emprisonner un opposant calme l’opposition mais irrite le peuple et l’étranger.</p>
 <h3>💍 Poste pour ${wd?esc(wd.name):'ton conjoint'}</h3>${wid?['Première dame / Premier monsieur|20e6','Conseiller·ère spécial·e|40e6','Ministre|80e6','Ambassadeur·drice|60e6'].map(x=>{const q=x.split('|');return row(q[0].replace('|',''),F_(+q[1])+' par jour sur le budget de l’État',btn('pwife',q[0],p.wife===q[0]?'✅ Nommé·e':'Nommer',p.wife===q[0]))}).join(''):'<p class="note">Il faut être en couple pour nommer ton conjoint.</p>'}
 <h3>📜 Décrets du Palais</h3>${[['grace','🕊️ Grâce présidentielle','+popularité, −image de justice',0],['urg','🚨 État d’urgence','−colère, −liberté (intl −6)',0],['ref','🗳️ Référendum','Coûte 2 Md · popularité ±',2e9],['fete','🎉 Fête nationale','Coûte 8 Md · +popularité, −colère',8e9]].map(x=>row(x[1],x[2],btn('pdec',x[0],'Décréter',(p.cmd===L().day)||N().tr<x[3]))).join('')}
 <h3>🏛️ Assemblée et Sénat</h3>${gauge('🏛️','Soutien des députés',p.assem,'#6366f1')}${gauge('🏛️','Soutien des sénateurs',p.sen,'#8b5cf6')}
 ${row('Acheter des députés','Coûte 3 Md · +soutien Assemblée',btn('pass',1,'Négocier',n.tr<3e9))}${row('Faire voter une grande loi','Succès selon le soutien · +développement',btn('plaw',1,'Soumettre',(p.lawD===L().day)))}`}
function sectionArmy(){const n=N(),p=P();
 return `<div class="kpis"><div><small>Puissance</small><b>${power().toLocaleString('fr')}</b></div><div><small>Militaires</small><b>${(n.army.n||0).toLocaleString('fr')}</b></div><div><small>Police / Gendarmes</small><b>${p.pol} / ${p.gen}</b></div></div>
 <h3>🎖️ Recruter</h3>${row('1 000 militaires','3 Md · entretien 1 500 F/jour chacun',btn('prec','mil','Recruter',n.tr<3e9))}${row('500 policiers','1 Md · sécurité intérieure',btn('prec','pol','Recruter',n.tr<1e9))}${row('500 gendarmes','1,5 Md · sécurité des campagnes',btn('prec','gen','Recruter',n.tr<1.5e9))}
 <h3>⭐ Généraux (max 3)</h3>${p.gens.map((g,i)=>row('Général '+esc(g.n),'Talent '+g.sk+'/5 · 2 Md/jour',btn('pgfire',i,'Révoquer'))).join('')||'<p class="note">Aucun général nommé.</p>'}
 ${p.gens.length<3?row('Nommer un général','Talent aléatoire',btn('pgen',1,'Nommer')):''}
 <h3>⚔️ Annexer un État</h3><p class="note">Choisis ton plan : <b>Blitz</b> (rapide, risqué), <b>Siège</b> (sûr, coûteux), <b>Ruse</b> (diplomatique, intl −).</p>
 ${FS.map(f=>{const done=p.ann.includes(f[0]),pw=Math.round(f[2]*(1+(p.ann.length*.1)));return `<div class="card2"><b>${f[1]} ${f[0]}</b> <small>Puissance ${pw.toLocaleString('fr')} ${done?'· ✅ annexé':''}</small>${done?'':`<div class="row2" style="flex-wrap:wrap">${['blitz','siege','ruse'].map(t=>`<button class="ghost" data-act="Z" data-k="pwar" data-v="${f[0]}|${t}">${{blitz:'⚡ Blitz',siege:'🏰 Siège',ruse:'🎭 Ruse'}[t]} (${Math.round(chance(pw,t)*100)} %)</button>`).join('')}</div>`}</div>`}).join('')}`}
const chance=(pw,t)=>{const me=power(),b=me/(me+pw);return cl_({blitz:b*1.15,siege:b*.95+.1,ruse:b*.8+.15}[t],.03,.95)};
function sectionDip(){const n=N(),p=P();
 return `<div class="kpis"><div><small>Image internationale</small><b>${Math.round(n.intl||0)}</b></div></div>
 ${FS.map(f=>{const id='pres_'+f[0].replace(/\W/g,'').toLowerCase(),t=p.tre[id]||{};return `<div class="card2"><b>${f[1]} ${f[0]}</b> <small>Président·e : ${esc(f[3])}</small>
 <div class="row2" style="flex-wrap:wrap"><button class="cta" data-act="Z" data-k="pcall" data-v="${f[0]}">💬 Discuter</button>${btn('ptre',f[0]+'|com','📦 Accord commercial'+(t.com?' ✅':''),t.com)}${btn('ptre',f[0]+'|def','🛡️ Pacte de défense'+(t.def?' ✅':''),t.def)}</div></div>`}).join('')}
 <p class="note">Chaque accord commercial rapporte 4 Md/jour. Un pacte de défense améliore ton image. Tu peux aussi négocier directement dans la discussion avec chaque président.</p>`}
function sectionSoc(){const p=P();
 return `<p class="note">Les médias, les influenceurs et les artistes du pays parlent de toi chaque jour. Ta popularité, ta colère nationale et tes opposants changent selon tes choix.</p>
 <h3>🎙️ Soutiens</h3>${[['inf','📱 Payer des influenceurs','1 Md · +popularité (risque de polémique)',1e9],['art','🎤 Concert national d’un artiste','3 Md · +popularité, −colère',3e9],['eq','⚽ Soutenir l’équipe nationale','2 Md · victoire = fête nationale',2e9]].map(x=>row(x[1],x[2],btn('psoc',x[0],'Financer',N().tr<x[3],''))).join('')}
 <h3>🛠️ Gouvernement actif</h3><p class="note">Tes ministres bâtissent seuls : écoles, hôpitaux, routes. Chaque projet s’affiche dans le journal.</p>
 ${row('Conseil des maires','Réunir les maires, donner un plan d’action',btn('pcm',1,'Convoquer',p.cmd2===L().day))}
 <h3>📰 Dernières réactions</h3>${(p.feed||[]).slice(0,8).map(x=>`<p class="note">${x}</p>`).join('')||'<p class="note">Rien pour l’instant.</p>'}`}
EXT.ov.pouv=function(){const n=N(),s=sec(),p=P();
 if(!pres())return setOv(page('🏛️ Pouvoir suprême','Réservé au président',`<p class="note">Deviens Président·e de la République dans l’écran Nation.</p>`));
 setOv(page('🏛️ Palais présidentiel','Pouvoir suprême de la République',tabs([['tres','💰 Trésor'],['pow','👑 Pouvoirs'],['army','⚔️ Armée'],['dip','🌐 Diplo'],['soc','📣 Peuple']],s)+({tres:sectionTres,pow:sectionPow,army:sectionArmy,dip:sectionDip,soc:sectionSoc}[s]||sectionTres)()))};
const spend=x=>{N().tr-=x};
ZA.preg=a=>{P().reg=a.dataset.v;toast('Régime : '+REG[a.dataset.v][0]);save();renderOv()};
ZA.pdet=a=>{const n=N(),p=P(),x=+a.dataset.v,l=L();if(x>n.tr*.25+1)return;spend(x);cash(x,'Fonds de l’État détournés');const risk=cl_(.15+x/Math.max(1,n.tr+x)*1.5,.15,.8);
 if(Math.random()<risk){p.unr=cl_(p.unr+18,0,100);n.intl=cl_(n.intl-6,0,100);L().rep=cl_(L().rep-8,0,100);news('🚨','Scandale d’État : le président '+S.me.name+' soupçonné de détournement.',{me:1,pub:1});toast('🚨 Scandale ! La colère monte.',5000)}else toast('💰 +'+F_(x)+' sur ton compte');save();renderOv()};
ZA.pdebt=a=>{const p=P(),n=N(),x=+a.dataset.v;n.tr+=x;p.debt+=x;n.intl=cl_(n.intl-1,0,100);toast('🌍 Emprunt de '+F_(x));save();renderOv()};
ZA.prepay=a=>{const p=P(),n=N(),x=Math.min(p.debt,Math.max(0,n.tr*.5));n.tr-=x;p.debt-=x;toast('Dette remboursée : '+F_(x));save();renderOv()};
ZA.prig=a=>{const p=P();if(N().tr<5e9)return;spend(5e9);p.rig=1;toast('🗳️ Le scrutin sera arrangé…');save();renderOv()};
ZA.pjail=a=>{const p=P(),o=p.opp[+a.dataset.v];if(!o)return;o.jail=1;p.unr=cl_(p.unr+6,0,100);N().intl=cl_(N().intl-4,0,100);news('⛓️',o.lead+' ('+o.n+') arrêté·e sur ordre du président.',{me:1,pub:1});toast('⛓️ '+o.lead+' est en prison');save();renderOv()};
ZA.pfree=a=>{const o=P().opp[+a.dataset.v];if(o){o.jail=0;P().unr=cl_(P().unr-3,0,100)}save();renderOv()};
ZA.pwife=a=>{P().wife=a.dataset.v;const id=S.partner;news('💍',S.me.name+' nomme son conjoint : '+a.dataset.v+'.',{me:1,pub:1});if(id)inc(id,pk_(['Merci mon amour, je ferai honneur à ta confiance 💛','Un poste pour moi ? Je suis fier·ère de toi et de nous 🥰']));save();renderOv()};
ZA.pdec=a=>{const p=P(),n=N(),k=a.dataset.v,l=L();p.cmd=l.day;
 if(k==='grace'){p.unr=cl_(p.unr-5,0,100);n.dpts=(n.dpts||0)+2;n.intl=cl_(n.intl-1,0,100);toast('🕊️ Grâce accordée')}
 else if(k==='urg'){p.unr=cl_(p.unr-15,0,100);n.intl=cl_(n.intl-6,0,100);toast('🚨 État d’urgence déclaré')}
 else if(k==='ref'){spend(2e9);const ok=Math.random()<apr()/100;n.dpts=(n.dpts||0)+(ok?6:-6);toast(ok?'🗳️ Référendum remporté !':'🗳️ Référendum perdu…')}
 else if(k==='fete'){spend(8e9);n.dpts=(n.dpts||0)+4;p.unr=cl_(p.unr-10,0,100);toast('🎉 Fête nationale !')}
 feed('📜 Décret présidentiel : '+({grace:'grâce',urg:'état d’urgence',ref:'référendum',fete:'fête nationale'}[k]));save();renderOv()};
ZA.pass=a=>{spend(3e9);P().assem=cl_(P().assem+12,0,100);toast('🏛️ Des députés se rallient');save();renderOv()};
ZA.plaw=a=>{const p=P(),n=N();p.lawD=L().day;const ok=Math.random()<(p.assem*.6+p.sen*.4)/100+.1;if(ok){n.ind.eco=cl_(n.ind.eco+4,0,100);n.ind.edu=cl_(n.ind.edu+3,0,100);n.dpts=(n.dpts||0)+2;toast('✅ Loi adoptée !');news('🏛️','Loi adoptée par le Parlement sur proposition du président.',{pub:1})}else{p.assem=cl_(p.assem-5,0,100);toast('❌ La loi est rejetée.')}save();renderOv()};
ZA.prec=a=>{const n=N(),p=P(),k=a.dataset.v;if(k==='mil'){spend(3e9);n.army.n+=1000}else if(k==='pol'){spend(1e9);p.pol+=500}else{spend(1.5e9);p.gen+=500}toast('🎖️ Recrutement effectué');save();renderOv()};
ZA.pgen=a=>{const p=P();if(p.gens.length>=3)return;p.gens.push({n:nm(),sk:R_(1,5)});toast('⭐ Général nommé : '+p.gens[p.gens.length-1].n);save();renderOv()};
ZA.pgfire=a=>{P().gens.splice(+a.dataset.v,1);save();renderOv()};
ZA.pwar=a=>{const n=N(),p=P(),[name,t]=a.dataset.v.split('|'),f=FS.find(x=>x[0]===name);if(!f||p.ann.includes(name))return;const pw=Math.round(f[2]*(1+p.ann.length*.1)),c=chance(pw,t);
 if(t==='siege')spend(4e9);const win=Math.random()<c;
 if(win){p.ann.push(name);n.dpts=(n.dpts||0)+5;n.intl=cl_(n.intl-(t==='ruse'?3:9),0,100);n.tr+=Math.round(f[2]*400000);toast('⚔️ '+name+' annexé !',5000);news('⚔️',S.me.name+' annexe '+name+' !',{me:1,pub:1});if(window.confetti)confetti()}
 else{n.army.n=Math.round(n.army.n*.7);n.dpts=(n.dpts||0)-4;p.unr=cl_(p.unr+7,0,100);toast('💥 Défaite ! Tu perds 30 % de tes troupes.',5000);news('💥','Échec militaire du président '+S.me.name+' contre '+name+'.',{me:1,pub:1})}save();renderOv()};
ZA.psoc=a=>{const n=N(),k=a.dataset.v,p=P();
 if(k==='inf'){spend(1e9);if(Math.random()<.25){n.dpts=(n.dpts||0)-2;feed('📱 Polémique : des influenceurs payés par le palais sont démasqués.')}else{n.dpts=(n.dpts||0)+3;feed('📱 Les influenceurs vantent ton action.')}}
 else if(k==='art'){spend(3e9);n.dpts=(n.dpts||0)+4;p.unr=cl_(p.unr-6,0,100);feed('🎤 Concert géant : la jeunesse t’acclame.')}
 else{spend(2e9);if(Math.random()<.55){n.dpts=(n.dpts||0)+5;feed('⚽ Victoire des Éléphants ! Le pays est en fête.');p.unr=cl_(p.unr-5,0,100)}else feed('⚽ L’équipe nationale perd. Déception générale.')}
 toast('Fait');save();renderOv()};
ZA.pcm=a=>{const p=P(),n=N();p.cmd2=L().day;['sante','edu','eco','secu'].forEach(k=>n.ind[k]=cl_(n.ind[k]+1.5,0,100));n.dpts=(n.dpts||0)+1;feed('🤝 Conseil des maires : plan d’action national lancé.');toast('🤝 Les maires appliquent ton plan');save();renderOv()};
ZA.ptre=a=>{const p=P(),n=N(),[name,k]=a.dataset.v.split('|'),id='pres_'+name.replace(/\W/g,'').toLowerCase();p.tre[id]=p.tre[id]||{};const ok=Math.random()<cl_(.25+n.intl/150,.2,.9);
 if(ok){p.tre[id][k]=1;if(k==='def')n.intl=cl_(n.intl+5,0,100);toast('🤝 Accord signé avec '+name+' !');news('🤝','Accord '+(k==='com'?'commercial':'de défense')+' entre le pays et '+name+'.',{pub:1})}else toast('🙅 '+name+' refuse pour le moment.');save();renderOv()};
ZA.pcall=a=>{const name=a.dataset.v,f=FS.find(x=>x[0]===name),id='pres_'+name.replace(/\W/g,'').toLowerCase();if(!S.chars[id]){S.chars[id]={id,name:f[3],emo:'🧑🏿‍💼',hue:R_(0,359),g:/Dolo|Boateng|Okafor|Carter|Mbarga|Traoré|Keïta|Camara/.test(f[3])?'m':'m',age:R_(52,68),job:'Président de '+name,city:name,kind:'pres',country:name,traits:['stratège','diplomate','ferme'],hob:['la politique','le football'],dream:'faire grandir '+name,fav:['le respect'],dis:['l’humiliation'],bio:'Président de '+name+'.'};ensureChar(id,40);inc(id,'Monsieur le Président, j’espère que vous allez bien. De quoi souhaitez-vous m’entretenir ?')}view.ov={t:'chat',id};renderOv()};
function feed(t){const p=P();p.feed=p.feed||[];p.feed.unshift(t);if(p.feed.length>12)p.feed.pop();if(window.news)news(t.slice(0,2),t.slice(2).trim(),{pub:1})}
const rev19=()=>{const n=N(),p=P(),rg=REG[p.reg][2].rev,tt=Object.values(p.tre).reduce((a,t)=>a+(t.com?4e9:0),0),an=p.ann.length*6e9;return Math.round((60e9+n.ind.eco*1.2e9+n.army.n*0)*rg+tt+an)};
const cost19=()=>{const n=N(),p=P(),c=SAL19+p.gens.length*2e9+p.pol*60000*1+p.gen*80000+(n.army.n||0)*40000+Math.round(p.assem)*.2e9+(p.wife?{ 'Première dame / Premier monsieur':20e6,'Conseiller·ère spécial·e':40e6,'Ministre':80e6,'Ambassadeur·drice':60e6}[p.wife]||0:0)+25e9;return Math.round(c)};
/* ======= cycle quotidien ======= */
const _ld=lifeDay;lifeDay=function(){const preP=pres(),n0=N(),wasTerm=n0.term;_ld();const l=L(),p=P(),out=l.last||[];
 /* — maire — */
 if(mayor()){const v=vS(),ap=apr?apr():60,al=Math.round(MAYOR_ALLOW*(.6+ap/150));cash(al,'Indemnité de souveraineté');out.push('🎖️ Indemnité de souveraineté : +'+F_(al));
  if(l.day%2===0&&v.treasury>60000){const r=vrNew(),keys=Object.keys(WORKS||{}).filter(k=>((v.works||{})[k]||0)<5);if(keys.length&&Object.keys(r.cons||{}).length){const k=pk_(keys),lv=+((v.works||{})[k]||0),c=20000*(lv+1);if(v.treasury>=c*2){try{EXT.act.vb({dataset:{k}});out.push('🏗️ Ton conseil lance seul : '+WORKS[k][0]+' niv. '+(lv+1))}catch(e){}}}}
  if(p.mpol.couvre){vrNew().hb=(vrNew().hb||0)-.1}
  if(p.mpol.ronde)vPay(-20000);if(p.mpol.prop)vPay(-30000);
  if(p.mpol.marche)vPay(18000);
  if(p.depC&&l.day>=p.depC){p.depC=0;if(Math.random()<cl_(.3+l.rep/200,.2,.8)){p.dep=1;toast('🏛️ Tu es élu·e député·e !',5000);news('🏛️',S.me.name+' est élu·e député·e.',{me:1,pub:1})}else toast('🗳️ Défaite aux législatives')}
  if(Math.random()<.18){const t=pk_(['📱 Des influenceurs locaux critiquent la gestion du maire.','🎤 Un artiste du pays tient un concert dans le village.','⚽ Le club local gagne ! Le village exulte.','📰 Un journaliste enquête sur le budget de la mairie.']);out.push(t);news(t.slice(0,2),t.slice(2).trim(),{pub:1})}}
 if(p.dep){cash(2e6,'Indemnité de député');out.push('🏛️ Indemnité de député : +'+F_(2e6))}
 /* — président — */
 const n=N();
 if(pres()){const A=apr(),extra=Math.round((SAL19-6e6)*(.6+A/150));cash(extra,'Traitement présidentiel');out.push('👑 Traitement présidentiel : +'+F_(Math.round(SAL19*(.6+A/150))));
  const rg=REG[p.reg][2],rv=rev19(),cs=cost19();n.tr+=rv-cs-0;
  /* éviter de compter deux fois le budget de base de life16 : il reste mais devient marginal à cette échelle */
  if(p.debt>0){const it=Math.round(p.debt*.005);p.debt+=it;n.tr-=it;if(n.tr>p.debt*2){const rp=Math.round(p.debt*.2);n.tr-=rp;p.debt-=rp}}
  if(n.tr<0){p.unr+=3*rg.unr;out.push('⚠️ Caisse vide : la colère monte. Emprunte ou prends des mesures.')}
  if(A<35)p.unr+=2*rg.unr;else if(A>60)p.unr-=1.5;else p.unr-=.3;
  p.opp.forEach(o=>{if(!o.jail)p.unr+=o.p*.006*rg.unr;o.p=cl_(o.p+(A<45?.4:-.15),10,80)});
  n.intl=cl_(n.intl+rg.intl,0,100);p.assem=cl_(p.assem+(A>55?.3:-.4),0,100);p.sen=cl_(p.sen+(A>55?.2:-.3),0,100);
  if(p.wife){n.dpts=(n.dpts||0)+.05}
  MIN_AUTO(out);
  if(Math.random()<.22){const e=pk_([['📱 Des influenceurs critiquent la politique du président.',-1],['🎤 Une star nationale chante ton éloge.',1],['⚽ Les Éléphants se qualifient pour la Coupe du monde !',2],['📰 Les journaux dénoncent des fonds opaques.',-2],['🤝 Un président étranger salue ton leadership.',1],['✊ Des syndicats appellent à la grève.',-2]]);feed(e[0]);n.dpts=(n.dpts||0)+e[1]}
  if(Math.random()<.1){const f=pk_(FS);const id='pres_'+f[0].replace(/\W/g,'').toLowerCase();if(S.chars[id]){inc(id,pk_(['Monsieur le Président, parlons de nos frontières communes.','Je vous propose un accord commercial, qu’en dites-vous ?','Votre armée m’inquiète. Rassurez-moi.']));if(cst(id))cst(id).unread=1}}
  p.unr=cl_(p.unr,0,100);
  if(p.unr>=100){n.president=0;n.term=0;p.unr=40;p.rig=0;out.push('✊ Le peuple se soulève : tu démissionnes de la présidence !');news('✊','Révolte populaire : le président '+S.me.name+' démissionne.',{me:1,pub:1});toast('✊ Tu as été chassé·e du pouvoir',6000)}
 }
 /* truquage : si le mandat s'est terminé sans réélection */
 if(preP&&!n.president&&p.rig&&p.unr<100){n.president=1;n.term=0;p.rig=0;p.unr=cl_(p.unr+12,0,100);out.push('🗳️ Élection truquée : tu es « réélu·e »…');news('🗳️',S.me.name+' est réélu·e dans la contestation.',{me:1,pub:1})}
 else if(preP&&n.term===0&&wasTerm>=119&&n.president&&p.rig){p.rig=0}
 /* — éducation des enfants — */
 const kids=S.kids||[];
 if(p.tut&&kids.length){const c=p.tut.cost;if(l.cash>=c){cash(-c,'Précepteur·trice');kids.forEach(k=>{k.edu=cl_((k.edu||40)+1.4,0,100);if(p.tut.type==='rigueur')k.disc=cl_((k.disc||50)+1,0,100);if(p.tut.type==='arts')k.joy=cl_((k.joy||60)+.8,0,100)})}else{p.tut=null;out.push('📚 Le précepteur part faute de salaire.')}}
 if(S.cp&&S.partner&&cst(S.partner)&&cst(S.partner).couple&&kids.length&&Math.random()<.25){const k=pk_(kids),d=getDef(S.partner),t=pk_([d&&d.name?d.name.split(' ')[0]:'Ton·ta conjoint·e']+'')+' a aidé '+k.n+' à réviser.';k.edu=cl_((k.edu||40)+2,0,100);k.bond=cl_((k.bond||50)+2,0,100);out.push('👩‍👧 '+t);if(Math.random()<.4)inc(S.partner,pk_(['Notre petit·e '+k.n+' m’a fait rire aujourd’hui 😄','J’ai passé du temps avec '+k.n+', on a bien discuté.','Tu devrais voir '+k.n+' : il·elle grandit vite 🥹']))}
 l.last=out;save()};
function MIN_AUTO(out){const n=N();if(Math.random()<.35){const m=pk_([['sante','🏥 Ton ministre de la Santé ouvre un hôpital régional.'],['edu','🎓 Ton ministre de l’Éducation inaugure des écoles.'],['eco','💹 Ton ministre de l’Économie lance un projet industriel.'],['secu','🛡️ Ton ministre de la Sécurité renforce les postes de police.']]);const sk=((n.min||{})[m[0]]||{}).sk||0;if(sk>0){n.ind[m[0]]=cl_(n.ind[m[0]]+1+sk*.3,0,100);out.push(m[1])}}}
/* ======= éducation : précepteur ======= */
EXT.ov.tutor=function(){const p=P(),l=L(),kids=S.kids||[];
 setOv(page('🎓 Éducation de mes enfants','Engage un·e précepteur·trice',!kids.length?'<p class="note">Tu n’as pas encore d’enfant.</p>':`<p class="note">Un·e précepteur·trice s’occupe de l’éducation de tous tes enfants chaque jour. Tu choisis le type d’éducation.</p>
 ${p.tut?`<div class="card2"><b>${p.tut.name}</b> — éducation ${p.tut.type} <small>${F_(p.tut.cost)}/jour</small><div class="row2"><button class="ghost" data-act="Z" data-k="tutfire">Renvoyer</button></div></div>`:''}
 ${[['rigueur','📏 Rigueur et discipline','+éducation · +discipline',300000],['sciences','🔬 Sciences et lettres','+éducation (forte)',450000],['arts','🎨 Arts et musique','+éducation · +joie',350000],['sport','⚽ Sport et caractère','+éducation · +joie',300000]].map(x=>row(x[1],x[2]+' · '+F_(x[3])+'/jour',btn('tut',x[0]+'|'+x[3],p.tut&&p.tut.type===x[0]?'✅ Engagé·e':'Engager',l.cash<x[3]))).join('')}
 <p class="note">Tu peux continuer à intervenir toi-même dans « Mes enfants ». Ton conjoint ou ta conjointe s’occupe aussi d’eux et t’en parle.</p>`))};
ZA.tut=a=>{const [t,c]=a.dataset.v.split('|'),p=P();p.tut={type:t,cost:+c,name:nm()};toast('🎓 '+p.tut.name+' est engagé·e');save();renderOv()};
ZA.tutfire=a=>{P().tut=null;save();renderOv()};
/* ======= design : micro, thème clair/sombre, fond de conversation, correctifs d'affichage ======= */
const css=`
#mic{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#7c5cff,#22d3ee)!important;border:0!important;font-size:0!important;position:relative;box-shadow:0 4px 16px #7c5cff66;transition:transform .15s}
#mic:active{transform:scale(.92)}
#mic::after{content:'';position:absolute;inset:0;margin:auto;width:22px;height:22px;background:#fff;-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12z'/></svg>") center/contain no-repeat;mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12z'/></svg>") center/contain no-repeat}
#mic.rec{background:linear-gradient(135deg,#ff3d6e,#ff8a3d)!important;animation:micp 1s infinite}
@keyframes micp{0%{box-shadow:0 0 0 0 #ff3d6e88}100%{box-shadow:0 0 0 16px #ff3d6e00}}
.mimg{max-width:100%!important;width:auto!important;height:auto!important;max-height:340px;object-fit:contain;border-radius:14px;display:block;background:#000}
video.mimg{width:100%!important}
.b{overflow-wrap:anywhere;word-break:break-word;min-width:0}
.post img,.post video,.post .pm{width:100%;height:auto;max-height:440px;object-fit:contain;background:#000;border-radius:12px;display:block}
.post .pt,.post p,.post .cm,.post .cmt{white-space:normal;overflow-wrap:anywhere;word-break:break-word;text-align:left;line-height:1.4}
.post input,.post textarea{width:100%;box-sizing:border-box;min-width:0}
.sv video,.sv .svimg{object-fit:contain}
body[data-mode=light]{--bg:#f4f6fb;--bg2:#ffffff;--surface:#ffffff;--surface2:#eef1f8;--card:#ffffff;--line:rgba(30,40,90,.12);--tx:#10162f;--mut:#5b6486;--sub:#5b6486}
body[data-mode=light]{background:#f4f6fb!important;color:#10162f!important}
body[data-mode=light] .chat .comp{background:#fff!important;border-color:#0001!important}
body[data-mode=light] .chat .comp textarea,body[data-mode=light] .chat .comp .inp{background:#eef1f8!important;color:#10162f!important}
body[data-mode=light] .b.th{background:#fff!important;color:#10162f!important}
body[data-mode=light] .page,body[data-mode=light] .shell,body[data-mode=light] .ch,body[data-mode=light] .card2,body[data-mode=light] .ctl{color:#10162f}
body[data-mode=light] small,body[data-mode=light] .note{color:#5b6486}
`;
const stt=document.createElement('style');stt.id='css19';stt.textContent=css;document.head.appendChild(stt);
function applyMode(){try{document.body.dataset.mode=(S.me&&S.me.mode)||'dark'}catch(e){}}
/* thème clair/sombre : écran d'options */
EXT.ov.look=function(){const m=(S.me&&S.me.mode)||'dark',id=(view.ov&&view.ov.id)||null;
 setOv(page('🎨 Apparence','Thème et fonds de conversation',`<h3>Mode</h3><div class="row2"><button class="${m==='dark'?'cta':'ghost'}" data-act="Z" data-k="mode" data-v="dark">🌙 Sombre</button><button class="${m==='light'?'cta':'ghost'}" data-act="Z" data-k="mode" data-v="light">☀️ Clair</button></div>
 <p class="note">Les thèmes premium (✨) restent dans Premium. Pour changer le fond d’une conversation, ouvre-la, puis ⋮ → « Fond de cette conversation ».</p>`))};
ZA.mode=a=>{S.me.mode=a.dataset.v;applyMode();save();renderOv()};
/* fond personnalisé par conversation */
const WPC=['#1b1630','#12263d','#2a1520','#16301f','#2b2412','#241a3a'];
function wpSheet(id){const st=cst(id);const h=`<div class="sh"><b>Fond de cette conversation</b><div class="row2" style="flex-wrap:wrap">${WPC.map(c=>`<button data-act="Z" data-k="wpc" data-id="${id}" data-c="${c}" style="width:44px;height:44px;border-radius:50%;background:${c};border:2px solid #fff4"></button>`).join('')}</div>
 <label class="ghost lbl" style="display:block;text-align:center;margin:8px 0">🖼️ Choisir une photo<input type="file" accept="image/*" hidden id="wpf" data-id="${id}"></label><button data-act="Z" data-k="wpc" data-id="${id}" data-c="">♻️ Réinitialiser</button><button data-act="closesheet">Fermer</button></div>`;
 const s=document.getElementById('sheet');if(s){s.innerHTML=h;s.classList.add('on');s.style.display='flex'}else if(window.openSheet)openSheet(h)}
ZA.wpm=a=>{closeSheet();setTimeout(()=>wpSheet(a.dataset.id),50)};
ZA.wpc=a=>{const st=cst(a.dataset.id);st.wp=a.dataset.c||'';save();closeSheet();applyWp()};
document.addEventListener('change',e=>{const f=e.target;if(f&&f.id==='wpf'&&f.files&&f.files[0]){const id=f.dataset.id;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,720/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);cst(id).wp='img:'+c.toDataURL('image/jpeg',.6);save();closeSheet();applyWp()};im.src=fr.result};fr.readAsDataURL(f.files[0])}});
function applyWp(){try{const id=openChat,m=document.querySelector('.chat .msgs');if(!m)return;const st=cst(id)||{},w=st.wp||'';if(!w){m.style.background='';return}m.style.background=w.startsWith('img:')?`center/cover url(${w.slice(4)})`:w}catch(e){}}
const _rc19=refreshChat;refreshChat=function(){_rc19.apply(this,arguments);applyWp()};
const _mn19=menu;menu=function(id){_mn19(id);const sh=document.querySelector('#sheet .sh');if(!sh||sh.querySelector('[data-k="wpm"]'))return;const cl=sh.querySelector('[data-act="closesheet"]'),b=document.createElement('button');b.dataset.act='Z';b.dataset.k='wpm';b.dataset.id=id;b.textContent='🖼️ Fond de cette conversation';if(cl)sh.insertBefore(b,cl);else sh.appendChild(b)};
setTimeout(applyMode,400);setInterval(()=>{if(document.body&&document.body.dataset.mode!==((S.me&&S.me.mode)||'dark'))applyMode()},3000);
})();
