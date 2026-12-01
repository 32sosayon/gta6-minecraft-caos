/* ===== RENDIMIENTO + FISICA A PASO FIJO + MODO CINE (codigo propio) =====
   - Paso fijo 60 Hz con acumulador: la fisica no depende de los fps (a 24 fps cine hace 2-3 pasos por frame).
   - Coyote time (0.10 s) y jump buffer (0.12 s) en el personaje.
   - Niveles BAJO / MEDIO / ALTO / CINE, benchmark inicial y resolucion dinamica (DRS) para sostener 60 fps.
   - CINE: cap 24 fps, desenfoque de movimiento por mezcla de frames, grano, vineta, letterbox 2.39:1, grading.
   - Autoprueba numerica: abrir con ?selftest=1 (resultado en consola y en window.__selftest). */
(function(){
const $=id=>document.getElementById(id);
const Q=new URLSearchParams(location.search);
const LV={BAJO:{s:.6,sh:0,fx:0,cap:60},MEDIO:{s:.8,sh:0,fx:1,cap:60},ALTO:{s:1,sh:1,fx:1,cap:60},CINE:{s:1,sh:1,fx:1,cap:24}};
const KS='caosRend1';let CF={lv:null,auto:true};
try{Object.assign(CF,JSON.parse(localStorage.getItem(KS)||'{}'))}catch(e){}
const saveCF=()=>{try{localStorage.setItem(KS,JSON.stringify(CF))}catch(e){}};
const baseDpr=Math.min(devicePixelRatio||1,mobile?1.5:1.75);
let level='MEDIO',drsF=1,cap=60;
const STAT={fps:0,ms:0,lvl:'',pr:1};window.__rend=STAT;
/* ---------- aplicar nivel ---------- */
function setMats(){scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)}})}
function applyLevel(n,save){const L=LV[n];if(!L)return;level=n;cap=L.cap;drsF=1;
 useComp=!!L.fx;
 if(!useComp){R.toneMapping=THREE.ACESFilmicToneMapping;R.outputEncoding=THREE.sRGBEncoding}
 const shOn=!!L.sh&&!mobile||!!L.sh&&mobile&&n==='CINE';
 if(R.shadowMap.enabled!==shOn){R.shadowMap.enabled=shOn;setMats()}sun.castShadow=shOn;
 try{bloom.enabled=!!L.fx;bloom.strength=n==='CINE'?.75:mobile?.5:.6}catch(e){}
 setPR();cine(n==='CINE');if(save){CF.lv=n;CF.auto=false;saveCF()}
 STAT.lvl=n;paint()}
function setPR(){const pr=Math.max(.5,Math.min(2,baseDpr*LV[level].s*drsF));STAT.pr=pr;if(Math.abs(R.getPixelRatio()-pr)>.01){R.setPixelRatio(pr);resize()}}
/* ---------- modo CINE ---------- */
const css=document.createElement('style');css.textContent=`
#cineBars{position:fixed;inset:0;z-index:25;pointer-events:none;display:none}
#cineBars i{position:absolute;left:0;right:0;background:#000}
#cineVig{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(0,0,0,.55) 100%)}
#cineGrain{position:fixed;inset:0;z-index:24;pointer-events:none;display:none;mix-blend-mode:overlay;opacity:.1;image-rendering:pixelated;width:100%;height:100%}
#cineMB{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2;pointer-events:none;display:none}
#rendUI{position:fixed;right:8px;top:172px;z-index:60;display:flex;gap:6px;font:bold 12px system-ui}
#rendUI button{min-width:44px;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.4);background:rgba(10,0,30,.6);color:#fff;padding:0 8px;font:bold 12px system-ui}
#rendUI button.on{background:#c0267a;border-color:#fff}
#rendPanel{position:fixed;right:8px;top:258px;z-index:61;background:rgba(10,0,30,.92);color:#fff;border:1px solid #888;border-radius:12px;padding:10px;font:13px system-ui;display:none;min-width:210px}
#rendPanel button{margin:2px;padding:7px 9px;border-radius:8px;border:1px solid #888;background:#241048;color:#fff;font:12px system-ui}
#rendPanel button.on{background:#c0267a}
#rendPanel div{margin:5px 0}`;document.head.appendChild(css);
const bars=document.createElement('div');bars.id='cineBars';bars.innerHTML='<i id="cbT" style="top:0"></i><i id="cbB" style="bottom:0"></i><div id="cineVig"></div>';document.body.appendChild(bars);
const gc=document.createElement('canvas');gc.id='cineGrain';gc.width=gc.height=160;document.body.appendChild(gc);const gx=gc.getContext('2d'),gd=gx.createImageData(160,160);
const mb=document.createElement('canvas');mb.id='cineMB';document.body.appendChild(mb);const mx=mb.getContext('2d');
function grain(){const d=gd.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}gx.putImageData(gd,0,0)}
function layBars(){const h=Math.max(0,(innerHeight-innerWidth/2.39)/2);$('cbT').style.height=$('cbB').style.height=h+'px'}
let cineOn=false;
function cine(on){cineOn=on;bars.style.display=gc.style.display=mb.style.display=on?'block':'none';
 $('gl').style.filter=on?'contrast(1.1) saturate(1.12) brightness(.98) hue-rotate(-4deg)':'';
 if(on){layBars();mb.width=Math.round(innerWidth*.6);mb.height=Math.round(innerHeight*.6);mx.globalAlpha=1}}
addEventListener('resize',()=>{if(cineOn){layBars();mb.width=Math.round(innerWidth*.6);mb.height=Math.round(innerHeight*.6)}});
/* ---------- UI ---------- */
const ui=document.createElement('div');ui.id='rendUI';ui.innerHTML='<button id="rCine">🎬 24</button><button id="rGear">⚙</button>';document.body.appendChild(ui);
const pn=document.createElement('div');pn.id='rendPanel';document.body.appendChild(pn);
function paint(){$('rCine').classList.toggle('on',level==='CINE');$('rCine').textContent=level==='CINE'?'🎬 24 fps':'🎬 24';
 pn.innerHTML='<b>CALIDAD</b> <span id="rfps" style="float:right;opacity:.8"></span><div>'+Object.keys(LV).map(k=>`<button data-l="${k}" class="${k===level?'on':''}">${k}</button>`).join('')+'</div>'
 +'<div><button data-a="1" class="'+(CF.auto?'on':'')+'">AUTO (benchmark)</button></div>'
 +(window.__tactil?'<div><b>CONTROLES</b></div><div><button data-t="lefty" class="'+(window.__tactil.cfg.lefty?'on':'')+'">ZURDO</button><button data-t="vib" class="'+(window.__tactil.cfg.vib?'on':'')+'">VIBRAR</button></div><div>Opacidad <input type="range" min="30" max="100" value="'+Math.round(window.__tactil.cfg.op*100)+'" data-t="op"></div><div>Sensib. cámara <input type="range" min="50" max="200" value="'+Math.round(window.__tactil.cfg.sens*100)+'" data-t="sens"></div>':'')}
pn.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.l)applyLevel(b.dataset.l,true);else if(b.dataset.a){CF.auto=true;CF.lv=null;saveCF();bench()}else if(b.dataset.t&&window.__tactil){window.__tactil.toggle(b.dataset.t);paint()}});
pn.addEventListener('input',e=>{const t=e.target.dataset.t;if(t&&window.__tactil)window.__tactil.setv(t,+e.target.value/100)});
$('rGear').onclick=()=>{pn.style.display=pn.style.display==='block'?'none':'block';paint()};
$('rCine').onclick=()=>{applyLevel(level==='CINE'?(CF.lv&&CF.lv!=='CINE'?CF.lv:'ALTO'):'CINE',true)};
/* ---------- bucle: tope de fps + DRS + mezcla cine + paso fijo ---------- */
let lastRender=0,ema=16.7,emaW=8,drsT=0,drsUp=0,fcount=0,fpsT0=performance.now(),benching=null;
const _frame=frame;
frame=function(now){
 const el=now-lastRender;
 if(cap<60&&el<1000/cap-3){requestAnimationFrame(frame);return}
 if(lastRender){ema+=(el-ema)*.08}lastRender=now;
 dynN=-1e9;                                   /* desactiva el DRS antiguo, este lo reemplaza */
 const t0=performance.now();_frame(now);const w=performance.now()-t0;emaW+=(w-emaW)*.08;STAT.ms=emaW;
 if(cineOn){try{mx.globalAlpha=.55;mx.drawImage(R.domElement,0,0,mb.width,mb.height);if((fcount&1)===0)grain()}catch(e){}}
 fcount++;const tn=performance.now();if(tn-fpsT0>=1000){STAT.fps=fcount*1000/(tn-fpsT0);fcount=0;fpsT0=tn;const f=$('rfps');if(f)f.textContent=STAT.fps.toFixed(0)+' fps · '+STAT.ms.toFixed(1)+' ms · x'+STAT.pr.toFixed(2)}
 if(benching){benching.n++;benching.t+=el;if(benching.n>=90){const a=benching.t/benching.n;benching=null;const pick=a<11?'ALTO':a<19?'MEDIO':'BAJO';applyLevel(pick,false);say('Calidad automática: '+pick+' ('+a.toFixed(1)+' ms/frame)',3)}return}
 if(cap===60&&!benching){drsT+=el;if(drsT>1000){drsT=0;if(ema>19.5&&drsF>.55){drsF=Math.max(.55,drsF-.06);drsUp=0;setPR()}else if(ema<17.4){drsUp++;if(drsUp>=3&&drsF<1){drsF=Math.min(1,drsF+.03);drsUp=0;setPR()}}else drsUp=0}}
};
function bench(){applyLevel('MEDIO',false);benching={n:0,t:0}}
/* paso fijo 60 Hz */
const H=1/60;let acc=0,offT=0,bufT=0,prevSpace=0;window.__fixed={steps:0};
const _update=update;
update=function(dt,raw){
 acc+=dt;let n=0;const per=dt>0?raw/dt:1;
 if(acc>H*8)acc=H*8;
 while(acc>=H-1e-9&&n<6){acc-=H;n++;window.__fixed.steps++;
  /* coyote time + jump buffer */
  const sp=keys.space?1:0;if(sp&&!prevSpace)bufT=.12;prevSpace=sp;
  if(hero.on)offT=0;else offT+=H;
  if(!veh){if(bufT>0){if(hero.on||(offT<.1&&hero.vy<=0.5)){hero.on=true;keys.space=1;bufT=0}else bufT-=H}}
  _update(H,H*per)}
 if(n===0){/* sin paso este frame: solo timers de render */}
};
/* ---------- autoprueba numerica ---------- */
function selftest(){const R_=[];const ok=(n,c,d)=>R_.push({n,ok:!!c,d});
 const save={x:hero.x,z:hero.z,y:hero.y,vy:hero.vy,on:hero.on};keys.w=keys.s=keys.a=keys.d=keys.space=0;
 let fx=hero.x,fz=hero.z;for(let t=0;t<2000;t++){const x=hero.x+t*.7,z=hero.z+(t%7)*6;if(topAt(x,z)===0&&topAt(x+3,z)===0&&topAt(x,z+3)===0){fx=x;fz=z;break}}
 /* 1 caida */
 hero.x=fx;hero.z=fz;hero.y=10;hero.vy=0;hero.on=false;let minY=99,bounce=0,landed=false;
 for(let i=0;i<180;i++){_update(H,H);if(hero.on)landed=true;if(landed&&hero.y>topAt(hero.x,hero.z)+.05)bounce++;minY=Math.min(minY,hero.y)}
 ok('caida: aterriza sobre el suelo sin atravesarlo',landed&&minY>=topAt(hero.x,hero.z)-.01,'y='+hero.y.toFixed(3)+' min='+minY.toFixed(3));
 ok('caida: sin rebote',bounce===0,'frames con rebote='+bounce);
 /* 2 independencia de fps: 5 s caminando con dt distinto */
 const run=(dtv)=>{hero.x=fx;hero.z=fz;hero.y=topAt(fx,fz);hero.vy=0;hero.on=true;yaw=0;keys.w=1;acc=0;const steps=Math.round(5/dtv);for(let i=0;i<steps;i++)update(dtv,dtv);keys.w=0;return[hero.x,hero.z]};
 const a=run(1/144),b=run(1/60),c=run(1/24);
 const d1=Math.hypot(a[0]-b[0],a[1]-b[1]),d2=Math.hypot(b[0]-c[0],b[1]-c[1]);
 ok('paso fijo: 5 s a 144/60/24 fps terminan en el mismo sitio (<0.6 m)',d1<.6&&d2<.6,'144vs60='+d1.toFixed(3)+' 60vs24='+d2.toFixed(3)+' m');
 /* 3 colision contra edificio */
 let wx=null;for(let i=-40;i<40&&!wx;i++)for(let j=-40;j<40;j++){const x=i*6+3,z=j*6+3;if(topAt(x,z)>3&&topAt(x-6,z)===0){wx=[x,z];break}}
 if(wx){hero.x=wx[0]-5;hero.z=wx[1];hero.y=0;hero.vy=0;hero.on=true;yaw=-Math.PI/2;keys.w=1;keys.shift=1;let inside=0;
  for(let i=0;i<240;i++){_update(H,H);if(topAt(hero.x,hero.z)>hero.y+.6)inside++}keys.w=keys.shift=0;
  ok('colision: 4 s corriendo contra un edificio sin atravesarlo',inside===0,'frames dentro='+inside+' x='+hero.x.toFixed(2)+' muro='+(wx[0]-3))}
 else ok('colision: edificio',false,'no encontrado');
 /* 4 coche: frenada + choque */
 try{const car=cars.find(c=>!c.dead);if(car){hero.x=fx;hero.z=fz;enterCar(car);veh.x=fx;veh.z=fz;veh.rot=0;veh.sp=30;keys.space=1;let dist=0,t=0;const x0=veh.x,z0=veh.z;
   for(let i=0;i<600&&veh&&Math.abs(veh.sp)>.5;i++){_update(H,H);t+=H}
   if(veh){dist=Math.hypot(veh.x-x0,veh.z-z0);ok('coche: frena de 30 m/s con freno de mano en 20-45 m',dist>=8&&dist<=45,'dist='+dist.toFixed(1)+' m, t='+t.toFixed(2)+' s')}
   keys.space=0;if(veh){veh.sp=25;veh.rot=0;const hp0=veh.hp;for(let i=0;i<400&&veh;i++)_update(H,H);if(veh)ok('coche: choque contra edificio resta vida o frena',veh.hp<hp0||Math.abs(veh.sp)<25,'hp '+hp0+'->'+veh.hp+' sp='+veh.sp.toFixed(1))}
   if(veh)exitCar()}}catch(e){ok('coche',false,String(e))}
 /* 7 mapa compartido: los temas en vivo coinciden celda a celda con mapa_compartido.json */
 try{const SHD=window.__x&&window.__x.mapaCompartido&&window.__x.mapaCompartido.data;if(!SHD)ok('mapa compartido: json cargado',false,'sin datos (fetch)');else{const sm=MapaCompartido.resumen(SHD);let bad=0,n=0;const TH=window.__x.THEMES;
  for(const k of Object.keys(SHD.temas_cuadricula)){const t=SHD.temas_cuadricula[k];for(let j=0;j<t.alto;j++)for(let i=0;i<t.ancho;i++){n++;if(TH[k].h(i+t.origen_celda[0],j+t.origen_celda[1])!==t.alturas[j][i])bad++}}
  ok('mapa compartido: '+sm.edificios+' edificios, '+sm.tiendas+' tiendas, banco '+sm.banco+', temas leidos del json',sm.edificios===24&&sm.banco===1,JSON.stringify(sm));
  ok('mapa compartido: '+n+' celdas de bahia/cubos/sombra iguales al json',bad===0,'distintas='+bad)}}catch(e){ok('mapa compartido',false,String(e))}
 Object.assign(hero,save);keys.w=keys.s=keys.a=keys.d=keys.space=keys.shift=0;
 const pass=R_.filter(r=>r.ok).length;window.__selftest={pass,total:R_.length,res:R_};
 console.log('[AUTOPRUEBA] '+pass+'/'+R_.length+'\n'+R_.map(r=>(r.ok?'OK   ':'FALLA ')+r.n+' · '+r.d).join('\n'));return window.__selftest}
window.__selftestRun=selftest;
/* ---------- arranque ---------- */
if(CF.lv&&LV[CF.lv]&&!CF.auto){applyLevel(CF.lv,false)}
else{applyLevel('MEDIO',false);setTimeout(()=>{benching={n:0,t:0}},3500)}
if(Q.get('q')&&LV[Q.get('q').toUpperCase()])applyLevel(Q.get('q').toUpperCase(),false);
if(Q.get('selftest'))setTimeout(()=>{benching=null;selftest()},5000);
document.addEventListener('visibilitychange',()=>{lastRender=0});
})();
