/* Le Cercle — life8 : invitation à activer les notifications */
(function(){
'use strict';
function want(){try{if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window))return false;if(typeof online!=='function'||!online())return false;
 if(Notification.permission==='denied')return false;if(Notification.permission==='granted')return !(S.set&&S.set.push);
 const t=(S.set&&S.set.nbnAt)||0;return Date.now()-t>3*864e5}catch(e){return false}}
function show(){if(document.getElementById('nbn'))return;const d=document.createElement('div');d.id='nbn';
 d.innerHTML='<div class="ni">🔔</div><p><b>Ne rate rien du Cercle</b>Autorise les notifications pour savoir quand un ami t’écrit, même app fermée.</p><button class="go" type="button">Autoriser</button><button class="no" type="button" aria-label="Plus tard">✕</button>';
 document.body.appendChild(d);
 d.querySelector('.go').onclick=async()=>{d.remove();try{await pushEnable()}catch(e){}S.set.nbnAt=Date.now();save()};
 d.querySelector('.no').onclick=()=>{d.remove();S.set.nbnAt=Date.now();save()}}
setInterval(()=>{try{if(!document.hidden&&S.me&&S.me.name&&!document.getElementById('nbn')&&want())show();else if(document.getElementById('nbn')&&!want())document.getElementById('nbn').remove()}catch(e){}},4000);
setTimeout(()=>{try{if(S.me&&S.me.name&&want())show()}catch(e){}},3500);
})();
