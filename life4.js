'use strict';
/* ===== Le Cercle — LIENS : émotions humaines, argent avec les personnages, sorties, professeur, rappels, sauvegarde cloud, fluidité ===== */
const hsh=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const hrs=ms=>ms/36e5;
window.EDIRS=window.EDIRS||{};
function bond(){S.bond=S.bond||{lastIn:0,gifts:{}};return S.bond}
function temper(d){const t=(d.traits||[]).join(' ').toLowerCase(),h=hsh(d.id),coach=d.kind==='coach';return{pride:!coach&&(/fier|orgueil|prétentieu|vaniteu|arrogan|ambitieu|sûr/.test(t)||h%100<26),jealous:!coach&&(/jalou|possessi|passionn/.test(t)||(h>>3)%100<50),hot:/colér|impulsi|têtu|direct|fougueu|bruyant/.test(t)||(h>>5)%100<40,clingy:/sensible|attach|affectueu/.test(t)||(h>>7)%100<30}}
/* ---------- Accords au féminin / masculin ---------- */
const _fill=fill;fill=function(t,d,st,c){let r=_fill(t,d,st,c);const f=d&&d.g==='f';return f?r.replace(/furieux\(se\)/g,'furieuse').replace(/\(e\)/g,'e').replace(/frère\/sœur/gi,'sœur').replace(/fou\/folle/g,'folle'):r.replace(/\(e\)/g,'').replace(/furieux\(se\)/g,'furieux').replace(/frère\/sœur/gi,'frère').replace(/fou\/folle/g,'fou')};
/* ---------- Émotions ---------- */
function emoGet(st){const e=st.emo;if(!e||!e.k)return null;const v=e.v-hrs(Date.now()-e.ts)/(e.k==='hurt'?30:14);return v<=.25?null:{k:e.k,v:Math.min(3,v),why:e.why}}
function emoSet(st,k,v,why){const c=emoGet(st);if(c&&c.v>v+.5&&c.k!==k)return;st.emo={k,v:Math.min(3,(c&&c.k===k?c.v:0)+v),ts:Date.now(),why:why||(c&&c.k===k?c.why:'')}}
function emoSoft(st,x){const c=emoGet(st);if(c)st.emo={k:c.k,v:Math.max(0,c.v-x),ts:Date.now(),why:c.why}}
const EMOT={angry:'Tu es en COLÈRE contre lui/elle (%w) : réponses sèches et courtes, reproches, ironie, tu peux menacer de ne plus répondre. Tu ne t’excuses pas facilement et tu ne pardonnes pas en une phrase.',
 sad:'Tu es TRISTE (%w) : ton ton est bas, tu hésites (« … »), tu te confies à moitié, tu peux dire que ça te fait mal.',
 jealous:'Tu es JALOUX/JALOUSE (%w) : questions insistantes (« c’est qui ? »), sous-entendus, ironie blessée, besoin d’être rassuré(e).',
 hurt:'Ton cœur est brisé après la rupture : tu alternes colère, tristesse et envie de revenir. Tu peux demander pardon, dire que tu veux qu’on reste ensemble, ou te montrer froid(e) par fierté.',
 arrogant:'Tu es dans un moment PRÉTENTIEUX/ARROGANT : tu te vantes un peu, tu prends de haut, tu relativises les problèmes des autres, sans être cruel(le).',
 clingy:'Tu es COLLANT(E) et anxieux(se) : tu demandes souvent où il/elle est et tu as peur d’être abandonné(e).',
 cold:'Tu es DISTANT(E) et froid(e) : réponses minimales, tu ne te livres plus.',
 happy:'Tu es de TRÈS BONNE HUMEUR : enthousiaste, tu taquines, tu relances la conversation.'};
const HUMAN='STYLE HUMAIN : messages courts et spontanés comme sur WhatsApp, pas de phrases parfaites ni de ton d’assistant ; abréviations naturelles (mdr, tkt, jsp) et émojis avec modération ; tu as des humeurs, des désaccords : tu peux refuser, bouder, te vexer, relancer, changer de sujet. Tu réagis à ce qui a été dit plus haut. Aucune liste, aucun markdown.';
window.emoPrompt=function(d,st){const e=emoGet(st),tp=temper(d);let s='\n'+HUMAN;
 if(e)s+='\nÉTAT ÉMOTIONNEL ACTUEL (intensité '+e.v.toFixed(1)+'/3) : '+EMOT[e.k].replace('%w',e.why||'raison personnelle');
 if(tp.pride)s+='\nTon caractère : fier(ère), un peu prétentieux(se) — tu aimes montrer ta réussite et tu relativises les soucis des autres, tout en tenant à la personne.';
 if(tp.jealous&&(st.couple||st.aff>=55))s+='\nTu es plutôt jaloux(se) : un autre prénom cité, un retard ou un silence t’inquiète.';
 if(st.ex)s+='\nVous êtes séparés (c’est lui/elle ou toi qui a rompu). Tu en souffres encore. Selon l’intensité : rancune, tristesse, ou envie de renouer.';
 if(st.ask)s+='\nTu as demandé '+st.ask.amt+' F à la personne pour te dépanner et tu attends sa réponse.';
 const w=L().cash;s+='\nSituation financière de la personne : '+(w<2000?'très serrée':w<30000?'modeste':'aisée')+'.';return s};
/* ---------- Messages spontanés ---------- */
const LN={
 miss:['Salut {n}, ça fait un bail ! Tu vas bien ?','Hey {n}, tu m’as oublié(e) ou quoi ? {e}','Coucou {n}, je pensais à toi. Quoi de neuf ?','Eh {n} ! Tu fais quoi de beau ces jours-ci ?'],
 missC:['Tu me manques {n} {e}','Tu es où ? Je m’inquiète un peu…','Bonne journée mon cœur, ne m’oublie pas 😘','Ça fait longtemps que tu ne m’as pas écrit… tout va bien ?'],
 neglectA:['Ok donc maintenant tu ne réponds plus. Très bien.','Tu as le temps pour tout le monde sauf pour moi hein.','Je ne comprends pas ton silence, {n}. Vraiment pas.'],
 neglectS:['Je me sens un peu seul(e) en ce moment…','Tu me manques et toi tu ne dis rien. Ça fait mal.','J’espère que tout va bien de ton côté… moi pas trop.'],
 jealous:['Au fait, c’est qui cette personne dont tu parlais ? 🤨','Tu passes beaucoup de temps avec les autres ces temps-ci…','Je dis rien mais j’ai bien vu hein.'],
 exAngry:['Après tout ce qu’on a vécu, tu pars comme ça ? Tu me dégoûtes.','Je n’arrive pas à croire que tu aies fait ça. Je suis furieux(se).','Ne me réponds pas. Je suis trop en colère là.'],
 exSad:['Je n’arrive pas à dormir… tout me rappelle toi.','Je pensais qu’on était bien ensemble. Pourquoi ?','J’ai relu nos messages. Je pleure comme un(e) idiot(e).'],
 exBeg:['Pardon {n}. Je sais que j’ai mal fait. Je veux qu’on reste ensemble, s’il te plaît.','Donne-moi une dernière chance. Je vais changer, je te le promets.','Je ne veux pas te perdre. On peut se parler, juste cinq minutes ?'],
 exCold:['C’est bon, j’ai tourné la page. Prends soin de toi.','Je n’ai plus rien à te dire. Bonne continuation.'],
 ask:['Dis {n}, tu peux me dépanner de {amt} F ? Je te rends dès que possible 🙏','Frère/sœur, j’ai un souci, {amt} F pour ce week-end, c’est possible ? Je te rends vite.','Je suis un peu serré(e) ce mois-ci. Tu peux m’aider avec {amt} F ?'],
 gift:['Tiens {n}, je t’ai envoyé {amt} F. Ne dis rien, c’est pour toi 😉','J’ai pensé à toi, je t’ai envoyé {amt} F. Fais-toi plaisir !','Petit coup de pouce : {amt} F pour toi. Prends soin de toi.']};
function lnFill(k,d,st,amt){return fill(pk(LN[k]),d,st,{name:uname(st)}).replace(/\{amt\}/g,fmt(amt||0))}
function localNotif(title,body,tag){try{if(document.hidden&&'Notification' in window&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:'icon-192.png',badge:'icon-192.png',tag:tag||'cercle'}))}catch(e){}}
function charSay(id,t){const d=getDef(id),st=cst(id);addMsgSilent(id,{f:'them',type:'text',t});st.unread=(st.unread||0)+1;st.pAt=Date.now();if(openChat===id){st.unread=0;refreshChat()}else{if(S.set.notif)toast('💬 '+d.name+' : '+t.slice(0,50));localNotif(d.name,t,id)}save();if(!view.ov&&view.tab==='chats')renderMain()}
function bondTick(){if(!S.me||!S.me.name||!S.chats)return;const now=Date.now(),h=new Date().getHours();if(h<7||h>=23)return;const B=bond();let sent=0;
 for(const id of Object.keys(S.c)){if(sent>=2)break;const d=getDef(id),st=S.c[id];if(!d||d.kind==='group'||d.kind==='coach'||!S.chats[id]||!S.chats[id].length)continue;
  const idle=hrs(now-(st.last||0)),since=hrs(now-(st.pAt||0)),tp=temper(d);
  if(st.ex){const x=st.ex,age=hrs(now-x.at),steps=[[.15,'exAngry'],[7,'exSad'],[28,'exBeg'],[80,'exCold']],nx=steps[x.n||0];if(nx&&age>=nx[0]&&since>2.5&&idle>1){charSay(id,lnFill(nx[1],d,st));x.n=(x.n||0)+1;if(nx[1]==='exBeg')emoSet(st,'sad',1.5,'tu lui manques');sent++}continue}
  if(since<18||idle<20)continue;
  if(st.ask&&hrs(now-st.ask.ts)>72)st.ask=null;
  const r=Math.random();
  if(st.couple&&idle>26){if(idle>60&&tp.hot&&r<.6){emoSet(st,'angry',1.5,'il/elle ne répond plus depuis des jours');charSay(id,lnFill('neglectA',d,st))}else if(idle>60&&r<.4){emoSet(st,'sad',1.5,'le silence');charSay(id,lnFill('neglectS',d,st))}else if(r<.7)charSay(id,lnFill('missC',d,st));else continue;sent++;continue}
  if(st.aff>=35&&idle>20&&r<.55){if(idle>72&&st.aff>=50&&tp.hot&&r<.2){emoSet(st,'angry',1,'longue absence');charSay(id,lnFill('neglectA',d,st))}else charSay(id,lnFill('miss',d,st));sent++;continue}
  if(!st.couple&&d.kind==='friend'&&st.aff>=40&&!st.ask&&hrs(now-(st.askAt||0))>72&&r<.12&&now-B.lastIn>864e5){const amt=pk([1000,1500,2000,3000]);st.ask={amt,ts:now};st.askAt=now;charSay(id,lnFill('ask',d,st,amt));sent++;continue}
  if(st.aff>=70&&L().cash<1500&&now-B.lastIn>864e5&&hrs(now-(st.giftAt||0))>120&&r<.5&&!emoGet(st)){const amt=Math.round((1500+st.aff*30)/100)*100;st.giftAt=now;B.lastIn=now;cash(amt,'Cadeau de '+d.name);charSay(id,lnFill('gift',d,st,amt));toast('💸 '+d.name+' t’a envoyé '+F(amt),4000);sent++}}
 const rx=Object.keys(S.c).find(id=>{const st=S.c[id],d=getDef(id);return d&&temper(d).jealous&&(st.couple||st.aff>=60)&&st.jx&&now-st.jx<12*36e5&&now-st.jx>20*6e4&&!st.jxDone});
 if(rx&&sent<2){const st=S.c[rx];st.jxDone=1;charSay(rx,lnFill('jealous',getDef(rx),st))}}
/* ---------- Réactions pendant la conversation ---------- */
const MONEYQ=/(envoie|envoi|envoy|donne|pr[eê]te|d[ée]panne|besoin d.?argent|un peu d.?argent|mobile money|momo|wave|orange money|transf[eè]re|[0-9]{8,})/i;
const SORRY=/(pardon|d[ée]sol[ée]|excuse|je regrette|je m.?excuse)/i;
const COMEBACK=/(reviens|on se remet|se remettre|reprendre|je t.?aime encore|donne.?moi une chance|retourner ensemble|reste avec moi)/i;
window.bondReact=function(id,d,st,f,text,res){
 if(f.__dir){res.dir=f.__dir;EDIRS[f.__dir]=f.__text;res.fixed=f.__fixed;return}
 const tp=temper(d),t=norm(text||''),e0=emoGet(st);
 if(f.rude||f.pushy)emoSet(st,'angry',f.rude?2:1.2,f.rude?'tu as été désagréable':'tu insistes trop');
 if(f.explicit&&!(st.couple&&st.aff>=70))emoSet(st,'angry',1,'propos déplacés');
 if(SORRY.test(text)&&e0&&['angry','hurt','sad','jealous'].includes(e0.k)){emoSoft(st,1.3);st.aff=Math.min(100,st.aff+1.5)}
 else if((f.love||f.compliment||f.thanks)&&e0&&e0.k!=='hurt')emoSoft(st,.6);
 if(f.joke&&!e0)emoSet(st,'happy',.8,'tu l’as fait rire');
 if(f.compliment&&tp.pride&&!e0)emoSet(st,'arrogant',1,'ça flatte son ego');
 if(f.sad&&!e0&&st.aff>=40)emoSet(st,'sad',.5,'tu vas mal et ça l’affecte');
 // jalousie
 if(d.kind==='date'&&(f.love||f.compliment||f.couple||f.invite))Object.keys(S.c).forEach(o=>{const od=getDef(o);if(o!==id&&od&&od.kind==='date'&&(S.c[o].couple||S.c[o].aff>=55)&&temper(od).jealous){S.c[o].jx=Date.now();S.c[o].jxDone=0}});
 if(st.couple||st.aff>=55){const others=Object.keys(S.c).filter(o=>o!==id&&o!=='group'&&getDef(o)&&getDef(o).kind!=='coach').map(o=>norm(getDef(o).name));
  const hit=others.some(n=>n.length>2&&new RegExp('\\b'+n+'\\b').test(t))||/(ma copine|mon copain|une autre|un autre|mon ex\b)/.test(t);
  if(hit)emoSet(st,'jealous',tp.jealous?2:.9,'tu as parlé d’une autre personne')}
 // retrouvailles
 if(st.ex&&(COMEBACK.test(text)||SORRY.test(text))){const x=st.ex;if(st.aff>=35&&(x.n||0)>=2){f.couple=true;res.dir=decideCouple(d,st,S.partner);if(res.dir==='yes'){st.ex=null;emoSet(st,'happy',2,'on se remet ensemble')}}else{res.dir=null;emoSoft(st,.8)}}
 // argent demandé par le joueur
 if(MONEYQ.test(text)&&/(argent|franc|\bf\b|fcfa|envoi|envoy|pr[eê]te|d[ée]panne|momo|money|wave|transf|[0-9]{8,})/i.test(text)){const r=lendDecision(d,st);
  if(r.ok){cash(r.amt,'Envoyé par '+d.name);bond().lastIn=Date.now();st.lendAt=Date.now();st.ask=null;res.dir='lend';EDIRS.lend='La personne t’a demandé de l’argent et tu viens de lui ENVOYER '+r.amt+' F ('+r.how+'). Annonce-le naturellement, avec ta personnalité.';res.fixed=[fill(pk(r.pride?['Tiens, '+fmt(r.amt)+' F. Essaie de mieux gérer ton argent, hein 😏','C’est envoyé : '+fmt(r.amt)+' F. Ne dis pas que je ne fais rien pour toi 😎']:['Je viens de t’envoyer '+fmt(r.amt)+' F, tu l’as reçu ? {e}','C’est fait, '+fmt(r.amt)+' F envoyés. Dis-moi quand tu l’as.','Voilà, '+fmt(r.amt)+' F. Rends quand tu peux, pas de stress.']),d,st,{name:uname(st)})];
   toast('💸 '+d.name+' t’a envoyé '+F(r.amt),4500);localNotif('💸 '+d.name,'t’a envoyé '+fmt(r.amt)+' F','money')}
  else{res.dir='lendno';EDIRS.lendno='La personne te demande de l’argent et tu REFUSES ('+r.why+'). Refuse de façon naturelle, selon ton humeur et ta personnalité, sans être un robot.';res.fixed=[fill(pk(r.lines),d,st,{name:uname(st)})]}}}
function lendDecision(d,st){const B=bond(),tp=temper(d),e=emoGet(st),now=Date.now();
 if(e&&['angry','hurt','cold'].includes(e.k)&&e.v>1)return{ok:false,why:'tu es fâché(e) contre lui/elle',lines:['Tu viens me demander de l’argent alors qu’on est fâchés ? Non.','Après ce que tu m’as fait ? Certainement pas.']};
 if(st.ex)return{ok:false,why:'vous êtes séparés',lines:['On n’est plus ensemble, {n}. Je ne vais pas t’envoyer d’argent.']};
 const need=st.couple?35:d.kind==='friend'?45:50;if(st.aff<need)return{ok:false,why:'vous n’êtes pas assez proches',lines:['Hmm, on se connaît à peine, {n}. Je ne vais pas t’envoyer d’argent comme ça.','Désolé(e), mais je ne prête pas à quelqu’un que je connais si peu.']};
 if(now-B.lastIn<864e5||hrs(now-(st.lendAt||0))<36)return{ok:false,why:'il/elle t’a déjà aidé(e) récemment',lines:['Je t’ai déjà dépanné(e) il y a peu, {n}. Débrouille-toi un peu !','Pas encore, {n}. Laisse passer quelques jours.']};
 if(/étudi/i.test(d.job)&&Math.random()<.5)return{ok:false,why:'il/elle est fauché(e)',lines:['Je suis fauché(e) en ce moment, désolé(e) {n} 😔','Franchement je n’ai rien à te donner ce mois-ci, je suis étudiant(e).']};
 if(L().cash>150000)return{ok:false,why:'tu n’en as pas besoin',lines:['Toi qui as tant d’argent, tu me demandes ? 😂 Non.']};
 const amt=Math.round(Math.min(/étudi/i.test(d.job)?2000:6000,800+st.aff*45)/100)*100;
 return{ok:true,amt,pride:tp.pride,how:tp.pride?'avec un peu de condescendance':'avec gentillesse'}}
/* ---------- Rupture : réaction humaine ---------- */
const _breakUp=breakUp;breakUp=function(id){const d=getDef(id),st=cst(id);_breakUp(id);st.ex={at:Date.now(),n:0};emoSet(st,'hurt',3,'la rupture');st.emo.v=3};
/* ---------- Argent et sorties dans la discussion ---------- */
const OUT=[['🍽️','Restaurant',6000,3,1],['🎬','Cinéma',3000,2,1],['✈️','Week-end à deux',25000,7,2]];
function sendSys(id,label,key,text,fixed){addMsg(id,{f:'me',type:'text',t:label});botReply(id,label,'text',{__dir:key,__text:text,__fixed:fixed})}
function moneySheet(id){const d=getDef(id),st=cst(id),e=emoGet(st);sheet(`<h3>💰 ${esc(d.name)}</h3><p class="note">Ton argent : <b>${F(L().cash)}</b></p>
 ${st.ask?`<button class="cta" data-act="cm" data-k="help" data-id="${id}">🙏 Aider (${F(st.ask.amt)}) — il/elle te l’a demandé</button><button data-act="cm" data-k="nohelp" data-id="${id}">Refuser poliment</button>`:''}
 ${[500,2000,5000,20000].map(a=>`<button data-act="cm" data-k="give" data-id="${id}" data-v="${a}">💸 Envoyer ${F(a)}</button>`).join('')}
 ${st.couple?`<h3>Sorties à deux</h3>${OUT.map((o,i)=>`<button data-act="cm" data-k="out" data-id="${id}" data-v="${i}">${o[0]} ${o[1]} · ${F(o[2])}</button>`).join('')}`:''}
 <button data-act="closesheet">Fermer</button>`)}
EXT.act.cm=function(a){const id=a.dataset.id,k=a.dataset.k,v=+a.dataset.v,d=getDef(id),st=cst(id),l=L(),B=bond(),day=dayOf();closeSheet();
 if(k==='give'||k==='help'){const amt=k==='help'?st.ask.amt:v;if(l.cash<amt)return toast('Solde insuffisant');const e=emoGet(st);
  if(e&&['angry','hurt'].includes(e.k)&&e.v>=2&&k==='give'&&amt<5000){return sendSys(id,'💸 (j’essaie de t’envoyer '+fmt(amt)+' F)','giftno','Tu es très en colère/blessé(e) : tu REFUSES l’argent que la personne essaie de t’envoyer, tu ne veux pas être « acheté(e) ». L’argent n’est pas débité.',[fill(pk(['Garde ton argent. Ce n’est pas ça que je veux.','Tu crois qu’on règle tout avec de l’argent ? Non.']),d,st,{name:uname(st)})])}
  cash(-amt,'Envoi à '+d.name);B.gifts[day]=(B.gifts[day]||0)+1;const first=B.gifts[day]<=3;
  if(first){st.aff=Math.min(100,st.aff+Math.min(6,.5+amt/2500));st.mood=Math.min(3,st.mood+1);if(k==='help'){st.ask=null;emoSoft(st,1)}else if(e&&e.k==='sad')emoSoft(st,.5)}
  const tp=temper(d),big=amt>=10000;
  sendSys(id,'💸 (je t’envoie '+fmt(amt)+' F)','gift','La personne vient de t’envoyer '+amt+' F'+(k==='help'?' pour t’aider comme tu l’avais demandé':'')+'. Réagis comme toi : '+(tp.pride?'flatté(e) mais fier(ère), tu fais un peu le/la grand(e)':big?'très touché(e) ou gêné(e), tu peux te demander pourquoi autant':'reconnaissant(e) et simple')+'.',[fill(pk(big?['Mais… c’est beaucoup {n} ! Merci, vraiment {e}','Tu es fou/folle ! Merci énormément 🥹']:['Merci {n}, c’est gentil {e}','Oh, tu n’étais pas obligé(e) ! Merci 🙏','Ça tombe bien, merci {n} !']),d,st,{name:uname(st)})]);toast('💸 '+F(amt)+' envoyés à '+d.name);save();return}
 if(k==='nohelp'){const had=st.ask;st.ask=null;st.aff=Math.max(0,st.aff-1);emoSet(st,'sad',.8,'tu as refusé de l’aider');sendSys(id,'Désolé, je ne peux pas t’aider cette fois.','nohelp','La personne refuse de te dépanner de '+(had?had.amt:'quelques')+' F. Réagis avec déception, selon ton caractère (compréhension, vexation ou froideur).',[fill(pk(['Ok… je comprends. Tant pis.','Ah. Bon. Je me débrouillerai alors.','Pas grave {n}, je trouverai autre chose.']),d,st,{name:uname(st)})]);save();return}
 if(k==='out'){const o=OUT[v];if(l.cash<o[2])return toast('Pas assez d’argent');cash(-o[2],o[1]+' avec '+d.name);st.aff=Math.min(100,st.aff+o[3]);st.mood=Math.min(3,st.mood+o[4]);remember('💞',o[1]+' avec '+d.name);addXp(8);sendSys(id,'(on est allés : '+o[1]+')','out','Vous venez de passer un moment ensemble : '+o[1]+'. Tu es heureux(se), tu évoques un petit détail de la sortie et tu remercies avec tendresse (non explicite).',[fill(pk(['Merci pour cette sortie {n}, j’ai passé un super moment {e}','C’était trop bien ! On refait ça bientôt ?']),d,st,{name:uname(st)})]);save()}};
EXT.act.closesheet=()=>closeSheet();
/* ---------- Professeur (docteur) ---------- */
const SUBJ=['Maths','Physique-Chimie','SVT','Français','Histoire-Géo','Économie-Gestion','Anglais','Informatique','Philosophie','Droit'],LVL=['Primaire','Collège','Lycée','Université'];
const P=()=>S.prof=S.prof||{subj:'',lvl:'Lycée',lesson:'',msgs:[],hist:[],quiz:null,busy:0};
function profSys(p){return `Tu es le Pr Diabaté, docteur en sciences de l’éducation, professeur patient et bienveillant, personnage fictif de l’application Le Cercle. Tu donnes un cours sur « ${p.lesson} » (matière : ${p.subj}, niveau : ${p.lvl}) à ${S.me.name}. Règles : explique par petites étapes claires, avec des exemples concrets de la vie quotidienne en Afrique de l’Ouest (FCFA, marché, école…) ; 120 mots maximum par réponse ; termine par UNE petite question pour vérifier la compréhension ; si l’élève se trompe, corrige avec douceur et ré-explique autrement ; texte simple sans tableaux ni listes à puces ; formules en clair (ex : a² + b²). Si tu n’es pas sûr d’un fait, dis-le. Tu es un personnage fictif créé par IA : ne prétends pas être une vraie personne si on te le demande sincèrement.`}
function profBub(m){return `<div class="b ${m.r==='u'?'me':'th'}">${esc(m.t).replace(/\n/g,'<br>')}</div>`}
EXT.ov.prof=function(){const p=P();
 if(p.quiz){const q=p.quiz;if(q.i>=q.items.length){const pts=q.score,n=q.items.length;setOv(page('🎓 Résultat','Pr Diabaté',`<div class="kpis"><div><small>Score</small><b>${pts}/${n}</b></div><div><small>XP</small><b>+${pts*4}</b></div></div><p class="note">${pts===n?'Excellent travail ! 🌟':pts>=n/2?'Bien, mais on peut encore progresser.':'Pas de panique : on reprend la leçon ensemble.'}</p><button class="cta" data-act="pf" data-k="again">Continuer le cours</button><button class="ghost" data-act="pf" data-k="newq">Refaire un quiz</button>`));return}
  const it=q.items[q.i];setOv(page('📝 Quiz','Question '+(q.i+1)+'/'+q.items.length,`<div class="card2"><b>${esc(it.q)}</b></div>${it.c.map((c,i)=>`<button class="ghost" style="width:100%;text-align:left;margin:6px 0" data-act="pf" data-k="ans" data-v="${i}" ${q.done?'disabled':''}>${'ABCD'[i]}. ${esc(c)}</button>`).join('')}${q.done?`<p class="note">${q.ok?'✅ Bravo !':'❌ La bonne réponse : <b>'+'ABCD'[it.a]+'</b>.'} ${esc(it.e||'')}</p><button class="cta" data-act="pf" data-k="next">Suivant</button>`:''}`));return}
 if(!p.lesson){setOv(page('🎓 Professeur','Pr Diabaté, docteur en sciences de l’éducation',`<p class="note">Choisis ta matière et ta leçon. Le professeur explique, vérifie que tu as compris, puis te fait un quiz.</p><h3>Matière</h3><div class="chips">${SUBJ.map(s=>`<button data-act="pf" data-k="subj" data-v="${s}" style="padding:7px 11px;border-radius:12px;border:1px solid var(--line);background:${p.subj===s?'var(--vi)':'var(--card)'};color:#fff">${s}</button>`).join('')}</div><h3>Niveau</h3><div class="chips">${LVL.map(s=>`<button data-act="pf" data-k="lvl" data-v="${s}" style="padding:7px 11px;border-radius:12px;border:1px solid var(--line);background:${p.lvl===s?'var(--vi)':'var(--card)'};color:#fff">${s}</button>`).join('')}</div><h3>Quelle leçon ?</h3><input id="pL" maxlength="80" placeholder="Ex : les fractions, la photosynthèse, la TVA…"><button class="cta" data-act="pf" data-k="start">Commencer le cours</button>${p.hist.length?`<h3>Tes progrès</h3><table class="tbl">${p.hist.slice(-6).reverse().map(h=>`<tr><td>${esc(h.s)} · ${esc(h.l)}</td><td>${h.sc}/${h.n}</td></tr>`).join('')}</table>`:''}`));return}
 setOv(`<div class="chat"><div class="ch"><button class="bk" data-act="back">←</button><div class="av sm" style="--h:200">🎓</div><div class="ci"><b>Pr Diabaté</b><small>${esc(p.subj)} · ${esc(p.lesson)}</small></div><button class="bk" data-act="pf" data-k="change">⋮</button></div><div class="msgs" id="pmsgs">${p.msgs.map(profBub).join('')}${p.busy?'<div class="b th typ"><i></i><i></i><i></i></div>':''}</div>
 <div class="chips" style="padding:6px 10px;overflow-x:auto;white-space:nowrap"><button data-act="pf" data-k="q" data-v="Explique-moi plus simplement." style="padding:6px 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:#fff">🧒 Plus simple</button> <button data-act="pf" data-k="q" data-v="Donne-moi un exemple concret." style="padding:6px 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:#fff">💡 Exemple</button> <button data-act="pf" data-k="q" data-v="Fais-moi un résumé de la leçon." style="padding:6px 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:#fff">📌 Résumé</button> <button data-act="pf" data-k="quiz" style="padding:6px 10px;border-radius:12px;border:0;background:var(--g);color:#fff">📝 Quiz</button></div>
 <div class="comp"><textarea id="pInp" rows="1" placeholder="Pose ta question ou réponds au professeur"></textarea><button class="send" data-act="pf" data-k="send">➤</button></div></div>`);
 const b=$('#pmsgs');if(b)b.scrollTop=b.scrollHeight;const i=$('#pInp');if(i)i.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();EXT.act.pf({dataset:{k:'send'}})}})};
async function profAsk(text,first){const p=P();if(p.busy)return;if(text)p.msgs.push({r:'u',t:text});p.busy=1;rr();
 try{if(!aiAvail())throw new Error('IA indisponible');const hist=p.msgs.slice(-10).map(m=>({role:m.r==='u'?'user':'assistant',content:m.t}));const out=await aiCall([{role:'system',content:profSys(p)},...(first?[{role:'user',content:'Commence le cours : présente brièvement la notion puis explique la première idée.'}]:hist)],{temp:.5,max:520,timeout:25000});p.msgs.push({r:'p',t:out});addXp(1)}
 catch(e){p.msgs.push({r:'p',t:'Je n’arrive pas à me connecter pour l’instant. Vérifie ta connexion, puis repose-moi ta question.'})}
 p.busy=0;save();if(view.ov&&view.ov.t==='prof')rr()}
async function profQuiz(){const p=P();if(p.busy)return;p.busy=1;toast('📝 Le professeur prépare ton quiz…');rr();
 try{const msg=[{role:'system',content:'Tu génères des quiz. Réponds UNIQUEMENT par un tableau JSON valide, sans texte autour.'},{role:'user',content:`Crée 4 questions à choix multiples (4 choix chacune) sur « ${p.lesson} » (${p.subj}, niveau ${p.lvl}), en français. Format exact : [{"q":"question","c":["A","B","C","D"],"a":0,"e":"explication courte"}] où a est l’index (0 à 3) de la bonne réponse.`}];
  let items=null;for(let t=0;t<2&&!items;t++){const out=await aiCall(msg,{temp:.4,max:900,timeout:25000});const m=out.match(/\[[\s\S]*\]/);try{const j=JSON.parse(m?m[0]:out);if(Array.isArray(j)&&j.length&&j.every(x=>x.q&&Array.isArray(x.c)&&x.c.length>=2&&Number.isInteger(x.a)&&x.a>=0&&x.a<x.c.length))items=j.slice(0,5)}catch(e){}}
  if(!items)throw new Error('format');p.quiz={items,i:0,score:0,done:0,ok:0}}catch(e){toast('Quiz indisponible, réessaie dans un instant')}
 p.busy=0;save();rr()}
EXT.act.pf=function(a){const p=P(),k=a.dataset.k,v=a.dataset.v;
 switch(k){case 'subj':p.subj=v;rr();break;case 'lvl':p.lvl=v;rr();break;
 case 'start':{const l=val('pL').trim();if(!p.subj)return toast('Choisis une matière');if(!l)return toast('Écris la leçon');p.lesson=l;p.msgs=[];save();rr();profAsk('',true);break}
 case 'send':{const i=$('#pInp');const t=i&&i.value.trim();if(!t)return;i.value='';profAsk(t);break}
 case 'q':profAsk(v);break;case 'quiz':case 'newq':p.quiz=null;profQuiz();break;
 case 'ans':{const q=p.quiz,it=q.items[q.i];if(q.done)return;q.done=1;q.ok=(+v===it.a);if(q.ok)q.score++;rr();break}
 case 'next':{const q=p.quiz;q.i++;q.done=0;if(q.i>=q.items.length){p.hist.push({s:p.subj,l:p.lesson,sc:q.score,n:q.items.length,ts:Date.now()});addXp(q.score*4);addStars(q.score)}rr();save();break}
 case 'again':p.quiz=null;rr();break;
 case 'change':if(confirm('Changer de leçon ?')){p.lesson='';p.msgs=[];p.quiz=null;save();rr()}break}};
/* ---------- Sauvegarde cloud ---------- */
let cloudLast='',cloudT=0;
function cloudPack(){return JSON.stringify({life:S.life,b2:S.b2,vr:S.vr,c:S.c,partner:S.partner,prof:S.prof,bond:S.bond,cp:S.cp,av:S.av,ivo:S.ivo,story:S.story,gm:S.gm,me:{xp:S.me.xp,stars:S.me.stars,pref:S.me.pref}})}
async function cloudSave(force){try{if(!online())return;const j=cloudPack();if(!force&&j===cloudLast)return;if(j.length>900000)return;cloudLast=j;await FR.db.collection('saves').doc(FR.user.uid).set({ts:Date.now(),data:j})}catch(e){}}
async function cloudRestore(){try{if(!online())return;if(L().day>2||S.b2)return;const s=await FR.db.collection('saves').doc(FR.user.uid).get();if(!s.exists)return;const o=JSON.parse(s.data().data);if(!o.life||o.life.day<=L().day)return;S.life=o.life;S.b2=o.b2||null;S.vr=o.vr||null;S.prof=o.prof||null;S.bond=o.bond||null;S.cp=o.cp||null;S.av=o.av||null;S.ivo=o.ivo||null;S.story=o.story||null;S.gm=o.gm||null;if(o.c)for(const id in o.c){if(!S.c[id])S.c[id]=o.c[id];else Object.assign(S.c[id],{aff:Math.max(S.c[id].aff,o.c[id].aff),facts:o.c[id].facts||S.c[id].facts,couple:o.c[id].couple,ex:o.c[id].ex})}if(o.partner)S.partner=o.partner;if(o.me){S.me.xp=Math.max(S.me.xp||0,o.me.xp||0);S.me.stars=Math.max(S.me.stars||0,o.me.stars||0)}save();toast('☁️ Ta progression a été restaurée',4000);renderMain()}catch(e){}}
/* ---------- Rappels envoyés par le relais (même application fermée) ---------- */
function pushState(){const chars=[];for(const id of Object.keys(S.c)){const d=getDef(id),st=S.c[id];if(!d||d.kind==='group'||d.kind==='coach'||!S.chats[id]||!S.chats[id].length)continue;chars.push({id,name:d.name,g:d.g,aff:Math.round(st.aff),couple:!!st.couple,last:st.last||0,ex:st.ex?{at:st.ex.at,n:st.ex.n||0}:null,hot:temper(d).hot})}
 const l=L();return{name:S.me.name,tz:-new Date().getTimezoneOffset(),seen:Date.now(),chars,needs:{sat:Math.round(l.sat),hp:Math.round(l.hp),loanDue:l.loan?l.due-l.day:null,rate:l.rate,gap:RATE[l.rate][0],last:l.lastDay,stock:S.b2?S.b2.stock.q:null}}}
async function regPush(){try{if(!(S.set.push&&'serviceWorker' in navigator&&proxyUrl()&&'PushManager' in window&&Notification.permission==='granted'))return;const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(!sub)return;fetch(proxyUrl(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'reg',sub:sub.toJSON(),state:pushState()})}).catch(()=>{})}catch(e){}}
async function drainInbox(){try{if(!('caches' in window))return;const c=await caches.open('cercle-inbox'),ks=await c.keys();for(const k of ks){const r=await c.match(k);await c.delete(k);if(!r)continue;const d=await r.json();if(!d.char||!S.c[d.char]||!d.body)continue;const ch=S.chats[d.char]||[];if(ch.length&&ch[ch.length-1].t===d.body)continue;addMsgSilent(d.char,{f:'them',type:'text',t:d.body});const st=S.c[d.char];st.unread=(st.unread||0)+1;st.pAt=Date.now();if(d.kind&&d.kind.startsWith('ex')&&st.ex)st.ex.n=Math.max(st.ex.n||0,{exAngry:1,exSad:2,exBeg:3,exCold:4}[d.kind]||0)}save()}catch(e){}}
/* ---------- Fluidité ---------- */
const _rr=rr;let rrq=0;rr=function(){if(rrq)return;rrq=1;requestAnimationFrame(()=>{rrq=0;try{_rr()}catch(e){console.error(e)}})};
addEventListener('pagehide',()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}regPush();cloudSave()}else{drainInbox().then(()=>{bondTick();if(!view.ov)renderMain()})}});
/* ---------- Branchements ---------- */
const _menu=menu;menu=function(id){_menu(id);const d=getDef(id);if(d&&d.kind!=='group'){const sh=$('#sheet');if(sh&&!sh.querySelector('[data-act=cmoney]')){const b=document.createElement('button');b.dataset.act='cmoney';b.dataset.id=id;b.textContent=d.kind==='coach'?'':'💰 Argent'+(cst(id).couple?' et sorties':'');if(b.textContent)sh.insertBefore(b,sh.children[1]||null)}}};
EXT.act.cmoney=a=>{closeSheet();moneySheet(a.dataset.id)};
const _lifeDay=lifeDay;lifeDay=function(){_lifeDay();try{bondTick();cloudSave();regPush()}catch(e){}};
drainInbox().then(()=>{bondTick();regPush()});setInterval(()=>{if(!document.hidden){bondTick();cloudSave()}},90000);
const _los=lifeOnlineStart;lifeOnlineStart=function(){_los();cloudRestore().then(()=>cloudSave(true))};
if(online())try{cloudRestore()}catch(e){}
