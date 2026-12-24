/* App : onglets, partie, bilan, problèmes, finales, progrès. */
const TABS=['setup','puzzles','finals','analyse','progress'],PANELS=['setup','game','end','puzzles','solve','finals','open','analyse','scan'];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let G=null,rec=[],lvl=0,me='w',gen=0,mode='setup',busy=false,pre=null,color='w',look=null,fin=null,endAt=-1,ana=null,CK=null;
function hatTone(){return LV[mode==='game'||mode==='end'?lvl:+$('level').value||0].tone}
const foeName=()=>ana?ana.foe:fin?'Octave':FOES[foeId].n,shown=()=>['game','end','setup'].includes(mode)&&!fin&&!ana?foeId:'octave';
const L=()=>LV[lvl],S=()=>SAY[L().tone];

/* ---------- décor : un hublot derrière Octave ---------- */
{const f0=face;face=m=>{if(m===mood)return;const w=shown();$('face').setAttribute('aria-label',FOES[w].n);if(w!=='octave'){mood=m;$('face').innerHTML=frame(w,head(w,m));return}f0(m);const g=$('face').innerHTML;$('face').innerHTML=`<circle cx="56" cy="56" r="62" fill="#c98a1c"/><circle cx="56" cy="56" r="55" fill="#123f56"/><circle cx="92" cy="26" r="8" fill="#fff3e6"/><path d="M14 22h.1M28 10h.1M10 44h.1M103 48h.1M70 8h.1" stroke="#fff3e6" stroke-width="3" stroke-linecap="round"/><path d="M1 62q9-7 18 0t18 0 18 0 18 0 18 0 20 0A55 55 0 011 62Z" fill="#0f6a72"/><path d="M4 76q9-6 18 0t18 0 18 0 18 0 18 0 12-1A55 55 0 014 76Z" fill="#1b8f92"/><g id="oct" style="transform-origin:56px 128px">${g}</g>`}}

/* ---------- données de progression ---------- */
let P={t:0,r:900,n:0,ok:0,hist:[],seen:[],fail:[],th:{},days:{},best:0,games:[],fin:{},op:{},an:{},weak:{},tro:{},bot:22,c:{},...store.get('coach.prog',{})},pdoc=null,ptimer;
function keep(){P.t=Date.now();P.seen=P.seen.slice(-600);P.hist=P.hist.slice(-200);P.games=P.games.slice(-40);P.fail=P.fail.slice(-60);const k=Object.keys(P.days).sort();k.slice(0,-120).forEach(d=>delete P.days[d]);
 store.set('coach.prog',P);clearTimeout(ptimer);ptimer=setTimeout(()=>pdoc?.set(JSON.parse(JSON.stringify(P))).catch(()=>{}),1500)}
const fix=()=>{for(const k of['op','an','weak','tro','c'])P[k]??={};P.bot??=22;P.c={bril:0,great:0,win:0,acc:0,blitz:0,row:0,an:0,day:0,lv:{},beat:{},...P.c}};fix();
/* niveau « à ta mesure » : la force va de 0 à 100 et suit tes résultats */
LV.push({n:'À ta mesure',get tone(){return P.bot<35?0:P.bot<75?1:2},get T(){return 170*(1-P.bot/100)**1.8},get rnd(){return .28*Math.max(0,1-P.bot/45)},get depth(){return 4+Math.round(P.bot/100*11)},get mpv(){return P.bot>90?3:10},get lim(){const k=P.bot/100;return[10-6*k,16-7*k,25-7*k]}});
const day=()=>P.days[today()]??={p:0,g:0,e:0};
function streak(){let n=0;const d=new Date(),k=()=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!P.days[k()])d.setDate(d.getDate()-1);while(P.days[k()]){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- navigation ---------- */
function show(m){mode=m;for(const i of PANELS)$(i).hidden=!(i===m||(m==='end'&&i==='game'));$('progress').hidden=m!=='progress';$('stage').hidden=m==='progress';B.hidden=['setup','puzzles','finals','analyse'].includes(m);if(['solve','game','open','scan'].includes(m))scrollTo(0,0);$('tools').hidden=m==='end';
 const t={game:fin?'finals':'setup',end:ana?'analyse':'setup',scan:'analyse',open:'finals',solve:kindNow==='retry'?(ana?'analyse':'setup'):'puzzles'}[m]||m;document.querySelectorAll('nav button').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 $('bar').hidden=!opt.bar||!['game','end','scan'].includes(m);badge();if(m!=='game'&&m!=='end')$('strip').innerHTML='';mood='';count()}
function reset(){gen++;ckStop();engine.clear();look=null;busy=false;clearInterval(rtick);$('conf')?.remove();$('extools').hidden=false;sel=arrow=threat=null;hintSq=cross=[];last1=null;combo=0;$('over')?.remove();$('flash')?.remove();canMove=()=>false}
function tab(t){reset();fin=ana=null;CK=null;flip=false;squares();draw(new Chess(START),null);bar(50);show(t);scrollTo(0,0);
 if(t==='setup'){$('resume').hidden=!store.get('coach.game');foes();levelNote();tell(store.get('coach.game')?'Ta partie est gardée, tu peux la reprendre.':foeId==='octave'?'Avec qui tu veux jouer aujourd\'hui ?':say('h_'+foeId,FOES[foeId].hello),'happy',null,true)}
 if(t==='puzzles'){tell(P.n?'Un problème, un seul bon coup. Calcule tout avant de toucher une pièce.':"Commence par quelques problèmes : j'ajuste la difficulté à ton niveau tout seul.",'happy',null,true);load()}
 if(t==='finals'){finals();openings();const n=opDue();tell(n?`${n} ligne${n>1?'s':''} à réviser aujourd'hui. Cinq minutes suffisent.`:'Choisis une ouverture. Une seule bien connue vaut mieux que cinq survolées.','happy',null,true)}
 if(t==='analyse')tell('Montre-moi tes vraies parties. Je te dirai ce qui te coûte des points.','happy',null,true);
 if(t==='progress')progress()}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.t)};
const bar=w=>{$('bar').firstElementChild.style.width=(flip?100-w:w)+'%'};
function badge(sq,cls){$('badge')?.remove();if(!sq||!CLS[cls])return;const d=document.createElement('div'),[x,y]=xy(sq);d.id='badge';d.innerHTML=ico(cls);d.style.cssText=`left:${Math.min(97.5,(x+1)*12.5)}%;top:${Math.max(3,y*12.5)}%`;B.append(d)}

/* ---------- partie ---------- */
const CLK={'0':'Sans pendule','3+0':'3 minutes','3+2':'3 min + 2 s','5+0':'5 minutes','10+0':'10 minutes','15+10':'15 min + 10 s'};
let cktick;const ckNew=v=>{const[m,i]=v.split('+').map(Number);return m?{w:m*6e4,b:m*6e4,inc:i*1000,run:null,at:0,k:v}:null};
const ckLeft=c=>Math.max(0,CK[c]-(CK.run===c?Date.now()-CK.at:0)),ckFmt=t=>{const s=Math.ceil(t/1000);return t<10000?(t/1000).toFixed(1).replace('.',','):(s/60|0)+':'+String(s%60).padStart(2,'0')};
function ckStop(){clearInterval(cktick);if(CK?.run){CK[CK.run]=ckLeft(CK.run);CK.run=null}}
function ckGo(c){if(!CK)return;clearInterval(cktick);CK.run=c;CK.at=Date.now();let sec=99;const id=gen;cktick=setInterval(()=>{if(id!==gen||!CK)return clearInterval(cktick);ckDraw();const t=ckLeft(c),n=Math.ceil(t/1000);if(c===me&&n<=10&&n<sec){sec=n;sfx('tick')}if(t<=0){ckStop();CK[c]=0;finish(c===me?'time':'flag')}},100)}
// le camp qui vient de jouer reçoit son bonus ; la pendule part après le premier coup
function ckHit(c){if(!CK)return;const had=CK.run===c;ckStop();if(had)CK[c]+=CK.inc;if(!G.isGameOver())ckGo(c==='w'?'b':'w');ckDraw()}
function ckDraw(){const o=me==='w'?'b':'w';for(const[i,c]of[['ckf',o],['ckm',me]]){const e=$(i);if(!e||!CK)continue;const t=ckLeft(c);e.textContent=ckFmt(t);e.className=(CK.run===c?'on':'')+(t<20000?' low':'')}}
const save=()=>{if(!fin&&!ana)store.set('coach.game',G&&!G.isGameOver()&&G.history().length?{pgn:G.pgn(),rec,lvl,me,foe:foeId,ck:CK?{...CK,w:ckLeft('w'),b:ckLeft('b'),run:null}:null}:null)};
const last=()=>G.history({verbose:true}).at(-1)||null;
function prepare(){pre=engine.go(G.fen(),{mpv:3,ms:900,depth:14})}
function start(g,f){reset();ana=null;fin=f||null;CK=null;G=new Chess(f?f.fen:START);rec=[];
 if(g){G.loadPgn(g.pgn);rec=g.rec;lvl=g.lvl;me=g.me;$('level').value=lvl;if(FOES[g.foe])foeId=g.foe;CK=g.ck||null}else if(f){lvl=5;me='w'}else{lvl=+$('level').value;me=color==='r'?pick(['w','b']):color;CK=ckNew($('clk').value)}
 flip=me==='b';squares();show('game');canMove=()=>mode==='game'&&!busy&&!look&&G.turn()===me&&!G.isGameOver();onMove=mine;draw(G,last());last1=null;foe=null;stage=0;tint();list();bar(50);buttons();strip();if(!calm()){B.classList.add('deal');els.forEach(e=>{const[x,y]=xy(e.sq);e.d.style.animationDelay=(x*22+(y>3?7-y:y)*45)+'ms'});setTimeout(()=>{B.classList.remove('deal');els.forEach(e=>e.d.style.animationDelay='')},620)}sfx('start');
 fresh();tell(f?f.tip:g?"On reprend où on en était. À toi de jouer.":(foeId==='octave'?say('hello'+L().tone,S().hello):say('h_'+foeId,FOES[foeId].hello))+(me==='b'&&!G.history().length?' Je commence.':''),f?'calm':'happy');if(G.isCheck()&&G.turn()===me)alarm();if(CK&&G.history().length)ckGo(G.turn());if(G.turn()===me)prepare();else bot(gen)}
function buttons(){const r=rec.at(-1);$('undo').hidden=$('hint').hidden=$('whyb').hidden=!!CK;$('undo').disabled=!rec.length;$('hint').disabled=busy||G.turn()!==me;$('whyb').disabled=!r||busy||!['inacc','mist','miss','blun'].includes(r.cls);$('resign').hidden=!!fin;$('resign').lastElementChild.textContent='Abandon'}
function list(){const h=G.history();$('moves').innerHTML=h.map((s,i)=>{const r=rec.find(r=>r.ply===i);return`<button data-i="${i}">${i%2?'':(i/2+1)+'. '}${fr(s)}${r?ico(r.cls):''}</button>`}).join('');$('moves').scrollLeft=1e6}
function judge({p,m,post,g,prev,line,lim,foe}){const me=m.color,over=!post,best=p[0],b=best?win(best.cp):50,same=best&&best.pv[0]===m.lan,mate=over&&g.isCheckmate(),a=over?(mate?100:50):post[0]?win(-post[0].cp):b,loss=same||mate?0:Math.max(0,b-a),[i,k,h]=lim,forced=new Chess(m.before).moves().length===1,recap=m.captured&&prev?.captured&&prev.to===m.to,bad=!forced&&loss>=i;
 const book=line&&loss<i&&OPEN.some(([o])=>o===line||o.startsWith(line+' ')),near=mate||same||loss<2,gap=p.length>1?win(p[0].cp)-win(p[1].cp):0;
 // brillant : un vrai sacrifice qui tient ; super coup : le seul qui gardait la position
 const taken=!over&&'nbrq'.includes(m.piece)&&VAL[m.piece]-(m.captured?VAL[m.captured]:0)>=2&&g.moves({verbose:true}).some(x=>x.to===m.to&&x.captured&&(VAL[x.piece]<VAL[m.piece]||!g.attackers(m.to,me).length));
 const cls=forced?'forced':book?'book':bad?(loss>=h?(b>=78&&a>=42?'miss':'blun'):loss>=k?(b>=78&&a>=45?'miss':'mist'):'inacc'):near&&taken&&a>=52&&b<96&&p.length>1?'bril':same&&gap>15&&!recap&&b>12?'great':same||mate?'best':b<=8?'ok':loss<2?'exc':'good';
 return{cls,bad,facts:bad&&!over?why(p,m,post,g):[],why:loss>=k&&bad&&!over?cause(p,m,post,g):null,fen:m.before,lan:m.lan,san:m.san,best:best?.pv[0],cp:best?.cp,reply:post?.[0]?.pv.slice(0,3)||[],loss:Math.round(loss*10)/10,wr:a,w:Math.round(a),bl:foe==null?null:Math.round(Math.max(0,foe-(100-b))*10)/10}}
// famille de l'erreur, pour savoir quoi travailler
function cause(p,m,post,g){const r=post?.[0];if(r?.mate>0)return'mat';if(p[0]?.mate>0)return'finir';let x;try{x=new Chess(m.after).move(uci(r.pv[0]))}catch{}if(x?.captured&&swing(m.after,r.pv,m.color).d<=-2)return'prise';if(p[0]&&swing(m.before,p[0].pv,m.color).d>=2)return'tactique';if(g.board().flat().filter(q=>q&&'nbrq'.includes(q.type)).length<=4)return'finale';return new Chess(m.before).moveNumber()<=10?'ouverture':'position'}
function tally(l){for(const x of l)if(x.why){for(const k in P.weak)P.weak[k]=Math.round(P.weak[k]*970)/1000;P.weak[x.why]=Math.round(((P.weak[x.why]||0)+x.loss/20)*100)/100}}
async function mine(mv){const id=gen,hist=pre;busy=true;arrow=threat=null;hintSq=[];stage=0;badge();
 const m=G.move(mv);draw(G,m);sfxMove(m,G);ckHit(me);if(G.isCheck()&&!G.isGameOver())flash('Échec !','mine');list();buttons();strip();
 const p=await hist;if(id!==gen)return;const over=G.isGameOver(),post=over?null:await engine.go(G.fen(),{ms:CK&&ckLeft(me==='w'?'b':'w')<30000?150:380,depth:13});if(id!==gen)return;
 const j=judge({p,m,post,g:G,prev:G.history({verbose:true}).at(-2),line:fin?null:G.history().join(' '),lim:L().lim,foe}),{cls,bad}=j,a=j.wr,loss=j.loss,best=p[0],k=L().lim[1],line=G.history().join(' ');
 const o=!fin&&!bad&&OPEN.find(([k])=>k===line);
 j.txt=fin&&fin.goal!=='nulle'&&bad&&a<75?(a<55?'Le gain vient de filer !':'Tu compliques ton gain.'):o&&foeId==='octave'?say('open',"voilà {o}.|on entre dans {o}.|ah, {o} !",{o:o[1]}):react(cls,m,G,me);const txt=j.txt;j.ply=G.history().length-1;rec.push(j);foe=post?.[0]?win(post[0].cp):null;if(cls==='bril'||cls==='great')P.c[cls]++;
 if(!fin&&bad&&loss>=k&&best)learn(m,best,loss);
 bar(me==='w'?a:100-a);last1=[m.to,cls];tint();badge(m.to,cls);tell(txt,{bril:'wow',great:'happy',best:'happy',exc:'happy',inacc:L().tone===2?'stern':'worry',mist:L().tone?'stern':'worry',miss:'think',blun:'wow'}[cls]||'calm',cls,false,m.san);
 if(cls==='bril'){sfx('bril');burst(m.to,['#0fa396','#fff3e6','#ffc145'],26,1.7);ring(m.to,'#0fa396');buzz([20,40,20])}else if(cls==='great'){sfx('great');ring(m.to,'#3b74c4');burst(m.to,['#3b74c4','#fff3e6'],12,1.2)}else if(['mist','blun','miss'].includes(cls))sfx('bad');
 list();save();buttons();if(over)return finish();bot(id,CK?(ckLeft(me==='w'?'b':'w')<30000?80:500):cls==='bril'||cls==='blun'?1500:900)}
async function bot(id,min=500){busy=true;buttons();const t=Date.now(),l=L(),all=G.moves({verbose:true});let u;
 if(Math.random()<l.rnd)u=pick(all).lan;
 else{const st=!fin&&FOES[foeId].style,low=CK&&ckLeft(G.turn())<30000,r=await engine.go(G.fen(),{mpv:Math.min(st?Math.max(l.mpv,6):l.mpv,all.length),depth:l.depth,ms:low?200:l.T?600:1300});if(id!==gen)return;
  const T=Math.max(l.T,!fin&&G.history().length<8?22:0),kg=G.findPiece({type:'k',color:me})[0],c=r.map(x=>{let v=Math.max(-1200,Math.min(1200,x.cp));if(st&&Math.abs(v)<900){const h=new Chess(G.fen()),q=h.move(uci(x.pv[0]));v+=st(q,h,kg)*(l.T>20?1:.6)}return v}),hi=Math.max(...c);
  if(!r.length)u=pick(all).lan;else if(r[0].mate>0&&l.depth>5)u=r[0].pv[0];else if(T<1)u=r[c.indexOf(hi)].pv[0];
  else{const w=c.map(x=>Math.exp((x-hi)/T)),s=w.reduce((a,b)=>a+b);let z=Math.random()*s,i=0;while(i<w.length-1&&(z-=w[i])>0)i++;u=r[i].pv[0]}}
 await wait(Math.max(0,min-(Date.now()-t)));if(id!==gen)return;
 const m=G.move(uci(u));busy=false;last1=null;ckHit(m.color);if(!look){badge();draw(G,m);tint();sfxMove(m,G,false)}list();save();buttons();strip();
 if(fin&&finCheck())return;if(G.isGameOver())return finish();
 if(!look){if(G.isCheck())alarm();else if(opt.warn&&lvl<4&&danger(G,me))more('Une de tes pièces est visée.');else if(!rec.length)tell('À toi !','happy',null,true)}prepare()}
// couleur de la case selon la qualité du coup
let last1=null,foe=null,stage=0;
function tint(){for(const s of names)sqEl[s].style.removeProperty('--t');if(last1){const m=lastMv;for(const s of[m?.from,last1[0]])if(s)sqEl[s].style.setProperty('--t',CLS[last1[1]][1]+'99')}}
// pièces prises et avance de matériel
function strip(){const b=G.board().flat().filter(Boolean),n={p:8,n:2,b:2,r:2,q:1},lost=c=>Object.keys(n).flatMap(t=>Array(Math.max(0,n[t]-b.filter(p=>p.color===c&&p.type===t).length)).fill(t)),d=mat(G,me),opp=me==='w'?'b':'w',f=(c,x)=>`<span>${lost(c).map((t,i,a)=>`<i class="${c+t}" ${a[i-1]&&a[i-1]!==t?'style="margin-left:-2px"':''}></i>`).join('')}${x>0?`<b>+${x}</b>`:''}</span>`;$('strip').innerHTML=fin?'':f(opp,d)+(CK?'<em id="ckm"></em><em id="ckf"></em>':'')+f(me,-d);$('strip').classList.toggle('timed',!!CK&&!fin);ckDraw()}
function alarm(){flash('Échec !','bad');tell(checkSay(G),L().tone===2?'stern':'worry','Ton roi est en échec',true);speak('Échec !')}
function topple(g){const k=g.findPiece({type:'k',color:g.turn()})[0];const e=els.find(e=>e.sq===k);if(e){e.dead=1;place();e.d.style.zIndex=4}}
const accOf=l=>l.length?Math.round(l.reduce((n,x)=>n+Math.max(0,Math.min(100,103.1668*Math.exp(-.04354*x)-3.1669)),0)/l.length):null;
const accuracy=()=>accOf(rec.filter(r=>r.loss!=null).map(r=>r.loss)),foeAcc=()=>accOf(rec.filter(r=>r.bl!=null).map(r=>r.bl));
function roll(el,to,fmt=v=>v,ms=900){const t0=performance.now(),from=0;if(calm()||to==null){el.textContent=to==null?'–':fmt(to);return}const f=t=>{const k=Math.min(1,(t-t0)/ms),v=Math.round(from+(to-from)*(1-(1-k)**3));el.textContent=fmt(v);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const dial=(v,c)=>`<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="33" fill="none" stroke="#22060f" stroke-width="9"/><circle class="arc" cx="40" cy="40" r="33" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" transform="rotate(-90 40 40)" stroke-dasharray="${(v||0)*2.073} 300"/></svg>`;
let result=null,keys=[];
function finish(quit){busy=false;if(fin)return finCheck()||finDone(false);store.set('coach.game',null);reset();const bare=quit==='time'&&G.board().flat().filter(q=>q&&q.color!==me).length===1,won=quit==='flag'||(!quit&&G.isCheckmate()&&G.turn()!==me),lost=!bare&&!won&&(!!quit||G.isCheckmate()),ac=accuracy(),mv=Math.ceil(G.history().length/2);
 P.games.push({d:today(),l:lvl,c:me,r:won?1:lost?0:.5,a:ac,m:mv,f:foeId});day().g++;tally(rec);let bots='';if(won){P.c.win++;P.c.lv[lvl]=(P.c.lv[lvl]||0)+1;P.c.beat[foeId]=1;if(CK)P.c.blitz++}if(ac>=90&&rec.length>=15)P.c.acc++;
 if(lvl===6&&mv>=4){const q=P.games.filter(g=>g.l===6).slice(-2),twice=q.length>1&&q[0].r===q[1].r?1.6:1,was=P.bot;P.bot=Math.max(0,Math.min(100,Math.round(was+(won?9:lost?-7:1)*twice)));bots=` Ma force passe de ${was} à ${P.bot} sur 100.`}keep();const flagged=quit==='flag'||quit==='time';
 const nul=G.isStalemate()?'Pat : le roi est bloqué sans être en échec.':G.isThreefoldRepetition()?'Trois fois la même position.':G.isInsufficientMaterial()?'Plus assez de pièces pour mater.':'Cinquante coups sans prise ni pion.';
 const same=P.games.filter(g=>g.l===lvl).slice(-2),up=lvl<5&&won&&same.length>1&&same.every(g=>g.r===1);if(up){$('level').value=lvl+1;store.set('coach.lvl',lvl+1)}
 result={won,lost,title:won?'Tu as gagné !':lost?(quit===true?'Abandon':`${FOES[foeId].n} gagne`):'Partie nulle',sub:bare?'Temps écoulé, mais ton adversaire n\'a plus que son roi.':flagged?`Au temps, en ${mv} coups.`:quit?`Arrêtée au coup ${mv}.`:G.isCheckmate()?`Échec et mat en ${mv} coup${mv>1?'s':''}.`:nul};
 openReview();tell((foeId!=='octave'&&(won||lost)?say((won?'w_':'l_')+foeId,FOES[foeId][won?'won':'lost']):won?say('won'+L().tone,['échec et mat, bravo !|tu m\'as eu !|quelle partie !','bien joué, tu as mérité ce point.|je m\'incline. Cette fois.|solide jusqu\'au bout.','belle partie.|je n\'ai rien à redire.|tu m\'as battu. Ça n\'arrive pas souvent.'][L().tone])+(up?` Je te passe en ${LV[lvl+1].n.toLowerCase()}.`:''):lost?say('lost'+L().tone,['belle bataille ! On regarde ça ensemble ?|tu m\'as bien fait réfléchir.|la prochaine sera la bonne.','bien essayé.|tu avais des chances, viens voir.|la revanche quand tu veux.','fin de partie.|étudie, puis reviens.|il y a une leçon là-dedans.'][L().tone]):'Match nul. Personne ne lâche rien !')+bots,won?'happy':'calm');setTimeout(trophies,1500);
 sfx(won?'win':'end');if(won)setTimeout(confetti,350);if(G.isCheckmate())topple(G);const g0=gen;setTimeout(()=>{if(gen===g0&&mode==='end'&&!look)endCard()},G.isCheckmate()?1100:250)}
function endCard(){$('over')?.remove();const d=document.createElement('div'),a=accuracy(),f=foeAcc(),mt=G.isCheckmate(),n=c=>rec.filter(r=>r.cls===c).length;d.id='over';d.className=result.won?'won':result.lost?'lost':'';
 d.innerHTML=`<div><strong></strong><p></p><section><figure>${dial(a,'#ffc145')}<b id="da"></b><figcaption>Toi</figcaption></figure><figure>${dial(f,'#e9bfc4')}<b id="df"></b><figcaption id="dn"></figcaption></figure></section><p class="chips">${['bril','great','best','mist','miss','blun'].filter(n).map(c=>`<span>${ico(c)}${n(c)}</span>`).join('')}</p><button id="oGo" class="main">Voir le bilan</button><footer>${mt?'<button id="oWhy">Voir le mat</button>':''}<button id="oAg">Rejouer</button></footer></div>`;
 d.querySelector('strong').textContent=result.title;d.querySelector('p').textContent=result.sub;B.append(d);$('dn').textContent=foeName();const pc=v=>v+' %';roll($('da'),a,pc);roll($('df'),f,pc);$('oAg').textContent=ana?'Autre partie':'Rejouer';$('oAg').onclick=()=>ana?tab('analyse'):start();
 if(mt)$('oWhy').onclick=()=>{d.remove();cross=mateInfo(G).hit;marks();tell(ana?his(mateSay(G,G.turn()!==me)):mateSay(G,G.turn()!==me),'think')};$('oGo').onclick=()=>{d.remove();nextKey()}}
function openReview(){const n=G.history().length;show('end');canMove=()=>false;const pct=v=>v==null?'–':v+' %';$('acc').textContent=pct(accuracy());$('acc2').textContent=pct(foeAcc());$('acc2n').textContent=foeName();$('again').textContent=ana?'Autre partie':'Rejouer';strip();
 keys=rec.filter(r=>['bril','great','mist','miss','blun'].includes(r.cls)).map(r=>r.ply);const c=Object.keys(CLS).map(k=>[k,rec.filter(r=>r.cls===k).length]).filter(x=>x[1]),mx=Math.max(1,...c.map(x=>x[1]));
 $('tally').innerHTML=c.map(([k,v])=>`<div><span>${ico(k)}${CLS[k][0]}</span><i style="width:${v/mx*100}%;background:${CLS[k][1]}"></i><strong>${v}</strong></div>`).join('');
 endAt=n-1;$('prev').disabled=$('next').disabled=!n;$('retry').disabled=$('showb').disabled=true;keyLabel();curve()}
const keyLabel=()=>{const i=keys.filter(k=>k<=endAt).length,all=look&&i>=keys.length;$('key').hidden=!keys.length;$('key').textContent=all?'Revoir depuis le début':look?`Moment suivant (${i+1}/${keys.length})`:`Voir les moments clés (${keys.length})`};
function nextKey(){if(!keys.length){go(0);return}go(look?keys.find(k=>k>endAt)??keys[0]:keys[0])}
$('key').onclick=nextKey;
function curve(){const s=$('curve'),W=s.clientWidth||360,H=96,h=Math.max(1,G.history().length-1),pt=rec.filter(r=>r.w!=null).map(r=>[r.ply/h*W,H-r.w/100*H,r]);s.setAttribute('viewBox',`0 0 ${W} ${H}`);
 if(!pt.length){s.innerHTML='';return}const l=[[0,H/2],...pt].map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L'),x=endAt/h*W;
 s.innerHTML=`<path d="M0 ${H}L${l}L${pt.at(-1)[0]} ${H}Z" fill="#fff3e6"/><path d="M0 ${H/2}H${W}" stroke="#c98a1c" stroke-dasharray="4 4"/>${pt.filter(p=>keys.includes(p[2].ply)).map(p=>`<circle cx="${Math.max(6,Math.min(W-6,p[0]))}" cy="${Math.max(6,Math.min(H-6,p[1]))}" r="5" fill="${CLS[p[2].cls][1]}" stroke="#fff3e6" stroke-width="1.5"/>`).join('')}<path d="M${x} 0V${H}" stroke="#ffc145" stroke-width="2"/>`}
$('curve').onclick=e=>{const r=$('curve').getBoundingClientRect();go(Math.round((e.clientX-r.left)/r.width*(G.history().length-1)))};
function go(i){const n=G.history().length;if(!n)return;$('over')?.remove();cross=[];endAt=Math.max(0,Math.min(n-1,i));review(rec.find(r=>r.ply===endAt),endAt);curve();keyLabel();const b=$('moves').children[endAt];$('moves').scrollLeft=b.offsetLeft-$('moves').offsetLeft-120}
$('prev').onclick=()=>go(endAt-1);$('next').onclick=()=>go(endAt+1);
$('undo').onclick=()=>{if(!rec.length)return;reset();run=0;foe=null;last1=null;const r=rec.pop();while(G.history().length>r.ply)G.undo();canMove=()=>mode==='game'&&!busy&&!look&&G.turn()===me&&!G.isGameOver();badge();draw(G,last());tint();sfx('foe');list();save();buttons();strip();if(G.isCheck())tell(checkSay(G),'think','Ton roi est en échec');else tell(say('undo',"deuxième essai.|on efface.|comme si de rien n'était.|je n'ai rien vu.|vas-y, reprends."),'think');prepare()};
// Trois étapes : une idée, puis la pièce, puis le coup
$('hint').onclick=async()=>{if(!canMove())return;const id=gen,ply=G.history().length,p=await pre;if(id!==gen||ply!==G.history().length||!p[0])return;const u=p[0].pv[0];stage=Math.min(3,stage+1);
 if(stage===1)tell(nudge(u,G.fen()),'think');else if(stage===2){hintSq=[u.slice(0,2)];tell('Cette pièce-là.','think')}else{arrow=u;tell('Bon, voilà.','calm')}marks()};
let sure=0;$('resign').onclick=()=>{if(Date.now()-sure<3000){sure=0;finish(true)}else{sure=Date.now();$('resign').lastElementChild.textContent='Sûr ?';setTimeout(()=>{if(mode==='game')$('resign').lastElementChild.textContent='Abandon'},3000)}};
// Rejoue le coup et la punition sur l'échiquier, puis montre ce qu'il fallait jouer
$('whyb').onclick=async()=>{const r=rec.at(-1);if(!r||busy)return;const id=gen;look=r;const mine=look,ok=()=>id===gen&&look===mine;sel=null;hintSq=[];badge();arrow=threat=null;const g=new Chess(r.fen);draw(g,null);
 tell(`Tu as joué ${fr(r.san)}…`,'think');await wait(900);if(!ok())return;let m=g.move(uci(r.lan));draw(g,m);sfxMove(m,g);await wait(1100);if(!ok())return;
 const said=[];for(const u of r.reply||[]){threat=u;marks();await wait(800);if(!ok())return;try{m=g.move(uci(u))}catch{break}threat=null;said.push(fr(m.san));draw(g,m);sfxMove(m,g);tell(`La suite : ${said.join(', ')}.`,'think',null,true);await wait(900);if(!ok())return}
 await wait(500);if(!ok())return;look=null;threat=null;draw(G,last());tell((r.facts?.[0]||'Voilà ce qui te guettait.')+' À toi de voir si tu reprends.','calm')};
const isBad=r=>r&&['inacc','mist','miss','blun'].includes(r.cls);
function review(r,i){look=r||{};const h=G.history({verbose:true})[i];sel=null;hintSq=[];arrow=threat=null;badge();draw(new Chess(h.after),h);
 if(r){last1=[h.to,r.cls];tint();badge(h.to,r.cls);tell(isBad(r)&&r.facts?.length?r.facts.join(' '):r.txt,isBad(r)?'think':'happy',CLS[r.cls]?r.cls:'good',true,r.san)}else{last1=null;tint();tell(`${fr(h.san)}.`,'calm',foeName()+' a joué',true)}
 if(mode==='end'){sfx(h.captured?'cap':'foe');$('retry').disabled=$('showb').disabled=!isBad(r)}
 document.querySelectorAll('#moves button').forEach(b=>b.setAttribute('aria-current',+b.dataset.i===i));if(mode==='game')more('Touche le dernier coup pour revenir à la partie.')}
$('showb').onclick=()=>{const r=look;if(!isBad(r))return;draw(new Chess(r.fen),null);last1=null;tint();badge();arrow=r.best;marks();tell(`Mieux : ${fr(new Chess(r.fen).move(uci(r.best)).san)}.`,'calm','best',true)};
$('retry').onclick=()=>{const r=look;if(!isBad(r))return;solving('retry');cur={id:'',fen:r.fen,played:r.lan,best:r.best,cp:r.cp??0,ok:0,ply:r.ply};done=false;board(cur.fen,me);canMove=()=>mode==='solve'&&!done&&!busy;onMove=redo;next1();tell(`Tu avais joué ${fr(r.san)}. Trouve mieux.`,'think');info('')};
function backReview(){const k=cur.ply;reset();flip=me==='b';squares();openReview();go(k)}
$('moves').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(mode==='end')return go(i);
 if(i===G.history().length-1){look=arrow=threat=null;hintSq=[];last1=null;badge();draw(G,last());tint();document.querySelectorAll('#moves button').forEach(b=>b.removeAttribute('aria-current'));tell('On en est là. À toi.','calm',null,true);return}review(rec.find(r=>r.ply===i),i)};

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
function finDone(ok){const f=fin;busy=false;if(G.isCheckmate()){topple(G);cross=mateInfo(G).hit;marks();flash('Échec et mat !',ok?'mine':'bad');if(ok)confetti()}else if(G.isStalemate())flash('Pat : partie nulle','warn');if(ok){P.fin[f.id]=today();keep();trophies()}canMove=()=>false;sfx(ok?'win':'bad');$('hint').disabled=$('whyb').disabled=true;tell(ok?`Réussi : « ${f.n} » est dans la poche !`:G.isStalemate()?"Pat ! Mon roi n'a plus de case, mais il n'est pas en échec. Reprends ton coup.":'Raté cette fois. Reprends ton coup ou relance la finale.',ok?'happy':'worry')}

/* ---------- erreurs de partie ---------- */
let errs=store.get('coach.errs',{}),col=null,cur=null,done=false;
const putErr=e=>{errs[e.id]=e;store.set('coach.errs',errs);if(col)col.doc(e.id).set({...e}).catch(()=>{});count()};
const todo=()=>Object.values(errs).filter(e=>e.ok<3).sort((a,b)=>(a.seen||0)-(b.seen||0));
const count=()=>{const n=todo().length;$('drilln').textContent=n||'';$('drill').disabled=$('endDrill').disabled=!n;$('pr').textContent=P.r;const d=P.days[today()]?.p||0;$('pday').textContent=d+" aujourd'hui";const s=streak();$('pstreak').textContent=s>1?s+' jours d\'affilée':'';$('rushb').textContent=P.best||''};
function learn(m,best,loss){const k=m.before.split(' ').slice(0,4).join(' ');let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))|0;const id='e'+(h>>>0).toString(36);putErr({id,fen:m.before,played:m.lan,best:best.pv[0],cp:best.cp,loss:Math.round(loss),ok:0,seen:0})}
function board(fen,c){flip=c==='b';squares();draw(new Chess(fen),null)}
function solving(kind){reset();kindNow=kind;show('solve');$('rushbar').hidden=!['rush','pz'].includes(kind);$('rd').textContent='';$('exHint').hidden=$('exShow').hidden=$('exNext').hidden=kind==='rush';$('exInfo').hidden=kind==='rush'}
let kindNow='',pstk=0;const info=t=>$('exInfo').firstElementChild.textContent=t;
function exercise(){const q=todo();if(!q.length){tab('puzzles');tell("Plus aucune erreur à revoir !",'happy');return}solving('err');
 cur=q.find(e=>e.id!==cur?.id)||q[0];done=false;board(cur.fen,cur.fen.split(' ')[1]);canMove=()=>mode==='solve'&&!done&&!busy;onMove=redo;next1();
 tell(`Ici, tu avais joué ${fr(new Chess(cur.fen).move(uci(cur.played)).san)}. Trouve mieux.`,'think');info(`Position de ta partie. Réussie ${cur.ok} fois sur 3.`)}
async function redo(mv){const id=gen,g=new Chess(cur.fen),m=g.move(mv);hintSq=[];draw(g,m);sfxMove(m,g);busy=true;let good=m.lan===cur.best||g.isCheckmate();
 if(!good&&m.lan!==cur.played&&!g.isGameOver()){face('think');const r=await engine.go(g.fen(),{ms:900,depth:14});if(id!==gen)return;good=!!r[0]&&win(cur.cp)-win(-r[0].cp)<5}
 busy=false;if(good&&kindNow==='retry'){done=true;sfx('ok');burst(m.to,['#ffc145','#fff3e6','#4b8f34'],16,1.3);badge(m.to,'best');next1();tell('Voilà le bon réflexe !','happy','best',false,m.san)}
 else if(good){done=true;burst(m.to,['#ffc145','#fff3e6','#4b8f34'],16,1.3);badge(m.to,'best');const e={...cur,ok:cur.ok+1,seen:Date.now()};putErr(e);day().e++;keep();sfx('ok');next1();tell(e.ok>=3?"Trois fois juste : cette erreur est derrière toi !":`Oui ! Encore ${3-e.ok} fois juste et je la retire de la liste.`,'happy')}
 else{no();tell(m.lan===cur.played?"C'est le même coup que la dernière fois.":`${fr(m.san)} ne suffit pas. Essaie encore.`,'worry');await wait(800);if(id===gen)draw(new Chess(cur.fen),null)}}
const no=()=>{sfx('bad');B.classList.remove('no');void B.offsetWidth;B.classList.add('no')};
function next1(){$('exNext').textContent=kindNow==='retry'?'Retour au bilan':done?'Suivant':'Passer';$('exNext').className=done?'main':'';$('exHint').disabled=$('exShow').disabled=done;$('extools').hidden=done&&kindNow!=='rush'}

/* ---------- problèmes ---------- */
const TH={fork:['Fourchette','une pièce attaque deux cibles à la fois.'],pin:['Clouage',"une pièce ne peut pas bouger sans exposer plus gros derrière elle."],skewer:['Enfilade',"la grosse pièce doit fuir et laisse celle de derrière."],discoveredAttack:['Attaque à la découverte',"une pièce s'écarte et en démasque une autre."],doubleCheck:['Échec double',"deux pièces donnent échec, le roi doit bouger."],hangingPiece:['Pièce en prise',"elle n'était pas assez défendue."],mateIn1:['Mat en 1',"regarde toujours tous les échecs d'abord."],mateIn2:['Mat en 2',"chaque coup laisse le moins de réponses possible."],mateIn3:['Mat en 3',"on force, on force, puis on mate."],backRankMate:['Mat du couloir',"le roi est enfermé par ses propres pions."],smotheredMate:["Mat à l'étouffée","le roi est coincé par ses propres pièces, le cavalier conclut."],sacrifice:['Sacrifice',"on donne du matériel pour quelque chose de plus gros."],deflection:['Déviation',"on chasse le défenseur de son poste."],attraction:['Attraction',"on attire une pièce sur une mauvaise case."],trappedPiece:['Pièce piégée',"elle n'a plus aucune case sûre."],advancedPawn:['Pion avancé',"proche de la promotion, il vaut une pièce."],promotion:['Promotion',"le pion devient dame."],defensiveMove:['Coup défensif',"le coup précis qui tient la position."],quietMove:['Coup tranquille',"ni échec ni prise, mais une menace imparable."],intermezzo:['Coup intermédiaire',"avant de reprendre, un coup plus fort."],exposedKing:['Roi exposé',"un roi sans abri, ça s'attaque."],endgame:['Finales',"peu de pièces, chaque coup compte."],opening:['Ouverture',"une faute précoce se punit tout de suite."]};
$('theme').innerHTML='<option value="">Tous les thèmes</option>'+Object.entries(TH).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
let DB=null,loading=null,Z=null,step=0,clean=true,R=null,rtick;
function load(){return loading??=fetch('problemes.csv').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{DB=t.trim().split('\n').slice(1).map(l=>{const[id,f,m,r,h]=l.split(',');return{id,f:f+' 0 1',m:m.split(' '),r:+r,h:h?h.trim().split(' '):[]}})}).catch(()=>{loading=null;DB=null})}
function choose(r,th){const seen=new Set(P.seen);let p=DB.filter(z=>!th||z.h.includes(th));for(const w of[60,120,250,500,3000]){const c=p.filter(z=>Math.abs(z.r-r)<=w&&!seen.has(z.id));if(c.length>=(w<3000?4:1))return pick(c)}return pick(p)}
async function puzzle(){solving(R?'rush':'pz');const id=gen;if(R)R.go();if(!DB){tell('Je sors mes problèmes…','think',null,true);await load();if(id!==gen)return;if(!DB){tell("Les problèmes n'ont pas chargé. Vérifie ta connexion et réessaie.",'worry');done=true;next1();return}}
 const th=$('theme').value;let old=null;if(!R&&!th&&P.n%5===4){old=P.fail.find(f=>f.n<P.n-4);if(old){P.fail=P.fail.filter(f=>f!==old);Z=DB.find(z=>z.id===old.id)}}
 if(!old||!Z)Z=choose(R?500+R.s*70:P.r+(P.n<10?0:Math.random()*120-60),th);
 P.seen.push(Z.id);step=1;clean=true;done=false;busy=true;const g=new Chess(Z.f),c=g.turn()==='w'?'b':'w';board(Z.f,c);next1();Z.g=g;Z.c=c;Z.hn=0;Z.hs=0;Z.again=!!old;
 canMove=()=>mode==='solve'&&!done&&!busy;onMove=answer;await wait(R?250:550);if(id!==gen)return;const m=g.move(uci(Z.m[0]));draw(g,m);sfxMove(m,g);busy=false;
 if(!R){tell((Z.again?"Celui-là, tu l'as déjà raté. ":'')+(c==='w'?'Les blancs jouent.':'Les noirs jouent.'),'think');info(`Problème Lichess ${Z.id}`);$('rt').textContent=P.r;$('rs').textContent=pstk;$('rl').textContent='à la suite';$('rd').textContent=''}else tell(c==='w'?'Aux blancs !':'Aux noirs !','think',null,true)}
async function answer(mv){const id=gen,g=Z.g,before=g.fen(),m=g.move(mv);hintSq=[];arrow=null;draw(g,m);sfxMove(m,g);
 if(m.lan===Z.m[step]||g.isCheckmate()){step++;if(step>=Z.m.length||g.isCheckmate()){if(g.isCheckmate()){topple(g);flash('Échec et mat !','mine')}return solved()}busy=true;if(!R)tell(say('pc',"oui, continue.|bien vu. Et maintenant ?|c'est ça. Finis le travail.|bon début, ce n'est pas fini.|exact. Quelle est la suite ?|tu tiens l'idée."),'happy',null,true);await wait(R?250:600);if(id!==gen)return;const r=g.move(uci(Z.m[step]));step++;draw(g,r);sfxMove(r,g);busy=false;return}
 no();if(R){R.x++;busy=true;await wait(450);if(id!==gen)return;if(R.x>=3)return R.stop();return puzzle()}
 pstk=0;badge(m.to,'mist');if(clean)rate(0);clean=false;busy=true;tell(say('pn',"non, pas celui-là.|essaie encore.|raté, mais tu as le temps.|hmm, non.|presque ?|pas cette fois."),'worry');await wait(800);if(id!==gen)return;g.undo();badge();draw(g,g.history({verbose:true}).at(-1)||null);busy=false}
function rate(ok){const e=1/(1+10**((Z.r-P.r)/400)),K=P.n<10?70:P.n<40?36:20,d=Math.round(K*(ok-e));P.r=Math.max(400,P.r+d);P.n++;if(ok)P.ok++;else P.fail.push({id:Z.id,n:P.n});P.hist.push(P.r);for(const h of Z.h)if(TH[h]&&h!=='endgame'&&h!=='opening'){const t=P.th[h]??=[0,0];t[0]+=ok;t[1]++}Z.d=d;$('rt').textContent=P.r;const e2=$('rd');e2.textContent=(d>=0?'+':'')+d;e2.className=d>=0?'up':'dn';e2.classList.remove('fly');void e2.offsetWidth;e2.classList.add('fly');keep();count()}
function lesson(){const k=Object.keys(TH).find(h=>Z.h.includes(h));return k?`${TH[k][0]} : ${TH[k][1]}`:''}
function solved(){done=true;if(!R)pstk=clean?pstk+1:0;combo=R?R.s:pstk;sfx('ok');buzz(20);const to=lastMv?.to;if(to){badge(to,'best');burst(to,['#ffc145','#fff3e6','#4b8f34'],R?10:18,1.4)}if(R){R.s++;P.ok++;day().p++;keep();$('rs').textContent=R.s;const id=gen;setTimeout(()=>id===gen&&R&&puzzle(),350);return}
 if(clean)rate(1);P.c.row=Math.max(P.c.row,pstk);day().p++;keep();count();setTimeout(trophies,500);next1();$('rs').textContent=pstk;tell(lesson()||say('ps',"trouvé !|bien calculé.|propre.|superbe."),'happy','best',false,Z.g.history().at(-1));info(`Niveau ${P.r} (${Z.d>=0?'+':''}${Z.d}). Le problème valait ${Z.r}.`)}
$('exHint').onclick=()=>{if(done||busy)return;if(kindNow!=='pz'){hintSq=[cur.best.slice(0,2)];marks();return}if(clean){rate(0);clean=false;pstk=0}const u=Z.m[step];Z.hn=(Z.hs===step?Z.hn:0)+1;Z.hs=step;if(Z.hn>1)hintSq=[u.slice(0,2)];if(Z.hn>2)arrow=u;marks();if(Z.hn>1)return tell(Z.hn>2?'Voilà.':'Cette pièce-là.','think');const k=Object.keys(TH).find(h=>Z.h.includes(h));tell(k?`Pense à ce thème : ${TH[k][0].toLowerCase()}.`:'Compte les échecs et les prises.','think')};
$('exShow').onclick=async()=>{if(done||busy)return;const id=gen;done=true;hintSq=[];if(kindNow!=='pz'){if(kindNow==='err')putErr({...cur,ok:0,seen:Date.now()});sel=null;arrow=cur.best;marks();next1();tell(`Il fallait jouer ${fr(new Chess(cur.fen).move(uci(cur.best)).san)}.`);return}
 pstk=0;if(clean){rate(0);clean=false}next1();sel=null;arrow=null;const s=[];for(;step<Z.m.length;step++){const m=Z.g.move(uci(Z.m[step]));s.push(fr(m.san));draw(Z.g,m);sfxMove(m,Z.g);await wait(850);if(id!==gen)return}tell(`${s.join(', ')}. ${lesson()}`,'calm');info(`Niveau ${P.r} (${Z.d}). Je te le reproposerai.`)};
$('exNext').onclick=()=>{if(kindNow==='retry')return backReview();if(kindNow==='err'){if(!done)putErr({...cur,seen:Date.now()});exercise()}else{if(!done&&clean&&Z)rate(0);puzzle()}};
$('exStop').onclick=()=>{if(kindNow==='retry')return backReview();if(R)R.stop();else tab('puzzles')};
$('pgo').onclick=()=>{R=null;puzzle()};
$('drill').onclick=$('endDrill').onclick=()=>{R=null;exercise()};
$('rush').onclick=async()=>{await load();const end={t:0};R={s:0,x:0,go(){end.t||=Date.now()+180000;$('rs').textContent=R.s;$('rl').textContent=['Aucune erreur','1 erreur sur 3','2 erreurs sur 3'][R.x];const f=()=>{const s=Math.max(0,Math.ceil((end.t-Date.now())/1000));$('rt').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');if(!s)R?.stop()};clearInterval(rtick);f();if(R)rtick=setInterval(f,250)},
 stop(){const s=R.s,rec=s>P.best;R=null;if(rec)P.best=s;keep();tab('puzzles');sfx(rec?'win':'end');if(rec&&s)confetti();trophies();tell(`Course finie : ${s} ${s>1?'problèmes résolus':'problème résolu'}. ${rec&&s?'Nouveau record !':`Ton record est de ${P.best}.`}`,rec?'happy':'calm')}};puzzle()};

/* ---------- progrès ---------- */
function progress(){const d=P.days[today()]||{p:0,g:0,e:0},er=todo().length,row=(n,a,b)=>`<span>${n}</span><strong>${Math.min(a,b)} / ${b}</strong><i style="--w:${Math.min(100,a/b*100)}%"></i>`,eg=Math.min(5,er+(d.e||0));
 $('d1').innerHTML=row('Résoudre des problèmes',d.p,10);$('d2').innerHTML=row('Jouer une partie',d.g,1);$('d4').hidden=!(opDue()+(d.o||0));$('d4').innerHTML=row('Réviser mes ouvertures',d.o||0,Math.max(1,opDue()+(d.o||0)));trophyWall();weakWall();$('d3').hidden=!eg;$('d3').innerHTML=row('Revoir mes erreurs',d.e||0,eg||1);
 const full=d.p>=10&&d.g>=1&&(!eg||(d.e||0)>=eg);$('advice').textContent=full?'Séance bouclée. Reviens demain, la régularité fait tout.':'Environ 30 minutes, dans l\'ordre que tu veux.';
 for(const[i,n,a,b]of[['bs',streak(),"jour d'affilée","jours d'affilée"],['bp',P.ok,'problème réussi','problèmes réussis'],['bg',P.games.length,'partie jouée','parties jouées']]){$(i).textContent=i==='bg'&&n>=40?'40+':n;$(i).nextElementSibling.textContent=n>1?b:a}
 const s=$('rgraph'),W=s.clientWidth||360,h=[900,...P.hist];s.setAttribute('viewBox',`0 0 ${W} 130`);const lo=Math.floor((Math.min(...h)-40)/100)*100,hi=Math.ceil((Math.max(...h)+40)/100)*100,y=v=>112-(v-lo)/(hi-lo)*96;
 s.innerHTML=[lo,hi].map(v=>`<path d="M44 ${y(v)}H${W}" stroke="#ffffff33"/><text x="0" y="${y(v)+5}" fill="#e9bfc4" font-size="14">${v}</text>`).join('')+(P.hist.length?`<path d="M${h.map((v,i)=>`${(48+i/(h.length-1)*(W-104)).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}" fill="none" stroke="#ffc145" stroke-width="3" stroke-linejoin="round"/><circle cx="${W-56}" cy="${y(P.r)}" r="5" fill="#ffc145"/><text x="${W-46}" y="${y(P.r)+6}" fill="#fff3e6" font-size="18" font-weight="800">${P.r}</text>`:`<text x="48" y="68" fill="#e9bfc4" font-size="15">Ta courbe démarre au 1er problème.</text>`);
 const w=Object.entries(P.th).filter(([,v])=>v[1]>=3).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).slice(0,5);
 $('weak').innerHTML=w.length?w.map(([k,v])=>{const q=Math.round(v[0]/v[1]*100);return`<div style="grid-template-columns:minmax(0,150px) minmax(0,1fr) 48px"><span>${TH[k][0]}</span><i style="width:${q}%;background:#1b8f92"></i><strong>${q} %</strong></div>`}).join(''):'<small>Tes thèmes les plus faibles apparaîtront ici après quelques problèmes.</small>';
 $('glist').innerHTML=P.games.length?P.games.slice(-8).reverse().map(g=>`<div><strong>${g.r===1?'Gagné':g.r===0?'Perdu':'Nulle'}</strong><span>${FOES[g.f]?.n||'Octave'}, ${(LV[g.l]?.n||'').toLowerCase()}</span><span>${g.a==null?'–':(+g.a)+' %'}</span></div>`).join(''):'<small>Ta première partie s\'affichera ici avec ta précision.</small>'}

/* ---------- menus et démarrage ---------- */
$('level').innerHTML=[6,0,1,2,3,4,5].map(i=>`<option value="${i}">${LV[i].n}</option>`).join('');$('level').value=store.get('coach.lvl',0);
function levelNote(){const i=+$('level').value;$('lnote').textContent=i===6?`Force ${P.bot} sur 100. Elle monte quand tu gagnes, elle descend quand tu perds.`:['Joue simple et rate beaucoup.','Fait encore des bêtises. À toi de les punir.','Rate peu de choses.','Il te faudra un plan.','Punit presque tout.','À pleine force. Bon courage.'][i]}
$('level').onchange=()=>{store.set('coach.lvl',+$('level').value);levelNote()};
function foes(){$('foes').innerHTML=Object.entries(FOES).map(([k,f])=>{let g;if(k==='octave'){const o=foeId,m=mood;foeId='octave';mood='';face('happy');g=$('face').innerHTML;foeId=o;mood=''}else g=frame(k,head(k,'happy'));return`<button data-f="${k}" aria-pressed="${k===foeId}"><svg viewBox="-7 -10 126 138" aria-hidden="true">${g.replace(/ id="oct"/,'')}</svg><b>${f.n}</b>${P.c.beat[k]?'<u></u>':''}</button>`}).join('');$('fnote').textContent=FOES[foeId].d}
$('foes').onclick=e=>{const b=e.target.closest('button');if(!b)return;foeId=b.dataset.f;store.set('coach.foe',foeId);document.querySelectorAll('#foes button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('fnote').textContent=FOES[foeId].d;mood='';tell(foeId==='octave'?say('hello0',SAY[0].hello):say('h_'+foeId,FOES[foeId].hello),'happy');sfx('move')};
$('clk').innerHTML=Object.entries(CLK).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');$('clk').value=store.get('coach.clk','0');$('clk').onchange=()=>store.set('coach.clk',$('clk').value);
for(const[i,c]of[['cw','w'],['cr','r'],['cb','b']])$(i).onclick=()=>{color=c;for(const x of['cw','cr','cb'])$(x).setAttribute('aria-pressed',x===i)};
$('play').onclick=()=>start();$('again').onclick=()=>ana?tab('analyse'):start();
$('resume').onclick=()=>{const g=store.get('coach.game');if(g)start(g)};
for(const[i,k]of[['oSound','sound'],['oVoice','voice'],['oWarn','warn'],['oBar','bar'],['oFx','fx']]){$(i).checked=opt[k];$(i).onchange=e=>{opt[k]=e.target.checked;store.set('coach.opt',opt);if(k==='sound')sfx('ok');if(k==='voice'){if(opt.voice)speak("D'accord, je te parle à voix haute.");else{tts?.stop();window.speechSynthesis?.cancel()}}}}
$('exp').onclick=async()=>{const t=JSON.stringify({coach:1,P,errs});try{await navigator.clipboard.writeText(t);$('expn').textContent='Copié. Colle-le dans l\'autre version.'}catch{$('imp').value=t;$('imp').select();$('expn').textContent='Copie le texte ci-dessous.'}};
$('impb').onclick=()=>{try{const d=JSON.parse($('imp').value);if(!d.coach||!d.P||!Array.isArray(d.P.games))throw 0;P={...P,...d.P};fix();for(const e of Object.values(d.errs||{}))if(e&&e.id&&e.fen&&e.best&&e.played)putErr(e);keep();$('imp').value='';progress();$('expn').textContent='Progression importée.'}catch{$('expn').textContent='Ce texte ne vient pas du coach. Recopie-le en entier.'}};
if(!store.get('coach.v3')){opt.warn=false;$('oWarn').checked=false;store.set('coach.opt',opt);store.set('coach.v3',1)}
const BOARDS={brique:['Brique','#f4dfc0','#bd6a4f'],bois:['Bois','#efd9b4','#a9764a'],ocean:['Océan','#dfeaec','#4f8aa3'],pre:['Prairie','#efeccb','#6d9152'],nuit:['Prune','#dccfe0','#7d5a94']};
const paint=()=>{const b=BOARDS[opt.board]||BOARDS.brique;B.style.setProperty('--sand',b[1]);B.style.setProperty('--brick',b[2]);document.querySelectorAll('#boards button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.b===(opt.board||'brique')))};
$('boards').innerHTML=Object.entries(BOARDS).map(([k,b])=>`<button data-b="${k}" aria-label="${b[0]}"><i style="background:conic-gradient(${b[2]} 25%,${b[1]} 0 50%,${b[2]} 0 75%,${b[1]} 0)"></i>${b[0]}</button>`).join('');$('boards').onclick=e=>{const b=e.target.closest('button');if(b){opt.board=b.dataset.b;store.set('coach.opt',opt);paint();sfx('move')}};paint();
const SETS={moderne:'Moderne',staunton:'Staunton',epais:'Épais',dessin:'Dessin',classique:'Classique'},dress=()=>{const k=SETS[opt.pieces]?opt.pieces:'moderne';document.documentElement.dataset.pieces=k;document.querySelectorAll('#sets button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.pieces===k))};
$('sets').innerHTML=Object.entries(SETS).map(([k,n])=>`<button data-pieces="${k}"><i class="wn"></i><i class="bq"></i><span>${n}</span></button>`).join('');$('sets').onclick=e=>{const b=e.target.closest('button');if(b){opt.pieces=b.dataset.pieces;store.set('coach.opt',opt);dress();sfx('move')}};dress();
