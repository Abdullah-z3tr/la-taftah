// The little lens in the door. Every look is another scene; he shows himself in pieces: an edge, a hand, a leg, and his face only for a blink.
var PEEP = (function () {
  var S = { v: 0, busy: false, seen: {}, eye: { value: 0 }, lid: { value: 0 }, scr: { value: 0 } }, L = {}, K;
  S.build = function () {
    K = ROOMS.kit; var g = landing, wood = K.std(0x3a2417, .55, { envMap: null }), r = K.rnd(91), i;
    // the neighbour's door, across the landing
    K.box(g, -1.60, -1.54, 0, 2.12, -2.90, -2.84, wood); K.box(g, -.72, -.66, 0, 2.12, -2.90, -2.84, wood); K.box(g, -1.60, -.66, 2.06, 2.12, -2.90, -2.84, wood); L.dark = K.mk(g, new THREE.PlaneGeometry(.82, 2.06), new THREE.MeshBasicMaterial({ color: 0x000000 }), -1.13, 1.03, -2.893, false);
    L.leaf = K.group(g, -1.54, 0, -2.872); K.box(L.leaf, 0, .82, .01, 2.055, -.018, .018, wood); [[.24, .90], [1.06, 1.88]].forEach(function (y) { K.box(L.leaf, .12, .70, y[0], y[1], .018, .024, M.darkWood, .003); }); K.cyl(L.leaf, .010, .010, .11, M.metal, .73, 1.02, .058).rotation.z = Math.PI / 2; K.cyl(L.leaf, .009, .009, .04, M.metal, .77, 1.02, .036).rotation.x = Math.PI / 2;
    var c = K.cv(320, 120), a = c.g; a.fillStyle = '#b39a5c'; a.fillRect(0, 0, 320, 120); a.strokeStyle = '#5d4a22'; a.lineWidth = 6; a.strokeRect(8, 8, 304, 104); K.ink(a, 'أبو سعد', 160, 80, 60, 700, '#20160a'); var pl = K.wallp(L.leaf, .22, .083, K.std(0xffffff, .5, { map: K.tex(c), envMap: null }), .41, 1.52, .0205);
    // what was pulled out of there, later
    var b = K.cv(512, 512), q = b.g; q.filter = 'blur(2px)'; for (i = 0; i < 90; i++) { q.strokeStyle = 'rgba(70,7,5,' + (.10 + .22 * r()) + ')'; q.lineWidth = 2 + 24 * r() * r(); q.beginPath(); var x0 = 120 + 60 * r(); q.moveTo(x0, 40 + 40 * r()); q.bezierCurveTo(x0 + 10, 220, 200 + 90 * r(), 300, 400 + 60 * r(), 380 + 60 * r()); q.stroke(); } q.filter = 'none'; K.hand(q, 170, 130, 34, .2, .9, 70, r); K.hand(q, 280, 290, 32, 1.1, .8, 60, r);
    L.trail = K.mk(g, new THREE.PlaneGeometry(2.0, 1.5), new THREE.MeshStandardMaterial({ map: K.tex(b), transparent: true, depthWrite: false, roughness: .25 }), -.55, .003, -2.10, false); L.trail.rotation.x = -Math.PI / 2; L.own = [L.leaf, L.trail, L.dark]; S.neighbour(false);
  };
  S.own = function () { return L.own; };
  S.neighbour = function (taken) { L.leaf.rotation.y = taken ? .95 : 0; L.trail.visible = !!taken; S.taken = !!taken; };

  function on(v, why) { S.v = v; if (why) SND.play(why, { v: .4, lp: 3200 }); }
  async function flick(n) { for (var i = 0; i < n; i++) { on(.12, 'flick2'); await wait(.05 + .07 * Math.random()); on(1); await wait(.06 + .10 * Math.random()); } }
  function put(f, x, y, z, ry, q) { f.g.visible = true; f.g.position.set(x, y, z); f.g.rotation.y = ry; f.pose(q || {}); lampL.shadow.needsUpdate = true; }
  function off() { FIG.mon.g.visible = FIG.dad.g.visible = FIG.paw.visible = false; lampL.shadow.needsUpdate = true; }
  function each(sec, f) { return (async function () { var t0 = G.t; while (G.t - t0 < sec) { f((G.t - t0) / sec); lampL.shadow.needsUpdate = true; await wait(0); } f(1); })(); }

  S.scene = {
    // nobody. Then steps, far up the stairs
    empty: async function () { await wait(1.8); await flick(2); SND.play('step1', { at: [1.4, 3.2, -2.4], v: .8, wet: 1, ref: 2 }); await wait(.7); SND.play('step2', { at: [1.6, 3.6, -2.4], v: .6, wet: 1, ref: 2 }); await wait(1.7); },
    // his father, from behind. He does not turn round
    back: async function () { put(FIG.dad, -.12, 0, -1.55, Math.PI, { bend: .05, hx: .10 }); await wait(2.4); on(0, 'flick'); await wait(.35); put(FIG.dad, -.06, 0, -1.18, Math.PI, { bend: .05, hx: .14, hz: .20 }); on(1); await wait(1.5); on(0, 'flick2'); await wait(.45); off(); on(1); SND.play('iron', { v: .30, wet: .8, duck: .6 }); await wait(1.5); },
    // black. And then the black blinks
    black: async function () { S.eye.value = 1; S.lid.value = 0; await wait(2.3); await each(.13, function (u) { S.lid.value = u; }); SND.play('skin', { v: .35, r: 1.5, lp: 2600 }); await wait(.07); await each(.20, function (u) { S.lid.value = 1 - u; }); await wait(.9); SND.play('breath', { at: [0, 1.5, -.2], v: 1, wet: .3, duck: .4, hold: 1 }); await each(.10, function (u) { S.lid.value = u; }); await each(.12, function (u) { S.lid.value = 1 - u; }); await wait(.8); on(0); S.eye.value = 0; },
    // nails on the other side of the glass
    scratch: async function () { var p = FIG.paw; p.visible = true; SND.play('scratch', { at: [0, 1.5, -.15], v: 1.1, wet: .3, duck: .45, hold: 2 }); for (var k = 0; k < 3; k++) { var x = [-.03, .05, -.01][k]; await each([.55, .45, .75][k], function (u) { p.rotation.set(-.12, .2 * k, x * 3); p.position.set(x, 1.60 - .24 * io2(u), -.36); S.scr.value = k / 3 + u / 3; }); } await each(.4, function (u) { p.position.y = 1.36 - .6 * u; }); p.visible = false; await wait(1.1); await flick(1); await wait(.4); },
    // empty again, but the edge of the picture has fingers
    hand: async function () { var p = FIG.paw; await wait(1.5); p.visible = true; await each(1.9, function (u) { p.rotation.set(.1, 2.7, 2.9 + .05 * Math.sin(u * 7)); p.position.set(.08, 2.22 - .44 * io2(u), -.55); }); await wait(.9); SND.play('crack1', { at: [0, 2.3, -.5], v: .8, wet: .5 }); await each(.28, function (u) { p.position.y = 1.78 + .6 * u * u; }); p.visible = false; await wait(.8); await flick(2); },
    // too long for the stairs: only the hem, the shins and a hand
    leg: async function () { on(.9); SND.play('bare0', { at: [1, 1, -2.2], v: 1, wet: .8, ref: 2 }); await each(3.0, function (u) { var x = mix(.55, 1.65, u), st = Math.max(0, Math.floor((x + .30) / .27)) * .165; put(FIG.mon, x, st, -2.36, Math.PI / 2, { bend: .25, walk: u * 11, st: 1, af: [.1, .1] }); }); SND.play('bare2', { at: [1.5, 1.6, -2.2], v: .9, wet: .8, ref: 2 }); off(); await wait(1.1); },
    // the edge of a face, from the side, looking in. It draws back at once
    edge: async function () { await wait(1.6); put(FIG.mon, .37, -.80, -.62, -.50, { bend: .06, hz: -.20, hx: .02 }); FIG.face.emissive.setRGB(.13, .09, .055); on(.6); await wait(.55); on(0, 'flick'); await wait(.12); off(); FIG.face.emissive.setRGB(0, 0, 0); on(1); await wait(1.5); },
    // the neighbour's door is open
    neighbour: async function () { await wait(1.4); SND.play('creak', { at: [-1.1, 1.2, -2.8], v: .9, wet: .8, ref: 2, duck: .6 }); await wait(1.3); await flick(3); await wait(1.3); },
    // for the eighth part of a second
    face: async function () { await wait(1.7); await flick(2); on(0, 'flick'); await wait(.9); put(FIG.mon, .04, -.86, -.66, .02, { bend: .06, hz: -.20 }); FIG.face.emissive.setRGB(.26, .19, .12); on(.7); SND.play('scare', { v: .8, duck: .1, hold: 1.4 }); jolt(1); await wait(.15); on(0); off(); FIG.face.emissive.setRGB(0, 0, 0); await wait(.9); }
  };
  var order = ['back', 'empty', 'hand', 'black', 'leg', 'scratch', 'edge', 'empty'];
  S.next = function () { for (var i = 0; i < order.length; i++) if (!S.seen[order[i]]) return order[i]; return order[Math.random() * order.length | 0]; };
  S.reset = function () { S.busy = false; S.seen = {}; S.v = 0; S.eye.value = S.lid.value = S.scr.value = 0; S.neighbour(false); };
  // look through it. The house is left alone meanwhile
  S.look = async function (name, after) {
    if (S.busy) return; S.busy = true; S.seen[name] = 1; P.free = false; $('hint').className = ''; try {
      dark(1, 10); await wait(.32); var mv = FIG.mon.g.visible; lampAt('out'); hallLights(false); G.peepView = true; $('dot').style.opacity = 0; PIC2.u.peep.value = 1; off(); S.v = 1; lampL.shadow.needsUpdate = true; SND.level('rain', .15, .3); SND.level('ac', 0, .3); dark(0, 7); await wait(.5);
      await S.scene[name](); dark(1, 12); await wait(.30);
    } finally { off(); FIG.face.emissive.setRGB(0, 0, 0); S.eye.value = 0; S.v = 0; G.peepView = false; $('dot').style.opacity = ''; PIC2.u.peep.value = 0; hallLights(true); lampAt('in'); FIG.mon.g.visible = mv; SND.level('rain', .55); SND.level('ac', G.power ? .5 : 0); S.busy = false; }
    P.z = Math.max(P.z, .62); P.pitch = 0; dark(0, 7); if (after) await after(); P.free = true; G.peeped = name;
  };
  return S;
})();
