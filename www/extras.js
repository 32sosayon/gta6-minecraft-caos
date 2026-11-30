/* ===== EXTRAS: modos de juego, mapas/temas, dinero y misiones, conducción tipo carreras, bullet-time, cámaras y NPC con IA gratis =====
   Se carga después del juego principal y lo amplía sin tocar su código. */
(function(){
const $=id=>document.getElementById(id),EL=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
const rn=(a,b)=>a+Math.random()*(b-a),ri2=(a,b)=>Math.floor(rn(a,b+1)),pk2=a=>a[ri2(0,a.length-1)];
/* ---------- guardado ---------- */
const SK='caosVoxelSave2';let SAVE={money:0,car:0,nitro:0,bt:0,rock:0,mode:'libre',theme:'leonida',view:0};
try{Object.assign(SAVE,JSON.parse(localStorage.getItem(SK)||'{}'))}catch(e){}
if(SAVE.money>0)score=SAVE.money;
const saveNow=()=>{SAVE.money=score;try{localStorage.setItem(SK,JSON.stringify(SAVE))}catch(e){}};
/* ---------- estilos y DOM ---------- */
document.head.appendChild(EL('style','',`
#xmenu,#xshop{position:fixed;inset:0;z-index:150;background:rgba(10,4,30,.93);display:none;overflow:auto;font-family:Arial,sans-serif;color:#fff}
.xbox{max-width:880px;margin:0 auto;padding:22px 16px 40px}
.xbox h1{font:italic 900 34px Impact,Arial Black;margin:6px 0 2px;color:#ff4fa3}.xbox h2{font:bold 14px Arial;letter-spacing:2px;color:#7ff0ff;margin:18px 0 8px}
.xgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}
.xb{background:#1d1140;border:2px solid #4b3a8a;border-radius:10px;padding:10px;cursor:pointer;font-size:13px;line-height:1.3}
.xb b{display:block;font-size:15px;color:#ffd23f;margin-bottom:3px}.xb.on{border-color:#7dff7d;background:#173a2a}.xb:hover{border-color:#fff}
.xplay{display:inline-block;margin:18px 8px 0 0;padding:12px 26px;font:italic 900 22px Impact;background:#ff4fa3;color:#fff;border:0;border-radius:10px;cursor:pointer}
.xplay.alt{background:#3a2a7a;font-size:16px}
#xtalk{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);width:min(560px,92vw);background:rgba(10,4,30,.92);border:2px solid #7ff0ff;border-radius:12px;padding:12px;z-index:60;display:none;color:#fff;font:14px Arial}
#xtalk .rep{margin:8px 0;padding:8px;background:#000a;border-radius:8px;min-height:38px}#xtalk .tg{font-size:10px;color:#7dff7d}
#xtalk button{margin:3px;padding:6px 10px;background:#2a1a6a;color:#fff;border:1px solid #7ff0ff;border-radius:8px;font:12px Arial;cursor:pointer}
#xmis{left:50%;top:44px;transform:translateX(-50%);text-align:center;font:bold 15px Arial;color:#ffd23f;max-width:60vw;white-space:pre-line;text-shadow:0 0 4px #000,0 0 4px #000}
#help,#news,#xtag,#cam,#redes,#hot{display:none!important}#msg{font-size:26px!important}
#xarea{position:fixed;left:22px;bottom:96px;font:italic 900 30px Impact,Arial Black;color:#fff;text-shadow:0 0 8px #ff4fa3,2px 2px 0 #000;opacity:0;transition:opacity .6s;z-index:40;pointer-events:none}
#xcall{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);width:min(520px,90vw);background:rgba(8,20,40,.9);border:2px solid #7ff0ff;border-radius:12px;padding:8px 12px;z-index:55;color:#fff;font:14px Arial;display:none;pointer-events:none}
#xcall b{color:#ffd23f}.xbar{position:sticky;bottom:0;background:linear-gradient(transparent,#0a041e 30%);padding:14px 0 6px;margin-top:10px}
#xbars{left:22px;top:100px;font:bold 11px Arial;width:150px}
#xbars .b{height:8px;background:#000a;border:1px solid #000;margin:2px 0 6px}#xbars .b i{display:block;height:100%}
#xtag{right:14px;top:206px;font:bold 12px Arial;text-align:right;color:#7ff0ff}
#xbtn{right:12px;bottom:8px;pointer-events:auto!important;display:flex;gap:6px}
#xbtn button{padding:6px 10px;background:#000a;color:#fff;border:2px solid #fff;border-radius:8px;font:bold 12px Arial;cursor:pointer}
#xtb{right:4px;top:200px;width:112px;display:none;pointer-events:auto!important}
#xtb button{width:50px;height:50px;margin:3px;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.5);color:#fff;font:bold 10px Arial}
`));
const hudEl=$('hud');
for(const[id,h]of[['xmis',''],['xbars',''],['xtag','']]){const d=EL('div');d.id=id;hudEl.appendChild(d)}
hudEl.appendChild(EL('div','','')).id='xbtn';$('xbtn').innerHTML='<button id="xbM">☰ MODOS (M)</button><button id="xbS">🛒 TIENDA (B)</button>';
const menu=EL('div');menu.id='xmenu';document.body.appendChild(menu);
const shopEl=EL('div');shopEl.id='xshop';document.body.appendChild(shopEl);
const talkEl=EL('div');talkEl.id='xtalk';document.body.appendChild(talkEl);
const areaEl=EL('div');areaEl.id='xarea';document.body.appendChild(areaEl);let curZ=-1,areaT=0,gangCD=60;
const callEl=EL('div');callEl.id='xcall';document.body.appendChild(callEl);
{const oe=window.onerror;window.onerror=function(m,...r){if(/pointer ?lock/i.test(String(m)))return true;return oe&&oe.call(this,m,...r)}}
window.addEventListener('unhandledrejection',e=>{if(/pointer ?lock/i.test(String(e.reason))){e.stopImmediatePropagation();e.preventDefault()}},true);
/* si se pierde el contexto WebGL (GPU floja) recarga en modo seguro */
gl.addEventListener('webglcontextlost',e=>{e.preventDefault();const n=+(sessionStorage.cvr||0);if(n<3){sessionStorage.cvr=n+1;setTimeout(()=>{location.href=location.pathname+'?safe=1'},700)}});
$('help').textContent='WASD mover/conducir · SHIFT correr/NITRO · ESPACIO saltar/DRIFT · Q=bullet-time · X=salto de tiroteo · H=arma · E=coche · N=mi coche · T=hablar con NPC (IA) · V=cámara (3ª/1ª/ISO 2D/CENITAL 2D/TV) · B=tienda · M=modos · ENTER=trucos';
/* ---------- temas / mapas (inspirados, sin marcas) ---------- */
const hsx=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const dist18=(i,j)=>hsx(Math.floor(i/18),Math.floor(j/18)+5);
const THEMES={
 leonida:{n:'Leonida (neón rosa)',d:'Ciudad costera de atardecer. El mapa original.',hor:[1,.42,.5],mid:[.5,.13,.6],top:[.05,.03,.2],fog:0xc4587c,fd:.0125,sun:0xffb878,sunI:2.1,hem:0xffa0c0,hemI:.32,
  pal:['#b9ad9c','#c4c4d0','#e0a080','#8fb5d8','#c8b0e8','#e8d890','#9cc89c','#f0a8c0','#9aa0b0'],gr:[1,1,1],leaf:0x3d9a3a,w0:'#ffbe5a',w1:'#5adfff',h:null,night:0},
 neon:{n:'Ciudad Neón',d:'Rascacielos fucsia y cian, palmeras y mar eléctrico.',hor:[1,.2,.65],mid:[.2,.08,.55],top:[.02,.01,.18],fog:0xff3da0,fd:.011,sun:0xff70d0,sunI:1.9,hem:0xff60c0,hemI:.4,
  pal:['#ff6ec7','#7df9ff','#b967ff','#ffd1f0','#6fffe9','#ff9bd8','#9b7bff','#e8f7ff','#ff4fa3'],gr:[1.1,.8,1.2],leaf:0x1fe0a8,w0:'#ff4fd0',w1:'#4ff0ff',h:(i,j)=>2+Math.floor(Math.pow(hsx(i>>1,j>>1),1.2)*7+dist18(i,j)*7),night:0},
 desierto:{n:'Desierto del Sol',d:'Barrios bajos, polvo, cielo azul y sol fuerte.',hor:[.95,.8,.55],mid:[.45,.62,.88],top:[.15,.35,.8],fog:0xe3b886,fd:.0095,sun:0xfff0c8,sunI:2.8,hem:0xffe0a0,hemI:.5,
  pal:['#d9b382','#c98f5a','#e8cfa0','#b87a4a','#f0dcb0','#a8845a','#d4a574','#e2c08a','#9a7b55'],gr:[1.25,1,.72],leaf:0x6a7a30,w0:'#ffd890',w1:'#a0d8ff',h:(i,j)=>hsx(i>>1,(j>>1)+4)<.3?0:1+Math.floor(Math.pow(hsx(i>>1,j>>1),2)*4+dist18(i,j)*2),night:0},
 vicecity:{n:'Vice Beach 86 (estilo Vice City)',d:'Art déco pastel, playa, palmeras y neón ochentero.',hor:[1,.55,.45],mid:[.95,.4,.6],top:[.3,.2,.6],fog:0xf0a0b0,fd:.009,sun:0xffd0a0,sunI:2.6,hem:0xffc0d0,hemI:.55,tex:['vice','teal','vice'],
  pal:['#ffffff','#ffd6e0','#c8f4ee','#fff2c8','#ffc8d8','#d8f0ff','#ffe0c0','#f0d8ff','#ffffff'],gr:[1.1,1,.9],leaf:0x2fae5a,w0:'#ff4fd0',w1:'#4ff0e0',h:(i,j)=>1+Math.floor(Math.pow(hsx(i>>1,j>>1),1.5)*5+dist18(i,j)*3),night:0},
 sanandreas:{n:'Los Bloques (estilo San Andreas)',d:'Barrios de pandillas, sol naranja, ladrillo y desierto.',hor:[1,.7,.4],mid:[.6,.5,.45],top:[.25,.35,.6],fog:0xd8a070,fd:.009,sun:0xffd890,sunI:2.7,hem:0xffd8a0,hemI:.5,tex:['stucco','brick','sand'],
  pal:['#ffffff','#f0e0c8','#e8d0b0','#ffffff','#f8e8d0','#e0c8a8','#ffffff','#f0d8b8','#e8e0d0'],gr:[1.15,1,.8],leaf:0x5a8a30,w0:'#ffd070',w1:'#a0d0ff',h:(i,j)=>hsx(i>>1,(j>>1)+4)<.15?0:1+Math.floor(Math.pow(hsx(i>>1,j>>1),2)*3+dist18(i,j)*6),night:0},
 bloques:{n:'Bloques (verde)',d:'Mundo de cubos: pasto, piedra y madera. Rompe y pon bloques.',hor:[.72,.86,1],mid:[.42,.67,1],top:[.2,.42,.92],fog:0xbcdcff,fd:.0075,sun:0xffffff,sunI:2.6,hem:0xcfe8ff,hemI:.55,
  tex:['planks','stone','brick'],pal:['#ffffff','#f0f0f0','#e8e8e8','#6b8e3a','#9a9a9a','#a0703a','#4f8a2f','#b0b0b0','#7a5a30'],gr:[.75,1.3,.6],leaf:0x3d9a3a,w0:'#ffe9a0',w1:'#cfe8ff',h:(i,j)=>1+Math.floor(hsx(i>>1,(j>>1)+2)*3+(hsx(i,j)<.06?5:0)),night:0},
 vision:{n:'El Velo (psicodélico)',d:'Colores imposibles, geometría viva y entidades.',hor:[1,.2,.9],mid:[.1,.9,.8],top:[.4,.05,.9],fog:0xb040ff,fd:.009,sun:0xff80ff,sunI:2.2,hem:0x80ffe0,hemI:.6,
  pal:['#ff2fd0','#2ffff0','#a0ff2f','#ffb02f','#7a2fff','#ff2f5a','#2f8bff','#f0ff2f','#ff7af0'],gr:[1.2,.5,1.4],leaf:0xff2fd0,w0:'#fff02f',w1:'#2ffff0',h:(i,j)=>2+Math.floor(Math.pow(hsx(i>>1,j>>1),1.1)*9+dist18(i,j)*5),night:0},
 noche:{n:'Calle Nocturna',d:'Asfalto mojado y luces. Ideal para carreras.',hor:[.1,.06,.2],mid:[.04,.03,.12],top:[.01,.01,.04],fog:0x0a0618,fd:.012,sun:0x6070ff,sunI:.6,hem:0x4050c0,hemI:.25,
  pal:['#556070','#3a4a6a','#6a5a7a','#4a5a5a','#7a6a8a','#5a6a8a','#3a5a6a','#8a7a9a','#4a4a6a'],gr:[.8,.85,1.1],leaf:0x1a5a3a,w0:'#ffd070',w1:'#60d0ff',h:(i,j)=>3+Math.floor(Math.pow(hsx(i>>1,j>>1),1.3)*8+dist18(i,j)*5),night:1}};
const ZN=['Centro','Playa Neón','Barrio Verde','Campo'],zoneAt=(i,j)=>{const a=Math.floor(i/28),b=Math.floor(j/28);if(a===0&&b===0)return 1;const r=hsx(a*1.7,b*2.3+9);return r<.2?3:r<.45?2:r<.7?0:1};
/* texturas pixel-art estilo bloques (generadas, libres) */
const PX=16,ptex={};function pixTex(kind){if(ptex[kind])return ptex[kind];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=(a,b)=>a+Math.random()*(b-a);
 const P={brick:['#9c4a3a','#b5593f','#86402f'],stone:['#7d7d7d','#8f8f8f','#6a6a6a'],planks:['#a07a45','#b88c52','#8a6638'],vice:['#f5b8c8','#fbd0dc','#ecaabb'],teal:['#8fe0d8','#a6ece4','#7ccfc6'],sand:['#e0c48a','#ebd29c','#d2b479'],stucco:['#d98c4a','#e69d5c','#c87c3e']}[kind];
 for(let i=0;i<256;i+=PX)for(let j=0;j<256;j+=PX){x.fillStyle=P[Math.floor(r(0,3))];x.fillRect(i,j,PX,PX)}
 x.fillStyle='rgba(0,0,0,.25)';if(kind==='brick')for(let j=0;j<256;j+=32){x.fillRect(0,j,256,3);for(let i=(j/32%2)*32;i<256;i+=64)x.fillRect(i,j,3,32)}
 if(kind==='planks')for(let j=0;j<256;j+=32)x.fillRect(0,j,256,3);if(kind==='stone')for(let n=0;n<60;n++)x.fillRect(Math.floor(r(0,16))*PX,Math.floor(r(0,16))*PX,PX,3);
 for(const a of WX){x.fillStyle='#1a2230';x.fillRect(a,50,68,150);x.fillStyle='#3a5878';x.fillRect(a+4,54,60,140);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(a+4,54,16,16);x.fillStyle=P[2];x.fillRect(a+30,54,6,140)}
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.encoding=THREE.sRGBEncoding;return ptex[kind]=t}
const _wallMap=variants[0].map;
const _baseH=baseH;let TH=THEMES.leonida,THK='leonida';
const skyU2={sd:skyU.sd,nt:skyU.nt,cH:{value:new THREE.Vector3(1,.42,.5)},cM:{value:new THREE.Vector3(.5,.13,.6)},cT:{value:new THREE.Vector3(.05,.03,.2)}};
sky.material=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU2,
 vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 sd,cH,cM,cT;uniform float nt;float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 void main(){float h=clamp(v.y,0.,1.);vec3 hor=mix(cH,vec3(.05,.04,.14),nt),mid=mix(cM,vec3(.03,.02,.1),nt),top=mix(cT,vec3(.005,.005,.03),nt);
 vec3 c=mix(hor,mid,smoothstep(0.,.25,h));c=mix(c,top,smoothstep(.2,.85,h));float s=max(dot(v,sd),0.);c+=(vec3(1.,.7,.35)*pow(s,20.)*.9+vec3(1.,.95,.8)*pow(s,500.)*4.)*(1.-nt);
 c+=vec3(step(.9975,hh(floor(v*220.)))*nt*step(0.,v.y));if(v.y<0.)c=hor*.55;gl_FragColor=vec4(c,1.);}`});
function applyTheme(k){const t=THEMES[k]||THEMES.leonida;TH=t;THK=k;SAVE.theme=k;
 t.pal.forEach((c,i)=>pal[i].set(c));
 const bh=t.h?function(i,j){if(isRoad(i,j)||isPark(i,j))return 0;if(isGold(i,j))return MAXH;return Math.min(MAXH-1,Math.max(0,t.h(i,j)))}:_baseH;
 baseH=k==='bloques'?bh:function(i,j){let h=bh(i,j);if(h<=0||h>=MAXH)return h;const z=zoneAt(i,j);if(z===0)h=Math.min(MAXH-1,Math.max(h,5+Math.floor(hsx(i,j)*8)));else if(z===2)h=Math.min(h,3);else if(z===3)h=hsx(i*3,j*7)<.1?1:0;else h=Math.min(h,7);return h};
 skyU2.cH.value.set(...t.hor);skyU2.cM.value.set(...t.mid);skyU2.cT.value.set(...t.top);
 gmat.color.setRGB(...t.gr);variants.forEach((v,i)=>{v.map=t.tex?pixTex(t.tex[i]):_wallMap;v.needsUpdate=true});variants[0].emissive.set(t.w0);variants[1].emissive.set(t.w1);
 for(const tr of trees)tr.children[1].material.color.setHex(t.leaf);
 nightT=t.night;modH.clear();treeGone.clear();for(let i=0;i<32;i++)crat[i].set(0,0,0,0);rebuild(cellOf(hero.x),cellOf(hero.z));saveNow()}
/* ---------- estado de juego ---------- */
let gmode='libre',viewMode=0,weapon=0,firing=false,kills=0,menuOpen=false,shopOpen=false,talkOpen=false;
const bt={on:false,en:100,auto:false,v:0};let btK=1;
const btCap=()=>100+SAVE.bt*35,nitCap=()=>100+SAVE.nitro*35;
const TY=[{n:'Compacto',max:36,acc:22,tr:1.9,col:0x2060d0,p:0},{n:'Deportivo',max:50,acc:32,tr:2.1,col:0xe0c020,p:5000},{n:'Súper',max:64,acc:42,tr:2.2,col:0xd02020,p:25000},{n:'Hiper',max:82,acc:56,tr:2.3,col:0x151515,p:100000}];
hero.h.g.rotation.order='YXZ';
/* ---------- post-proceso: bullet-time y nitro ---------- */
const xp=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},bt:{value:0},nit:{value:0},t:{value:0},psy:{value:0},pt:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float bt,nit,t,psy,pt;
 void main(){vec2 d=u-.5;vec2 uu=u;if(psy>.01){float r=length(d);uu+=d*sin(r*24.-pt*2.5)*.025*psy+vec2(sin(u.y*14.+pt),cos(u.x*14.+pt*1.3))*.008*psy;}
 vec3 c=texture2D(tDiffuse,uu).rgb;
 if(psy>.01){c.r=texture2D(tDiffuse,uu+d*.02*psy).r;c.b=texture2D(tDiffuse,uu-d*.02*psy).b;float a=pt*.6,cs=cos(a),sn=sin(a);vec3 k=vec3(.57735);c=c*cs+cross(k,c)*sn+k*dot(k,c)*(1.-cs);c=mix(c,c.gbr,psy*.35*(.5+.5*sin(pt*.7)));c*=1.+psy*.4;float kal=abs(sin(atan(d.y,d.x)*6.+pt))*smoothstep(.1,.6,length(d));c+=vec3(.25,.1,.35)*kal*psy*.6;}
 c=c*1.35+vec3(.025);
 if(nit>.01){vec3 a=vec3(0.);for(int i=0;i<8;i++){a+=texture2D(tDiffuse,u-d*nit*.07*float(i)/8.).rgb;}c=mix(c,a/8.,min(1.,nit*1.2));float r=length(d);float ang=atan(d.y,d.x);float ln=step(.86,fract(sin(floor(ang*60.)+floor(t*20.))*437.5))*smoothstep(.25,.7,r)*nit*.35;c+=vec3(ln);}
 if(bt>.01){float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*vec3(.75,.9,1.2),bt*.7);c*=1.-bt*dot(d,d)*1.6;}
 gl_FragColor=vec4(c,1.);}`});
if(SAFE)R.toneMappingExposure=1.55;
if(typeof comp!=='undefined'&&comp.passes.indexOf(fin)>=0)comp.insertPass(xp,comp.passes.indexOf(fin));
/* ---------- armas, bullet time, salto ---------- */
const shots=[],shotG=new THREE.BoxGeometry(.07,.07,1.1),shotM=new THREE.MeshBasicMaterial({color:0xfff0a0});
function fireShot(ox,oy,oz,dx,dy,dz,dmg,spd=95){const m=new THREE.Mesh(shotG,shotM);m.position.set(ox,oy,oz);m.lookAt(ox+dx,oy+dy,oz+dz);scene.add(m);shots.push({m,v:new THREE.Vector3(dx,dy,dz).normalize().multiplyScalar(spd),dmg,life:1.6})}
function updShots(dt){for(let n=shots.length-1;n>=0;n--){const s=shots[n],p=s.m.position;s.life-=dt;p.addScaledVector(s.v,dt);let dead=s.life<=0;
  if(!dead)for(const f of foes){if(f.dead)continue;const fy=f.y||0,top=f.t==='wither'?14:f.t==='dragon'?10:f.t==='heli'?5:3;if(Math.hypot(f.x-p.x,f.z-p.z)<(f.rad||1)+.7&&p.y>fy-.8&&p.y<fy+top){hurt(f,s.dmg);for(let i=0;i<5;i++)fire(p.x,p.y,p.z,rn(-3,3),rn(-1,4),rn(-3,3),.3,.5,3);dead=true;break}}
  if(!dead)for(let k=npcs.length-1;k>=0;k--){const q=npcs[k];if(q.dead)continue;if(Math.hypot(q.x-p.x,q.z-p.z)<.8&&p.y<2.2&&p.y>0){q.hp-=s.dmg;q.panic=5;q.fx=hero.x;q.fz=hero.z;heat+=2;if(q.hp<=0)gib(q,p.x,p.y,p.z,2,k);dead=true;break}}
  if(!dead&&(p.y<.08||p.y<topAt(p.x,p.z))){for(let i=0;i<4;i++)fire(p.x,Math.max(p.y,.1),p.z,rn(-2,2),rn(0,3),rn(-2,2),.25,.4,3);dead=true}
  if(dead){scene.remove(s.m);shots.splice(n,1)}}}
function nearFoeAim(r,cone){const d=aimDir();let b=null,bs=-1;for(const f of foes){const dx=f.x-hero.x,dz=f.z-hero.z,l=Math.hypot(dx,dz);if(l>r)continue;const dot=(dx*d.x+dz*d.z)/(l||1)/Math.max(.01,Math.hypot(d.x,d.z));if(viewMode>=2||dot>cone){const sc=viewMode>=2?-l:dot;if(sc>bs){bs=sc;b=f}}}return b}
const _shootPlayer=shootPlayer;
shootPlayer=function(){
 if(gmode==='bloques'){breakBlock();return}
 if(weapon===0){if(hero.cd>0)return;const n0=projs.length;_shootPlayer();if(projs.length>n0)projs[projs.length-1].r+=SAVE.rock*1.5;return}
 if(hero.cd>0)return;hero.cd=weapon===1?.16:.075;recoil=.6;const d=aimDir(),t=nearFoeAim(60,.9);
 let dx=d.x,dy=d.y,dz=d.z;if(t){dx=t.x-hero.x;dy=(t.y||0)+1.1-(hero.y+1.4);dz=t.z-hero.z}else if(viewMode>=2){dx=Math.sin(hero.rot);dz=Math.cos(hero.rot);dy=0}
 const sp=weapon===2?.05:.015,side=(shots.length%2?1:-1)*.25,r=Math.hypot(dx,dz)||1;
 fireShot(hero.x+dz/r*side,hero.y+1.35,hero.z-dx/r*side,dx+rn(-sp,sp)*r,dy+rn(-sp,sp)*r,dz+rn(-sp,sp)*r,weapon===1?26:13);
 for(const q of npcs)if(Math.hypot(q.x-hero.x,q.z-hero.z)<16&&!q.dead){q.panic=Math.max(q.panic,3);q.fx=hero.x;q.fz=hero.z}};
const _spawnAtAim=spawnAtAim;spawnAtAim=function(){if(gmode==='bloques'){placeBlock();return}_spawnAtAim()};
function toggleBT(){if(bt.on){bt.on=false;bt.auto=false}else if(bt.en>6){bt.on=true;bt.auto=false;say('◉ BULLET TIME',1)}}
function dive(){if(veh||hero.dive||!hero.on)return;const f=[-Math.sin(yaw),-Math.cos(yaw)],r=[Math.cos(yaw),-Math.sin(yaw)],ix=(keys.d?1:0)-(keys.a?1:0)+joy.x,iz=(keys.w?1:0)-(keys.s?1:0)-joy.z;
 let dx=f[0]*iz+r[0]*ix,dz=f[1]*iz+r[1]*ix;if(Math.hypot(dx,dz)<.1){dx=f[0];dz=f[1]}const l=Math.hypot(dx,dz);dx/=l;dz/=l;hero.dive={t:0,dur:1,dx,dz,sh:0};hero.vy=6.5;hero.on=false;hero.rot=Math.atan2(dx,dz);if(!bt.on&&bt.en>5){bt.on=true;bt.auto=true}}
const _updHero=updHero;
updHero=function(dt){
 if(viewMode===2){yaw=.785;pitch=-.05}else if(viewMode===3){yaw=0;pitch=-.05}
 const k=bt.on&&!cut?2.3:1,dd=dt*k;_updHero(dd);
 const g=hero.h.g,D=hero.dive;
 if(D){D.t+=dd;moveBody(hero,D.dx,D.dz,11*(1-D.t/D.dur*.55),dd);const s=Math.sin(Math.min(1,D.t/D.dur)*Math.PI);g.rotation.x=1.45*s;g.position.set(hero.x,hero.y+.55*s,hero.z);
  D.sh-=dd;if(D.sh<=0){D.sh=.11;const f=nearFoeAim(60,-1)||nearestFoe(60);let dx=D.dx,dz=D.dz,dy=0;if(f){dx=f.x-hero.x;dz=f.z-hero.z;dy=((f.y||0)+1.1-(hero.y+1))}fireShot(hero.x,hero.y+1,hero.z,dx,dy,dz,26)}
  if(D.t>=D.dur||(hero.on&&D.t>.3)){hero.dive=null;if(bt.auto){bt.on=false;bt.auto=false}}}
 else if(Math.abs(g.rotation.x)>.01)g.rotation.x*=.7;else g.rotation.x=0};
const _killFoe=killFoe;killFoe=function(f){if(f.dead)return;kills++;bt.en=Math.min(btCap(),bt.en+8);if(bt.on&&!cut&&cutCD<=0&&Math.random()<.6)cut={x:f.x,y:f.y||1,z:f.z,t:0,dur:1.8,type:1,a:rn(0,6.28)};_killFoe(f)};
/* ---------- conducción tipo carreras (nitro, drift) ---------- */
const wrapA2=a=>Math.atan2(Math.sin(a),Math.cos(a));
updVeh=function(dt,auto){const v=veh,ty=TY[v.ty||0];
 if(v.vx===undefined){v.vx=Math.sin(v.rot)*(v.sp||0);v.vz=Math.cos(v.rot)*(v.sp||0);v.nit=nitCap();v.dacc=0;v.nitOn=false}
 let th=0,st=0;
 if(!auto){th=(keys.w?1:0)-(keys.s?1:0)-joy.z;st=(keys.a?1:0)-(keys.d?1:0)-joy.x}
 else{v.tT-=dt;if(!v.tt||v.tT<=0||Math.hypot(v.tt[0]-v.x,v.tt[1]-v.z)<8){const f=nearestFoe(120),p=npcs.length?npcs[ri2(0,npcs.length-1)]:null;v.tt=f?[f.x,f.z]:p?[p.x,p.z]:[v.x+rn(-90,90),v.z+rn(-90,90)];v.tT=rn(4,7)}
  const want=Math.atan2(v.tt[0]-v.x,v.tt[1]-v.z),diff=wrapA2(want-v.rot);th=1;st=Math.max(-1,Math.min(1,diff*2));const vl0=Math.hypot(v.vx,v.vz);if(vl0<2)v.stuck+=dt;else v.stuck=0;if(v.stuck>1){th=-1;st=-st;if(v.stuck>2.4)v.stuck=0}}
 const hb=!auto&&keys.space,nit=(!auto&&keys.shift&&v.nit>2&&th>0)||(auto&&th>0&&v.nit>30&&Math.random()<.01+(v.nitOn?.9:0));v.nitOn=nit;
 const fx0=Math.sin(v.rot),fz0=Math.cos(v.rot),rx0=Math.cos(v.rot),rz0=-Math.sin(v.rot);
 let sp=v.vx*fx0+v.vz*fz0,lat=v.vx*rx0+v.vz*rz0;
 const mx=ty.max*(nit?1.35:1)*(auto?.8:1),acc=ty.acc*(nit?2.2:1);
 if(th>0)sp+=acc*th*dt*Math.max(.05,1-Math.max(0,sp)/(mx*1.05))*1.7;else if(th<0){if(sp>1)sp-=42*dt;else sp+=th*acc*.5*dt}else sp*=1-.35*dt;
 if(hb&&Math.abs(sp)>1)sp*=1-1.1*dt;sp=Math.max(-12,Math.min(mx,sp));
 const spd=Math.abs(sp),turn=ty.tr*(1-.45*Math.min(1,spd/60))*(hb?1.7:1);
 v.rot+=st*dt*turn*Math.min(1,spd/7)*(sp<0?-1:1);
 const vx0=fx0*sp+rx0*lat,vz0=fz0*sp+rz0*lat,fx=Math.sin(v.rot),fz=Math.cos(v.rot),rx=Math.cos(v.rot),rz=-Math.sin(v.rot);
 const sp2=vx0*fx+vz0*fz;let lat2=vx0*rx+vz0*rz;const grip=hb&&spd>8?1.0:(Math.abs(st)>.6&&spd>34?3.2:8);lat2*=Math.max(0,1-grip*dt);
 v.vx=fx*sp2+rx*lat2;v.vz=fz*sp2+rz*lat2;v.sp=sp2;v.lat=lat2;
 const vl=Math.hypot(v.vx,v.vz)||.001,ux=v.vx/vl,uz=v.vz/vl,nx=v.x+v.vx*dt,nz=v.z+v.vz*dt,px=nx+ux*2.6,pz=nz+uz*2.6;
 if(vl>.5&&(topAt(px,pz)>.6||topAt(px+rx,pz+rz)>.6||topAt(px-rx,pz-rz)>.6)){const s=vl;if(s>7){carve(px,1.2,pz,3+s*.12);v.hp-=s*1.1;shake=Math.min(2,shake+s*.04);for(let i=0;i<12;i++)fire(px,1,pz,rn(-6,6),rn(1,6),rn(-6,6),.6,.6,3);if(s>16){boom(px,1.5,pz,2+s*.12,'f');trig(px,2,pz,s);score+=300}}v.vx*=-.25;v.vz*=-.25}
 else{v.x=nx;v.z=nz}
 if(nit){v.nit-=26*dt;for(let q=0;q<3;q++){const ex=v.x-fx*2.3+rx*(q-1)*.4,ez=v.z-fz*2.3+rz*(q-1)*.4;fire(ex,.6,ez,-fx*8+rn(-1,1),rn(-.5,1),-fz*8+rn(-1,1),.3,1.2,2)}}else v.nit=Math.min(nitCap(),v.nit+9*dt);
 if(Math.abs(lat2)>3.5&&spd>10){for(const sd of[-.9,.9])if(Math.random()<.8)smoke(v.x-fx*1.6+rx*sd,.4,v.z-fz*1.6+rz*sd,rn(-.5,.5),rn(.3,1),rn(-.5,.5),1.2,1.6);if(!auto){v.dacc+=Math.abs(lat2)*dt;if(v.dacc>40){const m=Math.floor(v.dacc*8);v.dacc=0;score+=m;say('DRIFT +$'+m,.8)}}}
 for(const c of cars){if(c.dead)continue;if(Math.hypot(c.x-v.x,c.z-v.z)<3.4){wreck(c,v.x,1,v.z,3);v.vx*=.75;v.vz*=.75;v.hp-=12;trig(c.x,2,c.z,9);heat+=6;score+=400}}
 for(let n=npcs.length-1;n>=0;n--){const p=npcs[n];if(Math.hypot(p.x-v.x,p.z-v.z)<2)gib(p,v.x,.5,v.z,3,n)}
 for(const f of foes){if(f.dead||f.t==='wither'||f.t==='dragon'||f.t==='heli')continue;if(Math.hypot(f.x-v.x,f.z-v.z)<(f.rad||1)+2.2&&vl>6){hurt(f,80);v.vx*=.8;v.vz*=.8;v.hp-=8}}
 v.g.position.set(v.x,0,v.z);v.g.rotation.y=v.rot;v.g.rotation.z=-st*.07*Math.min(1,spd/30)-lat2*.004;
 if(v.hp<45&&Math.random()<.6)smoke(v.x+fx*1.5,1.2,v.z+fz*1.5,0,2,0,2,3);if(v.hp<22)fire(v.x+fx*1.5,1,v.z+fz*1.5,rn(-.5,.5),rn(2,5),rn(-.5,.5),.6,2);
 if(v.hp<=0){boom(v.x,1.5,v.z,8,'f');wreckObj(v.g,v.x,v.z,v.vx,v.vz);veh=null;hero.x=v.x;hero.z=v.z;hero.y=0;hero.vy=12;hero.h.g.visible=true;carT=time+5;say('¡COCHE DESTRUIDO!',1.5)}};
function ownCar(x,z,rot,ty){const c=makeCar(TY[ty].col,false);scene.add(c.g);c.g.position.set(x,0,z);c.g.rotation.y=rot;if(veh)exitCar();veh={g:c.g,x,z,rot,sp:0,hp:100,tt:null,tT:0,stuck:0,ty};hero.x=x;hero.z=z}
const _enterCar=enterCar;enterCar=function(c){_enterCar(c);if(veh&&station===0){acInit();station=1;say('📻 '+STN[1][0],1.6)}if(veh)veh.ty=0;for(const p of npcs){if(p.dead)continue;const d=Math.hypot(p.x-c.x,p.z-c.z);if(d<25){mem(p,'robo de coche');if(Math.random()<.4&&p.st!=='call'){p.st='call';p.stT=3;npcSay(p,'¡Le robaron el coche a alguien!',3)}}}};
/* ---------- cámaras ---------- */
const _updCam=updCam;let camAngS=0,tvT=0,tvK=0,lastHX=0,lastHZ=0;
updCam=function(dt,raw){
 if(cut||isAuto()){cam.rotation.z=0;return _updCam(dt,raw)}
 $('crash').style.display='none';
 const o=hero,V=veh,sp=V?Math.hypot(V.vx||0,V.vz||0):0,mvX=o.x-lastHX,mvZ=o.z-lastHZ,moving=Math.hypot(mvX,mvZ)>dt*.5;lastHX=o.x;lastHZ=o.z;
 const k=1-Math.exp(-dt*6);wpn.visible=false;let roll=0,fov=72;
 if(viewMode===2||viewMode===3){const lead=V?.3:.1,tx=(V?V.x:o.x)+(V?V.vx*lead:0),tz=(V?V.z:o.z)+(V?V.vz*lead:0),zoom=1+Math.min(.6,sp*.012);
  camTarget.x+=(tx-camTarget.x)*k;camTarget.z+=(tz-camTarget.z)*k;camTarget.y=0;
  if(viewMode===2){camPos.set(camTarget.x+48*zoom,48*zoom,camTarget.z+48*zoom);fov=20}else{camPos.set(camTarget.x,80*zoom,camTarget.z+.01);fov=30}
  cam.position.copy(camPos);cam.lookAt(camTarget)}
 else if(V){const ang=V.rot,vang=Math.atan2(V.vx,V.vz),tgtA=sp>6?ang+wrapA2(vang-ang)*.35:ang;camAngS+=wrapA2(tgtA-camAngS)*Math.min(1,dt*4);
  const fx=Math.sin(ang),fz=Math.cos(ang),rx=Math.cos(ang),rz=-Math.sin(ang),lat=V.lat||0;fov=68+Math.min(22,sp*.28)+(V.nitOn?12:0);
  if(viewMode===1){cam.position.set(V.x+fx*.9,1.5,V.z+fz*.9);cam.lookAt(V.x+fx*20+rx*lat*.1,1.3,V.z+fz*20+rz*lat*.1);fov+=6}
  else if(viewMode===4){tvT-=dt;if(tvT<=0){tvT=rn(3,5);tvK=(tvK+1)%4}
   const dp=tvK===0?V3(V.x+rx*7+fx*sp*.12,1.6,V.z+rz*7+fz*sp*.12):tvK===1?V3(V.x+fx*(10+sp*.15),.9,V.z+fz*(10+sp*.15)):tvK===2?V3(V.x-fx*10,18,V.z-fz*10):V3(V.x+fx*2.4,.7,V.z+fz*2.4);
   camPos.lerp(dp,Math.min(1,dt*(tvK===3?30:5)));cam.position.copy(camPos);cam.lookAt(tvK===3?V3(V.x+fx*30,1.2,V.z+fz*30):V3(V.x,1.2,V.z));fov=tvK===3?85:60}
  else{const back=7.5+Math.min(6,sp*.07)+(V.nitOn?2:0),h=2.8+Math.min(1.2,sp*.012),bx=Math.sin(camAngS),bz=Math.cos(camAngS),des=V3(V.x-bx*back+rx*lat*.12,h,V.z-bz*back+rz*lat*.12);
   camPos.lerp(des,1-Math.exp(-dt*5));cam.position.copy(camPos);cam.lookAt(V.x+fx*6,1.2,V.z+fz*6);roll=-lat*.004}
  if(sp>45||V.nitOn){const s=(V.nitOn?.05:.02)*Math.min(1,sp/50);cam.position.x+=rn(-s,s);cam.position.y+=rn(-s,s)}}
 else if(viewMode===1){const head=V3(o.x,o.y+1.65,o.z);cam.position.copy(head);cam.rotation.set(pitch,yaw,0);wpn.visible=true;fov=76+(keys.shift&&moving?6:0)}
 else if(viewMode===4){tvT-=dt;if(tvT<=0){tvT=rn(3,5);tvK=(tvK+1)%3}const a=time*.35,dp=tvK===0?V3(o.x+Math.cos(a)*8,1.2,o.z+Math.sin(a)*8):tvK===1?V3(o.x+Math.sin(o.rot)*7,.9,o.z+Math.cos(o.rot)*7):V3(o.x+9,14,o.z+9);
  camPos.lerp(dp,Math.min(1,dt*3));cam.position.copy(camPos);cam.lookAt(o.x,o.y+1.4,o.z);fov=62}
 else{const head=V3(o.x,o.y+1.65,o.z),dv=o.dive,piv=head.clone().add(V3(Math.cos(yaw)*.7,0,-Math.sin(yaw)*.7)),f=aimDir(),want=dv?3.2:bt.on?4.2:5.2;let dist=want;
  for(let t=.5;t<=want;t+=.4){const p=piv.clone().addScaledVector(f,-t);if(p.y<.4||p.y<topAt(p.x,p.z)+.2){dist=Math.max(.8,t-.5);break}}
  camPos.lerp(piv.clone().addScaledVector(f,-dist),1-Math.exp(-dt*18));cam.position.copy(camPos);cam.position.y+=moving?Math.sin(time*10)*.035:0;cam.rotation.set(pitch,yaw,0);
  fov=72+(keys.shift&&moving?8:0)+(dv?14:0)-(bt.on?6:0);if(dv)roll=Math.sin(Math.min(1,dv.t/dv.dur)*Math.PI)*.2}
 if(viewMode!==1||V){if(roll)cam.rotateZ(roll)}
 cam.fov+=(fov-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix();recoil=Math.max(0,recoil-dt*6);wpn.position.z=-.65+recoil*.18;
 if(shake>0){cam.position.x+=rn(-1,1)*shake*.35;cam.position.y+=rn(-1,1)*shake*.35;shake*=.9}};
/* ---------- dinero: balizas, misiones, carreras ---------- */
let raceRank=null,sto=null,ev=null,evT=60,callQ=[],callT=0,keepScore=score,wasAuto=true;
let mis=null,race=null,wave=0,waveWait=0,beaconT=0,heistKeep=0;const beacons=[],BEAM=new THREE.CylinderGeometry(1.3,1.3,90,14,1,true),bmat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const BCOL={psy:0xb040ff,portal:0xb040ff,delivery:0x30ff60,race:0xffa020,heist:0xff3030,target:0x40a0ff};
const mkBeam=c=>{const m=new THREE.Mesh(BEAM,bmat(c));m.position.y=45;const g=new THREE.Group();g.add(m);const r=new THREE.Mesh(new THREE.TorusGeometry(2.4,.2,8,24),new THREE.MeshBasicMaterial({color:c}));r.rotation.x=Math.PI/2;r.position.y=.4;g.add(r);scene.add(g);return g};
function beaconSpot(){for(let i=0;i<30;i++){const x=roadC(hero.x+rn(-100,100)),z=hero.z+rn(-100,100),d=Math.hypot(x-hero.x,z-hero.z);if(d>40&&topAt(x,z)===0)return[x,z]}return null}
function updBeacons(dt){const want=!trip&&(gmode==='libre'||gmode==='caos')&&!mis&&!race&&!(sto&&sto.t==='race');
 if(!want){for(const b of beacons)scene.remove(b.g);beacons.length=0;return}
 for(const t of['delivery','race','heist']){let b=beacons.find(q=>q.t===t);if(b&&Math.hypot(b.x-hero.x,b.z-hero.z)>150){scene.remove(b.g);beacons.splice(beacons.indexOf(b),1);b=null}
  if(!b){const s=beaconSpot();if(s){const g=mkBeam(BCOL[t]);g.position.set(s[0],0,s[1]);beacons.push({t,x:s[0],z:s[1],g})}}}
 for(const b of beacons){b.g.rotation.y+=dt;if(Math.hypot(b.x-hero.x,b.z-hero.z)<4.5){startMission(b.t,b);break}}}
function endMission(silent){if(mis&&mis.g)scene.remove(mis.g);mis=null;if(race){endRace()}}
function startMission(t,b){if(t==='store'||t==='bank'){if(b){scene.remove(b.g);beacons.splice(beacons.indexOf(b),1)}startRob(t,b);return}if(b){scene.remove(b.g);beacons.splice(beacons.indexOf(b),1)}
 if(t==='race'){startRace();return}
 if(t==='portal'){startTrip(5000);return}
 if(t==='delivery'){const x0=hero.x,z0=hero.z;let bx=roadC(x0+rn(-220,220)),bz=roadC(z0+rn(-220,220));let d=Math.hypot(bx-x0,bz-z0);if(d<120){bx=roadC(x0+(Math.random()<.5?-1:1)*180);bz=roadC(z0+(Math.random()<.5?-1:1)*108);d=Math.hypot(bx-x0,bz-z0)}
  const g=mkBeam(BCOL.target);g.position.set(bx,0,bz);mis={t:'delivery',x:bx,z:bz,g,tl:d/9+25,d0:d};say('📦 ENTREGA: lleva el paquete al punto azul',3)}
 else if(t==='heist'){mis={t:'heist',x:hero.x,z:hero.z,hold:0};heat=Math.max(heat,30);say('💰 ATRACO: quédate 8 s en la zona',3)}}
function failMission(m){say(m,2.5);endMission()}
function updMission(dt){if(!mis)return;
 if(mis.t==='delivery'){mis.tl-=dt;const d=Math.hypot(mis.x-hero.x,mis.z-hero.z);if(d<6){const pay=Math.round(800+mis.d0*14+mis.tl*30);score+=pay;say('✔ ENTREGA COMPLETADA +$'+pay.toLocaleString(),3);endMission()}else if(mis.tl<=0)failMission('✘ Tiempo agotado')}
 else if(mis.t==='heist'){const d=Math.hypot(mis.x-hero.x,mis.z-hero.z);if(d>14)failMission('✘ Te alejaste del atraco');else{mis.hold+=dt;heat+=dt*2;if(mis.hold>=8){const pay=4000+Math.round(heat*20);score+=pay;heat+=25;say('✔ ATRACO +$'+pay.toLocaleString()+' · ¡HUYE!',3);endMission()}}}}
/* carrera */
const rcRing=[new THREE.Mesh(new THREE.TorusGeometry(5.5,.4,8,28),new THREE.MeshBasicMaterial({color:0xffa020})),new THREE.Mesh(new THREE.TorusGeometry(5.5,.3,8,28),new THREE.MeshBasicMaterial({color:0xffffff}))];rcRing.forEach(r=>{r.visible=false;scene.add(r)});
function posAt(pts,s){let rem=s;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b.x-a.x,b.z-a.z);if(rem<=l||i===pts.length-2){const k=Math.min(1,rem/l);return{x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l,end:rem>l}}rem-=l}return null}
function startRace(){if(race)endRace();const sx=roadC(hero.x),sz=roadC(hero.z),pts=[{x:sx,z:sz}];let cx=sx,cz=sz,ax=Math.random()<.5?0:1;
 for(let n=0;n<8;n++){const d=36*ri2(2,4)*(Math.random()<.5?-1:1);if(ax===0)cx+=d;else cz+=d;pts.push({x:cx,z:cz});ax=1-ax}
 let L=0;for(let i=0;i<pts.length-1;i++)L+=Math.hypot(pts[i+1].x-pts[i].x,pts[i+1].z-pts[i].z);
 const dx0=pts[1].x-sx,dz0=pts[1].z-sz,rot=Math.atan2(dx0,dz0);ownCar(sx,sz,rot,SAVE.car);
 const lvl=Math.min(3,Math.floor(SAVE.car)),rivals=[];for(let i=0;i<3;i++){const c=makeCar(CC[ri2(0,7)]);scene.add(c.g);const sp=rn(24,30)+lvl*3+i;rivals.push({g:c.g,sp,off:(i%2?1:-1)*(1.8+i*.3),T:3+L/sp})}
 race={pts,idx:1,t:-3.5,L,rivals,last:99,penalty:0};say('🏁 CARRERA: pasa por todos los aros',3)}
function endRace(){if(!race)return;for(const r of race.rivals)scene.remove(r.g);rcRing.forEach(r=>r.visible=false);race=null}
function updRace(dt){if(!race)return;const R2=race;R2.t+=dt;
 if(R2.t<0){if(veh){veh.vx=veh.vz=0;veh.sp=0}const n=Math.ceil(-R2.t);if(n!==R2.last&&n<=3){R2.last=n;say(String(n),.9)}}else if(R2.last!==0){R2.last=0;say('¡YA!',1)}
 for(const r of R2.rivals){const p=posAt(R2.pts,Math.max(0,R2.t)*r.sp);if(p){r.g.position.set(p.x-p.dz*r.off,0,p.z+p.dx*r.off);r.g.rotation.y=Math.atan2(p.dx,p.dz)}}
 const cp=R2.pts[R2.idx];if(cp){rcRing[0].visible=true;rcRing[0].position.set(cp.x,5.5,cp.z);const a=R2.pts[R2.idx-1];rcRing[0].rotation.y=Math.atan2(cp.z-a.z,cp.x-a.x)*0+((cp.x-a.x)?Math.PI/2:0);
  const nx=R2.pts[R2.idx+1];if(nx){rcRing[1].visible=true;rcRing[1].position.set(nx.x,5.5,nx.z);rcRing[1].rotation.y=(nx.x-cp.x)?Math.PI/2:0}else rcRing[1].visible=false;
  if(Math.hypot(cp.x-hero.x,cp.z-hero.z)<10){R2.idx++;score+=200;if(R2.idx>=R2.pts.length){const tp=R2.t,rank=1+R2.rivals.filter(r=>r.T<tp).length,pay=[8000,4000,2000,500][rank-1];score+=pay;raceRank=rank;say(`🏁 ${rank}º LUGAR · +$${pay.toLocaleString()}`,4);endRace();if(gmode==='carreras')later(6,()=>{if(gmode==='carreras'&&!race)startRace()});return}}}
 if(R2.t>200){failMission('✘ Carrera abandonada');if(gmode==='carreras')later(4,startRace)}}
/* oleadas (tiroteo) */
function nextWave(){wave++;const n=Math.ceil((2+wave)/2);say('☠ OLEADA '+wave,2);for(let i=0;i<n;i++){const a=rn(0,6.28);spawn('zombie',hero.x+Math.cos(a)*45,hero.z+Math.sin(a)*45)}if(wave%3===0)for(let i=0;i<3;i++){const a=rn(0,6.28);spawn('creeper',hero.x+Math.cos(a)*50,hero.z+Math.sin(a)*50)}if(wave%5===0){spawn('heli',hero.x,hero.z)}}
function updWaves(dt){if(gmode!=='tiroteo')return;if(foes.length===0){waveWait-=dt;if(waveWait<=0&&wave>0){const pay=1000*wave;score+=pay;bt.en=btCap();say('✔ OLEADA '+wave+' SUPERADA +$'+pay.toLocaleString(),2.5);waveWait=4;later(3,nextWave)}else if(wave===0)waveWait=0}else waveWait=2}
/* bloques */
function blockRay(){const d=aimDir(),o=cam.position.clone(),p=V3(0,0,0),pv=V3(0,0,0);for(let t=.6;t<32;t+=.2){p.copy(o).addScaledVector(d,t);const i=cellOf(p.x),j=cellOf(p.z),h=HH(i,j);if(p.y<0||(h>0&&p.y<h*LH))return{i,j,h,pi:cellOf(pv.x),pj:cellOf(pv.z)};pv.copy(p)}return null}
function breakBlock(){if(hero.cd>0)return;hero.cd=.18;const r=blockRay();if(!r||r.h<=0)return;modH.set(nk(r.i,r.j),r.h-1);removeBlock(r.i,r.j,r.h-1);const cc=cellColor(r.i,r.j);for(let q=0;q<5;q++)debris(r.i*C+3+rn(-2,2),(r.h-.5)*LH,r.j*C+3+rn(-2,2),cc,rn(.4,.9),rn(-4,4),rn(2,7),rn(-4,4));score+=10}
function placeBlock(){const r=blockRay();if(!r)return;const i=r.pi,j=r.pj,h=HH(i,j);if(h>=MAXH-1||(Math.abs(i*C+3-hero.x)<2.5&&Math.abs(j*C+3-hero.z)<2.5))return;modH.set(nk(i,j),h+1);rebuild(win.ci,win.cj)}
/* ---------- guerra de pandillas (territorio) ---------- */
function gangWar(){gangCD=170;const n0=foes.length;radio('Mika: Estás en territorio de una pandilla. ¡Defiéndete y tómalo!',4);const a=rn(0,6.28);spawn('zombie',hero.x+Math.cos(a)*30,hero.z+Math.sin(a)*30);
 for(let i=n0;i<foes.length;i++)foes[i].g.traverse(m=>{if(m.isMesh&&m.material&&m.material.color){m.material=m.material.clone();const h=m.material.color.getHex();if(h===0x5aa05a)m.material.color.setHex(0xd9a47e);else if(h===0x3a6bd0)m.material.color.setHex(0x1a8a2a);else if(h===0x2b3f9a)m.material.color.setHex(0x222222)}});
 ev={txt:'⚔ TERRITORIO',k0:kills,need:6,tl:100,pay:3500}}
/* ---------- radio del coche (música sintetizada) ---------- */
let AC=null,mst=null,station=0,stp=0,nxT=0;const STN=[['Radio apagada'],['Leonida FM · synthwave',104],['Calle 94 · trap',140],['Rock Bloque',132]];
function acInit(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();mst=AC.createGain();mst.gain.value=.16;mst.connect(AC.destination)}catch(e){AC=null}}
function tn(t,f,d,ty,v,f2){const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(mst);o.start(t);o.stop(t+d+.02)}
const mf=n=>440*Math.pow(2,(n-69)/12),ROOT=[45,41,43,48];
function playStep(t,st,k){const bar=(st>>4)&3,r=ROOT[bar],q=st&15,kick=()=>tn(t,150,.22,'sine',.9,40),snare=()=>{tn(t,220,.12,'triangle',.5);tn(t,5000,.08,'square',.12)},hat=v=>tn(t,9000,.03,'square',v);
 if(k===1){if(q%4===0)kick();if(q===4||q===12)snare();hat(.05);tn(t,mf(r-12),.2,'sawtooth',.35);tn(t,mf(r+24+[0,3,7,12][q%4]),.14,'square',.09);if(q===0)tn(t,mf(r+12),.9,'sawtooth',.12)}
 else if(k===2){if(q===0||q===7||q===10)kick();if(q===4||q===12)snare();hat(q%2?.04:.08);if(q===0||q===6||q===10)tn(t,mf(r-12),.4,'sine',.7);if(q%4===2)tn(t,mf(r+19+(bar%2)*3),.1,'triangle',.12)}
 else{if(q%4===0)kick();if(q===4||q===12)snare();if(q===0||q===6||q===8||q===14){tn(t,mf(r),.25,'sawtooth',.2);tn(t,mf(r+7),.25,'sawtooth',.18);tn(t,mf(r+12),.25,'sawtooth',.14)}hat(.05)}}
setInterval(()=>{if(!AC||station===0||!veh){nxT=0;return}if(AC.state==='suspended')AC.resume();if(nxT<AC.currentTime)nxT=AC.currentTime+.05;const spb=60/STN[station][1]/4;while(nxT<AC.currentTime+.25){playStep(nxT,stp++,station);nxT+=spb}},60);
function nextStation(){acInit();if(!AC)return;station=(station+1)%STN.length;say('📻 '+STN[station][0],1.4)}
/* ---------- radio / llamadas ---------- */
function radio(lines,gap=4.5){const a=Array.isArray(lines)?lines:[lines];speakTxt(a[0]);callQ.push(...a.map(l=>[l,gap]))}
function updCall(dt){if(callT>0){callT-=dt;if(callT<=0&&!callQ.length)callEl.style.display='none'}
 if(callT<=0&&callQ.length){const[l,g]=callQ.shift();const i=l.indexOf(':');callEl.innerHTML=(i>0&&i<16?`<b>📞 ${l.slice(0,i)}</b>${l.slice(i)}`:'📻 '+l).replace(/</g,m=>m);callEl.style.display='block';callT=g}}
function pickSpot(a,b){for(let i=0;i<40;i++){const r=rn(a,b),an=rn(0,6.28),x=roadC(hero.x+Math.cos(an)*r),z=roadC(hero.z+Math.sin(an)*r);if(topAt(x,z)<.5&&Math.hypot(x-hero.x,z-hero.z)>a*.6)return[x,z]}return[roadC(hero.x+a),roadC(hero.z)]}
function resetToStreet(){if(veh){scene.remove(veh.g);veh=null}clearEnts();cut=null;cutCD=3;heat=0;const x=roadC(hero.x),z=roadC(hero.z);hero.x=x;hero.z=z;hero.y=0;hero.vy=0;hero.on=true;hero.dive=null;hero.h.g.visible=true;hero.h.g.rotation.x=0;bt.on=false;bt.auto=false;idle=0;for(const p of projs)scene.remove(p.m);projs.length=0}
/* ---------- HISTORIA (capítulos con llamadas y objetivos) ---------- */
const STORY=[
 {n:'Cap. 1 · Recién llegado',steps:[
  {l:['Mika: ¡Despierta! Llegaste a Leonida sin un dólar y con deudas.','Mika: Ve al punto azul. Te presento a un tipo que paga bien.'],t:'goto',pay:500,tl:120},
  {l:['Mika: Necesitamos un coche. Roba el primero que veas (tecla E junto a un coche).'],t:'car',pay:800},
  {l:['Mika: Llévalo al desguace del punto azul antes de que llegue la poli.'],t:'goto',car:1,tl:90,pay:2500,heat:25}]},
 {n:'Cap. 2 · La deuda',steps:[
  {l:['Mika: El prestamista quiere $10.000. Hay un banco sin vigilancia en el punto rojo.'],t:'hold',pay:5000},
  {l:['Mika: ¡Sonó la alarma! Pierde a la policía como sea.'],t:'escape',pay:1500}]},
 {n:'Cap. 3 · Carrera ilegal',steps:[
  {l:['Dani: Soy Dani, piloto. Hay una carrera callejera esta noche. Si terminas, te presento al jefe.'],t:'race',pay:3000}]},
 {n:'Cap. 4 · Traición',steps:[
  {l:['Mika: El jefe nos vendió... ¡y soltó una plaga zombi! Elimina a 6.'],t:'kill',n:6,pay:4000},
  {l:['Mika: Ahora viene el cabecilla. ¡Es un Segador! Acaba con él.'],t:'boss',boss:'wither',pay:15000}]},
 {n:'Cap. 5 · El Velo',steps:[
  {l:['Entidad: Hiciste mucho ruido. Algo te llama.','Entidad: Busca el portal violeta.'],t:'portal',pay:5000},
  {l:['Dios: Aún no has visto todo. Otro portal.'],t:'portal',pay:15000},
  {l:['Entidad: Ya eres uno de nosotros. Vuelve cuando quieras.']}]},
 {n:'Cap. 6 · El gran golpe',steps:[
  {l:['Mika: Última cuenta: el cargamento del puerto. Ve al punto azul en coche.'],t:'goto',car:1,tl:100,pay:8000,heat:35},
  {l:['Dani: ¡Un helicóptero del jefe nos persigue! Derríbalo.'],t:'boss',boss:'heli',pay:25000},
  {l:['Mika: Lo logramos. Eres leyenda en Leonida. ¡Bienvenido a la ciudad del caos!']}]}];
SAVE.story=SAVE.story|0;
function stoBeam(c,x,z){if(sto.g)scene.remove(sto.g);sto.g=mkBeam(c);sto.g.position.set(x,0,z);sto.x=x;sto.z=z}
function stoStart(){if(!(gmode==='libre'||gmode==='caos')||SAVE.story>=STORY.length||sto)return;const ch=STORY[SAVE.story],s=ch.steps[SAVE.stepI||0];if(!s){SAVE.story++;SAVE.stepI=0;return stoStart()}
 sto={s,t:s.t,t0:time,hold:0,k0:kills,g:null,tl:s.tl||0};if(!SAVE.stepI)say('📖 '+ch.n,3);radio(s.l);
 if(s.heat)heat=Math.max(heat,s.heat);
 if(s.t==='goto'){const p=pickSpot(110,170);stoBeam(BCOL.target,p[0],p[1]);sto.tl=s.tl||120;sto.tl+=Math.hypot(p[0]-hero.x,p[1]-hero.z)/12}
 else if(s.t==='hold'){const p=pickSpot(90,140);stoBeam(BCOL.heist,p[0],p[1])}
 else if(s.t==='portal'){const p=pickSpot(100,150);stoBeam(BCOL.psy,p[0],p[1])}
 else if(s.t==='race'){raceRank=null;later(4,startRace)}
 else if(s.t==='kill'){for(let i=0;i<1;i++){const a=rn(0,6.28);spawn('zombie',hero.x+Math.cos(a)*40,hero.z+Math.sin(a)*40)}}
 else if(s.t==='boss'){const a=rn(0,6.28);spawn(s.boss,hero.x+Math.cos(a)*55,hero.z+Math.sin(a)*55);sto.k0=foes.filter(f=>f.t===s.boss).length}
 else if(s.t==='escape')heat=Math.max(heat,70)}
function stoEnd(ok){if(!sto)return;const s=sto.s;if(sto.g)scene.remove(sto.g);const t=sto.t;sto=null;
 if(ok){if(s.pay){score+=s.pay;say('✔ MISIÓN +$'+s.pay.toLocaleString(),3)}SAVE.stepI=(SAVE.stepI|0)+1;saveNow();later(4,stoStart)}
 else{say('✘ Misión fallida · reintentando',2.5);later(5,stoStart)}}
function updStory(dt){if(!sto){if(time>8&&!callQ.length&&callT<=0&&SAVE.story<STORY.length&&(gmode==='libre'||gmode==='caos'))stoStart();return}
 const s=sto.s,d=sto.x!==undefined?Math.hypot(sto.x-hero.x,sto.z-hero.z):0;
 if(!s.t){stoEnd(true);return}
 if(sto.g)sto.g.rotation.y+=dt;
 if(sto.t==='goto'){sto.tl-=dt;if(d<7&&(!s.car||veh))stoEnd(true);else if(sto.tl<=0)stoEnd(false)}
 else if(sto.t==='car'){if(veh)stoEnd(true)}
 else if(sto.t==='portal'){if(!sto.st){if(d<7){sto.st=1;if(sto.g){scene.remove(sto.g);sto.g=null}startTrip(0)}}else if(!trip)stoEnd(true)}
 else if(sto.t==='hold'){if(d<14){sto.hold+=dt;heat+=dt*3;if(sto.hold>=8){heat+=30;stoEnd(true)}}else sto.hold=Math.max(0,sto.hold-dt)}
 else if(sto.t==='escape'){if(time-sto.t0>10&&heat<4)stoEnd(true)}
 else if(sto.t==='race'){if(raceRank!==null)stoEnd(true);else if(!race&&time-sto.t0>8)stoEnd(false)}
 else if(sto.t==='kill'){if(kills-sto.k0>=s.n)stoEnd(true);else if(foes.length<2&&Math.random()<dt*.5){const a=rn(0,6.28);spawn('zombie',hero.x+Math.cos(a)*40,hero.z+Math.sin(a)*40)}}
 else if(sto.t==='boss'){if(time-sto.t0>3&&!foes.some(f=>f.t===s.boss&&!f.dead))stoEnd(true)}}
function stoText(){if(!sto||!sto.s.t)return'';const s=sto.s,m=Math.round(sto.x!==undefined?Math.hypot(sto.x-hero.x,sto.z-hero.z):0);
 return({goto:`📍 ${STORY[SAVE.story]?.n} · ve al punto (${m} m · ${Math.max(0,Math.ceil(sto.tl))} s)${s.car&&!veh?' · ¡NECESITAS COCHE!':''}`,car:'📍 Roba un coche (E)',hold:`📍 Atraco: aguanta en el punto rojo ${Math.floor(sto.hold)}/8 s`,escape:'📍 Pierde a la policía (estrellas a 0)',race:'📍 Termina la carrera',kill:`📍 Elimina zombis ${Math.min(s.n,kills-sto.k0)}/${s.n}`,boss:'📍 Derrota al jefe',portal:'✦ Busca el portal violeta'})[sto.t]||''}
/* ---------- EVENTOS ALEATORIOS (poco frecuentes) ---------- */
const EVS=[
 {n:'portal',w:3,f:()=>{radio('Entidad: Un portal se abrió. Entra.');const s=beaconSpot();if(s){const g=mkBeam(BCOL.psy);g.position.set(s[0],0,s[1]);beacons.push({t:'portal',x:s[0],z:s[1],g})}}},
 {n:'atraco',w:2,f:()=>{radio('Radio: Atraco a mano armada en curso. Pilar rojo en el mapa.');const s=beaconSpot();if(s){const g=mkBeam(BCOL.heist);g.position.set(s[0],0,s[1]);beacons.push({t:'heist',x:s[0],z:s[1],g})}}},
 {n:'carrera',w:2,f:()=>{radio('Radio: Piques callejeros esta noche. Pilar naranja = salida.');const s=beaconSpot();if(s){const g=mkBeam(BCOL.race);g.position.set(s[0],0,s[1]);beacons.push({t:'race',x:s[0],z:s[1],g})}}},
 {n:'auxilio',w:2,f:()=>{radio('Ciudadano: ¡Mi hijo está herido! ¡Llévame al hospital, te pago bien!');startMission('delivery');if(mis)mis.d0+=150}}];
function updEvents(dt){if(ev){if(!ev.t0)ev.t0=time;ev.tl-=dt;let ok=false;
  if(ev.need&&kills-ev.k0>=ev.need)ok=true;if(ev.boss&&time-ev.t0>3&&!foes.some(f=>f.t===ev.boss&&!f.dead))ok=true;if(ev.pas&&ev.tl<=0)ok=true;
  if(ok){score+=ev.pay;say('✔ EVENTO SUPERADO +$'+ev.pay.toLocaleString(),3);ev=null;return}
  if(ev.tl<=0){say('✘ Evento terminado',2);ev=null}return}
 if(!(gmode==='libre'||gmode==='caos')||mis||race||menuOpen||shopOpen||talkOpen||isAuto()||cut||(sto&&(sto.t==='race'||sto.t==='boss'||sto.t==='escape')))return;
 evT-=dt;if(evT>0)return;evT=rn(80,150);let tot=0;for(const e of EVS)tot+=e.w;let r=Math.random()*tot;for(const e of EVS){r-=e.w;if(r<=0){e.f();break}}}
/* ---------- EL VELO: visiones psicodélicas con entidades ---------- */
let trip=null,psyV=0;const tmpC=new THREE.Color();
const TRIPL=['Entidad: Bienvenido al otro lado.','Dios: El mundo es solo una idea.','Entidad: Cada bloque respira.','Dios: Tú no ves. Eres visto.','Entidad: El caos eres tú.','Dios: Despierta... o quédate.'];
function mkGod(){const g=new THREE.Group(),m1=new THREE.MeshBasicMaterial({color:0xff40ff,wireframe:true}),m2=new THREE.MeshBasicMaterial({color:0x40ffff}),m3=new THREE.MeshBasicMaterial({color:0xffffff});
 g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(3,0),m1),new THREE.Mesh(new THREE.OctahedronGeometry(1.5,0),m2));
 for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(4.2+i*.8,.08,6,40),m1);r.rotation.set(i*1.05,i*.7,0);g.add(r)}
 const e=new THREE.Mesh(new THREE.SphereGeometry(.7,12,8),m3);e.scale.z=.5;g.add(e);g.mats=[m1,m2];scene.add(g);return g}
function startTrip(pay){if(trip)return;trip={t:0,dur:50,pay:pay||0,gods:[mkGod(),mkGod(),mkGod(),mkGod()]};say('✦ EL VELO',2);TRIPL.forEach((l,i)=>later(2+i*8,()=>{if(trip)radio(l,6)}))}
function endTrip(){if(!trip)return;for(const g of trip.gods)scene.remove(g);const p=trip.pay;trip=null;if(p){score+=p;say('✦ VISIÓN +$'+p.toLocaleString(),3)}}
function updTrip(dt){const tg=trip?Math.min(1,trip.t/4,(trip.dur-trip.t)/4):0;psyV+=(tg-psyV)*Math.min(1,dt*3);
 if(trip){trip.t+=dt;trip.gods.forEach((g,i)=>{const a=trip.t*.25+i*1.57,r=26+Math.sin(trip.t*.7+i)*5;g.position.set(hero.x+Math.cos(a)*r,13+Math.sin(trip.t+i*2)*4,hero.z+Math.sin(a)*r);g.rotation.y+=dt*.8;g.rotation.x+=dt*.5;g.scale.setScalar(1+Math.sin(trip.t*2+i)*.25);g.mats[0].color.setHSL((trip.t*.2+i*.25)%1,1,.6);g.mats[1].color.setHSL((trip.t*.3+i*.25+.5)%1,1,.55)});
  if(trip.t>=trip.dur)endTrip()}
 const pv=psyV>.02;
 if(pv||gl.style.filter){gl.style.filter=pv?`hue-rotate(${(time*50)%360}deg) saturate(${1+psyV*1.6}) contrast(${1+psyV*.2})`:'';gl.style.transform=pv?`scale(${1+psyV*.04+Math.sin(time*2)*psyV*.02}) rotate(${Math.sin(time*.8)*psyV*1.5}deg)`:''}
 if(pv){tmpC.setHSL((time*.06)%1,.9,.5);skyU2.cH.value.set(tmpC.r,tmpC.g,tmpC.b);tmpC.setHSL((time*.06+.33)%1,.9,.45);skyU2.cM.value.set(tmpC.r,tmpC.g,tmpC.b);tmpC.setHSL((time*.06+.66)%1,.9,.4);skyU2.cT.value.set(tmpC.r,tmpC.g,tmpC.b);scene.fog.color.setHSL((time*.06)%1,.8,.55);psyWas=1}
 else if(psyWas){psyWas=0;skyU2.cH.value.set(...TH.hor);skyU2.cM.value.set(...TH.mid);skyU2.cT.value.set(...TH.top)}
 xp.uniforms.psy.value=psyV;xp.uniforms.pt.value=time%1000}
let psyWas=0;
/* ---------- NPC con IA gratuita y memoria ---------- */
const AI={fail:0,off:0,last:0,busy:false,tried:0};
function cleanTxt(t){if(!t)return null;t=String(t).split('\n')[0].replace(/^["'«“\s]+|["'»”\s]+$/g,'').replace(/\*+/g,'');if(t.length<3||t.length>140||/^[{<[]/.test(t)||/error|rate limit|queue/i.test(t))return null;return t}
async function aiText(prompt,ms=9000){if(Date.now()<AI.off)return null;const ctrl=new AbortController(),to=setTimeout(()=>ctrl.abort(),ms);
 try{const r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(prompt)+'?model=openai-fast&seed='+ri2(1,99999),{signal:ctrl.signal});if(!r.ok)throw new Error('http '+r.status);const t=cleanTxt(await r.text());if(!t)throw new Error('vacío');AI.fail=0;return t}
 catch(e){AI.fail++;if(AI.fail>=3){AI.off=Date.now()+90000;AI.fail=0}return null}finally{clearTimeout(to)}}
function mem(p,ev){(p.mem||(p.mem=[])).push(ev);if(p.mem.length>4)p.mem.shift()}
const first=p=>p.name.split(' ')[0];
const mood=p=>p.panic>0||p.st==='panic'?'asustado':p.hurt?'herido':p.brave?'valiente':heat>35?'nervioso':'tranquilo';
function npcPrompt(p,said){return `Eres ${first(p)}, ${p.job}, personaje de un videojuego de ciudad de bloques con explosiones, coches y policías. Hoy ${p.desc}. Estado de ánimo: ${mood(p)}.${p.mem&&p.mem.length?' Recuerdas: '+p.mem.join(', ')+'.':''} El jugador te dice: "${said}". Responde SOLO una frase corta (máximo 16 palabras) en español informal, con personalidad, sin comillas ni emojis.`}
function localReply(p,k){const f=first(p),m=p.mem&&p.mem.length?p.mem[p.mem.length-1]:null;
 if(k==='saludo')return pk2([`¡Hola! Soy ${f}, ${p.job}.`,`Ey, ¿qué onda? Yo ${p.desc}.`,`Buenas. No me hagas nada, ¿ya?`]);
 if(k==='visto')return m?`Vi esto hoy: ${m}. Fue una locura.`:pk2(['Nada raro... por ahora.','Solo el caos de siempre en esta ciudad.']);
 if(k==='consejo')return pk2(['Busca los pilares verdes: son trabajos que pagan bien.','Roba un auto deportivo y gana carreras, ahí está la plata.','Usa el bullet-time con Q cuando se ponga feo.','Dicen que hay torres de oro escondidas por ahí...']);
 if(k==='amenaza')return pk2(['¡No me hagas daño!','¡Llamo a la policía!','¡Qué te pasa!']);
 return pk2([`¡Gracias! Eres buena gente.`,`¡Wow! Te debo una, jefe.`])}
const TQ=[['Saludar','saludo','Hola, ¿qué tal?'],['¿Qué viste?','visto','¿Qué has visto hoy por aquí?'],['Un consejo','consejo','Dame un consejo para ganar dinero.'],['Amenazar','amenaza','¡Dame tu cartera o sufrirás!'],['Dar $50','regalo','Toma $50, para ti.']];
let talkNpcP=null;
function openTalk(){let b=null,bd=8;for(const p of npcs){if(p.dead)continue;const d=Math.hypot(p.x-hero.x,p.z-hero.z);if(d<bd){bd=d;b=p}}if(!b)return;talkNpcP=b;talkOpen=true;document.exitPointerLock&&document.exitPointerLock();$('card').style.display='none';
 talkEl.innerHTML=`<b>👤 ${b.name}</b> · ${b.age} años · ${b.job} · <i>${mood(b)}</i><div class="rep" id="xrep">${npcSay0(b)}</div>`+TQ.map((q,i)=>`<button data-i="${i}">${i+1}. ${q[0]}</button>`).join('')+'<div style="display:flex;gap:6px;margin-top:6px"><input id="xin" placeholder="Escribe y ENTER (habla con el NPC)" style="flex:1;padding:6px;border-radius:6px;border:1px solid #7ff0ff;background:#000;color:#fff;font:14px Arial"></div><button data-i="x">Esc. Cerrar</button><div class="tg">NPC con IA gratuita (Pollinations). Si no hay internet responde en modo local.</div>';talkEl.style.display='block';
 {const xi=$('xin');xi.addEventListener('keydown',e2=>{if(e2.key==='Enter'&&xi.value.trim()){freeTalk(xi.value.trim());xi.value=''}e2.stopPropagation()});setTimeout(()=>xi.focus(),30)}
 talkEl.onclick=e=>{const i=e.target.dataset&&e.target.dataset.i;if(i==='x')closeTalk();else if(i!==undefined)ask(+i)}}
const npcSay0=p=>`«${p.sayT>0&&p.say?p.say:'...'}»`;
function closeTalk(){talkOpen=false;talkEl.style.display='none';idle=0}
async function ask(i){const p=talkNpcP;if(!p||p.dead)return closeTalk();const q=TQ[i];$('xrep').innerHTML='💭 ...';let tag='';
 if(q[1]==='amenaza'){p.panic=6;p.fx=hero.x;p.fz=hero.z;mem(p,'el jugador me amenazó')}
 if(q[1]==='regalo'){if(score<50){$('xrep').textContent='No tienes $50...';return}score-=50;mem(p,'el jugador me dio $50')}
 let t=await aiText(npcPrompt(p,q[2]));if(t)tag='<span class="tg"> 🤖 IA</span>';else t=localReply(p,q[1]);
 if(!talkOpen||talkNpcP!==p)return;$('xrep').innerHTML='«'+t.replace(/</g,'&lt;')+'»'+tag;npcSay(p,t,5);
 if(q[1]==='regalo'&&Math.random()<.4){const b=beaconSpot();if(b){const g=mkBeam(BCOL.delivery);g.position.set(b[0],0,b[1]);beacons.push({t:'delivery',x:b[0],z:b[1],g});$('xrep').innerHTML+='<br><span class="tg">💡 Te marcó un trabajo cercano (pilar verde)</span>'}}}
/* frases nuevas generadas por IA para los NPC (se mezclan en sus conversaciones) */
const CATS=[[IDLE,'Escribe una frase corta (máx 10 palabras) que diría un peatón aburrido en una ciudad de bloques con explosiones, en español chileno informal.'],[CHAT,'Escribe una frase corta (máx 12 palabras) que diría un vecino charlando de chismes en una ciudad caótica, en español informal.'],[SCARED,'Escribe un grito corto (máx 6 palabras) de un peatón asustado por una explosión, en español.'],[PHONE,'Escribe una frase corta (máx 10 palabras) de alguien hablando por teléfono en la calle, en español informal.']];
let catI=0;async function aiFeed(){if(AI.busy||Date.now()<AI.off||Date.now()-AI.last<9000)return;AI.busy=true;AI.last=Date.now();const [arr,pr]=CATS[catI++%CATS.length];const t=await aiText(pr+' Solo la frase, sin comillas.',8000);AI.busy=false;if(t){arr.push(t);if(arr.length>45)arr.splice(rn(0,8)|0,1)}}
/* ---------- tienda ---------- */
const SHOP=[
 ['Deportivo',()=>`Coche deportivo (vel. 50)`,5000,()=>SAVE.car>=1,()=>{SAVE.car=Math.max(SAVE.car,1)}],
 ['Súper',()=>`Coche súper (vel. 64)`,25000,()=>SAVE.car>=2,()=>{SAVE.car=Math.max(SAVE.car,2)}],
 ['Hiper',()=>`Hiperdeportivo (vel. 82)`,100000,()=>SAVE.car>=3,()=>{SAVE.car=3}],
 ['Nitro',()=>`Nitro mejorado Nv.${SAVE.nitro+1}`,3000*1,()=>SAVE.nitro>=3,()=>{SAVE.nitro++}],
 ['Bullet-time',()=>`Bullet-time más largo Nv.${SAVE.bt+1}`,4000,()=>SAVE.bt>=3,()=>{SAVE.bt++;bt.en=btCap()}],
 ['Cohetes',()=>`Cohetes más potentes Nv.${SAVE.rock+1}`,6000,()=>SAVE.rock>=3,()=>{SAVE.rock++}]];
function drawShop(){shopEl.innerHTML=`<div class="xbox"><h1>🛒 TIENDA</h1><div style="font:bold 22px Arial;color:#7dff7d">Dinero: $${score.toLocaleString()}</div><div class="xgrid" style="margin-top:12px">`+SHOP.map((s,i)=>{const own=s[3]();return `<div class="xb ${own?'on':''}" data-i="${i}"><b>${s[0]}</b>${s[1]()}<br>${own?'✔ Comprado / máximo':'$'+s[2].toLocaleString()}</div>`}).join('')+`</div><p style="font-size:12px;opacity:.8">Tu coche propio se llama con la tecla N (usa el mejor que tengas). El dinero se guarda en tu dispositivo.</p><button class="xplay" id="xsc">VOLVER</button></div>`;
 shopEl.onclick=e=>{const b=e.target.closest('.xb');if(b){const s=SHOP[+b.dataset.i];if(!s[3]()&&score>=s[2]){score-=s[2];s[4]();saveNow();drawShop();say('Comprado: '+s[0],1.5)}else if(!s[3]())say('Te falta dinero',1.2)}if(e.target.id==='xsc')closeShop()}}
function openShop(){closeMenu(true);shopOpen=true;document.exitPointerLock&&document.exitPointerLock();drawShop();shopEl.style.display='block'}
function closeShop(){shopOpen=false;shopEl.style.display='none';idle=0}
/* ---------- menú de modos / mapas / vistas ---------- */
const MODES=[['libre','🌆 Mundo libre','Explora, roba coches, haz trabajos y gana dinero.'],['carreras','🏎 Carreras','Velocidad, nitro y drift. Carreras seguidas contra rivales.'],['tiroteo','🔫 Tiroteo','Oleadas, pistolas, bullet-time y saltos de tiroteo.'],['bloques','🧱 Bloques','Rompe y coloca bloques. Crea y destruye.'],['caos','💥 Caos total','Explosiones, jefes y meteoritos sin parar.']];
const VIEWS=[['3ª persona / persecución'],['1ª persona / capó'],['ISO 2D (isométrica)'],['CENITAL 2D (desde arriba)'],['Cámara TV (cambios)']];
let sel={m:'libre',t:'leonida',v:0};
function drawMenu(){menu.innerHTML=`<div class="xbox"><h1>CAOS VOXEL · ELIGE TU JUEGO</h1><div style="font-size:12px;opacity:.8">Dinero guardado: <b style="color:#7dff7d">$${score.toLocaleString()}</b></div>
 <h2>MODO DE JUEGO</h2><div class="xgrid">${MODES.map(m=>`<div class="xb ${sel.m===m[0]?'on':''}" data-m="${m[0]}"><b>${m[1]}</b>${m[2]}</div>`).join('')}</div>
 <h2>MAPA / ESTILO</h2><div class="xgrid">${Object.keys(THEMES).map(k=>`<div class="xb ${sel.t===k?'on':''}" data-t="${k}"><b>${THEMES[k].n}</b>${THEMES[k].d}</div>`).join('')}</div>
 <h2>VISTA (3D y 2D)</h2><div class="xgrid">${VIEWS.map((v,i)=>`<div class="xb ${sel.v===i?'on':''}" data-v="${i}"><b>${v[0]}</b></div>`).join('')}</div>
 <div class="xbar"><button class="xplay" id="xgo">▶ JUGAR</button><button class="xplay alt" id="xsh">🛒 TIENDA</button><button class="xplay alt" id="xlore">📜 LORE</button><button class="xplay alt" id="x2d">🕹 VERSIÓN 2D CLÁSICA</button></div></div>`}
menu.onclick=e=>{const b=e.target.closest('.xb');if(b){if(b.dataset.m)sel.m=b.dataset.m;if(b.dataset.t)sel.t=b.dataset.t;if(b.dataset.v!==undefined)sel.v=+b.dataset.v;const sc=menu.scrollTop;drawMenu();menu.scrollTop=sc;return}
 if(e.target.id==='xgo'){closeMenu();applyTheme(sel.t);viewMode=sel.v;mode=viewMode===1?1:0;SAVE.view=sel.v;setMode(sel.m)}
 if(e.target.id==='xsh')openShop();if(e.target.id==='xlore')showLore();if(e.target.id==='x2d')location.href='classic2d.html'};
function openMenu(){shopOpen&&closeShop();menuOpen=true;document.exitPointerLock&&document.exitPointerLock();sel={m:gmode,t:THK,v:viewMode};drawMenu();menu.style.display='block'}
function closeMenu(keep){menuOpen=false;menu.style.display='none';if(!keep)idle=0}
function clearEnts(){for(const f of foes)scene.remove(f.g);foes.length=0;for(const p of projs)scene.remove(p.m);projs.length=0}
function setMode(m){gmode=m;SAVE.mode=m;resetToStreet();timers.length=0;endMission();if(sto){if(sto.g)scene.remove(sto.g);sto=null}ev=null;evT=rn(60,100);callQ.length=0;callEl.style.display='none';callT=0;wave=0;weapon=m==='tiroteo'?1:0;bt.en=btCap();bt.on=false;
 if(m==='libre')say('MUNDO LIBRE · sigue los pilares de colores para ganar dinero',3.5);
 else if(m==='carreras'){later(.6,startRace)}
 else if(m==='tiroteo'){say('TIROTEO · Q bullet-time · X salto · clic dispara',3);later(2,nextWave)}
 else if(m==='bloques')say('BLOQUES · CLIC=romper · CLIC DER=poner',3.5);
 else if(m==='caos'){say('¡CAOS TOTAL!',2);later(2,()=>{for(let i=0;i<5;i++)spawn('tnt',hero.x+rn(-25,25),hero.z+rn(-25,25))});later(7,()=>spawn('wither',hero.x+30,hero.z-30));later(20,()=>spawn('dragon',hero.x,hero.z))}
 saveNow()}
/* ---------- bucle: envoltorios de update / hud ---------- */
const _update=update;
update=function(dt,raw){
 idle=0;
 const au=isAuto();if(au)score=keepScore;else keepScore=score;
 if(wasAuto&&!au){resetToStreet();if(!menuOpen)say('¡Tú controlas!',1.5)}wasAuto=au;
 if(SAVE.cyc&&gmode!=='caos'){const ph=(time%480)/480;nightT=(ph>.62&&ph<.92)?1:0}
 if(SAVE.easy&&!rob&&heat>18)heat=18;
 updRob(raw);updPet(raw);updGlitch(raw);
 const tgt=bt.on&&!cut?.25:1;btK+=(tgt-btK)*Math.min(1,raw*8);
 if(bt.on){bt.en-=14*raw;if(bt.en<=0){bt.en=0;bt.on=false;bt.auto=false}}else bt.en=Math.min(btCap(),bt.en+3*raw);
 bt.v+=((bt.on?1:0)-bt.v)*Math.min(1,raw*6);
 if(gmode!=='caos')dirT=1e9;else if(dirT>1e8)dirT=4;
 if(firing&&weapon>=1&&locked&&!hero.dive)shootPlayer();
 _update(dt*btK,raw);const d=dt*btK;
 {const z=zoneAt(cellOf(hero.x),cellOf(hero.z));if(z!==curZ){curZ=z;areaEl.textContent=ZN[z];areaEl.style.opacity=1;areaT=3.5}else if(areaT>0){areaT-=raw;if(areaT<=0)areaEl.style.opacity=0}
  gangCD-=raw;if(z===2&&!ev&&!mis&&!race&&!trip&&gangCD<=0&&(gmode==='libre'||gmode==='caos')&&!veh)gangWar()}
 updTrip(raw);updShots(d);if(!au){updBeacons(d);updMission(d);updRace(d);updWaves(d);updStory(raw);updEvents(raw)}updCall(raw);
 // tema: luz, niebla y cielo
 sun.color.setHex(night>.5?0x6070ff:TH.sun);sun.intensity=TH.sunI-(TH.sunI-.35)*night;hemi.color.setHex(TH.hem);hemi.intensity=TH.hemI+.3-.2*night;fogC.setHex(TH.fog).lerp(new THREE.Color(0x0a0618),night);scene.fog.color.copy(fogC);scene.fog.density=TH.fogD;
 xp.uniforms.bt.value=bt.v;xp.uniforms.nit.value+=(((veh&&veh.nitOn)?1:0)-xp.uniforms.nit.value)*Math.min(1,raw*5);xp.uniforms.t.value=time%10;
 // IA de NPC: frases nuevas
 if(Math.floor(time/4)!==Math.floor((time-d)/4))aiFeed();
 if(Math.floor(time/3)!==Math.floor((time-d)/3))saveNow()};
const _boom=boom;boom=function(x,y,z,r,team){_boom(x,y,z,r,team);if(r>=3)for(const p of npcs){if(p.dead)continue;if(Math.hypot(p.x-x,p.z-z)<60){mem(p,'una explosión enorme');p.fx=x;p.fz=z}}};
const _hud=hud;
hud=function(dt){_hud(dt);
 $('xtag').innerHTML=`${THEMES[THK].n} · ${(MODES.find(m=>m[0]===gmode)||[])[1]||''}<br>${VIEWS[viewMode][0]} · ${['Cohetes','Pistolas','Subfusil'][weapon]}${bt.on?'<br>◉ BULLET TIME':''}`;
 const nitV=veh&&veh.nit!==undefined?veh.nit/nitCap():1;
 $('xbars').innerHTML=`BULLET-TIME<div class="b"><i style="width:${bt.en/btCap()*100}%;background:#7ff0ff"></i></div>`+(veh?`NITRO<div class="b"><i style="width:${nitV*100}%;background:#ff7a1a"></i></div>`:'');
 let t='';if(mis){if(mis.t==='delivery')t=`📦 ENTREGA · ${Math.round(Math.hypot(mis.x-hero.x,mis.z-hero.z))} m · ${Math.max(0,Math.ceil(mis.tl))} s`;else if(mis.t==='heist')t=`💰 ATRACO ${Math.min(8,Math.floor(mis.hold))}/8 s`}
 else if(race)t=race.t<0?'🏁 PREPÁRATE...':`🏁 CARRERA · aro ${Math.min(race.idx,race.pts.length-1)}/${race.pts.length-1} · ${race.t.toFixed(1)} s`;
 else if(gmode==='tiroteo')t=`☠ OLEADA ${wave} · enemigos ${foes.length}`;
 $('xmis').textContent=[stoText(),ev?`${ev.txt} · ${Math.max(0,Math.ceil(ev.tl))} s`:'',t].filter(Boolean).join('\n');
 const cd=$('speed');if(veh)cd.textContent=Math.round(Math.hypot(veh.vx||0,veh.vz||0)*3.6)+' km/h'+(veh.nitOn?' ⚡':'');
 if(Math.floor(time*4)!==Math.floor((time-dt)*4)){const m=$('mini').getContext('2d'),s2=150/41;const mk2=(x,z,c)=>{const px=(x-hero.x)/C*s2+75,py=(z-hero.z)/C*s2+75;m.fillStyle=c;m.fillRect(Math.max(2,Math.min(147,px))-3,Math.max(2,Math.min(147,py))-3,6,6)};
  for(const b of beacons)mk2(b.x,b.z,'#'+((BCOL[b.t]||0xffffff)).toString(16).padStart(6,'0'));if(mis&&mis.t==='delivery')mk2(mis.x,mis.z,'#40a0ff');if(sto&&sto.x!==undefined)mk2(sto.x,sto.z,'#ffe040');if(race&&race.pts[race.idx])mk2(race.pts[race.idx].x,race.pts[race.idx].z,'#ffa020');if(veh)mk2(veh.x,veh.z,'#fff')}};
/* ---------- entrada ---------- */
window.addEventListener('keydown',e=>{
 if(e.target&&e.target.id==='xin'&&e.key!=='Escape')return;
 if(menuOpen||shopOpen||talkOpen){const k=e.key.toLowerCase();
  if(talkOpen&&k>='1'&&k<='5')ask(+k-1);else if(k==='escape'||(k==='m'&&menuOpen)||(k==='b'&&shopOpen)){if(menuOpen)closeMenu();else if(shopOpen)closeShop();else closeTalk()}
  e.stopImmediatePropagation();e.preventDefault();return}
 if(e.target&&e.target.id==='cheat')return;
 const k=e.key.toLowerCase();
 if(k==='m'||k==='escape'){openMenu();e.stopImmediatePropagation();return}
 if(k==='b'){openShop();e.stopImmediatePropagation();return}
},true);
window.addEventListener('keydown',e=>{if(menuOpen||shopOpen||talkOpen||(e.target&&e.target.id==='cheat'))return;const k=e.key.toLowerCase();
 if(k==='v'){viewMode=(viewMode+1)%5;mode=viewMode===1?1:0;say(VIEWS[viewMode][0],1.2)}
 else if(k==='q')toggleBT();else if(k==='x')dive();else if(k==='h'){do weapon=(weapon+1)%3;while(!ownW(weapon));say(['COHETES','PISTOLAS','SUBFUSIL'][weapon],1)}
 else if(k==='n'){ownCar(hero.x+Math.sin(hero.rot)*4,hero.z+Math.cos(hero.rot)*4,hero.rot,SAVE.car);say('Tu '+TY[SAVE.car].n,1.4)}
 else if(k==='t')openTalk();else if(k==='y')nextStation()});
document.addEventListener('mousedown',e=>{if(e.button===0&&locked)firing=true});document.addEventListener('mouseup',e=>{if(e.button===0)firing=false});
$('xbM').onclick=openMenu;$('xbS').onclick=openShop;
if(touch){const tb=EL('div');tb.id='xtb';hudEl.appendChild(tb);
 const add=(t,dn,up)=>{const b=EL('button','',t);b.addEventListener('touchstart',e=>{idle=0;dn();e.preventDefault();e.stopPropagation()},{passive:false});if(up)b.addEventListener('touchend',e=>{up();e.preventDefault()});tb.appendChild(b)};
 add('NITRO',()=>keys.shift=1,()=>keys.shift=0);add('DRIFT',()=>keys.space=1,()=>keys.space=0);add('SLOW',toggleBT);add('SALTO',dive);add('ARMA',()=>{do weapon=(weapon+1)%3;while(!ownW(weapon))});add('HABLAR',openTalk);add('MODOS',openMenu);tb.style.display='block';
 const fb=$('bF');if(fb){const nb=fb.cloneNode(true);fb.replaceWith(nb);nb.addEventListener('touchstart',e=>{idle=0;shootPlayer();e.preventDefault();e.stopPropagation()},{passive:false})}
 const sb=$('bS');if(sb){const nb=sb.cloneNode(true);sb.replaceWith(nb);nb.addEventListener('touchstart',e=>{idle=0;spawnAtAim();e.preventDefault();e.stopPropagation()},{passive:false})}
 const vb=$('bV');if(vb){const nb=vb.cloneNode(true);nb.textContent='CÁM';vb.replaceWith(nb);nb.addEventListener('touchstart',e=>{idle=0;viewMode=(viewMode+1)%5;mode=viewMode===1?1:0;e.preventDefault();e.stopPropagation()},{passive:false})}}
/* ---------- arranque ---------- */
applyTheme(SAVE.theme in THEMES?SAVE.theme:'leonida');viewMode=SAVE.view||0;mode=viewMode===1?1:0;
setTimeout(()=>{setMode('libre');say('M = modos · B = tienda',2.5)},1500);
/* ===== v11: atracos a tienda y banco, minería y crafteo, armería, hablar por voz y texto, mascota, día/noche, modo fácil, lore ===== */
if(SAVE.easy===undefined)SAVE.easy=1;if(SAVE.cyc===undefined)SAVE.cyc=1;if(SAVE.voz===undefined)SAVE.voz=1;
SAVE.wp=SAVE.wp||{};const INV=SAVE.inv||(SAVE.inv={madera:0,piedra:0,hierro:0,oro:0});
const ownW=i=>i!==2||!!SAVE.wp.subfusil;
const RES={madera:'🪵',piedra:'🪨',hierro:'⛓',oro:'🥇'};
/* voz: el navegador habla (gratis, sin claves) */
function speakTxt(t,who){if(!SAVE.voz||!window.speechSynthesis||!t)return;try{const u=new SpeechSynthesisUtterance(String(t).replace(/^[^:]{1,20}:\s*/,'').slice(0,220));const v=speechSynthesis.getVoices().find(x=>/^es/i.test(x.lang));if(v)u.voice=v;u.lang='es-ES';u.rate=1.05;u.pitch=.75+(String(who||'x').length%6)*.12;u.volume=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function freeTalk(txt){const p=talkNpcP;if(!p||p.dead)return;const r=$('xrep');if(r)r.innerHTML='💭 ...';
 aiText(npcPrompt(p,txt)).then(t=>{const tag=t?'<span class="tg"> 🤖 IA</span>':'';if(!t)t=localReply(p,'saludo');if(!talkOpen||talkNpcP!==p)return;const rr=$('xrep');if(rr)rr.innerHTML='«'+t.replace(/</g,'&lt;')+'»'+tag;npcSay(p,t,5);speakTxt(t,p.name)})}
/* atracos a tienda y banco */
let rob=null,robWait=20;
function startRob(t,b){const bank=t==='bank';rob={t,x:b?b.x:hero.x,z:b?b.z:hero.z,hold:0,need:bank?10:6,pay:bank?20000:1500,left:0};heat=Math.max(heat,bank?30:20);
 say(bank?'🏦 ATRACO AL BANCO · aguanta 10 s':'🔫 ATRACO A LA TIENDA · aguanta 6 s',3);radio(bank?'Mika: Banco abierto. Aguanta diez segundos y corre.':'Mika: La tienda 24 horas. Seis segundos, rápido.',4)}
function updRob(dt){if(isAuto())return;
 if(!rob){robWait-=dt;if(robWait<=0&&(gmode==='libre'||gmode==='caos')&&!mis&&!race&&!trip){robWait=25;const n=beacons.filter(b=>b.t==='store'||b.t==='bank').length;if(n<2){const bank=!beacons.some(b=>b.t==='bank');const s=beaconSpot();if(s){const g=mkBeam(bank?BCOL.heist:BCOL.race);g.position.set(s[0],0,s[1]);beacons.push({t:bank?'bank':'store',x:s[0],z:s[1],g})}}}return}
 const d=Math.hypot(rob.x-hero.x,rob.z-hero.z);if(d>14){rob.left+=dt;if(rob.left>3){say('✘ Huiste sin el botín',2.5);rob=null;robWait=15;return}}else rob.left=0;
 rob.hold+=dt;heat=Math.max(heat,rob.t==='bank'?30:20)+dt*2;
 if(rob.hold>=rob.need){const pay=rob.pay;score+=pay;heat+=35;say('💰 BOTÍN +$'+pay.toLocaleString()+' · ¡HUYE!',3.5);radio('Mika: ¡Lo tenemos! Ahora pierde a la policía.',4);rob=null;robWait=10}}
/* minería y crafteo */
function mine(){const r=blockRay();if(!r||r.h<=0){say('Apunta a un bloque para minar',.9);return}const k=r.h>=5?(hsx(r.i,r.j)<.3?'oro':'hierro'):r.h>=3?'piedra':'madera';breakBlock();INV[k]=(INV[k]||0)+1;say('+1 '+RES[k]+' '+k,.9);saveNow()}
const RECIPES=[
 {n:'Subfusil',c:{madera:2,hierro:4},ok:()=>SAVE.wp.subfusil,f:()=>{SAVE.wp.subfusil=1}},
 {n:'Mejora de cohetes',c:{oro:2,hierro:2},f:()=>{SAVE.rock++}},
 {n:'Mascota: perro 🐶',c:{madera:4},ok:()=>SAVE.pet,f:()=>{SAVE.pet=1}}];
const craftEl=EL('div');craftEl.id='xcraft';craftEl.style.cssText='position:fixed;inset:0;z-index:150;background:rgba(10,4,30,.93);display:none;overflow:auto;color:#fff;font:14px Arial';document.body.appendChild(craftEl);
let craftOpen=false;
function drawCraft(){craftEl.innerHTML=`<div class="xbox"><h1>🔨 CRAFTEO</h1><div>${Object.entries(INV).map(([k,v])=>RES[k]+' '+k+': '+v).join(' · ')}</div><div class="xgrid" style="margin-top:12px">`+RECIPES.map((r,i)=>{const can=Object.entries(r.c).every(([k,v])=>INV[k]>=v),done=!!(r.ok&&r.ok());return `<div class="xb ${done?'on':''}" data-r="${i}"><b>${r.n}</b>${Object.entries(r.c).map(([k,v])=>v+' '+k).join(', ')}<br>${done?'✔ Hecho':can?'Crear':'Te faltan recursos'}</div>`}).join('')+`</div><p style="font-size:12px;opacity:.8">Mina con U (apunta a un bloque). C cierra.</p><button class="xplay" id="xcc">VOLVER</button></div>`}
craftEl.onclick=e=>{const b=e.target.closest('.xb');if(b){const r=RECIPES[+b.dataset.r];const done=!!(r.ok&&r.ok());if(!done&&Object.entries(r.c).every(([k,v])=>INV[k]>=v)){Object.entries(r.c).forEach(([k,v])=>INV[k]-=v);r.f();saveNow();say('Creado: '+r.n,1.5);drawCraft()}}if(e.target.id==='xcc')toggleCraft(false)};
function toggleCraft(v){craftOpen=v;if(v){drawCraft();craftEl.style.display='block';document.exitPointerLock&&document.exitPointerLock()}else craftEl.style.display='none'}
/* armería en la tienda */
SHOP.push(['Subfusil (armería)',()=>'Arma automática. También se fabrica con C.',12000,()=>SAVE.wp.subfusil,()=>{SAVE.wp.subfusil=1}]);
/* mascota: perro que te sigue */
let pet=null;
function mkDog(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xb07840}),d=new THREE.MeshStandardMaterial({color:0x4a2e18});
 const add=(w,h,l,x,y,z,mt)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),mt||m);q.position.set(x,y,z);g.add(q)};
 add(.5,.45,.9,0,.55,0);add(.4,.4,.4,0,.85,.55);add(.14,.14,.14,0,.95,.8,d);for(const[x,z]of[[-.15,.3],[.15,.3],[-.15,-.3],[.15,-.3]])add(.14,.4,.14,x,.2,z,d);add(.12,.3,.12,0,.9,-.5);
 g.scale.setScalar(1.1);scene.add(g);return g}
function updPet(dt){if(!SAVE.pet){if(pet){scene.remove(pet.g);pet=null}return}
 if(!pet)pet={g:mkDog(),x:hero.x-3,z:hero.z,ph:0};
 const dx=hero.x-pet.x,dz=hero.z-pet.z,d=Math.hypot(dx,dz);if(d>5){const s=Math.min(1,dt*3)*(d-4)/d;pet.x+=dx*s;pet.z+=dz*s}
 pet.ph+=dt*(d>1?10:0);pet.g.visible=!veh;pet.g.position.set(pet.x,topAt(pet.x,pet.z)+.1+Math.abs(Math.sin(pet.ph))*.15,pet.z);pet.g.rotation.y=Math.atan2(dx,dz)}
function bark(){acInit();if(AC){try{if(AC.state==='suspended')AC.resume();tn(AC.currentTime,620,.14,'square',.3,320);tn(AC.currentTime+.16,540,.12,'square',.25,300)}catch(e){}}say('🐶 ¡GUAU!',1)}
/* lore */
const LORE='<b>LEONIDA, 2026.</b> Una ciudad de bloques frente a un mar que nunca se calma. Mika, mecánica sin suerte, y Dani, piloto de carreras, te arrastran a un mundo de deudas, pandillas y bancos con secretos.<br><br>Debajo de todo está <b>El Velo</b>: un portal violeta que muestra lo que hay detrás de los bloques. Quien lo cruza vuelve distinto, y las entidades ya no hablan en voz baja.<br><br><i>Tu historia la eliges tú: roba, trabaja, mina, o simplemente mira el mar.</i>';
function showLore(){talkEl.innerHTML=`<b>📜 LORE DE LEONIDA</b><div class="rep" style="max-height:300px;overflow:auto">${LORE}</div><button data-i="x">Cerrar</button>`;talkEl.style.display='block';talkEl.onclick=e=>{if(e.target.dataset&&e.target.dataset.i==='x'){talkEl.style.display='none';talkEl.onclick=null}}}
/* bugs controlados: fallos graciosos que aparecen de vez en cuando (K los activa/desactiva) */
if(SAVE.bugs===undefined)SAVE.bugs=0;
let glT=40,glKind=-1,glLeft=0;
const GLITCHES=[
 {n:'Cámara estirada',on:()=>{cam.fov+=20;cam.updateProjectionMatrix()},off:()=>{cam.fov-=20;cam.updateProjectionMatrix()}},
 {n:'Tiempo a cámara lenta',on:()=>{tscale=.4},off:()=>{tscale=1}},
 {n:'Gravedad de goma',on:()=>{hero.vy=(hero.vy||0)+9},off:()=>{}},
 {n:'Mundo invertido de colores',on:()=>{xp.uniforms.psy.value=1},off:()=>{xp.uniforms.psy.value=0}}];
function updGlitch(dt){if(!SAVE.bugs||isAuto())return;
 if(glKind>=0){glLeft-=dt;if(glLeft<=0){GLITCHES[glKind].off();glKind=-1;glT=rn(35,70)}return}
 glT-=dt;if(glT>0)return;glKind=ri2(0,GLITCHES.length-1);glLeft=rn(4,7);GLITCHES[glKind].on();say('🐞 BUG CONTROLADO: '+GLITCHES[glKind].n,2.5)}
/* teclas nuevas */
window.addEventListener('keydown',e=>{if(craftOpen){if(e.key.toLowerCase()==='c'||e.key==='Escape')toggleCraft(false);e.stopImmediatePropagation();e.preventDefault()}},true);
window.addEventListener('keydown',e=>{if(menuOpen||shopOpen||talkOpen||craftOpen||(e.target&&(e.target.id==='cheat'||e.target.id==='xin')))return;const k=e.key.toLowerCase();
 if(k==='c')toggleCraft(true);else if(k==='u')mine();else if(k==='p'){if(!SAVE.pet){SAVE.pet=1;say('🐶 Te ganaste un perro · P ladra',2)}else bark()}
 else if(k==='j'){SAVE.easy=1-SAVE.easy;say(SAVE.easy?'MODO FÁCIL: sin policía en masa':'MODO DIFÍCIL',2)}
 else if(k==='k'){SAVE.bugs=1-SAVE.bugs;if(!SAVE.bugs&&glKind>=0){GLITCHES[glKind].off();glKind=-1}say(SAVE.bugs?'BUGS CONTROLADOS: ACTIVADOS':'BUGS: desactivados',2)}
 else if(k==='o'){SAVE.voz=1-SAVE.voz;say(SAVE.voz?'VOZ ACTIVADA':'VOZ DESACTIVADA',1.5);if(!SAVE.voz&&window.speechSynthesis)speechSynthesis.cancel()}});
window.__x={mine,startRob,toggleCraft,freeTalk,showLore,INV,get rob(){return rob},get pet(){return pet},speakTxt,THEMES,applyTheme,setMode,startRace,openMenu,ask,get gmode(){return gmode},STORY,get sto(){return sto},get ev(){return ev},EVS,stoStart,resetToStreet,radio,get race(){return race},get mis(){return mis},get bt(){return bt},aiText,startMission,TY,SAVE,get viewMode(){return viewMode},set viewMode(v){viewMode=v;mode=v===1?1:0},dive,toggleBT,nextWave,get wave(){return wave}};
})();
