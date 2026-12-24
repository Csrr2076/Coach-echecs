/* Paroles d'Octave : une phrase tirée ne revient pas avant que toute sa liste soit passée. */
const bags=store.get('coach.bags',{});
function bag(key,a){let left=(bags[key]||[]).filter(i=>i<a.length);if(!left.length){const lastI=bags['$'+key];left=a.map((_,i)=>i).filter(i=>a.length<2||i!==lastI)}
 const i=left.splice(Math.random()*left.length|0,1)[0];bags[key]=left;bags['$'+key]=i;store.set('coach.bags',bags);return a[i]}
const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(_,k)=>o[k]);
const say=(key,list,o={})=>{const s=fill(bag(key,list.split('|')),o);return/^[a-h]x?[a-h]?[1-8]/.test(s)?s:s[0].toUpperCase()+s.slice(1)};
const SAY=[{
 hello:"Bienvenue ! Prends ton temps, on apprend ensemble.|Allez, on joue ! Avant chaque coup, regarde ce que j'attaque.|Pas de pression : si tu te trompes, on reprend le coup.|Content de te revoir. Installe-toi, je sors les pièces.|On commence tranquille : centre, cavaliers, fous, roque.|Aujourd'hui, un seul objectif : ne laisse aucune pièce sans défense.|Respire, regarde tout l'échiquier, et vas-y.|J'ai préparé du thé. À toi l'honneur !",
 best:"Bravo, le meilleur coup !|Tu as trouvé ce que j'aurais joué !|Pile le bon coup !|Oh, bien joué !|Là, tu m'impressionnes.|C'est exactement l'idée.|Rien de mieux dans cette position.|Tu vois clair !|Mes moustaches en frémissent. Superbe.|Un coup de grand.|Oui, oui et oui !|Tu progresses, ça se voit.",
 good:"Très bon coup.|Oui, ça tient la route.|Joli, ta position reste saine.|Bonne idée.|C'est sain, j'aime bien.|Tu construis bien.|Voilà un coup utile.|Tranquille et efficace.|Tu es sur la bonne voie.|Ça me complique la vie, bravo.",
 ok:"Ça va, rien de grave.|C'est jouable, avec un peu mieux ailleurs.|On peut continuer comme ça.|Un petit coup d'attente ?|Pas le plus fort, mais ça passe.|Correct. Cherche toujours s'il y a plus actif.|Mmh, d'accord. Rien de cassé.|Tu restes dans la partie.",
 inacc:"Hmm, il y avait un coup plus fort.|Pas dramatique, mais tu me laisses un peu de place.|Petite imprécision, ça arrive.|Presque ! L'idée était à côté.|Je respire un peu mieux, là.|Tu pouvais m'embêter davantage.|Un détail t'a échappé.|Mouais, tu sais faire mieux que ça.",
 mist:"Aïe, attention à celui-là.|Oups. Regarde bien ce que je peux faire.|Ce coup me donne une vraie chance.|Oh, tu as oublié quelque chose.|Hé hé, merci… mais tu peux reprendre.|Ça sent le piège pour toi.|Avant de lâcher la pièce, regarde ma réponse.|Celui-là va te coûter un peu.",
 blun:"Oh non ! Tu peux reprendre ce coup, vas-y.|Stop, regarde encore l'échiquier.|Grosse gaffe, mais c'est comme ça qu'on apprend.|J'en ai lâché mon hareng !|Aïe aïe aïe. Reprends, je n'ai rien vu.|Là, tu m'offres un cadeau.|Ce coup fait mal. Trouve pourquoi avant de continuer.|Même les champions font ça. On reprend ?"},{
 hello:"On y va. Je ne te ferai pas trop de cadeaux.|À toi. Développe tes pièces et mets ton roi à l'abri.|Montre-moi un plan, pas juste des coups.|Je t'attends au tournant.|Une question avant chaque coup : qu'est-ce que je veux faire ?|Pas de coup au hasard aujourd'hui.|J'ai affûté mes défenses. Voyons les tiennes.|On joue pour de vrai cette fois.",
 best:"Exactement le coup qu'il fallait.|Je n'ai rien à redire.|Bien vu, c'est le premier choix.|Zut, j'espérais que tu le raterais.|Net et sans bavure.|Celui-là, je l'avais vu aussi.|Tu joues comme si tu lisais dans mes pensées.|Fort. Très fort.|C'est précis, ça.|Pas d'autre coup aussi bon.|Tu me forces à réfléchir.|Chapeau.",
 good:"Solide.|Tu gardes le fil.|C'est propre.|Ça me va, continue de mettre la pression.|Logique et utile.|Bon réflexe.|Ta position se tient.|Pas de faille là-dedans.|Un coup de joueur sérieux.|Je vais devoir faire attention.",
 ok:"Acceptable, mais un peu mou.|Ça passe. Tu avais plus actif.|Correct, sans m'inquiéter.|Quel est ton plan, là ?|Neutre. Je prends.|Ça ne perd rien, ça ne gagne rien.|Tu temporises.|Un coup pour voir ?",
 inacc:"Tu me rends la main.|Tu pouvais demander plus à ta position.|Un peu rapide, ce coup, non ?|Tu desserres l'étau.|L'idée est là, pas le bon moment.|Je m'attendais à plus gênant.|Merci pour le temps gagné.|Il manque un coup de calcul.",
 mist:"Tu as regardé ma réponse ?|Là, tu me facilites la vie.|Ce coup abîme ta position.|Tu viens d'ouvrir une porte.|Mauvaise case.|Je vais en profiter.|Tu as suivi ton idée en oubliant la mienne.|Ça ne tient pas, regarde bien.",
 blun:"Ça, je ne vais pas le laisser passer.|Ouh là. Tu m'offres la partie ?|Avant de lâcher la pièce, vérifie mes échecs et mes prises.|La partie vient de tourner.|Tu l'as jouée trop vite, celle-là.|Je n'en demandais pas tant.|Douloureux. Reprends et calcule.|Ça s'effondre d'un coup."},{
 hello:"Je joue sérieusement. Fais-en autant.|Chaque imprécision comptera.|Commence. Je t'observe.|Pas d'aide aujourd'hui.|Montre-moi ta meilleure version.|Le silence, s'il te plaît. On joue.|Je n'oublie aucune faute.|Voyons combien de coups tu tiens.",
 best:"Le coup juste.|Précis.|Rien à corriger.|Exact.|Tu as calculé. Bien.|C'était nécessaire, et tu l'as vu.|Bon niveau, ce coup.|Voilà de vrais échecs.|Je note.|Tu résistes.|Impeccable.|Je n'aurais pas joué autre chose.",
 good:"Convenable.|Cela tient.|Bon coup.|Sérieux.|Tu ne lâches rien.|C'est cohérent.|Admettons.|Tenable.|Correctement joué.|Pas de reproche.",
 ok:"Passif.|Tu te contentes de peu.|Jouable, sans plus.|Timide.|Sans ambition.|Un coup de remplissage.|Tu laisses passer ta chance.|J'attendais mieux.",
 inacc:"À ce niveau, ça se paie.|Tu relâches la pression sans raison.|Calcul incomplet.|Trop lent.|Le bon plan était ailleurs.|Première fissure.|Je prends l'avantage, merci.|Tu as vu le coup, pas la suite.",
 mist:"Erreur nette.|Tu n'as pas calculé ma réponse.|Voilà ce que j'attendais.|Ça ne passe pas contre moi.|Ta structure vient de céder.|Faute de calcul.|Je n'en demandais pas plus.|Un coup d'espoir, pas un coup d'échecs.",
 blun:"La partie bascule ici.|Impardonnable à ce niveau.|Tu as joué avant de regarder.|C'est terminé, ou presque.|Une seconde d'inattention suffit.|Revois ce moment après la partie.|Tu t'es battu toi-même.|Inutile d'aller plus loin sans comprendre ça."}];

/* ---------- pourquoi un coup est bon ou mauvais ---------- */
let told={},run=0,sawW=50;const fresh=()=>{told={};run=0;sawW=50};
const once=(k,s)=>told[k]?null:(told[k]=1,s);
function why(pre,m,post,after,bad){const me=m.color,opp=me==='w'?'b':'w',out=[];
 if(bad){const r=post?.[0],b=pre[0];
  if(r?.mate>0)return[r.mate===1?say('m1',"je peux te mater au prochain coup.|regarde ton roi : j'ai un mat en un.|un seul coup, et ton roi tombe."):say('mn',"je peux forcer le mat en {n}.|j'ai un mat en {n} coups, quoi que tu fasses.",{n:r.mate})];
  if(b?.mate>0)out.push(b.mate===1?say('tm1',"tu avais un mat en un coup !|mat en un, et tu es passé à côté !"):say('tmn',"tu avais un mat forcé en {n}.|il y avait un mat en {n} pour toi.",{n:b.mate}));
  if(r){const g=new Chess(m.after);let x;try{x=g.move(uci(r.pv[0]))}catch{}
   const s=swing(m.after,r.pv,me);
   if(x?.captured&&s.d<0){const o={c:un(x.captured,'ton'),s:x.to,p:un(x.piece,'mon'),l:PN[x.captured][1]?'la':'le'};out.push(after.attackers(x.to,me).length?say('cap',"je peux prendre {c} en {s} avec {p}.|{p} vise {c} en {s}, et l'échange est bon pour moi.|compte bien les défenseurs en {s} : {c} ne tient pas.",o):say('hang',"je peux prendre {c} en {s} avec {p}, et rien ne {l} défend.|{c} en {s} est sans défense, et {p} l'a vu.|{p} n'a plus qu'à cueillir {c} en {s}.|qui protège {c} en {s} ? Personne, et {p} attend.",o))}
   else if(s.d<=-2)out.push(say('line',"après {l}, tu perds du matériel.|la suite {l} te coûte du matériel.",{l:s.sans.slice(0,3).join(', ')}));
   else if(!out.length&&b){const s2=swing(m.before,b.pv,me);let y;try{y=new Chess(m.before).move(uci(b.pv[0]))}catch{}
    if(s2.d>=2&&y)out.push(y.captured?say('miss',"tu pouvais prendre {c} en {s}.|{c} en {s} était à toi.|tu as laissé filer {c} en {s}.",{c:un(y.captured,'mon'),s:y.to}):say('miss2',"tu avais un coup qui gagnait du matériel.|une petite combinaison gagnait du matériel ici."));
    else if(x&&g.isCheck())out.push(say('ini',"ma réponse {x} te met échec et je prends l'initiative.|après {x}, ton roi est en échec et c'est moi qui mène.",{x:fr(x.san)}));
    else if(y&&/^O/.test(y.san))out.push(say('oo',"roquer était plus urgent.|ton roi voulait roquer.|mets ton roi à l'abri d'abord."));
    else if(y)out.push(say('look',"regarde plutôt {p} en {s}.|{p} en {s} avait mieux à faire.|l'idée était du côté de {p} en {s}.|{p} en {s} s'ennuyait, il fallait y penser.|cherche un coup avec {p} en {s}.",{p:un(y.piece,'ton'),s:y.from}))}}
  return out.slice(0,2)}
 const g=after;
 if(/^O/.test(m.san))out.push(say('castle',"ton roi est à l'abri et ta tour entre en jeu.|roi en sécurité, tour au travail.|roque fait : tu peux penser à attaquer."));
 else if(m.captured)out.push(g.attackers(m.to,opp).length?say('trade',"tu prends {c}, je peux reprendre en {s}.|{c} s'en va, mais je peux reprendre.|on échange en {s}.",{c:un(m.captured,'mon'),s:m.to}):say('free',"{c} de gagné, et je ne peux pas reprendre.|{c} gratuit pour toi !|tu gagnes {c}, rien à payer.",{c:un(m.captured)}).replace(/^(Une .*) gratuit /,'$1 gratuite ').replace(/^(Une .*) de gagné/,'$1 de gagnée'));
 if(pre.length>1&&pre[0].pv[0]===m.lan&&win(pre[0].cp)-win(pre[1].cp)>15)out.push(say('only',"c'était le seul bon coup ici.|tout le reste perdait du terrain.|un seul coup marchait, tu l'as trouvé."));
 const hit=[];for(const row of g.board())for(const p of row)if(p&&p.color===opp&&g.attackers(p.square,me).includes(m.to)&&(VAL[p.type]>VAL[m.piece]||(p.type!=='p'&&!g.attackers(p.square,opp).length)))hit.push(p);
 if(hit.length>1&&!g.attackers(m.to,opp).length){out.push(say('fork',"fourchette ! Tu attaques {a} en même temps.|deux cibles d'un coup : {a}. C'est une fourchette.",{a:hit.slice(0,2).map(p=>un(p.type,'mon')).join(' et ')}));return out.slice(-2)}
 if(!out.length){const t=hit.filter(p=>p.type!=='k').sort((a,b)=>VAL[b.type]-VAL[a.type])[0];
  if(t)out.push(say('att',"tu attaques {c} en {s}.|{c} en {s} est sous pression.|je dois m'occuper de {c} en {s}.|{c} en {s} se sent visé.",{c:un(t.type,'mon'),s:t.square}).replace(/^(Ma .*) visé/,'$1 visée'));
  else{const tip=idea(m,g,me,opp);if(tip)out.push(tip)}}
 return out.slice(0,2)}
// Conseils de position : chacun est vérifié sur l'échiquier et dit une seule fois par partie
function idea(m,g,me,opp){const ply=(g.moveNumber()-1)*2+(g.turn()==='b'?1:0),b=g.board().flat().filter(Boolean),mine=b.filter(p=>p.color===me),home=me==='w'?'1':'8',cr=g.getCastlingRights(me),k=g.findPiece({type:'k',color:me})[0],file=s=>b.filter(p=>p.type==='p'&&p.square[0]===s[0]),big=b.filter(p=>'qr'.includes(p.type)).length,d=mat(g,me);
 const minors=mine.filter(p=>'nb'.includes(p.type)&&p.square[1]===home).length,c=[];
 if(m.piece==='q'&&ply<10)c.push(once('q',"Ta dame sort tôt : je pourrai gagner du temps en l'attaquant."));
 if('nb'.includes(m.piece)&&m.from[1]===home&&ply<24)c.push(say('dev'+m.piece,m.piece==='n'?"ton cavalier entre en jeu.|un cavalier de plus au travail.|c'est ça, développer.":"ton fou prend sa diagonale.|un fou sorti, un de moins à la maison.|ta pièce respire enfin."));
 if(m.piece==='n'&&'ah'.includes(m.to[0]))c.push(once('rim',"Au bord, un cavalier contrôle deux fois moins de cases."));
 if(m.piece==='p'&&/^[de][45]$/.test(m.to)&&ply<16)c.push(once('mid'+m.to[0],m.to[0]==='e'?"Tu prends de la place au centre.":"Ton pion d tient des cases centrales."));
 if(m.piece==='r'&&!file(m.to).length)c.push(once('open'+m.to[0],"Colonne ouverte : ta tour voit jusqu'au bout."));
 if(m.piece==='p'&&m.san.length<4){const r=+m.to[1],ahead=b.some(p=>p.type==='p'&&p.color===opp&&Math.abs(p.square.charCodeAt(0)-m.to.charCodeAt(0))<2&&(me==='w'?+p.square[1]>r:+p.square[1]<r));if(!ahead)c.push(once('pass'+m.to[0],"Plus aucun de mes pions ne peut arrêter celui-là : c'est un pion passé."))}
 if(ply>14&&k[0]==='e'&&(cr.k||cr.q))c.push(once('king',"Ton roi est encore au centre, pense à roquer."));
 if(ply>12&&minors>=2)c.push(once('home',`Il te reste ${minors} cavaliers ou fous à la maison. Sors-les.`));
 if(big===0)c.push(once('kend',"Plus de dames ni de tours : ton roi devient une pièce d'attaque."));
 if(d>=3)c.push(once('up',"Tu as plus de matériel : échange les pièces, garde les pions."));
 if(d<=-3)c.push(once('down',"Tu as moins de matériel : évite les échanges et complique le jeu."));
 return c.find(Boolean)||null}
// Ce que raconte la partie : séries de bons coups et retournements
function story(cls,a){let s=null;run=['best','good'].includes(cls)?run+1:0;
 if(run===4)s=once('r4',"Quatre bons coups de suite, tu es dedans.");else if(run===8)s=once('r8',"Huit bons coups d'affilée. Je commence à transpirer.");
 if(!s&&sawW<40&&a>=52)s=once('back',"Et te revoilà dans la partie !");if(!s&&a>=78)s=once('win',"Tu as nettement l'avantage maintenant.");
 sawW=Math.min(sawW,a);return s}
function comment(cls,facts,extra){const t=L().tone,open=say(cls+t,SAY[t][cls]);
 // quand il y a du concret à dire sur un bon coup, il va parfois droit au but
 if(['good','ok'].includes(cls)&&facts.length&&Math.random()<.45)return[...facts,extra].filter(Boolean).slice(0,2).join(' ');return[open,...facts,extra].filter(Boolean).slice(0,3).join(' ')}

/* ---------- ce que joue Octave ---------- */
function mySay(m,g,me){const o={s:m.to,x:fr(m.san).replace(/^O-O-O/,'grand roque').replace(/^O-O/,'petit roque'),p:un(m.piece,'mon'),c:m.captured?un(m.captured,'ton'):''},opp=m.color;
 if(/^O/.test(m.san))return say('b_oo',"je mets mon roi à l'abri ({x}).|{x} : je dors mieux comme ça.|roi au chaud ({x}).",o);
 if(m.promotion)return say('b_pr',"mon pion devient {q} !|promotion ! Me voilà avec {q} de plus.",{q:un(m.promotion)});
 if(m.captured)return say('b_cap',"je prends {c} en {s}.|{p} croque {c} en {s}.|merci pour {c} ({x}).|{c} en {s}, c'est pour moi.|je capture en {s} ({x}).",o);
 let t=null;for(const p of g.board().flat())if(p&&p.color===me&&p.type!=='k'&&VAL[p.type]>VAL[m.piece]&&g.attackers(p.square,opp).includes(m.to)&&(!t||VAL[p.type]>VAL[t.type]))t=p;
 if(t)return say('b_att',"{x} : j'attaque {c} en {t}.|{p} vient taquiner {c} en {t} ({x}).|que fait {c} en {t} ? Je l'attaque ({x}).",{...o,c:un(t.type,'ton'),t:t.square});
 if('nb'.includes(m.piece)&&'18'.includes(m.from[1]))return say('b_dev',"je sors {p} en {s}.|{p} s'installe en {s}.|{x}, je me développe.|{p} prend l'air en {s}.",o);
 if(m.piece==='p')return say('b_p',"je pousse en {s}.|{x}, un petit pas.|un pion avance en {s}.|je prends un peu d'espace ({x}).|{x}. À toi.",o);
 if(m.piece==='k')return say('b_k',"mon roi se décale en {s}.|{x}, mon roi marche.|je bouge mon roi ({x}).",o);
 return say('b_x',"{p} va en {s}.|je joue {x}.|{x}. Qu'est-ce que ça prépare ?|{p} se place en {s}.|{x}, à toi de jouer.",o)}

/* ---------- échec : qui attaque, et comment s'en sortir ---------- */
function checkInfo(g){const c=g.turn(),opp=c==='w'?'b':'w',k=g.findPiece({type:'k',color:c})[0],by=g.attackers(k,opp),mv=g.moves({verbose:true}),take=mv.some(m=>by.includes(m.to)&&m.captured&&m.piece!=='k'||m.piece==='k'&&by.includes(m.to)),run=mv.some(m=>m.piece==='k'&&!by.includes(m.to)),block=mv.some(m=>m.piece!=='k'&&!by.includes(m.to)&&!m.flags.includes('e'));return{c,opp,k,by,run,take,block}}
function checkSay(g){const i=checkInfo(g),p=un(g.get(i.by[0]).type,'mon'),w=[];if(i.run)w.push('bouger ton roi');if(i.block)w.push('mettre une pièce entre les deux');if(i.take)w.push(PN[g.get(i.by[0]).type][1]?'prendre ma '+PN[g.get(i.by[0]).type][0]:'prendre mon '+PN[g.get(i.by[0]).type][0]);
 const how=w.length>1?w.slice(0,-1).join(', ')+' ou '+w.at(-1):w[0];
 return(i.by.length>1?'Deux pièces attaquent ton roi à la fois. ':say('chk',"{p} attaque ton roi depuis {s}.|ton roi est attaqué par {p} en {s}.",{p,s:i.by[0]})+' ')+(L().tone===2?'':w.length===1?`Une seule solution : ${how}.`:`Tu peux ${how}.`)}
// Cases autour du roi maté : bloquées par ses pièces, ou contrôlées
function mateInfo(g){const i=checkInfo(g),h=new Chess(g.fen()),x=i.k.charCodeAt(0),y=+i.k[1],own=[],hit=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const s=String.fromCharCode(x+a)+(y+b);if(!/^[a-h][1-8]$/.test(s))continue;const p=g.get(s);if(p&&p.color===i.c)own.push(s);else hit.push(s)}return{...i,own,hit}}
function mateSay(g,mine){const i=mateInfo(g),t=g.get(i.by[0]).type,who=un(t,mine?'ton':'mon');
 return`${who[0].toUpperCase()+who.slice(1)} attaque ${mine?'mon':'ton'} roi depuis ${i.by[0]}. ${i.hit.length?`Croix rouges : ${mine?'tu contrôles':'je contrôle'} ces cases. `:''}${i.own.length?`Le reste est bouché par ${mine?'mes':'tes'} pièces. `:''}Ni fuite, ni prise, ni blocage : c'est mat.`}
