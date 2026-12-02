/* Relevo Voxel: reto opt-in, independiente de estilos, mods y guardado. */
(function (root, factory) {
  const logic = factory();
  if (typeof module === 'object' && module.exports) module.exports = logic;
  else root.RelevoVoxelLogic = logic;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const reachable = (p, q, topAt) => {
    const steps = Math.max(1, Math.ceil(distance(p, q) / 1.1));
    let last = topAt(p.x, p.z);
    if (!Number.isFinite(last)) return false;
    // Conservative: choose flat, walkable streets rather than placing a target across towers.
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, x = p.x + (q.x - p.x) * t, z = p.z + (q.z - p.z) * t;
      const h = topAt(x, z);
      if (!Number.isFinite(h) || Math.abs(h - last) > .55) return false;
      for (const [dx, dz] of [[.42,0],[-.42,0],[0,.42],[0,-.42]]) {
        const edge = topAt(x + dx, z + dz);
        if (!Number.isFinite(edge) || Math.abs(edge - h) > .55) return false;
      }
      last = h;
    }
    return true;
  };
  function route(start, topAt) {
    if (![start.x, start.z].every(Number.isFinite)) return null;
    const heading = Number.isFinite(start.rot) ? start.rot : 0;
    for (let turn = 0; turn < 16; turn++) {
      const angle = heading + turn * Math.PI / 8;
      const points = [8, 14, 21].map(r => {
        const x = start.x + Math.sin(angle) * r, z = start.z + Math.cos(angle) * r;
        return {x, z, y: topAt(x, z)};
      });
      if (points.every(p => reachable(start, p, topAt))) return points;
    }
    return null;
  }
  function begin(points) {
    if (!Array.isArray(points) || points.length !== 3) throw new TypeError('Ruta de tres balizas requerida');
    return {points, next: 0, remaining: 55, status:'active'};
  }
  function step(state, dt, player) {
    if (state.status !== 'active' || !Number.isFinite(dt) || dt <= 0) return state;
    const remaining = Math.max(0, state.remaining - Math.min(.2, dt));
    if (!remaining) return {...state, remaining, status:'expired'};
    const point = state.points[state.next];
    if (player && !player.inVehicle && [player.x, player.y, player.z].every(Number.isFinite)
      && distance(point, player) <= 2.15 && Math.abs(point.y - player.y) < 2.25) {
      const next = state.next + 1;
      return {...state, remaining, next, status: next === state.points.length ? 'complete' : 'active'};
    }
    return {...state, remaining};
  }
  return {route, begin, step};
});

(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  const dbg = window.__dbg, logic = window.RelevoVoxelLogic;
  if (!dbg || !logic || typeof THREE === 'undefined' || typeof scene === 'undefined') return;
  const pane = document.createElement('section');
  pane.setAttribute('aria-label','Relevo Voxel');
  pane.style.cssText='position:fixed;right:12px;top:204px;width:min(215px,45vw);z-index:35;background:#10251df0;color:#fff6dc;padding:9px;border:1px solid #bacf8f;border-radius:8px;font:12px system-ui;';
  const launch = document.createElement('button');
  launch.textContent='Relevo Voxel · F8';
  launch.style.cssText='display:block;border:0;background:#d9ad64;color:#1e2519;padding:5px 9px;border-radius:4px;font-weight:bold;cursor:pointer';
  const status = document.createElement('div');
  status.style.marginTop='5px';
  status.setAttribute('role','status');
  status.textContent='Tres balizas. Un solo pulso.';
  pane.append(launch,status); document.body.append(pane);
  let state=null, last=performance.now(), shown='', phase=0, marker=null;
  function remove() {
    if (!marker) return;
    scene.remove(marker);
    marker.traverse(obj=>{if(obj.geometry)obj.geometry.dispose();if(obj.material)obj.material.dispose();});
    marker=null;
  }
  function showTarget(n) {
    remove();
    if (!state || n >= state.points.length) return;
    const p=state.points[n];
    marker=new THREE.Group();
    const core=new THREE.Mesh(new THREE.OctahedronGeometry(.67),new THREE.MeshBasicMaterial({color:0xffdfa0}));
    core.position.y=1.15;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.09,8,28),new THREE.MeshBasicMaterial({color:0xcaf09b}));
    ring.rotation.x=Math.PI/2;
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(.07,.13,3.6,6),new THREE.MeshBasicMaterial({color:0xdff1b3,transparent:true,opacity:.56}));
    beam.position.y=1.8; marker.add(core,ring,beam); marker.position.set(p.x,p.y+.12,p.z); scene.add(marker);
  }
  function start() {
    if (state?.status==='active') {
      state=null; remove(); status.textContent='Relevo cancelado.'; launch.textContent='Relevo Voxel · F8'; return;
    }
    if (dbg.veh) {status.textContent='Bájate del auto para iniciar el relevo.'; return;}
    const points=logic.route(dbg.hero, dbg.topAt);
    if (!points) {status.textContent='Busca una calle recta, plana y despejada.';return;}
    state=logic.begin(points); last=performance.now(); shown=''; phase=0;
    status.textContent='Baliza 1/3 · 55 s';
    launch.textContent='Cancelar · F8'; showTarget(0);
  }
  launch.addEventListener('click',start);
  launch.addEventListener('mousedown',e=>e.stopPropagation());
  window.addEventListener('keydown',e=>{if(e.code==='F8' && !e.repeat){e.preventDefault();start();}});
  function tick(now) {
    const dt=Math.min(.16,(now-last)/1000);last=now;
    if (state?.status==='active' && !document.hidden && dt>0) {
      phase+=dt;
      const before=state.next;
      state=logic.step(state,dt,{...dbg.hero,inVehicle:!!dbg.veh});
      if (state.next!==before) showTarget(state.next);
      if (state.status==='complete') {dbg.score+=300;remove();status.textContent='Relevo completo · +$300';launch.textContent='Otro relevo · F8';}
      else if(state.status==='expired'){remove();status.textContent='Se agotó el pulso. Puedes repetir.';launch.textContent='Reintentar · F8';}
      else {
        if(marker) {marker.children[0].rotation.y=phase*2;marker.children[0].position.y=1.13+Math.sin(phase*4)*.2;}
        const p=state.points[state.next], d=Math.hypot(dbg.hero.x-p.x,dbg.hero.z-p.z);
        const hint='Baliza '+(state.next+1)+'/3 · '+Math.ceil(state.remaining)+' s · '+Math.ceil(d)+' m';
        if(hint!==shown){status.textContent=hint;shown=hint;}
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
