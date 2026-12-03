const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const MC = require('../www/mapa_compartido.js');
const bytes = fs.readFileSync(path.join(__dirname, '../www/mapa_compartido.json'));
const map = JSON.parse(bytes);

test('el mapa coincide, byte por byte, con el importado de Bahía Omega', () => {
  const header = 'blob ' + bytes.length + '\0';
  assert.equal(crypto.createHash('sha1').update(header).update(bytes).digest('hex'), 'b2128c9f5ee43a8fef60753a8ecf184f209101f5');
  assert.deepEqual(MC.validar(map), []);
  assert.equal(MC.resumen(map).edificios, 24);
});

test('un mapa truncado o mal formado no llega al juego', () => {
  for (const m of [null, {}, { esquema:'mapa_compartido/1' }]) assert.ok(MC.validar(m).length);
  const copy = structuredClone(map);
  copy.distritos.costa_violeta.edificios[0] = null;
  assert.ok(MC.validar(copy).length);
});

test('el cargador HTTP rechaza datos incompletos o ausentes', async t => {
  const mock = t.mock.method(global, 'fetch', async () => ({ ok:true, json: async () => map }));
  assert.equal(await MC.cargar('mapa.json'), map);
  mock.mock.mockImplementation(async () => ({ ok:false, status:404 }));
  await assert.rejects(MC.cargar('mapa.json'), /404/);
  mock.mock.mockImplementation(async () => ({ ok:true, json: async () => ({ esquema:'mapa_compartido/1' }) }));
  await assert.rejects(MC.cargar('mapa.json'), /faltan/);
});
