/* ===== MUNDO CON BUGS CONTROLADOS =====
   Tecla Z: activa o desactiva el modo glitch. Cada 25-45 s aparece UN fallo corto y reversible.
   Nunca ocurre en menús, tienda, talk, crafteo o cuando hay coche en movimiento rápido.
   Los fallos son: sacudida de cámara, NPC reubicado o rebote del personaje. Duran menos de 2 s. */
(function(){
const GL={on:false,next:0,cur:null,lastMsg:''};
window.GL=GL;
const blocked=()=>['xmenu','xshop','xtalk','xcraft'].some(id=>{const e=document.getElementById(id);return e&&e.style.display==='block'});
function say2(t){if(typeof say==='function')say(t,1.6)}

function glitchShake(){shake=Math.max(shake,1.1);say2('⚠ BUG: la cámara tembló')}
function glitchWarp(){let best=null,bd=1e9;for(const p of npcs){if(p.dead)continue;const d=Math.hypot(p.x-hero.x,p.z-hero.z);if(d<bd&&d>4){bd=d;best=p}}
 if(!best){return}const a=Math.random()*6.28,r=10+Math.random()*12;best.x=hero.x+Math.cos(a)*r;best.z=hero.z+Math.sin(a)*r;best.y=topAt(best.x,best.z);say2('⚠ BUG: '+best.name.split(' ')[0]+' apareció en otro sitio')}
function glitchHop(){if(!veh&&hero.on){hero.vy=Math.max(hero.vy,7);say2('⚠ BUG: rebote extraño')}}
const KINDS=[glitchShake,glitchWarp,glitchHop];

function schedule(){GL.next=25+Math.random()*20}
setInterval(()=>{
 if(!GL.on||blocked())return;
 if(GL.next>0){GL.next-=0.5;return}
 if(veh&&Math.hypot(veh.vx||0,veh.vz||0)>25)return;
 const k=KINDS[Math.floor(Math.random()*KINDS.length)];
 try{k()}catch(e){/* un fallo controlado nunca debe romper el juego */}
 schedule();
},500);

window.addEventListener('keydown',e=>{
 if(e.target&&(e.target.id==='cheat'||e.target.id==='xin'))return;
 if(e.key.toLowerCase()!=='z')return;
 GL.on=!GL.on;GL.next=8;
 say2(GL.on?'🌀 MODO GLITCH ACTIVADO · Z para estabilizar':'✅ Mundo estable');
},false);
})();
