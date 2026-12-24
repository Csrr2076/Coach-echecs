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
const CLS={bril:['Brillant','#0fa396'],great:['Super coup','#3b74c4'],best:['Meilleur coup','#4b8f34'],exc:['Excellent','#5f9a3f'],good:['Bien','#74905c'],book:['Théorie','#99704d'],ok:['Jouable','#80606a'],forced:['Forcé','#80606a'],inacc:['Imprécision','#d99a14'],mist:['Erreur','#dd711c'],miss:['Occasion manquée','#d04a74'],blun:['Gaffe','#c01838']};
// Pastille de chaque type de coup, dessinée ici
const ico=c=>{const t={bril:'!!',great:'!',inacc:'?!',mist:'?',blun:'??'}[c],d={best:'<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8Z" fill="#fff"/>',exc:'<path d="M9 20V10.500l4-7c2 0 2.500 1.500 2 3.200L14.300 9.500H19c1.500 0 2 1.300 1.700 2.500L19 18.500c-.3 1-1 1.500-2 1.500ZM3.500 11H7v9H3.500Z" fill="#fff"/>',good:'<path d="M5 12.500l4.700 4.700L19 7.500" stroke="#fff" stroke-width="3.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',book:'<path d="M12 6.500C10 5 7 4.600 4 5v13c3-.4 6 0 8 1.500 2-1.500 5-1.900 8-1.500V5c-3-.4-6 0-8 1.500Z" fill="#fff"/><path d="M12 7v12" stroke="#99704d" stroke-width="1.600"/>',miss:'<path d="M7 7l10 10M17 7L7 17" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/>'}[c]||'<circle cx="12" cy="12" r="3" fill="#fff"/>';
 return`<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="${CLS[c][1]}"/>${t?`<text x="12" y="17.500" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="${t.length>1?14.5:17}" letter-spacing="-.5" fill="#fff">${t}</text>`:`<g transform="translate(2.400 2.400) scale(.8)">${d}</g>`}</svg>`};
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
let tts=null;const opt={voice:false,warn:false,bar:true,sound:true,fx:true,...store.get('coach.opt',{})};
function speak(t){if(!opt.voice)return;
 if(tts){tts.speak(t).catch(()=>{});return}
 if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';speechSynthesis.speak(u)}}
/* ---------- sons ---------- */
let ac=null;
let nz=null,combo=0;
function sfx(k){if(!opt.sound)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 if(!nz){nz=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const env=(v,s,d)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.002);g.gain.exponentialRampToValueAtTime(.0001,s+d);g.connect(ac.destination);return g},
 wood=(f,v=.8,t=0,d=.06)=>{const s=ac.currentTime+t,n=ac.createBufferSource(),b=ac.createBiquadFilter(),o=ac.createOscillator();n.buffer=nz;b.type='bandpass';b.frequency.value=f*(1+Math.random()*.06);b.Q.value=2.2;n.connect(b).connect(env(v,s,d));n.start(s);n.stop(s+d);o.frequency.setValueAtTime(f*.3,s);o.frequency.exponentialRampToValueAtTime(f*.18,s+d);o.connect(env(v*.35,s,d*1.3));o.start(s);o.stop(s+d*1.4)},
 bell=(f,t=0,d=.4,v=.09)=>{for(const[m,w]of[[1,1],[2.01,.35],[3.02,.12]]){const s=ac.currentTime+t,o=ac.createOscillator();o.type='sine';o.frequency.value=f*m;o.connect(env(v*w,s,d/m**.5));o.start(s);o.stop(s+d)}},st=n=>2**(n/12);
 ({move:()=>wood(1050),foe:()=>wood(820,.7),cap:()=>{wood(1700,.9,0,.045);wood(700,.8,.03,.08)},castle:()=>{wood(1050);wood(900,.75,.1)},check:()=>{wood(1050);bell(880,.03,.22,.08);bell(880,.15,.28,.07)},promo:()=>{wood(1050);[0,4,7,12].forEach((n,i)=>bell(523*st(n),.05+i*.06,.3,.06))},mate:()=>{wood(600,1,0,.12);[0,-3,-7].forEach((n,i)=>bell(330*st(n),i*.12,.7,.09))},
  ok:()=>{const b=523*st(Math.min(combo,9));bell(b,0,.25);bell(b*1.26,.07,.25);bell(b*1.5,.14,.45)},bad:()=>{wood(300,.9,0,.12);bell(196,.02,.25,.09)},start:()=>{wood(800,.6);wood(1000,.6,.07);wood(1200,.7,.14)},bril:()=>[0,4,7,11,14,19].forEach((n,i)=>bell(660*st(n),i*.055,.6,.06)),great:()=>[0,7,12].forEach((n,i)=>bell(587*st(n),i*.06,.4,.07)),tick:()=>wood(2200,.25,0,.02),
  win:()=>{[0,4,7,12,7,12,16].forEach((n,i)=>bell(523*st(n),i*.1,i>5?1.1:.4,.09))},end:()=>[0,-2,-5].forEach((n,i)=>bell(440*st(n),i*.16,.6,.08))})[k]()}catch{}}
/* ---------- effets : vibration, éclats, confettis ---------- */
const calm=()=>!opt.fx||matchMedia('(prefers-reduced-motion:reduce)').matches;
const buzz=n=>{try{if(navigator.vibrate)navigator.vibrate(n);else $('hap')?.click()}catch{}};
function burst(sq,cols,n=10,far=1){if(calm()||B.hidden)return;const[x,y]=xy(sq),w=B.clientWidth/8;for(let i=0;i<n;i++){const d=document.createElement('i'),a=Math.random()*6.283,r=w*(.6+Math.random()*.9)*far,z=w*(.1+Math.random()*.12);d.className='bit';d.style.cssText=`left:${(x+.5)*w}px;top:${(y+.5)*w}px;width:${z}px;height:${z}px;background:${cols[i%cols.length]}`;B.append(d);const an=d.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r+w*.3}px) scale(.2) rotate(200deg)`,opacity:0}],{duration:420+Math.random()*260,easing:'cubic-bezier(.1,.8,.3,1)'});an.onfinish=()=>d.remove()}}
function ring(sq,col){if(calm())return;const[x,y]=xy(sq),d=document.createElement('i');d.className='ringfx';d.style.cssText=`left:${x*12.5}%;top:${y*12.5}%;border-color:${col}`;B.append(d);d.animate([{transform:'scale(.6)',opacity:1},{transform:'scale(2.1)',opacity:0}],{duration:620,easing:'ease-out'}).onfinish=()=>d.remove()}
function confetti(){if(calm())return;const c=document.createElement('canvas'),W=c.width=innerWidth,H=c.height=innerHeight,x=c.getContext('2d');c.id='conf';document.body.append(c);const col=['#ffc145','#fff3e6','#0fa396','#c01838','#3b74c4'],p=Array.from({length:130},(_,i)=>({x:W/2+(Math.random()-.5)*W*.5,y:H*.42,u:(Math.random()-.5)*13,v:-7-Math.random()*12,r:Math.random()*6,s:5+Math.random()*7,c:col[i%5]}));let t0=0,pt=0;
 const f=t=>{t0||=t;const k=Math.min(3,(t-(pt||t))/16.7);pt=t;x.clearRect(0,0,W,H);for(const q of p){q.v+=.38*k;q.u*=.985;q.x+=q.u*k;q.y+=q.v*k;if(q.v>5)q.v=5;q.r+=.15*k;x.save();x.translate(q.x,q.y);x.rotate(q.r);x.fillStyle=q.c;x.fillRect(-q.s/2,-q.s/2*Math.cos(q.r*2),q.s,q.s*Math.cos(q.r*2));x.restore()}t-t0<3600?requestAnimationFrame(f):c.remove()};requestAnimationFrame(f)}
function sfxMove(m,g,mine){sfx(g.isCheckmate()?'mate':m.promotion?'promo':g.isCheck()?'check':m.captured?'cap':/^O/.test(m.san)?'castle':mine===false?'foe':'move');if(m.captured)burst(m.to,m.color==='w'?['#3d2f30','#6d5757','#ffc145']:['#fff8ec','#e3cfae','#ffc145'],9);buzz(m.captured||g.isCheck()?18:8)}
function tell(t,m='calm',cls,quiet,san){const b=$('talk');b.textContent='';if(cls){const h=document.createElement('p');h.className='head';if(CLS[cls]){h.innerHTML=ico(cls);h.append(san?fill(HEAD[cls],{x:fr(san)}):CLS[cls][0]);h.style.color=`color-mix(in srgb,${CLS[cls][1]} 72%,#2a0a14)`}else{h.append(cls);h.style.color='#c01838'}b.append(h)}
 if(t){const p=document.createElement('p');p.append(t);b.append(p)}b.scrollTop=0;const y=b.parentElement;y.classList.remove('popin');void y.offsetWidth;y.classList.add('popin');face(m);const f=$('face');f.classList.remove('bob');void f.getBoundingClientRect();f.classList.add('bob');if(!quiet)speak(t)}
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
 free.forEach(e=>{if(last&&e.sq===last.to&&!calm()){e.d.classList.add('gone');setTimeout(()=>e.d.remove(),170)}else e.d.remove()});place();marks(last)}
function place(){for(const e of els){const[x,y]=xy(e.sq);e.d.style.transform=`translate(${x*100}%,${y*100}%)${e.dead?' rotate(90deg)':''}`}}
let lastMv=null;
function marks(last=lastMv){lastMv=last;const g=view,to=sel?g.moves({square:sel,verbose:true}):[];let k=null;if(g.isCheck())k=g.findPiece({type:'k',color:g.turn()})[0];
 const by=k?g.attackers(k,g.turn()==='w'?'b':'w'):[];
 for(const s of names){const c=sqEl[s].classList,m=to.find(m=>m.to===s);c.toggle('last',!!last&&(s===last.from||s===last.to));c.toggle('sel',s===sel);c.remove('over');c.toggle('to',!!m);c.toggle('cap',!!m&&!!m.captured);c.toggle('chk',s===k);c.toggle('hint',hintSq.includes(s));c.toggle('x',cross.includes(s));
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
B.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.on=true;const r=B.getBoundingClientRect(),z=r.width/8;drag.el.d.classList.add('drag');const o=at(e);if(o!==drag.o){if(drag.o)sqEl[drag.o].classList.remove('over');if(o)sqEl[o].classList.add('over');drag.o=o}drag.el.d.style.transform=`translate(${e.clientX-r.left-z/2}px,${e.clientY-r.top-z*1.05}px) scale(1.5)`});
const drop=e=>{if(!drag)return;const d=drag;drag=null;d.el.d.classList.remove('drag');if(d.o)sqEl[d.o].classList.remove('over');const s=e.type==='pointerup'?at(e):null;
 if(d.on){place();if(s&&s!==d.s&&canMove())attempt(d.s,s)}else if(d.was===d.s){sel=null;marks()}};
B.addEventListener('pointerup',drop);B.addEventListener('pointercancel',drop);
B.addEventListener('click',e=>{if(e.detail===0&&canMove()&&e.target.dataset.s)tap(e.target.dataset.s)});

/* ---------- analyse d'un coup ---------- */
const mat=(g,c)=>g.board().flat().reduce((n,p)=>p&&p.type!=='k'?n+(p.color===c?1:-1)*VAL[p.type]:n,0);
const uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
// gain matériel du camp c le long d'une variante, arrêtée sur une position calme
function swing(fen,pv,c){const g=new Chess(fen),a=mat(g,c),sans=[];let v=a;for(const u of pv.slice(0,8)){let m;try{m=g.move(uci(u))}catch{break}sans.push(fr(m.san));if(!m.captured&&!m.promotion&&!g.isCheck()){v=mat(g,c);if(sans.length>1)break}else v=mat(g,c)}return{d:v-a,sans}}
const danger=(g,me)=>{const opp=me==='w'?'b':'w';let t=null;for(const row of g.board())for(const p of row)if(p&&p.color===me&&p.type!=='k'&&p.type!=='p'){const a=g.attackers(p.square,opp);if(!a.length)continue;const lo=Math.min(...a.map(s=>VAL[g.get(s).type]));if((!g.attackers(p.square,me).length||lo<VAL[p.type])&&(!t||VAL[p.type]>VAL[t.type]))t=p}return t};

