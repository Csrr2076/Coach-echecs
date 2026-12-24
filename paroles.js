/* Paroles d'Octave. Pendant la partie il réagit au coup, sans dire quoi jouer. Les explications sont dans le bilan. */
const bags=store.get('coach.bags',{});
function bag(key,a){let left=(bags[key]||[]).filter(i=>i<a.length);if(!left.length){const lastI=bags['$'+key];left=a.map((_,i)=>i).filter(i=>a.length<2||i!==lastI)}
 const i=left.splice(Math.random()*left.length|0,1)[0];bags[key]=left;bags['$'+key]=i;store.set('coach.bags',bags);return a[i]}
const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(_,k)=>o[k]);
const say=(key,list,o={})=>{const s=fill(bag(key,list.split('|')),o);return/^[a-h]x?[a-h]?[1-8]/.test(s)?s:s[0].toUpperCase()+s.slice(1)};
const HEAD={bril:'{x}, brillant !',great:'{x}, super coup !',best:'{x}, meilleur coup !',exc:'{x} est excellent',good:'{x} est un bon coup',ok:'{x} est jouable',forced:'{x} était forcé',book:'{x}, coup de théorie',inacc:'{x} est imprécis',mist:'{x} est une erreur',miss:'{x}, occasion manquée',blun:'{x} est une gaffe'};
const ALL={
 bril:"Un sacrifice, et il est bon ! Je suis sans voix.|Tu donnes une pièce et tu gagnes la partie. Quel culot !|Je ne l'avais pas vu venir. Magnifique.|Ça, c'est un coup à encadrer.|Mes moustaches se sont dressées toutes seules.|Respect. Vraiment.",
 great:"Le seul coup qui marchait, et tu l'as trouvé.|Tout le reste te coûtait cher.|Tu avais une seule porte de sortie. Bien vu.|Précis, au moment où il le fallait.|C'était facile à rater, celui-là.|Un coup décisif.",
 miss:"Je t'avais laissé une chance, elle est passée.|Il y avait bien mieux à prendre ici.|Ouf. J'ai eu chaud.|Tu étais tout près de quelque chose de grand.|Mon coup d'avant méritait une punition.|Tu me laisses filer.",
 book:"On suit les livres.|Joué des milliers de fois avant toi.|Une ouverture solide.|Classique.|Les maîtres jouent ça aussi.|Tu connais tes débuts.",
 forced:"Pas le choix.|Un seul coup légal, facile.|Obligé.|Celui-là ne compte pas !",
 ok:"Position difficile, mais tu t'accroches.|Tu résistes, c'est bien.|Je dois encore conclure.|Tant que ton roi tient, rien n'est fini.|Tu me fais travailler.|Je ne crie pas victoire tout de suite."};
const SAY=[{
 hello:"Bienvenue ! Prends ton temps.|Allez, on joue !|Content de te revoir. J'ai sorti les pièces.|Respire, et vas-y.|J'ai préparé du thé. À toi l'honneur !|Montre-moi ce que tu as appris.",
 best:"Je n'aurais pas fait mieux.|Là, tu m'impressionnes.|Oui, oui et oui !|Tu vois clair !|Un coup de grand.|Tu progresses, ça se voit.|Quel œil !|Pile dedans.|J'adore.|Continue comme ça !",
 exc:"Très joli.|Oh, bien joué !|Ça, c'est solide.|Presque parfait.|Tu es bien parti.|Ça me complique la vie.|Belle idée.|Tu gardes la main.",
 good:"Ça tient la route.|Un coup utile.|Tranquille et sain.|Bonne idée.|Ta position reste saine.|J'aime bien.|On continue.|Rien à craindre.",
 inacc:"Hmm. Il y avait un peu mieux.|Presque !|Pas grave, mais je respire mieux.|Un détail t'a échappé.|Tu pouvais m'embêter davantage.|Petite hésitation ?|Ça arrive.|L'idée était à côté.",
 mist:"Aïe.|Oups. Qu'est-ce qui a changé sur l'échiquier ?|Tu as oublié quelque chose.|Hé hé, merci !|Celui-là va te coûter un peu.|Hmm, tu es sûr de toi ?|Je me frotte les nageoires.|Ça sent le roussi.",
 blun:"Oh non !|J'en ai lâché mon hareng !|Aïe aïe aïe.|Tu m'offres un cadeau, là.|Ça fait mal.|Même les champions font ça.|Tu veux le reprendre ? Je n'ai rien vu.|Ouille. Regarde bien l'échiquier."},{
 hello:"On y va. Pas de cadeaux.|À toi. Montre-moi un plan.|Je t'attends au tournant.|J'ai affûté mes défenses.|On joue pour de vrai cette fois.|Voyons ce que tu vaux aujourd'hui.",
 best:"Zut, j'espérais que tu le raterais.|Rien à redire.|Net et sans bavure.|Tu lis dans mes pensées ?|Fort. Très fort.|Tu me forces à réfléchir.|Chapeau.|Je l'avais vu aussi.|C'est précis, ça.|Bon, d'accord. Bien joué.",
 exc:"Propre.|Bon réflexe.|Je vais devoir faire attention.|Ça, ça me gêne.|Un coup de joueur sérieux.|Pas mal du tout.|Tu tiens le rythme.|Bien senti.",
 good:"Solide.|Logique.|Tu gardes le fil.|Ta position se tient.|Je prends note.|Ça se joue.|Utile.|Continue.",
 inacc:"Tu me rends la main.|Un peu rapide, non ?|Tu desserres l'étau.|Je m'attendais à plus gênant.|Merci pour le temps gagné.|Mouais.|Pas ton meilleur.|Tu temporises.",
 mist:"Tu avais regardé ma réponse ?|Tu viens d'ouvrir une porte.|Là, tu me facilites la vie.|Tu as suivi ton idée en oubliant la mienne.|Hmm. Je ne dis rien.|Intéressant… pour moi.|Ça ne tient pas.|Je vais en profiter.",
 blun:"Je n'en demandais pas tant.|Ouh là. Tu m'offres la partie ?|Trop vite, celui-là.|La partie vient de tourner.|Douloureux.|Tu es sûr ? Vraiment sûr ?|Ça s'effondre d'un coup.|Merci beaucoup !"},{
 hello:"Je joue sérieusement. Fais-en autant.|Commence. Je t'observe.|Voyons combien de coups tu tiens.|Je n'oublie aucune faute.|Le silence, s'il te plaît.|Montre-moi ta meilleure version.",
 best:"Exact.|Tu as calculé. Bien.|Voilà de vrais échecs.|Je note.|Impeccable.|Tu résistes.|Rien à corriger.|Hmm. Pas mal.|Bon niveau.|Respectable.",
 exc:"Sérieux.|Tu ne lâches rien.|Cohérent.|Bien.|Je m'y attendais.|Tenace.|Ça me va.|Soit.",
 good:"Convenable.|Cela tient.|Admettons.|Tenable.|Sans plus.|Prudent.|Correct.|Continue.",
 inacc:"À ce niveau, ça se paie.|Trop lent.|Première fissure.|Calcul incomplet.|Je prends l'avantage.|Décevant.|Timide.|Tu relâches la pression.",
 mist:"Voilà ce que j'attendais.|Ça ne passe pas contre moi.|Faute de calcul.|Un coup d'espoir.|Ta position vient de céder.|Je n'en demandais pas plus.|Tu le sentais venir ?|Net. Pour moi.",
 blun:"La partie bascule ici.|Impardonnable.|C'est terminé, ou presque.|Une seconde d'inattention suffit.|Tu t'es battu toi-même.|Silence dans la salle.|Tu as joué avant de regarder.|Dommage."}];
let run=0;const fresh=()=>{run=0};
/* Ce que ton coup vient de faire : un constat, jamais un conseil */
function describe(m,g,me){const opp=me==='w'?'b':'w',home=me==='w'?'1':'8',b=g.board().flat().filter(Boolean);
 if(/^O/.test(m.san))return say('castle',"ton roi est à l'abri.|roi en sécurité, tour au travail.|voilà un roi bien au chaud.");
 if(m.promotion)return say('prom',"une nouvelle dame, rien que ça !|ton pion a fait un sacré voyage.");
 const hit=b.filter(p=>p.color===opp&&g.attackers(p.square,me).includes(m.to)&&(VAL[p.type]>VAL[m.piece]||(p.type!=='p'&&!g.attackers(p.square,opp).length)));
 if(hit.length>1&&!g.attackers(m.to,opp).length)return say('fork',"une fourchette ! Je ne peux pas tout sauver.|deux cibles d'un coup. Aïe.");
 if(m.captured&&!g.attackers(m.to,opp).length)return say('free',"{c} disparaît…|tu prends {c} gratuitement.|adieu, {c}…",{c:un(m.captured,'mon')});
 if(m.captured)return say('trade',"on échange.|tu veux simplifier ?|un pour un ?");
 if(g.isCheck())return say('gchk',"mon roi doit bouger ou se couvrir.|tu ne me laisses pas respirer.|échec, d'accord.");
 const t=hit.filter(p=>p.type!=='k').sort((x,y)=>VAL[y.type]-VAL[x.type])[0];if(t)return say('att',"tu attaques {c}.|{c} ne se sent plus en sécurité.|tu en veux à {c} ?",{c:un(t.type,'mon')});
 if('nb'.includes(m.piece)&&m.from[1]===home&&g.moveNumber()<13)return say('dev'+m.piece,m.piece==='n'?"ton cavalier entre en jeu.|un cavalier de plus au travail.":"ton fou prend sa diagonale.|un fou sorti de la maison.");
 if(m.piece==='p'&&/^[de][45]$/.test(m.to)&&g.moveNumber()<8)return say('mid',"tu prends le centre.|le centre est à toi.|un pion au centre, bien.");
 if(m.piece==='r'&&!b.some(p=>p.type==='p'&&p.square[0]===m.to[0]))return say('open',"ta tour a trouvé une colonne ouverte.|cette tour voit loin.");
 return null}
/* Une seule phrase par coup */
function react(cls,m,g,me){run=['bril','great','best','exc'].includes(cls)?run+1:['good','book','forced'].includes(cls)?run:0;
 if(run===5||run===10)return run===5?say('r5',"cinq beaux coups de suite !|tu es lancé, cinq de suite."):say('r10',"dix de suite. Je transpire.|dix beaux coups ! Qui es-tu ?");
 const F=!fin&&FOES[foeId];if(F?.good&&cls!=='forced'&&Math.random()<.75){const k=['bril','great'].includes(cls)?'top':cls==='inacc'?'bad':['mist','miss','blun'].includes(cls)?'awful':'good';return say(k+'_'+foeId,F[k])}
 if(ALL[cls])return say(cls,ALL[cls]);const t=L().tone;
 if(['best','exc','good'].includes(cls)&&Math.random()<.6){const d=describe(m,g,me);if(d)return d}return say(cls+t,SAY[t][cls]||SAY[t].good)}

/* ---------- bilan : pourquoi le coup était mauvais ---------- */
function why(pre,m,post,after){const me=m.color,out=[],r=post?.[0],b=pre[0];
 if(r?.mate>0)return[r.mate===1?'Je pouvais te mater au coup suivant.':`Je pouvais forcer le mat en ${r.mate}.`];
 if(b?.mate>0)out.push(b.mate===1?'Tu avais un mat en un coup.':`Tu avais un mat forcé en ${b.mate}.`);
 if(r){const g=new Chess(m.after);let x,y;try{x=g.move(uci(r.pv[0]))}catch{}try{y=new Chess(m.before).move(uci(b.pv[0]))}catch{}const s=swing(m.after,r.pv,me),s2=b?swing(m.before,b.pv,me):{d:0};
  if(x?.captured&&s.d<0)out.push(`${un(x.captured,'ton')} en ${x.to} était en prise${after.attackers(x.to,me).length?'':' et sans défense'}.`.replace(/^t/,'T'));
  else if(s.d<=-2)out.push(`La suite ${s.sans.slice(0,3).join(', ')} te coûtait du matériel.`);
  else if(!out.length&&s2.d>=2&&y)out.push(y.captured?`Tu pouvais gagner ${un(y.captured,'mon')} en ${y.to}.`:'Tu avais une combinaison qui gagnait du matériel.');
  else if(!out.length&&x&&g.isCheck())out.push(`Ma réponse ${fr(x.san)} te mettait sous pression.`);
  else if(!out.length)out.push(/^O/.test(y?.san||'')?'Mettre ton roi à l\'abri était plus urgent.':'Une autre pièce, ou une autre case, donnait une bien meilleure position.')}
 return out.slice(0,2)}
/* Premier indice : une idée, sans montrer la pièce */
function nudge(u,fen){const g=new Chess(fen),m=g.move(uci(u));if(g.isCheckmate())return'La partie peut finir tout de suite.';if(/^O/.test(m.san))return'Pense à la sécurité de ton roi.';if(m.captured)return'Regarde tout ce que tu peux prendre.';if(g.isCheck())return'Fais la liste de tes échecs.';
 const opp=g.turn();if(g.attackers(m.from,opp).length)return'Une de tes pièces est visée.';if('nb'.includes(m.piece)&&m.from[1]===(opp==='b'?'1':'8'))return'Une pièce dort encore à la maison.';if(m.piece==='p')return'Un pion peut changer la position.';return'Quelle est ta pièce la moins utile ?'}

/* ---------- échec et mat ---------- */
function checkInfo(g){const c=g.turn(),opp=c==='w'?'b':'w',k=g.findPiece({type:'k',color:c})[0];return{c,opp,k,by:g.attackers(k,opp)}}
function checkSay(g){const i=checkInfo(g);return i.by.length>1?'Deux pièces visent ton roi à la fois !':say('chk',"{p} vise ton roi.|ton roi est attaqué par {p}.|attention, {p} regarde ton roi droit dans les yeux.",{p:un(g.get(i.by[0]).type,'mon')})}
// Cases autour du roi maté : bloquées par ses pièces, ou contrôlées
function mateInfo(g){const i=checkInfo(g),h=new Chess(g.fen()),x=i.k.charCodeAt(0),y=+i.k[1],own=[],hit=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const s=String.fromCharCode(x+a)+(y+b);if(!/^[a-h][1-8]$/.test(s))continue;const p=g.get(s);if(p&&p.color===i.c)own.push(s);else hit.push(s)}return{...i,own,hit}}
function mateSay(g,mine){const i=mateInfo(g),t=g.get(i.by[0]).type,who=un(t,mine?'ton':'mon');
 return`${who[0].toUpperCase()+who.slice(1)} attaque ${mine?'mon':'ton'} roi depuis ${i.by[0]}. ${i.hit.length?`Croix rouges : ${mine?'tu contrôles':'je contrôle'} ces cases. `:''}${i.own.length?`Le reste est bouché par ${mine?'mes':'tes'} pièces. `:''}Ni fuite, ni prise, ni blocage : c'est mat.`}
