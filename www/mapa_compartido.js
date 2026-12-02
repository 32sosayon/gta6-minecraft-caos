/* Cargador JS del mapa compartido (navegador, Capacitor y Node). Ver ESQUEMA.md.
   Navegador: <script src="mapa_compartido.js"></script> -> await MapaCompartido.cargar('mapa_compartido.json')
   Node:      const M = require('./mapa_compartido.js'); M.selftest('mapa_compartido.json')              */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.MapaCompartido = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const r3 = v => Math.round(v * 1000) / 1000;
  function resumen(m) {
    const c = m.distritos.costa_violeta, i = m.distritos.ciudad_infinita, t = m.temas_cuadricula;
    let sumEd = 0; for (const e of c.edificios) sumEd += e.x + e.z + e.alto;
    let sumRuta = 0; for (const k of ['carrera', 'bucle', 'entregas']) for (const p of c.rutas[k]) sumRuta += p[0] + p[1];
    let sumTemas = 0, celdas = 0; for (const k of Object.keys(t).sort()) for (const f of t[k].alturas) for (const v of f) { sumTemas += v; celdas++; }
    return {
      calles: c.calles.length, aceras: c.aceras.length, manzanas: c.manzanas.length, edificios: c.edificios.length,
      tiendas: c.tiendas.length, banco: c.banco.length, palmeras: c.palmeras.length, farolas: c.farolas.length,
      portales: c.portales.length + i.portales.length, rutas: Object.keys(c.rutas).length, zonas: c.zonas.length,
      temas: Object.keys(t).length, celdas_tema: celdas, hash_chunks: i.muestra_hash.length,
      sum_edificios: r3(sumEd), sum_rutas: r3(sumRuta), sum_temas: sumTemas,
    };
  }
  function huella(m) { const r = resumen(m); return Object.keys(r).sort().map(k => k + '=' + r[k]).join(';'); }
  function validar(m) {
    const err = [];
    if (!m || typeof m !== 'object' || m.esquema !== 'mapa_compartido/1') return ['esquema desconocido'];
    const c = m.distritos?.costa_violeta, i = m.distritos?.ciudad_infinita, t = m.temas_cuadricula;
    if (!c || !i || !t || typeof t !== 'object' || Array.isArray(t)) return ['faltan los distritos o los temas'];
    const keys = ['calles', 'aceras', 'manzanas', 'edificios', 'tiendas', 'banco', 'palmeras', 'farolas', 'portales', 'zonas'];
    if (keys.some(k => !Array.isArray(c[k])) || !Array.isArray(i.portales) || !Array.isArray(i.muestra_hash) ||
        ['carrera','bucle','entregas'].some(k => !Array.isArray(c.rutas?.[k])) ||
        Object.values(t).some(g => !Array.isArray(g?.alturas) || g.alturas.some(row => !Array.isArray(row))))
      return ['faltan listas del mapa'];
    if (c.edificios.some(e => !e || typeof e.id !== 'string' ||
        ['x','z','w','d','alto'].some(k => !Number.isFinite(e[k])) || e.w <= 0 || e.d <= 0 || e.alto <= 0))
      return ['hay edificios inválidos'];
    if (c.tiendas.some(e => !e || typeof e !== 'object') || c.banco.some(e => !e || typeof e !== 'object') ||
        c.manzanas.some(e => !Array.isArray(e?.edificios))) return ['hay referencias a edificios inválidas'];
    const ids = new Set(c.edificios.map(e => e.id));
    for (const t of c.tiendas) if (!ids.has(t.edificio)) err.push('tienda sin edificio: ' + t.id);
    for (const b of c.banco) if (!ids.has(b.edificio)) err.push('banco sin edificio: ' + b.id);
    for (const mz of c.manzanas) for (const e of mz.edificios) if (!ids.has(e)) err.push('manzana con edificio inexistente: ' + e);
    if (!Array.isArray(c.spawns?.jugador) || c.spawns.jugador.length !== 3 || c.spawns.jugador.some(x => !Number.isFinite(x))) err.push('falta spawn jugador');
    return err;
  }
  async function cargar(url) { const r = await fetch(url); if (!r.ok) throw new Error('mapa_compartido: HTTP ' + r.status); const m = await r.json(); const e = validar(m); if (e.length) throw new Error(e.join('; ')); return m; }
  function cargarArchivo(ruta) { const m = JSON.parse(globalThis.process.getBuiltinModule('fs').readFileSync(ruta, 'utf8')); const e = validar(m); if (e.length) throw new Error(e.join('; ')); return m; }
  function selftest(ruta, nombre) {
    const m = cargarArchivo(ruta), r = resumen(m);
    console.log('[mapa_compartido][' + (nombre || 'js') + '] ' + JSON.stringify(r));
    console.log('[mapa_compartido][' + (nombre || 'js') + '] HUELLA ' + huella(m));
    return huella(m);
  }
  return { resumen, huella, validar, cargar, cargarArchivo, selftest, version: '1.0.0' };
});
