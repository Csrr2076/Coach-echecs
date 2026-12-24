/* Coeur : niveaux, phrases du coach, moteur, visage, voix, échiquier, analyse d'un coup. */
const $=i=>document.getElementById(i),pick=a=>a[Math.random()*a.length|0],wait=t=>new Promise(r=>setTimeout(r,t));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const START=new Chess().fen();

/* ---------- niveaux : T = part de hasard du bot, rnd = coups joués sans réfléchir, lim = sévérité ---------- */
const LV=[
 {n:'Novice',tone:0,T:170,rnd:.28,depth:4,mpv:12,lim:[10,16,25]},
 {n:'Débutant',tone:0,T:95,rnd:.13,depth:5,mpv:10,lim:[9,15,24]},
 {n:'Intermédiaire',tone:1,T:50,rnd:.04,depth:7,mpv:8,lim:[7,13,22]},
 {n:'Avancé',tone:1,T:24,rnd:0,depth:9,mpv:6,lim:[6,12,21]},
 {n:'Expert',tone:2,T:9,rnd:0,depth:12,mpv:4,lim:[5,10,20]},
 {n:'Maître',tone:2,T:0,rnd:0,depth:16,mpv:1,lim:[4,9,18]}];
const CLS={best:['Excellent','#0f7f86'],good:['Bien','#4d7d36'],ok:['Correct','#80606a'],inacc:['Imprécis','#a96a00'],mist:['Erreur','#cf5312'],blun:['Gaffe','#c01838']};
const PN={p:['pion',0],n:['cavalier',0],b:['fou',0],r:['tour',1],q:['dame',1],k:['roi',0]},VAL={p:1,n:3,b:3,r:5,q:9,k:100};
const un=(t,o='un')=>(PN[t][1]?{un:'une ',ton:'ta ',mon:'ma ',le:'la '}:{un:'un ',ton:'ton ',mon:'mon ',le:'le '})[o]+PN[t][0];
const fr=s=>s.replace(/[NBRQK]/g,c=>({N:'C',B:'F',R:'T',Q:'D',K:'R'})[c]);
const OPEN=Object.entries({'e4 e5 Nf3 Nc6 Bb5':'la partie espagnole','e4 e5 Nf3 Nc6 Bc4':'la partie italienne','e4 e5 Nf3 Nc6 d4':'la partie écossaise','e4 e5 Nf3 Nf6':'la défense russe','e4 e5 Nf3 d6':'la défense Philidor','e4 e5 f4':"le gambit du roi",'e4 e5 Nc3':'la partie viennoise','e4 c5':'la défense sicilienne','e4 e6':'la défense française','e4 c6':'la défense Caro-Kann','e4 d5':'la défense scandinave','e4 Nf6':"la défense Alekhine",'e4 d6':'la défense Pirc','d4 d5 c4':'le gambit dame','d4 d5 c4 c6':'la défense slave','d4 d5 Bf4':'le système de Londres','d4 Nf6 Bf4':'le système de Londres','d4 Nf6 c4 g6 Nc3 Bg7':'la défense est-indienne','d4 Nf6 c4 e6 Nc3 Bb4':'la défense nimzo-indienne','d4 f5':'la défense hollandaise','c4':"l'ouverture anglaise",'Nf3 d5 g3':"l'ouverture Réti"});

/* ---------- moteur : une file d'attente, une recherche à la fois ---------- */
const engine=(()=>{let w,cur=null,q=[],dead=false,up=false;
 const next=()=>{if(cur||!q.length||dead||!up)return;cur=q.shift();cur.lines=[];w.postMessage('setoption name MultiPV value '+cur.mpv);w.postMessage('position fen '+cur.fen);w.postMessage('go '+(cur.depth?'depth '+cur.depth+' ':'')+'movetime '+cur.ms)};
 const on=e=>{const l=String(e.data);if(l==='uciok'){up=true;return next()}if(!cur)return;
  if(l.startsWith('info')&&l.includes(' pv ')&&!/bound/.test(l)){const i=+(l.match(/multipv (\d+)/)?.[1]||1)-1,m=l.match(/score (cp|mate) (-?\d+)/);
   if(m)cur.lines[i]={cp:m[1]==='cp'?+m[2]:Math.sign(+m[2]||-1)*(10000-Math.abs(+m[2])*10),mate:m[1]==='mate'?+m[2]:null,pv:l.split(' pv ')[1].trim().split(' ')}}
  else if(l.startsWith('bestmove')){const c=cur;cur=null;c.ok(c.lines.filter(Boolean));next()}};
 const boot=(f,fail)=>{const fall=()=>{if(up||w!==me)return;me.terminate();fail()};let me;try{me=w=new Worker(f)}catch{return fail()}w.onmessage=on;w.onerror=fall;setTimeout(fall,15000);w.postMessage('uci')};
 boot('moteur.js',()=>{dead=true;q.splice(0).forEach(j=>j.ok([]));tell("Mon moteur n'a pas démarré. Recharge la page, ça suffit en général.",'worry')});
 return{go:(fen,o)=>new Promise(ok=>{if(dead)return ok([]);q.push({fen,mpv:1,ms:600,...o,ok});next()}),
  clear(){q.splice(0).forEach(j=>j.ok([]));if(cur&&up)w.postMessage('stop')},get dead(){return dead}}})();
const win=cp=>100/(1+Math.exp(-.00368208*cp));

/* ---------- le morse ---------- */
let mood='';
let face=function(m){if(m===mood)return;mood=m;
 const t=hatTone(),E={calm:[0,0,5],happy:[-3,3,5],wow:[-6,0,7],worry:[-2,-5,5],stern:[3,6,4],think:[-4,2,4]}[m],[y,a,r]=E;
 const hat=['<path d="M30 30Q56 -10 82 30Z" fill="#0f7f86"/><rect x="26" y="25" width="60" height="11" rx="5.5" fill="#ffc145"/><circle cx="56" cy="8" r="7" fill="#fff3e6"/>','<path d="M24 28Q26 8 60 9Q92 10 86 26Q56 36 24 28Z" fill="#c01838"/><path d="M58 10l3-7" stroke="#c01838" stroke-width="4" stroke-linecap="round"/>','<path d="M35 2h42l-3 27H38Z" fill="#22060f"/><path d="M37 20h38l-1 8H38Z" fill="#ffc145"/><rect x="22" y="26" width="68" height="7" rx="3.5" fill="#22060f"/>'][t];
 const eye=x=>m==='happy'?`<path d="M${x-6} 52q6-8 12 0" fill="none" stroke="#2a0a14" stroke-width="3.5" stroke-linecap="round"/>`:`<g class="eye"><circle cx="${x}" cy="50" r="${r}" fill="#2a0a14"/><circle cx="${x+(m==='think'?2:1.5)}" cy="${m==='think'?46.5:48}" r="1.7" fill="#fff"/></g>`;
 $('face').innerHTML=`<path d="M4 128Q6 92 56 90Q106 92 108 128Z" fill="#0f7f86"/><path d="M34 93L56 122L78 93Z" fill="#fff3e6"/><path d="M50 100l6 5 6-5v11l-6-4-6 4Z" fill="#c01838"/>
 <path d="M16 62Q14 20 56 20Q98 20 96 62Q96 104 56 104Q16 104 16 62Z" fill="#a9705f"/><path d="M80 28Q98 38 96 62Q96 104 56 104Q88 90 80 28Z" fill="#8c574b"/>
 ${hat}${eye(38)}${eye(74)}
 <path d="M29 ${41+y+a}L46 ${41+y-a+(m==='stern'?4:0)}M83 ${41+y+a}L66 ${41+y-a+(m==='stern'?4:0)}" stroke="#5a2d28" stroke-width="4.5" stroke-linecap="round" ${m==='stern'?'transform="translate(0,-3)"':''}/>
 ${m==='wow'?'<ellipse cx="56" cy="91" rx="8" ry="8" fill="#5b1022"/>':m==='worry'?'<path d="M46 95q10-8 20 0" stroke="#5b1022" stroke-width="3.5" fill="none" stroke-linecap="round"/>':'<path d="M44 88q12 12 24 0Z" fill="#5b1022"/>'}
 <path d="M42 80l3 27q4 3 6-1l1-26ZM70 80l-3 27q-4 3-6-1l-1-26Z" fill="#fff3e6"/>
 <ellipse cx="42" cy="73" rx="19" ry="14" fill="#e0ae96"/><ellipse cx="70" cy="73" rx="19" ry="14" fill="#d59d85"/>
 <path d="M47 60q9-5 18 0q-2 9-9 9t-9-9Z" fill="#4a1a20"/><path d="M34 71h.1M41 77h.1M32 79h.1M78 71h.1M71 77h.1M80 79h.1" stroke="#7d4a3f" stroke-width="3.4" stroke-linecap="round"/>`}

/* ---------- parole ---------- */
let tts=null;const opt={voice:false,warn:true,bar:true,sound:true,...store.get('coach.opt',{})};
function speak(t){if(!opt.voice)return;
 if(tts){tts.speak(t).catch(()=>{});return}
 if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';speechSynthesis.speak(u)}}
/* ---------- sons ---------- */
let ac=null;
function sfx(k){if(!opt.sound)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 const n=(f,t,d,v=.12,ty='triangle')=>{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f,s);if(d<.09)o.frequency.exponentialRampToValueAtTime(f*.5,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d)};
 ({move:()=>n(300,0,.07,.25),cap:()=>{n(200,0,.08,.3);n(480,.02,.06,.15,'square')},check:()=>{n(300,0,.07,.25);n(740,.06,.13,.16);n(740,.2,.2,.16)},mate:()=>{n(196,0,.5,.18);n(247,.02,.5,.14);n(294,.04,.5,.14);n(98,.3,.9,.2)},ok:()=>{n(523,0,.12);n(659,.09,.12);n(784,.18,.25)},bad:()=>{n(220,0,.16,.14);n(165,.13,.26,.14)},end:()=>{n(392,0,.2);n(523,.15,.2);n(659,.3,.45)}})[k]()}catch{}}
const sfxMove=(m,g)=>sfx(g.isCheckmate()?'mate':g.isCheck()?'check':m.captured?'cap':'move');
function tell(t,m='calm',cls,quiet){const b=$('talk');b.textContent='';const p=document.createElement('p');
 if(cls){const k=document.createElement('b'),c=CLS[cls]||[cls,'#e0223f'];k.textContent=c[0];k.style.background=c[1];p.append(k)}
 p.append(t);b.append(p);b.scrollTop=0;face(m);const f=$('face');f.classList.remove('bob');void f.getBoundingClientRect();f.classList.add('bob');if(!quiet)speak(t)}
function more(t){const p=document.createElement('p');p.textContent=t;$('talk').append(p)}

/* ---------- échiquier ---------- */
const B=$('board');let flip=false,els=[],sel=null,hintSq=[],cross=[],arrow=null,threat=null,view=null,onMove=null,canMove=()=>false;
const names=[];for(let r=8;r;r--)for(const f of'abcdefgh')names.push(f+r);
const xy=s=>{let x=s.charCodeAt(0)-97,y=8-s[1];return flip?[7-x,7-y]:[x,y]};
const sqEl={};
function squares(){B.textContent='';els=[];for(const s of flip?[...names].reverse():names){const b=document.createElement('button'),[x,y]=xy(s);b.className='s'+((x+y)%2?' d':'');b.dataset.s=s;
  if(!x)b.innerHTML+=`<em class="r">${s[1]}</em>`;if(y===7)b.innerHTML+=`<em class="f">${s[0]}</em>`;sqEl[s]=b;B.append(b)}
 B.insertAdjacentHTML('beforeend','<svg id="arrows" viewBox="0 0 8 8"></svg>')}
function draw(g,last){view=g;const want={};for(const row of g.board())for(const p of row)if(p)want[p.square]=p.color+p.type;
 const free=[];els=els.filter(e=>{if(want[e.sq]===e.c){delete want[e.sq];return true}free.push(e);return false});
 for(const s in want){let i=last&&s===last.to?free.findIndex(e=>e.sq===last.from&&e.c===want[s]):-1;if(i<0)i=free.findIndex(e=>e.c===want[s]);
  let e=i>=0?free.splice(i,1)[0]:null;if(!e){e={c:want[s],d:document.createElement('div')};e.d.className='pc '+e.c;B.append(e.d)}e.sq=s;els.push(e)}
 free.forEach(e=>e.d.remove());place();marks(last)}
function place(){for(const e of els){const[x,y]=xy(e.sq);e.d.style.transform=`translate(${x*100}%,${y*100}%)${e.dead?' rotate(90deg)':''}`}}
let lastMv=null;
function marks(last=lastMv){lastMv=last;const g=view,to=sel?g.moves({square:sel,verbose:true}):[];let k=null;if(g.isCheck())k=g.findPiece({type:'k',color:g.turn()})[0];
 const by=k?g.attackers(k,g.turn()==='w'?'b':'w'):[],can=new Set(k&&!sel&&canMove()?g.moves({verbose:true}).map(m=>m.from):[]);
 for(const s of names){const c=sqEl[s].classList,m=to.find(m=>m.to===s);c.toggle('last',!!last&&(s===last.from||s===last.to));c.toggle('sel',s===sel);c.toggle('to',!!m);c.toggle('cap',!!m&&!!m.captured);c.toggle('chk',s===k);c.toggle('hint',hintSq.includes(s));c.toggle('x',cross.includes(s));c.toggle('can',can.has(s));
  const p=g.get(s);sqEl[s].setAttribute('aria-label',s+(p?', '+PN[p.type][0]+(p.color==='w'?' blanc':' noir'):''))}
 let h='';for(const[ar,co]of[[arrow,'#0f7f86'],[threat,'#c01838'],...by.map(q=>[q+k,'#e0223f'])])if(ar){const[a,b]=xy(ar.slice(0,2)),[c,d]=xy(ar.slice(2,4)),L=Math.hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L,X=c+.5,Y=d+.5;
  h+=`<path d="M${a+.5} ${b+.5}L${X-u*.35} ${Y-v*.35}" stroke="${co}" stroke-width=".17" opacity=".9"/><path d="M${X} ${Y}L${X-u*.42-v*.24} ${Y-v*.42+u*.24}L${X-u*.42+v*.24} ${Y-v*.42-u*.24}Z" fill="${co}" opacity=".95"/>`}
 $('arrows').innerHTML=h}
const at=e=>{const r=B.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*8|0,y=(e.clientY-r.top)/r.height*8|0;if(e.clientX<r.left||e.clientY<r.top||x>7||y>7)return null;return String.fromCharCode(97+(flip?7-x:x))+(flip?y+1:8-y)};
let drag=null;
async function attempt(from,to){const ms=view.moves({square:from,verbose:true}).filter(m=>m.to===to);sel=null;if(!ms.length){marks();refuse(from,to);return false}
 let pr=ms[0].promotion;if(pr){pr=await promo(ms[0].color);if(!pr){place();marks();return true}}onMove({from,to,promotion:pr});return true}
function promo(c){return new Promise(ok=>{const d=document.createElement('div');d.id='promo';for(const t of'qrbn'){const b=document.createElement('button');b.className=c+t;b.setAttribute('aria-label',PN[t][0]);b.onclick=e=>{e.stopPropagation();d.remove();ok(t)};d.append(b)}d.onclick=()=>{d.remove();ok(null)};B.append(d)})}
// Explique un coup interdit : roi en échec, pièce clouée, case contrôlée
function refuse(from,to){const g=view,p=g.get(from);if(!p)return;const opp=p.color==='w'?'b':'w',k=g.findPiece({type:'k',color:p.color})[0];
 if(p.type==='k'&&to&&g.attackers(to,opp).length&&Math.abs(to.charCodeAt(0)-from.charCodeAt(0))<2&&Math.abs(to[1]-from[1])<2)return flash('Case contrôlée : ton roi y serait en échec','warn');
 if(g.isCheck())return flash(p.type==='k'?'Ton roi ne peut pas aller là':"Ton roi est en échec : ce coup ne le sauve pas",'warn');
 if(p.type!=='k'){const h=new Chess(g.fen());h.remove(from);if(h.attackers(k,opp).length&&!g.moves({square:from}).length)return flash(`${'Pièce clouée : elle'} protège ton roi`,'warn')}}
let ftimer;function flash(t,kind){$('flash')?.remove();const d=document.createElement('div');d.id='flash';d.className=kind||'';d.setAttribute('role','status');d.textContent=t;B.append(d);clearTimeout(ftimer);ftimer=setTimeout(()=>d.remove(),kind==='warn'?1900:1500)}
function tap(s){const p=view.get(s);if(sel&&sel!==s&&!(p&&p.color===view.turn())&&!view.moves({square:sel,verbose:true}).some(m=>m.to===s))refuse(sel,s);if(sel&&sel!==s&&view.moves({square:sel,verbose:true}).some(m=>m.to===s))return attempt(sel,s);
 sel=p&&p.color===view.turn()&&sel!==s?s:null;marks()}
B.addEventListener('pointerdown',e=>{if($('promo')||!canMove())return;const s=at(e);if(!s)return;const p=view.get(s),was=sel;
 if(p&&p.color===view.turn()){sel=s;marks();if(!view.moves({square:s}).length)refuse(s);drag={s,was,el:els.find(x=>x.sq===s),x:e.clientX,y:e.clientY,id:e.pointerId,on:false};B.setPointerCapture(e.pointerId)}else tap(s)});
B.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.on=true;const r=B.getBoundingClientRect(),z=r.width/8;drag.el.d.classList.add('drag');drag.el.d.style.transform=`translate(${e.clientX-r.left-z/2}px,${e.clientY-r.top-z*.8}px) scale(1.15)`});
const drop=e=>{if(!drag)return;const d=drag;drag=null;d.el.d.classList.remove('drag');const s=e.type==='pointerup'?at(e):null;
 if(d.on){place();if(s&&s!==d.s&&canMove())attempt(d.s,s)}else if(d.was===d.s){sel=null;marks()}};
B.addEventListener('pointerup',drop);B.addEventListener('pointercancel',drop);
B.addEventListener('click',e=>{if(e.detail===0&&canMove()&&e.target.dataset.s)tap(e.target.dataset.s)});

/* ---------- analyse d'un coup ---------- */
const mat=(g,c)=>g.board().flat().reduce((n,p)=>p&&p.type!=='k'?n+(p.color===c?1:-1)*VAL[p.type]:n,0);
const uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
// gain matériel du camp c le long d'une variante, arrêtée sur une position calme
function swing(fen,pv,c){const g=new Chess(fen),a=mat(g,c),sans=[];let v=a;for(const u of pv.slice(0,8)){let m;try{m=g.move(uci(u))}catch{break}sans.push(fr(m.san));if(!m.captured&&!m.promotion&&!g.isCheck()){v=mat(g,c);if(sans.length>1)break}else v=mat(g,c)}return{d:v-a,sans}}
const danger=(g,me)=>{const opp=me==='w'?'b':'w';let t=null;for(const row of g.board())for(const p of row)if(p&&p.color===me&&p.type!=='k'&&p.type!=='p'){const a=g.attackers(p.square,opp);if(!a.length)continue;const lo=Math.min(...a.map(s=>VAL[g.get(s).type]));if((!g.attackers(p.square,me).length||lo<VAL[p.type])&&(!t||VAL[p.type]>VAL[t.type]))t=p}return t};

