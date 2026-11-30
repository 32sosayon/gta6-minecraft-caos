/* ===== EVENTOS ALEATORIOS + RANGOS: rompe la monotonía. Cada 35-60 s ocurre algo distinto.
   Lluvia de oro, meteoros, carrera relámpago, gravedad lunar, oleada de botín. Rangos con premio al subir. Todo en try/catch. */
(function(){
const $=id=>document.getElementById(id);
const rn=(a,b)=>a+Math.random()*(b-a);
const SK='caosEventos1';let ST={ev:0,gold:0,races:0,rank:0};
try{Object.assign(ST,JSON.parse(localStorage.getItem(SK)||'{}'))}catch(e){}
const saveST=()=>{try{localStorage.setItem(SK,JSON.stringify(ST))}catch(e){}};
const say2=(t,d)=>{try{say(t,d||3)}catch(e){}};
let actx=null;
function beep(f,d,type){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.type=type||'square';o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(actx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+d);o.stop(actx.currentTime+d)}catch(e){}}
const jingle=()=>[660,880,1320].forEach((f,i)=>setTimeout(()=>beep(f,.15),i*90));
const blocked=()=>$('splash')||['xmenu','xshop','xtalk','xcraft'].some(id=>{const e=$(id);return e&&e.style.display==='block'});
const things=[];   /* objetos 3D temporales */
const add=m=>{scene.add(m);things.push(m);return m};
const dropAll=()=>{while(things.length){const m=things.pop();scene.remove(m)}};
const burst=(x,y,z,n)=>{for(let i=0;i<n;i++)fire(x,y,z,rn(-5,5),rn(2,9),rn(-5,5),rn(.4,1),rn(.5,1.2),0)};
/* HUD */
const bar=document.createElement('div');bar.style.cssText='position:fixed;left:50%;top:48px;transform:translateX(-50%);z-index:60;background:rgba(10,0,30,.72);color:#ffe27a;font:bold 14px system-ui;padding:5px 12px;border-radius:14px;border:1px solid #ffd54a;display:none;pointer-events:none;text-align:center';
document.body.appendChild(bar);
const rk=document.createElement('div');rk.style.cssText='position:fixed;right:6px;bottom:6px;z-index:55;color:#cfe;font:11px system-ui;background:rgba(0,0,0,.45);padding:3px 7px;border-radius:8px;pointer-events:none';
document.body.appendChild(rk);
const RANKS=[[0,'Novato'],[3000,'Callejero'],[10000,'Matón'],[30000,'Capo'],[80000,'Leyenda'],[200000,'Rey del Caos']];
function rankTick(){let r=0;for(let i=0;i<RANKS.length;i++)if(score>=RANKS[i][0])r=i;
 if(r>ST.rank){ST.rank=r;saveST();score+=r*500;jingle();say2('🏆 ¡RANGO: '+RANKS[r][1].toUpperCase()+'! +'+(r*500)+' bonus',4)}
 else if(r<ST.rank&&score<RANKS[ST.rank][0]&&false){}
 const nx=RANKS[r+1];rk.textContent='🏆 '+RANKS[r][1]+(nx?' · próximo en '+Math.max(0,nx[0]-Math.floor(score)):' · MÁXIMO')+' · eventos '+ST.ev}
/* ----- evento actual ----- */
let cur=null,nextIn=40;
const mkGlow=(col,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),new THREE.MeshBasicMaterial({color:col}));return m};
const EVENTS=[
{n:'💰 LLUVIA DE ORO: recoge los cubos dorados',t:30,start(c){c.o=[];for(let i=0;i<16;i++){const a=rn(0,6.28),r=rn(6,26),x=hero.x+Math.cos(a)*r,z=hero.z+Math.sin(a)*r;const m=add(mkGlow(0xffd23a,.9));m.position.set(x,topAt(x,z)+1.2,z);c.o.push(m)}},
 tick(c,dt){for(const m of c.o.slice()){m.rotation.y+=dt*3;m.position.y+=Math.sin(performance.now()/300+m.position.x)*.01;if(Math.hypot(m.position.x-hero.x,m.position.z-hero.z)<2.6){c.o.splice(c.o.indexOf(m),1);scene.remove(m);score+=250;ST.gold++;burst(m.position.x,m.position.y,m.position.z,10);beep(900+c.o.length*30,.1)}}
  c.txt=c.o.length+' cubos';if(!c.o.length)return true},
 end(c,won){if(won){score+=1500;say2('¡Todo el oro! +1500',3)}}},
{n:'☄ METEOROS: ¡esquiva y sobrevive!',t:22,start(c){c.k=0},
 tick(c,dt){c.k-=dt;if(c.k<=0){c.k=rn(.5,1.1);const a=rn(0,6.28),r=rn(6,22),x=hero.x+Math.cos(a)*r,z=hero.z+Math.sin(a)*r;
   const m=add(mkGlow(0xff5a1a,1.6));m.position.set(x,45,z);m.vy=-38;(c.m=c.m||[]).push(m)}
  for(const m of (c.m||[]).slice()){m.position.y+=m.vy*dt;fire(m.position.x,m.position.y,m.position.z,0,0,0,.4,1,0);
   const g=topAt(m.position.x,m.position.z);if(m.position.y<=g+1){c.m.splice(c.m.indexOf(m),1);scene.remove(m);try{boom(m.position.x,g+1,m.position.z,6,'f')}catch(e){}}}
  c.txt='sobrevive '+Math.ceil(c.left)+'s'},
 end(c,won){(c.m||[]).forEach(m=>scene.remove(m));if(won){score+=2000;say2('¡Sobreviviste a los meteoros! +2000',3)}}},
{n:'🏁 CARRERA RELÁMPAGO: llega a la baliza',t:35,start(c){let x,z,tries=0;do{const a=rn(0,6.28),r=rn(70,110);x=hero.x+Math.cos(a)*r;z=hero.z+Math.sin(a)*r;tries++}while(tries<20&&topAt(x,z)>.6);
  c.x=x;c.z=z;const b=add(new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,60,12,1,true),new THREE.MeshBasicMaterial({color:0x33ffcc,transparent:true,opacity:.35,side:THREE.DoubleSide})));b.position.set(x,30,z);c.b=b},
 tick(c,dt){const d=Math.hypot(c.x-hero.x,c.z-hero.z);c.txt='baliza a '+Math.floor(d)+' m · '+Math.ceil(c.left)+'s';c.b.rotation.y+=dt;if(d<5)return true},
 end(c,won){if(won){ST.races++;const b=Math.floor(c.left*80);score+=2000+b;say2('¡Llegaste! +'+(2000+b)+' (bonus tiempo '+b+')',3.5)}}},
{n:'🌙 GRAVEDAD LUNAR: salta muy alto',t:20,start(c){c.g=GR;GR=9},tick(c){c.txt='saltos de 20 s'},end(c){GR=c.g||24}},
{n:'🥷 BOTÍN HUYE: atrapa al ladrón dorado',t:30,start(c){const a=rn(0,6.28),x=hero.x+Math.cos(a)*18,z=hero.z+Math.sin(a)*18;const m=add(mkGlow(0xffcc00,1.4));m.position.set(x,topAt(x,z)+1,z);c.m=m;c.a=a},
 tick(c,dt){const m=c.m,dx=m.position.x-hero.x,dz=m.position.z-hero.z,d=Math.hypot(dx,dz)||1;const sp=d<14?9:2;c.a+=Math.sin(performance.now()/700)*dt;
   m.position.x+=(dx/d*.8+Math.cos(c.a)*.4)*sp*dt;m.position.z+=(dz/d*.8+Math.sin(c.a)*.4)*sp*dt;m.position.y=topAt(m.position.x,m.position.z)+1+Math.abs(Math.sin(performance.now()/150))*.6;m.rotation.y+=dt*6;fire(m.position.x,m.position.y,m.position.z,rn(-1,1),1,rn(-1,1),.4,.5,0);
   c.txt='ladrón a '+Math.floor(d)+' m';if(d<2.4)return true},
 end(c,won){if(c.m)scene.remove(c.m);if(won){score+=3000;say2('¡Atrapado! +3000',3)}}}
];
function startEv(){const E=EVENTS[Math.floor(Math.random()*EVENTS.length)];const c={E,left:E.t,txt:''};try{E.start(c)}catch(e){dropAll();return}cur=c;ST.ev++;saveST();say2('⚡ EVENTO: '+E.n,4);beep(440,.25,'sawtooth');setTimeout(()=>beep(660,.25,'sawtooth'),150)}
function endEv(won){const c=cur;cur=null;try{c.E.end(c,won)}catch(e){}dropAll();bar.style.display='none';if(won){jingle()}else say2('Evento terminado',2);saveST();nextIn=rn(35,60)}
let last=performance.now();
setInterval(()=>{const now=performance.now(),dt=Math.min(.25,(now-last)/1000);last=now;
 try{rankTick();if(blocked())return;
  if(!cur){nextIn-=dt;if(nextIn<=0)startEv();return}
  cur.left-=dt;let r=false;try{r=cur.E.tick(cur,dt)}catch(e){r=false;cur.left=0}
  bar.style.display='block';bar.textContent=cur.E.n+' · '+cur.txt+' · '+Math.ceil(Math.max(0,cur.left))+'s';
  if(r)endEv(true);else if(cur.left<=0)endEv(cur.E.n.indexOf('METEOROS')>=0||cur.E.n.indexOf('LUNAR')>=0)}catch(e){}
},100);
window.__ev={start:startEv,get cur(){return cur},ST};
})();
