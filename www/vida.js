/* ===== VIDA: robos a tiendas y banco, minería y crafteo, pesca, mascotas y animales, voces, portales psicodélicos (viaje tipo DMT),
   ciclo día/noche, diario con lore, choque con cámara lenta y conducción más realista pero fácil. Se carga al final y amplía el juego sin tocar su código. */
(function(){
const $=id=>document.getElementById(id);
const rn=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rn(a,b+1)),pk=a=>a[ri(0,a.length-1)],cl2=(v,a,b)=>v<a?a:v>b?b:v;
const EL=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const D2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
/* ---------- guardado ---------- */
const KEY='caosVida1';
let S={inv:{madera:0,piedra:0,hierro:0,carbon:0,oro:0,diamante:0,pescado:0},tool:0,rod:0,bombs:0,pets:[],st:{mined:0,crafted:0,fish:0,rob:0,bank:0,trips:0,pets:0,nights:0},q:0,voice:true,intro:false,hour:8};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in o){if(typeof o[k]==='object'&&o[k]&&!Array.isArray(o[k]))Object.assign(S[k],o[k]);else S[k]=o[k]}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};setInterval(save,5000);addEventListener('beforeunload',save);
const ICON={madera:'🪵',piedra:'🪨',hierro:'⛓️',carbon:'⚫',oro:'🥇',diamante:'💎',pescado:'🐟'};
const TOOLS=['Mano','Pico de madera','Pico de piedra','Pico de hierro','Pico de diamante'],TOOLR=[1,1,2,3,5];
/* ---------- estilos y DOM ---------- */
document.head.appendChild(EL('style','',`
#vinv{position:fixed;left:22px;top:150px;font:bold 12px Arial,sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000;z-index:20;pointer-events:none;line-height:1.5}
#vq{position:fixed;left:22px;top:196px;max-width:260px;font:bold 12px Arial,sans-serif;color:#ffd23f;text-shadow:0 0 3px #000,0 0 3px #000;z-index:20;pointer-events:none}
#vclock{position:fixed;right:14px;top:178px;font:bold 14px Arial,sans-serif;color:#fff;text-shadow:0 0 3px #000;z-index:20;pointer-events:none}
#vctx{position:fixed;left:50%;top:64%;transform:translateX(-50%);text-align:center;font:bold 20px Arial,sans-serif;color:#ffd23f;text-shadow:0 0 4px #000,0 0 4px #000;z-index:22;pointer-events:none}
#vctx .bar{width:260px;height:12px;background:#000a;border:2px solid #fff;margin:6px auto 0;border-radius:6px;overflow:hidden}#vctx .bar i{display:block;height:100%;background:#ff4fa3}
#vpick{position:fixed;left:50%;top:40%;transform:translateX(-50%);font:bold 22px Arial,sans-serif;color:#7dff7d;text-shadow:0 0 4px #000;z-index:22;pointer-events:none;opacity:0;transition:opacity .3s}
#vbar{position:fixed;right:12px;bottom:46px;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px;max-width:230px;z-index:30}
#vbar button{padding:6px 9px;background:#000a;color:#fff;border:2px solid #fff;border-radius:8px;font:bold 12px Arial;cursor:pointer}
#vmodal{position:fixed;inset:0;z-index:160;background:rgba(10,4,30,.92);display:none;overflow:auto;font-family:Arial,sans-serif;color:#fff}
#vmodal .box{max-width:760px;margin:0 auto;padding:22px 16px 40px}#vmodal h1{font:italic 900 32px Impact,Arial Black;color:#ff4fa3;margin:4px 0 10px}
#vmodal .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
#vmodal .it{background:#1d1140;border:2px solid #4b3a8a;border-radius:10px;padding:10px;font-size:13px;line-height:1.35}#vmodal .it b{display:block;color:#ffd23f;font-size:15px;margin-bottom:3px}
#vmodal .it.ok{border-color:#7dff7d;cursor:pointer}#vmodal .it.ok:hover{background:#173a2a}#vmodal .it.no{opacity:.45}
#vmodal .x{display:inline-block;margin-top:16px;padding:10px 22px;font:italic 900 20px Impact;background:#ff4fa3;color:#fff;border:0;border-radius:10px;cursor:pointer}
#vmodal p{line-height:1.5;font-size:14px;margin:6px 0}
#vflash{position:fixed;inset:0;z-index:30;pointer-events:none;background:#f00;opacity:0}
#vtrip{position:fixed;inset:0;width:100vw;height:100vh;z-index:90;pointer-events:none;mix-blend-mode:screen;display:none}
#vtriptxt{position:fixed;left:0;right:0;top:40%;text-align:center;z-index:91;pointer-events:none;font:italic 900 min(64px,9vw) Impact,Arial Black;color:#fff;text-shadow:0 0 18px #c050ff,0 0 40px #4af;opacity:0;transition:opacity 1s;display:none}
#vhelp{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:170;background:rgba(10,4,30,.95);border:2px solid #7ff0ff;border-radius:12px;padding:16px 22px;color:#fff;font:14px Arial;line-height:1.7;display:none;max-width:90vw}
`));
const inv=EL('div');inv.id='vinv';document.body.appendChild(inv);
const qEl=EL('div');qEl.id='vq';document.body.appendChild(qEl);
const clockEl=EL('div');clockEl.id='vclock';document.body.appendChild(clockEl);
const ctxEl=EL('div');ctxEl.id='vctx';document.body.appendChild(ctxEl);
const pickEl=EL('div');pickEl.id='vpick';document.body.appendChild(pickEl);
const flashEl=EL('div');flashEl.id='vflash';document.body.appendChild(flashEl);
const modal=EL('div');modal.id='vmodal';document.body.appendChild(modal);
const helpEl=EL('div');helpEl.id='vhelp';document.body.appendChild(helpEl);
helpEl.innerHTML='<b style="color:#ffd23f;font-size:18px">AYUDA FÁCIL</b><br>WASD mover · ESPACIO saltar · E coche · <b>I</b> usar/atracar/pescar/adoptar · <b>K</b> ordenar a tu mascota · <b>L</b> diario<br>Sigue los pilares de luz: verde=TIENDA, azul=BANCO, rojo=ARMERÍA, rosa=MASCOTAS, violeta=PORTAL, celeste=ESTANQUE<br>El resto de teclas está en el menú del juego (M)<br><i>Pulsa F1 para cerrar</i>';
const bar=EL('div');bar.id='vbar';document.body.appendChild(bar);
bar.innerHTML='<button data-a="use">✋ USAR / PESCAR (I)</button><button data-a="pet">🐾 MASCOTA (K)</button><button data-a="diary">📖 DIARIO (L)</button><button data-a="help">?</button>';
bar.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(a)act(a);e.stopPropagation()});
bar.addEventListener('mousedown',e=>e.stopPropagation());bar.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
function act(a){idle=0;if(a==='use')useKey();else if(a==='pet')petCmd();else if(a==='diary')openDiary();
 else if(a==='voice'){S.voice=!S.voice;if(!S.voice&&window.speechSynthesis)speechSynthesis.cancel();say(S.voice?'🔊 Voces activadas':'🔇 Voces apagadas',1.4)}else if(a==='help')helpEl.style.display=helpEl.style.display==='block'?'none':'block'}
/* ---------- audio y voz ---------- */
let AC=null;function ac(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume();return AC}
function blip(f,d,type='square',v=.05,f2){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;if(f2)o.frequency.exponentialRampToValueAtTime(f2,a.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}
let voices=[];function loadV(){try{voices=(speechSynthesis.getVoices()||[]).filter(v=>/^es/i.test(v.lang))}catch(e){}}
if('speechSynthesis' in window){loadV();speechSynthesis.onvoiceschanged=loadV}
function speak(t,o={}){if(window.__x&&window.__x.SAVE&&!window.__x.SAVE.voz)return;if(!S.voice||!('speechSynthesis' in window)||!t)return;try{if(o.force)speechSynthesis.cancel();else if(speechSynthesis.speaking&&speechSynthesis.pending)return;
 const u=new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g,'').replace(/[^\p{L}\p{N}\s.,!?:;'-]/gu,' '));u.lang='es-ES';if(voices.length)u.voice=voices[(o.v||0)%voices.length];u.pitch=o.p||1;u.rate=o.r||1;u.volume=o.vol==null?1:o.vol;speechSynthesis.speak(u)}catch(e){}}
function speakNpc(p,t){if(!p||!p.h||!p.h.g.visible||D2(p.x,p.z,hero.x,hero.z)>14)return;speak(t,{v:p.id||0,p:.7+((p.id*37)%10)/10*.9,r:.92+((p.id*13)%5)*.05})}

/* ---------- utilidades de interfaz ---------- */
function pickup(txt){pickEl.textContent=txt;pickEl.style.opacity=1;clearTimeout(pickup.t);pickup.t=setTimeout(()=>pickEl.style.opacity=0,1100)}
function addItem(k,n=1,quiet){S.inv[k]=(S.inv[k]||0)+n;if(!quiet)pickup('+'+n+' '+ICON[k]+' '+k)}
function openModal(html,wire){document.exitPointerLock&&document.exitPointerLock();modal.innerHTML='<div class="box">'+html+'<br><button class="x" id="vclose">CERRAR</button></div>';modal.style.display='block';idle=0;$('vclose').onclick=closeModal;if(wire)wire()}
function closeModal(){modal.style.display='none'}
/* ---------- día y noche ---------- */
let lastNight=false;
function dayNight(dt){S.hour=(S.hour+dt/10)%24;const h=S.hour;let nt;if(h>=20||h<5)nt=1;else if(h>=18)nt=(h-18)/2;else if(h<7)nt=1-(h-5)/2;else nt=0;nightT=cl2(nt,0,1);
 if(nt>=1&&!lastNight){lastNight=true}if(nt<=0&&lastNight){lastNight=false;S.st.nights++}
 const hh=Math.floor(h),mm=Math.floor((h-hh)*60);clockEl.textContent=(nt>.5?'🌙 ':'☀️ ')+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')}
/* ---------- recursos al destruir bloques ---------- */
let lootAcc={},lootT=0;
function dropFor(i,k){if(isGold(i,0)&&false)return 'oro';const r=Math.random(),deep=k<3?1.6:1;if(r<.03*deep)return 'diamante';if(r<.08*deep)return 'oro';if(r<.18*deep)return 'hierro';if(r<.27)return 'carbon';if(r<.6)return 'piedra';return 'madera'}

function flushLoot(dt){lootT-=dt;if(lootT>0)return;lootT=.6;let s='';for(const k in lootAcc){S.inv[k]=(S.inv[k]||0)+lootAcc[k];s+='+'+lootAcc[k]+ICON[k]+' '}lootAcc={};if(s)pickup(s)}
let mineCD=0;
function mine(){if(mineCD>0||veh)return;const p=aimPoint(),d=D2(p.x,p.z,hero.x,hero.z);if(d>16||p.y<.2){say('Apunta a un edificio cercano para minar',1.4);return}
 mineCD=.35;const i0=cellOf(p.x),j0=cellOf(p.z);let n=0;const R=TOOLR[S.tool];
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(n>=R)break;const i=i0+a,j=j0+b,h=HH(i,j);if(h>0){removeBlock(i,j,h-1);modH.set(nk(i,j),h-1);n++;debris(i*C+3,(h-.5)*LH,j*C+3,cellColor(i,j),1.2,rn(-3,3),rn(3,8),rn(-3,3));fire(i*C+3,h*LH,j*C+3,0,2,0,.4,.5,3)}}
 if(n){shake=Math.min(1,shake+.1);blip(180+Math.random()*80,.12,'square',.06,90)}else say('No hay bloques ahí',1.2);if(S.tool>=3&&n&&Math.random()<.5)addItem(Math.random()<.5?'hierro':'oro',1,true)}
/* ---------- crafteo ---------- */
const RECIPES=[
 {n:'Pico de madera',c:{madera:4},r:()=>{if(S.tool<1)S.tool=1},d:'Mina 1 bloque por golpe.'},
 {n:'Pico de piedra',c:{madera:2,piedra:3},r:()=>{if(S.tool<2)S.tool=2},d:'Mina 2 bloques por golpe.'},
 {n:'Pico de hierro',c:{madera:2,hierro:3},r:()=>{if(S.tool<3)S.tool=3},d:'Mina 3 bloques y a veces da extra.'},
 {n:'Pico de diamante',c:{hierro:2,diamante:2},r:()=>{if(S.tool<4)S.tool=4},d:'Mina 5 bloques por golpe.'},
 {n:'Caña mejorada',c:{madera:3,hierro:1},r:()=>{S.rod=1},d:'Los peces pican más rápido.'},
 {n:'Botiquín',c:{pescado:2,carbon:1},r:()=>{heat=Math.max(0,heat-40);say('Botiquín: bajaste la búsqueda',1.6)},d:'Baja tu nivel de búsqueda.'},
 {n:'Bomba (x2)',c:{carbon:3,hierro:1},r:()=>{S.bombs+=2},d:'Lánzala con L: explosión enorme.'},
 {n:'Lingote de oro',c:{oro:3},r:()=>{score+=3000;say('Vendiste un lingote por $3.000',1.6)},d:'Se vende al instante por $3.000.'},
 {n:'Collar de diamante',c:{diamante:3,oro:2},r:()=>{score+=15000;say('Vendiste el collar por $15.000',1.6)},d:'Vale $15.000.'}];
const can=r=>Object.keys(r.c).every(k=>(S.inv[k]||0)>=r.c[k]);
function openCraft(){const draw=()=>{const items=Object.keys(S.inv).map(k=>ICON[k]+' '+k+': <b style="display:inline;color:#7dff7d">'+S.inv[k]+'</b>').join(' · ');
  openModal('<h1>🛠 CRAFTEO</h1><p>'+items+'</p><p>Herramienta actual: <b style="color:#ffd23f">'+TOOLS[S.tool]+'</b> · Bombas: '+S.bombs+'</p><div class="g">'+RECIPES.map((r,i)=>'<div class="it '+(can(r)?'ok':'no')+'" data-i="'+i+'"><b>'+r.n+'</b>'+Object.keys(r.c).map(k=>ICON[k]+r.c[k]).join(' ')+'<br>'+r.d+'</div>').join('')+'</div><p>Consigue materiales minando (Z) o destruyendo edificios cerca de ti.</p>',()=>{
   modal.querySelectorAll('.it.ok').forEach(el=>el.onclick=()=>{const r=RECIPES[+el.dataset.i];if(!can(r))return;for(const k in r.c)S.inv[k]-=r.c[k];r.r();S.st.crafted++;blip(520,.15,'triangle',.08,880);draw()})})};draw()}
function throwBomb(){if(S.bombs<=0){say('No tienes bombas: crafteo (K)',1.5);return}S.bombs--;const p=aimPoint();boom(p.x,p.y+1,p.z,14,'p');say('💣 ¡Bomba!',1)}
/* ---------- locales ---------- */
const venues=[];
const CFG={tienda:{n:'TIENDA 24H',w:9,d:7,h:4.5,c:0xe8e0d0,sg:'#0a7a3a',fg:'#ffffff',b:0x30ff60},banco:{n:'BANCO',w:12,d:9,h:6.5,c:0xcfcfd8,sg:'#1a3a8a',fg:'#ffd23f',b:0x4080ff},armeria:{n:'ARMERÍA',w:9,d:7,h:4.5,c:0x6a5a4a,sg:'#7a1a1a',fg:'#ffffff',b:0xff3030},mascotas:{n:'MASCOTAS',w:9,d:7,h:4.5,c:0xf0c8e0,sg:'#a03a8a',fg:'#ffffff',b:0xff60c0}};
function beam(color,h=70){const m=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,h,12,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.y=h/2;return m}
function signTex(t,bg,fg){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,256,64);x.fillStyle=fg;x.font='bold 36px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,35);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;return tx}
const M=(c,r=.8)=>cM(c,r);
function makeShop(k){const c=CFG[k],g=new THREE.Group(),w=c.w,d=c.d,h=c.h;
 const wallM=M(c.c,.8);const add=(sx,sy,sz,px,py,pz,m)=>{const b=new THREE.Mesh(geo(sx,sy,sz),m||wallM);b.position.set(px,py,pz);b.castShadow=true;g.add(b);return b};
 add(w,.3,d,0,.15,0,M(0x555560)); add(.4,h,d,-w/2,h/2,0);add(.4,h,d,w/2,h/2,0);add(w,h,.4,0,h/2,-d/2);add(w+.6,.4,d+.6,0,h+.2,0,M(0x333340));
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(w*.8,1.3),new THREE.MeshBasicMaterial({map:signTex(c.n,c.sg,c.fg)}));sg.position.set(0,h-.7,d/2+.35);g.add(sg);
 add(w*.6,1,1,0,.7,d*.1,M(0x6a4a2a)); // mostrador
 if(k==='tienda')for(const x of[-3,3]){add(.5,2.4,2.5,x,1.4,-d/2+1.6,M(0xd04040))}
 if(k==='banco'){add(.7,h,.7,-w/2+.4,h/2,d/2,M(0xeeeeee));add(.7,h,.7,w/2-.4,h/2,d/2,M(0xeeeeee));add(2,2.6,2,0,1.5,-d/2+1.5,M(0x8a8a90,.3))}
 if(k==='armeria')for(let i=-3;i<=3;i+=1.5)add(.2,.2,1.4,i,2.8,-d/2+.4,M(0x222228,.4));
 const cl=human({npc:1,skin:SK[ri(0,4)],shirt:{tienda:0x30a060,banco:0x1a3a8a,armeria:0x8a2020,mascotas:0xd060a0}[k],pants:0x2a2f4a,hair:0x2a1a10});cl.g.position.set(0,.3,-d*.12);cl.g.rotation.y=0;g.add(cl.g);
 g.add(beam(c.b));return{g,clerk:cl}}
function makePond(){const g=new THREE.Group();const rim=new THREE.Mesh(new THREE.CylinderGeometry(5,5,.35,36),M(0x8a8a90));rim.position.y=.17;g.add(rim);
 const wm=new THREE.MeshStandardMaterial({color:0x2a86d8,roughness:.08,metalness:.3,transparent:true,opacity:.9,emissive:0x0a3a6a,emissiveIntensity:.6});const w=new THREE.Mesh(new THREE.CircleGeometry(4.5,36),wm);w.rotation.x=-Math.PI/2;w.position.y=.38;g.add(w);
 const fish=[];for(let i=0;i<5;i++){const f=new THREE.Mesh(geo(.5,.1,.25),new THREE.MeshBasicMaterial({color:0x0a2a4a,transparent:true,opacity:.6}));f.position.y=.36;g.add(f);fish.push({m:f,a:rn(0,6.28),r:rn(1,3.6),s:rn(.4,.9)})}
 g.add(beam(0x40e0ff,40));return{g,w,wm,fish}}
function makePortal(){const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(2.6,.3,16,48),new THREE.MeshStandardMaterial({color:0x6010a0,emissive:0xb040ff,emissiveIntensity:3}));ring.position.y=3.2;g.add(ring);
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const gr=x.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'#c050ff');gr.addColorStop(.7,'#401080');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,0,128,128);
 for(let i=0;i<7;i++){x.strokeStyle='rgba(255,255,255,.6)';x.beginPath();x.arc(64,64,10+i*8,i,i+3);x.stroke()}
 const t=new THREE.CanvasTexture(c);const disc=new THREE.Mesh(new THREE.CircleGeometry(2.4,32),new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));disc.position.y=3.2;g.add(disc);g.add(beam(0xb040ff,90));return{g,ring,disc}}
function openSpot(minD,maxD,r){for(let t=0;t<80;t++){const a=rn(0,6.283),d=rn(minD,maxD),x=hero.x+Math.cos(a)*d,z=hero.z+Math.sin(a)*d;let ok=true;for(let i=-1;i<=1&&ok;i++)for(let j=-1;j<=1;j++)if(topAt(x+i*r,z+j*r)>.5){ok=false;break}if(ok&&!venues.some(v=>D2(v.x,v.z,x,z)<22))return[x,z]}return null}
function addVenue(k){const s=openSpot(35,110,k==='pond'?6:k==='portal'?4:7);if(!s)return;let o;if(k==='pond')o=makePond();else if(k==='portal')o=makePortal();else o=makeShop(k);
 o.g.position.set(s[0],0,s[1]);o.g.rotation.y=Math.round(Math.atan2(hero.x-s[0],hero.z-s[1])/(Math.PI/2))*(Math.PI/2);scene.add(o.g);venues.push(Object.assign({k,x:s[0],z:s[1],cool:0},o))}
function dropVenue(v){scene.remove(v.g);venues.splice(venues.indexOf(v),1)}
let venT=0;
function manageVenues(dt){venT-=dt;if(venT>0)return;venT=1.5;for(let i=venues.length-1;i>=0;i--){const v=venues[i];if(D2(v.x,v.z,hero.x,hero.z)>170&&!(rob&&rob.v===v))dropVenue(v)}
 for(const k of['tienda','banco','armeria','mascotas','pond','portal'])if(!venues.some(v=>v.k===k)){addVenue(k);break}}
const nearV=(r)=>{let b=null,bd=r;for(const v of venues){const d=D2(v.x,v.z,hero.x,hero.z);if(d<bd){bd=d;b=v}}return b};
/* ---------- robos ---------- */
let rob=null,alarmT=0,alarmOn=false;
function startRob(v){if(rob)return;if(v.cool>0){say('Ya lo limpiaste, busca otro local',1.6);return}const bank=v.k==='banco';
 rob={v,t:0,need:bank?14:6,loot:bank?ri(9000,22000):ri(700,2200)};heat+=bank?35:20;
 if(v.clerk){v.clerk.aL.rotation.x=v.clerk.aR.rotation.x=-2.7}
 const line=bank?'¡No dispare! ¡Abro la bóveda! ¡Ya suena la alarma!':'¡Tome todo, por favor, no me haga daño!';npcSay({id:7,h:{g:{visible:true}},x:v.x,z:v.z,sayT:0},line);speak(line,{force:true,v:3,p:1.3,r:1.1});
 say(bank?'🏦 ¡ATRACO AL BANCO! No te alejes':'🛒 ¡ATRACO! No te alejes',2.4);
 if(bank){alarmOn=true;alarmT=0;for(let i=0;i<3;i++){const a=rn(0,6.28);spawn('cop',roadC(v.x+Math.cos(a)*55),v.z+Math.sin(a)*55)}}
 for(const p of npcs){if(D2(p.x,p.z,v.x,v.z)<30){p.panic=5;p.fx=v.x;p.fz=v.z}}}
function endRob(ok){const v=rob.v;if(v.clerk){v.clerk.aL.rotation.x=v.clerk.aR.rotation.x=0}
 if(ok){score+=rob.loot;v.cool=999;if(v.k==='banco')S.st.bank++;else S.st.rob++;say('💰 +$'+rob.loot.toLocaleString()+' ¡CORRE!',2.6);speak('Escapa antes de que lleguen',{force:true,v:0,p:.8});heat=Math.max(heat,v.k==='banco'?55:30);blip(660,.3,'triangle',.08,1320)}
 else say('✘ Te alejaste: el atraco falló',2);rob=null;setTimeout(()=>{alarmOn=false;flashEl.style.opacity=0},ok?9000:500)}
function useVenue(v){if(v.k==='tienda'||v.k==='banco')startRob(v);else if(v.k==='armeria'){speak('Bienvenido a la armería',{force:true,v:4,p:.8});window.dispatchEvent(new KeyboardEvent('keydown',{key:'b',code:'KeyB',bubbles:true}))}
 else if(v.k==='mascotas')openPetShop()}
function alarmTick(dt){if(!alarmOn)return;alarmT+=dt;flashEl.style.opacity=(Math.sin(alarmT*8)>0?.18:0);if(Math.floor(alarmT*3)!==Math.floor((alarmT-dt)*3))blip(Math.floor(alarmT*3)%2?900:650,.28,'square',.04)}
/* ---------- pesca ---------- */
let fish=null;const FISH=[['sardina',20,.35],['trucha',45,.3],['pez globo',80,.12],['atún',140,.12],['pez dorado ✨',500,.04],['bota vieja 👢',0,.07]];
const bobM=new THREE.Mesh(new THREE.SphereGeometry(.18,10,10),new THREE.MeshBasicMaterial({color:0xff3030}));bobM.visible=false;scene.add(bobM);
const lineG=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),lineM=new THREE.Line(lineG,new THREE.LineBasicMaterial({color:0xffffff}));lineM.visible=false;lineM.frustumCulled=false;scene.add(lineM);
function fishKey(){if(veh)return;const pnd=venues.find(v=>v.k==='pond'&&D2(v.x,v.z,hero.x,hero.z)<10.5);
 if(!fish){if(!pnd){say('Acércate a un estanque azul (pilar celeste)',1.8);return}const a=rn(0,6.28),r=rn(.8,3);fish={st:'wait',t:0,w:rn(2.5,6.5)/(1+S.rod*.6),x:pnd.x+Math.cos(a)*r,z:pnd.z+Math.sin(a)*r,pnd,by:0};bobM.visible=lineM.visible=true;blip(300,.2,'sine',.06,120);say('🎣 Esperando que pique...',1.4)}
 else if(fish.st==='bite'){const roll=Math.random()*(1+S.rod*.02);let acc=0,got=FISH[0];const tot=FISH.reduce((s,f)=>s+f[2],0);let r=Math.random()*tot;for(const f of FISH){r-=f[2];if(r<=0){got=f;break}}
  if(!/bota/.test(got[0])){addItem('pescado',1,true);}score+=got[1];S.st.fish++;say('🐟 ¡Pescaste: '+got[0]+(got[1]?' (+$'+got[1]+')':'')+'!',2);blip(700,.2,'triangle',.08,1200);fire(fish.x,.6,fish.z,0,5,0,.6,1,3);endFish()}
 else{say('Demasiado pronto, se asustó',1.3);endFish()}}
function endFish(){fish=null;bobM.visible=lineM.visible=false}
function updFish(dt){if(!fish)return;fish.t+=dt;if(D2(fish.pnd.x,fish.pnd.z,hero.x,hero.z)>14){say('Te alejaste del estanque',1.3);endFish();return}
 if(fish.st==='wait'&&fish.t>=fish.w){fish.st='bite';fish.t=0;say('¡PICÓ! Pulsa I',1.2);blip(900,.25,'square',.07,500);for(let i=0;i<6;i++)fire(fish.x,.5,fish.z,rn(-1,1),rn(2,4),rn(-1,1),.5,.5,3)}
 else if(fish.st==='bite'&&fish.t>1.5){say('Se escapó el pez',1.3);endFish();return}
 const y=.45+(fish.st==='bite'?Math.sin(fish.t*30)*.12-.1:Math.sin(time*2)*.03);bobM.position.set(fish.x,y,fish.z);const p=lineG.attributes.position;p.setXYZ(0,hero.x,hero.y+1.3,hero.z);p.setXYZ(1,fish.x,y,fish.z);p.needsUpdate=true}
/* ---------- animales y mascotas ---------- */
const ANS={perro:{c:0xb8793a,h:0xc98a4a,sz:1,b:[.45,.4,.95],hs:.4,lg:.13,ll:.4,y:.42},gato:{c:0x6a6a74,h:0x7a7a84,sz:.8,b:[.32,.3,.7],hs:.3,lg:.1,ll:.32,y:.34},cerdo:{c:0xf0a0b0,h:0xf4b0c0,sz:1.1,b:[.7,.6,1.05],hs:.5,lg:.18,ll:.4,y:.42},vaca:{c:0xf4f4f4,h:0xf0f0f0,sz:1.6,b:[.9,.85,1.5],hs:.6,lg:.22,ll:.7,y:.7},gallina:{c:0xffffff,h:0xffffff,sz:.7,b:[.3,.35,.4],hs:.22,lg:.05,ll:.25,y:.26}};
function makeAnimal(k){const a=ANS[k],g=new THREE.Group(),legs=[],top=a.y+a.ll;
 const body=new THREE.Mesh(geo(a.b[0],a.b[1],a.b[2]),M(a.c,.9));body.position.y=top+a.b[1]/2-.02;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(geo(a.hs,a.hs,a.hs),M(a.h,.85));head.position.set(0,top+a.b[1]*.75,a.b[2]/2+a.hs*.35);head.castShadow=true;g.add(head);
 const eye=M(0x111111);for(const s of[-1,1]){const e=new THREE.Mesh(geo(a.hs*.14,a.hs*.14,.04),eye);e.position.set(s*a.hs*.22,top+a.b[1]*.85,a.b[2]/2+a.hs*.55);g.add(e)}
 if(k==='perro'||k==='gato'){for(const s of[-1,1]){const e=new THREE.Mesh(geo(a.hs*.25,a.hs*(k==='gato'?.4:.35),.06),M(k==='perro'?0x6a3a14:0x3a3a44));e.position.set(s*a.hs*.32,top+a.b[1]*.75+a.hs*.5,a.b[2]/2+a.hs*.25);g.add(e)}}
 if(k==='cerdo'){const sn=new THREE.Mesh(geo(.25,.2,.12),M(0xe08090));sn.position.set(0,top+a.b[1]*.7,a.b[2]/2+a.hs*.55);g.add(sn)}
 if(k==='vaca'){for(const p of[[.3,.2,.5],[-.3,.3,-.2],[.2,.1,-.5]]){const s=new THREE.Mesh(geo(.3,.3,.3),M(0x222222));s.position.set(p[0]*a.b[0],top+a.b[1]*(.5+p[1]),p[2]*a.b[2]);g.add(s)}}
 if(k==='gallina'){const c=new THREE.Mesh(geo(.06,.1,.14),M(0xe02020));c.position.set(0,top+a.b[1]*.75+a.hs*.55,a.b[2]/2+a.hs*.3);g.add(c);const b=new THREE.Mesh(geo(.07,.05,.12),M(0xe0a020));b.position.set(0,top+a.b[1]*.7,a.b[2]/2+a.hs*.7);g.add(b)}
 let tail=null;if(k==='perro'||k==='gato'){tail=new THREE.Mesh(geo(.07,.07,a.b[2]*.55),M(a.c));tail.position.set(0,top+a.b[1]*.6,-a.b[2]/2-a.b[2]*.2);g.add(tail)}
 const lp=[[-1,1],[1,1],[-1,-1],[1,-1]];for(const [sx,sz] of lp){const pv=new THREE.Group();pv.position.set(sx*(a.b[0]/2-a.lg/2),top,sz*(a.b[2]/2-a.lg*.7));const l=new THREE.Mesh(geo(a.lg,a.ll,a.lg),M(k==='gallina'?0xe0a020:a.c,.9));l.position.y=-a.ll/2;pv.add(l);g.add(pv);legs.push(pv)}
 g.scale.setScalar(a.sz);return{g,legs,tail,body,head}}
const animals=[];let pets=[];
function spawnAnimal(k,x,z,pet,name){const m=makeAnimal(k);m.g.position.set(x,0,z);scene.add(m.g);const a=Object.assign(m,{k,x,z,rot:rn(0,6.28),tx:x,tz:z,pet:!!pet,n:name,t:rn(0,3),cd:0,dig:0,ph:rn(0,6),sp:pet?5:1});(pet?pets:animals).push(a);return a}
function walkA(a,tx,tz,sp,dt){const dx=tx-a.x,dz=tz-a.z,l=Math.hypot(dx,dz);if(l<.05)return false;const nx=a.x+dx/l*sp*dt,nz=a.z+dz/l*sp*dt;let m=false;if(topAt(nx,a.z)<.5){a.x=nx;m=true}if(topAt(a.x,nz)<.5){a.z=nz;m=true}if(m)a.rot=Math.atan2(dx,dz);return m}
function animA(a,dt,moving,sp){a.ph+=dt*sp*3.4;const s=moving?Math.sin(a.ph)*.7:0;a.legs[0].rotation.x=s;a.legs[3].rotation.x=s;a.legs[1].rotation.x=-s;a.legs[2].rotation.x=-s;if(a.tail)a.tail.rotation.y=Math.sin(time*(a.pet?14:5))*.6;
 a.g.position.set(a.x,0,a.z);a.g.rotation.y+=wrapA(a.rot-a.g.rotation.y)*Math.min(1,dt*9)}
function updAnimals(dt){
 while(animals.length<9&&venues.length){const p=freeSpot(20,70);if(!p)break;spawnAnimal(pk(['gallina','gallina','cerdo','cerdo','vaca','perro','gato']),p[0],p[1])}
 for(let i=animals.length-1;i>=0;i--){const a=animals[i];const dh=D2(a.x,a.z,hero.x,hero.z);if(dh>110){scene.remove(a.g);animals.splice(i,1);continue}
  a.t-=dt;let sp=a.sp,m=false;if(dh<5&&(Math.abs(hero.vy)>0||keys.shift)){sp=5;m=walkA(a,a.x+(a.x-hero.x),a.z+(a.z-hero.z),sp,dt)}
  else{if(a.t<=0||D2(a.tx,a.tz,a.x,a.z)<.5){a.t=rn(2,7);a.tx=a.x+rn(-10,10);a.tz=a.z+rn(-10,10);if(Math.random()<.4)a.tx=a.x}m=walkA(a,a.tx,a.tz,sp,dt)}
  a.g.visible=dh<90;animA(a,dt,m,sp)}
 for(let i=0;i<pets.length;i++){const a=pets[i],dh=D2(a.x,a.z,hero.x,hero.z);let m=false,sp=a.sp;
  if(dh>45){a.x=hero.x+rn(-3,3);a.z=hero.z+rn(-3,3)}
  if(a.dig>0){a.dig-=dt;a.tx=a.x;m=false;a.g.rotation.x=.4;if(a.dig<=0){a.g.rotation.x=0;petFind(a)}if(Math.random()<dt*10)smoke(a.x,.3,a.z,rn(-1,1),rn(1,2),rn(-1,1),.6,.5)}
  else{const tx=hero.x-Math.sin(hero.rot)*2.4+Math.cos(hero.rot)*(i-pets.length/2)*1.8,tz=hero.z-Math.cos(hero.rot)*2.4-Math.sin(hero.rot)*(i-pets.length/2)*1.8;
   if(dh>3.2){sp=Math.min(14,4+dh*.9);m=walkA(a,tx,tz,sp,dt)}else{a.rot+=wrapA(Math.atan2(hero.x-a.x,hero.z-a.z)-a.rot)*dt*3}}
  a.cd-=dt;a.g.scale.y=a.dig>0?.9:1;animA(a,dt,m,Math.max(3,sp))}}
function petCmd(){const a=pets.find(p=>p.cd<=0&&p.dig<=0);if(!pets.length){say('No tienes mascota: ve a MASCOTAS',1.6);return}if(!a){say('Tu mascota está cansada, espera un poco',1.4);return}
 a.cd=30;a.dig=2.5;const t=ri(0,1);a.tx=a.x;say('🐾 '+a.n+' busca algo...',1.5);blip(420,.12,'square',.05,300);setTimeout(()=>blip(500,.15,'square',.05,380),160)}
function petFind(a){const r=Math.random();let m;if(r<.4){const v=ri(60,400);score+=v;m='$'+v}else if(r<.7){const k=pk(['madera','piedra','carbon']);addItem(k,2,true);m='2 '+ICON[k]}else if(r<.9){addItem('hierro',1,true);m='1 '+ICON.hierro}else{addItem('oro',1,true);m='1 '+ICON.oro+' ¡brilla!'}
 say('🐾 '+a.n+' encontró '+m,2.2);blip(800,.2,'triangle',.07,1200);for(let i=0;i<8;i++)fire(a.x,.6,a.z,rn(-1,1),rn(2,4),rn(-1,1),.6,.5,3)}
function openPetShop(){const list=[['perro','Max',500,'Leal: sigue y encuentra tesoros.'],['gato','Luna',400,'Ágil y curiosa.'],['cerdo','Peppa',300,'Simpática y glotona.']];
 openModal('<h1>🐾 TIENDA DE MASCOTAS</h1><p>Tienes <b>$'+score.toLocaleString()+'</b> · Mascotas: '+S.pets.length+'/3</p><div class="g">'+list.map((p,i)=>'<div class="it '+(score>=p[2]&&S.pets.length<3?'ok':'no')+'" data-i="'+i+'"><b>'+p[1]+' el '+p[0]+'</b>$'+p[2]+'<br>'+p[3]+'</div>').join('')+'</div><p>Pulsa K para que tu mascota busque tesoros. Dale pescado con I cuando esté cerca.</p>',()=>{
  modal.querySelectorAll('.it.ok').forEach(el=>el.onclick=()=>{const p=list[+el.dataset.i];if(score<p[2]||S.pets.length>=3)return;score-=p[2];S.pets.push({k:p[0],n:p[1]});S.st.pets++;spawnAnimal(p[0],hero.x+2,hero.z+2,true,p[1]);say('🐾 ¡Adoptaste a '+p[1]+'!',2);blip(600,.2,'triangle',.08,1000);closeModal()})})}
function feedPet(){const a=pets.find(p=>D2(p.x,p.z,hero.x,hero.z)<4);if(!a)return false;if(S.inv.pescado>0){S.inv.pescado--;say('😋 '+a.n+' comió pescado',1.4);for(let i=0;i<6;i++)fire(a.x,1,a.z,rn(-1,1),rn(2,3),rn(-1,1),.7,.5,3);blip(500,.15,'sine',.06,800);a.cd=0;return true}say('💕 '+a.n+' te lame la mano',1.3);blip(700,.1,'sine',.05,900);return true}
const _boom=boom;boom=function(x,y,z,r,t){_boom(x,y,z,r,t);for(const arr of[animals,pets]){for(let i=arr.length-1;i>=0;i--){const a=arr[i];if(D2(a.x,a.z,x,z)<r*1.4){scene.remove(a.g);arr.splice(i,1);fire(a.x,.8,a.z,rn(-3,3),rn(2,6),rn(-3,3),.8,1.2);if(a.pet){S.pets=S.pets.filter(p=>p.n!==a.n);say('💔 '+a.n+' no sobrevivió',2)}}else if(D2(a.x,a.z,x,z)<r*4&&!a.pet){a.tx=a.x+(a.x-x)*2;a.tz=a.z+(a.z-z)*2;a.t=4}}}};
/* ---------- viaje psicodélico (portal) ---------- */
const tc=EL('canvas');tc.id='vtrip';tc.width=480;tc.height=270;document.body.appendChild(tc);const tx=tc.getContext('2d');const tt=EL('div');tt.id='vtriptxt';document.body.appendChild(tt);
let trip=null,taud=null;const glc=$('gl');
const TLINES=[[1,'Respira.'],[6,'El velo se abre...'],[12,'Cae. No tengas miedo.'],[19,'No estás solo.'],[25,'Todo es uno.'],[31,'Tú eres el sueño.'],[38,'Vuelves...']];
function tripAudio(){const a=ac();if(!a)return null;const g=a.createGain();g.gain.value=0;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=500;f.connect(g);g.connect(a.destination);const os=[55,55.8,110,164.8].map((fr,i)=>{const o=a.createOscillator();o.type=i<2?'sawtooth':'sine';o.frequency.value=fr;o.connect(f);o.start();return o});
 const l=a.createOscillator(),lg=a.createGain();l.frequency.value=5.5;lg.gain.value=.012;l.connect(lg);lg.connect(g.gain);l.start();return{g,f,os,l}}
function startTrip(){return;/* viaje psicodelico retirado */trip={t:0,dur:44,li:0};tc.style.display='block';tt.style.display='block';S.st.trips++;taud=tripAudio();speak('Respira. Deja que el velo se abra.',{force:true,v:0,p:.5,r:.7});say('🌀 EL VELO',2)}
function endTrip(){trip=null;tc.style.display='none';tt.style.display='none';glc.style.filter='';glc.style.transform='';if(taud){const a=ac();taud.g.gain.setTargetAtTime(0,a.currentTime,.4);setTimeout(()=>{try{taud.os.forEach(o=>o.stop());taud.l.stop()}catch(e){}},1500);taud=null}
 const pay=ri(8000,15000);score+=pay;heat=Math.max(0,heat-30);say('✨ Volviste del Velo · +$'+pay.toLocaleString(),3);speak('Has vuelto. Nada volverá a ser igual.',{force:true,v:0,p:.55,r:.7})}
function drawTrip(dt){const t=trip.t,W=480,H=270,ph=t<8?t/8:t>trip.dur-6?(trip.dur-t)/6:1,x=tx;
 x.globalCompositeOperation='source-over';x.fillStyle='rgba(0,0,0,'+(t<18?.3:.14)+')';x.fillRect(0,0,W,H);x.save();x.translate(W/2,H/2);x.globalCompositeOperation='lighter';
 if(t>5&&t<19){const sp=.12+(t-5)*.02;for(let k=0;k<24;k++){const z=((k/24)+t*sp)%1,r=Math.pow(z,2.2)*340,n=k%3?6:8;x.strokeStyle='hsl('+((k*16+t*90)%360)+',100%,'+(35+z*35)+'%)';x.lineWidth=1+z*5;x.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283+t*.4+k*.17;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.stroke()}}
 if(t>=18||t<5){const N=12,amp=t<5?t/5*.5:1;for(let s=0;s<N;s++){x.save();x.rotate(s*6.283/N+t*.1);if(s%2)x.scale(1,-1);for(let q=0;q<5;q++){const a=q*.35+t*.4,r=(40+q*34+Math.sin(t*1.3+q)*14)*amp;x.strokeStyle='hsl('+((t*60+q*40+s*12)%360)+',100%,60%)';x.lineWidth=1.5;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(r*.3,-r*.5*Math.sin(a),r*.8,r*.4*Math.cos(a),r,0);x.stroke()}
   if(t>20){x.strokeStyle='hsl('+((t*50+s*30)%360)+',100%,70%)';x.beginPath();x.ellipse(110+Math.sin(t)*12,0,16,7,0,0,7);x.stroke();x.beginPath();x.arc(110+Math.sin(t)*12,0,4,0,7);x.fillStyle='#fff';x.fill()}
   if(t>24){x.save();x.translate(170,0);x.rotate(t*2);x.strokeStyle='hsl('+((t*80)%360)+',100%,65%)';x.strokeRect(-9,-9,18,18);x.rotate(.78);x.strokeRect(-6,-6,12,12);x.restore()}x.restore()}}
 if(t>15.5&&t<18.5){const f=Math.sin((t-15.5)/3*Math.PI);x.globalCompositeOperation='source-over';x.fillStyle='rgba(255,255,255,'+f*.95+')';x.fillRect(-W/2,-H/2,W,H)}
 x.restore();
 glc.style.filter='hue-rotate('+((t*40)%360)+'deg) saturate('+(1+ph*2.4)+') contrast('+(1+ph*.3)+') blur('+(ph*1.3).toFixed(2)+'px)';glc.style.transform='scale('+(1+Math.sin(t*1.7)*.025*ph)+') rotate('+(Math.sin(t*.9)*1.4*ph).toFixed(2)+'deg)';
 if(taud){const a=ac();const fq=t<18?55+t*5:110;taud.os[0].frequency.value=fq;taud.os[1].frequency.value=fq*1.015;taud.f.frequency.value=300+ph*1800+(t>18?800:0);taud.g.gain.value=.06*ph}
 while(trip.li<TLINES.length&&t>=TLINES[trip.li][0]){const L=TLINES[trip.li++];tt.textContent=L[1];tt.style.opacity=1;speak(L[1],{force:true,v:0,p:.5,r:.65});setTimeout(()=>tt.style.opacity=0,3200)}
 if(t>=trip.dur)endTrip()}
/* ---------- diario y lore ---------- */
const PAGES=[
 ['Leonida de Cubos',()=>true,'En el año 2026 la ciudad de Leonida despertó hecha de cubos, infinita en todas direcciones. Nadie sabe quién la construyó. Dicen que cada bloque guarda un recuerdo.'],
 ['El Jefe',()=>true,'Tú. Pelo celeste, cadena de oro y chándal rojo y negro. Llegaste sin recuerdos, solo con un medallón dorado que brilla de noche.'],
 ['La Hermandad Minera',()=>S.st.rob>=2,'Los mineros de Leonida dicen que bajo la ciudad corre una veta de oro que nunca se acaba. Con un pico de diamante se oye cantar a la roca.'],
 ['Manos de Herrero',()=>S.st.fish>=1,'Quien aprende a craftear ya no depende de nadie. En Leonida, un buen pico vale más que un coche.'],
 ['Bahía de los Pescadores',()=>S.st.fish>=3,'Se cuenta que existe un pez dorado que concede un deseo. Los viejos pescadores juran haberlo visto brillar bajo los estanques.'],
 ['Mejor amigo',()=>S.st.pets>=1,'Tu mascota no sabe de dinero ni de policías. Solo sabe que vuelves siempre. Quizá por eso encuentra tesoros.'],
 ['Los Segadores del Vacío',()=>S.st.rob+S.st.bank>=1,'Una banda controla las tiendas y los bancos. Cada atraco te acerca a ellos, y a su líder: el Segador, que despierta con el ruido.'],
 ['El Velo',()=>S.st.trips>=1,'Los portales violetas conducen al Velo, un lugar fuera del tiempo. Allí viven entidades de geometría viva. Todas repiten lo mismo: «No estás solo».'],
 ['El Observador',()=>S.st.trips>=2,'En las noches largas, algo te mira desde donde no hay luz. No hace daño. Solo observa… y espera a que entiendas quién eres.'],
 ['La Verdad',()=>S.q>=QS.length,'Leonida no es un lugar: es un sueño que sueñas tú, El Jefe. Cada bloque que rompes, cada pez, cada amigo, lo mantiene vivo. Ahora lo sabes. Sigue jugando.']];
function openDiary(){const st=S.st,items=PAGES.map(p=>p[1]()?'<div class="it ok" style="cursor:default"><b>'+p[0]+'</b>'+p[2]+'</div>':'<div class="it no"><b>🔒 ???</b>Sigue jugando para descubrirlo.</div>').join('');
 openModal('<h1>📖 DIARIO DE LEONIDA</h1><p>🐟 '+st.fish+' peces · 🛒 '+st.rob+' tiendas · 🏦 '+st.bank+' bancos · 🌀 '+st.trips+' viajes · 🐾 '+st.pets+' mascotas</p><div class="g">'+items+'</div>');
 speak('Diario de Leonida',{force:true,v:0,p:.8})}
function intro(){if(S.intro)return;S.intro=true;openModal('<h1>LEONIDA DE CUBOS</h1><p>Despiertas en una ciudad hecha de bloques. No recuerdas quién eres. Solo tienes una cadena de oro y un medallón que late.</p><p>Aquí puedes <b>pescar</b>, <b>adoptar una mascota</b>, <b>atracar</b> tiendas y el banco, y cruzar <b>portales</b> a otro mundo. Cada pilar de luz es un sitio importante.</p><p>Pulsa <b>F1</b> en cualquier momento para ver las teclas. El juego es fácil: nadie puede hacerte daño de verdad.</p>',null);
 speak('Despiertas en una ciudad hecha de bloques. No recuerdas quién eres. Solo tienes una cadena de oro y un medallón que late. Sigue los pilares de luz.',{force:true,v:0,p:.6,r:.85})}
/* ---------- misiones de vida ---------- */
const QS=[['Pesca un pez: ve al pilar celeste y pulsa I',()=>S.st.fish>=1,3000],['Adopta una mascota (pilar rosa) con I',()=>S.st.pets>=1,3500],['Atraca una TIENDA 24H (pilar verde) con I',()=>S.st.rob>=1,5000],['Atraca el BANCO (pilar azul)',()=>S.st.bank>=1,12000],['Cruza un portal violeta',()=>S.st.trips>=1,10000]];
function updQuest(dt){if(S.q>=QS.length){qEl.textContent='📜 ¡Historia completa! Sigue explorando';return}const q=QS[S.q];if(q[1]()){score+=q[2];say('📜 ¡Misión cumplida! +$'+q[2].toLocaleString(),2.6);speak('Misión cumplida',{force:true,v:0,p:.8});S.q++;save();if(S.q>=QS.length)speak('Has descubierto la verdad de Leonida. Abre el diario.',{v:0,p:.6})}
 else{const tgt={2:'tienda',3:'banco',1:'mascotas',0:'pond',4:'portal'}[S.q];let extra='';if(tgt){const v=venues.filter(v=>v.k===tgt).sort((a,b)=>D2(a.x,a.z,hero.x,hero.z)-D2(b.x,b.z,hero.x,hero.z))[0];if(v)extra=' · a '+Math.round(D2(v.x,v.z,hero.x,hero.z))+' m'}qEl.textContent='📜 '+(S.q+1)+'/'+QS.length+': '+q[0]+extra}}
/* ---------- conducción realista y fácil, choque con cámara lenta ---------- */
let pvS=0,crT=0,slowT=0,eng=null;
function engine(on,sp,th){const a=ac();if(!a)return;if(!eng&&on){const o=a.createOscillator(),o2=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=380;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(a.destination);o.start();o2.start();eng={o,o2,g,f}}
 if(eng){eng.g.gain.value=on?.018+.02*th:0;if(on){const fq=38+Math.min(sp,40)*3.2;eng.o.frequency.value=fq;eng.o2.frequency.value=fq*.5}}}
function drive(dt){if(!veh){if(eng)engine(false);pvS=0;return}const v=veh;v.g.rotation.order='YXZ';const dsp=v.sp-pvS,acc=dsp/Math.max(dt,.001);
 v.g.rotation.x+=(cl2(-acc*.0014,-.06,.06)-v.g.rotation.x)*Math.min(1,dt*8);v.g.rotation.z*=1.8;
 if(v.hp<100)v.hp=Math.min(100,v.hp+dt*3);
 const fx=Math.sin(v.rot),fz=Math.cos(v.rot),rx=Math.cos(v.rot),rz=-Math.sin(v.rot),s=Math.abs(v.sp);
 if((keys.space&&s>8)||(s>22&&(keys.a||keys.d))){for(const sd of[-1,1])if(Math.random()<dt*40)smoke(v.x-fx*1.6+rx*sd*.9,.3,v.z-fz*1.6+rz*sd*.9,rn(-.5,.5),rn(.4,1.2),rn(-.5,.5),.9,1.2)}
 if(keys.shift&&s>20&&Math.random()<dt*50)fire(v.x-fx*2.3,.7,v.z-fz*2.3,-fx*4,rn(.5,1.5),-fz*4,.3,.7,2);
 engine(true,s,keys.w?1:0);crT-=dt;
 if(crT<=0&&Math.abs(pvS)>13&&s<Math.abs(pvS)*.55){crT=2;v.hp=Math.min(100,v.hp+(Math.abs(pvS)-s)*1.1);trig(v.x+fx*2,2,v.z+fz*2,Math.abs(pvS));if(tscale>=.99)slowT=.75;flashA=Math.min(.4,flashA+.25);shake=Math.min(2,shake+.6);for(let i=0;i<24;i++)fire(v.x+fx*2.4,1,v.z+fz*2.4,rn(-6,6),rn(1,6),rn(-6,6),.6,.45,3);blip(120,.4,'sawtooth',.1,40)}
 if(slowT>0){slowT-=dt;if(tscale>=.99||tscale<=.36)tscale=slowT>0?.35:1}else if(tscale<=.36&&!cut)tscale=1;
 pvS=v.sp}
/* ---------- dificultad fácil ---------- */

function easy(dt){heat=Math.min(heat,60);if(!rob)heat=Math.max(0,heat-dt*1.4)}
/* ---------- contexto y entrada ---------- */
function ctxText(){if(rob){const p=Math.min(1,rob.t/rob.need);return 'ATRACANDO... '+Math.round(p*100)+'%<div class="bar"><i style="width:'+p*100+'%"></i></div>No te alejes'}
 if(modal.style.display==='block'||trip)return '';const v=nearV(rob?0:10);
 if(fish)return fish.st==='bite'?'¡PICÓ! Pulsa I ya':'Esperando... (I para cancelar)';
 if(v){const n={tienda:'ATRACAR TIENDA',banco:'ATRACAR BANCO',armeria:'COMPRAR ARMAS',mascotas:'ADOPTAR MASCOTA',pond:'PESCAR'}[v.k];if(n&&(v.cool<=0||v.k==='armeria'||v.k==='mascotas'||v.k==='pond'))return 'I · '+n}
 if(pets.some(p=>D2(p.x,p.z,hero.x,hero.z)<4))return 'I · ACARICIAR / DAR PESCADO';return ''}
function useKey(){if(modal.style.display==='block'){closeModal();return}if(trip||rob)return;const v=nearV(10);
 if(v&&v.k!=='pond'&&v.k!=='portal'){useVenue(v);return}if(v&&v.k==='pond'){fishKey();return}if(feedPet())return;say('No hay nada que usar aquí (acércate a un pilar de luz)',1.2)}
addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(k==='f1'){e.preventDefault();act('help');return}
 if(k==='escape'){if(modal.style.display==='block')closeModal();if(trip)endTrip();return}
 if(k==='i')act('use');else if(k==='k')act('pet');else if(k==='l')act('diary')});
/* ---------- bucle principal ---------- */
function vUpdate(dt,raw){
 manageVenues(raw);updFish(dt);updAnimals(dt);alarmTick(dt);drive(dt);
 for(const v of venues){v.g.visible=D2(v.x,v.z,hero.x,hero.z)<180;
  if(v.k==='pond'){v.wm.emissiveIntensity=.55+Math.sin(time*2)*.12;for(const f of v.fish){f.a+=dt*f.s;f.m.position.set(Math.cos(f.a)*f.r,.36,Math.sin(f.a)*f.r);f.m.rotation.y=-f.a}}
  else if(v.k==='portal'){v.ring.rotation.z+=dt*.6;v.disc.rotation.z-=dt*1.4;const s=1+Math.sin(time*3)*.04;v.disc.scale.set(s,s,1);if(Math.random()<dt*30){const a=rn(0,6.28);fire(v.x+Math.cos(a)*2.6*Math.cos(v.g.rotation.y),3.2+Math.sin(a)*2.6,v.z-Math.cos(a)*2.6*Math.sin(v.g.rotation.y),0,rn(-1,1),0,.7,.55,1)}
   if(!trip&&v.cool<=0&&D2(v.x,v.z,hero.x,hero.z)<2.4&&hero.y<5){v.cool=999;startTrip();setTimeout(()=>{dropVenue(v)},500)}}
  else if(v.clerk){v.clerk.ph+=dt;if(!(rob&&rob.v===v)&&v.cool<=0){v.clerk.aL.rotation.x=v.clerk.aR.rotation.x=0}else if(!(rob&&rob.v===v)){v.clerk.aL.rotation.x=v.clerk.aR.rotation.x=0}else{v.clerk.aL.rotation.x=-2.7+Math.sin(time*18)*.08;v.clerk.aR.rotation.x=-2.7+Math.cos(time*17)*.08}}}
 if(rob){rob.t+=dt;heat+=dt*(rob.v.k==='banco'?3:1.6);if(D2(rob.v.x,rob.v.z,hero.x,hero.z)>18)endRob(false);else if(rob.t>=rob.need)endRob(true)}
 if(trip){trip.t+=raw;drawTrip(raw)}
 ctxEl.innerHTML=ctxText();
 let s='🐟 '+(S.inv.pescado||0);if(inv._s!==s){inv.textContent=s;inv._s=s}
 if((vUpdate.q=(vUpdate.q||0)-dt)<=0){vUpdate.q=.5;updQuest()}}
const _upd=update;update=function(dt,raw){_upd(dt,raw);try{vUpdate(dt,raw)}catch(e){if(!vUpdate.err){vUpdate.err=1;console.error('vida.js',e);const er=$('err');if(er){er.style.display='block';er.textContent+='vida.js: '+e.message+'\n'}}}};
/* ---------- arranque ---------- */
setTimeout(()=>{for(const p of S.pets)if(pets.length<3)spawnAnimal(p.k,hero.x+2,hero.z+2,true,p.n);intro()},1500);
window.__vida={S,startTrip,openCraft,openDiary,venues,animals,pets,speak};
})();
