/* ===== CASAS: INTERIORES Y ROBO A CASAS / PERSONAS + NPC MAS VIVOS (codigo propio) =====
   - Cerca de una casa baja aparece el boton "ROBAR CASA": entras a un interior (habitacion 2D) y registras muebles.
     Cada mueble tarda en registrarse, mete ruido; si el ruido llega al maximo salta la alarma. El dueño vuelve en 30 s.
   - Cerca de un peaton aparece "ATRACAR": te da dinero, el peaton huye y sube la busqueda.
   - Los peatones cercanos saludan y comentan con burbujas de texto.
   Tecla H = accion (en movil, el boton aparece solo cuando hay algo que robar). */
(function(){
const $=id=>document.getElementById(id);const rn=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)];
const say2=(t,d)=>{try{say(t,d||2.5)}catch(e){}};
let ac=null;const beep=(f,d,ty)=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=ty||'square';o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.stop(ac.currentTime+d)}catch(e){}};
const K='caosCasas1';let S={casas:0,atracos:0,botin:0};try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const sv=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const busy=()=>$('splash')||['xmenu','xshop','xtalk','xcraft'].some(id=>{const e=$(id);return e&&e.style.display==='block'});
/* ---------- boton contextual ---------- */
const bt=document.createElement('button');bt.style.cssText='position:fixed;right:14px;bottom:260px;z-index:34;min-width:96px;height:64px;border-radius:32px;border:3px solid #fff;background:rgba(200,30,100,.85);color:#fff;font:bold 14px system-ui;display:none;touch-action:none';document.body.appendChild(bt);
let target=null;
const lastHouse={};
function nearHouse(){const px=hero.x,pz=hero.z;for(let a=0;a<8;a++){const x=px+Math.cos(a*.785)*4.2,z=pz+Math.sin(a*.785)*4.2,h=topAt(x,z);if(h>=3&&h<=10){const k=Math.floor(x/6)+','+Math.floor(z/6);if(!(lastHouse[k]>Date.now()-120000))return k}}return null}
function nearNpc(){let b=null,bd=3.2;for(const p of npcs){if(p.dead||p.mugged>0)continue;const d=Math.hypot(p.x-hero.x,p.z-hero.z);if(d<bd){bd=d;b=p}}return b}
function pickTarget(){if(veh||room)return null;const n=nearNpc();if(n)return{t:'npc',p:n,l:'🥷 ATRACAR'};const h=nearHouse();if(h)return{t:'casa',k:h,l:'🏠 ROBAR CASA'};return null}
function act(){if(!target)return;if(target.t==='npc')mug(target.p);else enterHouse(target.k)}
bt.onclick=act;bt.addEventListener('pointerdown',e=>e.stopPropagation());
addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key.toLowerCase()==='h')act()});
/* ---------- atraco a personas ---------- */
function mug(p){p.mugged=40;const g=Math.floor(rn(80,420));score+=g;S.atracos++;S.botin+=g;sv();heat+=4;beep(300,.12);
 try{npcSay(p,pk(['¡Mi cartera!','¡Socorro!','¡Toma, no me hagas daño!','¡Policíaaa!']),3);p.panic=7;p.fx=hero.x;p.fz=hero.z}catch(e){}
 say2('🥷 Atraco: +$'+g,2)}
/* ---------- interior de la casa ---------- */
let room=null;
const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:140;background:#0a0618;display:none;flex-direction:column;align-items:center;justify-content:center;color:#fff;font:14px system-ui;user-select:none';document.body.appendChild(ov);
const CAP=['🛋 Sofá','📺 TV','🗄 Cajón','🧊 Nevera','💍 Joyero','🔐 Caja fuerte','🖼 Cuadro','🛏 Cama'];
function enterHouse(k){if(room)return;lastHouse[k]=Date.now();try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}
 const items=CAP.slice().sort(()=>Math.random()-.5).slice(0,6).map(n=>({n,done:false,val:n.includes('fuerte')?Math.floor(rn(900,2200)):n.includes('Joyero')?Math.floor(rn(500,1300)):Math.floor(rn(60,500)),trap:Math.random()<.14,busy:0}));
 room={items,noise:0,t:30,loot:0,cur:null,prog:0};S.casas++;sv();beep(200,.2,'sawtooth');render();room.iv=setInterval(tick,100)}
function render(){if(!room)return;ov.style.display='flex';
 ov.innerHTML='<div style="font:bold 20px system-ui;margin-bottom:6px">🏠 INTERIOR · registra rápido y sal antes de que vuelva el dueño</div>'
 +'<div id="hb" style="width:min(520px,88vw);height:12px;background:#222;border-radius:6px;overflow:hidden"><div id="hn" style="height:100%;width:0;background:#e33"></div></div>'
 +'<div style="margin:6px;opacity:.9">Ruido · Botín: <b id="hl">$0</b> · Dueño vuelve en <b id="ht">30</b> s</div>'
 +'<div style="display:grid;grid-template-columns:repeat(3,minmax(96px,150px));gap:10px;margin:8px">'+room.items.map((it,i)=>'<button data-i="'+i+'" style="height:86px;border-radius:14px;border:2px solid '+(it.done?'#555':'#ffd54a')+';background:'+(it.done?'#1a1a1a':'#2a1650')+';color:#fff;font:15px system-ui" '+(it.done?'disabled':'')+'>'+it.n+(it.done?'<br>✔ vacío':'')+'</button>').join('')+'</div>'
 +'<button id="hout" style="width:200px;height:56px;border-radius:14px;border:2px solid #fff;background:#a22;color:#fff;font:bold 16px system-ui">🚪 SALIR</button>';
 ov.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{if(room.cur!==null)return;room.cur=+b.dataset.i;room.prog=0;beep(500,.05)});
 $('hout').onclick=()=>leave(false)}
function tick(){if(!room)return;room.t-=.1;if(room.cur!==null){const it=room.items[room.cur];room.prog+=.1;room.noise+=.1*(it.trap?9:3.2);
   if(room.prog>=.9){it.done=true;room.cur=null;if(it.trap){room.noise=100;say2('🐕 ¡Perro guardián!',2);beep(120,.4,'sawtooth')}else{room.loot+=it.val;beep(900,.1);setTimeout(()=>beep(1300,.1),80)}render()}}
 else room.noise=Math.max(0,room.noise-.8);
 const hn=$('hn'),hl=$('hl'),ht=$('ht');if(hn)hn.style.width=Math.min(100,room.noise)+'%';if(hl)hl.textContent='$'+room.loot;if(ht)ht.textContent=Math.max(0,Math.ceil(room.t));
 if(room.noise>=100)leave(true);else if(room.t<=0)leave(true,true)}
function leave(alarm,owner){if(!room)return;clearInterval(room.iv);const r=room;room=null;ov.style.display='none';
 if(alarm){heat+=owner?10:18;const loss=Math.floor(r.loot*.5);score+=r.loot-loss;S.botin+=r.loot-loss;say2(owner?'🏠 ¡Volvió el dueño! Huiste con $'+(r.loot-loss):'🚨 ¡ALARMA! Te llevas $'+(r.loot-loss),3.5);beep(150,.5,'sawtooth')}
 else{score+=r.loot;S.botin+=r.loot;heat+=r.loot>800?6:2;say2('🏠 Robo limpio: +$'+r.loot,3);if(r.loot>0){beep(1000,.1);setTimeout(()=>beep(1500,.15),90)}}sv()}
/* ---------- NPC mas vivos ---------- */
const LINES=['¡Buenas!','Qué día más raro...','¿Has visto eso?','Me encanta esta ciudad','¡Cuidado con el tráfico!','Hoy hay mucho caos','¿Tienes hora?','Dicen que hay un dragón...'];
let talkT=3;
/* ---------- bucle ---------- */
let last=performance.now();
setInterval(()=>{const now=performance.now(),dt=Math.min(.3,(now-last)/1000);last=now;try{
 for(const p of npcs){if(p.mugged>0)p.mugged-=dt}
 if(busy()||room){bt.style.display='none';return}
 target=pickTarget();if(target){bt.textContent=target.l;bt.style.display=(('ontouchstart' in window)||navigator.maxTouchPoints>0||new URLSearchParams(location.search).get('touch')==='1')?'block':'none';
  const pr=$('prompt');if(pr&&!pr.textContent)pr.textContent='[H] '+target.l}
 else bt.style.display='none';
 talkT-=dt;if(talkT<=0){talkT=rn(4,8);let b=null,bd=13;for(const p of npcs){if(p.dead||p.say)continue;const d=Math.hypot(p.x-hero.x,p.z-hero.z);if(d<bd){bd=d;b=p}}if(b)npcSay(b,pk(LINES),3)}
}catch(e){}},120);
window.__casas={S,enterHouse,mug,get room(){return room},leave};
})();
