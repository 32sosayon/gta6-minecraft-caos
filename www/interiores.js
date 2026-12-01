/* ===== INTERIORES: entra a tiendas, casas y bancos, y robalos. Codigo propio.
   Se muestra un cuarto 3D propio (otro renderer) encima del juego; el mundo sigue detras. Uso: boton ENTRAR junto a un edificio.
   Controles: joystick flotante a la izquierda, mirar arrastrando a la derecha (o WASD + raton). Solo 2 botones: ACCION y SALIR.
   El dueño recuerda si lo robaste (localStorage) y reacciona distinto la proxima vez. */
(function(){
const D=window.__dbg;if(!D||!window.THREE)return;
const rn=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)];
const E=(t,css,h)=>{const e=document.createElement(t);if(css)e.style.cssText=css;if(h!=null)e.innerHTML=h;return e};
const KEY='caosInterior1';let MEM={};try{MEM=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const saveMem=()=>{try{localStorage.setItem(KEY,JSON.stringify(MEM))}catch(e){}};
const TYPES={tienda:{n:'Tienda 24h',wall:0xe8e0c8,floor:0x555a66,loot:[60,260]},casa:{n:'Casa',wall:0xd8b894,floor:0x7a5a3a,loot:[30,150]},banco:{n:'Banco',wall:0xcfd8e6,floor:0x3a4a5a,loot:[200,900]}};
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
/* ---------- detectar edificio cercano ---------- */
function nearBuilding(){const h=D.hero,g=D.topAt(h.x,h.z);for(let i=0;i<8;i++){const a=i*.785,x=h.x+Math.cos(a)*4,z=h.z+Math.sin(a)*4;if(D.topAt(x,z)>g+2){const cx=Math.floor(x/12),cz=Math.floor(z/12),r=hash(cx,cz);return{id:cx+','+cz,type:r<.4?'tienda':r<.85?'casa':'banco'}}}return null}
/* ---------- UI ---------- */
const eb=E('button','position:fixed;right:14px;bottom:290px;z-index:61;min-width:80px;height:72px;border-radius:36px;border:2px solid #9cff9c;background:#06240ccc;color:#9cff9c;font:700 14px system-ui;display:none;touch-action:manipulation','🚪<br>ENTRAR');document.body.appendChild(eb);
const ov=E('div','position:fixed;inset:0;z-index:80;background:#000;display:none;touch-action:none;user-select:none');
const cv=E('canvas','width:100%;height:100%;display:block');ov.appendChild(cv);
const title=E('div','position:absolute;left:50%;top:10px;transform:translateX(-50%);color:#fff;font:700 15px system-ui;text-shadow:0 0 6px #000;pointer-events:none');
const msg=E('div','position:absolute;left:50%;top:44px;transform:translateX(-50%);color:#ffd23f;font:700 16px system-ui;text-shadow:0 0 6px #000;text-align:center;pointer-events:none;max-width:80vw');
const ab=E('button','position:absolute;right:16px;bottom:30px;width:92px;height:92px;border-radius:46px;border:2px solid #ffd23f;background:#2b1a00dd;color:#ffd23f;font:700 15px system-ui;touch-action:manipulation','ACCIÓN');
const xb=E('button','position:absolute;left:12px;top:12px;height:52px;padding:0 16px;border-radius:26px;border:2px solid #fff8;background:#000a;color:#fff;font:700 14px system-ui;touch-action:manipulation','⬅ SALIR');
const knob=E('div','position:absolute;width:90px;height:90px;border-radius:45px;border:2px solid #fff6;background:#fff2;display:none;pointer-events:none');
ov.append(title,msg,ab,xb,knob);document.body.appendChild(ov);
/* ---------- 3D ---------- */
let R=null,sc,cam,room=null,inside=false,pos={x:0,z:3.5},yaw=Math.PI,pit=0,boxes=[],keeper=null,actT=0,loot=[],kState='idle';
const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8});
const bx=(w,h,d,c,x,y,z,solid)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);room.add(m);if(solid)boxes.push({x,z,hw:w/2+.3,hd:d/2+.3});return m};
function person(c,x,z){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.55,.9,.3),M(c));b.position.y=1;const h=new THREE.Mesh(new THREE.BoxGeometry(.4,.4,.4),M(0xe8b890));h.position.y=1.7;const l=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,.28),M(0x223));l.position.y=.3;g.add(b,h,l);g.position.set(x,0,z);room.add(g);return g}
function build(type,id){
 if(!R){R=new THREE.WebGLRenderer({canvas:cv,antialias:false});R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));cam=new THREE.PerspectiveCamera(75,1,.05,50)}
 sc=new THREE.Scene();sc.background=new THREE.Color(0x111118);sc.fog=new THREE.Fog(0x111118,8,20);room=new THREE.Group();sc.add(room);boxes=[];loot=[];keeper=null;kState='idle';
 const T=TYPES[type];sc.add(new THREE.HemisphereLight(0xffffff,0x445566,.9));const pl=new THREE.PointLight(0xfff0d0,1.1,16);pl.position.set(0,3,0);sc.add(pl);
 bx(10,.2,8,T.floor,0,-.1,0);bx(10,.2,8,0xdddddd,0,3.1,0);
 bx(10,3.2,.3,T.wall,0,1.5,-4);bx(10,3.2,.3,T.wall,0,1.5,4);bx(.3,3.2,8,T.wall,-5,1.5,0);bx(.3,3.2,8,T.wall,5,1.5,0);
 bx(1.4,2.4,.35,0x335577,0,1.2,3.95); /* puerta */
 if(type==='tienda'){bx(4,1,1,0x8a5a2a,0,.5,-1.4,true);for(const x of[-3.5,3.5])for(let i=0;i<3;i++){bx(1,.1,2.6,0x999999,x,.5+i*.8,-1,0);for(let k=0;k<4;k++)bx(.35,.45,.35,pk([0xff4d6d,0x4dd0ff,0xffd23f,0x7dff7d]),x,.8+i*.8,-2+k*.65,0)}bx(.5,.8,1.6,0x444444,-3.7,.4,-1,true);bx(.5,.8,1.6,0x444444,3.7,.4,-1,true);keeper=person(0x2d6cdf,0,-2.3)}
 if(type==='casa'){bx(2.2,.6,1,0xaa4466,-3,.3,-3,true);bx(2,.5,3.2,0xeeeeee,3.4,.25,-2.2,true);bx(1.6,.9,.15,0x111111,0,.9,-3.8);bx(.8,.4,.8,0x6b4a2a,0,.2,-3.2,true);bx(1.4,1.8,.6,0x8a5a2a,-4.2,.9,.5,true);keeper=person(pk([0xcc6644,0x66aa66,0x8866cc]),3.4,-2.2);kState='sleep';keeper.rotation.z=-1.4;keeper.position.y=.8}
 if(type==='banco'){bx(8,1.1,.8,0x6a7a8a,0,.55,-1.6,true);bx(1.6,1.8,1.4,0x333a44,3.6,.9,-3.2,true);bx(.9,.9,.1,0xffd23f,3.6,1,-2.48);keeper=person(0x333333,-2,-2.6);for(let i=0;i<3;i++)bx(.8,.4,.5,0x2a8a4a,-3+i*.9,.2,-3.4,0)}
 pos={x:0,z:3.2};yaw=0;pit=0;title.textContent=T.n;ab.textContent=type==='casa'?'REGISTRAR':'ROBAR';
}
let cur=null;
function say(t,s=2.5){msg.textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>msg.textContent='',s*1000)}
function enter(b){cur=b;actT=0;build(b.type,b.id);inside=true;window.__fusion&&(window.__fusion.inside=true);ov.style.display='block';resize();
 const m=MEM[b.id];say(m&&m.robbed?(b.type==='tienda'?'El dueño te mira con rabia: «Tú otra vez…»':'Notas que todo está más vigilado'):b.type==='tienda'?'«¡Bienvenido!»':b.type==='casa'?'Todo está en silencio…':'«Buenos días, ¿en qué puedo ayudarle?»',3);}
function leave(){inside=false;window.__fusion&&(window.__fusion.inside=false);ov.style.display='none'}
function resize(){if(!R)return;R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);
/* ---------- acciones ---------- */
function action(){if(!inside||!keeper||actT>0)return;const T=TYPES[cur.type],m=MEM[cur.id]||(MEM[cur.id]={});
 const d=Math.hypot(pos.x-keeper.position.x,pos.z-keeper.position.z);
 if(d>3.4){say('Acércate más',1.2);return}
 const amt=Math.round(rn(T.loot[0],T.loot[1])*(m.robbed?.5:1));actT=1.5;
 if(cur.type==='casa'){
  if(kState==='sleep'&&Math.random()<.35){kState='awake';keeper.rotation.z=0;keeper.position.y=0;say('¡El dueño despertó! «¡LADRÓN!»',2.5);D.heat=Math.min(5,D.heat+2)}
  else{D.score+=amt;say('Encontraste $'+amt+(kState==='sleep'?' (sin hacer ruido)':''),2)}}
 else{D.score+=amt;D.heat=Math.min(5,D.heat+(cur.type==='banco'?2.5:1.5));kState='panic';say((cur.type==='banco'?'«¡Alarma silenciosa!» ':'«¡Toma todo, no me hagas daño!» ')+'+$'+amt,2.5)}
 m.robbed=1;saveMem();try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
ab.addEventListener('pointerdown',e=>{e.preventDefault();action()});
xb.addEventListener('click',leave);
eb.addEventListener('click',()=>{const b=nearBuilding();if(b)enter(b)});
/* ---------- entrada: joystick + mirar + teclado ---------- */
const keys={};addEventListener('keydown',e=>{if(inside){keys[e.code]=1;if(e.code==='Escape')leave();if(e.code==='KeyE')action()}});addEventListener('keyup',e=>keys[e.code]=0);
let js=null,lk=null,mv={x:0,y:0};
ov.addEventListener('pointerdown',e=>{if(e.target!==cv)return;if(e.clientX<innerWidth*.5&&!js){js={id:e.pointerId,x:e.clientX,y:e.clientY};knob.style.display='block';knob.style.left=(e.clientX-45)+'px';knob.style.top=(e.clientY-45)+'px'}else if(!lk)lk={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
ov.addEventListener('pointermove',e=>{if(js&&e.pointerId===js.id){let dx=(e.clientX-js.x)/55,dy=(e.clientY-js.y)/55;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}const dz=.12;mv.x=Math.abs(dx)<dz?0:dx;mv.y=Math.abs(dy)<dz?0:dy;knob.style.transform='translate('+dx*30+'px,'+dy*30+'px)'}
 else if(lk&&e.pointerId===lk.id){yaw-=(e.clientX-lk.x)*.006;pit=Math.max(-1,Math.min(1,pit-(e.clientY-lk.y)*.005));lk.x=e.clientX;lk.y=e.clientY}});
const up=e=>{if(js&&e.pointerId===js.id){js=null;mv.x=mv.y=0;knob.style.display='none';knob.style.transform=''}if(lk&&e.pointerId===lk.id)lk=null};
ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);
/* ---------- bucle ---------- */
let last=performance.now(),poll=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000);last=t;
 if(!inside){poll-=dt;if(poll<=0){poll=.3;try{const b=!D.veh&&nearBuilding();eb.style.display=b?'block':'none'}catch(e){}}return}
 actT=Math.max(0,actT-dt);
 let ix=mv.x+((keys.KeyD?1:0)-(keys.KeyA?1:0)),iz=mv.y+((keys.KeyS?1:0)-(keys.KeyW?1:0));const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
 const sp=3.4,sy=Math.sin(yaw),cy=Math.cos(yaw);
 let nx=pos.x+(ix*cy+iz*sy)*sp*dt,nz=pos.z+(-ix*sy+iz*cy)*sp*dt;
 nx=Math.max(-4.5,Math.min(4.5,nx));nz=Math.max(-3.6,Math.min(3.8,nz));
 let hit=false;for(const b of boxes)if(Math.abs(nx-b.x)<b.hw&&Math.abs(nz-b.z)<b.hd){hit=true;break}
 if(!hit){pos.x=nx;pos.z=nz}else{let hx=false;for(const b of boxes)if(Math.abs(nx-b.x)<b.hw&&Math.abs(pos.z-b.z)<b.hd){hx=true;break}if(!hx)pos.x=nx;else{let hz=false;for(const b of boxes)if(Math.abs(pos.x-b.x)<b.hw&&Math.abs(nz-b.z)<b.hd){hz=true;break}if(!hz)pos.z=nz}}
 if(pos.z>3.6&&Math.abs(pos.x)<.9&&(iz>0.5||keys.KeyS))leave(); /* salir por la puerta */
 /* dueño con memoria: mira al jugador, entra en pánico, o ataca si despertó */
 if(keeper){const dx=pos.x-keeper.position.x,dz=pos.z-keeper.position.z;if(kState!=='sleep')keeper.rotation.y=Math.atan2(dx,dz);
  if(kState==='panic')keeper.position.y=Math.abs(Math.sin(t*.02))*.15;
  if(kState==='awake'){const d=Math.hypot(dx,dz);if(d>1.2){keeper.position.x+=dx/d*2.2*dt;keeper.position.z+=dz/d*2.2*dt}else if(Math.random()<.02){say('¡Te golpea! Sal de aquí',1.5);}}}
 const ch=window.__fusion&&window.__fusion.chaos>.15;
 cam.position.set(pos.x,1.6+(ch?Math.sin(t*.05)*.02:0),pos.z);cam.rotation.set(pit,yaw,0,'YXZ');
 if(ch&&Math.random()<.01)say('💥 Se oyen explosiones afuera…',1.8);
 R.render(sc,cam)}
requestAnimationFrame(frame);
window.__interiores={enter,leave,nearBuilding,get inside(){return inside},get kState(){return kState},action,get pos(){return pos}};
})();
