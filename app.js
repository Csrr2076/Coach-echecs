/* App : onglets, partie, bilan, problèmes, finales, progrès. */
const TABS=['setup','puzzles','finals','progress'],PANELS=['setup','game','end','puzzles','solve','finals'];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let G=null,rec=[],lvl=0,me='w',gen=0,mode='setup',busy=false,pre=null,color='w',look=null,fin=null,endAt=-1;
function hatTone(){return LV[mode==='game'||mode==='end'?lvl:+$('level').value||0].tone}
const L=()=>LV[lvl],S=()=>SAY[L().tone];

/* ---------- décor : un hublot derrière Octave ---------- */
{const f0=face;face=m=>{if(m===mood)return;f0(m);const g=$('face').innerHTML;$('face').innerHTML=`<circle cx="56" cy="56" r="62" fill="#c98a1c"/><circle cx="56" cy="56" r="55" fill="#123f56"/><circle cx="92" cy="26" r="8" fill="#fff3e6"/><path d="M14 22h.1M28 10h.1M10 44h.1M103 48h.1M70 8h.1" stroke="#fff3e6" stroke-width="3" stroke-linecap="round"/><path d="M1 62q9-7 18 0t18 0 18 0 18 0 18 0 20 0A55 55 0 011 62Z" fill="#0f6a72"/><path d="M4 76q9-6 18 0t18 0 18 0 18 0 18 0 12-1A55 55 0 014 76Z" fill="#1b8f92"/><g id="oct" style="transform-origin:56px 128px">${g}</g>`}}

/* ---------- données de progression ---------- */
let P={t:0,r:900,n:0,ok:0,hist:[],seen:[],fail:[],th:{},days:{},best:0,games:[],fin:{},...store.get('coach.prog',{})},pdoc=null,ptimer;
function keep(){P.t=Date.now();P.seen=P.seen.slice(-600);P.hist=P.hist.slice(-200);P.games=P.games.slice(-40);P.fail=P.fail.slice(-60);const k=Object.keys(P.days).sort();k.slice(0,-120).forEach(d=>delete P.days[d]);
 store.set('coach.prog',P);clearTimeout(ptimer);ptimer=setTimeout(()=>pdoc?.set(JSON.parse(JSON.stringify(P))).catch(()=>{}),1500)}
const day=()=>P.days[today()]??={p:0,g:0,e:0};
function streak(){let n=0;const d=new Date(),k=()=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!P.days[k()])d.setDate(d.getDate()-1);while(P.days[k()]){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- navigation ---------- */
function show(m){mode=m;for(const i of PANELS)$(i).hidden=!(i===m||(m==='end'&&i==='game'));$('progress').hidden=m!=='progress';$('stage').hidden=m==='progress';B.hidden=m==='puzzles'||m==='finals';if(m==='solve'||m==='game')scrollTo(0,0);$('tools').hidden=m==='end';
 const t={game:fin?'finals':'setup',end:'setup',solve:'puzzles'}[m]||m;document.querySelectorAll('nav button').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 $('bar').hidden=!opt.bar||!['game','end','setup'].includes(m);badge();mood='';count()}
function reset(){gen++;engine.clear();look=null;busy=false;clearInterval(rtick);sel=arrow=threat=null;hintSq=cross=[];$('over')?.remove();$('flash')?.remove();canMove=()=>false}
function tab(t){reset();fin=null;flip=false;squares();draw(new Chess(START),null);bar(50);show(t);scrollTo(0,0);
 if(t==='setup'){$('resume').hidden=!store.get('coach.game');tell(store.get('coach.game')?'Ta partie est gardée, tu peux la reprendre.':'Choisis ton niveau, et montre-moi ce que tu sais faire.','happy',null,true)}
 if(t==='puzzles'){tell(P.n?'Un problème, un seul bon coup. Calcule tout avant de toucher une pièce.':"Commence par quelques problèmes : j'ajuste la difficulté à ton niveau tout seul.",'happy',null,true);load()}
 if(t==='finals'){finals();tell("Joue ces positions contre moi, à pleine force. C'est là que les parties se gagnent.",'stern',null,true)}
 if(t==='progress')progress()}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.t)};
const bar=w=>{$('bar').firstElementChild.style.width=(flip?100-w:w)+'%'};
const SIGN={best:'!',good:'✓',ok:'·',inacc:'?!',mist:'?',blun:'??'};
function badge(sq,cls){$('badge')?.remove();if(!sq)return;const d=document.createElement('div'),[x,y]=xy(sq);d.id='badge';d.textContent=SIGN[cls];d.style.cssText=`background:${CLS[cls][1]};left:${Math.min(97,(x+1)*12.5)}%;top:${Math.max(2.5,y*12.5)}%`;if(cls==='inacc'||cls==='blun')d.style.fontSize='13px';B.append(d)}

/* ---------- partie ---------- */
const save=()=>{if(!fin)store.set('coach.game',G&&!G.isGameOver()&&G.history().length?{pgn:G.pgn(),rec,lvl,me}:null)};
const last=()=>G.history({verbose:true}).at(-1)||null;
function prepare(){pre=engine.go(G.fen(),{mpv:3,ms:900,depth:14})}
function start(g,f){reset();fin=f||null;G=new Chess(f?f.fen:START);rec=[];
 if(g){G.loadPgn(g.pgn);rec=g.rec;lvl=g.lvl;me=g.me;$('level').value=lvl}else if(f){lvl=5;me='w'}else{lvl=+$('level').value;me=color==='r'?pick(['w','b']):color}
 flip=me==='b';squares();show('game');canMove=()=>mode==='game'&&!busy&&!look&&G.turn()===me&&!G.isGameOver();onMove=mine;draw(G,last());list();bar(50);buttons();
 fresh();tell(f?f.tip:g?"On reprend où on en était. À toi de jouer.":say('hello'+L().tone,S().hello)+(me==='b'?' Je commence.':''),f?'calm':'happy');if(G.isCheck()&&G.turn()===me)alarm();if(G.turn()===me)prepare();else bot(gen)}
function buttons(){const r=rec.at(-1);$('undo').disabled=!rec.length;$('hint').disabled=busy||G.turn()!==me;$('whyb').disabled=!r||busy||!r.best||r.best===r.lan;$('resign').hidden=!!fin;$('resign').lastElementChild.textContent='Abandon'}
function list(){const h=G.history();$('moves').innerHTML=h.map((s,i)=>{const r=rec.find(r=>r.ply===i);return`<button data-i="${i}">${i%2?'':(i/2+1)+'. '}${fr(s)}${r?`<i style="background:${CLS[r.cls][1]}"></i>`:''}</button>`}).join('');$('moves').scrollLeft=1e6}
async function mine(mv){const id=gen,hist=pre;busy=true;arrow=threat=null;hintSq=[];badge();
 const m=G.move(mv);draw(G,m);sfxMove(m,G);if(G.isCheck()&&!G.isGameOver())flash('Échec à mon roi !','mine');list();buttons();face('think');
 const p=await hist;if(id!==gen)return;const over=G.isGameOver(),post=over?null:await engine.go(G.fen(),{ms:600,depth:13});if(id!==gen)return;
 const best=p[0],b=best?win(best.cp):50,same=best&&best.pv[0]===m.lan,a=over?(G.isCheckmate()?100:50):post[0]?win(-post[0].cp):b,loss=same||(over&&G.isCheckmate())?0:Math.max(0,b-a);
 const[i,k,g]=L().lim,forced=new Chess(m.before).moves().length===1,bad=!forced&&loss>=i;
 const cls=forced?'ok':loss>=g?'blun':loss>=k?'mist':loss>=i?'inacc':(same||(loss<.6&&b>8&&b<97))?'best':b<=8?'ok':loss<i*.5?'good':'ok';
 let txt=forced?say('forced',"coup forcé, tu n'avais pas le choix.|le seul coup légal, facile.|pas d'autre choix ici.|obligé."):cls==='ok'&&b<=8?say('hard',"position difficile, mais accroche-toi.|cherche à me compliquer la tâche.|tant que ton roi tient, tout est possible.|tends-moi un piège, on ne sait jamais.|échange le moins possible et garde tes pièces actives.|tu résistes, c'est bien.|je dois encore conclure. Fais-moi travailler."):null;const facts=over?[]:why(p,m,post,G,bad),tale=forced||bad?(run=0,null):story(cls,a);let special=!!txt;txt??=comment(cls,facts,tale);
 if(fin&&fin.goal!=='nulle'&&bad&&a<75){special=true;txt=a<55?"Le gain vient de filer ! Reprends ce coup.":"Attention, tu compliques ton gain."}
 if(special&&!forced)txt=[txt,...facts].join(' ');
 const line=G.history().join(' '),o=!fin&&OPEN.find(([k])=>k===line);if(o&&!bad)txt=`${say(cls+L().tone,S()[cls])} ${say('open',"on entre dans {o}.|voilà {o}.|ça s'appelle {o}.",{o:o[1]})}`;
 rec.push({ply:G.history().length-1,cls,txt,fen:m.before,lan:m.lan,san:m.san,best:best?.pv[0],reply:post?.[0]?.pv.slice(0,3)||[],loss:Math.round(loss*10)/10,w:Math.round(a)});
 if(!fin&&bad&&loss>=k&&best)learn(m,best,loss);
 bar(me==='w'?a:100-a);badge(m.to,cls);tell(txt,{best:'happy',good:'calm',ok:'calm',inacc:L().tone===2?'stern':'worry',mist:L().tone?'stern':'worry',blun:'wow'}[cls],cls);if(bad&&loss>=k)sfx('bad');list();save();buttons();
 if(over)return finish();
 bot(id,bad?1900:1000)}
async function bot(id,min=500){busy=true;buttons();const t=Date.now(),l=L(),all=G.moves({verbose:true});let u;
 if(Math.random()<l.rnd)u=pick(all).lan;
 else{const r=await engine.go(G.fen(),{mpv:Math.min(l.mpv,all.length),depth:l.depth,ms:l.T?700:1500});if(id!==gen)return;
  const T=Math.max(l.T,!fin&&G.history().length<8?22:0),c=r.map(x=>Math.max(-1200,Math.min(1200,x.cp)));
  if(!r.length)u=pick(all).lan;else if(!T||(r[0].mate>0&&lvl>1))u=r[0].pv[0];
  else{const w=c.map(x=>Math.exp((x-c[0])/T)),s=w.reduce((a,b)=>a+b);let z=Math.random()*s,i=0;while(i<w.length-1&&(z-=w[i])>0)i++;u=r[i].pv[0]}}
 await wait(Math.max(0,min-(Date.now()-t)));if(id!==gen)return;
 const m=G.move(uci(u));busy=false;sfxMove(m,G);if(!look){badge();draw(G,m)}list();save();buttons();
 if(fin&&finCheck())return;if(G.isGameOver())return finish();
 if(G.isCheck()){if(!look)alarm();return prepare()}
 let s=mySay(m,G,me);if(opt.warn&&lvl<4){const d=danger(G,me);if(d&&!s.includes(d.square))s+=' '+(lvl<2?say('warn',"attention à {p} en {s}, je l'attaque.|surveille {p} en {s}.|{p} en {s} est en danger.|et {p} en {s}, tu y as pensé ?",{p:un(d.type,'ton'),s:d.square}):say('warn2',"une de tes pièces est en danger.|vérifie tes pièces, il y a un souci.|quelque chose est mal défendu chez toi."))}
 if(!look)more(s);prepare()}
// Ton roi est en échec : bandeau, flèche rouge, et les façons d'en sortir
function alarm(){flash('Échec à ton roi !','bad');tell(checkSay(G),L().tone===2?'stern':'worry','Échec !')}
function endCard(title,sub,kind,g,mine){$('over')?.remove();const d=document.createElement('div');d.id='over';d.className=kind;d.innerHTML='<div><strong></strong><p></p><button id="oWhy"></button><button id="oGo" class="main">Voir le bilan</button></div>';d.querySelector('strong').textContent=title;d.querySelector('p').textContent=sub;
 const mt=g.isCheckmate();d.querySelector('#oWhy').textContent=mt?'Comprendre le mat':"Revoir l'échiquier";B.append(d);
 $('oWhy').onclick=()=>{d.remove();if(mt){cross=mateInfo(g).hit;marks();tell(mateSay(g,mine),'think')}};$('oGo').onclick=()=>{d.remove();$('acc').scrollIntoView({behavior:'smooth',block:'center'})}}
function topple(g){const k=g.findPiece({type:'k',color:g.turn()})[0];const e=els.find(e=>e.sq===k);if(e){e.dead=1;place();e.d.style.zIndex=4}}
const accuracy=()=>{const l=rec.filter(r=>r.loss!=null);return l.length?Math.round(l.reduce((n,r)=>n+Math.max(0,Math.min(100,103.1668*Math.exp(-.04354*r.loss)-3.1669)),0)/l.length):null};
function finish(quit){busy=false;if(fin)return finCheck()||finDone(false);store.set('coach.game',null);reset();const won=!quit&&G.isCheckmate()&&G.turn()!==me,lost=quit||(G.isCheckmate()&&!won),n=rec.filter(r=>r.cls==='mist'||r.cls==='blun').length,ac=accuracy();
 P.games.push({d:today(),l:lvl,c:me,r:won?1:lost?0:.5,a:ac,m:Math.ceil(G.history().length/2)});day().g++;keep();show('end');sfx('end');
 const nul=G.isStalemate()?'Pat : le roi ne peut plus bouger mais n\'est pas en échec, donc nulle.':G.isThreefoldRepetition()?'Nulle par répétition.':G.isInsufficientMaterial()?'Nulle, il ne reste pas assez de pièces pour mater.':'Nulle.';
 const same=P.games.filter(g=>g.l===lvl).slice(-2),up=lvl<5&&won&&same.length>1&&same.every(g=>g.r===1);if(up){$('level').value=lvl+1;store.set('coach.lvl',lvl+1)}
 tell((quit?"D'accord, on s'arrête là. Voyons ce qui a coincé.":won?['Échec et mat, tu as gagné ! Bravo !','Échec et mat. Bien joué, tu as mérité ce point.','Mat. Belle partie, je m\'incline.'][L().tone]:lost?['Échec et mat. Rien de grave, on regarde ensemble ce qui a coincé ?','Mat. Retiens surtout le moment où ça a basculé.','Mat. Analyse avant de rejouer.'][L().tone]:nul)+(up?` Deux victoires de suite : je te passe en ${LV[lvl+1].n.toLowerCase()}.`:n?` Touche « Moment clé » pour voir ton erreur la plus chère.`:rec.length?' Aucune grosse erreur !':''),won?'happy':'calm');
 $('acc').textContent=ac==null?'–':ac+' %';$('accNote').textContent=`${rec.length} coups contre le niveau ${L().n.toLowerCase()}`;
 const c=Object.keys(CLS).map(k=>[k,rec.filter(r=>r.cls===k).length]),mx=Math.max(1,...c.map(x=>x[1]));
 $('tally').innerHTML=c.map(([k,v])=>`<div><span>${CLS[k][0]}</span><i style="${v?'':'visibility:hidden;'}width:${v/mx*100}%;background:${CLS[k][1]};box-shadow:0 0 0 1px #fff3e655"></i><strong>${v}</strong></div>`).join('');
 endAt=G.history().length-1;$('key').disabled=!n;$('prev').disabled=$('next').disabled=endAt<0;curve();
 if(G.isCheckmate())topple(G);const mv=Math.ceil(G.history().length/2);
 setTimeout(()=>{if(mode==='end'&&!look)endCard(quit?'Partie abandonnée':G.isCheckmate()?'Échec et mat !':'Partie nulle',quit?`Tu as arrêté au coup ${mv}.`:won?`Tu gagnes en ${mv} coup${mv>1?'s':''}. Mon roi ne peut plus s'échapper.`:lost?`J'ai gagné en ${mv} coup${mv>1?'s':''}. Ton roi est attaqué et n'a plus aucune case.`:nul,won?'won':lost?'lost':'',G,won)},G.isCheckmate()?900:300)}
function curve(){const s=$('curve'),W=s.clientWidth||360,H=96,h=Math.max(1,G.history().length-1),pt=rec.filter(r=>r.w!=null).map(r=>[r.ply/h*W,H-r.w/100*H,r]);s.setAttribute('viewBox',`0 0 ${W} ${H}`);
 if(!pt.length){s.innerHTML='';return}const l=[[0,H/2],...pt].map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L'),x=endAt/h*W;
 s.innerHTML=`<path d="M0 ${H}L${l}L${pt.at(-1)[0]} ${H}Z" fill="#fff3e6"/><path d="M0 ${H/2}H${W}" stroke="#c98a1c" stroke-dasharray="4 4"/>${pt.filter(p=>p[2].cls==='mist'||p[2].cls==='blun').map(p=>`<circle cx="${Math.max(6,Math.min(W-6,p[0]))}" cy="${Math.max(6,Math.min(H-6,p[1]))}" r="5" fill="${CLS[p[2].cls][1]}" stroke="#fff3e6" stroke-width="1.5"/>`).join('')}<path d="M${x} 0V${H}" stroke="#ffc145" stroke-width="2"/>`}
$('curve').onclick=e=>{const r=$('curve').getBoundingClientRect();go(Math.round((e.clientX-r.left)/r.width*(G.history().length-1)))};
function go(i){const n=G.history().length;if(!n)return;endAt=Math.max(0,Math.min(n-1,i));review(rec.find(r=>r.ply===endAt),endAt);curve();$('over')?.remove();cross=[];const b=$('moves').children[endAt];$('moves').scrollLeft=b.offsetLeft-$('moves').offsetLeft-120}
$('prev').onclick=()=>go(endAt-1);$('next').onclick=()=>go(endAt+1);
$('key').onclick=()=>{const r=[...rec].sort((a,b)=>(b.loss||0)-(a.loss||0))[0];if(r)go(r.ply)};
$('undo').onclick=()=>{if(!rec.length)return;reset();run=0;const r=rec.pop();while(G.history().length>r.ply)G.undo();canMove=()=>mode==='game'&&!busy&&!look&&G.turn()===me&&!G.isGameOver();badge();draw(G,last());list();save();buttons();if(G.isCheck()){tell('On revient en arrière. '+checkSay(G),'think','Échec !');marks()}else tell(say('undo',"on efface. Cherche mieux.|on revient en arrière. Qu'est-ce que je menace ?|deuxième essai. Regarde d'abord mes prises.|voilà, comme si de rien n'était.|reprends ton souffle et calcule un coup de plus."),'think');prepare()};
$('hint').onclick=async()=>{if(!canMove())return;const id=gen,ply=G.history().length,p=await pre;if(id!==gen||ply!==G.history().length||!p[0])return;const u=p[0].pv[0];
 if(hintSq[0]===u.slice(0,2)){arrow=u;tell(`Joue ${fr(new Chess(G.fen()).move(uci(u)).san)}.`)}else{hintSq=[u.slice(0,2)];tell(`Regarde ce que peut faire ${un(G.get(u.slice(0,2)).type,'ton')} en ${u.slice(0,2)}. Touche encore Indice pour voir le coup.`,'think')}marks()};
let sure=0;$('resign').onclick=()=>{if(Date.now()-sure<3000){sure=0;finish(true)}else{sure=Date.now();$('resign').lastElementChild.textContent='Sûr ?';setTimeout(()=>{if(mode==='game')$('resign').lastElementChild.textContent='Abandon'},3000)}};
// Rejoue le coup et la punition sur l'échiquier, puis montre ce qu'il fallait jouer
$('whyb').onclick=async()=>{const r=rec.at(-1);if(!r||busy)return;const id=gen;look=r;const mine=look,ok=()=>id===gen&&look===mine;sel=null;hintSq=[];badge();arrow=threat=null;const g=new Chess(r.fen);draw(g,null);
 tell(`Reprenons. Tu as joué ${fr(r.san)}…`,'think');await wait(900);if(!ok())return;let m=g.move(uci(r.lan));draw(g,m);sfxMove(m,g);await wait(1100);if(!ok())return;
 const said=[];for(const u of r.reply||[]){threat=u;marks();await wait(800);if(!ok())return;try{m=g.move(uci(u))}catch{break}threat=null;said.push(fr(m.san));draw(g,m);sfxMove(m,g);tell(`La suite : ${said.join(', ')}.`,'think',null,true);await wait(900);if(!ok())return}
 draw(new Chess(r.fen),null);arrow=r.best;marks();tell(`Il fallait plutôt ${fr(new Chess(r.fen).move(uci(r.best)).san)}.`,'calm');more('Touche le dernier coup pour revenir à la partie.')};
function review(r,i){look=r||{};const h=G.history({verbose:true})[i];sel=null;hintSq=[];threat=null;badge();
 if(r){arrow=r.cls==='best'?r.lan:r.best;draw(new Chess(r.fen),{from:h.from,to:h.to});badge(h.to,r.cls);tell(r.txt+(r.best&&r.best!==r.lan&&r.cls!=='best'?` Le meilleur coup était ${fr(new Chess(r.fen).move(uci(r.best)).san)}.`:''),'think',r.cls,true)}
 else{arrow=null;draw(new Chess(h.after),h);tell(`J'ai joué ${fr(h.san)}.`,'calm',null,true)}
 document.querySelectorAll('#moves button').forEach(b=>b.setAttribute('aria-current',+b.dataset.i===i));if(mode==='game')more('Touche le dernier coup pour revenir à la partie.')}
$('moves').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(mode==='end')return go(i);
 if(i===G.history().length-1){look=arrow=threat=null;hintSq=[];badge();draw(G,last());document.querySelectorAll('#moves button').forEach(b=>b.removeAttribute('aria-current'));tell('On en est là. À toi.','calm',null,true);return}review(rec.find(r=>r.ply===i),i)};

/* ---------- finales ---------- */
const FIN=[
 {id:'2t',n:'Mat avec deux tours',fen:'8/8/4k3/8/8/8/8/R3K2R w - - 0 1',goal:'mat',tip:"L'escalier : une tour coupe une rangée, l'autre donne échec sur la suivante. Si mon roi s'approche d'une tour, envoie-la à l'autre bout."},
 {id:'d',n:'Mat avec la dame',fen:'8/8/4k3/8/8/8/3Q4/4K3 w - - 0 1',goal:'mat',tip:"Enferme mon roi avec la dame, à un saut de cavalier de lui, puis amène ton roi. Attention au pat quand je suis au bord !"},
 {id:'t',n:'Mat avec la tour',fen:'8/8/4k3/8/8/8/3R4/4K3 w - - 0 1',goal:'mat',tip:"La tour ferme la boîte, ton roi la rétrécit. Quand nos rois sont face à face, donne échec sur le côté."},
 {id:'ff',n:'Mat avec deux fous',fen:'8/8/4k3/8/8/8/8/2B1KB2 w - - 0 1',goal:'mat',tip:"Tes fous côte à côte font un mur de diagonales. Pousse-moi vers un coin avec l'aide du roi."},
 {id:'p+',n:'Promouvoir un pion',fen:'4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',goal:'promo',tip:"Ton roi est devant son pion : c'est gagné. Écarte mon roi d'abord, pousse le pion ensuite."},
 {id:'p=',n:'Tenir contre un pion',fen:'8/8/8/4k3/4p3/8/8/4K3 w - - 0 1',goal:'nulle',tip:"Garde ton roi devant le pion et l'opposition : face à mon roi, une case entre nous. Recule tout droit."},
 {id:'luc',n:'Lucena : construire le pont',fen:'1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',goal:'promo',tip:"Ton roi est coincé devant le pion. Chasse le mien, puis place ta tour sur la 4e rangée : elle servira de bouclier contre mes échecs."},
 {id:'phi',n:'Philidor : la défense',fen:'8/8/8/8/3kp3/R7/7r/4K3 w - - 0 1',goal:'nulle',tip:"Laisse ta tour sur la 3e rangée. Dès que mon pion y arrive, file au bout de la colonne et donne échec par derrière."}];
function finals(){$('flist').innerHTML=FIN.map((f,i)=>`<button data-i="${i}"><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="${P.fin[f.id]?'#0f7f86':'#360b1b'}"/>${P.fin[f.id]?'<path d="M9 15.500l4 4 8-9" stroke="#fff3e6" stroke-width="3.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg><span>${f.n}<small>${{mat:'Blancs jouent et matent',promo:'Fais dame sans la perdre',nulle:'Tiens 20 coups ou fais nulle'}[f.goal]}</small></span></button>`).join('')}
$('flist').onclick=e=>{const b=e.target.closest('button');if(b)start(null,FIN[+b.dataset.i])};
function finCheck(){const mv=rec.length,q=G.findPiece({type:'q',color:'w'}).length;if(fin.goal==='mat')return G.isGameOver()&&(finDone(G.isCheckmate()&&G.turn()==='b'),true);
 if(fin.goal==='promo'){if(G.isCheckmate()&&G.turn()==='b'||(q&&G.turn()==='w')){finDone(true);return true}if(G.isGameOver()||!G.findPiece({type:'p',color:'w'}).length&&!q){finDone(false);return true}return false}
 if(G.isCheckmate()||G.findPiece({type:'q',color:'b'}).length){finDone(false);return true}if(G.isDraw()||mv>=20){finDone(true);return true}return false}
function finDone(ok){const f=fin;busy=false;if(G.isCheckmate()){topple(G);cross=mateInfo(G).hit;marks();flash('Échec et mat !',ok?'mine':'bad')}else if(G.isStalemate())flash('Pat : partie nulle','warn');if(ok){P.fin[f.id]=today();keep()}canMove=()=>false;sfx(ok?'ok':'bad');$('hint').disabled=$('whyb').disabled=true;tell(ok?`Réussi : « ${f.n} » est dans la poche !`:G.isStalemate()?"Pat ! Mon roi n'a plus de case, mais il n'est pas en échec. Reprends ton coup.":'Raté cette fois. Reprends ton coup ou relance la finale.',ok?'happy':'worry')}

/* ---------- erreurs de partie ---------- */
let errs=store.get('coach.errs',{}),col=null,cur=null,done=false;
const putErr=e=>{errs[e.id]=e;store.set('coach.errs',errs);if(col)col.doc(e.id).set({...e}).catch(()=>{});count()};
const todo=()=>Object.values(errs).filter(e=>e.ok<3).sort((a,b)=>(a.seen||0)-(b.seen||0));
const count=()=>{const n=todo().length;$('drilln').textContent=n||'';$('drill').disabled=$('endDrill').disabled=!n;$('pr').textContent=P.r;const d=P.days[today()]?.p||0;$('pday').textContent=d+" aujourd'hui";const s=streak();$('pstreak').textContent=s>1?s+' jours d\'affilée':'';$('rushb').textContent=P.best||''};
function learn(m,best,loss){const k=m.before.split(' ').slice(0,4).join(' ');let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))|0;const id='e'+(h>>>0).toString(36);putErr({id,fen:m.before,played:m.lan,best:best.pv[0],cp:best.cp,loss:Math.round(loss),ok:0,seen:0})}
function board(fen,c){flip=c==='b';squares();draw(new Chess(fen),null)}
function solving(kind){reset();kindNow=kind;show('solve');$('rushbar').hidden=kind!=='rush';$('exHint').hidden=$('exShow').hidden=$('exNext').hidden=kind==='rush';$('exInfo').hidden=kind==='rush'}
let kindNow='';const info=t=>$('exInfo').firstElementChild.textContent=t;
function exercise(){const q=todo();if(!q.length){tab('puzzles');tell("Plus aucune erreur à revoir !",'happy');return}solving('err');
 cur=q.find(e=>e.id!==cur?.id)||q[0];done=false;board(cur.fen,cur.fen.split(' ')[1]);canMove=()=>mode==='solve'&&!done&&!busy;onMove=redo;next1();
 tell(`Ici, tu avais joué ${fr(new Chess(cur.fen).move(uci(cur.played)).san)}. Trouve mieux.`,'think');info(`Position de ta partie. Réussie ${cur.ok} fois sur 3.`)}
async function redo(mv){const id=gen,g=new Chess(cur.fen),m=g.move(mv);hintSq=[];draw(g,m);sfxMove(m,g);busy=true;let good=m.lan===cur.best||g.isCheckmate();
 if(!good&&m.lan!==cur.played&&!g.isGameOver()){face('think');const r=await engine.go(g.fen(),{ms:900,depth:14});if(id!==gen)return;good=!!r[0]&&win(cur.cp)-win(-r[0].cp)<5}
 busy=false;if(good){done=true;const e={...cur,ok:cur.ok+1,seen:Date.now()};putErr(e);day().e++;keep();sfx('ok');next1();tell(e.ok>=3?"Trois fois juste : cette erreur est derrière toi !":`Oui ! Encore ${3-e.ok} fois juste et je la retire de la liste.`,'happy')}
 else{no();tell(m.lan===cur.played?"C'est le même coup que la dernière fois. Cherche ma réponse.":`${fr(m.san)} ne suffit pas. Essaie encore.`,'worry');await wait(800);if(id===gen)draw(new Chess(cur.fen),null)}}
const no=()=>{sfx('bad');B.classList.remove('no');void B.offsetWidth;B.classList.add('no')};
function next1(){$('exNext').textContent=done?'Suivant':'Passer';$('exNext').className=done?'main':'';$('exHint').disabled=$('exShow').disabled=done}

/* ---------- problèmes ---------- */
const TH={fork:['Fourchette','une pièce attaque deux cibles à la fois.'],pin:['Clouage',"une pièce ne peut pas bouger sans exposer plus gros derrière elle."],skewer:['Enfilade',"la grosse pièce doit fuir et laisse celle de derrière."],discoveredAttack:['Attaque à la découverte',"une pièce s'écarte et en démasque une autre."],doubleCheck:['Échec double',"deux pièces donnent échec, le roi doit bouger."],hangingPiece:['Pièce en prise',"elle n'était pas assez défendue."],mateIn1:['Mat en 1',"regarde toujours tous les échecs d'abord."],mateIn2:['Mat en 2',"chaque coup laisse le moins de réponses possible."],mateIn3:['Mat en 3',"on force, on force, puis on mate."],backRankMate:['Mat du couloir',"le roi est enfermé par ses propres pions."],smotheredMate:["Mat à l'étouffée","le roi est coincé par ses propres pièces, le cavalier conclut."],sacrifice:['Sacrifice',"on donne du matériel pour quelque chose de plus gros."],deflection:['Déviation',"on chasse le défenseur de son poste."],attraction:['Attraction',"on attire une pièce sur une mauvaise case."],trappedPiece:['Pièce piégée',"elle n'a plus aucune case sûre."],advancedPawn:['Pion avancé',"proche de la promotion, il vaut une pièce."],promotion:['Promotion',"le pion devient dame."],defensiveMove:['Coup défensif',"le coup précis qui tient la position."],quietMove:['Coup tranquille',"ni échec ni prise, mais une menace imparable."],intermezzo:['Coup intermédiaire',"avant de reprendre, un coup plus fort."],exposedKing:['Roi exposé',"un roi sans abri, ça s'attaque."],endgame:['Finales',"peu de pièces, chaque coup compte."],opening:['Ouverture',"une faute précoce se punit tout de suite."]};
$('theme').innerHTML='<option value="">Tous les thèmes</option>'+Object.entries(TH).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
let DB=null,loading=null,Z=null,step=0,clean=true,R=null,rtick;
function load(){return loading??=fetch('problemes.csv').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{DB=t.trim().split('\n').slice(1).map(l=>{const[id,f,m,r,h]=l.split(',');return{id,f:f+' 0 1',m:m.split(' '),r:+r,h:h?h.trim().split(' '):[]}})}).catch(()=>{loading=null;DB=null})}
function choose(r,th){const seen=new Set(P.seen);let p=DB.filter(z=>!th||z.h.includes(th));for(const w of[60,120,250,500,3000]){const c=p.filter(z=>Math.abs(z.r-r)<=w&&!seen.has(z.id));if(c.length>=(w<3000?4:1))return pick(c)}return pick(p)}
async function puzzle(){solving(R?'rush':'pz');const id=gen;if(R)R.go();if(!DB){tell('Je sors mes problèmes…','think',null,true);await load();if(id!==gen)return;if(!DB){tell("Les problèmes n'ont pas chargé. Vérifie ta connexion et réessaie.",'worry');done=true;next1();return}}
 const th=$('theme').value;let old=null;if(!R&&!th&&P.n%5===4){old=P.fail.find(f=>f.n<P.n-4);if(old){P.fail=P.fail.filter(f=>f!==old);Z=DB.find(z=>z.id===old.id)}}
 if(!old||!Z)Z=choose(R?500+R.s*70:P.r+(P.n<10?0:Math.random()*120-60),th);
 P.seen.push(Z.id);step=1;clean=true;done=false;busy=true;const g=new Chess(Z.f),c=g.turn()==='w'?'b':'w';board(Z.f,c);next1();Z.g=g;Z.c=c;Z.again=!!old;
 canMove=()=>mode==='solve'&&!done&&!busy;onMove=answer;await wait(R?250:550);if(id!==gen)return;const m=g.move(uci(Z.m[0]));draw(g,m);sfxMove(m,g);busy=false;
 if(!R){tell((Z.again?"Celui-là, tu l'as déjà raté. ":'')+(c==='w'?'Les blancs jouent.':'Les noirs jouent.')+' '+(g.isCheck()?'Ton roi est en échec, et il y a un bon moyen d\'en sortir.':say('pi',"échecs, prises, menaces : regarde dans cet ordre.|quelle pièce adverse est mal défendue ?|trouve le coup qui force tout.|calcule jusqu'au bout avant de jouer.|où est le roi adverse, et qui le garde ?|cherche deux cibles pour une seule pièce.|et si tu sacrifiais quelque chose ?|quelle pièce adverse fait tout le travail ?|imagine la réponse avant de toucher.|le plus beau coup n'est pas toujours le premier que tu vois.")),'think');info(`Problème Lichess ${Z.id}, niveau ${Z.r}.`)}else tell(c==='w'?'Aux blancs !':'Aux noirs !','think',null,true)}
async function answer(mv){const id=gen,g=Z.g,before=g.fen(),m=g.move(mv);hintSq=[];arrow=null;draw(g,m);sfxMove(m,g);
 if(m.lan===Z.m[step]||g.isCheckmate()){step++;if(step>=Z.m.length||g.isCheckmate()){if(g.isCheckmate()){topple(g);flash('Échec et mat !','mine')}return solved()}busy=true;if(!R)tell(say('pc',"oui, continue.|bien vu. Et maintenant ?|c'est ça. Finis le travail.|bon début, ce n'est pas fini.|exact. Quelle est la suite ?|tu tiens l'idée."),'happy',null,true);await wait(R?250:600);if(id!==gen)return;const r=g.move(uci(Z.m[step]));step++;draw(g,r);sfxMove(r,g);busy=false;return}
 no();if(R){R.x++;busy=true;await wait(450);if(id!==gen)return;if(R.x>=3)return R.stop();return puzzle()}
 if(clean)rate(0);clean=false;busy=true;tell(`${fr(m.san)} ne marche pas. ${say('pn',"imagine la réponse adverse.|cherche plus forçant : un échec, une prise ?|regarde les pièces mal défendues.|bonne pièce, peut-être, mais pas ce coup.|il y a une défense. Trouve mieux.|recommence depuis les échecs possibles.")}`,'worry');await wait(800);if(id!==gen)return;g.undo();draw(g,g.history({verbose:true}).at(-1)||null);busy=false}
function rate(ok){const e=1/(1+10**((Z.r-P.r)/400)),K=P.n<10?70:P.n<40?36:20,d=Math.round(K*(ok-e));P.r=Math.max(400,P.r+d);P.n++;if(ok)P.ok++;else P.fail.push({id:Z.id,n:P.n});P.hist.push(P.r);for(const h of Z.h)if(TH[h]&&h!=='endgame'&&h!=='opening'){const t=P.th[h]??=[0,0];t[0]+=ok;t[1]++}Z.d=d;keep();count()}
function lesson(){const k=Object.keys(TH).find(h=>Z.h.includes(h));return k?`${TH[k][0]} : ${TH[k][1]}`:''}
function solved(){done=true;sfx('ok');if(R){R.s++;P.ok++;day().p++;keep();$('rs').textContent=R.s;const id=gen;setTimeout(()=>id===gen&&R&&puzzle(),350);return}
 if(clean)rate(1);day().p++;keep();count();next1();tell(`${clean?say('ps',"bravo !|impeccable.|joli !|trouvé !|bien calculé.|propre.|tu l'as vu tout de suite ?|superbe.|et voilà !|un de plus."):'Voilà, tu l\'as trouvé.'} ${lesson()}`,'happy');info(`Niveau ${P.r} (${Z.d>=0?'+':''}${Z.d}). Le problème valait ${Z.r}.`)}
$('exHint').onclick=()=>{if(done||busy)return;if(kindNow==='err'){hintSq=[cur.best.slice(0,2)];marks();return}if(clean){rate(0);clean=false}const u=Z.m[step];if(hintSq[0]===u.slice(0,2))arrow=u;hintSq=[u.slice(0,2)];marks();const k=Object.keys(TH).find(h=>Z.h.includes(h));tell(k?`Pense à ce thème : ${TH[k][0].toLowerCase()}.`:'Regarde la case entourée.','think')};
$('exShow').onclick=async()=>{if(done||busy)return;const id=gen;done=true;hintSq=[];if(kindNow==='err'){putErr({...cur,ok:0,seen:Date.now()});sel=null;arrow=cur.best;marks();next1();tell(`Il fallait jouer ${fr(new Chess(cur.fen).move(uci(cur.best)).san)}. Tu la reverras plus tard.`);return}
 if(clean){rate(0);clean=false}next1();sel=null;arrow=null;const s=[];for(;step<Z.m.length;step++){const m=Z.g.move(uci(Z.m[step]));s.push(fr(m.san));draw(Z.g,m);sfxMove(m,Z.g);await wait(850);if(id!==gen)return}tell(`${s.join(', ')}. ${lesson()}`,'calm');info(`Niveau ${P.r} (${Z.d}). Je te le reproposerai.`)};
$('exNext').onclick=()=>{if(kindNow==='err'){if(!done)putErr({...cur,seen:Date.now()});exercise()}else{if(!done&&clean&&Z)rate(0);puzzle()}};
$('exStop').onclick=()=>{if(R)R.stop();else tab('puzzles')};
$('pgo').onclick=()=>{R=null;puzzle()};
$('drill').onclick=$('endDrill').onclick=()=>{R=null;exercise()};
$('rush').onclick=async()=>{await load();const end={t:0};R={s:0,x:0,go(){end.t||=Date.now()+180000;$('rs').textContent=R.s;$('rl').textContent=['Aucune erreur','1 erreur sur 3','2 erreurs sur 3'][R.x];const f=()=>{const s=Math.max(0,Math.ceil((end.t-Date.now())/1000));$('rt').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');if(!s)R?.stop()};clearInterval(rtick);f();if(R)rtick=setInterval(f,250)},
 stop(){const s=R.s,rec=s>P.best;R=null;if(rec)P.best=s;keep();tab('puzzles');sfx('end');tell(`Course finie : ${s} ${s>1?'problèmes résolus':'problème résolu'}. ${rec&&s?'Nouveau record !':`Ton record est de ${P.best}.`}`,rec?'happy':'calm')}};puzzle()};

/* ---------- progrès ---------- */
function progress(){const d=P.days[today()]||{p:0,g:0,e:0},er=todo().length,row=(n,a,b)=>`<span>${n}</span><strong>${Math.min(a,b)} / ${b}</strong><i style="--w:${Math.min(100,a/b*100)}%"></i>`,eg=Math.min(5,er+(d.e||0));
 $('d1').innerHTML=row('Résoudre des problèmes',d.p,10);$('d2').innerHTML=row('Jouer une partie',d.g,1);$('d3').hidden=!eg;$('d3').innerHTML=row('Revoir mes erreurs',d.e||0,eg||1);
 const full=d.p>=10&&d.g>=1&&(!eg||(d.e||0)>=eg);$('advice').textContent=full?'Séance bouclée. Reviens demain, la régularité fait tout.':'Environ 30 minutes, dans l\'ordre que tu veux.';
 for(const[i,n,a,b]of[['bs',streak(),"jour d'affilée","jours d'affilée"],['bp',P.ok,'problème réussi','problèmes réussis'],['bg',P.games.length,'partie jouée','parties jouées']]){$(i).textContent=i==='bg'&&n>=40?'40+':n;$(i).nextElementSibling.textContent=n>1?b:a}
 const s=$('rgraph'),W=s.clientWidth||360,h=[900,...P.hist];s.setAttribute('viewBox',`0 0 ${W} 130`);const lo=Math.floor((Math.min(...h)-40)/100)*100,hi=Math.ceil((Math.max(...h)+40)/100)*100,y=v=>112-(v-lo)/(hi-lo)*96;
 s.innerHTML=[lo,hi].map(v=>`<path d="M44 ${y(v)}H${W}" stroke="#ffffff33"/><text x="0" y="${y(v)+5}" fill="#e9bfc4" font-size="14">${v}</text>`).join('')+(P.hist.length?`<path d="M${h.map((v,i)=>`${(48+i/(h.length-1)*(W-104)).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}" fill="none" stroke="#ffc145" stroke-width="3" stroke-linejoin="round"/><circle cx="${W-56}" cy="${y(P.r)}" r="5" fill="#ffc145"/><text x="${W-46}" y="${y(P.r)+6}" fill="#fff3e6" font-size="18" font-weight="800">${P.r}</text>`:`<text x="48" y="68" fill="#e9bfc4" font-size="15">Résous un premier problème pour lancer la courbe.</text>`);
 const w=Object.entries(P.th).filter(([,v])=>v[1]>=3).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).slice(0,5);
 $('weak').innerHTML=w.length?w.map(([k,v])=>{const q=Math.round(v[0]/v[1]*100);return`<div style="grid-template-columns:minmax(0,150px) minmax(0,1fr) 48px"><span>${TH[k][0]}</span><i style="width:${q}%;background:#1b8f92"></i><strong>${q} %</strong></div>`}).join(''):'<small>Tes thèmes les plus faibles apparaîtront ici après quelques problèmes.</small>';
 $('glist').innerHTML=P.games.length?P.games.slice(-8).reverse().map(g=>`<div><strong>${g.r===1?'Gagné':g.r===0?'Perdu':'Nulle'}</strong><span>${LV[g.l]?.n||''}, ${+g.m||0} coups</span><span>${g.a==null?'–':(+g.a)+' %'}</span></div>`).join(''):'<small>Ta première partie s\'affichera ici avec ta précision.</small>'}

/* ---------- menus et démarrage ---------- */
$('level').innerHTML=LV.map((l,i)=>`<option value="${i}">${l.n}</option>`).join('');$('level').value=store.get('coach.lvl',0);
$('level').onchange=()=>{const i=+$('level').value;store.set('coach.lvl',i);mood='';tell(['Je joue simple et je t\'explique tout.','Je fais encore des bêtises. À toi de les punir.','Je rate peu de choses. Fais attention à tes pièces.','Là, il te faudra un plan.','Je punis presque tout et je ne préviens plus.','Je joue à fond. Bon courage.'][i],i>3?'stern':'happy')};
for(const[i,c]of[['cw','w'],['cr','r'],['cb','b']])$(i).onclick=()=>{color=c;for(const x of['cw','cr','cb'])$(x).setAttribute('aria-pressed',x===i)};
$('play').onclick=$('again').onclick=()=>start();
$('resume').onclick=()=>{const g=store.get('coach.game');if(g)start(g)};
for(const[i,k]of[['oSound','sound'],['oVoice','voice'],['oWarn','warn'],['oBar','bar']]){$(i).checked=opt[k];$(i).onchange=e=>{opt[k]=e.target.checked;store.set('coach.opt',opt);if(k==='sound')sfx('ok');if(k==='voice'){if(opt.voice)speak("D'accord, je te parle à voix haute.");else{tts?.stop();window.speechSynthesis?.cancel()}}}}
$('exp').onclick=async()=>{const t=JSON.stringify({coach:1,P,errs});try{await navigator.clipboard.writeText(t);$('expn').textContent='Copié. Colle-le dans l\'autre version.'}catch{$('imp').value=t;$('imp').select();$('expn').textContent='Copie le texte ci-dessous.'}};
$('impb').onclick=()=>{try{const d=JSON.parse($('imp').value);if(!d.coach||!d.P||!Array.isArray(d.P.games))throw 0;P={...P,...d.P};for(const e of Object.values(d.errs||{}))if(e&&e.id&&e.fen&&e.best&&e.played)putErr(e);keep();$('imp').value='';progress();$('expn').textContent='Progression importée.'}catch{$('expn').textContent='Ce texte ne vient pas du coach. Recopie-le en entier.'}};
tab('setup');
{const hot=window.claude?.hot;hot?.snapshot?.(()=>({playing:mode==='game'&&!fin,tab:mode}));hot?.ready?.(d=>{const g=store.get('coach.game');if(d?.playing&&g)start(g);else if(TABS.includes(d?.tab))tab(d.tab)})}
(async()=>{try{tts=await window.claude?.use('tts')||null}catch{}})();
(async()=>{try{const db=await window.claude?.use('db');if(!db)return;const c=db.collection('erreurs'),pd=db.doc('profil/etat'),[s,q]=await Promise.all([c.get(),pd.get()]);const far={};for(const d of s.docs){const v=d.data();if(v&&v.fen&&v.best&&v.played)far[d.id]=v}
 const v=q.exists?q.data():null;if(v&&(v.t||0)>P.t)P={...P,...JSON.parse(JSON.stringify(v))};store.set('coach.prog',P);
 if(!q.metadata?.fromCache){pdoc=pd;if(P.t&&(!v||P.t>(v.t||0)))keep()}
 col=c;for(const id in far){const a=errs[id],b=far[id];if(!a||(b.seen||0)>(a.seen||0))errs[id]={...b}}store.set('coach.errs',errs);
 if(!s.metadata?.fromCache)for(const id in errs)if(!far[id]||(errs[id].seen||0)>(far[id].seen||0))await c.doc(id).set({...errs[id]});count();if(mode==='progress')progress()}catch{}})();
