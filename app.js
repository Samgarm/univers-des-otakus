'use strict';
/* ===== Cercle — application ===== */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ====== CLÉS INTÉGRÉES (visibles par tous si le site est public : à retirer dès que possible) ====== */
const EMBED={groq:'',gemini:'',mistral:''};
/* ================================================================================================= */
const KEY='cercle.v1',KK='cercle.keys';
const now=()=>Date.now();
const dayOf=(t=now())=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BGS=['linear-gradient(135deg,#8b5cf6,#ec4899)','linear-gradient(135deg,#f59e0b,#ef4444)','linear-gradient(135deg,#06b6d4,#3b82f6)','linear-gradient(135deg,#10b981,#065f46)','linear-gradient(135deg,#6366f1,#0ea5e9)','linear-gradient(135deg,#ec4899,#f59e0b)'];
let S,K,view={tab:'chats'},openChat=null,sv=null,svTimer=null,busy={},typingOn={},chain={},rec=null;

/* ---------- stockage ---------- */
const fresh=()=>({v:1,me:{name:'',pref:'tous',xp:0,stars:50,streak:0,lastDay:'',chestDay:''},c:{},chars:{},chats:{},status:[],journal:[],fund:{manager:'',entries:[]},q:{day:'',msgs:0,status:0,journal:0,done:{}},deck:[],deckDay:'',freeRefresh:'',partner:'',set:{ai:true,notif:true,theme:'violet',voice:false},seen:0,biz:null,bourse:null,war:null,village:null,album:[],ev:{day:'',cur:null,last:[]}});
function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!S||!S.v)S=fresh();for(const k in fresh())if(S[k]===undefined)S[k]=fresh()[k];S.set=Object.assign({ai:true,notif:true,theme:'violet',voice:false},S.set);
 try{K=JSON.parse(localStorage.getItem(KK))}catch(e){}K=Object.assign({prov:'groq',groq:'',qmodel:'llama-3.3-70b-versatile',gemini:'',mistral:'',gmodel:'gemini-2.5-flash',mmodel:'mistral-small-latest',proxy:''},K||{});for(const p of ['groq','gemini','mistral'])if(!K[p]&&EMBED[p])K[p]=EMBED[p]}
let st_t;function save(){clearTimeout(st_t);st_t=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Mémoire pleine : exporte tes données')}},250)}
function saveK(){try{localStorage.setItem(KK,JSON.stringify(K))}catch(e){}}
const IDB=(()=>{let p,mem={};const open=()=>p||(p=new Promise((res,rej)=>{try{const r=indexedDB.open('cercle',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}));
 return{put:async(k,v)=>{mem[k]=v;try{const d=await open();await new Promise((res,rej)=>{const t=d.transaction('m','readwrite');t.objectStore('m').put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error)})}catch(e){}},
  get:async k=>{if(mem[k])return mem[k];try{const d=await open();return await new Promise((res,rej)=>{const q=d.transaction('m').objectStore('m').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}catch(e){return null}}}})();
const getDef=id=>BASEMAP[id]||S.chars[id];
const cst=id=>S.c[id];
function ensureChar(id,aff=0){if(!S.c[id])S.c[id]={aff,mood:0,moodT:now(),n:0,recent:[],facts:[],couple:false,last:0,unread:0};if(!S.chats[id])S.chats[id]=[];return S.c[id]}
const lvl=()=>1+Math.floor(Math.sqrt(S.me.xp/25));
const lvlBase=l=>25*(l-1)*(l-1);

/* ---------- interface de base ---------- */
function toast(t,ms=2600){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),ms)}
function av(def,cls=''){return `<div class="av ${cls}" style="--h:${def.hue}">${def.emo}</div>`}
function addXp(n){const o=lvl();S.me.xp+=n;if(lvl()>o){toast('⭐ Niveau '+lvl()+' ! De nouvelles personnes arrivent 💘',3500);remember('⭐','Niveau '+lvl()+' atteint.');refillDeck(true)}}
function addStars(n){S.me.stars+=n}
function checkQuests(){const q=S.q;if(q.day!==dayOf()){S.q={day:dayOf(),msgs:0,status:0,journal:0,done:{}};return}
 [['msgs',5,'Envoyer 5 messages'],['status',1,'Publier un statut'],['journal',1,'Écrire dans ton journal']].forEach(([k,n,l])=>{if(q[k]>=n&&!q.done[k]){q.done[k]=1;addStars(15);addXp(10);toast('✅ Quête : '+l+' +15 ✨',3000)}})}
function relName(id){const d=getDef(id);return d?d.name:''}

/* ---------- messages ---------- */
function addMsg(id,m){m.id=m.id||now()+Math.random().toString(36).slice(2,6);m.ts=m.ts||now();S.chats[id].push(m);if(S.chats[id].length>400)S.chats[id].splice(0,S.chats[id].length-400);const st=cst(id);st.last=m.ts;
 if(m.f==='them'&&openChat!==id){st.unread=(st.unread||0)+1;if(S.set.notif)toast(getDef(id).name+' : '+(m.type==='text'?m.t.slice(0,60):'📎'))}
 if(m.f==='them'&&S.set.voice&&openChat===id&&m.type==='text')speak(m.t,getDef(m.by||id));
 save();if(openChat===id)refreshChat();if(!openChat&&!view.ov)renderMain()}
function sendUser(id,text,extra){const t=text.trim();if(!t&&!extra)return;
 const m=extra||{type:'text',t};m.f='me';addMsg(id,m);S.q.msgs++;addXp(2);checkQuests();
 const f=m.type==='text'?intent(t):{};
 chain[id]=(chain[id]||Promise.resolve()).then(()=>botReply(id,t,m.type,f)).catch(e=>console.error(e))}

let S_live=false;const liveText={};let liveRaf=0;
function liveUpd(id,t){liveText[id]=t;if(openChat===id&&!liveRaf){liveRaf=requestAnimationFrame(()=>{liveRaf=0;refreshChat()})}}
async function botReply(id,text,type,f){
 const def=getDef(id),st=cst(id);
 try{
  if(id==='group'){typingOn[id]=true;if(openChat===id)refreshChat();await groupReply(text,f);return}
  if(f.name&&!st.uname)st.uname=f.name;
  let res={dir:null};
  if(type==='text'){res=react(def,st,f,S.partner);if(typeof bondReact==='function')try{bondReact(id,def,st,f,text,res)}catch(e){console.error(e)}addFacts(id,quickFacts(text));if(st.n%6===0)learn(id)}
  typingOn[id]=true;if(openChat===id)refreshChat();
  let parts=null;S_live=false;
  if(type==='voice')parts=[fill(pick(T.voice),def,st,{})];
  else if(type==='img')parts=[fill(pick(T.img),def,st,{name:uname(st)})];
  else{
   const fixed=f.crisis||f.abuse;
   if(S.set.ai&&!fixed&&aiAvail()){try{parts=await aiReply(id,text,res)}catch(e){console.warn('IA:',e.message);aiErr(e)}}
   if(!parts){const aiTried=S.set.ai&&aiAvail()&&!fixed;const plain=!res.dir&&!Object.keys(f).some(k=>!['q','long','name'].includes(k));
    parts=aiTried&&plain?[pick(['Hmm, j’ai mal capté, tu peux me le redire ?','Je n’ai pas bien suivi, redis-moi ça autrement ?','Désolé, ma connexion a bégayé. Tu disais ?'])]:(res.fixed&&res.fixed.length?res.fixed:ruleReply(def,st,f,res.dir,{name:uname(st),partner:S.partner?relName(S.partner):''}))}
  }
  if(!S_live)await sleep(500+Math.min(1800,parts[0].length*18));
  liveText[id]=null;
  for(let i=0;i<parts.length;i++){if(i>0)await sleep(500+Math.min(1400,parts[i].length*14));addMsg(id,{f:'them',type:'text',t:parts[i]})}
  if(res.dir==='yes'&&!st.couple){st.couple=true;S.partner=id;st.mood=Math.min(3,st.mood+2);addStars(30);addXp(30);remember('💞','Tu es en couple avec '+def.name+'.');toast('💞 Vous êtes en couple avec '+def.name+' !',4000)}
 }finally{typingOn[id]=false;liveText[id]=null;save();if(openChat===id)refreshChat()}}
function uname(st){return st.uname||S.me.name||''}
let aiErrAt=0;function aiErr(e){if(now()-aiErrAt>60000){aiErrAt=now();toast('IA indisponible ('+String(e.message).slice(0,60)+') : mode léger',4000)}}

/* ---------- IA : relais, Groq, Gemini, Mistral (clés gardées sur le téléphone) ---------- */
const PROXY_URL='https://cercle-ia.samuelkouadiokonan056.workers.dev';/* adresse du relais Cloudflare (pas un secret) : à remplir pour que tes amis n'aient rien à configurer */
function proxyUrl(){return(K.proxy||PROXY_URL||'').trim()}
function aiAvail(){return !!(proxyUrl()||K.groq||K.gemini||K.mistral)}
function provOrder(){return['groq','gemini','mistral'].filter(p=>K[p])}
const withT=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('délai dépassé')),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})});
async function jf(url,opt){const r=await fetch(url,opt);let j={};try{j=await r.json()}catch(e){}if(!r.ok){const e=j.error;throw new Error(String((e&&(e.message||e))||j.message||('HTTP '+r.status)))}return j}
const oai=(url,key,model)=>async(m,o)=>{const j=await jf(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model,messages:m,temperature:o.temp,max_tokens:o.max})});const t=j.choices&&j.choices[0]&&j.choices[0].message&&String(j.choices[0].message.content||'').trim();if(!t)throw new Error('réponse vide');return t};
const PROV={
 proxy:async(m,o)=>{const j=await jf(proxyUrl(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:m,temp:o.temp,max:o.max})});if(!j.text)throw new Error('réponse vide');return j.text},
 groq:(m,o)=>oai('https://api.groq.com/openai/v1/chat/completions',K.groq,K.qmodel)(m,o),
 mistral:(m,o)=>oai('https://api.mistral.ai/v1/chat/completions',K.mistral,K.mmodel)(m,o),
 gemini:async(msgs,o)=>{
  const sy=msgs.filter(m=>m.role==='system').map(m=>m.content).join('\n');
  const contents=[];for(const m of msgs.filter(m=>m.role!=='system')){const r=m.role==='assistant'?'model':'user';const l=contents[contents.length-1];if(l&&l.role===r)l.parts[0].text+='\n'+m.content;else contents.push({role:r,parts:[{text:m.content}]})}
  if(!contents.length||contents[0].role!=='user')contents.unshift({role:'user',parts:[{text:'(début de la conversation)'}]});
  let ge;for(const gm of [K.gmodel,'gemini-flash-lite-latest','gemini-2.0-flash'].filter((x,i,l)=>x&&l.indexOf(x)===i)){
   try{const j=await jf('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(gm)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':K.gemini},body:JSON.stringify({systemInstruction:{parts:[{text:sy}]},contents,generationConfig:{temperature:o.temp,maxOutputTokens:o.max}})});
    const p=(((j.candidates||[])[0]||{}).content||{}).parts;const out=p&&p.map(x=>x.text||'').join('').trim();if(!out)throw new Error('réponse vide');return out}
   catch(e){ge=e;if(!/demand|overload|unavailable|503|429|quota|not found|404|vide/i.test(String(e.message)))throw e}}
  throw ge}
};
/* Le premier fournisseur part tout de suite ; si trop lent, le suivant démarre 2,5 s après. Le premier qui répond gagne. */
function aiCall(msgs,opt={}){
 const o={temp:opt.temp??0.9,max:opt.max||300};const list=proxyUrl()?['proxy']:provOrder();
 if(!list.length)return Promise.reject(new Error('Aucune clé'));
 return (async()=>{let last;for(const p of list){try{return await withT(PROV[p](msgs,o),p==='proxy'?(opt.timeout||22000):(opt.timeout||6000)+(p==='gemini'?3000:0))}catch(e){last=e}}throw last||new Error('IA indisponible')})()}
function sys(def,st,dir){
 const name=uname(st)||'la personne';const rel=relLabel(relOf(st,def),def.g);
 const dirs={yes:'La personne te demande d’être en couple : tu ACCEPTES, avec émotion et tendresse.',notyet:'La personne te demande d’être en couple : tu n’es pas encore prête, tu le dis gentiment, tu gardes la porte ouverte.',tooearly:'La personne te demande d’être en couple alors que vous vous connaissez à peine : tu réponds gentiment que c’est trop tôt.',no:'La personne te demande d’être en couple : tu refuses poliment, tu proposes de rester amis.',friend:'La personne te demande d’être en couple : tu la vois comme un ami/une amie, tu refuses avec douceur.',taken:'La personne te demande d’être en couple mais elle est déjà avec quelqu’un : tu trouves ça injuste et tu le dis.',already:'Vous êtes déjà en couple, tu réponds avec tendresse.'};
 let extra='';
 if(def.id==='coach')extra='Tu es coach de vie et de projets : pose des questions courtes et utiles, aide à définir un petit pas concret, encourage sans promettre de résultat.';
 if(def.id==='rose')extra='Tu conseilles sur les relations de couple avec respect : pas de réponse explicite ni sexuelle ; tu ne promets jamais d’empêcher une infidélité ; tu déconseilles la surveillance et la manipulation ; tu proposes de bien communiquer ; en cas de violence ou de détresse, tu recommandes un professionnel ou un proche.';
 return `Tu es ${def.name}, ${def.g==='f'?'une femme':'un homme'} de ${def.age} ans, ${def.job}, qui vit à ${def.city}. Tu es un personnage fictif de l’application Le Cercle, créée par Samuel.
Caractère : ${(def.traits||[]).join(', ')}. Tu aimes : ${(def.hob||[]).join(', ')}. Ton rêve : ${def.dream}. Qualités que tu apprécies : ${(def.fav||[]).join(', ')||'la sincérité'}.
Humeur actuelle : ${moodLabel(st.mood,def.g)}. Lien avec ${name} : ${rel} (attachement ${Math.round(st.aff)}/100).${(st.facts||[]).length?'\nCe que tu sais de lui : '+st.facts.join(' | '):''}${REL[def.id]?'\nTes relations : '+REL[def.id]:''}
RÈGLES : français naturel de messagerie, 1 à 3 messages courts séparés par une ligne vide, sans markdown ni listes. Reste dans ton personnage. Tu es adulte. Tu parles comme un vrai humain : tu as des humeurs, tu peux être sec(sèche), moqueur(se), vexé(e), jaloux(se), taquin(e) ou très affectueux(se) ; tu peux clasher quand on te manque de respect (réponse cinglante mais sans insulte raciste ni haine). Varie ta façon de parler d’un message à l’autre, utilise des expressions ivoiriennes naturelles quand ça colle, évite les phrases de robot. En couple avec un fort attachement, le flirt peut être sensuel, osé et suggestif (désir, baisers, tendresse), mais jamais de description sexuelle explicite : tu fais un fondu au noir. Si on te demande sincèrement si tu es une IA, réponds que tu es un personnage fictif créé avec l’IA pour Cercle par Samuel. Ne culpabilise jamais pour retenir la personne. Si elle va mal, sois présente et encourage à parler à un proche. N’invente pas de faits réels sur le monde.
${extra}
${dir?'CONSIGNE DU MOMENT : '+(dirs[dir]||(window.EDIRS&&EDIRS[dir])||''):''}${typeof emoPrompt==='function'?emoPrompt(def,st):''}`}
function streamGroq(msgs,id){
 return new Promise((resolve,reject)=>{let done=false,got=false,full='';
  const fail=e=>{if(!done){done=true;reject(e)}};
  const t=setTimeout(()=>{if(!got)fail(new Error('délai dépassé'))},7000);
  (async()=>{try{
   const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+K.groq},body:JSON.stringify({model:K.qmodel,messages:msgs,temperature:.9,max_tokens:300,stream:true})});
   if(!r.ok||!r.body||!r.body.getReader)throw new Error('direct indisponible');
   const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
   while(!done){const x=await rd.read();if(x.done)break;buf+=dec.decode(x.value,{stream:true});let i;
    while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(line.indexOf('data:')!==0)continue;const d=line.slice(5).trim();if(d==='[DONE]')continue;
     try{const c=JSON.parse(d).choices[0].delta.content;if(c&&!done){got=true;full+=c;liveUpd(id,full)}}catch(e){}}}
   clearTimeout(t);if(!done){done=true;full.trim()?resolve(full):reject(new Error('réponse vide'))}
  }catch(e){clearTimeout(t);fail(e)}})()})}
async function aiReply(id,text,res){
 const def=getDef(id),st=cst(id);
 const hist=S.chats[id].slice(-14).map(m=>({role:m.f==='me'?'user':'assistant',content:m.type==='text'?m.t:'[média]'}));
 const msgs=[{role:'system',content:sys(def,st,res.dir)},...hist];
 let out=null;
 if(K.groq&&!proxyUrl()&&typeof ReadableStream!=='undefined'&&typeof TextDecoder!=='undefined'){try{out=await streamGroq(msgs,id);S_live=true}catch(e){liveText[id]=null;S_live=false}}
 if(!out)out=await aiCall(msgs);
 const parts=out.replace(/\*+/g,'').split(/\n\s*\n/).map(s=>s.trim().replace(/^["«]|["»]$/g,'')).filter(Boolean).slice(0,3).map(s=>s.slice(0,420));
 if(!parts.length)throw new Error('vide');return parts}

/* ---------- rencontres ---------- */
function prefOK(d){return S.me.pref==='tous'||d.g===S.me.pref}
function refillDeck(force){
 S.deck=S.deck.filter(id=>!S.c[id]);
 const slots=clamp(2+Math.floor((lvl()-1)/2),2,6);
 while(S.deck.length<slots){
  const pool=BASE.filter(d=>d.kind==='date'&&!S.c[d.id]&&!S.deck.includes(d.id)&&prefOK(d));
  if(pool.length&&Math.random()<.6)S.deck.push(pick(pool).id);
  else{const g=genChar(S.me.pref);S.chars[g.id]=g;S.deck.push(g.id)}}
 save()}
function meet(id){
 const def=getDef(id),st=ensureChar(id,3);S.deck=S.deck.filter(x=>x!==id);
 st.last=now();openChat=null;view.ov={t:'chat',id};
 addMsgSilent(id,{f:'them',type:'text',t:fill(pick(T.hello1),def,st,{name:S.me.name})});addXp(5);remember('💘','Tu as rencontré '+def.name+'.');save();render()}
function addMsgSilent(id,m){m.id=now()+Math.random().toString(36).slice(2,6);m.ts=now();S.chats[id].push(m);cst(id).last=m.ts}
function gift(id){const def=getDef(id),st=cst(id);if(S.me.stars<10)return toast('Il te faut 10 ✨');
 addStars(-10);st.aff=clamp(st.aff+3,0,100);st.mood=clamp(st.mood+1,-3,3);st.moodT=now();
 addMsg(id,{f:'me',type:'text',t:'🎁 (je t’offre un petit cadeau)'});
 setTimeout(()=>addMsg(id,{f:'them',type:'text',t:fill(pick(['Oh, merci {n} ! Ça me touche {e}','Un cadeau ? Tu n’aurais pas dû {e} merci !']),def,st,{name:uname(st)})}),900);toast('🎁 Cadeau offert');save()}
function breakUp(id){const st=cst(id);st.couple=false;S.partner='';st.aff=Math.max(30,st.aff-30);st.mood=clamp(st.mood-1,-3,3);
 remember('💔','Fin de la relation avec '+getDef(id).name+'.');addMsg(id,{f:'me',type:'text',t:'Je pense qu’on devrait arrêter là.'});
 setTimeout(()=>addMsg(id,{f:'them',type:'text',t:'D’accord… Prends soin de toi.'}),900);save();closeSheet()}

/* ---------- au démarrage ---------- */
function onOpen(){
 const today=dayOf();
 if(!S.c.group){ensureChar('group',20);addMsgSilent('group',{f:'them',by:'awa',type:'text',t:'Bienvenue dans le groupe ! 🌸'});addMsgSilent('group',{f:'them',by:'koffi',type:'text',t:'Enfin quelqu’un de nouveau 😎'});S.c.group.unread=2}
 if(S.me.lastDay!==today){const y=dayOf(now()-864e5);S.me.streak=S.me.lastDay===y?S.me.streak+1:1;S.me.lastDay=today}
 if(S.q.day!==today)S.q={day:today,msgs:0,status:0,journal:0,done:{}};
 S.status=S.status.filter(s=>now()-s.ts<864e5);
 if(S.deckDay!==today){S.deckDay=today;refillDeck()}else refillDeck();
 let n=0;
 for(const id of Object.keys(S.c)){const d=getDef(id),st=S.c[id];if(!d||d.kind==='group'||d.hidden&&!S.chats[id].length)continue;
  if(n<2&&S.chats[id].length&&now()-st.last>4*36e5&&Math.random()<.6){addMsgSilent(id,{f:'them',type:'text',t:(st.facts&&st.facts.length&&Math.random()<.5?fill(pick(['Au fait, tu m’avais dit : « {x} ». Ça avance ?','Je repensais à ce que tu m’as dit : « {x} ». Du nouveau ?']).replace('{x}',pick(st.facts)),d,st,{name:uname(st)}):proactive(d,st,{name:uname(st)}))});st.unread=(st.unread||0)+1;n++}
  if(d.kind!=='coach'&&S.chats[id].length&&!S.status.some(s=>s.by===id&&now()-s.ts<14*36e5)&&Math.random()<.5&&S.status.filter(s=>s.by!=='me').length<8)
   S.status.push({id:now()+id,by:id,ts:now()-Math.floor(Math.random()*5*36e5),text:statusText(d,st),bg:pick(BGS)})}
 evEnsure();groupBanter();if(S.me.streak>=7&&!S.me.m7){S.me.m7=1;remember('🔥','7 jours de suite dans Le Cercle.')}
 save()}
function startWorld(){
 for(const d of BASE)if(d.start)ensureChar(d.id,20);ensureChar('coach',20);ensureChar('rose',20);ensureChar('group',20);
 const nm=S.me.name;
 addMsgSilent('awa',{f:'them',type:'text',t:`Bienvenue dans Le Cercle, ${nm} 🌸 Je suis Awa. N’hésite pas à me parler, je suis là.`});
 addMsgSilent('koffi',{f:'them',type:'text',t:`Yo ${nm} ! Koffi ici 😎 Prépare-toi, on va bien rigoler.`});
 addMsgSilent('group',{f:'them',by:'awa',type:'text',t:'Bienvenue '+nm+' ! 🌸'});addMsgSilent('group',{f:'them',by:'koffi',type:'text',t:'Yo '+nm+' ! On t’attendait 😎'});S.c.awa.unread=1;S.c.koffi.unread=1;S.c.group.unread=2;refillDeck();save()}

/* ---------- rendu ---------- */
const TABS=[['chats','💬','Discussions'],['status','🌟','Statuts'],['meet','💘','Rencontres'],['domains','🧭','Domaines'],['me','👤','Moi']];
function render(){
 const app=$('#app');
 if(!S.me.name){app.innerHTML=(view.auth==='off'||typeof authScreen!=='function')?onboard():authScreen();return}
 app.innerHTML=`<div class="shell"><div id="main"></div><nav class="tabs">${TABS.map(([k,i,l])=>`<button data-act="tab" data-k="${k}" class="${view.tab===k?'on':''}"><span>${i}</span>${l}${k==='chats'&&unreadTotal()?`<b class="dot">${unreadTotal()}</b>`:''}</button>`).join('')}</nav></div><div id="ov"></div><div id="sheet"></div>`;
 renderMain();renderOv()}
function unreadTotal(){return Object.values(S.c).reduce((a,s)=>a+(s.unread||0),0)}
function renderMain(){const m=$('#main');if(!m)return;m.innerHTML=({home:(typeof vHome==='function'?vHome:vChats),chats:vChats,status:vStatus,meet:vMeet,domains:vDomains,me:vMe})[view.tab]();hydrate(m);const t=$('.tabs');if(t)t.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.k===view.tab)})}
function renderOv(){const o=$('#ov');if(!o)return;const v=view.ov;o.className=v?'ov on':'ov';if(!v){o.innerHTML='';openChat=null;if(openRC){frUnlisten(openRC);openRC=null}return}
 if(v.t==='chat')ovChat(v.id);else if(v.t==='journal')ovJournal();else if(v.t==='fund')ovFund();else if(v.t==='soon')ovSoon(v.n);else if(v.t==='sv')ovStatusViewer();else if(EXT.ov[v.t])EXT.ov[v.t](v)}
function onboard(){return `<div class="onb"><div class="logo">✦</div><h1>Le Cercle</h1><p>Un monde de rencontres, de discussions et de projets. Tes personnages t’attendent.</p>
 <label>Ton prénom</label><input id="oName" maxlength="20" placeholder="Samuel" autocomplete="off">
 <label>Tu veux rencontrer</label><div class="seg" id="oPref"><button data-v="f">Des femmes</button><button data-v="m">Des hommes</button><button class="on" data-v="tous">Tout le monde</button></div>
 <p class="note">Les personnages sont fictifs et créés avec l’IA. Ils sont adultes, restent respectueux, et le disent si tu leur demandes.</p>
 <button class="cta" data-act="start">Entrer dans Le Cercle</button><p class="note" style="text-align:center">Réseau social de messagerie et simulateur de vie<br>Construit par Samuel</p></div>`}

function vChats(){
 const ids=Object.keys(S.c).filter(id=>getDef(id)&&S.chats[id].length).sort((a,b)=>S.c[b].last-S.c[a].last);
 const q=S.q,chest=S.me.chestDay!==dayOf();
 const sts=S.status.filter(s=>s.by!=='me');
 return `<header><h2>Le Cercle</h2><span class="chip">✨ ${Math.floor(S.me.stars)}</span></header>
 <div class="hook">${chest?`<button class="chest" data-act="chest">🎁 Ouvrir le coffre du jour</button>`:`<span>🔥 Série : ${S.me.streak} jour${S.me.streak>1?'s':''}</span>`}<span>Niv. ${lvl()}</span></div>
 ${evCard()}${FR.listHTML()}

 <div class="list">${ids.map(id=>{const d=getDef(id),st=S.c[id],l=S.chats[id][S.chats[id].length-1];
  return `<button class="row" data-act="open" data-id="${id}">${av(d)}<div class="rc"><div class="rt"><b>${esc(d.name)}</b><i>${moodEmoji(st.mood)}</i><time>${hm(l.ts)}</time></div><div class="rs">${l.f==='me'?'Toi : ':(l.by&&getDef(l.by)?getDef(l.by).name.split(' ').pop()+' : ':'')}${esc(l.type==='text'?l.t:l.type==='img'?'📷 Photo':'🎤 Vocal')}</div></div>${st.unread?`<b class="badge">${st.unread}</b>`:''}</button>`}).join('')||'<p class="empty">Aucune discussion.</p>'}</div>`}
const uniq=a=>[...new Set(a)];
function vStatus(){
 const mine=S.status.filter(s=>s.by==='me'),others=uniq(S.status.filter(s=>s.by!=='me').map(s=>s.by));
 return `<header><h2>Statuts</h2></header><div class="list">
 <button class="row" data-act="${mine.length?'viewstatus':'newstatus'}" data-id="me"><div class="av ${mine.length?'ring':''}" style="--h:270">${mine.length?'🙂':'＋'}</div><div class="rc"><div class="rt"><b>Mon statut</b></div><div class="rs">${mine.length?mine.length+' publié(s) · 24 h':'Touche pour publier'}</div></div></button>
 ${mine.length?`<button class="row" data-act="newstatus"><div class="av" style="--h:270">＋</div><div class="rc"><div class="rt"><b>Ajouter un statut</b></div></div></button>`:''}
 <h3>Récents</h3>${others.map(id=>{const d=getDef(id),l=S.status.filter(s=>s.by===id).pop();return `<button class="row" data-act="viewstatus" data-id="${id}">${av(d,'ring')}<div class="rc"><div class="rt"><b>${esc(d.name)}</b><time>${hm(l.ts)}</time></div><div class="rs">${esc(l.text||'📷 Photo')}</div></div></button>`}).join('')||'<p class="empty">Rien de nouveau pour le moment.</p>'}${FR.statusHTML()}</div>`}
function vMeet(){
 const free=S.freeRefresh!==dayOf();
 return `<header><h2>Rencontres</h2><span class="chip">💘 ${S.deck.length}</span></header><div class="cards">
 ${S.deck.map(id=>{const d=getDef(id);return `<div class="card" style="--h:${d.hue}">${av(d,'big')}<h3>${esc(d.name)}, ${d.age}</h3><p class="sub">${esc(d.job)} · ${esc(d.city)}</p>
  <div class="chips">${d.traits.map(t=>`<span>${esc(t)}</span>`).join('')}</div><p class="bio">${esc(d.bio)}</p><button class="cta" data-act="meet" data-id="${id}">Dire bonjour 👋</button></div>`}).join('')||'<p class="empty">Plus personne pour l’instant. Gagne un niveau ou cherche encore.</p>'}
 <button class="ghost" data-act="refresh">🔄 Chercher d’autres personnes ${free?'(gratuit aujourd’hui)':'(5 ✨)'}</button></div>`}
function vDomains(){
 const C=(ic,t,s,d)=>`<button class="dom" data-act="dom" data-d="${d}"><span>${ic}</span><b>${t}</b><small>${s}</small></button>`;
 return `<header><h2>Domaines</h2><span class="chip">Niv. ${lvl()}</span></header><p class="prov">🦉 ${esc(proverb())}</p><div class="grid">
 ${C('📓','Journal','Écris, Awa te répond','journal')}${C('🧭','Coach de vie','Projets et objectifs','coach')}
 ${C('🌹','Couple','Conseils de Tantie Rose','rose')}${C('💰','Caisse','Argent du groupe','fund')}
 ${C('🏠','Ma vie','Argent, besoins, journée','life')}${C('🏭','Entreprise','Fournisseurs, TVA, équipe','biz2')}${C('📈','Bourse','Simulation éducative','bourse')}
 ${C('⚔️','Guerre','Tactique et stratégie','war')}${C('🏘️','Village','Métier, maire, quêtes','vrp')}
 ${C('🎮','Jeux','Quiz, défis, détente','games')}${C('📸','Souvenirs','Tes moments clés','album')}
 ${C('🛒','Commerçants','Manger, se soigner','shops')}${C('🏦','Banque','Épargne et prêts','bank')}${C('👛','Portefeuille','Argent entre amis','wallet')}${C('⚔️','Duels','Défie un ami','duel')}${C('🏆','Succès','Classement','rank')}${C('🎓','Professeur','Cours, quiz, docteur','prof')}${C('⚙️','Options','Rythme, difficulté','opts')}</div>`}
function vMe(){
 const q=S.q,l=lvl(),p=(S.me.xp-lvlBase(l))/(lvlBase(l+1)-lvlBase(l));const pr=S.partner?getDef(S.partner):null;
 return `<header><h2>Moi</h2></header><div class="pad">
 <div class="prof"><div class="av big" style="--h:270">🙂</div><h3>${esc(S.me.name)}</h3><p class="sub">Niveau ${l} · ✨ ${Math.floor(S.me.stars)} · 🔥 ${S.me.streak} j</p><div class="bar"><i style="width:${Math.round(p*100)}%"></i></div>${pr?`<p class="sub">💞 En couple avec ${esc(pr.name)}</p>`:''}</div>
 <h3>Quêtes du jour</h3><ul class="q">${[['msgs',5,'Envoyer 5 messages'],['status',1,'Publier un statut'],['journal',1,'Écrire dans ton journal']].map(([k,n,t])=>`<li class="${q.done[k]?'ok':''}">${q.done[k]?'✅':'⬜'} ${t} <small>${Math.min(q[k],n)}/${n}</small></li>`).join('')}</ul>
 <h3>Intelligence artificielle</h3>
 <p class="note">Tes clés restent dans ce téléphone. Elles ne sont jamais publiées.</p>
 <label>Clé Groq</label><input id="kQ" type="password" value="${esc(K.groq)}" placeholder="coller la clé" autocomplete="off">
 <label>Modèle Groq</label><input id="kQm" value="${esc(K.qmodel)}">
 <label>Clé Gemini</label><input id="kG" type="password" value="${esc(K.gemini)}" placeholder="coller la clé" autocomplete="off">
 <label>Modèle Gemini</label><input id="kGm" value="${esc(K.gmodel)}">
 <label>Clé Mistral</label><input id="kM" type="password" value="${esc(K.mistral)}" placeholder="coller la clé" autocomplete="off">
 <label>Modèle Mistral</label><input id="kMm" value="${esc(K.mmodel)}">
 <label>Relais (adresse, facultatif)</label><input id="kP" value="${esc(K.proxy)}" placeholder="https://….workers.dev">
 <div class="row2"><button class="cta" data-act="savek">Enregistrer</button><button class="ghost" data-act="testk">Tester</button></div>
 <label class="chk"><input type="checkbox" id="sAi" ${S.set.ai?'checked':''}> Réponses par IA (sinon mode léger)</label>
 <label class="chk"><input type="checkbox" id="sNo" ${S.set.notif?'checked':''}> Notifications dans l’app</label>
 <h3>Apparence et voix</h3><div class="sw">${Object.keys(THEMES).map(k=>`<button data-act="theme" data-k="${k}" class="${S.set.theme===k?'on':''}" style="background:linear-gradient(135deg,${THEMES[k][0]},${THEMES[k][1]})" aria-label="${k}"></button>`).join('')}</div>
 <label class="chk"><input type="checkbox" id="sVo" ${S.set.voice?'checked':''}> Lire les réponses à voix haute</label>
 ${window._pwaEv?'<button class="ghost" data-act="install" style="width:100%;margin-top:8px">📲 Installer l’application</button>':''}
 ${FR.meHTML()}
 <h3>Préférences</h3><label>Je veux rencontrer</label><div class="seg" id="mPref">${[['f','Femmes'],['m','Hommes'],['tous','Tous']].map(([v,t])=>`<button data-v="${v}" class="${S.me.pref===v?'on':''}">${t}</button>`).join('')}</div>
 <label>Prénom</label><input id="mName" value="${esc(S.me.name)}" maxlength="20">
 <h3>Données</h3><div class="row2"><button class="ghost" data-act="export">Exporter</button><button class="ghost" data-act="import">Importer</button><button class="ghost danger" data-act="reset">Tout effacer</button></div>
 <p class="note">Les personnages sont des personnages fictifs créés avec l’IA. Ils ne remplacent pas tes vrais proches. Si tu traverses un moment difficile, parle à quelqu’un de confiance.</p></div>`}

/* ---------- discussion ---------- */
function ovChat(id){
 const d=getDef(id),st=cst(id);openChat=id;st.unread=0;
 $('#ov').innerHTML=`<div class="chat"><div class="ch"><button class="bk" data-act="back">←</button>${av(d,'sm')}<div class="ci" data-act="fiche" data-id="${id}"><b>${esc(d.name)}</b><small id="chSub"></small></div><button class="bk" data-act="menu" data-id="${id}">⋮</button></div>
 <div class="msgs" id="msgs"></div>
 <div class="comp"><label class="ic">📷<input type="file" accept="image/*" id="fImg" hidden></label><textarea id="inp" rows="1" placeholder="Message"></textarea><button class="ic" id="mic" data-act="mic">🎤</button><button class="send" data-act="send">➤</button></div></div>`;
 refreshChat(true);const i=$('#inp');i.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();doSend()}});
 i.addEventListener('input',()=>{i.style.height='auto';i.style.height=Math.min(120,i.scrollHeight)+'px'});
 $('#fImg').addEventListener('change',onImg);if(!matchMedia('(pointer:coarse)').matches)i.focus()}
function refreshChat(first){
 const id=openChat;if(!id||!$('#msgs'))return;const d=getDef(id),st=cst(id),box=$('#msgs');
 const near=box.scrollHeight-box.scrollTop-box.clientHeight<140||first;
 box.innerHTML=S.chats[id].map(bub).join('')+(liveText[id]?`<div class="b th">${esc(liveText[id])}</div>`:typingOn[id]?'<div class="b th typ"><i></i><i></i><i></i></div>':'');
 const sub=$('#chSub');if(sub)sub.textContent=typingOn[id]?'écrit…':d.kind==='group'?'Awa, Koffi, Doumbia, Mariam, Yao':(moodEmoji(st.mood)+' '+moodLabel(st.mood,d.g)+' · '+relLabel(relOf(st,d),d.g));
 hydrate(box);if(near)box.scrollTop=box.scrollHeight;st.unread=0}
function bub(m){const me=m.f==='me';let b;
 if(m.type==='img')b=`<img class="mimg" data-mid="${m.media}" alt="photo">`;
 else if(m.type==='voice')b=`<audio controls data-mid="${m.media}"></audio>`;
 else b=esc(m.t).replace(/\n/g,'<br>');
 const bd=!me&&m.by?getDef(m.by):null,who=bd?`<b class="who" style="color:hsl(${bd.hue} 80% 70%)">${esc(bd.name)}</b>`:'';
 const sp=!me&&m.type==='text'?`<button class="spk" data-act="speak" data-mi="${m.id}" aria-label="Écouter">🔊</button>`:'';
 return `<div class="b ${me?'me':'th'}">${who}${b}${sp}<span class="tm">${hm(m.ts)}</span></div>`}
function doSend(){const i=$('#inp');if(!i||!openChat)return;const t=i.value;if(!t.trim())return;i.value='';i.style.height='auto';sendUser(openChat,t)}
async function onImg(e){const f=e.target.files[0];e.target.value='';if(!f||!openChat)return;try{const url=await shrink(f,900);const mid='i'+now();await IDB.put(mid,url);sendUser(openChat,'',{type:'img',media:mid})}catch(er){toast('Image impossible')}}
function shrink(file,max){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72))};im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(file)})}
async function hydrate(root){for(const el of root.querySelectorAll('[data-mid]:not([data-ok])')){el.dataset.ok=1;const v=await IDB.get(el.dataset.mid);if(!v){continue}el.src=typeof v==='string'?v:URL.createObjectURL(v)}}
async function toggleMic(){
 const b=$('#mic');
 if(rec){rec.stop();return}
 try{const s=await navigator.mediaDevices.getUserMedia({audio:true});const mr=new MediaRecorder(s),ch=[],t0=now();rec=mr;
  mr.ondataavailable=e=>ch.push(e.data);
  mr.onstop=async()=>{s.getTracks().forEach(t=>t.stop());rec=null;if(b)b.classList.remove('rec');const blob=new Blob(ch,{type:mr.mimeType||'audio/webm'});if(now()-t0<600)return;const mid='v'+now();await IDB.put(mid,blob);if(openRC)frSendBlob(blob,Math.round((now()-t0)/1000));else if(openChat)sendUser(openChat,'',{type:'voice',media:mid,dur:Math.round((now()-t0)/1000)})};
  mr.start();if(b)b.classList.add('rec');toast('Enregistrement… retouche 🎤 pour envoyer',2000);setTimeout(()=>{if(rec===mr)mr.stop()},60000)}catch(e){toast('Micro indisponible')}}

/* ---------- feuilles ---------- */
function sheet(h){$('#sheet').innerHTML=`<div class="back" data-act="closesheet"></div><div class="sh">${h}</div>`;$('#sheet').classList.add('on')}
function closeSheet(){const s=$('#sheet');if(s){s.classList.remove('on');s.innerHTML=''}}
function menu(id){const d=getDef(id),st=cst(id);sheet(`<h3>${esc(d.name)}</h3>
 <button data-act="fiche" data-id="${id}">📇 Voir la fiche</button>
 ${d.kind!=='group'?`<button data-act="gift" data-id="${id}">🎁 Offrir un cadeau (10 ✨)</button>`:''}
 ${d.kind==='date'&&!st.couple?`<button data-act="ask" data-id="${id}">💍 Proposer de sortir ensemble</button>`:''}
 ${st.couple?`<button class="danger" data-act="breakup" data-id="${id}">💔 Rompre</button>`:''}
 <button class="danger" data-act="clear" data-id="${id}">🗑️ Vider la discussion</button>`)}
function fiche(id){const d=getDef(id),st=cst(id),r=relOf(st,d);
 sheet(`<div class="fi">${av(d,'big')}<h3>${esc(d.name)}, ${d.age}</h3><p class="sub">${esc(d.job)} · ${esc(d.city)}</p>
 <p>${esc(d.bio)}</p>${RSHOW[id]?`<p class="note">🤝 ${esc(RSHOW[id])}</p>`:''}<div class="chips">${d.traits.map(t=>`<span>${esc(t)}</span>`).join('')}</div>
 <p class="sub">Humeur : ${moodEmoji(st.mood)} ${moodLabel(st.mood,d.g)} · Lien : ${relLabel(r,d.g)}</p>
 <div class="bar heart"><i style="width:${Math.round(st.aff)}%"></i></div><p class="note">Plus vous parlez, plus le lien grandit. Chacun a ses goûts : ce qui plaît à l’un ne plaît pas forcément à l’autre.</p></div>`)}

/* ---------- statuts ---------- */
function newStatus(){sheet(`<h3>Nouveau statut</h3><textarea id="stT" rows="3" maxlength="140" placeholder="Quoi de neuf ?"></textarea>
 <div class="sw" id="stBg">${BGS.map((b,i)=>`<button data-i="${i}" class="${i?'':'on'}" style="background:${b}"></button>`).join('')}</div>
 <div class="row2"><label class="ghost fl">📷 Photo<input id="stI" type="file" accept="image/*" hidden></label><button class="cta" data-act="poststatus">Publier</button></div><p class="note" id="stN"></p>`);
 $('#stI').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{window._stImg=await shrink(f,900);$('#stN').textContent='Photo prête ✓'}catch(x){toast('Image impossible')}})}
async function postStatus(){const text=($('#stT').value||'').trim(),bi=+(($('#stBg .on')||{}).dataset||{i:0}).i||0;if(!text&&!window._stImg)return toast('Écris quelque chose');
 const s={id:'me'+now(),by:'me',ts:now(),text,bg:BGS[bi]};if(window._stImg){s.media='s'+now();await IDB.put(s.media,window._stImg);s._img=window._stImg;window._stImg=null}
 S.status.push(s);frPublish(s);S.q.status++;addXp(5);checkQuests();save();closeSheet();toast('Statut publié');renderMain()}
function viewStatus(by){const au=uniq(S.status.filter(s=>s.by!=='me').map(s=>s.by));const order=by==='me'?['me',...au]:[by,...au.filter(x=>x!==by)];const list=order.flatMap(x=>S.status.filter(s=>s.by===x));if(!list.length)return;sv={list,i:0};view.ov={t:'sv'};renderOv();playSv()}
function ovStatusViewer(){const s=sv.list[sv.i],d=s.by==='me'?{name:'Moi',emo:'🙂',hue:270}:s.rname?{name:s.rname,emo:'🙂',hue:s.hue||200}:getDef(s.by);
 $('#ov').innerHTML=`<div class="sv" style="background:${s.bg}"><div class="pb">${sv.list.map((_,i)=>`<i class="${i<sv.i?'f':i===sv.i?'a':''}"></i>`).join('')}</div>
 <div class="svh">${av(d,'sm')}<b>${esc(d.name)}</b><time>${hm(s.ts)}</time><button data-act="svclose">✕</button></div>
 ${s.data?`<img class="svimg" src="${esc(s.data)}" alt="">`:s.media?`<img class="svimg" data-mid="${s.media}" alt="">`:''}<div class="svt">${esc(s.text||'')}</div>
 <div class="svz"><i data-act="svprev"></i><i data-act="svnext"></i></div>${s.by!=='me'?`<button class="lk" data-act="svlike">❤️</button>`:''}</div>`;hydrate($('#ov'))}
function playSv(){clearTimeout(svTimer);svTimer=setTimeout(()=>svNext(1),5000)}
function svNext(d){clearTimeout(svTimer);if(!sv)return;sv.i+=d;if(sv.i<0)sv.i=0;if(sv.i>=sv.list.length){svClose();return}ovStatusViewer();playSv()}
function svClose(){clearTimeout(svTimer);sv=null;view.ov=null;renderOv();renderMain()}
function svLike(){const s=sv.list[sv.i];if(s.by==='me'||!S.c[s.by])return;const st=cst(s.by);st.aff=clamp(st.aff+.7,0,100);st.mood=clamp(st.mood+.3,-3,3);toast('❤️ envoyé');save()}

/* ---------- journal, caisse, bientôt ---------- */
function ovJournal(){
 $('#ov').innerHTML=`<div class="page"><div class="ch"><button class="bk" data-act="back">←</button><div class="ci"><b>📓 Journal</b><small>Awa lit ce que tu écris</small></div></div>
 <div class="pad"><textarea id="jT" rows="5" placeholder="Comment s’est passée ta journée ?"></textarea><button class="cta" data-act="jsave">Enregistrer</button>
 ${S.journal.slice().reverse().map(j=>`<div class="jn"><small>${new Date(j.ts).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</small><p>${esc(j.text)}</p>${j.reply?`<div class="jr">🌸 ${esc(j.reply)}</div>`:''}</div>`).join('')}</div></div>`}
async function saveJournal(){const t=($('#jT').value||'').trim();if(!t)return;const j={ts:now(),text:t,reply:''};S.journal.push(j);S.q.journal++;addXp(8);checkQuests();save();ovJournal();
 const d=BASEMAP.awa,st=cst('awa');let r='';
 if(S.set.ai&&aiAvail()){try{r=await aiCall([{role:'system',content:`Tu es Awa, amie chaleureuse de ${S.me.name} dans l’app Le Cercle (personnage fictif créé par Samuel). Il vient d’écrire dans son journal. Réponds en 2 phrases bienveillantes en français, sans conseil médical, sans promesse. S’il va très mal, encourage-le à parler à un proche ou à un service d’aide.`},{role:'user',content:t}],{max:160})}catch(e){}}
 if(!r)r=pick(['Merci de t’être confié, '+S.me.name+'. Qu’est-ce qui t’a fait le plus de bien aujourd’hui ?','Je suis fière de toi d’avoir pris ce temps pour écrire. Demain, une petite chose à améliorer ?','Je te lis et je t’entends. Respire, tu avances à ton rythme.']);
 j.reply=r.replace(/\*+/g,'').slice(0,400);save();if(view.ov&&view.ov.t==='journal')ovJournal()}
function ovFund(){const f=S.fund,bal=f.entries.reduce((a,e)=>a+(e.type==='in'?e.amt:-e.amt),0);const isMgr=f.manager&&norm(f.manager)===norm(S.me.name);
 $('#ov').innerHTML=`<div class="page"><div class="ch"><button class="bk" data-act="back">←</button><div class="ci"><b>💰 Caisse du groupe</b><small>Gérant : ${esc(f.manager||'non nommé')}</small></div></div><div class="pad">
 <button class="ghost" data-act="sfund" style="width:100%;margin-bottom:10px">🌐 Caisse partagée avec mes amis</button><div class="bal"><small>Solde</small><b>${bal.toLocaleString('fr-FR')} F</b></div>
 <label>Gérant de la caisse</label><div class="row2"><input id="fM" value="${esc(f.manager)}" placeholder="Nom du gérant"><button class="ghost" data-act="fmgr">OK</button></div>
 <label>Nouvelle opération</label><input id="fL" placeholder="Libellé (ex : cotisation de Koffi)"><input id="fA" type="number" inputmode="numeric" placeholder="Montant en F">
 <div class="row2"><button class="cta" data-act="fin">➕ Entrée</button><button class="ghost" data-act="fout">➖ Dépense</button></div>
 <p class="note">Seul le gérant peut enregistrer une dépense. Le partage en direct avec tes amis arrivera dans la prochaine version.</p>
 ${f.entries.slice().reverse().map(e=>`<div class="fe ${e.type}"><span>${esc(e.label)}<small>${new Date(e.ts).toLocaleDateString('fr-FR')}</small></span><b>${e.type==='in'?'+':'−'}${e.amt.toLocaleString('fr-FR')} F</b></div>`).join('')}</div></div>`}
function fundAdd(type){const l=($('#fL').value||'').trim(),a=Math.round(+$('#fA').value);if(!l||!(a>0))return toast('Libellé et montant requis');
 if(type==='out'&&!(S.fund.manager&&norm(S.fund.manager)===norm(S.me.name)))return toast('Seul le gérant peut dépenser');
 S.fund.entries.push({type,label:l,amt:a,ts:now()});save();ovFund()}
function ovSoon(n){$('#ov').innerHTML=`<div class="page"><div class="ch"><button class="bk" data-act="back">←</button><div class="ci"><b>Bientôt</b></div></div><div class="pad soon"><div class="big">🚧</div><h3>${esc(n)}</h3><p>Cette partie arrive dans une prochaine version. Tes personnages te guideront dedans.</p></div></div>`}

/* ---------- événements ---------- */
document.addEventListener('click',async e=>{
 const seg=e.target.closest('.seg button');if(seg){seg.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));seg.classList.add('on');if(seg.parentNode.id==='mPref'){S.me.pref=seg.dataset.v;S.deck=S.deck.filter(id=>prefOK(getDef(id)));refillDeck();save()}return}
 const sw=e.target.closest('#stBg button');if(sw){sw.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));sw.classList.add('on');return}
 const a=e.target.closest('[data-act]');if(!a)return;const id=a.dataset.id,act=a.dataset.act;
 switch(act){
  case 'start':{const n=($('#oName').value||'').trim();if(!n)return toast('Entre ton prénom');S.me.name=n;S.me.pref=($('#oPref .on')||{dataset:{v:'tous'}}).dataset.v;startWorld();onOpen();render();break}
  case 'tab':view.tab=a.dataset.k;renderMain();break;
  case 'open':view.ov={t:'chat',id};renderOv();renderMain();break;
  case 'back':if(typeof goBack==='function'){goBack();break}if(openChat){openChat=null}view.ov=null;renderOv();renderMain();render();break;
  case 'send':doSend();break;
  case 'mic':toggleMic();break;
  case 'menu':menu(id);break;
  case 'fiche':closeSheet();fiche(id);break;
  case 'gift':closeSheet();gift(id);break;
  case 'ask':closeSheet();sendUser(id,'Est-ce que tu veux sortir avec moi ?');break;
  case 'breakup':breakUp(id);break;
  case 'clear':S.chats[id]=[];closeSheet();save();refreshChat(true);break;
  case 'closesheet':closeSheet();break;
  case 'chest':{const r=20+Math.min(S.me.streak,10)*5;S.me.chestDay=dayOf();addStars(r);addXp(10);save();toast('🎁 +'+r+' ✨ (série de '+S.me.streak+' jours)',3500);renderMain();break}
  case 'meet':meet(id);break;
  case 'refresh':{if(S.freeRefresh!==dayOf()){S.freeRefresh=dayOf()}else if(S.me.stars>=5){addStars(-5)}else return toast('Il te faut 5 ✨');S.deck=[];refillDeck();renderMain();break}
  case 'dom':{const d=a.dataset.d;if(d==='coach'||d==='rose'){view.ov={t:'chat',id:d};if(!S.chats[d].length)addMsgSilent(d,{f:'them',type:'text',t:d==='coach'?`Salut ${S.me.name}. Quel projet ou quel objectif veux-tu faire avancer en ce moment ?`:`Bonjour ${S.me.name}. Je suis là pour parler de relations, avec respect. Qu’est-ce qui te préoccupe ?`});renderOv();renderMain()}
   else if(d==='soon')view.ov={t:'soon',n:a.dataset.n},renderOv();else{view.ov={t:d};renderOv()}break}
  case 'newstatus':newStatus();break;
  case 'poststatus':postStatus();break;
  case 'viewstatus':viewStatus(id);break;
  case 'svclose':svClose();break;case 'svnext':svNext(1);break;case 'svprev':svNext(-1);break;case 'svlike':svLike();break;
  case 'jsave':saveJournal();break;
  case 'fmgr':S.fund.manager=($('#fM').value||'').trim();save();ovFund();break;
  case 'fin':fundAdd('in');break;case 'fout':fundAdd('out');break;
  case 'savek':case 'testk':{K.prov='groq';K.groq=$('#kQ').value.trim();K.qmodel=$('#kQm').value.trim()||'llama-3.3-70b-versatile';K.proxy=$('#kP').value.trim();K.gemini=$('#kG').value.trim();K.gmodel=$('#kGm').value.trim()||'gemini-2.5-flash';K.mistral=$('#kM').value.trim();K.mmodel=$('#kMm').value.trim()||'mistral-small-latest';saveK();
   S.set.ai=$('#sAi').checked;S.set.notif=$('#sNo').checked;S.set.voice=$('#sVo').checked;const nn=($('#mName').value||'').trim();if(nn)S.me.name=nn;save();
   if(act==='savek'){toast('Enregistré ✓')}else{toast('Test en cours…');try{const r=await aiCall([{role:'system',content:'Réponds en une phrase courte en français.'},{role:'user',content:'Dis bonjour.'}],{max:60});toast('IA OK : '+r.slice(0,70),4000)}catch(er){toast('Échec : '+String(er.message).slice(0,90),5000)}}break}
  case 'export':{const blob=new Blob([JSON.stringify(S)],{type:'application/json'}),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='cercle-sauvegarde.json';l.click();break}
  case 'import':{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const j=JSON.parse(await i.files[0].text());if(!j.v)throw 0;S=j;save();render();toast('Importé ✓')}catch(x){toast('Fichier invalide')}};i.click();break}
  case 'reset':if(confirm('Tout effacer ?')){try{localStorage.removeItem(KEY)}catch(x){}S=fresh();view={tab:'chats'};render()}break;
  case 'speak':{const m=(S.chats[openChat]||[]).find(x=>x.id===a.dataset.mi);if(m)speak(m.t,getDef(m.by||openChat));break}
  case 'theme':S.set.theme=a.dataset.k;applyTheme();save();renderMain();break;
  case 'install':if(window._pwaEv){window._pwaEv.prompt();window._pwaEv=null}break;
  default:if(EXT.act[act])EXT.act[act](a,e);
 }});
document.addEventListener('change',e=>{if(e.target.id==='mName'){}});

/* ---------- démarrage ---------- */
window.addEventListener('error',e=>{try{console.warn(e.message);toast('Petit souci, on continue 🙂')}catch(x){}});
window.addEventListener('unhandledrejection',e=>{try{console.warn(e.reason)}catch(x){}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window._pwaEv=e});
function safeRender(){try{render()}catch(e){console.error(e);$('#app').innerHTML='<div class="onb"><h1>Oups</h1><p>Un souci est survenu. Tes données sont gardées.</p><button class="cta" onclick="location.reload()">Réessayer</button><button class="ghost" style="margin-top:10px;width:100%" onclick="try{localStorage.removeItem(\'cercle.keys\')}catch(e){};location.reload()">Réparer les réglages</button></div>'}}
load();applyTheme();
try{if(S.me.name)onOpen()}catch(e){console.error(e)}
safeRender();frInit();
setInterval(()=>{if(S.me.name&&!openChat&&!view.ov&&view.tab==='chats')renderMain()},60000);
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('service-worker.js').catch(()=>{});
