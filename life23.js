/* Le Cercle — life23 : la discussion descend toujours au dernier message */
(function(){
'use strict';
let stickUntil=0;
const box=()=>document.getElementById('msgs');
const down=()=>{const b=box();if(b)b.scrollTop=b.scrollHeight};
const downSoon=()=>{down();requestAnimationFrame(down);[60,200,500,1000].forEach(t=>setTimeout(()=>{if(Date.now()<stickUntil+1200)down()},t))};
const _rc=refreshChat;refreshChat=function(){const b=box(),id=openChat,n0=b?+b.dataset.n||0:0,near=b?b.scrollHeight-b.scrollTop-b.clientHeight<160:true,same=b&&b.dataset.cid===id;
 _rc.apply(this,arguments);
 const msgs=(S.chats&&S.chats[id])||[],last=msgs[msgs.length-1],grew=msgs.length>n0,mine=grew&&last&&last.f==='me';
 if(!same||mine||(near&&grew)||Date.now()<stickUntil)downSoon()};
/* dès l'envoi : on colle en bas pendant 3 s (réponse, « écrit… », images) */
const _su=sendUser;sendUser=function(){stickUntil=Date.now()+3000;const r=_su.apply(this,arguments);downSoon();return r};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.send,[data-act="send"],[data-act="stk"],[data-k="stk"],[data-k="gift"]')){stickUntil=Date.now()+3000;setTimeout(downSoon,50)}},true);
/* images / vidéos qui finissent de charger en bas */
document.addEventListener('load',e=>{if(e.target&&e.target.closest&&e.target.closest('#msgs')&&Date.now()<stickUntil+1200)down()},true);
document.addEventListener('loadedmetadata',e=>{if(e.target&&e.target.closest&&e.target.closest('#msgs')&&Date.now()<stickUntil+1200)down()},true);
})();
