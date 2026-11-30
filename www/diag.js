/* Diagnostico visible para cuando las texturas salen negras en el telefono (APK).
   Muestra un cuadro pequeno arriba con la version de WebGL, el renderizador y el limite de texturas.
   Toca el cuadro para ocultarlo. Asi se puede leer el dato sin consola. */
(function(){
function show(){
 if(typeof R==='undefined'||!R)return;
 const gl=R.getContext(),c=R.capabilities||{},dbg=gl.getExtension('WEBGL_debug_renderer_info'),
  ren=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
  maxT=gl.getParameter(gl.MAX_TEXTURE_SIZE),
  txt=`GPU: ${c.isWebGL2?'WebGL2':'WebGL1'} · ${ren} · tex máx ${maxT} · ${innerWidth}x${innerHeight} px`;
 const d=document.createElement('div');
 d.id='diag';
 d.style.cssText='position:fixed;left:4px;top:4px;z-index:300;max-width:70vw;background:rgba(0,0,0,.75);color:#7dff7d;font:11px monospace;padding:4px 6px;border-radius:6px;pointer-events:auto';
 d.textContent=txt;d.onclick=()=>d.remove();
 document.body.appendChild(d);
}
window.addEventListener('load',()=>setTimeout(show,2500));
})();
