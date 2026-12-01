/* ===== CONTROLES TACTILES NUEVOS (codigo propio) =====
   Joystick flotante ANALOGICO (zona muerta + curva), camara por arrastre con aceleracion, <=5 botones a pie,
   esquema distinto en coche (direccion analogica + pedales ACEL/FRENO + freno de mano + salir + camara),
   boton ACCION contextual, botones >=72 px con iconos, zona segura, haptica, suelta todo al perder foco,
   modo zurdo, opacidad y sensibilidad ajustables. Usa Pointer Events (multitoque real). */
(function(){
const $=id=>document.getElementById(id);const Q=new URLSearchParams(location.search);
const isTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0||Q.get('touch')==='1';
const KT='caosTactil1';const cfg={lefty:false,vib:true,op:.55,sens:1};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(KT)||'{}'))}catch(e){}
const sv=()=>{try{localStorage.setItem(KT,JSON.stringify(cfg))}catch(e){}};
const API={cfg,
 toggle(k){cfg[k]=!cfg[k];sv();layout()},
 setv(k,v){cfg[k]=v;sv();layout()},
 state:{}};window.__tactil=API;
if(!isTouch){return}
const st=document.createElement('style');st.textContent=`
#tb{display:none!important}
#xbtn,#xarea,#vbar,#c2bar{display:none!important}
#tmenu{position:fixed;right:8px;top:258px;z-index:62;max-height:55vh;overflow:auto;background:rgba(10,0,30,.92);border:1px solid #888;border-radius:12px;padding:8px;display:none;flex-direction:column;gap:6px;max-width:70vw}
#tmenu.open{display:flex}
#tmenu>*{position:static!important;display:block!important;transform:none!important;width:auto!important;height:auto!important;left:auto!important;top:auto!important;right:auto!important;bottom:auto!important}
#tmbtn{position:fixed;right:8px;top:214px;z-index:60;width:48px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.4);background:rgba(10,0,30,.6);color:#fff;font:bold 20px system-ui}
#tz{position:fixed;inset:0;z-index:19;touch-action:none;-webkit-user-select:none;user-select:none}
.tbtn{position:fixed;z-index:32;border-radius:50%;border:3px solid rgba(255,255,255,.85);background:rgba(20,8,50,.55);color:#fff;font:bold 12px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;-webkit-user-select:none;user-select:none;line-height:1.05;text-align:center}
.tbtn i{font-style:normal;font-size:26px;display:block}
.tbtn.dn{background:rgba(255,80,160,.85);transform:scale(.94)}
.tbtn.rect{border-radius:22px}
#jbase,#jknob{position:fixed;z-index:31;border-radius:50%;pointer-events:none;display:none}
#jbase{width:150px;height:150px;border:3px solid rgba(255,255,255,.6);background:rgba(255,255,255,.1)}
#jknob{width:64px;height:64px;background:rgba(255,255,255,.55);border:2px solid #fff}`;document.head.appendChild(st);
const tz=document.createElement('div');tz.id='tz';document.body.appendChild(tz);
const jb=document.createElement('div');jb.id='jbase';const jk=document.createElement('div');jk.id='jknob';document.body.append(jb,jk);
/* ---------- botones ---------- */
const B={};
function mk(id,icon,label,opts){const b=document.createElement('div');b.className='tbtn'+(opts&&opts.rect?' rect':'');b.innerHTML='<i>'+icon+'</i>'+label;b.dataset.id=id;document.body.appendChild(b);B[id]={el:b,hold:!!(opts&&opts.hold),on:opts&&opts.on,off:opts&&opts.off,pid:null,w:opts&&opts.w||76,h:opts&&opts.h||opts&&opts.w||76};return b}
const buzz=ms=>{if(cfg.vib&&navigator.vibrate){try{navigator.vibrate(ms)}catch(e){}}};
const clr=()=>{for(const k in B){B[k].pid=null;B[k].el.classList.remove('dn')}joyPid=null;camPid=null;joy.x=joy.z=0;API.pedal=0;keys.shift=0;keys.space=0;jb.style.display=jk.style.display='none'};
/* a pie */
mk('fire','🚀','FUEGO',{hold:false,on:()=>shootPlayer(),w:96});
mk('jump','⬆','SALTO',{hold:true,on:()=>{keys.space=1},off:()=>{keys.space=0},w:76});
mk('act','🖐','USAR',{on:()=>{const c=typeof nearestCar==='function'&&nearestCar(7);if(c)useCar();else{const x=$('xbtn');if(x)x.click()}},w:80});
mk('tnt','💣','TNT',{on:()=>throwTNT(),w:72});
mk('cam','🎥','CÁM',{on:()=>{mode=mode?0:1},w:68});
/* en coche */
mk('gas','▲','ACEL',{hold:true,rect:true,on:()=>{API.pedal=1},off:()=>{API.pedal=0},w:92,h:140});
mk('brk','▼','FRENO',{hold:true,rect:true,on:()=>{API.pedal=-1},off:()=>{API.pedal=0},w:92,h:96});
mk('hb','✋','MANO',{hold:true,on:()=>{keys.space=1},off:()=>{keys.space=0},w:76});
mk('out','🚪','SALIR',{on:()=>useCar(),w:76});
const FOOT=['fire','jump','act','tnt','cam'],CAR=['gas','brk','hb','out','cam'];
let inCar=false,lastLbl='';
function layout(){const W=innerWidth,H=innerHeight,m=Math.max(14,Math.min(W,H)*.04),L=cfg.lefty;
 const X=(w,off)=>L?m+off:W-m-w-off;                   /* x en el lado de los botones */
 const place=(id,off,bot)=>{const b=B[id],e=b.el;e.style.width=b.w+'px';e.style.height=b.h+'px';e.style.left=X(b.w,off)+'px';e.style.bottom=bot+'px';e.style.top='auto';e.style.opacity=cfg.op};
 const sb=m+((window.visualViewport&&0)||0);
 place('fire',0,sb);place('jump',108,sb+10);place('act',10,sb+112);place('tnt',104,sb+110);place('cam',200,sb+14);
 place('gas',0,sb+110);place('brk',0,sb);place('hb',108,sb+10);place('out',108,sb+100);
 B.cam.el.style.left=X(B.cam.w,200)+'px';
 B.cam.el.style.bottom=(inCar?sb+130:sb+14)+'px';if(inCar)B.cam.el.style.left=X(B.cam.w,108)+'px';
 for(const k in B){const show=(inCar?CAR:FOOT).includes(k);B[k].el.style.display=show?'flex':'none'}
 jb.style.opacity=jk.style.opacity=Math.min(1,cfg.op+.25)}
addEventListener('resize',layout);layout();
/* menu: reune los botones extra del juego (vida.js / caos2.js) para que no tapen los controles */
const tm=document.createElement('div');tm.id='tmenu';document.body.appendChild(tm);const mbn=document.createElement('button');mbn.id='tmbtn';mbn.textContent='☰';document.body.appendChild(mbn);
for(const id of ['xbtn','vbar','c2bar','xarea']){const e=$(id);if(e)tm.appendChild(e)}
mbn.onclick=()=>tm.classList.toggle('open');
/* ---------- joystick flotante + camara ---------- */
let joyPid=null,jo=null,camPid=null,lo=null,lt=0;const R=75,DZ=.12;
const lim=(v,a,b)=>v<a?a:v>b?b:v;
function inLeftZone(x){return cfg.lefty?x>innerWidth*.55:x<innerWidth*.45}
tz.addEventListener('pointerdown',e=>{try{tz.setPointerCapture(e.pointerId)}catch(_){}idle=0;try{unlock()}catch(_){}
 if(joyPid===null&&inLeftZone(e.clientX)){joyPid=e.pointerId;jo=[e.clientX,e.clientY];jb.style.display=jk.style.display='block';
  jb.style.left=(jo[0]-75)+'px';jb.style.top=(jo[1]-75)+'px';jk.style.left=(jo[0]-32)+'px';jk.style.top=(jo[1]-32)+'px'}
 else if(camPid===null){camPid=e.pointerId;lo=[e.clientX,e.clientY];lt=e.timeStamp}
 e.preventDefault()});
tz.addEventListener('pointermove',e=>{idle=0;
 if(e.pointerId===joyPid){let dx=e.clientX-jo[0],dy=e.clientY-jo[1];const d=Math.hypot(dx,dy)||1,over=Math.max(0,d-R);
  if(over>0){jo[0]+=dx/d*over;jo[1]+=dy/d*over;dx=e.clientX-jo[0];dy=e.clientY-jo[1];jb.style.left=(jo[0]-75)+'px';jb.style.top=(jo[1]-75)+'px'}
  const dd=Math.min(R,Math.hypot(dx,dy)),raw=dd/R;let mag=raw<DZ?0:Math.pow((raw-DZ)/(1-DZ),1.5);
  const ux=dd?dx/Math.hypot(dx,dy):0,uy=dd?dy/Math.hypot(dx,dy):0;
  joy.x=ux*mag;joy.z=inCar?joy.z:uy*mag;                                     /* en coche el stick solo gira */
  keys.shift=(!inCar&&raw>.92)?1:0;
  jk.style.left=(jo[0]+ux*dd-32)+'px';jk.style.top=(jo[1]+uy*dd-32)+'px'}
 else if(e.pointerId===camPid){const dx=e.clientX-lo[0],dy=e.clientY-lo[1],dt=Math.max(4,e.timeStamp-lt);lt=e.timeStamp;
  const speed=Math.hypot(dx,dy)/dt,acc=1+Math.min(1.2,speed*.5),k=.0032*cfg.sens*acc;
  yaw-=dx*k;pitch=lim(pitch-dy*k,-1.3,1.3);lo=[e.clientX,e.clientY]}
 e.preventDefault()});
const up=e=>{if(e.pointerId===joyPid){joyPid=null;joy.x=0;if(!inCar)joy.z=0;keys.shift=0;jb.style.display=jk.style.display='none'}
 if(e.pointerId===camPid)camPid=null};
tz.addEventListener('pointerup',up);tz.addEventListener('pointercancel',up);tz.addEventListener('lostpointercapture',up);
/* botones */
for(const k in B){const b=B[k];const el=b.el;
 el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(_){}idle=0;try{unlock()}catch(_){}b.pid=e.pointerId;el.classList.add('dn');buzz(k==='fire'?18:10);if(b.on)b.on();e.preventDefault();e.stopPropagation()});
 const rel=e=>{if(b.pid!==e.pointerId)return;b.pid=null;el.classList.remove('dn');if(b.off)b.off();e.preventDefault()};
 el.addEventListener('pointerup',rel);el.addEventListener('pointercancel',rel);el.addEventListener('lostpointercapture',rel)}
/* ---------- seguro: soltar todo al perder foco ---------- */
addEventListener('blur',clr);document.addEventListener('visibilitychange',()=>{if(document.hidden)clr()});
/* ---------- bucle: pedales, cambio de esquema, etiqueta contextual ---------- */
setInterval(()=>{try{
 const c=!!veh;if(c!==inCar){inCar=c;clr();layout()}
 if(inCar){const p=API.pedal||0;joy.z=-p*(p>0?1:.8)}                         /* ACEL=-1 (adelante), FRENO=+.8 */
 const near=!inCar&&typeof nearestCar==='function'&&nearestCar(7);
 const lbl=near?'ENTRAR':'USAR';if(lbl!==lastLbl){lastLbl=lbl;B.act.el.lastChild.nodeValue=lbl;B.act.el.style.borderColor=near?'#7dff7d':'rgba(255,255,255,.85)'}
 API.state={inCar,joy:{x:joy.x,z:joy.z},pedal:API.pedal||0}}catch(e){}},80);
})();
