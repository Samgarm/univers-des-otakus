/* Le Cercle — life22 : mode clair soigné, couleurs de messages (clair et sombre), packs de stickers payables en argent */
(function(){
'use strict';
const ZA=window.ZA=window.ZA||{};
const NB=':not([data-bs=or]):not([data-bs=neon]):not([data-bs=braise]):not([data-bs=glace])';
const css=`
/* ===== messages : sombre ===== */
body${NB} .chat .b.me,body${NB} .b.me{background:linear-gradient(135deg,#6d5efc,#3b82f6)!important;color:#fff!important;box-shadow:0 3px 12px #3b82f655;border:0}
body${NB} .chat .b.th,body${NB} .b.th{background:#2a2450!important;color:#f4f1ff!important;border:1px solid #ffffff14;box-shadow:0 2px 8px #0004}
.chat .b.me time,.chat .b.me .tk{color:#ffffffc8}
/* ===== messages : clair ===== */
body[data-mode=light]${NB} .chat .b.me,body[data-mode=light]${NB} .b.me{background:linear-gradient(135deg,#6366f1,#8b5cf6 60%,#c04dff)!important;color:#fff!important;box-shadow:0 4px 14px #7c5cff44}
body[data-mode=light]${NB} .chat .b.th,body[data-mode=light]${NB} .b.th{background:#fff!important;color:#1b2140!important;border:1px solid #e3e7f5;box-shadow:0 2px 10px #1b214014}
body[data-mode=light] .chat .b.th time,body[data-mode=light] .chat .b.th .tk{color:#7b84a6}
body[data-mode=light] .chat .msgs{background:linear-gradient(180deg,#eef2ff,#fbf3ff 60%,#fff5f0)!important}
body[data-mode=light] .chat .ch,body[data-mode=light] .ch{background:rgba(255,255,255,.92)!important;color:#1b2140!important;border-bottom:1px solid #e3e7f5!important;backdrop-filter:blur(14px)}
body[data-mode=light] .ch *{color:inherit}
body[data-mode=light] .ch small,body[data-mode=light] .ch .sub{color:#6b7494!important}
body[data-mode=light] .chat .comp,body[data-mode=light] .comp{background:rgba(255,255,255,.96)!important;border-top:1px solid #e3e7f5!important}
body[data-mode=light] .chat .comp textarea,body[data-mode=light] .chat .comp .inp,body[data-mode=light] .comp textarea{background:#f0f3fc!important;color:#1b2140!important;border:1px solid #e3e7f5!important}
body[data-mode=light] .chat .comp textarea::placeholder{color:#8d96b5}
/* ===== mode clair : écrans, cartes, tuiles ===== */
body[data-mode=light]{background:linear-gradient(180deg,#f3f5ff,#faf5ff 55%,#fff6f1)!important}
body[data-mode=light] .page,body[data-mode=light] #ov>div{background:transparent!important}
body[data-mode=light] .card2,body[data-mode=light] .ctl,body[data-mode=light] .dom,body[data-mode=light] .row,body[data-mode=light] .kpis>div,body[data-mode=light] .wal,body[data-mode=light] .hero{background:#fff!important;border:1px solid #e6e9f6!important;box-shadow:0 3px 14px #2a357a12!important;color:#1b2140!important}
body[data-mode=light] .hero.gold{background:linear-gradient(135deg,#fff3d1,#ffe2a1)!important;border-color:#f3c96b!important}
body[data-mode=light] .dom b,body[data-mode=light] .row b,body[data-mode=light] .card2 b,body[data-mode=light] .ctl b{color:#1b2140}
body[data-mode=light] .dom small,body[data-mode=light] .row .rs,body[data-mode=light] .card2 small,body[data-mode=light] .ctl small,body[data-mode=light] time{color:#6b7494!important}
body[data-mode=light] h3{color:#5b63c9!important}
body[data-mode=light] .note{background:#eef2ff!important;border:1px solid #d9e0ff;color:#33407a!important}
body[data-mode=light] .cta{background:linear-gradient(135deg,#6366f1,#8b5cf6)!important;color:#fff!important;box-shadow:0 6px 18px #6366f155}
body[data-mode=light] button.ghost,body[data-mode=light] .ctl button{background:#eef1fd!important;color:#3a45a8!important;border:1px solid #d9e0ff!important}
body[data-mode=light] button.ghost[disabled],body[data-mode=light] .ctl button[disabled]{opacity:.45}
body[data-mode=light] input,body[data-mode=light] textarea,body[data-mode=light] select{background:#f0f3fc!important;color:#1b2140!important;border:1px solid #dfe4f6!important}
body[data-mode=light] #sheet .sh,body[data-mode=light] .sh{background:#fff!important;color:#1b2140!important;box-shadow:0 -10px 40px #1b214022}
body[data-mode=light] #sheet .sh button{background:#f0f3fc!important;color:#1b2140!important}
body[data-mode=light] .gauge{background:#e4e8f7!important}
body[data-mode=light] .tip{background:linear-gradient(135deg,#fff7df,#ffeec4)!important;border-color:#f1cf79!important;color:#3b2a00!important}
body[data-mode=light] .tip b{color:#3b2a00}
body[data-mode=light] .tutw{background:radial-gradient(900px 600px at 50% 0,#e0e7ff,#fdf4ff)!important;color:#1b2140!important}
body[data-mode=light] .tutw *{color:inherit}
body[data-mode=light] .tutw .skip{background:#1b21401a!important}
body[data-mode=light] .toast,body[data-mode=light] #toast{background:#1b2140!important;color:#fff!important}
body[data-mode=light] .tabbar,body[data-mode=light] nav{background:rgba(255,255,255,.95)!important;border-top:1px solid #e3e7f5!important}
body[data-mode=light] .av{box-shadow:0 2px 8px #1b214022}
body[data-mode=light] .rbub,body[data-mode=light] .vcb>div:last-child{color:#1b2140}
#dayChip.hid{display:none!important}
`;
const st=document.createElement('style');st.id='css22';st.textContent=css;document.head.appendChild(st);
/* la pastille « jour » se cache dans les discussions (elle masquait le menu) */
setInterval(()=>{const c=document.getElementById('dayChip');if(!c)return;const inChat=!!document.querySelector('.chat');c.classList.toggle('hid',inChat)},400);
/* packs de stickers : payer aussi avec l'argent du jeu */
const PRICE=s=>Math.round(s*1500);
const mo=new MutationObserver(()=>{const sh=document.querySelector('#sheet .sh');if(!sh)return;sh.querySelectorAll('button[data-k="stkbuy"]').forEach(b=>{if(b.dataset.m)return;b.dataset.m=1;const star=+(b.textContent.match(/(\d+)\s*✨/)||[])[1]||60,p=document.createElement('button');p.dataset.act='Z';p.dataset.k='stkbuyc';p.dataset.p=b.dataset.p;p.className='ghost';p.textContent='💰 Payer '+PRICE(star).toLocaleString('fr')+' F';b.after(p)})});
mo.observe(document.body,{childList:true,subtree:true});
ZA.stkbuyc=a=>{const k=a.dataset.p,m={ivoire:60,amour:60,foot:80},s=m[k]||70,c=PRICE(s);if(L().cash<c)return toast('Il te faut '+c.toLocaleString('fr')+' F');cash(-c,'Pack de stickers');S.pk17=S.pk17||{};try{(S.prem=S.prem||{}).own=(S.prem.own||{});S.prem.own['stk:'+k]=1}catch(e){}
 toast('😀 Pack débloqué');save();if(typeof closeSheet==='function')closeSheet()};
})();
