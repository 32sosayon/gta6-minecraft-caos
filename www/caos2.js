/* ===== CAOS2: mundo con glitches CONTROLADOS, poderes originales, modo construir y arcade con minijuegos.
   Todo es temporal y acotado: nunca bloquea al jugador. Teclas: H=poder siguiente, X=usar poder, Q=poner bloque, Z=quitar bloque,
   N=provocar glitch, F2=arcade. Se carga al final y no toca el resto del código. */
(function(){
const $=id=>document.getElementById(id);
const rn=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)];
const EL=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const msg=(t,d)=>{try{say(t,d||2.4)}catch(e){}};
const safe=(n,f)=>{try{return f()}catch(e){if(!safe.s[n]){safe.s[n]=1;console.error('caos2:'+n,e)}}};safe.s={};
document.head.appendChild(EL('style','',`
#c2bar{position:fixed;left:8px;top:260px;display:flex;flex-direction:column;gap:4px;z-index:30}
#c2bar button{padding:4px 7px;opacity:.85;background:#000a;color:#fff;border:2px solid #7ff0ff;border-radius:8px;font:bold 12px Arial;cursor:pointer}
#c2tag{position:fixed;left:50%;top:76px;transform:translateX(-50%);font:italic 900 20px Impact,Arial Black;color:#ff4fa3;text-shadow:0 0 6px #000,0 0 12px #f0f;z-index:25;pointer-events:none;opacity:0;transition:opacity .25s;text-align:center}
#c2pw{position:fixed;left:22px;top:232px;font:bold 12px Arial;color:#7ff0ff;text-shadow:0 0 3px #000,0 0 3px #000;z-index:20;pointer-events:none}
#c2arc{position:fixed;inset:0;z-index:180;background:rgba(8,2,24,.96);display:none;color:#fff;font-family:Arial,sans-serif;text-align:center;overflow:auto}
#c2arc h1{font:italic 900 34px Impact,Arial Black;color:#ff4fa3;margin:14px 0 6px}
#c2arc .g{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px}
#c2arc button{padding:10px 16px;font:bold 15px Arial;background:#1d1140;color:#fff;border:2px solid #7ff0ff;border-radius:10px;cursor:pointer}
#c2arc canvas{background:#000;border:3px solid #7ff0ff;border-radius:8px;max-width:96vw;touch-action:none}
`));
const tag=EL('div');tag.id='c2tag';document.body.appendChild(tag);
const pwEl=EL('div');pwEl.id='c2pw';document.body.appendChild(pwEl);
const flash=(t,ms)=>{tag.innerHTML=t;tag.style.opacity=1;clearTimeout(flash.h);flash.h=setTimeout(()=>tag.style.opacity=0,ms||2500)};
const cv=document.querySelector('canvas');
/* ---------- red de seguridad ---------- */
const SPAWN={x:39,z:39};
function rescue(){
 if(![hero.x,hero.y,hero.z,hero.vy].every(Number.isFinite)||hero.y<-40||hero.y>400||Math.abs(hero.x)>1e6||Math.abs(hero.z)>1e6){
  hero.x=SPAWN.x;hero.z=SPAWN.z;hero.y=topAt(hero.x,hero.z)+1;hero.vy=0;hero.on=false;msg('🛟 Sistema anti-bug: te devolví al spawn',2.5)}}
let stuckT=0,lx=0,lz=0;
function unstuck(dt){ // si estás dentro de un bloque sin moverte, te sube
 if(!veh&&hero.y<topAt(hero.x,hero.z)-1.5){hero.y=topAt(hero.x,hero.z)+.2;hero.vy=0}}
/* ---------- poderes ---------- */
const POWERS=[['🕊 Vuelo','fly'],['⚡ Rayo láser','laser'],['🌋 Terremoto','quake'],['⏳ Tiempo lento','slow']];
let pw=+(localStorage.getItem('caos2pw')||0)%POWERS.length,flying=false,laserT=0,slowT=0,cool=0;
const pwUpd=()=>{pwEl.textContent=POWERS[pw][0]+(flying?' (activo)':'')+(slowT>0?' '+slowT.toFixed(0)+'s':'')};
function nextPower(){flying=false;pw=(pw+1)%POWERS.length;localStorage.setItem('caos2pw',pw);msg('Poder: '+POWERS[pw][0]+' · X para usar',2);pwUpd()}
function usePower(on){
 const k=POWERS[pw][1];
 if(k==='fly'){if(on===undefined)flying=!flying;msg(flying?'🕊 VUELO · ESPACIO sube, SHIFT baja':'Vuelo apagado',2)}
 else if(k==='laser'){laserT=on===false?0:.8}
 else if(k==='quake'&&cool<=0){cool=4;const x=hero.x,z=hero.z;boom(x,0.5,z,14,'p');for(let i=1;i<=3;i++)setTimeout(()=>safe('q',()=>boom(x+rn(-14,14),0.5,z+rn(-14,14),9,'p')),i*220);msg('🌋 TERREMOTO',1.6)}
 else if(k==='slow'&&slowT<=0){slowT=6;msg('⏳ Tiempo lento 6 s',1.6)}
 pwUpd()}
function powerTick(dt,raw){
 cool=Math.max(0,cool-raw);
 if(flying&&!veh){hero.on=false;hero.vy=keys.space?9:keys.shift?-9:Math.sin(performance.now()/400)*.6;if(hero.y>150&&hero.vy>0)hero.vy=0}
 if(laserT>0){laserT-=raw;if(!powerTick.lt||performance.now()-powerTick.lt>130){powerTick.lt=performance.now();safe('laser',()=>{const p=aimPoint();boom(p.x,Math.max(.5,p.y),p.z,5,'p')})}}
 if(slowT>0){slowT-=raw;if(!cutActive())tscale=.35;if(slowT<=0)tscale=1;pwUpd()}}
const cutActive=()=>{try{return !!cut}catch(e){return false}};
/* ---------- modo construir ---------- */
const placed=[];let bmat=null;
function placeBlock(){
 const p=aimPoint(),s=2,x=Math.round(p.x/s)*s,z=Math.round(p.z/s)*s,fl=Math.max(topAt(x,z),0),y=Math.round(Math.max(p.y,fl)/s)*s+s/2;
 if(Math.hypot(x-hero.x,z-hero.z)<1.4&&Math.abs(y-hero.y)<2)return msg('Muy cerca de ti',1);
 const cols=[0x7ff0ff,0xff4fa3,0xffd23f,0x7dff7d,0xb040ff,0xffffff];
 const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),new THREE.MeshStandardMaterial({color:pk(cols),roughness:.5,emissive:0x111111}));
 m.position.set(x,y,z);scene.add(m);placed.push(m);if(placed.length>400){const o=placed.shift();scene.remove(o);o.geometry.dispose();o.material.dispose()}
 try{snd(1)}catch(e){}}
function undoBlock(){const o=placed.pop();if(o){scene.remove(o);o.geometry.dispose();o.material.dispose()}else msg('Nada que quitar',1)}
/* ---------- glitches controlados ---------- */
const GL=[
 {n:'GRAVEDAD LUNAR',d:6,on(){this.g=GR;GR=5},off(){GR=this.g||24}},
 {n:'COLORES CORRUPTOS',d:4,on(){cv.style.filter='hue-rotate(140deg) saturate(2.4)'},off(){cv.style.filter=''}},
 {n:'PÍXEL ROTO',d:3,on(){cv.style.filter='contrast(1.6) invert(.85)'},off(){cv.style.filter=''}},
 {n:'CIVILES EN T-POSE',d:6,on(){this.t=setInterval(()=>safe('tp',()=>{for(const p of npcs){if(p.h&&p.h.g)p.h.g.rotation.y+=.25}}),50)},off(){clearInterval(this.t)}},
 {n:'MUNDO TORCIDO',d:5,on(){cv.style.transform='rotate(-4deg) scale(1.1)'},off(){cv.style.transform=''}},
 {n:'SALTO CUÁNTICO',d:0.2,on(){if(veh)return;const a=rn(0,6.28),x=hero.x+Math.cos(a)*10,z=hero.z+Math.sin(a)*10;if(topAt(x,z)<1){hero.x=x;hero.z=z;hero.y=topAt(x,z)+.5}},off(){}},
 {n:'LLUVIA DE COCHES',d:0.2,on(){for(let i=0;i<4;i++)safe('rc',()=>{const s=freeSpot(15,40);if(s)boom(s[0],0.5,s[1],6,'p')})},off(){}},
 {n:'SUPER SALTO',d:6,on(){this.t=setInterval(()=>{if(keys.space&&hero.vy<14&&!veh)hero.vy=16},120)},off(){clearInterval(this.t)}},
 {n:'CÁMARA LOCA',d:4,on(){this.t=setInterval(()=>{shake=Math.max(shake,.5)},80)},off(){clearInterval(this.t)}}
];
let cur=null,glT=rn(30,55),manual=false;
function glitch(g){if(cur)return;g=g||pk(GL);cur=g;flash('⚠ GLITCH: '+g.n,2600);safe('gon',()=>g.on());
 setTimeout(()=>endGlitch(g),Math.max(250,g.d*1000))}
function endGlitch(g){if(cur!==g)return;safe('goff',()=>g.off());cur=null;cv.style.filter='';cv.style.transform=''}
function stopAll(){if(cur)endGlitch(cur);GR=GR>10||GR<3?24:GR}
function glitchTick(raw){glT-=raw;if(glT<=0){glT=rn(35,70);if(!cur&&gmodeOk())glitch()}}
const gmodeOk=()=>true;
/* ---------- arcade ---------- */
const arc=EL('div');arc.id='c2arc';document.body.appendChild(arc);
let game=null,arcOpen=false,hi=JSON.parse(localStorage.getItem('caos2hi')||'{}');
function openArc(){arcOpen=true;arc.style.display='block';
 arc.innerHTML=`<h1>🕹 ARCADE CAOS</h1><div style="font-size:13px">Récords: ${Object.keys(GAMES).map(k=>GAMES[k].n+' '+(hi[k]||0)).join(' · ')}</div><div class="g">${Object.keys(GAMES).map(k=>`<button data-g="${k}">${GAMES[k].n}</button>`).join('')}</div><canvas id="c2cv" width="360" height="480"></canvas><div id="c2sc" style="font:bold 16px Arial;margin:6px"></div><div class="g"><button id="c2x">✖ Cerrar (Esc)</button></div>`;
 arc.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>startG(b.dataset.g));$('c2x').onclick=closeArc;startG('snake')}
function closeArc(){stopG();arcOpen=false;arc.style.display='none'}
function stopG(){if(game){cancelAnimationFrame(game.raf);game.cleanup&&game.cleanup();game=null}}
function startG(k){stopG();const c=$('c2cv'),x=c.getContext('2d');const G=GAMES[k].run(c,x,s=>{$('c2sc').textContent=GAMES[k].n+' · '+s;if(s>(hi[k]||0)){hi[k]=s;try{localStorage.setItem('caos2hi',JSON.stringify(hi))}catch(e){}}});game=G;
 const loop=t=>{if(!game)return;G.step(t);game.raf=requestAnimationFrame(loop)};game.raf=requestAnimationFrame(loop)}
const press={};const kd=e=>{press[e.key]=1};const ku=e=>{press[e.key]=0};
function touchDir(c,fn){const h=e=>{const r=c.getBoundingClientRect(),t=(e.touches?e.touches[0]:e),px=(t.clientX-r.left)/r.width,py=(t.clientY-r.top)/r.height;fn(px,py);e.preventDefault()};c.addEventListener('touchstart',h,{passive:false});c.addEventListener('touchmove',h,{passive:false});c.addEventListener('mousedown',h);return()=>{c.removeEventListener('touchstart',h);c.removeEventListener('touchmove',h);c.removeEventListener('mousedown',h)}}
const GAMES={
 snake:{n:'🐍 Serpiente',run(c,x,sc){const N=18,S=c.width/N;let b=[[9,9]],d=[1,0],f=[5,5],T=0,sp=0,dead=0,nd=[1,0];
  const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  const key=e=>{const v=dirs[e.key];if(v&&!(v[0]===-d[0]&&v[1]===-d[1]))nd=v;if(dead&&e.key===' ')reset()};addEventListener('keydown',key);
  const un=touchDir(c,(px,py)=>{const dx=px-.5,dy=py-.5;const v=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];if(!(v[0]===-d[0]&&v[1]===-d[1]))nd=v;if(dead)reset()});
  const reset=()=>{b=[[9,9]];d=[1,0];nd=[1,0];dead=0;sp=0};
  return{cleanup(){removeEventListener('keydown',key);un()},step(t){if(t-T>110){T=t;if(!dead){d=nd;const h=[(b[0][0]+d[0]+N)%N,(b[0][1]+d[1]+N)%N];if(b.some(q=>q[0]===h[0]&&q[1]===h[1]))dead=1;else{b.unshift(h);if(h[0]===f[0]&&h[1]===f[1]){sp+=10;f=[Math.floor(Math.random()*N),Math.floor(Math.random()*N)]}else b.pop()}sc(sp)}}
   x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#ff4fa3';x.fillRect(f[0]*S+2,f[1]*S+2,S-4,S-4);b.forEach((q,i)=>{x.fillStyle=i?'#7ff0ff':'#fff';x.fillRect(q[0]*S+1,q[1]*S+1,S-2,S-2)});if(dead){x.fillStyle='#fff';x.font='bold 22px Arial';x.fillText('GAME OVER · toca',90,240)}}}}},
 flappy:{n:'🐦 Flappy',run(c,x,sc){let y=240,v=0,p=[],T=0,s=0,dead=0,last=0;const fl=()=>{if(dead){y=240;v=0;p=[];s=0;dead=0}else v=-6.2};
  const key=e=>{if(e.key===' '||e.key==='ArrowUp')fl()};addEventListener('keydown',key);const un=touchDir(c,fl);
  return{cleanup(){removeEventListener('keydown',key);un()},step(t){if(!dead){v+=.38;y+=v;T++;if(T%90===1)p.push({x:c.width,g:rn(120,330),ok:0});p.forEach(q=>q.x-=2.6);p=p.filter(q=>q.x>-60);for(const q of p){if(60>q.x-20&&60<q.x+50&&(y<q.g-70||y>q.g+70))dead=1;if(!q.ok&&q.x<40){q.ok=1;s++}}if(y<0||y>c.height)dead=1;sc(s)}
   x.fillStyle='#10163a';x.fillRect(0,0,c.width,c.height);x.fillStyle='#7dff7d';p.forEach(q=>{x.fillRect(q.x,0,50,q.g-70);x.fillRect(q.x,q.g+70,50,c.height)});x.fillStyle='#ffd23f';x.fillRect(48,y-12,24,24);if(dead){x.fillStyle='#fff';x.font='bold 22px Arial';x.fillText('GAME OVER · toca',90,240)}}}}},
 pong:{n:'🏓 Pong',run(c,x,sc){let py=200,bx=180,by=240,vx=4,vy=3,ay=200,s=0,dead=0;const key=()=>{};const un=touchDir(c,(px,pyy)=>{py=pyy*c.height-40;if(dead){dead=0;s=0;bx=180;by=240;vx=4;vy=3}});const mk=e=>{if(e.key==='ArrowUp'||e.key==='w')py-=30;if(e.key==='ArrowDown'||e.key==='s')py+=30};addEventListener('keydown',mk);
  return{cleanup(){un();removeEventListener('keydown',mk)},step(t){py=Math.max(0,Math.min(c.height-80,py));if(!dead){bx+=vx;by+=vy;if(by<0||by>c.height)vy=-vy;ay+=Math.max(-3.2,Math.min(3.2,by-40-ay));if(bx<20&&by>py&&by<py+80){vx=Math.abs(vx)*1.05;s++}else if(bx<0)dead=1;if(bx>c.width-20&&by>ay&&by<ay+80)vx=-Math.abs(vx);else if(bx>c.width){bx=180;vx=-4}sc(s)}
   x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.fillRect(6,py,8,80);x.fillRect(c.width-14,ay,8,80);x.fillRect(bx-5,by-5,10,10);if(dead){x.font='bold 22px Arial';x.fillText('GAME OVER · toca',90,240)}}}}},
 dodge:{n:'☄ Esquiva',run(c,x,sc){let px=180,r=[],T=0,s=0,dead=0;const mv=e=>{if(e.key==='ArrowLeft'||e.key==='a')px-=22;if(e.key==='ArrowRight'||e.key==='d')px+=22;if(dead&&e.key===' '){r=[];s=0;dead=0}};addEventListener('keydown',mv);const un=touchDir(c,(fx)=>{px=fx*c.width;if(dead){r=[];s=0;dead=0}});
  return{cleanup(){removeEventListener('keydown',mv);un()},step(t){px=Math.max(14,Math.min(c.width-14,px));if(!dead){T++;if(T%Math.max(8,28-Math.floor(s/6))===0)r.push({x:rn(10,350),y:-10,v:rn(3,6)});r.forEach(q=>q.y+=q.v);r=r.filter(q=>{if(q.y>c.height){s++;return false}return true});for(const q of r)if(Math.abs(q.x-px)<18&&q.y>c.height-48&&q.y<c.height-8)dead=1;sc(s)}
   x.fillStyle='#120a2a';x.fillRect(0,0,c.width,c.height);x.fillStyle='#ff7a1a';r.forEach(q=>{x.beginPath();x.arc(q.x,q.y,10,0,7);x.fill()});x.fillStyle='#7ff0ff';x.fillRect(px-14,c.height-34,28,22);if(dead){x.fillStyle='#fff';x.font='bold 22px Arial';x.fillText('GAME OVER · toca',90,240)}}}}},
 breakout:{n:'🧱 Ladrillos',run(c,x,sc){let pd=150,bx=180,by=400,vx=3,vy=-4,br=[],s=0,dead=0;const init=()=>{br=[];for(let i=0;i<6;i++)for(let j=0;j<8;j++)br.push({x:j*45,y:40+i*20,a:1});s=0;bx=180;by=400;vx=3;vy=-4;dead=0};init();
  const mv=e=>{if(e.key==='ArrowLeft'||e.key==='a')pd-=30;if(e.key==='ArrowRight'||e.key==='d')pd+=30;if(dead&&e.key===' ')init()};addEventListener('keydown',mv);const un=touchDir(c,(fx)=>{pd=fx*c.width-30;if(dead)init()});
  return{cleanup(){removeEventListener('keydown',mv);un()},step(t){pd=Math.max(0,Math.min(c.width-60,pd));if(!dead){bx+=vx;by+=vy;if(bx<0||bx>c.width)vx=-vx;if(by<0)vy=-vy;if(by>440&&by<456&&bx>pd&&bx<pd+60){vy=-Math.abs(vy);vx=(bx-pd-30)/8}if(by>c.height)dead=1;for(const q of br)if(q.a&&bx>q.x&&bx<q.x+43&&by>q.y&&by<q.y+18){q.a=0;vy=-vy;s+=10;break}if(!br.some(q=>q.a))init();sc(s)}
   x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);br.forEach((q,i)=>{if(q.a){x.fillStyle=`hsl(${i*8},80%,55%)`;x.fillRect(q.x+1,q.y,43,18)}});x.fillStyle='#fff';x.fillRect(pd,448,60,8);x.fillRect(bx-4,by-4,8,8);if(dead){x.font='bold 22px Arial';x.fillText('GAME OVER · toca',90,240)}}}}},
 memoria:{n:'🧠 Memoria',run(c,x,sc){let seq=[],inp=0,show=0,T=0,s=0,dead=0,lit=-1;const col=['#ff4fa3','#7ff0ff','#ffd23f','#7dff7d'];const nxt=()=>{seq.push(Math.floor(Math.random()*4));show=0;inp=0;T=performance.now()};const rs=()=>{seq=[];s=0;dead=0;nxt()};rs();
  const tap=i=>{if(show<seq.length||dead)return;lit=i;setTimeout(()=>lit=-1,150);if(i===seq[inp]){inp++;if(inp===seq.length){s++;setTimeout(nxt,500)}}else dead=1};
  const un=touchDir(c,(fx,fy)=>{if(dead){rs();return}if(fy>.2&&fy<.8)tap((fx>.5?1:0)+(fy>.5?2:0))});const mk=e=>{const m={'1':0,'2':1,'3':2,'4':3}[e.key];if(m!==undefined)tap(m);if(dead&&e.key===' ')rs()};addEventListener('keydown',mk);
  return{cleanup(){un();removeEventListener('keydown',mk)},step(t){if(show<seq.length&&performance.now()-T>600){lit=seq[show];show++;T=performance.now();setTimeout(()=>lit=-1,350)}sc(s);x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);for(let i=0;i<4;i++){x.fillStyle=col[i];x.globalAlpha=lit===i?1:.35;x.fillRect((i%2)*180+6,96+Math.floor(i/2)*144,168,138)}x.globalAlpha=1;x.fillStyle='#fff';x.font='14px Arial';x.fillText(show<seq.length?'Mira...':'Repite (toca o 1-4)',100,60);if(dead){x.font='bold 22px Arial';x.fillText('FALLASTE · toca',100,450)}}}}}
};
/* ---------- entrada ---------- */
const typing=e=>e.target&&/INPUT|TEXTAREA/.test(e.target.tagName);
addEventListener('keydown',e=>{if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(arcOpen){if(k==='escape'){closeArc();e.stopImmediatePropagation()}if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();e.stopImmediatePropagation();return}
 if(e.key==='F2'){openArc();e.preventDefault();return}
 if(k==='h')nextPower();else if(k==='x')usePower();else if(k==='q'){placeBlock();e.stopImmediatePropagation()}else if(k==='z')undoBlock();else if(k==='n'){if(cur)stopAll();else glitch()}},true);
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='x'&&POWERS[pw][1]==='laser')usePower(false)});
/* botones táctiles */
const bar=EL('div');bar.id='c2bar';
[['⚡ PODER',()=>{usePower();}],['🔁 CAMBIAR',nextPower],['🧱 BLOQUE',placeBlock],['↩ QUITAR',undoBlock],['🌀 GLITCH',()=>cur?stopAll():glitch()],['🕹 ARCADE',openArc]].forEach(([t,f])=>{const b=EL('button','',t);b.onclick=f;bar.appendChild(b)});
document.body.appendChild(bar);
/* ---------- bucle ---------- */
const _u=update;let c2err=0;
update=function(dt,raw){_u(dt,raw);if(arcOpen)return;try{powerTick(dt,raw);glitchTick(raw);rescue();unstuck(dt)}catch(e){if(!c2err++){console.error('caos2',e)}}};
pwUpd();
window.__caos2={glitch,stopAll,GL,usePower,nextPower,placeBlock,openArc,closeArc,POWERS,startG};

/* ---------- HUEVO DE PASCUA: escribe O-S-O (tecla O, S, O) en orden rápido ---------- */
(function(){
 let seq='',t=0;
 addEventListener('keydown',e=>{if(typeof typing==='function'&&typing(e))return;const k=e.key.toLowerCase();if(!'os'.includes(k)&&k!=='o')return;
  const now=performance.now();if(now-t>1200)seq='';t=now;seq=(seq+k).slice(-3);
  if(seq==='oso'){seq='';easter()}},false);
 function easter(){
  try{if(window.__cine&&window.__cine.stop)window.__cine.stop()}catch(e){}
  flash('🟡 HUEVO SOSAYON · +$1.000.000',3500);
  try{if(window.__x&&window.__x.SAVE)window.__x.SAVE.money=(window.__x.SAVE.money||0)+1000000}catch(e){}
  try{score+=1000000}catch(e){}
  for(let i=0;i<8;i++)setTimeout(()=>{try{boom(hero.x+rn(-12,12),0.5,hero.z+rn(-12,12),5,'p')}catch(e){}},i*180);
 }
})();
console.log('caos2 listo');
})();
