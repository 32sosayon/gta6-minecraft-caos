/* ===== MAPAS: Mundo de Cubos (tipo bloques), Bahía Neón 80s (costa con playa y mar) y San Sombra (ciudad 90s con colinas y desierto).
   Texturas pixel-art generadas en el propio juego (gratis, sin descargas). Se carga después de extras.js. */
(function(){
const X=window.__x;if(!X)return;
const h2=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return (h2(xi,yi)*(1-u)+h2(xi+1,yi)*u)*(1-v)+(h2(xi,yi+1)*(1-u)+h2(xi+1,yi+1)*u)*v};
/* ---------- texturas pixel-art 16x16 ---------- */
function px(draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');let seed=1;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 draw((X0,Y0,col)=>{x.fillStyle=col;x.fillRect(X0,Y0,1,1)},R);
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.encoding=THREE.sRGBEncoding;return t}
const sh=(r,g,b,k)=>`rgb(${Math.round(r*k)},${Math.round(g*k)},${Math.round(b*k)})`;
const TX={
 grassTop:px((p,R)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++)p(x,y,sh(93,155,58,.8+R()*.35))},2,2),
 grassSide:px((p,R)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const g=y<3||(y===3&&R()<.5);p(x,y,g?sh(93,155,58,.8+R()*.35):sh(134,96,67,.75+R()*.4))}},2,1),
 stone:px((p,R)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const e=(x%8===0||(y%5===0))&&R()<.6;p(x,y,sh(125,125,125,e?.65:.82+R()*.3))}},2,1),
 plank:px((p,R)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const l=y%4===3,n=(y>>2)%2?x===4:x===11;p(x,y,sh(162,130,78,l||n?.62:.85+R()*.2))}},2,1),
 rock:px((p,R)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++)p(x,y,sh(150,118,88,.7+R()*.45))},2,1),
 black:px(p=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++)p(x,y,'#000')})};
/* ---------- materiales originales para restaurar ---------- */
const ORIG=variants.map(v=>({map:v.map,n:v.normalMap,em:v.emissiveMap})),ORR={map:roofM.map,n:roofM.normalMap};
function setMat(m,map,n){m.map=map;m.normalMap=n;m.needsUpdate=true}
function applyTex(t){variants.forEach((v,i)=>{setMat(v,ORIG[i].map,ORIG[i].n);v.emissiveMap=ORIG[i].em});setMat(roofM,ORR.map,ORR.n);
 if(t.texk==='cubos'){setMat(variants[0],TX.grassSide,null);setMat(variants[1],TX.stone,null);setMat(variants[2],TX.plank,null);variants.forEach(v=>{v.emissive.set(0);v.emissiveMap=TX.black});setMat(roofM,TX.grassTop,null);roofM.roughness=1}
 else{roofM.roughness=.92;if(t.texk==='rocas'){setMat(variants[2],TX.rock,null);variants[2].emissive.set(0)}}
 const tr0=trees[0];for(const g of trees){const a=g.children[0],b=g.children[1];
  if(t.palm){a.scale.set(.5,8,.5);a.position.y=4;b.scale.set(5.5,.7,5.5);b.position.y=8.2}else if(t.texk==='cubos'){a.scale.set(1,4,1);a.position.y=2;b.scale.set(4.2,3.6,4.2);b.position.y=5.4}else{a.scale.set(.8,3.5,.8);a.position.y=1.75;b.scale.set(3.4,3.2,3.4);b.position.y=5}}}
/* ---------- suelo: colores por mapa, mar y arena ---------- */
const GU={gLot:{value:new THREE.Color(.2,.2,.23)},gPark:{value:new THREE.Color(.08,.28,.06)},gRoad:{value:new THREE.Color(.11,.115,.14)},gSide:{value:new THREE.Color(.3,.3,.34)},gLine:{value:new THREE.Color(.8,.65,.1)},gLA:{value:1},gPix:{value:7},gSea:{value:1e9},gT:{value:0}};
const GDEF={lot:[.2,.2,.23],park:[.08,.28,.06],road:[.11,.115,.14],side:[.3,.3,.34],la:1,pix:7,sea:1e9};
const ob=gmat.onBeforeCompile;
gmat.onBeforeCompile=function(s){ob(s);Object.assign(s.uniforms,GU);
 s.fragmentShader=s.fragmentShader.replace('uniform vec4 cr[32];','uniform vec4 cr[32];uniform vec3 gLot,gPark,gRoad,gSide,gLine;uniform float gLA,gPix,gSea,gT;')
  .replace('vec3 c=mix(vec3(.2,.2,.23),vec3(.08,.28,.06),park);','vec3 c=mix(gLot,gPark,park);')
  .replace('c=vec3(.11,.115,.14);','c=gRoad;').replace('vec3(.3,.3,.34)','gSide').replace('vec3(.8,.65,.1),max(dx,dz)','gLine,max(dx,dz)*gLA').replace('vec3(.75),zb','vec3(.75),zb*gLA')
  .replace('c*=.9+.2*h21(floor(w*7.));',`c*=.9+.2*h21(floor(w*gPix));
  if(w.x>gSea-24.){float s=smoothstep(gSea-1.,gSea+1.,w.x);vec3 sand=vec3(.9,.82,.6)*(.93+.1*h21(floor(w*3.)));
   vec3 wat=vec3(.05,.42,.62)+vec3(.05,.08,.08)*sin(w.x*.5+gT*1.6)*sin(w.y*.45+gT*1.1)+vec3(.3)*step(.985,h21(floor(w*1.5+gT*.4)));
   float foam=1.-smoothstep(0.,2.5,abs(w.x-gSea-.8+sin(w.y*.3+gT*2.)*.7));c=mix(sand,wat,s);c=mix(c,vec3(.95),foam*.7);}`)};
gmat.needsUpdate=true;
function setGround(g){g=Object.assign({},GDEF,g||{});GU.gLot.value.setRGB(...g.lot);GU.gPark.value.setRGB(...g.park);GU.gRoad.value.setRGB(...g.road);GU.gSide.value.setRGB(...g.side);GU.gLA.value=g.la;GU.gPix.value=g.pix;GU.gSea.value=g.sea;
 far.material.color.set(g.sea<1e8?0x0d5a80:g.far||0x1a1424)}
/* ---------- nuevos mapas ---------- */
const SEA=168,isHouse=(i,j)=>h2(i>>1,(j>>1)+31)>.965;
const biome=(i,j)=>vn(i/40,j/40+9);
Object.assign(X.THEMES,{
 cubos:{n:'Mundo de Cubos',d:'Colinas de bloques, bosques, casas de madera y caminos de tierra. Texturas pixel.',texk:'cubos',noLamps:1,
  hor:[.75,.88,1],mid:[.5,.72,1],top:[.25,.48,.95],fog:0xc8e0ff,fd:.006,sun:0xffffff,sunI:2.7,hem:0xd8ecff,hemI:.6,
  pal:Array(9).fill('#ffffff'),gr:[1,1,1],leaf:0x4a9a32,w0:'#000000',w1:'#000000',night:0,
  g:{lot:[.36,.6,.22],park:[.3,.55,.18],road:[.5,.37,.22],side:[.44,.32,.2],la:0,pix:2.67},
  h:(i,j)=>{if(isHouse(i,j))return 2;const n=vn(i/7,j/7)*.7+vn(i/2.6,j/2.6)*.3,b=biome(i,j);return Math.max(0,Math.floor(n*(b>.6?9:7))-1)},
  col:(i,j)=>{const b=biome(i,j);return b<.3?'#fff0b0':b<.45?'#ffffff':b<.6?'#d8f0c0':'#c8d8c8'},
  vari:(i,j,k,h)=>isHouse(i,j)?2:k===h-1?0:1,
  tree:(i,j,h)=>!isHouse(i,j)&&h<=4&&biome(i,j)>.3&&h2(i*1.3,j*2.1)<(biome(i,j)>.5?.3:.12)},
 bahia:{n:'Bahía Neón 80s',d:'Playa, mar, palmeras y hoteles pastel. Ambiente de costa de los 80.',palm:1,
  hor:[1,.75,.62],mid:[.45,.75,1],top:[.15,.45,.95],fog:0xffd6e6,fd:.0065,sun:0xfff0d0,sunI:2.7,hem:0xffe0f0,hemI:.58,
  pal:['#ffd1dc','#b5f2ea','#fff3b0','#ffb7a5','#c9b6ff','#ffffff','#9ee7ff','#ffc6f0','#f7e4c8'],gr:[1,1,1],leaf:0x3fbf4f,w0:'#ff4fd0',w1:'#4ff0ff',night:0,
  g:{lot:[.72,.68,.6],park:[.3,.62,.28],road:[.2,.2,.24],side:[.85,.8,.7],la:1,pix:7,sea:SEA},
  h:(i,j)=>{const x=i*6;if(x>=SEA-26)return 0;const d=h2(Math.floor(i/14),Math.floor(j/14)+3),r=h2(i>>1,j>>1);if(x>SEA-70)return 2+Math.floor(r*4);return d>.72?6+Math.floor(r*7):1+Math.floor(r*3)},
  tree:(i,j,h)=>h===0&&((i*6>=SEA-26&&i*6<SEA&&h2(i,j*3)<.3)||h2(i*2,j)<.04)},
 sombra:{n:'San Sombra 90s',d:'Centro de rascacielos, barrios bajos, colinas al norte y desierto al este.',palm:1,texk:'rocas',
  hor:[1,.7,.45],mid:[.78,.6,.5],top:[.35,.45,.72],fog:0xd9a070,fd:.009,sun:0xffd0a0,sunI:2.5,hem:0xffd8b0,hemI:.5,
  pal:['#d9b382','#c8c0b0','#e8d5b5','#a89a85','#d0a070','#f0e6d0','#b8a890','#e0c090','#9a9080'],gr:[1,1,1],leaf:0x5a8a3a,w0:'#ffc070',w1:'#a0e0ff',night:0,
  g:{lot:[.55,.47,.32],park:[.4,.45,.2],road:[.13,.13,.15],side:[.45,.42,.38],la:1,pix:7},
  h:(i,j)=>{if(j<-28){const n=vn(i/5,j/5);return Math.min(13,Math.floor((-28-j)*.22+n*5))}if(i>50)return h2(i,j)<.06?1:0;
   const dc=Math.hypot(i-6,j-6);if(dc<13)return 5+Math.floor(h2(i>>1,j>>1)*8);return h2(i>>1,j>>1)<.55?1+Math.floor(h2(i,j+5)*2):0},
  col:(i,j)=>j<-28?'#b08a68':null,vari:(i,j,k,h)=>j<-28?2:null,
  tree:(i,j,h)=>h===0&&j>=-28&&h2(i*2,j)<(i>50?.02:.1)}});
/* ---------- MAPA COMPARTIDO (mismo mapa que leonida-city, bahia-omega, caos-2d-v2, neon-coast) ---------- */
const SH={data:null,cells:new Map(),err:null};
function shIndex(){const c=SH.data.distritos.costa_violeta;for(const e of c.edificios){const i0=Math.floor((e.x-e.w/2)/6),i1=Math.floor((e.x+e.w/2)/6),j0=Math.floor((e.z-e.d/2)/6),j1=Math.floor((e.z+e.d/2)/6),hh=Math.max(2,Math.round(e.alto/3));
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)SH.cells.set(i+','+j,{h:hh,col:e.tono,tipo:e.tipo})}}
X.THEMES.costa={n:'Costa Violeta (mapa compartido)',d:'El mismo distrito que en Leonida City: hoteles, tiendas, banco y palmeras en la playa. Datos de mapa_compartido.json.',palm:1,
  hor:[1,.6,.7],mid:[.5,.4,.8],top:[.12,.15,.5],fog:0xe7aab6,fd:.008,sun:0xffd0b0,sunI:2.5,hem:0xffc0e0,hemI:.6,
  pal:['#e7aab6','#84c3b9','#ece0bf','#a2b5dc','#ffffff','#f0d8e0','#c8f0e8','#fff0c0','#d8d8f0'],gr:[1,1,1],leaf:0x3b7864,w0:'#ff58b6',w1:'#47e7ed',night:0,
  g:{lot:[.72,.68,.6],park:[.3,.62,.28],road:[.16,.17,.23],side:[.74,.66,.68],la:1,pix:7,sea:31},
  h:(i,j)=>{const c=SH.cells.get(i+','+j);return c?c.h:0},col:(i,j)=>{const c=SH.cells.get(i+','+j);return c?c.col:null},
  tree:(i,j,h)=>h===0&&SH.data&&i>=1&&i<=2&&((j%4)+4)%4===1};
X.mapaCompartido=SH;
window.MapaCompartido.cargar('mapa_compartido.json').then(d=>{
  SH.data=d;shIndex();
  console.log('[mapa_compartido][gta6] '+JSON.stringify(window.MapaCompartido.resumen(d)));
  if(X.SAVE.theme==='costa')onTheme();
}).catch(e=>{
  SH.err=String(e);SH.data=null;SH.cells.clear();delete X.THEMES.costa;
  if(X.SAVE.theme==='costa'){X.applyTheme('bahia');onTheme()}
  console.warn('[mapa_compartido] Costa Violeta no disponible, sigue disponible Bahía Neón',e);
});
for(const k in X.THEMES){const t=X.THEMES[k];if(t.fogD===undefined)t.fogD=t.fd}
/* ---------- reconstrucción con reglas por mapa ---------- */
const cur=()=>X.THEMES[X.SAVE.theme]||{};const _cc=new THREE.Color();
rebuild=function(ci,cj){const TH=cur();win.ci=ci;win.cj=cj;const cnt=[0,0,0];let tn=0;
 for(let a=0;a<WN;a++)for(let b=0;b<WN;b++){const i=ci-WR+a,j=cj-WR+b,h=HH(i,j),arr=[];
  if(h>0){const cs=TH.col&&TH.col(i,j),cc=cs?_cc.set(cs):cellColor(i,j);
   for(let k=0;k<h;k++){const r=hs(i*3.1+k*1.7,j*7.7+k),vv=TH.vari&&TH.vari(i,j,k,h),v=isGold(i,j)?0:vv!=null?vv:r<.3?0:r<.48?1:2,id=cnt[v]++;
    _m.compose(_p.set(i*C+C/2,(k+.5)*LH,j*C+C/2),_q,_s);meshes[v].setMatrixAt(id,_m);_c.copy(cc).multiplyScalar(TH.texk==='cubos'?.95+hs(i+k,j*2+k)*.1:.85+hs(i+k,j*2+k)*.3);meshes[v].setColorAt(id,_c);arr.push(id*3+v)}}
  const wantT=TH.tree?TH.tree(i,j,h):(h===0&&isPark(i,j));
  if(wantT&&tn<trees.length&&!isRoad(i,j)){for(let t=0;t<(h>0?1:2)&&tn<trees.length;t++){if(treeGone.has(nk(i,j)*2+t))continue;const g=trees[tn++];g.position.set(i*C+1.5+t*3+(h>0?1.5:0),h*LH,j*C+1.5+t*3+(h>0?1.5:0));g.userData.key=nk(i,j)*2+t;g.visible=true}}
  slotArr[a*WN+b]=arr}
 for(let q=tn;q<trees.length;q++)trees[q].visible=false;
 meshes.forEach((m,v)=>{m.count=cnt[v];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true});
 let ln=0;if(!TH.noLamps)for(let a=0;a<WN&&ln<lampCap-2;a++)for(let b=0;b<WN&&ln<lampCap-2;b++){const i=ci-WR+a,j=cj-WR+b;if(m6(i)===0&&m6(j)!==0&&j%3===0&&!(TH.g&&TH.g.sea&&i*C>=TH.g.sea-26)){for(const x of[.5,C-.5]){_m.makeTranslation(i*C+x,3,j*C+C/2);lampP.setMatrixAt(ln,_m);_m.makeTranslation(i*C+x,6,j*C+C/2);lampH.setMatrixAt(ln,_m);ln++}}}
 lampP.count=lampH.count=ln;lampP.instanceMatrix.needsUpdate=lampH.instanceMatrix.needsUpdate=true};
/* ---------- aplicar al cambiar de mapa ---------- */
let lastK=null;
function onTheme(){const k=X.SAVE.theme,t=cur();lastK=k;applyTex(t);setGround(t.g);gmat.color.setRGB(...(t.gr||[1,1,1]));rebuild(cellOf(hero.x),cellOf(hero.z))}
const _upd=update;update=function(dt,raw){if(X.SAVE.theme!==lastK)onTheme();GU.gT.value=time%600;_upd(dt,raw)};
{const wt=window.__wantTheme;if(wt&&X.THEMES[wt]&&X.SAVE.theme!==wt)X.applyTheme(wt);}
onTheme();
X.mapas={TX,onTheme,setGround};
})();
