/* Le Cercle — life21 : les jours passent seuls + compte à rebours des mandats */
(function(){
'use strict';
const ZA=window.ZA=window.ZA||{};
const cl_=(x,a,b)=>Math.max(a,Math.min(b,x));
const T=()=>{const s=S.set=S.set||{};if(s.auto===undefined)s.auto=true;return s};
const mm=ms=>{const s=Math.max(0,Math.round(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return h?h+' h '+String(m).padStart(2,'0'):m+':'+String(r).padStart(2,'0')};
const DUR=120;
function mandates(){const l=L(),out=[],v=(()=>{try{return vS()}catch(e){return{me:false}}})(),p=S.p19||{},n=S.nation||{};
 if(v.me)out.push({i:'👑',t:'Maire',left:Math.max(0,DUR-(v.term||0)),of:DUR,done:v.term||0});
 if(p.dep&&p.depAt)out.push({i:'🏛️',t:'Député·e',left:Math.max(0,DUR-(l.day-p.depAt)),of:DUR,done:l.day-p.depAt});
 if(n.president)out.push({i:'🇨🇮',t:'Président·e',left:Math.max(0,DUR-(n.term||0)),of:DUR,done:n.term||0});
 return out}
/* ---- pastille « jour » ---- */
function chip(){let c=document.getElementById('dayChip');if(!c){c=document.createElement('button');c.id='dayChip';c.dataset.act='dom';c.dataset.d='temps';document.body.appendChild(c)}
 if(!S.me||!S.me.name){c.style.display='none';return}
 const l=L(),rate=RATE[l.rate||'normal']||RATE.normal,left=rate[0]-(Date.now()-(l.lastDay||0)),ms=mandates(),m=ms[0];
 c.style.display='';c.innerHTML='📅 Jour '+l.day+(T().auto?' · '+(left>0?mm(left):'…'):' · pause')+(m?' · 🗳️ '+m.left+' j':'')}
const css=`#dayChip{position:fixed;top:6px;right:8px;z-index:60;border:0;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:700;color:#fff;background:rgba(20,16,44,.82);backdrop-filter:blur(8px);box-shadow:0 2px 10px #0006}body[data-mode=light] #dayChip{background:rgba(255,255,255,.92);color:#10162f}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
/* ---- avance automatique ---- */
let busy=0;
setInterval(()=>{try{chip();if(!S.me||!S.me.name||!T().auto||document.hidden||busy)return;const l=L(),rate=RATE[l.rate||'normal']||RATE.normal;if(Date.now()-(l.lastDay||0)<rate[0])return;
 const inp=document.getElementById('inp');if(inp&&(document.activeElement===inp||inp.value))return;
 busy=1;lifeDay();toast('📅 Jour '+L().day,1800);setTimeout(()=>busy=0,1500)}catch(e){busy=0}},1000);
/* ---- écran Temps et mandats ---- */
EXT.ov.temps=function(){const l=L(),ms=mandates(),rate=l.rate||'normal';
 setOv(page('📅 Temps et mandats','Jour '+l.day,`<div class="kpis"><div><small>Jour</small><b>${l.day}</b></div><div><small>Prochain jour</small><b>${T().auto?mm(RATE[rate][0]-(Date.now()-(l.lastDay||0))):'pause'}</b></div></div>
 <div class="row2"><button class="${T().auto?'cta':'ghost'}" data-act="Z" data-k="tauto" data-v="1">▶️ Jours automatiques</button><button class="${T().auto?'ghost':'cta'}" data-act="Z" data-k="tauto" data-v="0">⏸️ Pause</button></div>
 <h3>Vitesse</h3><div class="row2" style="flex-wrap:wrap">${Object.entries(RATE).map(([k,x])=>`<button class="${rate===k?'cta':'ghost'}" data-act="Z" data-k="trate" data-v="${k}">${x[1]}</button>`).join('')}</div>
 <p class="note">Les jours passent seuls tant que l’application est ouverte. Un mandat dure ${DUR} jours.</p>
 <h3>🗳️ Mandats</h3>${ms.length?ms.map(m=>`<div class="card2"><b>${m.i} ${m.t}</b> — élection dans <b>${m.left} jour${m.left>1?'s':''}</b><div class="gauge" style="margin-top:6px"><i style="width:${Math.round(m.done/m.of*100)}%;background:#6366f1"></i></div><small>Jour ${Math.min(m.done,m.of)} / ${m.of}</small></div>`).join(''):'<p class="note">Tu n’occupes aucun mandat. Deviens maire, député ou président dans « Pouvoir et carrière ».</p>'}
 <p class="note">Les ministres et conseillers que tu nommes n’ont pas de mandat : tu peux les révoquer quand tu veux.</p>`))};
ZA.tauto=a=>{T().auto=a.dataset.v==='1';save();chip();renderOv()};
ZA.trate=a=>{L().rate=a.dataset.v;save();chip();renderOv()};
setInterval(()=>{if(view.ov&&view.ov.t==='temps')renderOv()},5000);
/* mandat de député */
const _ld=lifeDay;lifeDay=function(){const p=S.p19;if(p&&p.dep&&!p.depAt)p.depAt=L().day;_ld();const q=S.p19,l=L(),out=l.last||[];if(q&&q.dep&&q.depAt&&l.day-q.depAt>=DUR){q.depAt=l.day;if(Math.random()<cl_(.45+l.rep/200,.3,.85)){out.push('🏛️ Tu es réélu·e député·e !')}else{q.dep=0;q.depAt=0;out.push('🏛️ Tu n’es pas réélu·e député·e.')}l.last=out;save()}};
setTimeout(chip,800);
})();
