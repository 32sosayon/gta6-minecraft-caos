/* ===== MEZCLA de ideas de los otros juegos del usuario, adaptada a este motor (codigo propio):
   caos-2d-v2: potenciadores recogibles, combos, numeros flotantes, retos rotativos, mejoras.
   leonida-city: "director" de tension (si te quedas quieto llegan eventos antes).
   bahia_omega: economia/granja pasiva, minijuego de reflejos.
   Roguelike: cada 4 eventos o subida de rango eliges 1 de 3 mejoras. Todo en try/catch. */
(function(){
const $=id=>document.getElementById(id);const rn=(a,b)=>a+Math.random()*(b-a);
const K='caosMezcla1';let M={up:{},pk:0,retos:null,retoDia:0,evSeen:0,maxCombo:0};
try{Object.assign(M,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const sv=()=>{try{localStorage.setItem(K,JSON.stringify(M))}catch(e){}};
const say2=(t,d)=>{try{say(t,d||3)}catch(e){}};
let ac=null;const beep=(f,d)=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=.06;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.stop(ac.currentTime+d)}catch(e){}};
const busy=()=>$('splash')||['xmenu','xshop','xtalk','xcraft'].some(id=>{const e=$(id);return e&&e.style.display==='block'});
const lv=n=>M.up[n]||0;
/* ---------- mejoras roguelike ---------- */
const UPS=[
 {id:'iman',n:'🧲 Imán',d:'Recoges potenciadores desde más lejos',max:4},
 {id:'combo',n:'🔥 Combo+',d:'Los combos dan más bonus',max:4},
 {id:'huerto',n:'🌱 Huerto',d:'+8 $/s pasivo (granja)',max:5},
 {id:'taller',n:'🏭 Taller',d:'+25 $/s pasivo',max:5},
 {id:'suerte',n:'🍀 Suerte',d:'Potenciadores más seguido',max:4},
 {id:'rapido',n:'⚡ Director',d:'Eventos llegan más rápido',max:3}];
const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:150;background:rgba(0,0,20,.8);display:none;align-items:center;justify-content:center;flex-direction:column;gap:10px;color:#fff;font:16px system-ui';document.body.appendChild(box);
let pend=0,open=false;
function offer(){if(open||pend<=0)return;open=true;pend--;if(document.pointerLockElement)document.exitPointerLock();
 const pool=UPS.filter(u=>lv(u.id)<u.max).sort(()=>Math.random()-.5).slice(0,3);if(!pool.length){open=false;return}
 box.innerHTML='<div style="font-size:22px;font-weight:bold">⬆ ELIGE UNA MEJORA</div>';box.style.display='flex';
 const row=document.createElement('div');row.style.cssText='display:flex;gap:10px;flex-wrap:wrap;justify-content:center';
 for(const u of pool){const b=document.createElement('button');b.style.cssText='width:140px;padding:12px;border-radius:12px;border:2px solid #ffd54a;background:#241048;color:#fff;font:14px system-ui';
  b.innerHTML='<div style="font-size:20px">'+u.n+'</div><div style="margin-top:6px;opacity:.85">'+u.d+'</div><div style="margin-top:6px;color:#ffd54a">Nv '+lv(u.id)+' → '+(lv(u.id)+1)+'</div>';
  b.onclick=()=>{M.up[u.id]=lv(u.id)+1;sv();box.style.display='none';open=false;beep(880,.2);say2('Mejora: '+u.n+' nv '+M.up[u.id]);setTimeout(offer,300)};row.appendChild(b)}
 box.appendChild(row)}
/* ---------- potenciadores recogibles ---------- */
const PW=[['❤','Bonus +300',0xff4466,()=>{score+=300}],['🛡','Combo protegido 20 s',0x44aaff,()=>{M.sh=20}],['✖2','PUNTOS x2 durante 20 s',0xffd23a,()=>{M.x2=20}],['⚡','Gravedad lunar 12 s',0x66ff88,()=>{M.gr=12}]];
const pks=[];let spT=8;
function spawnPk(){const t=Math.floor(Math.random()*PW.length),a=rn(0,6.28),r=rn(10,28),x=hero.x+Math.cos(a)*r,z=hero.z+Math.sin(a)*r;
 const m=new THREE.Mesh(new THREE.OctahedronGeometry(.8),new THREE.MeshBasicMaterial({color:PW[t][2]}));m.position.set(x,topAt(x,z)+1.4,z);scene.add(m);pks.push({m,t,ttl:40})}
function take(p){const d=PW[p.t];try{d[3]()}catch(e){};M.pk++;sv();beep(1000,.12);setTimeout(()=>beep(1400,.12),80);say2(d[0]+' '+d[1],2);for(let i=0;i<10;i++)fire(p.m.position.x,p.m.position.y,p.m.position.z,rn(-4,4),rn(2,7),rn(-4,4),.6,.8,0);scene.remove(p.m);bump()}
/* ---------- numeros flotantes y combos ---------- */
const hud=document.createElement('div');hud.style.cssText='position:fixed;left:50%;top:34%;transform:translateX(-50%);z-index:58;pointer-events:none;text-align:center;font:bold 20px system-ui;color:#ffe27a;text-shadow:0 0 6px #000';document.body.appendChild(hud);
const st=document.createElement('div');st.style.cssText='position:fixed;left:6px;bottom:6px;z-index:55;color:#fff;font:11px system-ui;background:rgba(0,0,0,.45);padding:3px 7px;border-radius:8px;pointer-events:none';document.body.appendChild(st);
function floatTxt(t,c){const e=document.createElement('div');e.textContent=t;e.style.cssText='transition:all 1.1s;opacity:1;color:'+(c||'#ffe27a');hud.appendChild(e);requestAnimationFrame(()=>{e.style.opacity=0;e.style.transform='translateY(-40px)'});setTimeout(()=>e.remove(),1200)}
let lastScore=null,comboT=0,combo=0,pas=0;
/* ---------- retos rotativos (cambian cada dia) ---------- */
const POOL=[['Recoge 5 potenciadores','pk',5,1500],['Completa 2 eventos','ev',2,2500],['Logra un combo x6','combo',6,2000],['Recoge 10 cubos de oro','gold',10,2500],['Gana 3 carreras','races',3,3000]];
function curVal(k){const E=(window.__ev&&window.__ev.ST)||{};if(k==='pk')return M.pk;if(k==='combo')return M.maxCombo||0;if(k==='ev')return E.ev||0;if(k==='gold')return E.gold||0;if(k==='races')return E.races||0;return 0}
const today=()=>Math.floor(Date.now()/864e5);
function newRetos(){M.retos=POOL.slice().sort(()=>Math.random()-.5).slice(0,3).map(r=>({n:r[0],k:r[1],g:r[2],r:r[3],base:curVal(r[1]),done:false}));M.retoDia=today();sv()}
if(!M.retos||M.retoDia!==today())newRetos();
function bump(){M.retos.forEach(r=>{if(!r.done&&curVal(r.k)-r.base>=r.g){r.done=true;score+=r.r;beep(1200,.3);say2('🏆 RETO: '+r.n+' +'+r.r,4);sv()}})}
/* ---------- minijuego de reflejos ---------- */
const rb=document.createElement('button');rb.style.cssText='position:fixed;z-index:120;display:none;width:84px;height:84px;border-radius:50%;border:4px solid #fff;background:#e33;color:#fff;font:bold 15px system-ui';document.body.appendChild(rb);
let rf=null;
function startReflex(){if(rf||busy())return;rf={n:0,hit:0};say2('🎯 REFLEJOS: toca los botones rojos rápido',3);nextB()}
function nextB(){if(!rf)return;if(rf.n>=5){const s=rf.hit*600;score+=s;say2('Reflejos: '+rf.hit+'/5 · +'+s,3);rf=null;rb.style.display='none';return}
 rf.n++;rb.style.left=rn(10,Math.max(20,innerWidth-100))+'px';rb.style.top=rn(80,Math.max(120,innerHeight-160))+'px';rb.textContent='¡YA!';rb.style.display='block';const my=rf.n;
 rf.to=setTimeout(()=>{if(rf&&rf.n===my){rb.style.display='none';setTimeout(nextB,400)}},1300)}
rb.onclick=e=>{e.preventDefault();if(!rf)return;clearTimeout(rf.to);rf.hit++;beep(1100,.1);rb.style.display='none';setTimeout(nextB,300)};
/* ---------- bucle ---------- */
let last=performance.now(),idle=0,px=0,pz=0,rfT=70,lastEv=-1,lastRank=-1;
setInterval(()=>{const now=performance.now(),dt=Math.min(.3,(now-last)/1000);last=now;
 try{
  if(lastScore===null)lastScore=score;
  if(busy())return;
  const E=(window.__ev&&window.__ev.ST)||{};
  if(lastEv<0){lastEv=E.ev||0;lastRank=E.rank||0}
  if((E.ev||0)>lastEv){const n=E.ev-lastEv;lastEv=E.ev;M.evSeen+=n;if(M.evSeen>=4){M.evSeen-=4;pend++}bump();sv()}
  if((E.rank||0)>lastRank){lastRank=E.rank;pend++}
  if(pend>0&&!open)offer();
  if(open)return;
  const d=score-lastScore;
  if(d>=50){combo=comboT>0?combo+1:1;comboT=4;const bonus=Math.floor(d*.08*lv('combo')*Math.min(combo,10)+(M.x2>0?d:0));
   floatTxt('+'+d+(bonus?' (+'+bonus+')':'')+(combo>1?'  x'+combo:''),M.x2>0?'#ffd23a':'#ffe27a');if(combo>(M.maxCombo||0)){M.maxCombo=combo;bump()}
   if(bonus)score+=bonus}
  lastScore=score;if(M.sh>0&&comboT>0)comboT=4;if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  pas+=dt*(lv('huerto')*8+lv('taller')*25);if(pas>=1){const g=Math.floor(pas);pas-=g;score+=g;lastScore=score}
  if(M.x2>0)M.x2-=dt;if(M.sh>0)M.sh-=dt;
  if(M.gr>0){M.gr-=dt;if(!M.grOn){M.grOn=GR;GR=9}if(M.gr<=0){GR=M.grOn;M.grOn=0}}
  spT-=dt;if(spT<=0){spawnPk();spT=Math.max(6,rn(12,22)-lv('suerte')*2.5)}
  const R2=2.6+lv('iman')*1.6;
  for(let i=pks.length-1;i>=0;i--){const p=pks[i];p.ttl-=dt;p.m.rotation.y+=dt*3;p.m.position.y+=Math.sin(now/300+i)*.01;
   const dist=Math.hypot(hero.x-p.m.position.x,hero.z-p.m.position.z);
   if(dist<R2&&Math.abs(hero.y+1-p.m.position.y)<4){pks.splice(i,1);take(p)}
   else if(p.ttl<=0||dist>120){scene.remove(p.m);pks.splice(i,1)}}
  const mv=Math.hypot(hero.x-px,hero.z-pz);px=hero.x;pz=hero.z;idle=mv<.2?idle+dt:0;
  const ev=window.__ev;
  if(ev&&!ev.cur){if(idle>6&&Math.random()<dt*.15)ev.start();else if(lv('rapido')&&Math.random()<dt*lv('rapido')*.02)ev.start()}
  rfT-=dt;if(rfT<=0){rfT=rn(70,110);if(!ev||!ev.cur)startReflex()}
  const act=M.retos.map(r=>(r.done?'✅ ':'▫ ')+r.n+(r.done?'':' '+Math.min(r.g,Math.max(0,curVal(r.k)-r.base))+'/'+r.g)).join('<br>');
  const inc=lv('huerto')*8+lv('taller')*25;
  st.innerHTML='<b>Retos</b><br>'+act+(M.x2>0?'<br>✖2 '+Math.ceil(M.x2)+'s':'')+(M.sh>0?'<br>🛡 '+Math.ceil(M.sh)+'s':'')+(inc?'<br>🌱 +'+inc+'$/s':'');
 }catch(e){}
},100);
window.__mez={M,offer:()=>{pend++;offer()},startReflex,spawnPk};
})();
