const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route,begin,step}=require('../www/relevo-voxel.js');
test('escoge tres posiciones accesibles y rechaza encierros',()=>{
 const flat=route({x:0,z:0,rot:0},()=>0);
 assert.equal(flat.length,3);
 assert.equal(route({x:0,z:0,rot:0},(x,z)=>Math.hypot(x,z)<2?0:3),null);
});
test('la altura y vehículo no consumen una baliza; el orden y recompensa final no se repiten',()=>{
 let s=begin(route({x:0,z:0},()=>0));
 s=step(s,.1,{...s.points[0],y:5}); assert.equal(s.next,0);
 s=step(s,.1,{...s.points[0],inVehicle:true});assert.equal(s.next,0);
 s=step(s,.1,s.points[2]);assert.equal(s.next,0);
 for(let i=0;i<3;i++)s=step(s,.1,s.points[i]);
 assert.equal(s.status,'complete');assert.equal(step(s,.1,s.points[2]),s);
});
test('fracaso no permite rescate tardío',()=>{
 let s=begin(route({x:0,z:0},()=>0));
 for(let i=0;i<300;i++)s=step(s,.2,null);
 assert.equal(s.status,'expired');assert.equal(step(s,.2,s.points[0]),s);
});
