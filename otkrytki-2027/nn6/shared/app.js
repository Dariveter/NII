const IMG=Object.fromEntries(['gpt','claude','gemini','star','robot_down','robot_up','robot_back'].map(k=>[k,'../shared/img/'+k+'.webp']));
const $=s=>document.querySelector(s), root=document.documentElement, body=document.body;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,RM?Math.min(ms,60):ms));
const anim=(el,kf,ms,o={})=>el.animate(kf,{duration:RM?1:ms,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards',...o}).finished;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rnd=(a,b)=>a+Math.random()*(b-a), TAU=Math.PI*2;
let vert=false,W=500,H=680,stage='env';

/* ---------- тексты ---------- */
$('#to').textContent=D.to; $('#where').textContent=D.where;
const nb=s=>s.replace(/(^|[ («])([А-Яа-яЁё]{1,2}) /g,'$1$2\u00a0');
const words=s=>nb(s).split(' ').map(w=>{const e=document.createElement('w');e.textContent=w+' ';return e});
{const t=$('#txt'),h=document.createElement('h1');h.append(...words(D.greeting));t.append(h);
 for(const p of D.letter){const e=document.createElement('p');e.append(...words(p));t.append(e)}
 t.querySelectorAll('w').forEach((w,i)=>w.style.transitionDelay=(RM?0:i*55)+'ms')}
$('#go b').textContent=D.lights.idle; $('#slip p').textContent=D.slip;

/* ---------- рисунки ---------- */
{let s='';for(let i=0;i<24;i++){const a=i*15*Math.PI/180,b=(i*15+7.5)*Math.PI/180,c=[250,300];s+=`<path d="M${c}L${c[0]+900*Math.cos(a)} ${c[1]+900*Math.sin(a)}L${c[0]+900*Math.cos(b)} ${c[1]+900*Math.sin(b)}Z"/>`}$('#rays').innerHTML=s;
 s='';for(const [x,y,r] of [[52,330,13],[448,250,15],[430,400,9],[80,455,8],[462,505,11],[38,215,8],[405,470,6],[110,395,5]]){s+=`<g transform="translate(${x} ${y})">`;for(let i=0;i<6;i++)s+=`<path transform="rotate(${i*60})" d="M0 0V${-r}M0 ${-r*.55}l${-r*.28} ${-r*.26}M0 ${-r*.55}l${r*.28} ${-r*.26}"/>`;s+='</g>'}$('#flakes').innerHTML=s;
 s='';for(let i=0;i<60;i++)s+=`<path stroke-width="${i%5?1:2.600}" transform="rotate(${i*6})" d="M0-90V${i%5?-86:-82}"/>`;$('#ticks').innerHTML=s;
 s='';for(let i=1;i<13;i++){const a=i*30*Math.PI/180;s+=`<text x="${68.500*Math.sin(a)}" y="${-68.500*Math.cos(a)+8.500}">${i}</text>`}$('#nums').innerHTML=s}
/* почтовый индекс: трафаретные цифры */
{const P={a:'M0 0H20',b:'M20 0V20',c:'M20 20V40',d:'M0 40H20',e:'M0 20V40',f:'M0 0V20',g:'M0 20H20',h:'M20 0L0 20',i:'M20 20L0 40'},G={0:'abcdef',1:'hbc',2:'abid',3:'ahgi',4:'fgbc',5:'afgcd',6:'hgcde',7:'ahe',8:'abcdefg',9:'abfgi'};
 let s='';[...'002027'].forEach((d,k)=>{s+=`<g transform="translate(${8+k*38} 11)" fill="none"><g stroke="#b9ad8b" stroke-width="1.600" stroke-dasharray="1.600 3">${Object.values(P).map(p=>`<path d="${p}"/>`).join('')}</g><g stroke="#26326F" stroke-width="3.400" stroke-linecap="round">${[...G[d]].map(c=>`<path d="${P[c]}"/>`).join('')}</g></g>`});$('#index').innerHTML=s}

/* ---------- размеры ---------- */
function size(){
 const vw=innerWidth,vh=innerHeight;vert=vw/vh<.95;root.classList.toggle('v',vert);
 if(vert){H=Math.min((vh-(vw<600?58:90))/2,vw*.94*1.18);W=Math.min(vw*.94,H*1.18)}
 else if(vh<520){H=vh*.92;W=Math.min((vw-124)/2,H*1.2)}
 else{H=Math.min(vh*.87,vw*.46*1.32);W=H/1.32}
 const EW=Math.min(vw*.92,vh*.98,680);
 for(const [k,v] of Object.entries({W,H,EW,EH:EW*.68}))root.style.setProperty('--'+k,Math.round(v)+'px');
 W=Math.round(W);H=Math.round(H);
 if(stage==='cover')$('#card').style.transform=closedT();
 if(stage==='env')$('#card').style.transform='';
 fitText();layoutTree();for(const c of [snowC,fxC])fitCanvas(c);
}
const closedT=(s=1,y=0)=>vert?`translateY(${-H/2*s+y}px) scale(${s})`:`translate(${-W/2*s}px,${y}px) scale(${s})`;
function fitText(){const t=$('#txt');let lo=11,hi=42;for(let i=0;i<8;i++){const m=(lo+hi)/2;t.style.fontSize=m+'px';t.scrollHeight<=t.clientHeight+1&&t.scrollWidth<=t.clientWidth+1?lo=m:hi=m}t.style.fontSize=lo+'px'}
function fitCanvas(c){const d=Math.min(devicePixelRatio||1,2),r=c.el.parentNode===body?{width:innerWidth,height:innerHeight}:{width:c.el.offsetWidth,height:c.el.offsetHeight};c.w=r.width;c.h=r.height;c.el.width=c.w*d;c.el.height=c.h*d;c.x.setTransform(d,0,0,d,0,0)}
const mk=id=>{const el=$(id);return{el,x:el.getContext('2d'),w:0,h:0}};
const snowC=mk('#snow'),fxC=mk('#fx'),wireC=mk('#wire'),tsnowC=mk('#tsnow');

/* ---------- звук ---------- */
let ac,master,wet,muted=false;
function audio(){if(ac)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.gain.value=muted?0:.8;
 const comp=ac.createDynamicsCompressor();master.connect(comp).connect(ac.destination);
 const n=ac.sampleRate*2.200,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}
 const cv=ac.createConvolver();cv.buffer=b;wet=ac.createGain();wet.gain.value=.28;wet.connect(cv).connect(master);ac.resume()}
const hz=m=>440*Math.pow(2,(m-69)/12);
function tone(f,t,g,dec,parts){if(!ac)return;for(const [r,a,k] of parts){const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=f*r;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g*a,t+.004);e.gain.exponentialRampToValueAtTime(1e-4,t+dec*k);o.connect(e);e.connect(master);e.connect(wet);o.start(t);o.stop(t+dec*k+.05)}}
const BOX=[[1,1,1],[2.010,.22,.6],[4.020,.28,.28],[6.700,.07,.12]],BELL=[[.5,.45,1.300],[1,1,1],[1.190,.42,.8],[1.500,.28,.7],[2,.5,.6],[2.740,.24,.4],[4.070,.12,.25]],GLASS=[[1,1,1],[2.760,.55,.55],[5.400,.3,.3]];
const box=(m,t,g=.16,d=1.700)=>tone(hz(m),t,g,d,BOX);
const glass=(v=.5)=>ac&&tone(rnd(1900,3100),ac.currentTime,.07*v,.7,GLASS);
function noise(dur,f,g,q=.7){if(!ac)return;const t=ac.currentTime,n=ac.sampleRate*dur,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(.4+.6*Math.random()**6)*Math.sin(Math.PI*i/n);const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),e=ac.createGain();s.buffer=b;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;e.gain.value=g;s.connect(fl).connect(e).connect(master);s.start(t)}
const tick=()=>ac&&noise(.03,2600,.5,3);
/* «В лесу родилась ёлочка», Л. Бекман, 1905. Все ноты — восьмые, конец строки тянется */
const MEL=[72,81,81,79,81,77,72,72, 72,81,81,82,79,84, 72,74,74,82,82,81,79,77, 72,81,81,79,81,77];
const LEN=MEL.map((_,i)=>i===13||i===27?3:1), E8=.27;
const BASS=[[53,57],[53,57],[53,48],[48,52],[46,50],[48,53],[53,48],[53,57]];
function verse(t0,{oct=0,bass=true,g=.16}={}){let p=0;MEL.forEach((m,i)=>{box(m+oct,t0+p*E8,g);p+=LEN[i]});
 if(bass)BASS.forEach((b,k)=>{b.forEach((m,j)=>{const t=t0+(1+k*4+j*2)*E8;box(m,t,.1,2);box(m+(j?7:12),t+E8,.045,1.200)})});return p*E8}
let loopOn=false;
function loop(n=0){if(!ac||!loopOn)return;const t=ac.currentTime+.1,d=verse(t,{oct:n%3===1?12:0,g:n%3===1?.09:.15});setTimeout(()=>loop(n+1),(d+(n%3===2?4:1.100))*1000)}
document.addEventListener('visibilitychange',()=>ac&&(document.hidden?ac.suspend():ac.resume()));
$('#snd').onclick=()=>{muted=!muted;$('#snd').classList.toggle('muted',muted);if(ac)master.gain.setTargetAtTime(muted?0:.8,ac.currentTime,.05)};
$('#again').onclick=()=>location.reload();

/* ---------- конверт ---------- */
const hint=t=>{const h=$('#hint');if(t){h.textContent=t;h.classList.remove('off')}else h.classList.add('off')};
$('#envFront').onclick=async()=>{
 if(stage!=='env')return;stage='fly';audio();body.classList.add('started');hint('');noise(.35,1800,.22);
 const f=$('#envFront'),[bk,pk,fl]=['.envB','.envP','.flap'].map($),card=$('#card'),EH=f.offsetHeight,parts=[bk,pk,fl];
 const P='perspective(1600px) ';f.style.rotate='0deg';
 await anim(f,[{transform:P+'rotateY(0)'},{transform:P+'rotateY(90deg)'}],320,{easing:'ease-in'});
 f.style.display='none';const s=Math.min(EH*.93/H,f.offsetWidth?1:EH*.93/H);
 parts.forEach(p=>p.style.visibility='visible');
 /* клапан крутим вместе с конвертом вокруг общего центра */
 await Promise.all(parts.map(p=>anim(p,[{transform:P+'rotateY(-90deg)'},{transform:P+'rotateY(0)'}],320,{easing:'ease-out'})));
 card.style.transform=closedT(s);card.style.visibility='visible';
 await wait(120);noise(.45,2600,.25);
 const fa=anim(fl,[{transform:P+'rotateX(0)'},{transform:P+'rotateX(180deg)'}],620);
 setTimeout(()=>fl.style.zIndex=1,RM?0:310);await fa;
 noise(.7,1500,.16);
 await anim(card,[{transform:closedT(s)},{transform:closedT(s,-EH*.86)}],850);
 const dy=innerHeight;parts.forEach(p=>{const flap=p===fl;anim(p,[{transform:flap?P+'rotateX(180deg)':'none',translate:'0 0'},{transform:flap?P+'rotateX(180deg)':'none',translate:`0 ${dy}px`}],800,{easing:'cubic-bezier(.5,0,.9,.6)'})});
 card.style.zIndex=4;
 await anim(card,[{transform:closedT(s,-EH*.86)},{transform:closedT(1)}],900);
 card.getAnimations().forEach(a=>a.cancel());card.style.transform=closedT();parts.forEach(p=>p.remove());
 stage='cover';hint('Переведите стрелку на двенадцать');nudge();
};

/* ---------- часы ---------- */
let mA=-30,lastTick=-30;const clock=$('#clock');
function setHand(a){mA=clamp(a,-330,0);$('#mh').setAttribute('transform',`rotate(${mA})`);$('#hh').setAttribute('transform',`rotate(${mA/12})`);
 clock.setAttribute('aria-valuenow',Math.round(60+mA/6));if(Math.abs(mA-lastTick)>=6){lastTick=mA;tick()}
 if(mA>-2.500&&stage==='cover')openCard()}
setHand(-30);
async function nudge(){while(stage==='cover'){await wait(2600);if(stage!=='cover'||grab!==null||RM)continue;$('#mh').animate([0,8,-2,0].map(d=>({transform:`rotate(${mA+d}deg)`})),{duration:800,easing:'ease-in-out'})}}
let grab=null,moved=0;
const ang=e=>{const r=clock.getBoundingClientRect();return Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))*180/Math.PI};
clock.addEventListener('pointerdown',e=>{if(stage!=='cover')return;clock.setPointerCapture(e.pointerId);grab=ang(e);moved=0});
clock.addEventListener('pointermove',e=>{if(grab===null||stage!=='cover')return;const a=ang(e);let d=a-grab;if(d>180)d-=360;if(d<-180)d+=360;grab=a;moved+=Math.abs(d);setHand(mA+d)});
const sweep=()=>{const a0=mA,t0=performance.now(),T=RM?1:900;(function f(t){if(stage!=='cover')return;const k=clamp((t-t0)/T,0,1);setHand(a0*(1-k));if(k<1)requestAnimationFrame(f)})(t0)};
const drop=()=>{if(grab!==null&&moved<4)sweep();grab=null};clock.addEventListener('pointerup',drop);clock.addEventListener('pointercancel',()=>grab=null);
clock.addEventListener('keydown',e=>{if(stage!=='cover')return;if(e.key==='ArrowRight'||e.key==='ArrowUp')setHand(mA+6);else if(e.key==='ArrowLeft'||e.key==='ArrowDown')setHand(mA-6);else if(e.key==='Enter'||e.key===' ')sweep();else return;e.preventDefault()});

/* ---------- раскрытие ---------- */
async function openCard(){
 stage='opening';grab=null;hint('');$('#mh').setAttribute('transform','rotate(0)');$('#hh').setAttribute('transform','rotate(0)');
 if(ac){const t=ac.currentTime+.05;[76,72,74,67].forEach((m,i)=>tone(hz(m),t+i*.34,.13,2.200,BELL));tone(hz(48),t+1.450,.34,5,BELL)}
 burst(innerWidth/2,innerHeight*.42,46,['#FFE9B0','#FFC95A','#fff']);
 await wait(1350);noise(.8,1200,.2);
 const c=$('#card'),cv=$('#cover'),r=vert?'rotateX':'rotateY',to=vert?180:-180;
 await Promise.all([anim(c,[{transform:closedT()},{transform:'translate(0,0)'}],1500),anim(cv,[{transform:r+'(0deg)'},{transform:`${r}(${to}deg)`}],1500)]);
 c.getAnimations().forEach(a=>a.cancel());c.style.transform='none';
 $('.slotL').append($('#tree'));$('#tree').style.cssText='position:absolute;inset:0';c.classList.add('open');
 stage='open';layoutTree();toys.forEach(t=>t.vx+=rnd(-160,160));$('#txt').classList.add('on');
}

/* ---------- игрушки ---------- */
/* x,y — центр в долях страницы, h — высота; r — радиус столкновения в долях высоты */
const TOYS=[{k:'gpt',n:'Зелёная игрушка',x:.185,y:.42,h:.225,r:.34},{k:'claude',n:'Рыжая снежинка',x:.81,y:.43,h:.235,r:.37},{k:'star',n:'Звезда с рябиной',x:.2,y:.70,h:.235,r:.36},{k:'gemini',n:'Радужная искра',x:.8,y:.70,h:.235,r:.36},{k:'robot',n:'Робот НИИ',x:.505,y:.60,h:.35,r:.23}];
const RAT={gpt:345/520,claude:423/520,gemini:430/520,star:593/620,robot:260/620};
const toys=TOYS.map(o=>{const b=document.createElement('button');b.className='toy '+o.k;b.setAttribute('aria-label',o.n+': прочитать пожелание');
 if(o.k==='robot'){b.innerHTML=`<span>${['robot_down','robot_up','robot_back'].map(i=>`<img src="${IMG[i]}" alt="">`).join('')}</span>`}else b.innerHTML=`<span><img src="${IMG[o.k]}" alt=""></span>`;
 $('#toys').append(b);return{...o,el:b,in:b.firstChild,px:0,py:0,vx:0,vy:0,spin:0,sv:0,flip:1,view:0}});
const robo=toys[4],roboImg=[...robo.el.querySelectorAll('img')];
let PW=0,PH=0,B={};
/* высота стебля ветки в долях её ширины */
const STEM=[[0,.05],[.075,.092],[.225,.2],[.45,.29],[.64,.345],[.865,.385],[1,.4]];
const stem=u=>{u=clamp(u,0,1);const i=Math.max(1,STEM.findIndex(p=>p[0]>=u)),[a,b]=[STEM[i-1],STEM[i]];return b[1]===a[1]?a[1]:a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])};
function layoutTree(){const t=$('#tree');PW=t.offsetWidth;PH=t.offsetHeight;if(!PW)return;fitCanvas(wireC);fitCanvas(tsnowC);
 const bw=Math.min(PW*1.060,PH*.98),b1=$('#b1'),b2=$('#b2');B={w:bw,x:-bw*.09,y:-bw*.075};
 b1.style.cssText=`width:${bw}px;left:${B.x}px;top:${B.y}px`;b2.style.cssText=`width:${bw*.8}px;right:${-bw*.14}px;top:${-bw*.1}px;transform:scaleX(-1)`;
 for(const o of toys){o.H=PH*o.h;o.Wd=o.H*RAT[o.k];const mw=PW*.33;if(o.Wd>mw&&o.k!=='robot'){o.H*=mw/o.Wd;o.Wd=mw}
  o.ax=o.x*PW;const l=B.y+bw*stem((o.ax-B.x)/bw),r=-bw*.1+bw*.8*stem((PW+bw*.14-o.ax)/(bw*.8));
  o.ay=o.ax>PW*.62?r:l;o.R=o.y*PH-o.ay;o.rad=o.H*o.r;o.px=o.ax;o.py=o.ay+o.R;o.vx=o.vy=0;
  o.el.style.width=o.Wd+'px';o.el.style.height=o.H+'px'}
 lampPos()}
let held=null,ptr={x:-1e4,y:-1e4,vx:0,vy:0,t:0};
const local=e=>{const r=$('#tree').getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
for(const o of toys){
 o.el.addEventListener('pointerdown',e=>{if(stage!=='open')return;o.el.setPointerCapture(e.pointerId);const [x,y]=local(e);held={o,dx:x-o.px,dy:y-o.py,x,y,sx:x,sy:y,m:0};glass(.4)});
 o.el.addEventListener('pointermove',e=>{if(!held||held.o!==o)return;[held.x,held.y]=local(e);held.m=Math.max(held.m,Math.hypot(held.x-held.sx,held.y-held.sy))});
 const up=()=>{if(!held||held.o!==o)return;const h=held;held=null;if(h.m>8&&o.k==='robot')o.sv=clamp(o.vx/60,-14,14);if(h.m<=8)o.tapped=performance.now()};
 o.el.addEventListener('pointerup',up);o.el.addEventListener('pointercancel',()=>held=null);
 o.el.addEventListener('click',()=>{if(stage!=='open')return;if(o.tapped===undefined||performance.now()-o.tapped<400||!o.moved)wish(o);o.tapped=-1e9;o.moved=true});
}
const PENT=[77,79,81,84,86];let seen=new Set();
function wish(o){if(!seen.has(o.k)){seen.add(o.k)}
 if(ac){const i=toys.indexOf(o),t=ac.currentTime;box(PENT[i],t,.16);box(PENT[i]+12,t+.09,.09);glass(.7)}
 o.vx+=rnd(0,1)<.5?-170:170;if(o.k==='robot')o.sv=TAU*1.250*(Math.random()<.5?-1:1);
 const r=$('#tree').getBoundingClientRect();burst(r.left+o.px,r.top+o.py,22,['#FFE9B0','#FFC95A','#fff','#F28C5A']);
 const s=$('#slip'),p=s.firstChild;s.getAnimations().forEach(a=>a.cancel());
 s.animate([{transform:'none'},{transform:'translateY(130%) rotate(4deg)'}],{duration:RM?1:200,easing:'ease-in'}).onfinish=()=>{s.classList.remove('ask');p.textContent=nb(D.wishes[o.k]);s.animate([{transform:'translateY(130%) rotate(4deg)'},{transform:'none'}],{duration:RM?1:380,easing:'cubic-bezier(.2,1.300,.4,1)'})}}
addEventListener('pointermove',e=>{const n=performance.now(),[x,y]=local(e),dt=Math.max(8,n-ptr.t)/1000;ptr.vx=clamp((x-ptr.x)/dt,-1500,1500);ptr.vy=clamp((y-ptr.y)/dt,-1500,1500);ptr.x=x;ptr.y=y;ptr.t=n;
 if(stage==='open'&&!held&&PW)for(const o of toys)if(Math.hypot(x-o.px,y-o.py)<o.rad*1.100){o.vx+=ptr.vx*.05;o.vy+=ptr.vy*.02}
 if(lit&&!e.target.closest('.right,.toy')){const c=Math.min(5,1+Math.hypot(ptr.vx,ptr.vy)/350);for(let i=0;i<c;i++)spark(e.clientX,e.clientY,rnd(20,210),['#FFF3C9','#FFD36B','#FFFFFF'],rnd(.25,.7))}});
function physics(dt){const G=1500*(PH/700);
 for(const o of toys){
  if(held&&held.o===o){const tx=held.x-held.dx,ty=held.y-held.dy;let dx=tx-o.ax,dy=ty-o.ay,d=Math.hypot(dx,dy),mx=o.R*1.350;if(d>mx){dx*=mx/d;dy*=mx/d}const nx=o.ax+dx,ny=o.ay+dy;o.vx=(nx-o.px)*18;o.vy=(ny-o.py)*18;}
  else{o.vy+=G*dt;const dx=o.px-o.ax,dy=o.py-o.ay,d=Math.hypot(dx,dy)||1,ex=d-o.R;if(ex>0){const vr=(o.vx*dx+o.vy*dy)/d,f=ex*420+vr*16;o.vx-=f*dx/d*dt;o.vy-=f*dy/d*dt}const k=Math.exp(-.75*dt);o.vx*=k;o.vy*=k}
  if(!(held&&held.o===o)&&Math.hypot(o.vx,o.vy)<.6&&Math.abs(o.px-o.ax)<.4)o.vx=0;o.px+=o.vx*dt;o.py+=o.vy*dt}
 for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const a=toys[i],b=toys[j],dx=b.px-a.px,dy=b.py-a.py,d=Math.hypot(dx,dy)||1,m=a.rad+b.rad;if(d<m){const nx=dx/d,ny=dy/d,rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny,o=(m-d)*.5;if(!(held&&held.o===a)){a.px-=nx*o;a.py-=ny*o}if(!(held&&held.o===b)){b.px+=nx*o;b.py+=ny*o}
  if(rv<0){const J=rv*.85;a.vx+=J*nx;a.vy+=J*ny;b.vx-=J*nx;b.vy-=J*ny;const now=performance.now();if(rv<-60&&now-(a.cl||0)>140){a.cl=now;glass(clamp(-rv/600,.15,1))}}}}
}
function drawToys(dt){
 for(const o of toys){const dx=o.px-o.ax,dy=o.py-o.ay,d=Math.hypot(dx,dy)||1,an=Math.atan2(dx,dy),q=(d-o.H/2)/d;o.hx=o.ax+dx*q;o.hy=o.ay+dy*q;
  o.el.style.transform=`translate(${o.hx-o.Wd/2}px,${o.hy}px) rotate(${-an}rad)`}
 /* робот следит за курсором; при вращении видна спина */
 const o=robo;if(Math.abs(o.sv)>.02||Math.abs(o.spin)>.02){o.spin+=o.sv*dt;o.sv*=Math.exp(-1.100*dt);if(Math.abs(o.sv)<2.200){const t=Math.round(o.spin/TAU)*TAU;o.sv+=(t-o.spin)*7*dt;o.sv*=Math.exp(-2.500*dt);if(Math.abs(t-o.spin)<.03&&Math.abs(o.sv)<.1){o.spin=0;o.sv=0}}}
 const c=Math.cos(o.spin),look=ptr.y<o.py-o.H*.1?1:0,dir=ptr.x>-9000&&ptr.x<o.px-o.Wd*.2?-1:ptr.x>o.px+o.Wd*.2||ptr.x<-9000?1:Math.sign(o.flip)||1;
 o.flip+=(dir-o.flip)*Math.min(1,dt*11);const v=c<0?2:look;if(v!==o.view||!o.init){o.init=1;o.view=v;roboImg.forEach((im,i)=>im.classList.toggle('on',i===v))}
 const sx=c<0?Math.max(.06,-c):Math.max(.06,c)*(Math.abs(o.flip)<.08?.08*(o.flip<0?-1:1):o.flip);o.in.style.transform=`scaleX(${sx})`}

/* ---------- гирлянда ---------- */
const N=D.lights.count,COL=['#FFC23D','#FF5B45','#58C7FF','#6BE08A','#FF86C8'];let lamps=[],lit=false,done=false;
const swag=(x0,y0,x1,y1,s)=>u=>[x0+(x1-x0)*u,y0+(y1-y0)*u+s*4*u*(1-u)];
let SW=[];
function lampPos(){const a=swag(-.03*PW,.13*PH,1.030*PW,.1*PH,.155*PH),b=swag(-.03*PW,.70*PH,1.030*PW,.68*PH,.105*PH),n1=Math.ceil(N/2);SW=N>10?[a,b]:[a];
 const old=lamps;lamps=[];for(let i=0;i<N;i++){const f=N>10?i<n1:true,c=N>10?(f?n1:N-n1):N,k=f?i:N-1-i,u=(k+.5)/c*.94+.03,g=f?a:b,[x,y]=g(u),[x2,y2]=g(u+.01);lamps.push({x,y,a:Math.atan2(y2-y,x2-x),c:COL[i%5],on:old[i]?old[i].on:0,g:old[i]?old[i].g:0})}}
function drawWire(t,dt){const c=wireC.x;c.clearRect(0,0,PW,PH);
 c.lineCap='round';c.strokeStyle='#0A2A1C';c.lineWidth=Math.max(1.500,PH*.0032);for(const s of SW){c.beginPath();for(let i=0;i<=40;i++){const p=s(i/40);i?c.lineTo(...p):c.moveTo(...p)}c.stroke()}
 const r=clamp(PH*.0125,5,10);
 for(const [i,l] of lamps.entries()){l.g+=((l.on?(done&&!RM?.72+.28*Math.sin(t*2.400+i*1.900):1):0)-l.g)*Math.min(1,dt*10);
  if(l.g>.02){c.globalCompositeOperation='lighter';const R=r*7,g=c.createRadialGradient(l.x,l.y+r,0,l.x,l.y+r,R);g.addColorStop(0,l.c);g.addColorStop(.25,l.c+'66');g.addColorStop(1,l.c+'00');c.globalAlpha=l.g*.75;c.fillStyle=g;c.fillRect(l.x-R,l.y+r-R,R*2,R*2);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  c.save();c.translate(l.x,l.y);c.rotate(l.a+(i%2?.18:-.18));c.fillStyle='#0A2A1C';c.fillRect(-r*.42,-r*.35,r*.84,r*.85);c.beginPath();c.moveTo(-r*.5,r*.4);c.bezierCurveTo(-r*1.150,r*1.300,-r*.6,r*2.300,0,r*2.700);c.bezierCurveTo(r*.6,r*2.300,r*1.150,r*1.300,r*.5,r*.4);c.closePath();c.globalAlpha=1;c.fillStyle='#20304a';c.fill();c.globalAlpha=.38+.62*l.g;c.fillStyle=l.c;c.fill();if(l.g>.1){c.globalAlpha=l.g*.85;c.fillStyle='#FFFBE8';c.beginPath();c.ellipse(0,r*1.350,r*.34,r*.62,0,0,TAU);c.fill()}c.globalAlpha=.55;c.fillStyle='#fff';c.beginPath();c.ellipse(-r*.32,r*1,r*.13,r*.34,.3,0,TAU);c.fill();c.restore()}
 for(const o of toys){c.strokeStyle='#E9D9A8';c.lineWidth=1.300;c.beginPath();c.moveTo(o.ax,o.ay);c.lineTo(o.hx,o.hy+3);c.stroke()}}
const say=(s,n)=>s.replace('{n}',n).replace('{N}',N);
$('#go').onclick=()=>{if(stage!=='open')return;const b=$('#go');if(lit){if(done)salute();return}lit=true;b.classList.add('down');setTimeout(()=>b.classList.remove('down'),160);body.classList.add('lit');noise(.05,900,.9,1.500);
 const lab=b.querySelector('b'),bar=b.querySelector('i');let t0=.35,p=0;const t=ac?ac.currentTime+t0:0;if(ac)verse(t,{bass:true});
 const at=[];MEL.forEach((_,i)=>{at.push(p);p+=LEN[i]});
 for(let i=0;i<N;i++){const note=N<=MEL.length?(N>14?i:Math.round(i*13/Math.max(1,N-1))):i*27/(N-1)|0;setTimeout(()=>{lamps[i].on=1;lab.textContent=say(D.lights.progress,i+1);bar.style.scale=`${(i+1)/N} 1`},(t0+at[note]*E8)*1000)}
 setTimeout(()=>{done=true;b.classList.add('ok');lab.textContent=D.lights.done;salute();loopOn=true;hint('');setTimeout(()=>loop(1),1500)},(t0+at[27]*E8)*1000)};

/* ---------- снег, искры, салют ---------- */
const flakes=n=>Array.from({length:n},()=>({x:Math.random(),y:Math.random(),r:rnd(.8,2.800),s:rnd(.02,.06),p:rnd(0,TAU)}));
const F1=flakes(innerWidth<600?45:100),F2=flakes(46);
function drawSnow(c,F,t,dt,k=1){c.x.clearRect(0,0,c.w,c.h);c.x.fillStyle='#FFFCEF';for(const f of F){if(!RM){f.y+=f.s*dt*(.6+f.r/3);if(f.y>1.020){f.y=-.02;f.x=Math.random()}}c.x.globalAlpha=(.25+f.r/5)*k;c.x.beginPath();c.x.arc((f.x+Math.sin(t*.6+f.p)*.012)*c.w,f.y*c.h,f.r,0,TAU);c.x.fill()}}
let P=[];
function spark(x,y,v,cols,life,a=rnd(0,TAU),g=260){if(P.length>900)return;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:cols[Math.random()*cols.length|0],l:life,m:life,g})}
function burst(x,y,n,cols){if(RM)n=n/4|0;for(let i=0;i<n;i++)spark(x,y,rnd(40,300),cols,rnd(.5,1.200))}
function salute(){if(RM)return;const S=[['#FFC23D','#FFF0B8'],['#FF6A50','#FFD2B8'],['#6FD3FF','#E9FBFF'],['#7BE896','#EFFFE4'],['#FF9AD2','#FFE9F6']],spots=vert?[[.22,.17],[.8,.13],[.5,.09],[.1,.3],[.9,.31]]:[[.05,.24],[.95,.2],[.04,.66],[.96,.62],[.27,.12]];
 spots.forEach(([x,y],i)=>setTimeout(()=>{noise(.5,170,1.600,.6);const v=rnd(230,340)*(innerWidth<600?.6:1);for(let k=0;k<72;k++)spark(x*innerWidth,y*innerHeight,v*(k%3?1:.55)*rnd(.92,1.050),S[i],rnd(1.100,1.900),k/72*TAU,120)},i*430))}
function drawFx(dt){const c=fxC.x;c.clearRect(0,0,fxC.w,fxC.h);if(!P.length)return;c.globalCompositeOperation='lighter';c.lineCap='round';P=P.filter(p=>(p.l-=dt)>0);for(const p of P){const k=Math.exp(-1.900*dt);p.vx*=k;p.vy=p.vy*k+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=Math.min(1,p.l/p.m*1.600);c.strokeStyle=p.c;c.lineWidth=1.900;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.stroke()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}

/* ---------- кадр ---------- */
let last=0;function frame(ms){const t=ms/1000,dt=Math.min(.04,t-last||.016);last=t;drawSnow(snowC,F1,t,dt,.7);drawFx(dt);
 if(PW&&(stage==='open'||stage==='opening')){for(let i=0;i<4;i++)physics(dt/4);drawToys(dt);drawWire(t,dt);drawSnow(tsnowC,F2,t,dt)}requestAnimationFrame(frame)}
addEventListener('resize',size);size();(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{fitText();requestAnimationFrame(frame)});
