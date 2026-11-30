/* ===== CINE: cinemáticas con barras de cine, subtítulos y cámaras de película + modo foto (retrato realista con vignette, grano y corrección de color).
   Teclas: Y=ver cinemática, F3=retrato del personaje (descargable). Se salta con cualquier tecla/toque. */
(function(){
const $=id=>document.getElementById(id);
const EL=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const safe=(n,f)=>{try{return f()}catch(e){if(!safe.s[n]){safe.s[n]=1;console.error('cine:'+n,e)}}};safe.s={};
document.head.appendChild(EL('style','',`
#cbT,#cbB{position:fixed;left:0;right:0;height:0;background:#000;z-index:140;pointer-events:none;transition:height .8s}
#cbT{top:0}#cbB{bottom:0}
#csub{position:fixed;left:6%;right:6%;bottom:13%;text-align:center;z-index:141;pointer-events:none;font:italic 700 clamp(15px,3.2vw,26px) Georgia,serif;color:#fff;text-shadow:0 0 6px #000,0 2px 10px #000;opacity:0;transition:opacity .6s}
#cttl{position:fixed;left:0;right:0;top:34%;text-align:center;z-index:141;pointer-events:none;font:italic 900 clamp(30px,9vw,84px) Impact,Arial Black;letter-spacing:4px;color:#fff;text-shadow:0 0 20px #ff4fa3,0 0 50px #7ff0ff;opacity:0;transition:opacity 1s}
#cfade{position:fixed;inset:0;background:#000;z-index:139;pointer-events:none;opacity:0;transition:opacity .7s}
#cskip{position:fixed;right:14px;top:12px;z-index:142;color:#fff9;font:12px Arial;pointer-events:none;display:none}
#cphoto{position:fixed;inset:0;z-index:175;background:rgba(5,2,15,.94);display:none;text-align:center;overflow:auto;font-family:Arial;color:#fff}
#cphoto img{max-width:92vw;max-height:76vh;border:3px solid #7ff0ff;border-radius:10px;margin-top:14px}
#cphoto button,#cphoto a{display:inline-block;margin:10px 6px;padding:10px 18px;font:bold 15px Arial;background:#1d1140;color:#fff;border:2px solid #7ff0ff;border-radius:10px;text-decoration:none;cursor:pointer}
#cbtn{position:fixed;left:8px;top:232px;z-index:30;display:flex;flex-direction:column;gap:4px}
#cbtn button{padding:4px 7px;background:#000a;color:#fff;border:2px solid #ffd23f;border-radius:8px;font:bold 12px Arial;opacity:.85}
`));
const T=EL('div');T.id='cbT';const B=EL('div');B.id='cbB';const sub=EL('div');sub.id='csub';const ttl=EL('div');ttl.id='cttl';const fade=EL('div');fade.id='cfade';const skip=EL('div');skip.id='cskip';skip.textContent='toca / tecla = saltar';
document.body.append(T,B,sub,ttl,fade,skip);
const Vc=(x,y,z)=>new THREE.Vector3(x,y,z);
/* ---------- guion de la cinemática ---------- */
const SHOTS=[
 {d:6,title:'CAOS VOXEL',txt:'Leonida. Una ciudad que nunca duerme... y nunca para de romperse.',cam:(k,h)=>[Vc(h.x+Math.cos(k*1.4)*30,24-10*k,h.z+Math.sin(k*1.4)*30),Vc(h.x,h.y+1.5,h.z),58]},
 {d:6,txt:'Cadena de oro, pelo azul turquesa y nada que perder.',cam:(k,h)=>[Vc(h.x+Math.sin(h.rot)*1.8+k*.6,h.y+1.9,h.z+Math.cos(h.rot)*1.8),Vc(h.x,h.y+1.85,h.z),32-6*k]},
 {d:6,txt:'Cada bloque es una oportunidad. Cada explosión, un plan.',cam:(k,h)=>[Vc(h.x-9+k*5,h.y+.6,h.z+7),Vc(h.x,h.y+2.2,h.z),70-10*k]},
 {d:6,txt:'Roba. Conduce. Construye. Rompe las reglas del mundo.',cam:(k,h)=>[Vc(h.x+Math.cos(2+k)*16,h.y+9+k*8,h.z+Math.sin(2+k)*16),Vc(h.x,h.y+1,h.z),62]},
 {d:4.5,title:'32SOSAYON',txt:'Bienvenido al caos.',cam:(k,h)=>[Vc(h.x+Math.cos(4+k*.8)*5,h.y+2.4,h.z+Math.sin(4+k*.8)*5),Vc(h.x,h.y+1.8,h.z),48]}
];
let ci=null;
function play(){
 if(ci||window.__vida&&0)return;ci={i:0,t:0};T.style.height=B.style.height='11vh';skip.style.display='block';
 fade.style.opacity=0;enter(0)}
function enter(i){const s=SHOTS[i];ci.i=i;ci.t=0;sub.style.opacity=0;ttl.style.opacity=0;
 setTimeout(()=>{if(!ci)return;sub.textContent=s.txt;sub.style.opacity=1;if(s.title){ttl.textContent=s.title;ttl.style.opacity=1}},500)}
function stop(){if(!ci)return;ci=null;T.style.height=B.style.height='0';sub.style.opacity=0;ttl.style.opacity=0;skip.style.display='none';fade.style.opacity=0;try{fov0&&(cam.fov=fov0);cam.updateProjectionMatrix()}catch(e){}localStorage.setItem('cineVista','1')}
let fov0=null;
function camTick(raw){
 if(!ci)return;if(fov0===null)fov0=cam.fov;
 ci.t+=raw;const s=SHOTS[ci.i];if(ci.t>=s.d){if(ci.i+1>=SHOTS.length){stop();return}enter(ci.i+1);return}
 if(ci.t>s.d-.7)fade.style.opacity=.0;
 const k=ci.t/s.d,r=s.cam(k,hero);
 cam.position.copy(r[0]);cam.lookAt(r[1]);cam.fov=r[2];cam.updateProjectionMatrix();
 if(typeof shake!=='undefined')shake=0}
/* ---------- retrato realista ---------- */
const ph=EL('div');ph.id='cphoto';document.body.appendChild(ph);let snap=0;
function portrait(){if(ci)return;snap=1}
function doShot(){
 const saved={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov};
 const hv=hero.h&&hero.h.g?hero.h.g.visible:true;if(hero.h&&hero.h.g)hero.h.g.visible=true;
 const a=hero.rot||0,fx=Math.sin(a),fz=Math.cos(a);
 cam.position.set(hero.x+fx*2.2+fz*.6,hero.y+2.05,hero.z+fz*2.2-fx*.6);cam.lookAt(hero.x,hero.y+1.85,hero.z);cam.fov=26;cam.updateProjectionMatrix();
 draw();
 const src=R.domElement,w=720,h=900,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 const sw=src.width,sh=src.height,ar=w/h;let cw=sh*ar,cx=(sw-cw)/2;if(cw>sw){cw=sw;cx=0}
 x.drawImage(src,cx,0,cw,Math.min(sh,cw/ar),0,0,w,h);
 x.globalCompositeOperation='overlay';x.fillStyle='rgba(255,170,90,.16)';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';
 const g=x.createRadialGradient(w/2,h*.45,h*.25,w/2,h*.5,h*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=g;x.fillRect(0,0,w,h);
 const gr=x.getImageData(0,0,w,h),d=gr.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*22;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(gr,0,0);
 x.fillStyle='#fff';x.font='italic 900 38px Impact,Arial Black';x.shadowColor='#000';x.shadowBlur=10;x.fillText('CAOS VOXEL',28,h-62);x.font='bold 20px Arial';x.fillStyle='#7ff0ff';x.fillText('@32sosayon · YouTube / TikTok',28,h-30);
 if(hero.h&&hero.h.g)hero.h.g.visible=hv;cam.position.copy(saved.p);cam.quaternion.copy(saved.q);cam.fov=saved.f;cam.updateProjectionMatrix();
 const url=c.toDataURL('image/jpeg',.92);
 ph.innerHTML=`<img src="${url}"><br><a href="${url}" download="retrato-32sosayon.jpg">⬇ Descargar</a><button id="cpx">✖ Cerrar</button>`;ph.style.display='block';$('cpx').onclick=()=>ph.style.display='none'}
const _d=draw;draw=function(){_d();if(snap){snap=0;safe('shot',doShot)}};
/* ---------- entrada y bucle ---------- */
const typing=e=>e.target&&/INPUT|TEXTAREA/.test(e.target.tagName);
addEventListener('keydown',e=>{if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;
 if(ci){stop();e.stopImmediatePropagation();return}
 if(ph.style.display==='block'&&e.key==='Escape'){ph.style.display='none';return}
 if(e.key.toLowerCase()==='y')play();else if(e.key==='F3'){portrait();e.preventDefault()}},true);
addEventListener('pointerdown',()=>{if(ci)stop()},true);
const bt=EL('div');bt.id='cbtn';[['🎬 CINE',play],['📸 FOTO',portrait]].forEach(([t,f])=>{const b=EL('button','',t);b.onclick=e=>{e.stopPropagation();f()};bt.appendChild(b)});document.body.appendChild(bt);
const _u=update;update=function(dt,raw){_u(dt,raw);safe('tick',()=>camTick(raw))};
if(!localStorage.getItem('cineVista')){const iv=setInterval(()=>{if(!$('splash')){clearInterval(iv);setTimeout(()=>{if(!ci)play()},800)}},500)}
window.__cine={play,stop,portrait};
})();
