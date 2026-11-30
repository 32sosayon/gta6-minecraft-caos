/* HUEVO DE PASCUA: escribe "sansombra", "bahia" o "cubos" (sin foco en un campo de texto) para viajar a otro mapa original.
   Mapas generados por codigo propio (mapas.js): mundo infinito, sin assets de terceros. */
(function(){
const X=window.__x;if(!X||!X.THEMES)return;
const CODES={sansombra:'sombra',bahia:'bahia',cubos:'cubos',leonida:'leonida'};
let buf='';
addEventListener('keydown',e=>{
 if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
 if(e.key.length!==1)return;buf=(buf+e.key.toLowerCase()).slice(-12);
 for(const c in CODES)if(buf.endsWith(c)&&X.THEMES[CODES[c]]){buf='';try{X.applyTheme(CODES[c]);say('🥚 SECRETO: '+X.THEMES[CODES[c]].n,4)}catch(err){}}
});
})();
