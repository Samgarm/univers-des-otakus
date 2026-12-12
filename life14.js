/* Le Cercle — life14 : enfants qui grandissent (et deviennent des IA), infos du monde, associations, journal partagé */
(function(){
'use strict';
const F_=n=>typeof F==='function'?F(n):String(n);
const ZA=window.ZA=window.ZA||{};
const ro=(n,u)=>Math.round(n/u)*u,cl_=(x,a,b)=>Math.max(a,Math.min(b,x));
const wf=()=>{const w=window.netWorth?netWorth():L().cash;return Math.max(1,Math.pow(Math.max(w,30000)/300000,.55))};
const KD=()=>S.kids=S.kids||[];
const ADULT=26,SCALE=.72;
const age=k=>Math.floor((L().day-k.born)*SCALE);
const stage=k=>{const a=age(k);return a<3?'bébé':a<12?'enfant':a<18?'ado':'adulte'};
const EMO=(k)=>({bébé:'👶🏾',enfant:k.g==='f'?'👧🏾':'👦🏾',ado:k.g==='f'?'👩🏾‍🎓':'🧑🏾‍🎓',adulte:k.g==='f'?'👩🏾':'👨🏾'})[stage(k)];
const GN={f:['Adjoua','Aya','Amani','Fanta','Mariam','Nadège','Rachelle','Awa','Maëlle','Prisca'],m:['Kouadio','Yao','Koffi','Ismaël','Junior','Serge','Elvis','Ange','Christ','Brice']};
const pk_=a=>a[Math.floor(Math.random()*a.length)];
const lastName=()=>(S.me.name||'').split(' ').slice(-1)[0]||'';
function inc(id,t,x){if(!S.c[id])return;addMsg(id,Object.assign({f:'them',type:'text',t},x||{}))}
/* ===== Enfants ===== */
function addKid(legacy){const g=Math.random()<.5?'f':'m',k={id:'kid'+Date.now().toString(36)+Math.floor(Math.random()*999),n:pk_(GN[g]),g,born:L().day-(legacy?8:0),edu:40,joy:70,bond:60,disc:50,sch:0,did:{},ev:0};KD().push(k);
 if(!legacy){news('👶','Naissance chez '+S.me.name+' : '+k.n+' est né'+(g==='f'?'e':'')+' !',{me:1,pub:1});toast('👶 '+k.n+' est né'+(g==='f'?'e':'')+' !',4000)}return k}
function syncKids(){const c=S.cp;if(!c||!S.kidsInit)return;let n=0;while(KD().length<(c.kids||0)&&n++<6)addKid(true)}
const _cpl=EXT.act.cpl;EXT.act.cpl=function(a){const n0=(S.cp&&S.cp.kids)||0;_cpl(a);const c=S.cp;if(c&&(c.kids||0)>n0)addKid(false);syncKids()};
/* migration : enfants déjà nés avant cette version */
function migrate(){const c=S.cp;if(!c)return;const k=KD();if(!S.kidsInit){S.kidsInit=1;for(let i=0;i<(c.kids||0);i++)addKid(true)}}
const KIDEF=k=>getDef(k.id);
const JOBS={hi:['médecin|médecin','avocat|avocate','ingénieur|ingénieure','chef d’entreprise|cheffe d’entreprise','journaliste|journaliste'],mid:['infirmier|infirmière','enseignant|enseignante','comptable|comptable','technicien|technicienne','commerçant|commerçante'],lo:['agriculteur|agricultrice','chauffeur|chauffeuse','coiffeur|coiffeuse','artisan|artisane','vendeur|vendeuse']};
function traitsOf(k){const t=[];if(k.edu>=70)t.push(k.g==='f'?'brillante':'brillant');if(k.edu<40)t.push(k.g==='f'?'débrouillarde':'débrouillard');if(k.bond>=65){t.push(k.g==='f'?'affectueuse':'affectueux');t.push(k.g==='f'?'loyale':'loyal')}if(k.bond<35){t.push('distant'+(k.g==='f'?'e':''));t.push(k.g==='f'?'rebelle':'rebelle')}if(k.disc>65)t.push(k.g==='f'?'disciplinée':'discipliné');if(k.joy>75)t.push(k.g==='f'?'joyeuse':'joyeux');if(k.edu>=60)t.push(k.g==='f'?'ambitieuse':'ambitieux');return [...new Set(t)].slice(0,3).length?[...new Set(t)].slice(0,3):[k.g==='f'?'rêveuse':'rêveur']}
function jobOf(k){const L_=k.edu>=75?JOBS.hi:k.edu>=50?JOBS.mid:JOBS.lo;return pk_(L_).split('|')[k.g==='f'?1:0]}
function makeDef(k){const a=age(k),vs=typeof VS!=='undefined'?Object.values(VS):[];const d={id:k.id,name:k.n+' '+lastName(),emo:EMO(k),hue:Math.floor(Math.random()*360),g:k.g,age:Math.max(6,a),job:stage(k)==='adulte'?(k.job||(k.job=jobOf(k))):'élève',city:vS().name,kind:'family',kid:1,traits:traitsOf(k),hob:['le foot','la musique','les amis'].slice(0,2),dream:k.dream||'faire la fierté de la famille',fav:['la sincérité'],dis:['le mensonge'],voice:vs[0]||undefined};d.bio=d.name+', '+d.age+' ans, ton enfant.';return d}
function ensureKidChar(k){const s=stage(k);if(age(k)<5)return null;let d=KIDEF(k);if(!d){d=makeDef(k);S.chars[k.id]=d;ensureChar(k.id,60+k.bond/4);S.c[k.id].fam=1;
  inc(k.id,s==='adulte'?'Salut ! Me voilà adulte 😄 Merci pour tout ce que tu as fait pour moi.':'Coucou ! Tu viens jouer avec moi ? 😄');S.c[k.id].unread=1}
 else{d.age=Math.max(6,age(k));d.emo=EMO(k);d.job=s==='adulte'?(k.job||(k.job=jobOf(k))):'élève';if(s==='adulte'){d.traits=traitsOf(k);d.minor=0}}return d}
window.kidCost=function(){let c=0;for(const k of KD()){const s=stage(k);if(s==='bébé')c+=1500;else if(s==='enfant')c+=2500+(k.sch?5000:0);else if(s==='ado')c+=4000+(k.sch?8000:0)}return c};
const KACT={play:['🎲 Jouer ensemble','+lien · +joie',0,k=>{k.bond+=6;k.joy+=8}],hw:['📚 Aider aux devoirs','+éducation',0,k=>{k.edu+=5;k.bond+=2}],gift:['🎁 Offrir un cadeau','+joie · +lien',5000,k=>{k.joy+=14;k.bond+=5}],scold:['😠 Gronder','+discipline · −lien',0,k=>{k.disc+=8;k.bond-=5;k.joy-=4}],trip:['🏞️ Sortie en famille','++lien · ++joie',20000,k=>{k.bond+=8;k.joy+=12}]};
ZA.kact=a=>{const k=KD().find(x=>x.id===a.dataset.id),x=KACT[a.dataset.v],l=L();if(!k||!x)return;if(stage(k)==='adulte')return;const c=ro(x[2]*wf(),1000);if(k.did[a.dataset.v]===l.day)return toast('Une fois par jour');if(l.cash<c)return toast('Il faut '+F_(c));
 if(c)cash(-c,x[0].replace(/^\S+\s/,'')+' · '+k.n);k.did[a.dataset.v]=l.day;x[3](k);['edu','joy','bond','disc'].forEach(q=>k[q]=cl_(k[q],0,100));l.mo=cl_(l.mo+2,0,100);addXp(3);toast(k.n+' : '+x[1]);save();renderOv()};
ZA.ksch=a=>{const k=KD().find(x=>x.id===a.dataset.id);if(!k)return;k.sch=k.sch?0:1;toast(k.sch?'🏫 '+k.n+' est inscrit·e en école privée':'École publique');save();renderOv()};
ZA.kchat=a=>{const k=KD().find(x=>x.id===a.dataset.id);if(!k)return;ensureKidChar(k);view.ov={t:'chat',id:k.id};renderOv()};
const bar=(i,t,x,c)=>`<div class="ctl"><span>${i} ${t}</span><div style="flex:1;min-width:90px;margin:0 8px"><div class="gauge"><i style="width:${Math.round(x)}%;background:${c}"></i></div></div><b>${Math.round(x)}</b></div>`;
EXT.ov.kids=function(){migrate();syncKids();const ks=KD(),l=L();
 setOv(page('👨‍👩‍👧 Mes enfants',ks.length?ks.length+' enfant'+(ks.length>1?'s':''):'Aucun enfant',`<p class="note">Tes enfants grandissent avec le temps. Plus tu passes de temps avec eux, plus ils t’aiment et réussissent. Dès l’âge de 6 ans ils peuvent discuter avec toi, et une fois adultes ils vivent leur vie : métier, argent, politique, famille… Coût actuel : <b>${F_(kidCost())}/jour</b>.</p>
 ${ks.map(k=>{const s=stage(k),ad=s==='adulte',d=KIDEF(k);return `<div class="card2"><b>${EMO(k)} ${esc(k.n)}</b> <small>· ${age(k)} ans · ${s}${ad&&k.job?' · '+esc(k.job):''}</small>
 ${bar('🎓','Éducation',k.edu,'#6366f1')}${bar('😊','Joie',k.joy,'#f59e0b')}${bar('❤️','Lien avec toi',k.bond,'#ef4444')}
 ${ad?`<div class="row2"><button data-act="Z" data-k="kchat" data-id="${k.id}">💬 Lui parler</button></div>${k.biz?'<p class="note">💼 Il/elle gère un commerce financé par toi.</p>':''}`:`<div class="row2" style="flex-wrap:wrap">${Object.entries(KACT).map(([q,x])=>`<button class="ghost" data-act="Z" data-k="kact" data-id="${k.id}" data-v="${q}" ${k.did[q]===l.day?'disabled':''}>${x[0]}${x[2]?' ('+F_(ro(x[2]*wf(),1000))+')':''}</button>`).join('')}</div>
 <div class="row2"><button class="ghost" data-act="Z" data-k="ksch" data-id="${k.id}">${k.sch?'🏫 École privée ✔ (retirer)':'🏫 Passer en école privée (+éducation)'}</button>${s!=='bébé'?`<button data-act="Z" data-k="kchat" data-id="${k.id}">💬 Parler</button>`:''}</div>`}</div>`}).join('')||'<p class="note">Tu n’as pas encore d’enfant. Fonde une famille dans « Vie de couple ».</p>'}`))};
/* prompt IA pour enfants */
const _sys=sys;sys=function(def,st,dir){if(!def||!def.kid)return _sys(def,st,dir);const k=KD().find(x=>x.id===def.id)||{bond:60,edu:50},ad=!def.minor&&stage(k)==='adulte',nm=uname(st)||S.me.name||'papa/maman',facts=((S.w14||{}).facts||{})[def.id]||[];
 const tone=k.bond>=65?'affectueux(se), proche':k.bond<35?'distant(e), un peu rebelle, tu reproches parfois à ton parent de ne pas avoir été assez présent':'normal, tantôt tendre tantôt taquin';
 return `Tu es ${def.name}, ${def.g==='f'?'fille':'fils'} de ${nm} (le joueur), ${def.age} ans, ${ad?'métier : '+def.job+', adulte indépendant(e)':'encore enfant/ado qui va à l’école'}. Personnage fictif de l’application Le Cercle, créée par Samuel. Caractère : ${(def.traits||[]).join(', ')}. Avec ton parent tu es ${tone}.
RÈGLES : français naturel d’ivoirien de ton âge, 1 à 3 messages courts séparés par une ligne vide, sans markdown. ${ad?'Tu parles d’adulte à adulte avec ton parent : ta vie, ton travail, l’argent, la politique du village, ta famille.':'Tu parles comme un enfant/ado de '+def.age+' ans : école, copains, jeux, foot, demandes de petits cadeaux ; ton vocabulaire est simple.'} Tu es un enfant : AUCUN sujet romantique, sexuel ou violent avec ton parent. Tu réponds avec émotion si on te gronde ou te félicite. Ne répète pas les mêmes phrases.${facts.length?'\nTa vie récente (vraie, parles-en si ça vient naturellement) : '+facts.map(f=>f.t+(f.why?' ('+f.why+')':'')).join(' | '):''}${(st.facts||[]).length?'\nCe que tu sais de ton parent : '+st.facts.join(' | '):''}`};
/* un enfant ne peut jamais « accepter d’être en couple » */
const _rc=react;react=function(def,st,f,p){const r=_rc(def,st,f,p);if(def&&def.kid&&r&&r.dir)r.dir=null;return r};
/* ===== Messages à choix (événements) ===== */
const _bub=bub;bub=function(m){let h=_bub(m);if(m.opts){const s=m.os;h=h.replace('<span class="tm">','<div class="akb">'+(s==null?m.opts.map((o,i)=>`<button ${i?'class="ghost" ':''}data-act="Z" data-k="opt" data-m="${m.id}" data-i="${i}">${esc(o)}</button>`).join(''):'<small class="aks ok">✔ '+esc(m.opts[s])+'</small>')+'</div><span class="tm">')}return h};
ZA.opt=a=>{const id=openChat;if(!id)return;const m=(S.chats[id]||[]).find(x=>x.id===a.dataset.m);if(!m||!m.opts||m.os!=null)return;const i=+a.dataset.i;m.os=i;const k=KD().find(x=>x.id===id),st=cst(id),l=L(),v=vS();
 if(m.ev==='pol'&&k){if(i===0){k.bond=cl_(k.bond+6,0,100);k.pol=1;const role=({'médecin':'sante','médecine':'sante','avocat':'secu','avocate':'secu','ingénieur':'travaux','ingénieure':'travaux','enseignant':'edu','enseignante':'edu','comptable':'finance','chef d’entreprise':'finance','cheffe d’entreprise':'finance','journaliste':'culture'})[k.job]||'culture';
   if(v.me){const r=vrNew();r.cons=r.cons||{};if(!r.cons[role]){r.cons[role]={n:k.n+' '+lastName(),sk:4,sal:0,kid:k.id};inc(id,'Merci ! Je te servirai de conseiller bénévole, je ne te décevrai pas 💪');news('🧑🏾‍💼',k.n+' '+lastName()+' devient conseiller·ère de son parent le maire.',{me:1,pub:1})}else inc(id,'Merci ! Je ferai campagne pour toi 💪')}
   else{S.camp=(S.camp||0)+.05;inc(id,'Merci ! Je ferai campagne à tes côtés 💪');news('🗳️',k.n+' '+lastName()+' soutient la candidature de '+S.me.name+'.',{me:1})}}
  else{k.bond=cl_(k.bond-8,0,100);k.pol=-1;k.polDay=l.day;inc(id,'Très bien… mais je ferai mon chemin sans toi.')}}
 else if(m.ev==='marry'&&k){const c=ro(120000*wf(),1000);if(i===0&&l.cash>=c){cash(-c,'Mariage de '+k.n);k.bond=cl_(k.bond+8,0,100);l.rep=cl_(l.rep+4,0,100);inc(id,'Merci pour tout 😭 Tu es le meilleur/la meilleure !');news('💍',k.n+' '+lastName()+', enfant de '+S.me.name+', se marie.',{me:1,pub:1})}else{if(i===0)toast('Il faut '+F_(c));k.bond=cl_(k.bond-(i===0?0:5),0,100);inc(id,i===0?'Pas de souci, on fera plus simple.':'Je comprends, on fera sans toi.')}}
 save();refreshChat()};
function kidEvent(k,d){const id=k.id,l=L(),r=Math.random(),st=S.c[id];if(!st)return;const sc=wf();
 if(r<.28){const a=ro(cl_(4000*sc,5000,3000000),1000);inc(id,pk_(['Papa/Maman, j’ai un petit souci d’argent… tu peux m’aider de '+F_(a)+' ? 🙏','Je suis un peu à sec ce mois-ci. '+F_(a)+' me sauveraient 🙏']),{ask:{a,s:0,day:l.day,n:0}});}
 else if(r<.45&&!k.biz&&k.edu>=45){const a=ro(cl_(150000*sc,200000,60000000),10000);inc(id,'J’ai un projet : ouvrir mon propre commerce. Il me manque '+F_(a)+'. Tu m’aides ? Je te promets des dividendes 💼',{ask:{a,s:0,day:l.day,n:0,k:'biz'}})}
 else if(r<.6&&k.edu>=55&&!k.pol){inc(id,'Je pense me présenter à la mairie pour changer des choses. Tu me soutiens ?',{opts:['Je te soutiens','Reste hors de la politique'],ev:'pol'});news('🗳️',k.n+' '+lastName()+' envisage de se lancer en politique.',{me:1})}
 else if(r<.72&&!k.wed&&k.bond>=30){k.wed=1;inc(id,'J’ai une grande nouvelle : je me marie ! 💍 Tu veux m’aider pour la cérémonie ?',{opts:['Je paie le mariage','Débrouille-toi'],ev:'marry'})}
 else if(r<.85){const j=pk_(['Je viens d’être augmenté(e) au travail ! 🎉','Journée de dingue au boulot, mais ça avance 😅','Je mets de l’argent de côté pour mon avenir 💪']);inc(id,j);addFact(id,'a de bonnes nouvelles au travail')}
 else if(k.bond<35){const a=ro(cl_(8000*sc,10000,5000000),1000);inc(id,'J’ai fait une bêtise… j’ai besoin de '+F_(a)+' pour régler ça. Ne me juge pas 😞',{ask:{a,s:0,day:l.day,n:0}});}
 k.ev=l.day}
function addFact(id,t,why){const w=S.w14=S.w14||{facts:{},feed:[]};const a=w.facts[id]=w.facts[id]||[];a.unshift({t,why:why||'',day:L().day});if(a.length>4)a.length=4}
/* dividendes quand l'enfant a un commerce financé */
const _ap=ZA.askpay;ZA.askpay=function(a){const id=openChat,m=id&&(S.chats[id]||[]).find(x=>x.id===a.dataset.m),was=m&&m.ask&&m.ask.s;_ap(a);if(m&&m.ask&&m.ask.s===1&&was!==1&&m.ask.k==='biz'){const k=KD().find(x=>x.id===id);if(k){k.biz={cap:m.ask.a,day:L().day};news('💼',k.n+' '+lastName()+' ouvre un commerce financé par '+S.me.name+'.',{me:1,pub:1});inc(id,'Je te rends fier(ère), promis ! 💼')}}};
/* ===== Infos du monde (vérifiables : ce que les IA racontent est vrai) ===== */
const ACTS=[['a commencé la boxe','parce que son oncle lui a dit que ça forge le caractère','boxe',1],['s’est mis(e) à la couture','après avoir vu sa tante bien gagner sa vie avec','couture',1],['a ouvert une petite buvette','parce qu’il/elle en avait assez d’attendre un emploi','buvette',1],['a repris des cours du soir','pour décrocher un meilleur poste','cours du soir',1],['a acheté une moto d’occasion','pour se déplacer plus vite au marché','moto',1],['s’est inscrit(e) dans une chorale','après avoir été invité(e) par une voisine','chorale',1],['a commencé une tontine','sur le conseil de sa mère','tontine',1],['s’est disputé(e) avec un voisin','à cause d’un terrain mal délimité','dispute',0],['a perdu son emploi','suite à la fermeture de son atelier','emploi',-1],['est tombé(e) malade (palu)','après plusieurs nuits sans moustiquaire','palu',-1],['est endetté(e)','à cause de frais de scolarité inattendus','dette',-1],['s’est mis(e) au maraîchage','parce que son grand-père lui a légué un lopin','maraîchage',1],['a décroché une promotion','après des mois de travail acharné','promo',1],['a rejoint l’équipe de foot du quartier','parce que ses amis l’ont motivé(e)','foot',1]];
const ge=(t,g)=>t.replace(/\(e\)/g,g==='f'?'e':'').replace(/il\/elle/g,g==='f'?'elle':'il').replace(/\bson\/sa\b/g,g==='f'?'sa':'son').replace(/lui a/g,'lui a');
const fp=t=>/^a /.test(t)?'j’ai '+t.slice(2):/^s’est /.test(t)?'je me suis '+t.slice(6):/^est /.test(t)?'je suis '+t.slice(4):t;
function worldTick(){const w=S.w14=S.w14||{facts:{},feed:[]},ids=Object.keys(S.c).filter(id=>getDef(id)&&!['coach','rose','group'].includes(id)&&!(getDef(id).kid));if(!ids.length)return;
 const n=Math.min(ids.length,1+Math.floor(Math.random()*3));for(let i=0;i<n;i++){const id=pk_(ids),d=getDef(id),st=S.c[id],ac=pk_(ACTS),t=ge(ac[0],d.g),why=ge(ac[1],d.g);
  if(w.feed.some(f=>f.id===id&&f.k===ac[2]&&L().day-f.day<10))continue;
  w.feed.unshift({id,name:d.name,emo:d.emo||'🙂',t,why,k:ac[2],day:L().day,mood:ac[3],ts:Date.now()});if(w.feed.length>60)w.feed.length=60;addFact(id,t,why);
  if(st.aff>=30&&Math.random()<.3)inc(id,pk_(['Au fait, ','Je voulais te dire : ','Tiens, une nouvelle : '])+fp(t)+(ac[3]<0?' 😞':' 😄'))}}
EXT.ov.world=function(){const w=S.w14=S.w14||{facts:{},feed:[]},l=L();
 setOv(page('🌍 Infos du monde','La vie des personnages',`<p class="note">Ce que font les personnages est <b>réel</b> dans le jeu : ils s’en souviennent et en parlent dans leurs conversations. Tu peux les féliciter ou les aider.</p>
 ${w.feed.slice(0,30).map((f,i)=>`<div class="card2"><b>${esc(f.emo)} ${esc(f.name)}</b> ${esc(f.t)}<p class="note">${esc(f.why)} · jour ${f.day}</p><div class="row2"><button class="ghost" data-act="Z" data-k="wchat" data-id="${f.id}">💬 En parler</button>${f.mood<0&&!f.helped?`<button data-act="Z" data-k="whelp" data-i="${i}" ${l.cash>=ro(8000*wf(),1000)?'':'disabled'}>🤝 Aider (${F_(ro(8000*wf(),1000))})</button>`:f.mood>0&&!f.cong?`<button class="ghost" data-act="Z" data-k="wcong" data-i="${i}">👏 Féliciter</button>`:''}</div></div>`).join('')||'<p class="note">Il ne se passe encore rien : la vie suit son cours, reviens après quelques journées.</p>'}`))};
ZA.wchat=a=>{if(!S.c[a.dataset.id])return;view.ov={t:'chat',id:a.dataset.id};renderOv()};
ZA.wcong=a=>{const f=S.w14.feed[+a.dataset.i];if(!f||f.cong)return;f.cong=1;const st=S.c[f.id];if(st){st.aff=cl_(st.aff+1.2,0,100);st.mood=cl_(st.mood+.4,-3,3)}toast('👏 Félicitations envoyées');save();renderOv()};
ZA.whelp=a=>{const f=S.w14.feed[+a.dataset.i],l=L();if(!f||f.helped)return;const c=ro(8000*wf(),1000);if(l.cash<c)return;cash(-c,'Aide à '+f.name);f.helped=1;const st=S.c[f.id];if(st){st.aff=cl_(st.aff+4,0,100);st.mood=cl_(st.mood+1,-3,3);inc(f.id,'Tu m’as sauvé(e) la mise, merci du fond du cœur 🙏');addFact(f.id,'a été aidé(e) par toi','ça va mieux')}news('🤝',S.me.name+' a aidé '+f.name+'.',{me:1});save();renderOv()};
/* le monde influence ce que disent les IA */
const _s2=sys;sys=function(def,st,dir){let t=_s2(def,st,dir);const f=((S.w14||{}).facts||{})[def&&def.id];if(f&&f.length&&!def.kid)t+='\nTa vie ces derniers jours (VRAI, tu peux en parler naturellement si ça vient) : '+f.map(x=>x.t+(x.why?' ('+x.why+')':'')).join(' | ')+'.';return t};
/* ===== Associations ===== */
const AT=[['tontine','🤝 Tontine solidaire','Cotisations qui financent les projets des membres',1.2],['foot','⚽ Club de football','Tournois, fierté du quartier',1.2],['femmes','👩🏾‍🌾 Association des femmes','Entraide et petits commerces',1.4],['jeunes','🎓 Club des jeunes','Soutien scolaire et sport',1.2],['coop','🌾 Coopérative agricole','Meilleurs prix pour les planteurs',1.8],['culture','🎭 Troupe culturelle','Danse, musique et fêtes',1.2]];
const AS=()=>S.asc=S.asc||[];
const acost=()=>ro(20000*Math.pow(wf(),.7),1000);
EXT.ov.assoc=function(){const as=AS(),l=L(),c=acost(),cands=Object.keys(S.c).filter(id=>getDef(id)&&!['coach','rose','group'].includes(id)&&!getDef(id).kid&&S.c[id].aff>=30);
 setOv(page('🤝 Associations','Le tissu social du village',`<p class="note">Fonde des associations : elles réunissent des amis et des habitants, font vivre le village (+bonheur) et te donnent du prestige. Les membres cotisent tous les 2 jours.</p>
 ${as.map((x,i)=>{const T=AT.find(t=>t[0]===x.t),mem=x.mem.map(id=>getDef(id)).filter(Boolean);return `<div class="card2"><b>${T[1]} · ${esc(x.n)}</b> <small>Niv. ${x.lvl}</small><div class="kpis"><div><small>Membres</small><b>${x.mem.length+x.vill}</b></div><div><small>Caisse</small><b>${F_(x.fund)}</b></div><div><small>Bonus bonheur</small><b>+${(x.lvl*T[3]).toFixed(1)}</b></div></div><p class="note">${mem.map(d=>esc(d.name.split(' ')[0])).join(', ')||'Aucun ami membre'}${x.vill?' + '+x.vill+' habitants':''}</p>
 <div class="row2" style="flex-wrap:wrap"><button class="ghost" data-act="Z" data-k="ainv" data-i="${i}">➕ Inviter un ami</button><button class="ghost" data-act="Z" data-k="aact" data-i="${i}" data-v="event" ${l.cash>=ro(20000*wf(),1000)?'':'disabled'}>🎉 Événement (${F_(ro(20000*wf(),1000))})</button><button class="ghost" data-act="Z" data-k="aact" data-i="${i}" data-v="proj" ${x.fund>=ro(100000*wf(),1000)?'':'disabled'}>🏗️ Projet commun (${F_(ro(100000*wf(),1000))} de la caisse)</button><button class="ghost" data-act="Z" data-k="aact" data-i="${i}" data-v="don" ${l.cash>=10000?'':'disabled'}>💰 Verser ${F_(10000)}</button></div></div>`}).join('')}
 <h3>Fonder une association (${F_(c)})</h3>${AT.map(t=>`<div class="ctl"><span>${t[1]}<br><small>${t[2]}</small></span><div><button data-act="Z" data-k="anew" data-v="${t[0]}" ${l.cash>=c?'':'disabled'}>Fonder</button></div></div>`).join('')}`))};
ZA.anew=a=>{const l=L(),c=acost(),T=AT.find(t=>t[0]===a.dataset.v);if(!T||l.cash<c)return;cash(-c,'Fondation : '+T[1].replace(/^\S+\s/,''));const nm=T[1].replace(/^\S+\s/,'')+' de '+(vS().name||'Nouvelle-Aube');AS().push({id:Date.now()+'',t:T[0],n:nm,found:l.day,fund:0,mem:[],vill:3+Math.floor(Math.random()*5),lvl:1,ev:0});l.rep=cl_(l.rep+3,0,100);addXp(20);news('🤝','Naissance de l’association « '+nm+' », présidée par '+S.me.name+'.',{me:1,pub:1});toast('🤝 Association fondée !',3500);save();renderOv()};
ZA.ainv=a=>{const x=AS()[+a.dataset.i];if(!x)return;const c=Object.keys(S.c).filter(id=>getDef(id)&&!['coach','rose','group'].includes(id)&&!getDef(id).kid&&!x.mem.includes(id));if(!c.length)return toast('Personne à inviter');const id=pk_(c),st=S.c[id],d=getDef(id);
 if(Math.random()<.2+st.aff/130){x.mem.push(id);st.aff=cl_(st.aff+1.5,0,100);toast('✅ '+d.name+' rejoint '+x.n);inc(id,'Avec plaisir, j’ai rejoint « '+x.n+' » 😊')}else{toast('❌ '+d.name+' refuse pour l’instant');inc(id,'Merci de la proposition, mais je n’ai pas le temps en ce moment 😅')}save();renderOv()};
ZA.aact=a=>{const x=AS()[+a.dataset.i],l=L(),v=a.dataset.v;if(!x)return;
 if(v==='don'){if(l.cash<10000)return;cash(-10000,'Caisse de l’association');x.fund+=10000}
 else if(v==='event'){const c=ro(20000*wf(),1000);if(l.cash<c)return;cash(-c,'Événement : '+x.n);l.rep=cl_(l.rep+3,0,100);l.mo=cl_(l.mo+5,0,100);x.ev++;news('🎉','« '+x.n+' » organise un événement et le village s’amuse.',{me:1,pub:1});toast('🎉 Événement réussi')}
 else{const c=ro(100000*wf(),1000);if(x.fund<c)return;x.fund-=c;x.lvl=Math.min(10,x.lvl+1);l.rep=cl_(l.rep+3,0,100);addXp(15);news('🏗️','« '+x.n+' » réalise un projet commun pour le village.',{me:1,pub:1});toast('🏗️ Projet réalisé : niveau '+x.lvl)}
 save();renderOv()};
const _hp=VIL.happy;VIL.happy=function(v){let h=_hp(v);let b=0;AS().forEach(x=>{const T=AT.find(t=>t[0]===x.t);b+=x.lvl*(T?T[3]:1)});return Math.round(cl_(h+Math.min(10,b),0,100))};
/* ===== Journal partagé (Firestore : collection « news ») ===== */
window.NEWSR=window.NEWSR||[];
window.newsPub=function(ic,t){try{if(!FR||!FR.user||!FR.db)return;FR.db.collection('news').add({uid:FR.user.uid,by:S.me.name||'Joueur',ic,t:String(t).slice(0,200),ts:Date.now()}).catch(()=>{})}catch(e){}};
async function newsPull(){try{if(!FR||!FR.user||!FR.db)return;const q=await FR.db.collection('news').orderBy('ts','desc').limit(30).get();window.NEWSR=q.docs.map(d=>d.data()).filter(x=>x.uid!==FR.user.uid)}catch(e){}}
setInterval(newsPull,90000);setTimeout(newsPull,7000);
/* ===== Chances électorales : campagne, rival ===== */
const _w=window.winP;window.winP=function(){let p=_w();p+=(S.camp||0);if(S.rival)p-=.08;return Math.max(.03,Math.min(.95,p))};
/* ===== Passage d'une journée ===== */
const _l=lifeDay;lifeDay=function(){_l();const l=L(),out=l.last||[];migrate();syncKids();
 const ks=KD();if(ks.length){const cost=kidCost();if(cost){cash(-cost,'Enfants');out.push('👶 Enfants : −'+F_(cost))}
  for(const k of ks){const s0=k._s||stage(k),s=stage(k);k._s=s;
   if(s!=='adulte'){k.edu=cl_(k.edu+.4+(k.sch?1.2:0),0,100);k.bond=cl_(k.bond-(k.did&&Object.values(k.did).includes(l.day)?0:.6),0,100);k.joy=cl_(k.joy+(k.bond-50)/60-.3,0,100)}
   if(s0!==s&&(s==='enfant'||s==='ado'||s==='adulte')){ensureKidChar(k);if(s==='adulte'){news('🎓',k.n+' '+lastName()+', enfant de '+S.me.name+', est devenu'+(k.g==='f'?'e':'')+' adulte.',{me:1,pub:1});toast('🎓 '+k.n+' est maintenant adulte ! Tu peux lui parler.',4500);out.push('🎓 '+k.n+' est adulte : il/elle est maintenant un personnage avec qui discuter.');const d=KIDEF(k);if(d){d.traits=traitsOf(k);d.job=k.job||(k.job=jobOf(k));d.age=18+Math.floor((l.day-k.born-ADULT)*SCALE)}}else out.push('🧒 '+k.n+' grandit : '+s+'.')}
   if(s!=='bébé')ensureKidChar(k);
   if(s==='adulte'){const d=KIDEF(k);if(d)d.age=Math.max(18,age(k));
    if(k.biz&&l.day%3===0){const dv=Math.round(k.biz.cap*(.015+Math.random()*.03));cash(dv,'Dividendes de '+k.n);out.push('💼 Dividendes du commerce de '+k.n+' : +'+F_(dv))}
    if(l.day-(k.ev||0)>=4&&l.day-k.born>=ADULT+2&&Math.random()<.35&&S.c[k.id])kidEvent(k,d);
    if(k.pol===-1&&k.polDay&&l.day-k.polDay>=6&&!S.rival&&vS().me){S.rival=k.id;news('⚔️',k.n+' '+lastName()+' se présente contre son parent '+S.me.name+' à la mairie !',{me:1,pub:1});out.push('⚔️ '+k.n+' se présente contre toi aux prochaines élections.')}}}}
 S.camp=Math.max(0,(S.camp||0)*.96);
 AS().forEach(x=>{if(l.day%2===0){const c=Math.round((x.mem.length+x.vill)*400*Math.max(1,wf()*.6));x.fund+=c}});
 if(Math.random()<.7)worldTick();
 l.last=out;save();if(typeof rr==='function')rr()};
})();
