// «لا تفتح», the game. The set comes from set/*.js, the rooms behind the corridor from rooms.js, the two men from figure.js, the man on the wall from portrait.js,
// the lens from peep.js, what the house does by itself from events.js, the story from story.js. Here: time, light, the player, the thing that follows.
var $ = function (i) { return document.getElementById(i); }, DEV = Q.has('dev');
var G = { t: 0, mode: 'load', run: 0, bob: 0, walked: 0, fear: 0, shake: 0, flash: [], lookAt: null, power: true, smile: 0, cp: 'start' };
var P = { x: .2, z: 9.3, y: 1.50, yaw: 0, pitch: 0, vx: 0, vz: 0, on: false, light: 0, ty: 0, tp: 0, free: false, hide: 0 };
var KEY = {}, SET = { all: 1, music: 1, sfx: 1, voice: 1, mouse: 1, bright: 1, quality: 'auto', subs: true, sway: true };
function V(x, y, z) { return new THREE.Vector3(x, y, z); }
function wrap(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
function near(k, d) { return 1 - Math.exp(-k * d); }

/* ------------------------------------------------ the set, made light */
var FEET = { L: 9, R: 9, l1: 0, l2: 0, I: 1 }, feetKey = '', GLOW = { v: 1, to: 1 }, MON = {}, LB = [];
function prepare() {
  scene.add(bounce); OLD_OUT.forEach(function (o) { o.visible = true; }); visitor.g.visible = false; moon.visible = false; torchSpill.visible = false; dropB.visible = ripple.visible = false; spl.forEach(function (s) { s.m.visible = false; });
  prints.floor.concat(prints.ceil).forEach(function (p) { p.m.forEach(function (m) { m.visible = false; }); }); prints.pearls.forEach(function (p) { p.visible = false; }); puddle.forEach(function (p) { p.visible = false; });
  prints.ceil.forEach(function (p) { p.m[0].material = p.m[0].material.clone(); p.m[0].material.color.set(0x1c0302); p.m[0].material.opacity = .92; });
  boxAt(-.47, .47, 2.070, 2.1, -.12, SLAB_Z - .004, M.wood); boxAt(-.47, -.452, 0, 2.1, -.12, SLAB_Z - .004, M.wood); boxAt(.452, .47, 0, 2.1, -.12, SLAB_Z - .004, M.wood);
  PHONE.position.set(.838, .8248, 1.505); photo('b'); [bolt, torch, lampL].forEach(function (l) { l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; }); scene.add(camera); lampL.shadow.radius = 2.2; bolt.shadow.bias = -.0016; bolt.shadow.normalBias = .045; torch.shadow.bias = -.0014; torch.shadow.normalBias = .022;
  // a third bulb between the two; every bulb has its own glass so that one can burn alone
  var b = FLAT.bulbs[0].clone(true); b.position.set(-.01, CH, 3.1); b.w = b.children[1]; scene.add(b); FLAT.bulbs.push(b); LB = [FLAT.bulbs[0], b, FLAT.bulbs[1]]; LB.forEach(function (q, i) { q.len = [.33, .33, .37][i] + .085; q.glass = q.w.children[q.w.children.length - 1]; q.glass.material = q.glass.material.clone(); q.glass.castShadow = false; q.v = 0; });
}
// thousands of little parts become a few big ones (same place, same material)
function weld(root, skip) {
  root.updateWorldMatrix(true, true); var inv = root.matrixWorld.clone().invert(), sets = {}, gone = [], bs = new THREE.Sphere();
  (function walk(o) {
    if (o !== root && (skip.indexOf(o) >= 0 || !o.visible)) return;
    if (o.isMesh && !o.isInstancedMesh && o !== root) { var mt = o.material, g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); bs.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (bs.radius < .035) o.castShadow = false;
      if (!mt.transparent && !mt.isShaderMaterial && mt !== M.floor && mt !== M.portrait && mt !== M.photo && !Array.isArray(mt) && !o.children.length) { var k = [mt.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join(); (sets[k] = sets[k] || []).push(o); } }
    o.children.slice().forEach(walk);
  })(root);
  Object.keys(sets).forEach(function (k) {
    var L = sets[k]; if (L.length < 2) return; var nv = 0, ni = 0; L.forEach(function (o) { var g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    var ps = new Float32Array(nv * 3), ns = new Float32Array(nv * 3), us = new Float32Array(nv * 2), ix = new Uint32Array(ni), v = 0, q = 0, m = new THREE.Matrix4(), nm = new THREE.Matrix3(), a = V(0, 0, 0);
    L.forEach(function (o) { var g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, i, c = p.count; if (!n) { g.computeVertexNormals(); n = g.attributes.normal; } m.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m); var flip = m.determinant() < 0;
      for (i = 0; i < c; i++) { a.fromBufferAttribute(p, i).applyMatrix4(m).toArray(ps, (v + i) * 3); a.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(ns, (v + i) * 3); if (u) { us[(v + i) * 2] = u.getX(i); us[(v + i) * 2 + 1] = u.getY(i); } }
      var ct = g.index ? g.index.count : c; for (i = 0; i < ct; i += 3) { var A = g.index ? g.index.getX(i) : i, B = g.index ? g.index.getX(i + 1) : i + 1, C = g.index ? g.index.getX(i + 2) : i + 2; ix[q++] = v + A; ix[q++] = v + (flip ? C : B); ix[q++] = v + (flip ? B : C); } v += c; gone.push(o); });
    var g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(ps, 3)); g2.setAttribute('normal', new THREE.BufferAttribute(ns, 3)); g2.setAttribute('uv', new THREE.BufferAttribute(us, 2)); g2.setIndex(new THREE.BufferAttribute(ix, 1)); var r = new THREE.Mesh(g2, L[0].material); r.castShadow = L[0].castShadow; r.receiveShadow = L[0].receiveShadow; r.renderOrder = L[0].renderOrder; root.add(r);
  });
  gone.forEach(function (o) { o.parent.remove(o); });
}
// rough things do not mirror anything: without that work the picture can be bigger
function lighten() { var n = 0; scene.traverse(function (o) { if (!o.isMesh) return; [].concat(o.material).forEach(function (m) { if (m.envMap && m.isMeshStandardMaterial && m !== M.floor && (m.envMapIntensity || 0) <= .16 && m.roughness > .4) { m.envMap = null; m.needsUpdate = true; n++; } }); }); return n; }

/* ------------------------------------------------ time that stops with the game: the story is written with wait() and until() */
var waits = [];
function wait(s) { return new Promise(function (a, b) { waits.push({ at: G.t + s, ok: a, no: b, run: G.run }); }); }
function until(f, max) { return new Promise(function (a, b) { waits.push({ f: f, at: max ? G.t + max : 1e9, ok: a, no: b, run: G.run }); }); }
function tick() { for (var i = 0; i < waits.length; i++) { var w = waits[i]; if (w.run !== G.run) { waits.splice(i--, 1); w.no('stopped'); } else if (w.f ? w.f() || G.t >= w.at : G.t >= w.at) { waits.splice(i--, 1); w.ok(); } } }
// ends whatever part of the story is running. First every step that was already let go this frame settles, or it would slip into the new run and go on
function cut() { return new Promise(function (a) { setTimeout(function () { G.run++; tick(); a(); }, 0); }); }
function go(p) { p.catch(function (e) { if (e !== 'stopped') { console.error(e && e.stack || e); } }); return p; }
addEventListener('unhandledrejection', function (e) { if (e.reason === 'stopped') e.preventDefault(); });

/* ------------------------------------------------ words on the screen */
var capT = 0, hintT = 0;
function say(txt, sec, who, red) { if (!SET.subs && who) return; var c = $('cap'); c.innerHTML = ''; if (who) { var s = document.createElement('small'); s.textContent = who; c.append(s); } c.append(txt); c.className = 'on' + (red ? ' red' : ''); capT = G.t + (sec || 3); }
function hint(html, sec) { $('hint').innerHTML = html; $('hint').className = 'on'; hintT = G.t + (sec || 6); }
var veil = { v: 1, to: 1, k: 2 }; function dark(v, k) { veil.to = v; veil.k = k || 2; }

/* ------------------------------------------------ small things of the house */
function lightning(p, far) { G.flash.push([G.t, p], [G.t + .12, p * .7], [G.t + .31, p * .35]); SND.play(far ? 'rumble' : 'thunder', { v: far ? .5 : .75, wet: .2, duck: far ? .8 : .45, hold: 1.6, wait: far ? .9 : .18 }); }
function jolt(a) { G.shake = Math.max(G.shake, a); }
var DOOR = { j: [], open: 0, to: 0, lev: 0 };
function feet(a, b, up) { return (async function () { var t0 = G.t, d = .9; if (!up) { SND.play('bare0', { at: [.4, 0, -.5], v: .5, lp: 900 }); SND.play('bare1', { at: [0, 0, -.5], v: .5, lp: 900, wait: .42 }); } while (G.t - t0 < d) { var u = (G.t - t0) / d; if (up) { FEET.l1 = .3 * i2(sg(u, .0, .6)); FEET.l2 = .3 * i2(sg(u, .4, 1)); } else { FEET.L = mix(1.5, 0, io2(sg(u, 0, .5))) - .11; FEET.R = mix(1.5, 0, io2(sg(u, .4, .9))) + .11; FEET.l1 = .05 * Math.sin(Math.PI * sg(u, 0, .5)); FEET.l2 = .05 * Math.sin(Math.PI * sg(u, .4, .9)); } await wait(0); } if (up) { FEET.L = FEET.R = 9; } FEET.l1 = FEET.l2 = 0; })(); }
var RING = { on: false, next: 0, lit: 0 };
function torchOff(s) { P.dead = G.t + s; }

/* ------------------------------------------------ what can be used */
var BOXN = 0;
var USE = [
  { id: 'phone', at: V(.838, .83, 1.505), r: 1.5, txt: 'خذ الجوال', act: function () { openTel(); } },
  { id: 'peep', at: V(0, 1.53, 0), r: 1.05, txt: 'ناظر من العين', act: function () { go(PEEP.look(G.look || PEEP.next())); } },
  { id: 'door', at: V(-.33, 1.08, .02), r: 1.05, txt: 'افتح الباب', hold: 1.5, act: function () { use('door').on = false; openDoor(); } },
  { id: 'box', at: V(.88, .87, 1.36), r: 1.4, txt: 'وقّف الموسيقى', act: function () { go(boxStop()); } },
  { id: 'sw', at: V(-1.0, 1.52, 1.44), r: 1.35, txt: 'ارفع القاطع', hold: .85, act: function () { G.sw = (G.sw || 0) + 1; } },
  { id: 'note', at: V(.22, 1.40, 10.54), r: 1.6, txt: 'اقرأ الورقة', act: function () { G.note = true; SND.play('paper', { v: .7, wet: .2 }); say('«قفل عليّ باب الحمام. أبوي كان برّا، يسمعني وما يشوفني. مين اللي كان معي جوّا؟»', 8.5, 'ورقة بخط يدك'); } },
  { id: 'ward', at: V(.86, 1.25, 9.41), r: 1.35, txt: 'تخبّى في الدولاب', act: function () { hideIn(true); } },
  { id: 'curtain', at: V(2.37, 1.25, 4.65), r: 1.5, txt: 'افتح الستارة', act: function () { go(openCurtain()); } },
  { id: 'lid', at: V(1.64, .43, 5.33), r: 1.5, txt: 'افتح الغطا', act: function () { use('lid').on = false; BATH.lidTo = 1; SND.play('creak', { at: [1.64, .5, 5.3], v: .6, r: 1.5, wet: .5 }); go(wait(.9).then(function () { SND.play('third', { v: .6, wet: .5, duck: .4 }); })); } },
  { id: 'mirror', at: V(1.66, 1.50, 3.73), r: 1.5, txt: 'امسح المراية', act: function () { use('mirror').on = false; BATH.wipe = 1; SND.play('skin', { at: [1.66, 1.5, 3.75], v: .5, r: 1.7 }); } }
];
function use(id) { return USE.filter(function (u) { return u.id === id; })[0]; }
var cur = null, holdV = 0;
function pick() {
  var f = V(0, 0, 0), b = null, bd = .93; camera.getWorldDirection(f); if (P.free && !P.hide) USE.forEach(function (u) { if (!u.on || u.id === 'box' && use('phone').on) return; var d = u.at.clone().sub(camera.position), L = d.length(); if (L > u.r) return; var c = d.normalize().dot(f); if (c > bd) { bd = c; b = u; } });
  if (b !== cur) { cur = b; holdV = 0; $('dot').className = b ? 'on' : ''; $('act').className = b ? 'on' : ''; if (b) $('act').lastElementChild.textContent = b.txt + (b.hold ? ' (اضغط مطوّل)' : ''); }
}
// the box. It is asked three times to stop
async function boxStop() {
  BOXN++; var u = use('box'); u.on = false; SND.play('latch', { at: [.88, .85, 1.36], v: .7, ref: 1.6 }); if (BOXN === 1) { SND.pitch('tune', .55, 1.2); BOX.slow = .25; await wait(1.9); SND.pitch('tune', 1, 1.3); BOX.slow = 1; say('ما رضي يوقف.', 2.8); await wait(3); u.on = true; }
  else if (BOXN === 2) { SND.pitch('tune', .42, 1.4); BOX.slow = 0; await wait(2.4); SND.pitch('tune', 1.22, .5); BOX.slow = 2.2; say('رجع يشتغل، وأسرع.', 2.8); await wait(3.4); SND.pitch('tune', 1, 3); BOX.slow = 1; u.on = true; }
  else { SND.play('shut', { at: [.88, .85, 1.36], v: .9, r: 1.5, ref: 1.6, duck: .5 }); BOX.shut = 1; jolt(.15); await wait(1.5); say('تقفّل لحاله. ولسه يشتغل.', 3.4); }
}
var telOpen = false, MSG = [], ASK = null;
function openTel() { telOpen = true; P.free = false; RING.on = false; RING.lit = 0; $('hint').className = ''; telDraw(); $('tel').classList.remove('hide'); requestAnimationFrame(function () { $('tel').classList.add('on'); }); }
function telDraw() { $('msgs').innerHTML = ''; MSG.slice(-7).forEach(function (m) { var d = document.createElement('div'); if (m[0] instanceof HTMLElement) { d.append(m[0]); d.className = 'pic'; } else d.textContent = m[0]; if (m[1]) d.classList.add(m[1]); $('msgs').append(d); }); $('ask').innerHTML = ''; if (ASK) ASK.forEach(function (a, i) { var b = document.createElement('button'); b.innerHTML = '<kbd>' + (i + 1) + '</kbd> '; b.append(a[0]); b.onclick = function () { reply(i); }; $('ask').append(b); }); }
function reply(i) { if (!ASK || !ASK[i]) return; var a = ASK[i]; ASK = null; MSG.push([a[0], 'me']); telDraw(); G.reply = i; go(wait(1.1).then(function () { SND.play('buzz', { v: .5 }); MSG.push([a[1], '']); if (telOpen) telDraw(); })); }
function closeTel() { telOpen = false; P.free = true; $('tel').classList.remove('on'); setTimeout(function () { if (!telOpen) $('tel').classList.add('hide'); }, 230); G.read = true; if (use('phone').on) { use('phone').on = false; PHONE.visible = false; G.has = true; } }
function ring(list, ask) { list.forEach(function (m) { MSG.push(m); }); ASK = ask || null; G.read = false; if (G.has) { SND.play('buzz', { v: .7, duck: .6, hold: .6 }); SND.play('buzz', { v: .7, wait: .55 }); hint('<kbd>Q</kbd> ناظر الجوال', 12); G.mail = true; } else { RING.on = true; use('phone').on = true; } }

/* ------------------------------------------------ the thing in the flat. It stands still while it is seen */
Object.assign(MON, { on: false, x: 0, z: 6.9, walked: 0, seen: 0, first: false, rage: 0, dip: 0, tw: 0, mode: 'hunt', bend: .5, ph: 0, yaw: 0 });
function lit(x, z) { return P.light > .25 || G.power && LB.some(function (b) { return b.v > .3 && Math.abs(b.position.z - z) < 1.9; }); }
function watched() { var a = V(MON.x - camera.position.x, 0, MON.z - camera.position.z), f = V(0, 0, 0); camera.getWorldDirection(f); f.y = 0; return a.normalize().dot(f.normalize()) > .80 && lit(MON.x, MON.z) && ROOMS.sees(camera.position, V(MON.x, 1.5, MON.z)); }
function crack(v) { SND.play('crack' + (Math.random() * 4 | 0), { at: [MON.x, 1.9, MON.z], v: v || .7, wet: .6 }); }
function monster(dt) {
  if (G.peepView || G.jump || BATH && ROOMS.B.behind) return; var f = FIG.mon; f.g.visible = MON.on; if (!MON.on) return; var dx = P.x - MON.x, dz = P.z - MON.z, d = Math.hypot(dx, dz), s = watched(), T = MON.to || P, w = ROOMS.way(MON, T), mx = w.x - MON.x, mz = w.z - MON.z, L = Math.hypot(mx, mz) || 1, moved = 0, walk = MON.mode === 'walk';
  if (s) { MON.seen += dt; if (!MON.first && !walk) { MON.first = true; SND.play('scare', { v: .55, wet: .6, duck: .15, hold: 1.8 }); jolt(.6); } }
  var stop = MON.mode === 'last' ? MON.z <= MON.lim : false, rest = walk ? Math.hypot(T.x - MON.x, T.z - MON.z) < .05 : d < .80; if ((walk || !s) && !rest && !stop) { var v = Math.min(L, (walk ? MON.v : MON.mode === 'last' ? .80 : .40 + .36 * MON.rage) * dt); MON.x += mx / L * v; MON.z += mz / L * v; moved = v; }
  MON.walked += moved; MON.ph += moved * 4.4; if (MON.walked > .70) { MON.walked = 0; SND.play('bare' + (Math.random() * 4 | 0), { at: [MON.x, .05, MON.z], v: 1.1, wet: .5, ref: 2 }); if (Math.random() < .35) SND.play('crack' + (Math.random() * 4 | 0), { at: [MON.x, 1.7, MON.z], v: .45, wait: .15 }); }
  // the torch blinks, and he is closer
  if (MON.mode === 'hunt' && MON.first && G.t > MON.dip && P.light && s) { MON.dip = G.t + 5.4 - 1.8 * MON.rage + Math.random() * 2; if (d > 1.9) { torchOff(.30 + .14 * Math.random()); SND.play('flick', { v: .35 }); var J = Math.min(.8, d - 1.6); go(wait(.17).then(function () { if (!MON.on) return; var q = ROOMS.way(MON, P), e = Math.hypot(q.x - MON.x, q.z - MON.z) || 1; MON.x += (q.x - MON.x) / e * Math.min(J, e); MON.z += (q.z - MON.z) / e * Math.min(J, e); crack(.8); MON.tw = (Math.random() - .5) * .8; })); } }
  // too long for the flat: he stoops under the ceiling, folds under a doorway, and leans over whoever is close
  var gate = Math.max(1 - Math.abs(MON.z - 7.66) / .75, (1 - Math.abs(MON.x - 1.12) / .6) * (Math.abs(MON.z - 4.85) < .6 ? 1 : 0)), b = MON.want !== undefined ? MON.want : Math.max(.46 + .06 * Math.sin(G.t * .9), .46 + .84 * sm(cl(gate * 1.7, 0, 1)), d < 2.2 && !walk ? .46 + .42 * cl((2.2 - d) / 1.2, 0, 1) : 0); if (!s || walk || Math.abs(b - MON.bend) > .5) MON.bend += (b - MON.bend) * near(3.4, dt);
  var yw = MON.face !== undefined ? MON.face : walk && L > .06 ? Math.atan2(mx, mz) : Math.atan2(dx, dz); if (!s || walk) MON.yaw += wrap(yw - MON.yaw) * near(walk ? 5 : 12, dt); f.g.position.set(MON.x, 0, MON.z); f.g.rotation.y = MON.yaw; var jerk = Math.sin(G.t * 1.7) > .8 ? .03 * Math.sin(G.t * 23) : 0;
  f.pose({ bend: MON.bend, walk: MON.ph, st: 1, hx: MON.hx === undefined ? .10 : MON.hx, hy: walk ? .15 * Math.sin(G.t * .7) : cl(wrap(Math.atan2(dx, dz) - MON.yaw), -1, 1), hz: MON.tw + jerk, af: [.12 + .1 * MON.rage, .20 + .1 * MON.rage], ao: [.06, .06], ae: [.18, .30] });
  FIG.glint.color.setScalar(P.light ? .55 * cl((lightOn(MON.x, 1.9, MON.z) - .86) / .12, 0, 1) / (1 + d * .3) : .05); if (!walk) G.fear = mix(G.fear, cl(1.2 - d / 4.8, .08, 1), near(3, dt));
  // close and not looked at: first its breath at the ear, and a second later it has you
  if (!walk && d < 1.2 && !s && !PEEP.busy) { if (!MON.near) SND.play('breath', { at: [MON.x, 1.7, MON.z], v: 1.2, wet: .3, duck: .3, hold: 1.2 }); MON.near += dt; } else MON.near = Math.max(0, MON.near - dt * .7); if (MON.near > 1.15) caught();
}
function lightOn(x, y, z) { return V(x, y, z).sub(torch.position).normalize().dot(torch.target.position.clone().sub(torch.position).normalize()); }
// his face, before the eyes, for less than half a second
async function face(sec) {
  var f = FIG.mon, h = V(0, 0, 0), a = V(0, 0, 0), t0 = G.t; G.jump = true; MON.on = false; f.g.visible = true; SND.play('scare', { v: 2.4, wet: .5, duck: 0, hold: 2 }); jolt(1.5); G.fear = 1;
  while (G.t - t0 < sec) { var u = (G.t - t0) / sec, k = 1 - Math.pow(1 - Math.min(1, u * 2.6), 3), D = mix(.95, .36, k), bl = Math.random() > .18 ? 1 : .1; camera.getWorldDirection(a); f.g.rotation.y = Math.atan2(-a.x, -a.z); f.pose({ bend: .55, hx: .02 - .25 * k, hz: -.22 + .10 * Math.random(), af: [1.3, 1.2], ao: [.35, .35], ae: [.5, .5] }); f.g.position.set(0, 0, 0); f.g.updateMatrixWorld(true); f.head.getWorldPosition(h); var p = camera.position.clone().addScaledVector(a, D + .10).add(V((Math.random() - .5) * .03, -.03 + (Math.random() - .5) * .03, 0)); f.g.position.copy(p.sub(h)); FIG.face.emissive.setRGB(.62 * bl, .50 * bl, .40 * bl); PIC2.u.red.value = Math.random() > .8 ? .5 : 0; await wait(0); }
  f.g.visible = false; FIG.face.emissive.setRGB(0, 0, 0); PIC2.u.red.value = 0; G.jump = false;
}

/* ------------------------------------------------ light: one yellow bulb, a blue night, the torch */
var LAMP = { at: 'in', i: 1, k: 1, flick: 0 }, HALLSET = [];
function lampAt(w) { LAMP.at = w; if (w === 'out') { lampL.position.set(.10, 2.205, -2.72); lampL.target.position.set(0, .35, 1.5); lampL.angle = 1.0; lampL.penumbra = .9; lampL.shadow.bias = -.0006; lampL.shadow.normalBias = .01; lampL.color.set(0xffb878); lampP.position.set(.06, 2.2, -2.5); lampP.distance = 6; lampP.color.set(0xffb070); } else { lampL.angle = 1.24; lampL.penumbra = .55; lampL.shadow.bias = -.0022; lampL.shadow.normalBias = .035; lampL.color.setRGB(1, .60, .22); lampP.color.setRGB(1, .56, .20); lampP.distance = 4.2; setLamp(0); } lampL.target.updateMatrixWorld(); lampL.shadow.needsUpdate = true; }
function bulbs(a) { LB.forEach(function (b, i) { b.v = a[i]; }); LAMP.i = a[LAMP.i] ? LAMP.i : Math.max(0, a.lastIndexOf(1)); }
function openView(o) { landing.visible = o; lampAt(o ? 'out' : 'in'); if (o) bulbs([0, 0, 0]); OLD_OUT.forEach(function (m) { m.visible = !o; }); }
function hallLights(h) { torch.visible = bolt.visible = PHONE.l.visible = h; landing.visible = !h; dust.visible = h; HALLSET.forEach(function (o) { o.visible = h; }); OLD_OUT.forEach(function (o) { o.visible = h; }); LB.forEach(function (b) { b.visible = h; }); }
function power(on) { G.power = on; var H = ROOMS.H; H.sw.forEach(function (s) { s.rotation.x = on ? -.5 : .5; }); H.pl.visible = H.net.visible = ROOMS.C.ac.visible = on; SND.level('ac', on ? .5 : 0, on ? 2 : .25); if (!on) ROOMS.flowers(false); bulbs(on ? [0, 1, 0] : [0, 0, 0]); GLOW.to = on ? 1 : 0; }
var _b = new THREE.Vector3(), OUTK = 0;
function lights(dt) {
  var f = 0, t = G.t; G.flash = G.flash.filter(function (k) { return t - k[0] < 1.4; }); G.flash.forEach(function (k) { f += hfFlash(t, k[0], k[1], 7); }); var fl = 1 + .05 * (hfNoise(t * 2.2, 71) - .5) + .03 * (hfNoise(t * 9, 72) - .5);
  if (G.peepView) { setLamp(PEEP.v * fl * .8); bounce.position.set(-.35, 2.45, -.70); bounce.distance = 5; bounce.color.setRGB(1, .66, .36); bounce.intensity = .55 * PEEP.v * fl; night.intensity = .05; return; }
  GLOW.v = mix(GLOW.v, GLOW.to, near(9, dt)); if (Math.abs(GLOW.v - GLOW.to) < .004) GLOW.v = GLOW.to; var g = GLOW.v * fl, k = [FEET.L, FEET.R, FEET.l1, FEET.l2].map(function (q) { return q.toFixed(3); }).join(); if (k !== feetKey) { feetKey = k; land(FEET); } slit(FEET, 1.25 * g, .18); M.outNear.color.setRGB(2.7 * g, 1.9 * g, 1.15 * g); M.glow.color.setRGB(.95 * g, .68 * g, .42 * g);
  // the bulb hangs on its wire: when it swings, every shadow swings
  var fk = LAMP.flick > t ? (hfNoise(t * 26, 9) > .52 ? 1 : .06) : hfNoise(t * 3.1, 44) > .90 ? .72 + .28 * hfNoise(t * 30, 45) : 1; LB.forEach(function (b) { var v = b.v * fk * fl; b.glass.material.emissive.setRGB(7.5 * v, 4.1 * v, 1.25 * v); });
  if (LAMP.at === 'in') { var B = LB[LAMP.i], v = B.v * fk * fl * LAMP.k; B.updateWorldMatrix(true, true); B.w.localToWorld(_b.set(0, -B.len, 0)); lampL.position.copy(_b); lampL.target.position.set(_b.x + 6 * (_b.x - B.position.x), 0, _b.z + 3 * (_b.z - B.position.z) + .001 - 2.3 * LAG.k); lampL.intensity = 8.5 * v * (1 + 1.7 * LAG.k); var P2 = LB.filter(function (b) { return b.v && b !== B; }).pop(); if (P2) { P2.w.localToWorld(_b.set(0, -P2.len, 0)); } lampP.position.copy(_b).y -= .02; lampP.intensity = P2 ? 2.4 * P2.v * fk : .85 * v; } else setLamp(OUTK * fl);
  if (P.hide > 1) { bounce.position.set(.10, 1.85, 7.86); bounce.distance = 4.5; bounce.color.setRGB(1, .60, .26); bounce.intensity = 2.3 * LAMP.k * (LB[1].v ? fk : .25); } else if (BATH.k) { bounce.position.set(1.95, 2.28, 4.75); bounce.distance = 5; bounce.color.setRGB(1, .72, .36); bounce.intensity = 1.9 * BATH.k; } else { bounce.position.set(0, -.13, .36); bounce.distance = 2.4; bounce.color.setRGB(1, .68, .38); bounce.intensity = .12 * g; }
  var rm = ROOMS.region(P.x, P.z); night.intensity = (G.power ? .75 : .95) * (P.hide > 1 ? 3.3 : rm === 'hall' ? 1 : 1.5) + .75 * f; bolt.intensity = .62 + 3.4 * f; bolt.color.setRGB(.52 + .3 * Math.min(1, f * 3), .68 + .19 * Math.min(1, f * 3), 1); pane(t, f, .8); ROOMS.C.sky.material.color.setRGB(.010 + 2.0 * f, .016 + 2.3 * f, .040 + 2.9 * f);
  RING.lit = RING.on ? (G.t % 3 < 1.9 ? 1 : 0) : 0; PHONE.l.intensity = .34 * RING.lit; PHONE.scr.material.emissive.setRGB(.95 * RING.lit, 1.15 * RING.lit, 1.7 * RING.lit); PHONE.position.z = 1.505 + (RING.buz > t ? .0008 * Math.sin(t * 700) : 0); if (RING.on && t > RING.next) { RING.next = t + 3; RING.buz = t + .85; [0, .5].forEach(function (w) { SND.play('buzz', { at: [.838, .83, 1.505], v: .85, wait: w, ref: 2.2, duck: .75, hold: .5 }); }); }
  // the torch: a little behind the eye's movement, as a hand is
  var on = P.on && !(P.dead > t) ? 1 : 0; if (on && hfNoise(t * 7, 91) > .985) on = .5; P.light = on; P.ty += wrap(P.yaw - P.ty) * near(11, dt); P.tp += (P.pitch - P.tp) * near(11, dt); var h = hand(t, 151), cs = Math.cos(P.yaw), sn = Math.sin(P.yaw);
  aim(camera.position.x + .15 * cs, camera.position.y - .16, camera.position.z - .15 * sn, P.tp + .02 + h.y * .012, P.ty + h.x * .014, on, t); torch.intensity = on ? TORCH * on * reach() : 0;
}
// the eye gets used to the torch: a near white wall is not burnt out, the far door is not lost
var seenI = 1;
function reach() { var o = torch.position, d = _d.copy(torch.target.position).sub(o).normalize(), a = Math.min(8.5, ROOMS.ray(o, d, 9)), w = Math.abs(d.y) > .6 ? .75 : 1; if (o.z + d.z * a < .15) w = 1.7; if (FIG.mon.g.visible && lightOn(MON.x, 1.5, MON.z) > .93) { a = Math.max(1, Math.hypot(MON.x - o.x, MON.z - o.z)); w = 1.25; } var v = w * cl(Math.pow(Math.max(.2, a) / 3, 1.15) * 1.25, .42, 3.6); seenI += (v - seenI) * .12; return seenI; }

/* ------------------------------------------------ the player, and the shadow that is his */
var LAG = { h: [], k: 0, on: 0, done: false, x: 0, z: 0, yaw: 0, ph: 0, still: 0 };
function shadow(dt) {
  var g = FIG.ghost, sp = Math.hypot(P.vx, P.vz), t = G.t; LAG.h.push([t, P.x, P.z, P.yaw, G.bob]); while (LAG.h.length > 2 && LAG.h[1][0] < t - .5) LAG.h.shift();
  // once only: behind the lamp his shadow comes after him, half a second late. And when he stops, it does not
  if (!LAG.done && G.power && LAMP.at === 'in' && LAMP.i === 1 && P.z < 2.75 && P.z > 1.7 && P.vz < -.4 && Math.cos(P.yaw) > .7 && !telOpen) { LAG.done = true; LAG.on = t + 6.5; torchOff(5.2); LAMP.flick = t + .35; SND.play('flick', { at: [0, 2.3, 3.1], v: .9, ref: 2.4, wet: .4 }); } var late = LAG.on > t; LAG.k += ((late ? 1 : 0) - LAG.k) * near(late ? 5 : 2, dt); var q = late ? LAG.h[0] : LAG.h[LAG.h.length - 1], ph = q[4]; g.g.position.set(q[1], 0, q[2]);
  if (late && sp < .08) { LAG.still += dt; var e = cl((LAG.still - .55) / .5, 0, 1); if (e > 0 && !LAG.said) { LAG.said = true; SND.play('step2', { at: [P.x, 0, P.z - .6], v: .55, wet: .4 }); G.fear = Math.max(G.fear, .4); } g.g.position.z -= .30 * sm(e); g.arm.rotation.x = -2.5 * sm(cl((LAG.still - 1.3) / .9, 0, 1)); ph += e * .4; } else { LAG.still = 0; g.arm.rotation.x = late ? 0 : .3 * Math.sin(ph / .66 * Math.PI); }
  g.g.rotation.y = q[3]; g.legs.forEach(function (l, i) { l.rotation.x = .42 * Math.min(1, sp / 1.2 + (late ? .4 : 0)) * Math.sin(ph / .66 * Math.PI + i * Math.PI); });
}
function hideIn(on) { var C = ROOMS.C; if (on) { P.hide = 1; P.hx = P.x; P.hz = P.z; P.free = false; SND.play('creak', { at: [.9, 1.2, 9.4], v: .7, r: 1.25, wet: .2 }); C.wdTo = 1; go((async function () { await wait(.55); P.hide = 2; await wait(.5); C.wdTo = 0; await wait(.35); SND.play('shut', { at: [.9, 1.2, 9.4], v: .5, r: 1.3 }); P.free = true; P.hide = 3; hint(P.on ? '<kbd>F</kbd> طفّ الكشاف' : 'اضغط <kbd>E</kbd> عشان تطلع', 5); })()); } else { P.hide = 0; C.wdTo = 1; P.x = .55; P.z = 9.30; P.free = true; SND.play('creak', { at: [.9, 1.2, 9.4], v: .6, r: 1.3, wet: .2 }); go(wait(1.1).then(function () { C.wdTo = 0; })); } }
var AIR = { v: 1, hold: false, out: 0 };
function breathing(dt) { var h = P.hide === 3 && KEY.Space && AIR.out < G.t; if (h && !AIR.hold) SND.play('suck', { v: .35, wet: .1 }); if (!h && AIR.hold) SND.play('exhale', { v: .4, wet: .1 }); AIR.hold = h; AIR.v = cl(AIR.v + dt * (h ? -1 / 11 : 1 / 5), 0, 1); if (AIR.v <= 0) { AIR.out = G.t + 1.6; } }
function move(dt) {
  var f = 0, s = 0, W = SET.sway ? 1 : .25; if (P.free) { f = (KEY.KeyW || KEY.ArrowUp ? 1 : 0) - (KEY.KeyS || KEY.ArrowDown ? 1 : 0); s = (KEY.KeyD ? 1 : 0) - (KEY.KeyA ? 1 : 0); P.yaw += ((KEY.ArrowLeft ? 1 : 0) - (KEY.ArrowRight ? 1 : 0)) * 1.9 * dt - EDGE * 2.1 * dt; } if (P.hide) f = s = 0;
  var n = Math.hypot(f, s) || 1, v = (KEY.ShiftLeft || KEY.ShiftRight ? 2.15 : 1.25), sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), tx = (-sn * f + cs * s) / n * v, tz = (-cs * f - sn * s) / n * v; P.vx += (tx - P.vx) * near(9, dt); P.vz += (tz - P.vz) * near(9, dt);
  var o = { x: P.x, z: P.z }; if (!P.hide) { P.x += P.vx * dt; P.z += P.vz * dt; ROOMS.push(P, .22); } var d = Math.hypot(P.x - o.x, P.z - o.z); if (d > .2) d = 0; G.walked += d; if (d > .0004) G.bob += d; if (G.walked > .66) { G.walked = 0; SND.play('step' + (Math.random() * 4 | 0), { v: KEY.ShiftLeft ? .34 : .20, wet: ROOMS.region(P.x, P.z) === 'bath' ? .7 : .3, r: .94 + Math.random() * .12 }); }
  if (G.lookAt) { var q = G.lookAt, yw = Math.atan2(P.x - q[0], P.z - q[2]), pt = Math.atan2(q[1] - P.y, Math.hypot(q[0] - P.x, q[2] - P.z)); P.yaw += wrap(yw - P.yaw) * near(4, dt); P.pitch += (pt - P.pitch) * near(4, dt); }
  if (P.back && P.z < P.back) P.z += (P.back - P.z) * near(2.2, dt); G.shake *= Math.exp(-5 * dt); var h = hand(G.t, 101), k = G.shake * .05, w = G.bob / .66 * Math.PI, br = Math.sin(G.t * 1.5) * .005 * (AIR.hold ? 0 : 1); camera.near = .03; camera.far = 24;
  if (G.peepView) { look(.004 * h.x, 1.53, -.12, -.05 + .01 * h.y, .02 + .012 * h.x, 0, 84); return; }
  if (P.hide === 1 || P.hide === 2) { P.yaw += wrap(Math.PI / 2 - .06 - P.yaw) * near(4, dt); P.pitch += (-.02 - P.pitch) * near(4, dt); } if (P.hide > 1) { P.x += (1.02 - P.x) * near(5, dt); P.z += (9.17 - P.z) * near(5, dt); P.yaw += wrap(cl(wrap(P.yaw - Math.PI / 2), -1.02, .75) - wrap(P.yaw - Math.PI / 2)) * near(9, dt); P.pitch = cl(P.pitch, -.5, .5); look(P.x, 1.40 + br, P.z, P.pitch + .003 * h.y * W + k * Math.sin(G.t * 71), P.yaw + .004 * h.x * W, .004 * h.r, 66); return; }
  look(P.x + cs * .010 * Math.sin(w) * W, P.y + br - .020 * Math.abs(Math.sin(w)) * W, P.z, P.pitch + .004 * h.y * W + k * Math.sin(G.t * 71), P.yaw + .005 * h.x * W + k * Math.sin(G.t * 53 + 1), (.006 * h.r + .003 * Math.sin(w)) * W + k * .6 * Math.sin(G.t * 61), 66);
}
function door(dt) { var t = G.t, j = 0; DOOR.j = DOOR.j.filter(function (k) { return t - k[0] < 1; }); DOOR.j.forEach(function (k) { j += hfJolt(t, k[0], k[1]); }); doorGroup.position.z = -FZ + .0022 * j; DOOR.open = mix(DOOR.open, DOOR.to, near(1.5, dt)); doorPivot.rotation.y = DOOR.open; var u = t - DOOR.lev, l = DOOR.lev && u < 1.3 && u > 0 ? .5 * Math.sin(Math.PI * cl(u / .45, 0, 1)) + .6 * Math.sin(Math.PI * cl((u - .5) / .6, 0, 1)) : 0; leverPivot.rotation.z = -Math.max(0, l); var C = ROOMS.C; C.wdV = (C.wdV || 0) + ((C.wdTo || 0) - (C.wdV || 0)) * near(5, dt); C.wd[0].rotation.y = -1.45 * C.wdV; C.wd[1].rotation.y = 1.45 * C.wdV; BOX.sh = (BOX.sh || 0) + ((BOX.shut || 0) - (BOX.sh || 0)) * near(16, dt); BOX.lid.rotation.x = -1.86 * (1 - BOX.sh); }
// only the rooms that can be seen are drawn
function rooms() { var r = ROOMS.region(P.x, P.z), f = V(0, 0, 0); camera.getWorldDirection(f); ROOMS.room.visible = r === 'room' || r === 'hall' && (P.z > 6.2 || f.z > -.30); ROOMS.bath.visible = r === 'bath' || r === 'hall' && P.z > 1.4 || r === 'room' && false; }
// the little arrow over the music box
function arrow() { var a = $('arrow'), v = _b.set(.88, .985, 1.36), d = Math.hypot(P.x - .88, P.z - 1.36), ok = G.mode === 'play' && P.free && !P.hide && use('box').on && !use('phone').on && d < 3.1 && ROOMS.region(P.x, P.z) === 'hall' && !MON.on; if (ok) { v.project(camera); ok = v.z < 1 && Math.abs(v.x) < .96 && Math.abs(v.y) < .92; if (ok) a.style.transform = 'translate(-50%,-100%) translate(' + ((v.x * .5 + .5) * innerWidth).toFixed(1) + 'px,' + ((-v.y * .5 + .5) * innerHeight + 4 * Math.sin(G.t * 3.4)).toFixed(1) + 'px)'; } a.style.opacity = ok ? cl((3.1 - d) / .6, 0, 1) : 0; }

/* ------------------------------------------------ the clock */
var lastT = 0, fr = 0, boxA = 0;
function frame(now) {
  requestAnimationFrame(frame); var ms = now - lastT; lastT = now; if (G.mode === 'load' || document.hidden) return; var dt = Math.min(.05, ms / 1000); if (G.fast) dt = Math.min(.05 * G.fast, dt * G.fast); if (G.mode === 'pause') return; G.t += dt; fr++; PIC2.pace(ms);
  if (G.mode === 'menu') { P.x = 0; P.z = 6.3 - .5 * Math.sin(G.t * .07); P.yaw = .05 * Math.sin(G.t * .11); P.pitch = -.03; if (G.t > G.nextBolt) { G.nextBolt = G.t + 7 + Math.random() * 6; G.flash.push([G.t, .9], [G.t + .13, .6]); } }
  tick(); breathing(dt); move(dt); door(dt); monster(dt); shadow(dt); if (!G.peepView) { bathFrame(dt, G.t); bugs(dt, G.t); PORT.frame(dt, G.t); } lights(dt); knFrame(dt); ambFrame(dt); if (!G.peepView) rooms(); boxA += dt * 1.15 * (BOX.slow === undefined ? 1 : BOX.slow); setBox(boxA); FLAT.sway(G.t); if (G.mode === 'play' && !MON.on && !G.jump) G.fear = mix(G.fear, 0, near(.5, dt));
  pick(); arrow(); if (cur && cur.hold && KEY.KeyE) { holdV += dt / cur.hold; if (holdV >= 1) { var u = cur; holdV = 0; if (u.id !== 'sw') KEY.KeyE = false; u.act(); } } else holdV = Math.max(0, holdV - dt * 3); var hv = P.hide === 3 && AIR.v < .995 ? AIR.v : holdV; $('hold').style.opacity = hv > .01 ? 1 : 0; $('hold').firstElementChild.style.width = hv * 100 + '%';
  if (G.t > capT) $('cap').classList.remove('on'); if ($('hint').className && G.t > hintT) $('hint').className = ''; var md = MON.on ? Math.hypot(P.x - MON.x, P.z - MON.z) : 9, U = PIC2.u; U.near_.value += (cl(1.25 - md / 3.4, 0, 1) * (P.hide ? .35 : 1) - U.near_.value) * near(3, dt); SND.level('beat', G.mode === 'play' ? cl(Math.max(G.fear, U.near_.value) * 1.15 - .25, 0, .9) : 0, .3);
  veil.v += (veil.to - veil.v) * near(veil.k, dt); if (Math.abs(veil.v - veil.to) < .004) veil.v = veil.to; $('veil').style.opacity = veil.v; U.fear.value = G.fear; U.ex.value = 1.18; if (G.mode === 'play' || G.mode === 'menu') draw();
  var f = V(0, 0, 0); camera.getWorldDirection(f); SND.ear(camera, f, V(0, 1, 0).applyQuaternion(camera.quaternion));
}
// the torch's shadows in one picture, the bulb's in the next. His own shadow belongs to the bulb only: the torch is in his hand
function draw() { var inn = !G.peepView && LAMP.at === 'in', bulb = inn && lampL.intensity > .01 && (fr & 1); FIG.ghost.g.visible = !!bulb && !P.hide; if (bulb) lampL.shadow.needsUpdate = true; else if (!G.peepView) { torch.shadow.needsUpdate = P.light > 0; if (LAMP.at === 'out') lampL.shadow.needsUpdate = true; } ROOMS.mirror(); PIC2.draw(G.t); }

/* ------------------------------------------------ hands on the keys */
function lock() { var c = renderer.domElement; if (!c.requestPointerLock) return; try { var r = c.requestPointerLock(); r && r.catch && r.catch(function () {}); } catch (e) {} }
var hadLock = false, EDGE = 0;   // EDGE: where the mouse cannot be held (the preview pane), the screen's sides keep turning the view
document.addEventListener('mouseleave', function () { EDGE = 0; });
addEventListener('mousemove', function (e) { if (G.mode !== 'play' || !P.free || telOpen) return; EDGE = document.pointerLockElement ? 0 : e.clientX / innerWidth * 2 - 1; EDGE = Math.abs(EDGE) > .72 ? (Math.abs(EDGE) - .72) / .28 * Math.sign(EDGE) : 0; var s = .0021 * SET.mouse; P.yaw = wrap(P.yaw - cl(e.movementX, -160, 160) * s); P.pitch = cl(P.pitch - cl(e.movementY, -160, 160) * s, -1.3, 1.35); });
addEventListener('mousedown', function () { if (G.mode === 'play' && !telOpen && !document.pointerLockElement) lock(); });
addEventListener('keydown', function (e) {
  if (/^(Arrow|Space|Tab)/.test(e.code) && G.mode === 'play') e.preventDefault(); if (e.repeat) return; KEY[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') { if (!$('set').classList.contains('hide')) return settings(false); if (G.mode === 'play' && !document.pointerLockElement) pause(true); else if (G.mode === 'pause') pause(false); } if (G.mode !== 'play') return;
  if (e.code === 'KeyF' && (P.free || telOpen)) { P.on = !P.on; SND.play('torch', { v: .5, wet: .15 }); }
  if (e.code === 'KeyQ' && !telOpen && P.free && G.has) { G.mail = false; openTel(); } else if (telOpen && (e.code === 'KeyE' || e.code === 'KeyQ')) closeTel(); else if (e.code === 'KeyE') { if (P.hide === 3) hideIn(false); else if (cur && !cur.hold) cur.act(); }
  if (telOpen && /^(Digit|Numpad)[12]$/.test(e.code)) reply(+e.code.slice(-1) - 1);
});
addEventListener('keyup', function (e) { KEY[e.code] = false; }); addEventListener('blur', function () { KEY = {}; if (G.mode === 'play' && !DEV) pause(true); });
document.addEventListener('pointerlockchange', function () { if (document.pointerLockElement) hadLock = true; else if (hadLock) { hadLock = false; if (G.mode === 'play') pause(true); } });
function pause(on) { if (on === (G.mode === 'pause')) return; G.mode = on ? 'pause' : 'play'; document.body.style.cursor = on ? '' : 'none'; EDGE = 0; $('pause').classList.toggle('hide', !on); settings(false); SND.pause(on); if (!on) lock(); else document.exitPointerLock && document.exitPointerLock(); }

/* ------------------------------------------------ settings: kept for the next time */
try { Object.assign(SET, JSON.parse(localStorage.taftah || '{}')); } catch (e) {}
function apply(k) { if (k === 'quality') PIC2.quality(SET.quality); else if (/^(all|music|sfx|voice)$/.test(k)) SND.vol(k, SET[k]); PIC2.u.bright.value = SET.bright; try { localStorage.taftah = JSON.stringify(SET); } catch (e) {} }
function settings(on) { $('set').classList.toggle('hide', !on); }
document.querySelectorAll('#set [data-k]').forEach(function (i) { var k = i.dataset.k, o = i.parentElement.querySelector('output'), show = function () { if (o) o.textContent = Math.round(SET[k] * 100) + '٪'; }; if (i.type === 'checkbox') i.checked = SET[k]; else if (i.type === 'range') i.value = SET[k] * 100; else i.value = SET[k]; show(); i.oninput = function () { SET[k] = i.type === 'checkbox' ? i.checked : i.type === 'range' ? i.value / 100 : i.value; show(); apply(k); }; });
$('full').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () {}); };
document.querySelectorAll('.toset').forEach(function (b) { b.onclick = function () { settings(true); }; }); $('setx').onclick = function () { settings(false); };
$('resume').onclick = function () { pause(false); }; $('restart').onclick = function () { $('pause').classList.add('hide'); begin('start'); }; $('tomenu').onclick = function () { location.reload(); };
async function begin(cp) { lock(); $('start').disabled = true; await SND.start(); SND.pause(false); ['menu', 'end', 'pause'].forEach(function (i) { $(i).classList.add('hide'); }); settings(false); $('hud').classList.remove('hide'); veil.v = 1; reset(cp || 'start'); G.mode = 'play'; EDGE = 0; document.body.style.cursor = 'none'; $('start').disabled = false; go(story(cp || 'start')); }
$('start').onclick = function () { begin(DEV && Q.get('from') || 'start'); }; $('again').onclick = function () { begin('start'); }; $('back').onclick = function () { begin(G.cp); };

/* ------------------------------------------------ first light */
(async function () {
  var t0 = performance.now(), lap = function (n) { if (DEV) console.log(n, Math.round(performance.now() - t0)); }; await Promise.all([400, 500, 600, 700].map(function (w) { return document.fonts.load(w + ' 40px "IBM Plex Sans Arabic"', 'أ'); })); SND.load();
  var prog = function (a, b) { return function (u) { $('start').textContent = 'أجهّز الشقة ' + Math.round(100 * (a + b * u)) + '%'; }; };
  await setReady([['tall_head', SK.dark]]); prepare(); ROOMS.build(); var man = new Image(); await new Promise(function (a, b) { man.onload = a; man.onerror = b; man.src = 'tx/man.png'; }); FIG.build(man); PEEP.build(); await PORT.load(); lap('built');
  Object.assign(MON, { g: FIG.mon.g }); var figs = [FIG.mon.g, FIG.dad.g, FIG.paw, FIG.ghost.g], own = [doorPivot, visitor.g, PIC, STAND, PHONE, BOX, landing, camera, chair, FLAT.coat, ROOMS.bath, ROOMS.room, ROOMS.hall].concat(ROOMS.own, figs, FLAT.bulbs.map(function (b) { return b.w; }), prints.ceil.map(function (p) { return p.m[0]; }));
  ROOMS.bath.visible = ROOMS.room.visible = landing.visible = true; lighten(); weld(scene, own); [ROOMS.bath, ROOMS.room, ROOMS.hall].forEach(function (g) { weld(g, ROOMS.own); }); [ROOMS.B.leaf, ROOMS.H.live, ROOMS.H.dead, chair, FLAT.coat, BOX.cyl].forEach(function (g) { weld(g, []); }); weld(landing, PEEP.own()); weld(BOX, [BOX.cyl, BOX.bar, BOX.fan, BOX.key, BOX.mir, BOX.lid]); weld(doorGroup, [leverPivot, window.leverOut]); lap('welded');
  HALLSET = scene.children.filter(function (o) { return !o.isLight && o.visible && o !== landing && figs.indexOf(o) < 0 && o !== camera && OLD_OUT.indexOf(o) < 0 && LB.indexOf(o) < 0 && !(o.isObject3D && !o.isMesh && !o.isGroup && !o.isPoints); });
  night.color.setRGB(.30, .46, 1); night.groundColor.setRGB(.035, .055, .13); PIC2.size(); reset('start'); Object.keys(SET).forEach(apply);
  // every kind of picture once, so nothing has to be prepared in the middle of a fright
  figs.forEach(function (g) { g.visible = true; }); P.on = true; prints.ceil[0].m[0].visible = true; ROOMS.bath.visible = ROOMS.room.visible = true; ROOMS.B.eyeW.visible = ROOMS.C.lump.visible = ROOMS.H.dead.visible = true; FIG.mon.g.position.set(0, 0, 7); hallLights(true); landing.visible = true; move(.01); lights(.01); await PIC2.warm(prog(0, .72)); lap('warm'); [torch, bolt, lampL].forEach(function (l) { l.shadow.needsUpdate = true; }); PIC2.draw(0); lap('drawn'); lampAt('out'); hallLights(false); G.peepView = true; FIG.mon.g.position.set(0, 0, -1.8); move(.01); lights(.01); await PIC2.warm(prog(.80, .16)); lampL.shadow.needsUpdate = true; PIC2.draw(0); G.peepView = false; hallLights(true); figs.forEach(function (g) { g.visible = false; }); reset('start'); lap('peep');
  await SND.ready; P.on = false; G.nextBolt = 2; veil.v = veil.to = 0; G.mode = 'menu'; $('start').disabled = false; $('start').textContent = 'ابدأ'; console.log('ready in', Math.round(performance.now() - t0), 'ms; calls', PIC2.calls, 'tris', PIC2.tris);
})().catch(function (e) { console.error(e && e.stack || e); $('start').textContent = 'ما اشتغلت، حدّث الصفحة'; });
requestAnimationFrame(frame);
renderer.domElement.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (G.mode === 'end') return; G.run++; G.mode = 'load'; var n = +(sessionStorage.lost || 0); if (n < 2) { sessionStorage.lost = n + 1; location.reload(); } else { $('menu').classList.remove('hide'); $('hud').classList.add('hide'); $('start').disabled = true; $('start').textContent = 'كرت الشاشة توقف، سكّر البرامج الثانية وحدّث الصفحة'; } });
