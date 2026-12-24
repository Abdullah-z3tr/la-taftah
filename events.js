// What happens to the house by itself: the clock that a knock moves, the knocking that loses patience, the neighbour behind the wall, the bathroom, and things that are not where they were.

/* ------------------------------------------------ time. It stands still; every knock on the door moves it two minutes */
var CLOCK = { m: 187 };
function clockSet(m) { CLOCK.m = m; ROOMS.time(m); $('clk').textContent = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }

/* ------------------------------------------------ the front door. kind 0 knuckles, 1 the side of a fist, 2 the whole weight */
function rap(kind, v, k) { var n = kind > 1 ? 'bang' : kind ? 'fist' + k % 2 : 'rap' + k % 3; SND.play(n, { at: [0, 1.30, -.05], v: v, ref: 5, roll: .55, wet: .55, duck: kind > 1 ? .30 : .45, hold: .55, r: .97 + .06 * Math.random() }); DOOR.j.push([G.t, [.8, 1.7, 2.8][kind]]); if (kind) jolt(kind > 1 ? .4 : .15); }
async function knock(n, kind, v, gap, still) { for (var i = 0; i < n; i++) { rap(kind, v, i); await wait(gap * (.94 + .12 * Math.random())); } if (!still) clockSet(CLOCK.m + 2); }
// while nobody comes, it knocks harder and more often. When the player stands at the door it calms down
var KN = { on: false, lvl: 0, at: 0, n: 0 };
function knStart(lvl) { KN.on = true; KN.lvl = lvl || 0; KN.at = G.t + 7; KN.n = 0; }
function knStop() { KN.on = false; }
function knFrame(dt) {
  if (!KN.on || PEEP.busy || telOpen) return; var close = P.z < 2.4 && ROOMS.region(P.x, P.z) === 'hall'; KN.lvl = cl(KN.lvl + dt * (close ? -.09 : .021), 0, 1); if (G.t < KN.at) return;
  var l = KN.lvl, kind = l < .34 ? 0 : l < .72 ? 1 : 2, n = l < .34 ? 3 : l < .6 ? 4 : l < .85 ? 5 : 7; KN.n++; KN.at = G.t + mix(9.5, 4.2, l) + (close ? 3 : 0); knock(n, kind, mix(.95, 1.75, l), mix(.62, .27, l)).catch(function () {});
  if (l > .55 && Math.random() < .5) { DOOR.lev = G.t + .5; SND.play('lever', { at: [-.36, 1.08, 0], v: .9, wait: .5, ref: 2.5 }); }
}

/* ------------------------------------------------ the neighbour. Two knocks: it is your father. Three: it is not */
var WALL = [-1.25, 1.25, 5.55];
async function tap(n, txt) { for (var i = 0; i < n; i++) { SND.play('wall' + i % 3, { at: WALL, v: 1.5, ref: 3, wet: .3, duck: .6, hold: .6 }); await wait(.62); } if (txt !== false) say(txt || { 2: '(دقتين على الجدار)', 3: '(ثلاث دقات على الجدار)' }[n], 3, ''); }
function jar(id, txt, sec, bad) { SND.play(id, { at: WALL, v: 1.9, ref: 3.2, lp: bad ? 2400 : 1900, wet: .30, duck: .32 }); say(txt, sec || SND.len(id) + .4, bad ? 'من ورا الجدار' : 'أبو سعد، من ورا الجدار', bad); return wait(SND.len(id) + .2); }
// the voice at the front door
function door_(id, txt, o) { o = o || {}; SND.play(id, { at: [0, 1.6, -.25], v: o.v || 1.7, ref: 4.2, roll: .6, lp: o.lp || 3800, wet: .42, duck: .28, wait: o.wait }); say(txt, SND.len(id) + .5, o.who || 'من ورا الباب', o.red); return wait(SND.len(id) + .15); }

/* ------------------------------------------------ the bathroom. Nobody has to go in */
var BATH = {};
function bathReset() { Object.assign(BATH, { t: 0, lamp: 0, cur: 0, curTo: 0, dirty: true, sil: 0, grip: 0, eyes: 0, lid: 0, eyeW: 0, poke: 0, crack: false, turn: 0, visits: 0, was: false, slam: 0 }); var B = ROOMS.B; ROOMS.curtain(0); B.grip.visible = true; B.grip.position.y = B.T.h + .012; B.mir.u.fog.value = .95; B.mir.u.crack.value = 0; B.behind = false; B.lid.rotation.x = 0; B.eyeW.visible = false; B.on = false; B.leaf.rotation.y = -.10; use('curtain').on = true; use('lid').on = true; use('mirror').on = true; }
function bathFrame(dt, t) {
  var B = ROOMS.B, here = ROOMS.region(P.x, P.z) === 'bath', u = B.mir.u; if (!R_near()) { BATH.lamp = 0; SND.level('hum', 0, .3); if (!here) BATH.was = false; }
  if (here && !BATH.was) { BATH.was = true; BATH.visits++; BATH.t = t; if (BATH.visits === 1 && G.power) { BATH.show = t + .25; } SND.play('bug', { at: [2.2, .05, 5.4], v: .6, wet: .4 }); }
  // the first time the lamp wakes up, there is somebody behind the curtain
  var k = 0, s = t - BATH.show; if (BATH.show && s > 0 && s < 3.6) { k = s < .10 || s > .22 && s < .34 || s > .62 && s < 2.4 ? 1 : 0; if (s > 2.4) k = hfNoise(t * 21, 7) > .55 ? .8 : 0; if (!BATH.shown && s > .62) { BATH.shown = 1; SND.play('iron', { v: .5, wet: .7, duck: .35, hold: 1.4 }); G.fear = Math.max(G.fear, .5); } if (k && !BATH.k) SND.play('flick' + (s > .5 ? '' : '2'), { at: [1.95, 2.3, 4.75], v: .5 }); } else if (BATH.show && s >= 3.6 && G.power && here) k = hfNoise(t * 5, 13) > .86 ? 0 : .30 + .08 * hfNoise(t * 17, 5);
  BATH.k = k; BATH.lamp = k; SND.level('hum', here && k ? .8 : 0, .15); B.lamp.material.emissive.setRGB(3.2 * k, 2.3 * k, 1.2 * k); var sil = BATH.show && s > 0 && s < 2.45 && BATH.cur < .05 ? k : 0; B.cm.emissive.setRGB(.44 * sil, .27 * sil, .115 * sil);
  BATH.cur += (BATH.curTo - BATH.cur) * near(4.5, dt); if (Math.abs(BATH.curTo - BATH.cur) > .004 || BATH.dirty) { ROOMS.curtain(BATH.cur); BATH.dirty = false; }
  if (!here && P.z > 3) return; var cam = camera.position;
  // fingers on the tub let go one moment after they are seen
  if (BATH.curTo && B.grip.visible) { BATH.grip += dt; var g = cl((BATH.grip - .75) / .5, 0, 1); B.grip.position.y = B.T.h + .012 - .20 * g * g; B.grip.position.x = B.T.x0 + .055 + .05 * g; if (g >= 1) B.grip.visible = false; }
  // two eyes in the missing tile: they are there in the dark and gone in the light
  var e = B.eyeH, lit = P.light > .3 && lightOn(e.position.x, e.position.y, e.position.z) > .955 && here; BATH.eyes = lit ? Math.min(1, BATH.eyes + dt * 6) : Math.max(0, BATH.eyes - dt * .5); e.position.z = ROOMS.size.BZ1 - .006 + .06 * BATH.eyes; e.visible = BATH.eyes < .98; e.children.forEach(function (q) { q.lookAt(cam); });
  // the drain
  var pd = Math.hypot(P.x - 2.10, P.z - 4.22), pl = P.light > .3 && lightOn(2.1, 0, 4.22) > .93 && here; BATH.poke += ((pl || pd < .55 ? 1 : 0) - BATH.poke) * near(pl ? 7 : 1.2, dt); B.poke.position.y = -.015 - .10 * BATH.poke; B.poke.visible = BATH.poke < .95; B.grate.rotation.z = -.42 * (1 - BATH.poke * .8); if (BATH.poke > .3 && !BATH.p1 && here) { BATH.p1 = 1; SND.play('shut', { at: [2.1, 0, 4.22], v: .5, r: 1.6, wet: .5 }); }
  // the toilet
  BATH.lid += ((BATH.lidTo || 0) - BATH.lid) * near(3.2, dt); B.lid.rotation.x = 1.72 * BATH.lid; if (BATH.lidTo) { BATH.eyeW += dt; B.eyeW.visible = BATH.eyeW < 3.2; B.eyeW.position.y = .334 + .040 * cl((BATH.eyeW - .5) / .6, 0, 1) - .06 * cl((BATH.eyeW - 2.8) / .3, 0, 1); B.eyeW.lookAt(cam); }
  // the mirror: wiped, it says one thing. Who turns round sees nobody; who looks again sees him
  if (BATH.wipe) { u.fog.value = Math.max(.10, u.fog.value - dt * .55); var d = Math.hypot(P.x - B.mir.x, P.z - B.mir.z), f = V(0, 0, 0); camera.getWorldDirection(f); if (BATH.wipe === 1 && f.z > .3) { BATH.wipe = 2; SND.play('breath', { at: [P.x, 1.6, P.z - .3], v: 1, wet: .4 }); } else if (BATH.wipe === 2 && f.z < -.72 && d < 2.0) { BATH.wipe = 3; BATH.bt = t; B.behind = true; SND.play('third', { v: .7, wet: .6, duck: .3 }); } else if (BATH.wipe === 3 && t - BATH.bt > 1.15) { BATH.wipe = 4; B.behind = false; u.crack.value = 1; SND.play('mirror', { at: [B.mir.x, 1.5, B.mir.z], v: 1.2, wet: .5, duck: .2, hold: 1.2 }); jolt(.8); torchOff(.5); } }
  if (B.behind) { var m = FIG.mon; m.g.position.set(cl(P.x + .28, 1.4, 2.2), -.12, Math.min(P.z + .62, 5.3)); m.g.rotation.y = Math.PI; m.pose({ bend: .95, hx: .1, hz: .18, af: [.35, .2], ae: [.5, .3] }); FIG.face.emissive.setRGB(.05, .045, .04); }
  u.lit.value = .05 + .9 * k + .5 * P.light * (here ? 1 : 0); B.fan.rotation.x += dt * (G.power ? 1.7 : .25 * Math.sin(t * .8)); B.led.visible = G.power && t % 1.6 < .8; B.on = here || P.x > .2 && P.z > 4.3 && P.z < 5.6; if (B.on) B.mir.mesh.material.uniformsNeedUpdate = true;
}
function R_near() { return Math.abs(P.z - 4.85) < 4.6; }
async function openCurtain() { use('curtain').on = false; SND.play('curtain', { at: [2.4, 1.7, 4.6], v: 1, wet: .4, duck: .4 }); BATH.curTo = 1; await wait(.35); SND.play('third', { v: .55, wet: .6, duck: .4 }); await wait(.55); SND.play('drag', { at: [2.6, .5, 4.6], v: .8, wet: .4 }); }

/* ------------------------------------------------ small animals run from the light */
function bugs(dt, t) { ROOMS.H.bugs.forEach(function (b, i) { var hot = P.light > .3 && lightOn(b.x, 0, b.z) > .90 && Math.hypot(b.x - P.x, b.z - P.z) < 3.4; if (hot && b.v < .2) { b.v = .75 + .5 * Math.random(); b.a = Math.atan2(b.x - P.x, b.z - P.z) + (Math.random() - .5) * 1.4; SND.play('bug', { at: [b.x, 0, b.z], v: .5, r: 1 + .4 * Math.random() }); } b.v *= Math.exp(-dt * (hot ? .2 : 1.6)); if (t > b.t) { b.t = t + 1 + 3 * Math.random(); if (!hot && Math.random() < .5) { b.v = .10; b.a += Math.random() * 2 - 1; } } if (b.v > .01) { var q = ROOMS.push({ x: b.x + Math.sin(b.a) * b.v * dt, z: b.z + Math.cos(b.a) * b.v * dt }, .02); if (Math.abs(q.x - b.x - Math.sin(b.a) * b.v * dt) + Math.abs(q.z - b.z - Math.cos(b.a) * b.v * dt) > .001) b.a += .6; b.x = q.x; b.z = q.z; } b.g.position.set(b.x, .001, b.z); b.g.rotation.y = b.a + .15 * Math.sin(t * 40) * Math.min(1, b.v * 3); }); }

/* ------------------------------------------------ frights without a reason: only in quiet moments, never two of the same kind in a row */
var AMB = { at: 1e9, last: '', n: 0, used: {} };
function seen(x, y, z, r) { var f = V(0, 0, 0), d = V(x, y, z).sub(camera.position); camera.getWorldDirection(f); return d.normalize().dot(f) > (r || .60) && ROOMS.sees(camera.position, V(x, y, z)); }
function behind(d) { return [P.x + Math.sin(P.yaw) * d, 1.6, P.z + Math.cos(P.yaw) * d]; }
var SCARE = {
  steps: function () { var b = behind(2.6); for (var i = 0; i < 4; i++) SND.play('bare' + i, { at: [b[0], 0, b[2] - Math.cos(P.yaw) * .35 * i], v: 1.1, ref: 1.8, wet: .5, wait: i * .52 }); return true; },
  word: function () { if (AMB.used.word > 1) return false; SND.play('x_behind', { at: behind(.45), v: 1.4, ref: .8, wet: .25, duck: .25 }); return true; },
  breath: function () { SND.play('exhale', { at: behind(.5), v: 1.1, ref: .8, wet: .2, duck: .5 }); return true; },
  wall: function () { var z = 2 + Math.random() * 4.5, s = Math.random() < .5 ? -1 : 1; [0, .5, 1, 1.9].forEach(function (w, i) { SND.play('wall' + i % 3, { at: [s * 1.2, .7 + .5 * i, z + .25 * i], v: 1.3, ref: 2.2, wet: .4, wait: w }); }); return true; },
  nails: function () { var s = Math.random() < .5 ? -1 : 1; SND.play('scratch', { at: [s * 1.2, 1.1, cl(P.z + 1.2, 1, 7)], v: .9, ref: 1.6, wet: .5, duck: .6 }); return true; },
  chair: function () { if (seen(-.66, .5, 7.18)) return false; var n = AMB.chair = (AMB.chair || 0) + 1; if (n > 3) return false; SND.play(n === 3 ? 'fall' : 'chair', { at: [-.66, .1, 6.8], v: 1.2, ref: 2.2, wet: .5, duck: .5 }); moveChair(n); return true; },
  frame: function () { if (seen(.94, .9, 1.08, .9) || AMB.used.frame) return false; STANDIN.rotation.x = -1.42; SND.play('fall', { at: [.94, .85, 1.08], v: .9, ref: 2, r: 1.5, wet: .4, duck: .6 }); return true; },
  picture: function () { if (seen(1.05, 1.58, 2.7, .8) || AMB.used.picture) return false; PICIN.rotation.z = .085; SND.play('crack3', { at: [1.05, 1.6, 2.7], v: .7, ref: 2 }); return true; },
  coat: function () { if (seen(-.79, 1.4, .4, .7) || AMB.used.coat || P.z < 2) return false; FLAT.coat.visible = false; return true; },
  bath: function () { if (seen(1, 1, 5, .75) || AMB.used.bath) return false; SND.play('creak', { at: [1, 1, 5], v: 1, ref: 2.2, wet: .5, duck: .6 }); ROOMS.B.leaf.rotation.y = -.78; return true; },
  calendar: function () { if (AMB.used.calendar || seen(-1.04, 1.5, 4.72, .85)) return false; ROOMS.H.cal.rotation.set(-Math.PI / 2, 0, 2.0); ROOMS.H.cal.position.set(-.86, .008, 4.80); SND.play('paper', { at: [-1, .4, 4.72], v: 1, ref: 1.8, wet: .4 }); return true; },
  bulb: function () { if (!G.power) return false; LAMP.flick = G.t + 1.6; SND.play('flick', { at: [0, 2.3, 3], v: .6, ref: 2 }); return true; },
  ball: function () { if (AMB.used.ball || P.z > 7.4) return false; ROLL.t = G.t; SND.play('drag', { at: [.2, .1, 7.6], v: .5, r: 1.6, ref: 1.8 }); return true; }
};
var ROLL = { t: 0 };
function moveChair(n) { var c = chair, p = [[-.66, 7.18, 0, 0], [-.30, 6.75, .7, 0], [.38, 6.35, 2.6, 0], [-.45, 6.05, .5, 1]][n]; if (!c.userData.r0) c.userData.r0 = [c.position.clone(), c.rotation.clone()]; var o = c.userData.r0; c.position.set(o[0].x + p[0] + .66, o[0].y + (p[3] ? .22 : 0), o[0].z + p[1] - 7.18); c.rotation.copy(o[1]); c.rotation.y += p[2]; if (p[3]) c.rotation.x = -1.571; ROOMS.round[1][0] = p[0]; ROOMS.round[1][1] = p[1]; }
function ambStart(s) { AMB.at = G.t + (s || 9); }
function ambStop() { AMB.at = 1e9; }
function ambReset() { AMB.at = 1e9; AMB.used = {}; AMB.chair = 0; AMB.last = ''; moveChair(0); STANDIN.rotation.x = -.17; PICIN.rotation.z = 0; FLAT.coat.visible = true; ROOMS.H.cal.position.set(-1.05 + .006, 1.56, 4.72); ROOMS.H.cal.rotation.set(0, Math.PI / 2, 0); ROOMS.C.ball.position.set(.60, .105, 8.25); ROLL.t = 0; }
function ambFrame(dt) {
  if (ROLL.t) { var u = G.t - ROLL.t, b = ROOMS.C.ball; if (u < 5) { var k = 1 - Math.pow(1 - u / 5, 2.2); b.position.set(mix(.60, .05, k), .105, mix(8.25, 5.7, k)); b.rotation.x = -k * 24; } }
  if (G.t < AMB.at || !P.free || telOpen || MON.on) return; AMB.at = G.t + 11 + 10 * Math.random(); var k_ = Object.keys(SCARE).filter(function (n) { return n !== AMB.last; }); for (var i = 0; i < 6; i++) { var n = k_[Math.random() * k_.length | 0]; if (SCARE[n]()) { AMB.used[n] = (AMB.used[n] || 0) + 1; AMB.last = n; AMB.n++; G.fear = Math.max(G.fear, .30); return; } }
}
