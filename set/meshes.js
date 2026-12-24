// the bodies made by figures.py
var MESH = {};
async function loadMesh(name, mat) {
  var b = await (await fetch(name + '.bin')).arrayBuffer(), h = new Uint32Array(b, 0, 2), nv = h[0], ni = h[1], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, 8, nv * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b, 8 + nv * 12, nv * 3), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, 8 + nv * 24, ni), 1));
  var m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; MESH[name] = m; return m;
}
