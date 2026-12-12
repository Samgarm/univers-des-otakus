'use strict';
/* ===== Cercle — personnages, générateur, humeurs, affinité, réponses sans IA ===== */
const TAGS=['humour','sincérité','ambition','attention','audace','douceur','culture'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=(a,r)=>a[Math.floor((r||Math.random)()*a.length)];
function mulberry(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

const VS={
 s1:{e:['😊','✨','🙂'],f:['franchement','tu vois','du coup'],laugh:'haha'},
 s2:{e:['😂','🔥','😎'],f:['wesh','genre','sérieux'],laugh:'mdrrr'},
 s3:{e:['🌸','🥰','💫'],f:['dis donc','hein','tu sais'],laugh:'hihi'},
 s4:{e:['👌','🙏','☕'],f:['bon','alors','ma foi'],laugh:'ah ah'}
};

/* Personnages écrits à la main. kind: friend (ami), date (rencontre amoureuse possible), coach (domaine) */
const BASE=[
 {id:'awa',name:'Awa',emo:'👩🏾',hue:335,g:'f',age:26,job:'étudiante en communication',city:'Abidjan',kind:'friend',start:1,
  traits:['chaleureuse','curieuse','attentionnée'],hob:['la cuisine','les séries','les longues discussions'],dream:'ouvrir son agence de communication',
  fav:['sincérité','douceur'],dis:['audace'],voice:VS.s3,bio:'Awa prend toujours de tes nouvelles. Elle écoute vraiment et se souvient de ce que tu dis.'},
 {id:'koffi',name:'Koffi',emo:'👨🏿',hue:28,g:'m',age:28,job:'DJ et mécanicien',city:'Abidjan',kind:'friend',start:1,
  traits:['blagueur','taquin','loyal'],hob:['la musique','le foot','les motos'],dream:'jouer dans un grand festival',
  fav:['humour','audace'],dis:['culture'],voice:VS.s2,bio:'Koffi transforme tout en blague, mais il est toujours là quand ça compte.'},
 {id:'doum',name:'Maître Doumbia',emo:'👴🏿',hue:45,g:'m',age:58,job:'ancien professeur de philosophie',city:'Bouaké',kind:'friend',start:1,
  traits:['sage','patient','conteur'],hob:['les proverbes','les échecs','les vieux livres'],dream:'écrire ses mémoires',
  fav:['culture','sincérité'],dis:['audace'],voice:VS.s4,bio:'Maître Doumbia aime les questions plus que les réponses. Il parle par images et proverbes.'},
 {id:'mariam',name:'Mariam',emo:'👩🏿',hue:200,g:'f',age:34,job:'comptable',city:'Abidjan',kind:'friend',start:1,
  traits:['rigoureuse','directe','fiable'],hob:['les chiffres','la randonnée','le thé'],dream:'devenir directrice financière',
  fav:['ambition','sincérité'],dis:['humour'],voice:VS.s1,bio:'Mariam compte tout, même ses mots. Elle t’aidera plus tard à comprendre l’argent.'},
 {id:'yao',name:'Yao',emo:'🧑🏾',hue:265,g:'m',age:24,job:'gamer et vendeur de sneakers',city:'Yopougon',kind:'friend',start:1,
  traits:['enthousiaste','bruyant','généreux'],hob:['les jeux vidéo','les baskets','le foot'],dream:'lancer sa marque de baskets',
  fav:['humour','ambition'],dis:['douceur'],voice:VS.s2,bio:'Yao est toujours chaud pour tout. Il propose un plan toutes les cinq minutes.'},
 {id:'group',name:'Le Cercle (groupe)',emo:'👥',hue:265,g:'f',age:0,job:'groupe',city:'',kind:'group',start:1,traits:[],hob:[],dream:'',fav:[],dis:[],voice:VS.s1,bio:'Le groupe des amis : Awa, Koffi, Maître Doumbia, Mariam et Yao.'},
 {id:'coach',name:'Coach Aya',emo:'🧭',hue:160,g:'f',age:38,job:'coach de vie et de projets',city:'en ligne',kind:'coach',hidden:1,
  traits:['calme','structurée','encourageante'],hob:['les objectifs','les carnets'],dream:'t’aider à avancer',fav:[],dis:[],voice:VS.s1,bio:'Elle t’aide à clarifier tes projets et à faire un petit pas à la fois.'},
 {id:'rose',name:'Tantie Rose',emo:'🌹',hue:350,g:'f',age:52,job:'conseillère en relations',city:'en ligne',kind:'coach',hidden:1,
  traits:['bienveillante','franche','posée'],hob:['les histoires de couples','le café'],dream:'voir des couples heureux',fav:[],dis:[],voice:VS.s3,bio:'Elle t’aide à comprendre une relation et à dire les choses avec respect.'},
 // rencontres écrites à la main
 {id:'nadia',name:'Nadia',emo:'👩🏾‍🦱',hue:290,g:'f',age:24,job:'graphiste',city:'Abidjan',kind:'date',
  traits:['créative','pince-sans-rire','indépendante'],hob:['le dessin','les expos','le café glacé'],dream:'exposer ses illustrations',
  fav:['humour','culture'],dis:['audace'],voice:VS.s1,bio:'Nadia dessine dans les cafés. Elle aime les gens qui la font rire sans forcer.'},
 {id:'fanta',name:'Fanta',emo:'👩🏿‍🦰',hue:20,g:'f',age:27,job:'pâtissière entrepreneuse',city:'Bouaké',kind:'date',
  traits:['ambitieuse','travailleuse','généreuse'],hob:['les gâteaux','les affaires','les marchés'],dream:'ouvrir trois pâtisseries',
  fav:['ambition','sincérité'],dis:['audace'],voice:VS.s3,bio:'Fanta se lève à 4 h pour ses gâteaux. Elle respecte ceux qui ont des projets et les tiennent.'},
 {id:'lea',name:'Léa',emo:'👩🏽',hue:180,g:'f',age:25,job:'étudiante en droit',city:'Dakar',kind:'date',
  traits:['cultivée','curieuse','réservée'],hob:['les romans','le cinéma','les débats'],dream:'devenir avocate',
  fav:['culture','attention'],dis:['humour'],voice:VS.s4,bio:'Léa lit partout. Elle se confie lentement, mais fidèlement.'},
 {id:'tenin',name:'Ténin',emo:'👩🏾‍🎤',hue:310,g:'f',age:23,job:'chanteuse',city:'Bamako',kind:'date',
  traits:['douce','rêveuse','spontanée'],hob:['chanter','danser','les couchers de soleil'],dream:'sortir son premier album',
  fav:['douceur','audace'],dis:['ambition'],voice:VS.s3,bio:'Ténin chante en marchant. Elle aime la tendresse et les surprises.'},
 {id:'ibrahim',name:'Ibrahim',emo:'👨🏾',hue:215,g:'m',age:27,job:'architecte',city:'Bamako',kind:'date',
  traits:['calme','observateur','fidèle'],hob:['dessiner des maisons','les échecs','les marchés'],dream:'construire une ville à taille humaine',
  fav:['sincérité','culture'],dis:['audace'],voice:VS.s4,bio:'Ibrahim parle peu mais retient tout. Il admire les gens vrais.'},
 {id:'kevin',name:'Kévin',emo:'🧑🏿',hue:120,g:'m',age:25,job:'footballeur amateur',city:'Lomé',kind:'date',
  traits:['énergique','charmeur','compétiteur'],hob:['le foot','la danse','les défis'],dream:'signer en pro',
  fav:['humour','audace'],dis:['culture'],voice:VS.s2,bio:'Kévin ne tient pas en place. Il aime les gens qui osent.'},
 {id:'samir',name:'Samir',emo:'👨🏽‍🍳',hue:15,g:'m',age:30,job:'chef cuisinier',city:'Douala',kind:'date',
  traits:['attentionné','perfectionniste','chaleureux'],hob:['inventer des plats','les marchés','les repas en famille'],dream:'ouvrir son restaurant',
  fav:['attention','douceur'],dis:['ambition'],voice:VS.s3,bio:'Samir exprime ses sentiments avec des plats. Il remarque les petits détails.'}
];
const BASEMAP=Object.fromEntries(BASE.map(c=>[c.id,c]));

const GEN={
 fn:{f:['Aminata','Fatou','Adjoua','Kadiatou','Mariétou','Salimata','Estelle','Prisca','Chloé','Inès','Bintou','Aïcha','Esther','Linda','Yasmine','Josiane','Clarisse','Sandrine','Mélissa','Rokia','Pélagie','Océane'],
     m:['Moussa','Serge','Ismaël','Cédric','Jonathan','Abdoulaye','Franck','Dylan','Hamed','Éric','Brice','Lamine','Rodrigue','Idriss','Marc','Yannick','Souleymane','Landry','Boris','Kader','Prince','Gildas']},
 jobs:['infirmier|infirmière','journaliste|journaliste','photographe|photographe','styliste|styliste','développeur|développeuse','enseignant|enseignante','vendeur de pagnes|vendeuse de pagnes','ingénieur agronome|ingénieure agronome','kiné|kiné','pharmacien|pharmacienne','guide touristique|guide touristique','comédien|comédienne','banquier|banquière','avocat|avocate','sage-femme|sage-femme','entrepreneur|entrepreneuse','mécanicien|mécanicienne','organisateur d’événements|organisatrice d’événements'],
 cities:['Abidjan','Bouaké','Yamoussoukro','Dakar','Lomé','Cotonou','Douala','Bamako','Ouagadougou','Accra','Libreville','Paris','Montréal','San-Pédro'],
 tr:['joyeux|joyeuse','calme|calme','ambitieux|ambitieuse','rêveur|rêveuse','taquin|taquine','sérieux|sérieuse','généreux|généreuse','timide|timide','audacieux|audacieuse','sensible|sensible','curieux|curieuse','têtu|têtue','romantique|romantique','pragmatique|pragmatique','loyal|loyale','spontané|spontanée'],
 hob:['la lecture','le football','la cuisine','les voyages','la photo','la danse','le cinéma','la musique','le sport','les jeux de société','le dessin','la mode','l’entrepreneuriat','le théâtre'],
 dream:['voyager dans dix pays','ouvrir son entreprise','écrire un livre','construire une maison pour sa famille','monter un projet qui aide les jeunes','faire le tour du monde','devenir une référence dans son domaine','apprendre cinq langues'],
 emo:{f:['👩🏾','👩🏿','👩🏽','👩🏾‍🦱','👩🏿‍🦱','👩🏽‍🦰'],m:['👨🏾','👨🏿','👨🏽','🧔🏾','👨🏿‍🦲','🧑🏾']}
};
function genChar(pref,rng){
 rng=rng||Math.random;
 const g=pref==='f'||pref==='m'?pref:(rng()<.5?'f':'m');
 const tg=[...TAGS].sort(()=>rng()-.5);
 const name=pick(GEN.fn[g],rng), job=pick(GEN.jobs,rng).split('|')[g==='f'?1:0];
 const traits=[...GEN.tr].sort(()=>rng()-.5).slice(0,3).map(t=>t.split('|')[g==='f'?1:0]), hob=[...GEN.hob].sort(()=>rng()-.5).slice(0,3);
 const dream=pick(GEN.dream,rng), city=pick(GEN.cities,rng), age=20+Math.floor(rng()*17);
 const c={id:'g'+Date.now().toString(36)+Math.floor(rng()*1e5).toString(36),name,emo:pick(GEN.emo[g],rng),hue:Math.floor(rng()*360),g,age,job,city,kind:'date',gen:1,
  traits,hob,dream,fav:tg.slice(0,2),dis:[tg[2]],voice:pick(Object.values(VS),rng)};
 c.bio=`${name}, ${age} ans, ${job} à ${city}. ${traits.map(t=>t[0].toUpperCase()+t.slice(1)).join(', ')}. Rêve : ${dream}.`;
 return c;
}

/* ===== humeur ===== */
function moodLabel(v,g){v=Math.round(v);const f=g==='f';return v<=-2?(f?'vexée':'vexé'):v===-1?(f?'agacée':'agacé'):v===0?'tranquille':v===1?'de bonne humeur':(f?'ravie':'ravi')}
function moodEmoji(v){v=Math.round(v);return v<=-2?'😒':v===-1?'😕':v===0?'🙂':v===1?'😊':'🤩'}
function relOf(st,def){if(st.couple)return'couple';const a=st.aff;return a<10?'inconnu':a<30?'connaissance':a<55?'ami':'proche'}
function relLabel(r,g){return {inconnu:'Inconnu'+(g==='f'?'e':''),connaissance:'Connaissance',ami:g==='f'?'Amie':'Ami',proche:'Proche',couple:'En couple 💞'}[r]}

/* ===== détection d'intentions ===== */
function intent(raw){
 const t=norm(raw), f={};
 const T=(k,re)=>{if(re.test(t))f[k]=1};
 T('crisis',/(me tuer|suicid|en finir avec la vie|me faire du mal|plus envie de vivre|veux mourir|me suicider)/);
 T('abuse',/(il me frappe|elle me frappe|il me bat|elle me bat|violence conjugale|il me menace|elle me menace|on me frappe)/);
 T('explicit',/(\bsexe\b|\bnue?s?\b|coucher avec|baiser|\bbite\b|\bseins\b|porno?|envoie.*photo.*(nue|sexy)|fesses|\bsex\b|\bhot\b.*photo)/);
 T('ai',/(es[- ]?tu|t.?es|tu es|etes[- ]?vous).{0,25}(\bia\b|\bbot\b|robot|humain|reel|reelle|vraie?\b|intelligence artificielle|programme|une machine)/);
 T('greet',/^(salut|bonjour|bonsoir|coucou|hello|hey|yo|wesh|cc|slt)\b/);
 T('how',/(ca va|comment (vas|tu vas|allez)|tu vas bien|la forme|quoi de neuf)/);
 T('compliment',/(tu es (trop |tres |vraiment |si )?(belle|beau|jolie|magnifique|mignon|mignonne|canon|geniale?|incroyable|drole|gentille?|intelligente?|adorable|craquante?)|ton sourire|tes yeux|tu me plais|j.?aime (ton|ta|tes)\b)/);
 T('joke',/(mdr|lol|ptdr|haha|hihi|😂|🤣)/);
 T('love',/(je t.?aime|je t.?adore|i love you)/);
 T('couple',/(sortir avec moi|etre ma (copine|petite amie|femme|cherie|amoureuse|chérie)|etre mon (copain|petit ami|amoureux|mari|cheri)|veux[- ]?tu (etre|sortir)|en couple|on se met ensemble|sois ma|sois mon|me mettre avec toi|tu veux bien etre a moi|on sort ensemble)/);
 T('invite',/(resto|restaurant|\bcafe\b|balade|cine\b|cinema|diner|se voir|se retrouver|rendez-?vous|\brdv\b|une sortie|on sort\b|sortir demain|sortir ce soir)/);
 T('pushy',/(pourquoi tu reponds pas|reponds[- ]?moi|donne[- ]?moi ton (numero|adresse)|envoie[- ]?moi (ta|une) photo|tu me dois|obeis)/);
 T('rude',/(idiot|idiote|\bcon\b|conne|stupide|ferme (ta gueule|la)|ta gueule|\bnul(le)?\b|degage|imbecile|salope|\bpute\b)/);
 T('thanks',/(merci|thanks)/);
 T('bye',/(bonne nuit|a demain|a plus|je dois y aller|\bbye\b|je file|ciao|a bientot)/);
 T('sad',/(triste|deprime|fatigue|stress|angoisse|\bseul\b|j.?ai peur|decu|pleure|ca va pas|difficile|decourage)/);
 T('goal',/(projet|reve|business|entreprise|objectif|ambition|reussir|carriere|je veux creer|je vais lancer)/);
 T('culture',/(livre|film|musique|histoire|voyage|\bart\b|poeme|cinema|lire\b|roman|chanson)/);
 T('soft',/(prends soin|je suis la pour toi|doucement|tendre|calin|bisou|\bbise\b|❤|🥰|😘)/);
 T('miss',/(tu me manques|tu m.?as manque)/);
 T('askher',/(et toi\b|tu aimes|tu fais quoi|ton travail|ta journee|tu habites|parle[- ]?moi de toi|raconte[- ]?moi|ton metier)/);
 T('spy',/(espionn|surveill|traquer|fouiller (son|sa|le) tel|mot de passe de (sa|son)|verifier son telephone)/);
 if(raw.length>70)f.long=1;
 if(/\?/.test(raw))f.q=1;
 const m=raw.match(/(?:je m.?appelle|moi c.?est|mon nom est|appelle[- ]moi)\s+([A-Za-zÀ-ÿ\-]{2,20})/i);
 if(m)f.name=m[1][0].toUpperCase()+m[1].slice(1).toLowerCase();
 return f;
}

/* ===== réaction : affinité, humeur, décision de couple ===== */
function decayMood(st){const h=(Date.now()-(st.moodT||Date.now()))/36e5;if(h>0.5){const d=Math.floor(h/2);if(d>0){st.mood=st.mood>0?Math.max(0,st.mood-d):Math.min(0,st.mood+d);}st.moodT=Date.now()}}
function react(def,st,f,partnerId){
 decayMood(st);
 const out={dir:null,gain:0};
 const tags=[];
 if(f.joke)tags.push('humour');
 if(f.compliment||f.askher)tags.push('attention');
 if(f.sad||f.long)tags.push('sincérité');
 if(f.goal)tags.push('ambition');
 if(f.invite)tags.push('audace');
 if(f.soft)tags.push('douceur');
 if(f.culture)tags.push('culture');
 let gain=1;
 for(const t of tags){gain+=def.fav&&def.fav.includes(t)?2:(def.dis&&def.dis.includes(t)?-1:.5)}
 const key=Object.keys(f).filter(k=>f[k]&&k!=='q'&&k!=='name').sort().join(',')||'txt';
 st.recent=st.recent||[];
 const rep=st.recent.filter(k=>k===key).length;
 if(rep>=3)gain=Math.min(gain,0);
 st.recent.push(key);if(st.recent.length>6)st.recent.shift();
 let dm=0;
 if(f.rude){gain=-5;dm=-2}
 else if(f.pushy){gain=-3;dm=-1}
 else if(f.explicit&&!(st.couple&&st.aff>=70)){gain=-2;dm=-1}
 else{if(f.love&&!st.couple&&st.aff<50)gain-=2;if(gain>=2)dm=.5;if(f.thanks||f.greet)gain=Math.max(gain,.5)}
 if(f.crisis||f.abuse||f.sad){gain=Math.max(gain,0)}
 st.aff=clamp(st.aff+gain,0,100);
 st.mood=clamp((st.mood||0)+dm,-3,3);st.moodT=Date.now();
 st.n=(st.n||0)+1;
 out.gain=gain;
 if(f.couple)out.dir=decideCouple(def,st,partnerId);
 return out;
}
function decideCouple(def,st,partnerId){
 if(def.kind!=='date')return'friend';
 if(st.couple)return'already';
 if(partnerId&&partnerId!==def.id)return'taken';
 if((st.mood||0)<=-2)return'no';
 if((st.n||0)<10)return'tooearly';
 if(st.aff>=55)return'yes';
 if(st.aff>=38)return'notyet';
 return'no';
}

/* ===== réponses sans IA ===== */
const T={
 greet:['Coucou {n} {e}','Salut {n} ! Ça fait plaisir {e}','Hey {n}, comment tu vas ?','Bonsoir {n} {e} ta journée ?'],
 greetC:['Coucou mon cœur {e}','Salut toi {e} tu m’as manqué','Hey {n} 🥰 ta journée ?'],
 how:['Ça va bien {e} et toi ? Raconte-moi ta journée','Je vais bien, merci de demander ! Toi, vraiment, ça va ?','{f}, ça va ! Et toi ?'],
 howLow:['Ça va… j’ai connu mieux, honnêtement','Bof aujourd’hui, mais ça fait du bien que tu écrives'],
 compLow:['Merci, c’est gentil {e} mais on se connaît à peine !','Doucement {n} 😄 mais merci !'],
 comp:['Arrête… tu vas me faire rougir {e}','Merci {n}, ça me touche vraiment {e}','Haha merci {n} {e} tu sais parler aux gens toi'],
 compF:['Haha merci {n}, tu vas me faire rougir {e}','Gentil ça ! Merci {e}'],
 joke:['{laugh} tu m’as fait rire','Haha {laugh} t’es drôle {n}','{laugh} arrête {e}'],
 sad:['Oh {n}… je suis là. Dis-moi ce qui se passe ?','Je t’écoute, vraiment. Qu’est-ce qui t’a pesé aujourd’hui ?','Merci de me le dire {n}. Respire un coup, et raconte-moi {e}'],
 thanks:['De rien {e}','Avec plaisir {n} !','Toujours {e}'],
 bye:['Bonne nuit {n} {e} à demain','À plus {n} ! Prends soin de toi {e}','À bientôt {e}'],
 loveEarly:['Oh… {n}, c’est un peu tôt pour moi. Laisse-nous le temps de nous connaître {e}','Doucement {n} 😅 on apprend d’abord à se connaître ?'],
 loveC:['Moi aussi {n} {e}','Tu me fais sourire, tu sais {e}'],
 loveF:['Moi aussi je t’apprécie beaucoup {n}, comme un ami {e}'],
 miss:['Toi aussi tu m’as manqué {e}','Ah, ça me fait plaisir de te lire {e}'],
 goal:['J’aime quand tu parles de tes projets ! C’est quoi la première étape ?','Dis-m’en plus, tu veux le lancer comment ?','Ça me plaît ça {e} tu as déjà une idée de budget ou de calendrier ?'],
 culture:['Oh j’adore en parler ! Qu’est-ce que tu me conseillerais ?','Ça m’intéresse ! Dis-m’en plus {e}'],
 inviteLow:['Pourquoi pas, mais on se connaît encore peu {e} parlons un peu d’abord','Ça pourrait être sympa… mais pas tout de suite, tu veux bien ?'],
 inviteOk:['Avec plaisir {n} {e} dis-moi quand et où','Oh oui ! Choisis l’endroit, je te fais confiance {e}'],
 inviteF:['Avec plaisir, entre amis {e} on s’organise ça'],
 ai:['Oui, je suis un personnage fictif créé par l’IA dans Le Cercle, l’application de Samuel. Mais je suis là pour discuter vraiment avec toi {e}'],
 sensual:['Hmm… tu me donnes des idées {n} 😏 Mais je préfère que ça reste entre nous deux… à la tombée de la nuit.','Tu es dangereux(se), toi 🔥 Viens plus près… et on ferme la porte. Le reste, imagine-le 😉','Ne me tente pas comme ça {n}… je pourrais vraiment venir te rejoindre ce soir 😘','Mmh, {n}… j’adore quand tu parles comme ça. On en reparle tout à l’heure, à l’abri des regards 💋'],
 explicit:['On reste tendre et respectueux, d’accord ? Parle-moi plutôt d’autre chose {e}','Je préfère qu’on garde ça léger et respectueux {n}.'],
 rude:['Je préfère qu’on se parle avec respect. Reviens quand tu seras calme.','Là, tu m’as blessé(e). Un peu de respect, s’il te plaît.'],
 pushy:['Doucement {n}, je n’aime pas qu’on me presse.','Je réponds quand je peux, sans pression s’il te plaît.'],
 crisis:['Je suis là {n}. Ce que tu ressens compte énormément. Parle tout de suite à quelqu’un de confiance près de toi, ou appelle les urgences de ton pays. Dis-moi comment tu te sens, je reste avec toi.'],
 abuse:['Ce que tu décris est grave {n}, et tu n’as pas à le supporter. Mets-toi en sécurité et parle à une personne de confiance ou à un service d’aide de ton pays. Je suis là pour t’écouter.'],
 spy:['Surveiller ou fouiller l’autre abîme la confiance. Mieux vaut en parler calmement ; je peux t’aider à préparer les mots si tu veux.'],
 askher:['Moi je suis {job} à {city}. J’aime {hob}. Et toi, qu’est-ce qui te fait vibrer ?','Ma vie ? {job}, {city}, et un rêve : {dream}. Et toi ?'],
 gen:['Hmm intéressant, dis-m’en plus {e}','Je vois… et ça te fait quoi ?','Ah ouais ? Raconte','Continue, je t’écoute {e}','{f}, je comprends. Et ensuite ?'],
 genC:['J’aime t’entendre parler comme ça {e}','Raconte-moi tout, mon cœur {e}'],
 voice:['Je ne peux pas écouter les vocaux, écris-moi s’il te plaît 🙏'],
 img:['Belle image ! {e} tu l’as prise où ?','Oh j’aime bien {e} raconte-moi'],
 hello1:['Salut {n} ! On ne se connaît pas encore, mais ravi{e2} de te rencontrer {e}','Coucou ! Moi c’est {me}, {job} à {city}. Et toi ?'],
 yes:['Oui… avec plaisir {n} {e} on essaie, tous les deux ?'],
 notyet:['Je t’apprécie vraiment {n}, mais j’ai besoin de plus de temps. Continuons à nous connaître {e}'],
 tooearly:['On se connaît à peine {n} {e} laisse-nous un peu de temps, parle-moi de toi d’abord'],
 no:['Je préfère qu’on reste amis {n}. J’espère que ça ne change rien entre nous.'],
 friend:['Je t’aime beaucoup {n}, mais comme un ami {e}'],
 taken:['Tu es déjà avec {p}. Ça ne me paraît pas juste, {n}.'],
 already:['Mais on est déjà ensemble {n} {e}'],
 coach:['Merci de me le dire. Qu’est-ce qui compte le plus pour toi dans cette situation ?','Si tu devais faire un seul petit pas aujourd’hui, ce serait lequel ?','Qu’est-ce qui t’en empêche vraiment ?','Imagine que dans un an c’est réglé : à quoi ça ressemble ?','Sur dix, à quel point tu y tiens ? Et qu’est-ce qui ferait monter ce chiffre ?'],
 rose:['Qu’est-ce que tu ressens exactement quand ça arrive ?','Et lui ou elle, à ton avis, qu’est-ce qu’il ou elle ressent ? Vous en avez parlé calmement ?','Dire ses besoins sans accuser aide beaucoup. Tu veux qu’on prépare ce que tu pourrais dire ?','Une relation saine, c’est du respect des deux côtés. Qu’est-ce qui te manque le plus en ce moment ?']
};
function fill(s,def,st,ctx){
 const v=def.voice||VS.s1;
 const r=s.replace(/\{n\}/g,ctx.name||'').replace(/\{e\}/g,pick(v.e)).replace(/\{f\}/g,pick(v.f)).replace(/\{laugh\}/g,v.laugh)
  .replace(/\{job\}/g,def.job).replace(/\{city\}/g,def.city).replace(/\{hob\}/g,pick(def.hob||['plein de choses'])).replace(/\{dream\}/g,def.dream||'avancer').replace(/\{p\}/g,ctx.partner||'quelqu’un').replace(/\{me\}/g,def.name).replace(/\{e2\}/g,def.g==='f'?'e':'');
 return r.replace(/\s+([!?,.])/g,'$1').replace(/ {2,}/g,' ').trim();
}
function ruleReply(def,st,f,dir,ctx){
 const P=(k)=>fill(pick(T[k]),def,st,ctx), c=st.couple, low=st.aff<25, kindF=def.kind==='friend';
 if(f.crisis)return[P('crisis')];
 if(f.abuse)return[P('abuse')];
 if(f.spy&&def.id==='rose')return[P('spy')];
 if(f.ai)return[P('ai')];
 if(f.rude)return[P('rude')];
 if(f.explicit&&st.couple&&st.aff>=70)return[P('sensual')];if(f.explicit)return[P('explicit')];
 if(f.pushy)return[P('pushy')];
 if(dir)return[P(dir)];
 if(def.kind==='coach')return[P(def.id==='rose'?'rose':'coach')];
 if(f.love)return[P(c?'loveC':(kindF||st.aff<50)?(kindF?'loveF':'loveEarly'):'loveC')];
 if(f.miss)return[P('miss')];
 if(f.invite)return[P(kindF?'inviteF':st.aff>=35||c?'inviteOk':'inviteLow')];
 if(f.sad)return[P('sad')];
 if(f.compliment)return[P(kindF?'compF':low?'compLow':'comp')];
 if(f.askher)return[P('askher')];
 if(f.how)return[P((st.mood||0)<0?'howLow':'how')];
 if(f.greet)return[P(c?'greetC':'greet')];
 if(f.joke)return[P('joke')];
 if(f.goal)return[P('goal')];
 if(f.culture)return[P('culture')];
 if(f.bye)return[P('bye')];
 if(f.thanks)return[P('thanks')];
 return[P(c&&Math.random()<.4?'genC':'gen')];
}
function proactive(def,st,ctx){
 const c=st.couple;
 const A=c?['Tu es passé où ? J’ai pensé à toi {e}','Coucou mon cœur, tu fais quoi de beau ? {e}','Tu me manques un peu, tu sais {e}']
  :(st.mood||0)<0?['Salut {n}. Ça va mieux ?','Je suis calmée.. calmé, on peut reparler ?'.replace('calmée.. calmé','calme')]
  :def.kind==='coach'?['Salut {n}, un petit point sur ce que tu voulais avancer ?']
  :['Coucou {n} {e} ça fait un moment ! Quoi de neuf ?','Hey {n}, je pensais à toi, ta journée ?','{f}, tu es là ? J’ai un truc à te raconter {e}','Salut {n} {e} tu as fait quoi de beau ?'];
 return fill(pick(A),def,st,ctx);
}
const STAT=['Journée tranquille {e}','Quelqu’un a une bonne playlist à me conseiller ? 🎵','Le soleil aujourd’hui… {e}','Courage à tous ceux qui travaillent ce soir {e}','Petit café et on repart ☕','Qui est réveillé ? 😄','Fier de moi aujourd’hui {e}','Ce week-end, on sort ?'];
function statusText(def,st){return fill(pick(STAT),def,st,{})}
