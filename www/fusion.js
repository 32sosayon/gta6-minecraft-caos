/* ===== FUSION: caos de jefes, mundos, NPC con memoria y robo a gente. Codigo propio, se apoya en window.__dbg y window.__x.
   Caos: cuando hay Segador/Dragon, llueven explosiones, meteoritos y bichos alrededor del jugador (con tope para mantener fps).
   Mundos: un solo boton abre la lista de mapas. NPC: pensamientos segun lo que ven. Robo: boton ROBAR junto a un peaton. */
(function(){
const D=window.__dbg,X=window.__x;if(!D||!X)return;
const rn=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)];
const $=(t,css,h)=>{const e=document.createElement(t);if(css)e.style.cssText=css;if(h!=null)e.innerHTML=h;return e};
const st={chaos:0,bossT:0,mT:0,zT:0,nT:0,rob:{}};window.__fusion=st;
/* ---------- HUD: barra de caos ---------- */
const bar=$('div','position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:60;width:150px;height:8px;border:1px solid #fff6;border-radius:6px;background:#0008;display:none;pointer-events:none',
 '<i style="display:block;height:100%;width:0;background:linear-gradient(90deg,#ff9d3d,#ff2d55);border-radius:6px"></i>');document.body.appendChild(bar);
const fill=bar.firstChild;
const bosses=()=>D.foes.filter(f=>!f.dead&&(f.t==='wither'||f.t==='dragon'));
/* ---------- caos de jefes ---------- */
function bossChaos(dt){
 const bs=bosses();st.chaos=Math.max(0,Math.min(1,st.chaos+(bs.length?bs.length*.08*dt:-.15*dt)));
 bar.style.display=st.chaos>.02?'block':'none';fill.style.width=(st.chaos*100)+'%';
 if(!bs.length)return;const h=D.hero,heavy=D.foes.length>45;
 st.bossT-=dt;st.mT-=dt;st.zT-=dt;
 for(const b of bs){ /* el jefe destruye lo que sobrevuela */
  if(st.bossT<=0){const gx=b.x+rn(-14,14),gz=b.z+rn(-14,14);D.boom(gx,D.topAt(gx,gz)+1,gz,rn(8,14),'f')}
 }
 if(st.bossT<=0)st.bossT=Math.max(.9,2.6-bs.length*.6-st.chaos);
 if(st.mT<=0&&!heavy){st.mT=rn(5,8);for(let i=0;i<3;i++)D.spawn('meteor',h.x+rn(-45,45),h.z+rn(-45,45));D.say('¡LLUVIA DE METEORITOS!',1.8)}
 if(st.zT<=0&&!heavy){st.zT=rn(14,20);D.spawn(pk(['zombie','creeper','creeper']),h.x+rn(-25,25),h.z+rn(-25,25));D.heat=Math.min(5,D.heat+.5)}
 /* los civiles entran en panico solos por boom(); ademas piden ayuda */
}
/* ---------- NPC con memoria / conciencia ---------- */
const CALM=['Qué buen día en la costa…','Voy a por café.','¿Alguien más huele a pólvora?','Mi turno acaba en una hora.'];
const FEAR=['¡Ese dragón se comió mi calle!','¡Corred, es el Segador!','¡Mi casa! ¡Mi casa!','Esto no pasaba antes…'];
const GRUDGE=['Tú eres el que causó todo esto.','¡Te recuerdo! ¡Policía!','Aléjate de mí.'];
function thinkNPCs(dt){
 st.nT-=dt;if(st.nT>0)return;st.nT=rn(2.5,4.5);
 const h=D.hero,near=D.npcs.filter(p=>!p.dead&&!p.say&&Math.hypot(p.x-h.x,p.z-h.z)<30);
 if(!near.length)return;const p=pk(near),big=st.chaos>.15;
 const robbed=st.rob[p.id||p.h&&p.h.g&&p.h.g.id];
 D.npcSay(p,robbed?pk(GRUDGE):big?pk(FEAR):pk(CALM),3.5);
 if(robbed&&Math.random()<.35)D.heat=Math.min(5,D.heat+.3);
}
/* ---------- robar a la gente ---------- */
const rb=$('button','position:fixed;right:14px;bottom:200px;z-index:61;min-width:80px;height:72px;border-radius:36px;border:2px solid #ffd23f;background:#2b1a00cc;color:#ffd23f;font:700 14px system-ui;display:none;touch-action:manipulation','🕶️<br>ROBAR');
document.body.appendChild(rb);let target=null;
function nearest(){const h=D.hero;let b=null,bd=3.2;for(const p of D.npcs){if(p.dead)continue;const d=Math.hypot(p.x-h.x,p.z-h.z);if(d<bd){bd=d;b=p}}return b}
function doRob(){const p=target;if(!p||p.dead)return;const id=p.id||(p.h&&p.h.g&&p.h.g.id);
 if(st.rob[id]){D.say('Ya no tiene nada',1.2);return}
 st.rob[id]=1;const m=Math.round(rn(40,260));D.score+=m;D.heat=Math.min(5,D.heat+.8);D.say('ROBASTE $'+m,1.6);
 D.npcSay(p,pk(['¡Mi cartera!','¡Ladrón!','¡Policía!']),3);p.panic=7;p.fx=D.hero.x;p.fz=D.hero.z;
 try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}}
rb.addEventListener('pointerdown',e=>{e.preventDefault();doRob()});
/* ---------- selector de mundos ---------- */
const wb=$('button','position:fixed;left:10px;bottom:150px;z-index:61;width:64px;height:64px;border-radius:32px;border:2px solid #7df9ff;background:#05122acc;color:#7df9ff;font:700 12px system-ui;touch-action:manipulation','🌍<br>MUNDOS');
const wp=$('div','position:fixed;left:10px;bottom:220px;z-index:62;max-height:55vh;overflow:auto;background:#0a001ee8;border:1px solid #7df9ff;border-radius:12px;padding:8px;display:none;flex-direction:column;gap:6px;max-width:75vw');
document.body.append(wb,wp);
function fillWorlds(){wp.innerHTML='';for(const k in X.THEMES){const b=$('button','min-height:48px;padding:6px 12px;border-radius:10px;border:1px solid #fff4;background:'+(X.SAVE.theme===k?'#7df9ff33':'#ffffff10')+';color:#fff;text-align:left;font:600 14px system-ui',X.THEMES[k].n);
 b.addEventListener('click',()=>{try{X.applyTheme(k);X.resetToStreet&&X.resetToStreet();D.say('Viajando a '+X.THEMES[k].n,2)}catch(e){D.say('Mundo no disponible',1.5)}wp.style.display='none'});wp.appendChild(b)}}
wb.addEventListener('click',()=>{const o=wp.style.display==='flex';if(!o)fillWorlds();wp.style.display=o?'none':'flex'});
/* ---------- bucle ---------- */
let last=performance.now(),acc=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,(t-last)/1000);last=t;acc+=dt;if(acc<.1)return;const d=acc;acc=0; /* 10 Hz: barato */
 try{bossChaos(d);thinkNPCs(d);target=D.veh?null:nearest();rb.style.display=target&&!st.rob[target.id||(target.h&&target.h.g&&target.h.g.id)]?'block':'none'}catch(e){window.__fusionErr=String(e)}}
requestAnimationFrame(loop);
})();
