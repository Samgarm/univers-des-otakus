/* Le Cercle — life9 : avatars illustrés (SVG), mandat de 5 ans, bilan, opinion publique, police */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
/* ===== A. AVATARS ILLUSTRÉS ===== */
const SKIN=['#fcd9b6','#e8b48a','#c68642','#a0662f','#7a4a22','#4a2a14'];
const HAIRC=['#1b1209','#3b2414','#7a4a22','#d9a441','#c4301c','#e8e8f0','#7c5cff','#22d3ee'];
const BG=[['sunset','Coucher de soleil','#ff7a59','#7c5cff',0],['ocean','Océan','#22d3ee','#1e3a8a',3000],['forest','Forêt','#34d399','#064e3b',3000],['galaxy','Galaxie','#7c5cff','#0b0a2e',9000],['gold','Or royal','#fde047','#b45309',15000],['neon','Néon','#f0abfc','#0e7490',12000],['fire','Volcan','#fb923c','#7f1d1d',18000],['aurora','Aurore','#5eead4','#6d28d9',25000]];
const HAIR={
 bald:['Crâne rasé',0,()=>''],
 short:['Court',0,c=>`<path d="M26 44c0-20 11-28 24-28s24 8 24 28c-6-9-14-12-24-12s-18 3-24 12z" fill="${c}"/>`],
 afro:['Afro',2000,c=>`<circle cx="50" cy="34" r="30" fill="${c}"/><circle cx="26" cy="46" r="11" fill="${c}"/><circle cx="74" cy="46" r="11" fill="${c}"/>`],
 locks:['Locks',4000,c=>`<path d="M24 46c-4-26 12-34 26-34s30 8 26 34l-4 4-2 28h-6l-1-26H37l-1 26h-6l-2-28z" fill="${c}"/>`],
 braids:['Tresses',3500,c=>`<path d="M25 46c0-22 11-31 25-31s25 9 25 31l5 30h-8l-3-26H31l-3 26h-8z" fill="${c}"/><path d="M36 34v38M44 30v42M56 30v42M64 34v38" stroke="#0004" stroke-width="2"/>`],
 long:['Long',3000,c=>`<path d="M24 50c-2-26 10-36 26-36s28 10 26 36l3 34H21z" fill="${c}"/>`],
 mohawk:['Crête',4500,c=>`<path d="M42 30l4-18 4 6 4-6 4 18z" fill="${c}"/><path d="M28 40c4-8 12-10 22-10s18 2 22 10c-8-4-14-5-22-5s-14 1-22 5z" fill="${c}" opacity=".6"/>`],
 buns:['Chignons',3500,c=>`<circle cx="30" cy="22" r="10" fill="${c}"/><circle cx="70" cy="22" r="10" fill="${c}"/><path d="M26 46c0-18 10-26 24-26s24 8 24 26c-6-8-14-11-24-11s-18 3-24 11z" fill="${c}"/>`],
 gele:['Foulard gélé',9000,c=>`<path d="M22 44c0-24 12-34 28-34s28 10 28 34c-8-6-16-8-28-8s-20 2-28 8z" fill="#f43f5e"/><path d="M28 30l22-18 22 18-10 4-12-8-12 8z" fill="#fb7185"/><circle cx="68" cy="22" r="6" fill="#fde047"/>`]};
const OUTF={
 tee:['T-shirt',0,'#4f8cff',''],
 hoodie:['Sweat à capuche',3000,'#7c5cff','<path d="M30 80c4-10 12-14 20-14s16 4 20 14" fill="none" stroke="#fff5" stroke-width="3"/>'],
 suit:['Costume',9000,'#1f2937','<path d="M50 70l-8 30h16z" fill="#f8fafc"/><path d="M50 74l-3 6 3 12 3-12z" fill="#ef4444"/>'],
 wax:['Pagne wax',7000,'#f59e0b','<circle cx="34" cy="86" r="4" fill="#dc2626"/><circle cx="66" cy="86" r="4" fill="#dc2626"/><circle cx="50" cy="92" r="4" fill="#16a34a"/><path d="M30 78q10-8 20 0t20 0" stroke="#7c2d12" stroke-width="2" fill="none"/>'],
 boubou:['Grand boubou',14000,'#f8fafc','<path d="M30 76q20 14 40 0" stroke="#d4a017" stroke-width="3" fill="none"/><path d="M50 70v30" stroke="#d4a017" stroke-width="2"/>'],
 sport:['Maillot des Éléphants',6000,'#f97316','<path d="M30 74h40M30 80h40" stroke="#fff" stroke-width="3"/><circle cx="50" cy="90" r="5" fill="#16a34a"/>'],
 doc:['Blouse de docteur',8000,'#e2e8f0','<path d="M50 70v30" stroke="#94a3b8" stroke-width="2"/><circle cx="36" cy="88" r="3" fill="#22d3ee"/>'],
 armor:['Armure royale',45000,'#94a3b8','<path d="M30 76q20 10 40 0M34 88h32" stroke="#fde047" stroke-width="3" fill="none"/><circle cx="50" cy="82" r="4" fill="#fde047"/>'],
 samurai:['Samouraï',60000,'#991b1b','<path d="M30 74l20 14 20-14" stroke="#111" stroke-width="4" fill="none"/><path d="M36 90h28" stroke="#fde047" stroke-width="3"/>'],
 astro:['Astronaute',80000,'#e5e7eb','<rect x="40" y="82" width="20" height="10" rx="3" fill="#38bdf8"/><circle cx="34" cy="76" r="3" fill="#ef4444"/>']};
const ACC={
 none:['Aucun',0,()=>''],
 glasses:['Lunettes rondes',2000,()=>'<g fill="none" stroke="#111" stroke-width="2"><circle cx="40" cy="48" r="7"/><circle cx="60" cy="48" r="7"/><path d="M47 48h6"/></g>'],
 shades:['Lunettes noires',3500,()=>'<path d="M31 44h38v6c0 4-4 6-9 6-4 0-6-2-7-4-1 2-3 4-7 4-5 0-9-2-9-6z" fill="#0b0b12"/>'],
 earring:['Boucles dorées',4000,()=>'<circle cx="26" cy="58" r="3.5" fill="none" stroke="#fde047" stroke-width="2"/><circle cx="74" cy="58" r="3.5" fill="none" stroke="#fde047" stroke-width="2"/>'],
 hat:['Chapeau',5000,()=>'<ellipse cx="50" cy="26" rx="30" ry="6" fill="#92400e"/><path d="M34 26c0-14 6-18 16-18s16 4 16 18z" fill="#b45309"/><path d="M34 24h32" stroke="#fde68a" stroke-width="3"/>'],
 chain:['Chaîne en or',9000,()=>'<path d="M36 72q14 14 28 0" stroke="#fde047" stroke-width="3" fill="none"/><circle cx="50" cy="82" r="4" fill="#fde047"/>'],
 crown:['Couronne',40000,()=>'<path d="M30 28l6-16 8 10 6-14 6 14 8-10 6 16z" fill="#fde047" stroke="#b45309" stroke-width="1.5"/><circle cx="36" cy="14" r="2" fill="#ef4444"/><circle cx="50" cy="8" r="2" fill="#38bdf8"/><circle cx="64" cy="14" r="2" fill="#16a34a"/>'],
 halo:['Auréole',30000,()=>'<ellipse cx="50" cy="10" rx="16" ry="4" fill="none" stroke="#fde047" stroke-width="3"/>'],
 horns:['Cornes de dragon',35000,()=>'<path d="M32 26q-10-8-8-20 8 6 14 16zM68 26q10-8 8-20-8 6-14 16z" fill="#dc2626"/>'],
 wings:['Ailes',70000,()=>'<path d="M22 70q-26-6-20-36 14 6 22 20zM78 70q26-6 20-36-14 6-22 20z" fill="#e0e7ff" stroke="#a5b4fc" stroke-width="2"/>'],
 mask:['Masque africain',50000,()=>'<path d="M34 36c0-12 6-18 16-18s16 6 16 18c0 20-6 32-16 36-10-4-16-16-16-36z" fill="#92400e" stroke="#451a03" stroke-width="2"/><path d="M40 40l6 3M60 40l-6 3M50 46v14M44 62h12" stroke="#fde047" stroke-width="2"/><circle cx="42" cy="46" r="2.5" fill="#fde047"/><circle cx="58" cy="46" r="2.5" fill="#fde047"/>']};
const LEG=[['roi','Roi Ashanti',120000,{bg:'gold',hair:'short',out:'armor',acc:'crown',hc:1,sk:4}],['reine','Reine Pokou',120000,{bg:'sunset',hair:'gele',out:'wax',acc:'earring',hc:0,sk:3}],['ange','Ange de lumière',150000,{bg:'aurora',hair:'long',out:'boubou',acc:'wings',hc:5,sk:1}],['dragon','Seigneur Dragon',180000,{bg:'fire',hair:'mohawk',out:'samurai',acc:'horns',hc:4,sk:2}],['astro','Astronaute',160000,{bg:'galaxy',hair:'bald',out:'astro',acc:'none',hc:0,sk:3}],['griot','Griot mystique',100000,{bg:'forest',hair:'locks',out:'boubou',acc:'chain',hc:6,sk:5}]];
const DEF={sk:2,hair:'short',hc:0,out:'tee',acc:'none',bg:'sunset',mood:'smile'};
function avSvg(c,size){c=Object.assign({},DEF,c||{});const sk=SKIN[c.sk]||SKIN[2],hc=HAIRC[c.hc]||HAIRC[0],b=BG.find(x=>x[0]===c.bg)||BG[0],o=OUTF[c.out]||OUTF.tee,h=(HAIR[c.hair]||HAIR.short)[2](hc),a=(ACC[c.acc]||ACC.none)[2](),id='g'+Math.abs((c.bg+c.hair+c.out+c.acc).split('').reduce((x,y)=>x*31+y.charCodeAt(0)|0,7));
 const wingsFirst=c.acc==='wings'||c.acc==='horns'&&0;
 return `<svg viewBox="0 0 100 100" width="${size||56}" height="${size||56}" style="display:block;border-radius:50%"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b[2]}"/><stop offset="1" stop-color="${b[3]}"/></linearGradient><clipPath id="${id}c"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="100" height="100" fill="url(#${id})"/><circle cx="22" cy="20" r="2" fill="#fff" opacity=".7"/><circle cx="80" cy="14" r="1.5" fill="#fff" opacity=".6"/><circle cx="86" cy="40" r="1.5" fill="#fff" opacity=".5"/>
 ${c.acc==='wings'?a:''}<path d="M14 100c0-20 14-30 36-30s36 10 36 30z" fill="${o[2]}"/>${o[3]}<rect x="42" y="58" width="16" height="16" rx="6" fill="${sk}"/>
 ${c.hair==='long'||c.hair==='braids'||c.hair==='locks'?h:''}
 <ellipse cx="50" cy="46" rx="21" ry="25" fill="${sk}"/><ellipse cx="29" cy="48" rx="4" ry="6" fill="${sk}"/><ellipse cx="71" cy="48" rx="4" ry="6" fill="${sk}"/>
 ${c.hair==='long'||c.hair==='braids'||c.hair==='locks'?'':h}
 <ellipse cx="41" cy="46" rx="2.4" ry="3" fill="#111"/><ellipse cx="59" cy="46" rx="2.4" ry="3" fill="#111"/><circle cx="41.8" cy="45" r=".8" fill="#fff"/><circle cx="59.8" cy="45" r=".8" fill="#fff"/>
 <path d="M36 40q5-3 10 0M54 40q5-3 10 0" stroke="#000" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M44 62q6 5 12 0" stroke="#7f1d1d" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M50 48v7" stroke="#0003" stroke-width="2" stroke-linecap="round"/>
 ${c.acc==='wings'?'':a}</g></svg>`}
window.avSvg=avSvg;
const AV9=()=>{const A=S.av=S.av||{own:{},eq:{}};A.cfg=Object.assign({},DEF,A.cfg||{});A.own=A.own||{};A.eq=A.eq||{};return A};
window.myAv=function(cls){const A=AV9(),fr=(A.eq.f||'none'),d=cls==='xl'?96:cls==='lg'?72:46;return `<div class="avs fr-${fr}" style="width:${d}px;height:${d}px">${avSvg(A.cfg,d)}</div>`};
const FRM=[['','Aucun',0],['gold','Cadre doré',10000],['neon','Néon',25000],['rainbow','Arc-en-ciel',20000],['fire','Flammes',40000]];
const TIT=[['','Aucun',()=>1,''],['Maire','Maire',()=>vS().me,'Deviens maire'],['Patron','Patron·ne',()=>!!S.b2,'Ouvre une entreprise'],['Millionnaire','Millionnaire',()=>L().cash>=1e6,'Possède 1 000 000 F'],['Marié(e)','Marié(e)',()=>S.cp&&S.cp.stage==='marie','Marie-toi'],['Réélu·e','Réélu·e',()=>(S.vr&&S.vr.reelu)>0,'Sois réélu maire'],['Lettré','Lettré·e',()=>lvl()>=5,'Atteins le niveau 5']];
const CATS=[['sk','Peau',SKIN.map((c,i)=>[i,'Teint '+(i+1),0,c])],['hair','Coiffure',Object.entries(HAIR).map(([k,v])=>[k,v[0],v[1]])],['hc','Couleur de cheveux',HAIRC.map((c,i)=>[i,'Couleur '+(i+1),i<4?0:2500,c])],['out','Tenues',Object.entries(OUTF).map(([k,v])=>[k,v[0],v[1]])],['acc','Accessoires',Object.entries(ACC).map(([k,v])=>[k,v[0],v[1]])],['bg','Décors',BG.map(b=>[b[0],b[1],b[4]])]];
let tab='sk';
EXT.ov.avshop=function(){const A=AV9(),l=L();
 const tabs=CATS.map(c=>`<button class="${tab===c[0]?'cta':'ghost'}" style="padding:7px 12px;min-height:0;white-space:nowrap" data-act="avtab" data-k="${c[0]}">${c[1]}</button>`).join('')+`<button class="${tab==='leg'?'cta':'ghost'}" style="padding:7px 12px;min-height:0" data-act="avtab" data-k="leg">⭐ Légendaires</button><button class="${tab==='fr'?'cta':'ghost'}" style="padding:7px 12px;min-height:0" data-act="avtab" data-k="fr">Cadres</button><button class="${tab==='ti'?'cta':'ghost'}" style="padding:7px 12px;min-height:0" data-act="avtab" data-k="ti">Titres</button>`;
 let body='';
 if(tab==='leg')body='<div class="avg">'+LEG.map(x=>{const own=A.own['leg:'+x[0]];return `<div class="avc"><div>${avSvg(x[3],84)}</div><b>${x[1]}</b><small>${own?'Possédé':F_(x[2])}</small>${own?`<button data-act="avleg" data-k="${x[0]}">Porter</button>`:`<button data-act="avlegb" data-k="${x[0]}" ${l.cash>=x[2]?'':'disabled'}>Acheter</button>`}</div>`}).join('')+'</div>';
 else if(tab==='fr')body='<div class="avg">'+FRM.map(x=>{const own=x[2]===0||A.own['f:'+x[0]];return `<div class="avc"><div class="avs fr-${x[0]||'none'}" style="width:64px;height:64px">${avSvg(A.cfg,64)}</div><b>${x[1]}</b><small>${own?'Possédé':F_(x[2])}</small>${own?`<button data-act="avq9" data-g="f" data-v="${x[0]}">${A.eq.f===x[0]?'✔':'Équiper'}</button>`:`<button data-act="avb9" data-g="f" data-v="${x[0]}" ${l.cash>=x[2]?'':'disabled'}>Acheter</button>`}</div>`}).join('')+'</div>';
 else if(tab==='ti')body=TIT.map(x=>{const ok=x[2](),on=A.eq.t===x[0];return `<div class="ctl"><span>${x[1]}<br><small>${ok?'Débloqué':x[3]}</small></span><div>${on?'<b>✔</b>':ok?`<button data-act="avq9" data-g="t" data-v="${esc(x[0])}">Choisir</button>`:'🔒'}</div></div>`}).join('');
 else{const cat=CATS.find(c=>c[0]===tab);body='<div class="avg">'+cat[2].map(x=>{const own=x[2]===0||A.own[tab+':'+x[0]],on=String(A.cfg[tab])===String(x[0]);const cfg=Object.assign({},A.cfg,{[tab]:x[0]});return `<div class="avc ${on?'on':''}"><div>${avSvg(cfg,64)}</div><b>${esc(x[1])}</b><small>${own?'Possédé':F_(x[2])}</small>${own?`<button data-act="avq9" data-g="${tab}" data-v="${x[0]}">${on?'✔ Porté':'Porter'}</button>`:`<button data-act="avb9" data-g="${tab}" data-v="${x[0]}" ${l.cash>=x[2]?'':'disabled'}>Acheter</button>`}</div>`}).join('')+'</div>'}
 setOv(page('👗 Boutique d’avatars','Portefeuille : '+F_(l.cash),`<div style="display:grid;place-items:center;padding:14px 0 8px">${myAv('xl')}<b style="margin-top:8px">${esc(S.me.name)}</b>${A.eq.t?`<small style="color:#ffc94d">${esc(A.eq.t)}</small>`:''}</div><div class="avt">${tabs}</div>${body}`))};
EXT.act.avtab=a=>{tab=a.dataset.k;renderOv()};
EXT.act.avb9=a=>{const A=AV9(),g=a.dataset.g,v=a.dataset.v;let p=0;if(g==='f')p=FRM.find(x=>x[0]===v)[2];else{const c=CATS.find(x=>x[0]===g),it=c[2].find(x=>String(x[0])===v);p=it[2]}if(L().cash<p)return;cash(-p,'Avatar');A.own[g+':'+v]=1;if(g==='f')A.eq.f=v;else A.cfg[g]=isNaN(+v)||g==='hair'||g==='out'||g==='acc'||g==='bg'?v:+v;toast('✨ Acheté !');if(window.confetti)confetti();save();renderOv()};
EXT.act.avq9=a=>{const A=AV9(),g=a.dataset.g,v=a.dataset.v;if(g==='f'||g==='t')A.eq[g]=v;else A.cfg[g]=(g==='sk'||g==='hc')?+v:v;save();renderOv()};
EXT.act.avlegb=a=>{const A=AV9(),x=LEG.find(y=>y[0]===a.dataset.k);if(L().cash<x[2])return;cash(-x[2],'Avatar légendaire');A.own['leg:'+x[0]]=1;A.cfg=Object.assign({},DEF,x[3]);toast('⭐ '+x[1]+' !',3500);if(window.confetti)confetti();save();renderOv()};
EXT.act.avleg=a=>{const A=AV9(),x=LEG.find(y=>y[0]===a.dataset.k);A.cfg=Object.assign({},DEF,x[3]);save();renderOv()};
/* ===== B. MANDAT 5 ANS : suivi, bilan, critiques, réélection ===== */
const CITN=['Mamie Adjoua','Tonton Yao','Dr Kra','Maître Koné','Awa la couturière','Sékou','Chef Gnamien','Fanta','Brahima','Ismaël','Mariam','Adjudant Bamba'];
function ST9(){const v=vrNew();v.st=v.st||{d:0,h:0,t:0,tk:0,fe:0,cr:0,w0:null,p0:null,t0:null,b:0};return v.st}
function wsum(){return Object.values(vS().works||{}).reduce((a,b)=>a+(+b||0),0)}
function crime(v){const w=v.works||{},ag=(S.vr&&S.vr.pol&&S.vr.pol.ag)||0,pa=(S.vr&&S.vr.pol&&S.vr.pol.pat>0)?10:0;return Math.max(0,Math.min(100,Math.round(42-6*(w.commissariat||0)-1.4*ag-2*(w.lampes||0)-pa+2*(w.usine||0)+(VIL.pop(v)>VIL.cap(v)*.95?8:0))))}
window.crimeOf=crime;
const _h=VIL.happy;VIL.happy=function(v){return Math.max(0,Math.min(100,_h(v)-Math.round((crime(v)-20)/7)))};
const _r=VIL.rev;VIL.rev=function(v){const r=_r(v),ag=(S.vr&&S.vr.pol&&S.vr.pol.ag)||0;r.cost+=ag*800;r.net-=ag*800;r.hp=VIL.happy(v);return r};
function approval(v){const st=ST9(),days=Math.max(1,st.d),h=st.d?st.h/days:VIL.happy(v),tax=st.d?st.t/days:v.tax;let a=h*.8+10;a-=Math.max(0,tax-12)*1.2;a-=Math.min(20,st.tk/10000*1.5);a+=Math.min(10,st.b*1.2)+Math.min(6,st.fe*2);a-=Math.max(0,(st.cr/days)-25)*.6;return Math.round(Math.max(0,Math.min(100,a)))}
window.approvalNow=function(){return approval(vrNew())};
window.winP=function(){const v=vrNew(),l=L(),A=v.lastApproval!=null?v.lastApproval:approval(v);return Math.max(.08,Math.min(.92,.5*(l.rep-40)/60+.5*(A-35)/55))};
function crits(v){const st=ST9(),good=[],bad=[],w=v.works||{},h=VIL.happy(v),cr=crime(v);const C=i=>CITN[i];
 if((w.dispensaire||0)>=1)good.push([C(2),'Grâce au dispensaire, on se soigne enfin près de chez nous.']);
 if((w.ecole||0)>=2)good.push([C(3),'L’école est bien équipée, les enfants progressent. Merci Maire.']);
 if((w.marche||0)>=2)good.push([C(0),'Le marché est animé, les clients reviennent. Les affaires marchent !']);
 if((w.stade||0)>=1)good.push([C(9),'Le stade, c’est la fierté des jeunes du village !']);
 if(v.tax<=10)good.push([C(8),'Des impôts raisonnables, ça respire pour les commerçants.']);
 if(st.fe>=1)good.push([C(6),'La fête du village a rapproché tout le monde. C’était beau.']);
 if(h>=70)good.push([C(1),'Franchement, depuis ce Maire, le village va mieux.']);
 if(cr<=20)good.push([C(11),'On dort tranquille : la sécurité s’est vraiment améliorée.']);
 if(v.tax>15)bad.push([C(8),'Les impôts sont trop lourds, j’ai failli fermer ma boutique.']);
 if(st.tk>=20000)bad.push([C(4),'On raconte que le Maire se sert dans le trésor… ce n’est pas sérieux.']);
 if(!w.dispensaire)bad.push([C(2),'Toujours pas de dispensaire. Les malades font des kilomètres.']);
 if(cr>=35)bad.push([C(11),'Les vols augmentent, on a peur le soir. Il faut plus d’agents !']);
 if(VIL.pop(v)>=VIL.cap(v)*.95)bad.push([C(10),'Il n’y a plus de logements, les jeunes partent.']);
 if(!w.lampes)bad.push([C(4),'Les rues sont noires la nuit, un peu d’éclairage ne ferait pas de mal.']);
 if(h<45)bad.push([C(1),'Ça ne va pas. Le Maire ne nous écoute plus.']);
 if(!good.length)good.push([C(0),'Pour l’instant, on attend de voir ce que le Maire va faire.']);
 if(!bad.length)bad.push([C(7),'Franchement, rien de grave à reprocher… pour l’instant.']);
 return{good:good.slice(0,4),bad:bad.slice(0,4)}}
EXT.ov.opinion=function(){const v=vS(),a=approval(v),c=crits(v),mine=v.me;
 setOv(page('📣 Opinion publique',mine?'Ton bilan en cours':'Le maire actuel',`<div class="kpis"><div><small>Popularité</small><b>${a} %</b></div><div><small>Bonheur</small><b>${VIL.happy(v)} %</b></div><div><small>Insécurité</small><b>${crime(v)} %</b></div></div>
 <h3>👍 Ce qu’on apprécie</h3>${c.good.map(x=>`<div class="note">💬 <b>${x[0]}</b> : « ${esc(x[1])} »</div>`).join('')}<h3>👎 Ce qu’on reproche</h3>${c.bad.map(x=>`<div class="note" style="border-color:#ff4d5e44;background:#ff4d5e12">💬 <b>${x[0]}</b> : « ${esc(x[1])} »</div>`).join('')}
 ${mine?`<p class="note">Mandat : jour ${Math.min(120,v.term||0)}/120 (≈ ${Math.min(5,Math.floor((v.term||0)/24)+1)}ᵉ année sur 5).</p>`:''}`))};
window.mandateEnd=function(){const v=vrNew(),st=ST9(),days=Math.max(1,st.d),c=crits(v),a=approval(v),pop=VIL.pop(v);
 const B={day:L().day,a,hap:Math.round(st.h/days),tax:Math.round(st.t/days*10)/10,tk:st.tk,fe:st.fe,b:st.b,pop0:st.p0,pop:pop,t0:st.t0,t1:v.treasury,good:c.good,bad:c.bad,note:Math.round(a/5)};
 v.bilan=B;v.lastApproval=a;v.st=null;(S.vr.hist=S.vr.hist||[]).push(B);toast('🏛️ Fin de ton mandat ! Consulte ton bilan',5000);if(L().last)L().last.push('🏛️ Fin de mandat : popularité '+a+' %. Ouvre ton bilan et présente-toi à nouveau si tu veux.')};
EXT.ov.bilan=function(){const v=vrNew(),B=v.bilan;if(!B)return setOv(page('📊 Bilan de mandat','',`<p class="note">Aucun mandat terminé pour le moment.</p>`));
 const g=B.note>=15?'Excellent mandat 🌟':B.note>=12?'Bon mandat 👍':B.note>=9?'Mandat moyen 😐':'Mandat décevant 😠';
 setOv(page('📊 Bilan de mandat',g,`<div class="kpis"><div><small>Popularité</small><b>${B.a} %</b></div><div><small>Note</small><b>${B.note}/20</b></div><div><small>Bonheur moyen</small><b>${B.hap} %</b></div></div>
 <p class="note">Habitants : ${B.pop0||'?'} → <b>${B.pop}</b> · Trésor : ${F_(B.t0||0)} → <b>${F_(B.t1)}</b> · Impôt moyen : ${B.tax} % · Constructions : ${B.b} · Fêtes : ${B.fe} · Prélevé dans le trésor : ${F_(B.tk)}</p>
 <h3>👍 Apprécié</h3>${B.good.map(x=>`<div class="note">💬 <b>${x[0]}</b> : « ${esc(x[1])} »</div>`).join('')}<h3>👎 Critiqué</h3>${B.bad.map(x=>`<div class="note" style="border-color:#ff4d5e44;background:#ff4d5e12">💬 <b>${x[0]}</b> : « ${esc(x[1])} »</div>`).join('')}
 <p class="note">Tu peux te représenter : plus ton bilan est bon, plus tu as de chances d’être réélu·e. Chances actuelles : <b>${Math.round(winP()*100)} %</b>.</p>
 <button class="cta" data-act="L" data-k="elect" ${vS().me?'disabled':''}>🗳️ Me représenter (5 000 F)</button>`))};
/* suivi quotidien + réélection */
const _lde=EXT.act.L;EXT.act.L=function(a){const k=a.dataset.k,was=vS().me;const r=_lde(a);if(k==='elect'&&!was&&vS().me){const v=vrNew();v.reelu=(v.reelu||0)+(v.bilan?1:0);v.st=null;ST9();v.st.p0=VIL.pop(v);v.st.t0=v.treasury;v.st.w0=wsum();toast('🎉 '+(v.bilan?'Réélu·e pour 5 ans !':'Élu·e pour 5 ans !'),4000)}return r};
['vb','vdec','my'].forEach(k=>{const o=EXT.act[k];EXT.act[k]=function(a){const w0=wsum(),t0=vS().treasury;const r=o(a);if(vS().me){const st=ST9();if(k==='vb')st.b+=Math.max(0,wsum()-w0);if(k==='vdec'&&a.dataset.k==='fete')st.fe++;if(k==='my'&&a.dataset.k==='take')st.tk+=+a.dataset.v||0}return r}});
const _l9=lifeDay;lifeDay=function(){_l9();const v=vrNew(),l=L(),out=l.last||[];
 if(v.me){const st=ST9();if(st.p0==null){st.p0=VIL.pop(v);st.t0=v.treasury}st.d++;st.h+=VIL.happy(v);st.t+=v.tax;st.cr+=crime(v)}
 const cr=crime(v);if(Math.random()<cr/700){const loss=Math.round(2000+cr*120);const ag=(v.pol&&v.pol.ag)||0;if(Math.random()<Math.min(.7,ag/18)){out.push('🚓 La police a arrêté des voleurs au marché.');if(v.pol)v.pol.ar=(v.pol.ar||0)+1}else{if(v.me||!v.on)vPay(-loss);out.push('🦹 Vol au marché : −'+F_(loss)+' pour le village.')}}
 if(v.pol&&v.pol.pat>0)v.pol.pat--;
 l.last=out;save();if(typeof rr==='function')rr()};
/* ===== C. POLICE ===== */
EXT.ov.police=function(){const v=vS(),p=(vrNew().pol=vrNew().pol||{ag:0,pat:0,ar:0}),cr=crime(v);
 setOv(page('🚓 Police du village','Sécurité',`<div class="kpis"><div><small>Agents</small><b>${p.ag}</b></div><div><small>Insécurité</small><b>${cr} %</b></div><div><small>Arrestations</small><b>${p.ar||0}</b></div></div>
 <p class="note">Chaque agent coûte 800 F/jour au trésor et réduit l’insécurité. Un commissariat amélioré renforce la police. Plus l’insécurité est haute, plus il y a de vols et moins les habitants sont heureux.</p>
 ${v.me?`<div class="row2"><button data-act="pol" data-k="rec" ${v.treasury>=5000&&p.ag<20?'':'disabled'}>👮 Recruter (5 000 F)</button><button class="ghost" data-act="pol" data-k="fire" ${p.ag?'':'disabled'}>Renvoyer un agent</button></div><button class="ghost" style="width:100%;margin-top:8px" data-act="pol" data-k="pat" ${v.treasury>=10000&&!(p.pat>0)?'':'disabled'}>🔦 Patrouille renforcée (10 000 F · 5 jours)</button>`:'<p class="note">Seul le maire gère la police.</p>'}`))};
EXT.act.pol=a=>{const v=vS();if(!v.me)return;const p=vrNew().pol=vrNew().pol||{ag:0,pat:0,ar:0},k=a.dataset.k;if(k==='rec'&&p.ag<20&&v.treasury>=5000){vPay(-5000);p.ag++}else if(k==='fire'&&p.ag>0)p.ag--;else if(k==='pat'&&v.treasury>=10000){vPay(-10000);p.pat=5}save();renderOv()};
})();
