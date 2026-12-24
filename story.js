// The night, from the first knock to one of five endings. Written with wait() and until(); every act can be started again by itself.
var DAD = 'أبوي', BEHIND = 'من ورا الباب';

function reset(cp) {
  G.run++; tick(); waits.length = 0; Object.assign(G, { fear: 0, shake: 0, flash: [], read: false, reply: -1, peeped: '', peepView: false, look: null, lookAt: null, jump: false, dying: false, smile: 0, sw: 0, has: false, mail: false, note: false, caller: '', cp: cp, last: 0, close: false, listen: false, told: 0, hi: 0, d1: 0, d2: 0, d3: 0, ready: false });
  Object.assign(P, { x: .2, z: 9.3, yaw: 0, pitch: -.02, vx: 0, vz: 0, on: false, light: 0, dead: 0, back: 0, free: false, ty: 0, tp: 0, hide: 0 }); Object.assign(MON, { on: false, mode: 'hunt', x: 0, z: 6.95, first: false, seen: 0, rage: 0, near: 0, walked: 0, tw: 0, dip: 0, bend: .5, ph: 0, yaw: Math.PI, to: null, want: undefined, face: undefined, hx: undefined, lim: 0, v: .6 });
  FIG.mon.g.visible = FIG.dad.g.visible = FIG.paw.visible = FIG.ghost.g.visible = false; FIG.face.emissive.setRGB(0, 0, 0); Object.assign(FEET, { L: 9, R: 9, l1: 0, l2: 0 }); GLOW.v = GLOW.to = 1; DOOR.j = []; DOOR.open = DOOR.to = DOOR.lev = 0; RING.on = false; RING.lit = 0; PHONE.visible = true;
  USE.forEach(function (u) { u.on = /^(box|note|ward|curtain|lid|mirror|peep)$/.test(u.id); }); BOXN = 0; BOX.shut = 0; BOX.slow = 1; SND.pitch && SND.pitch('tune', 1, .1); prints.ceil.forEach(function (p) { p.m[0].visible = false; }); holdV = 0; ASK = null; AIR.v = 1; AIR.out = 0; Object.assign(LAG, { h: [], k: 0, on: 0, done: false, still: 0, said: false }); ROOMS.C.lump.visible = false; ROOMS.C.wdTo = 0; ROOMS.C.ball.position.set(.60, .105, 8.25);
  knStop(); ambReset(); bathReset(); BATH.show = 0; BATH.shown = 0; BATH.lidTo = 0; BATH.wipe = 0; BATH.p1 = 0; PEEP.reset(); PORT.reset(); clockSet(187); ROOMS.flowers(true); LAMP.flick = 0; LAMP.k = 1; openView(false); hallLights(true); power(true); GLOW.v = 1; PIC2.u.peep.value = PIC2.u.red.value = 0; $('cap').className = $('hint').className = ''; $('tel').classList.remove('on'); $('tel').classList.add('hide'); telOpen = false;
  SND.level('dread', 0, .5); SND.level('drone', .55); SND.level('clock', .7); SND.level('rain', .55); MSG = [['قفلت الباب؟', ''], ['ايه', 'me'], ['لا تنام متأخر.', '']];
}

async function story(cp) {
  if (cp === 'start') await act1(); if (cp === 'start' || cp === 'hunt') await act2(cp === 'hunt'); if (cp !== 'last') await act3(cp === 'hide'); return act4(cp === 'last');
}
// back at the beginning of an act, after he was caught
function resume(x, z, yaw, pw) { Object.assign(P, { x: x, z: z, yaw: yaw, ty: yaw, on: true, free: true }); G.has = true; PHONE.visible = false; G.smile = 3; power(pw); GLOW.v = pw ? 1 : 0; ROOMS.flowers(false); clockSet(211); FLAT.coat.visible = true; dark(0, 1.4); }

/* ------------------------------------------------ one. Somebody knocks */
async function act1() {
  G.cp = 'start'; dark(0, .6); await wait(1.4); P.free = true; lightning(.8, true); await wait(2.2); if (!P.on) { hint('<kbd>F</kbd> شغّل الكشاف', 14); await until(function () { return P.on; }, 9); } $('hint').className = ''; await wait(1);
  // the first knock is a knock like any other
  await knock(3, 0, 1.25, .62); await wait(1.5); await feet(); door_('v_open', 'افتح يا ولدي... نسيت المفتاح.'); use('door').on = true; await wait(3.6); hint('فيه أحد يدق الباب. <kbd>W</kbd> روح له', 7); knStart(.05); ambStart(16);
  await until(function () { return P.z < 3.7 && ROOMS.region(P.x, P.z) === 'hall' || KN.n > 12; }); knStop(); await wait(1.2);
  // the phone: his father is still on the road
  ring([['أنا لسه في الطريق.', ''], ['لا تفتح لأحد.', '']], [['فيه أحد يدق الباب!', 'مو أنا.'], ['أنت عند الباب؟', 'لا. ولا ترد عليه.']]); hint('جوالك يهتز على الطاولة', 7); var t0 = G.t; await until(function () { return G.read; }, 34); if (!G.read) { hint('خذ جوالك من الطاولة', 9); knStart(.4); await until(function () { return G.read; }); knStop(); }
  SND.level('clock', 0, .1); SND.level('drone', .85, 2); await wait(1.6);
  // the neighbour
  await tap(2); await wait(1.0); await jar('n_hi', 'يا ولد... تسمعني؟ أنا جاركم، أبو سعد.'); await wait(.5); await jar('n_rule', 'لا تفتح لأحد. إذا كان أبوك أدق لك دقتين. وإذا مو هو... أدق ثلاث.', 7.6); await wait(1.4);
  // and now he says who he is
  await knock(3, 1, 1.35, .5); await wait(.6); await door_('v_who', 'يا ولدي؟ أنا أبوك. افتح الباب.'); await wait(1.0); await tap(3); await wait(1.6); G.look = PEEP.seen.back ? 'empty' : 'back'; G.peeped = ''; hint('ناظر من العين السحرية', 9); await until(function () { return G.peeped; }, 24); G.look = null; await wait(.9);
  // the same sentence twice. The second time it is only the sentence
  await door_('v_open', 'افتح يا ولدي... نسيت المفتاح.'); await wait(1.3); SND.play('iron', { v: .3, wet: .8 }); await door_('x_same', 'افتح يا ولدي... نسيت المفتاح.', { red: true, v: 1.6, lp: 5200 }); G.fear = .45; await wait(1.0);
  SND.play('third', { v: .55, wet: .6, duck: .5 }); await knock(5, 2, 1.7, .30); DOOR.lev = G.t; SND.play('lever', { at: [-.36, 1.08, 0], v: 1, ref: 2.5 }); await wait(.5); await door_('x_open', 'افتح.', { red: true, v: 1.9 }); await wait(1.4); await door_('x_know', 'أدري إنك ورا الباب.', { red: true, v: 1.8 }); await wait(1.0);
  await feet(0, 0, true); SND.play('skin', { at: [0, 2.2, -.4], v: .6, wet: .5, ref: 2 }); await wait(1.6); G.look = 'black'; G.peeped = ''; hint('سكت. ناظر من العين', 9); await until(function () { return G.peeped; }, 26); G.look = null; await wait(1.0);
  // the bulbs: all of them wake up, and then they go out, one after the other, up to the door
  SND.play('iron', { v: .5, wet: .7, duck: .4 }); LAMP.flick = G.t + .8; bulbs([1, 1, 1]); LAMP.i = 2; await wait(1.8); SND.play('flick', { at: [0, 2.4, 5.35], v: 1, ref: 3 }); SND.play('bare0', { at: [0, 0, 6], v: 1, wet: .6, ref: 2.2 }); LAMP.i = 1; LB[2].v = 0; await wait(1.5); SND.play('flick', { at: [0, 2.4, 3.1], v: 1, ref: 3 }); SND.play('bare1', { at: [0, 0, 3.8], v: 1, wet: .6, ref: 2.2 }); LAMP.i = 0; LB[1].v = 0; G.fear = .5; await wait(1.9); LAMP.flick = G.t + .7; await wait(.7);
  power(false); torchOff(2.2); SND.play('power', { v: .8 }); SND.play('breaker', { at: [-1, 1.5, 1.44], v: .9 }); G.smile = 3; bolt.shadow.needsUpdate = true; ambStop(); await wait(1.0); say('الكهرب طفى.', 2.6); await wait(1.8);
}

/* ------------------------------------------------ two. He is inside */
async function act2(again) {
  if (again) { resume(0, 1.1, 0, false); await wait(1.2); } G.cp = 'hunt'; use('door').on = false; use('peep').on = false;
  for (var i = 0; i < prints.ceil.length; i++) { var p = prints.ceil[i]; SND.play('bare' + i % 4, { at: [p.m[0].geometry.attributes.position.getX(0), 2.6, p.z], v: 1.1, wet: .6, ref: 2, lp: 1700, duck: .6, hold: .5 }); p.m[0].visible = true; await wait(i < 2 ? .18 : .46); }
  await wait(.9); var far = ROOMS.region(P.x, P.z) === 'hall' && P.z < 4.4 ? [.05, 6.9] : ROOMS.region(P.x, P.z) === 'room' ? [0, 1.0] : [0, 7.0]; MON.x = far[0]; MON.z = far[1]; MON.dip = 1e9;
  // a photograph of him, taken just now, from behind
  var bx = cl(P.x + Math.sin(P.yaw) * 2.2, -.85, .85), bz = P.z + Math.cos(P.yaw) * 2.2, pic; if (!ROOMS.inside(bx, 2.2, bz)) { bx = 0; bz = cl(P.z + 2.2, .4, 7.3); } pic = ROOMS.photo(bx, 2.32, bz, P.x, 1.05, P.z, false); ring([[pic, ''], ['وراك.', 'bad']]); if (!G.has) hint('جوالك يهتز', 5); MON.on = true; SND.level('dread', 1, 6); SND.play('exhale', { at: [MON.x, 1.9, MON.z], v: 1, wet: .5, ref: 2 });
  await until(function () { return MON.first || G.read; }, 14); if (!MON.first) SND.play('x_behind', { at: behind(.7), v: 1.3, ref: 1, wet: .3, duck: .3 }); await until(function () { return MON.first; }, 9); MON.dip = G.t + 5; await wait(1.1); hint('يتحرك لما ما تناظره. الطبلون جنب الباب على اليسار', 9); var sw = use('sw'); sw.on = true; G.sw = 0; var n = 0, t0 = G.t, slip = false;
  while (n < 5) {
    await until(function () { MON.rage = cl((G.t - t0) / 60, 0, 1); return G.sw; }); G.sw = 0; var S = ROOMS.H.sw[n]; S.rotation.x = -.5; n++; SND.play('breaker', { at: [-1, 1.52, 1.44], v: 1.1, ref: 2, duck: .5, hold: .5 });
    // every switch throws light for one moment, and he falls back
    LAMP.k = .8; bulbs([0, 1, 0]); await wait(.16); bulbs([0, 0, 0]); LAMP.k = 1; var q = Math.hypot(P.x - MON.x, P.z - MON.z) || 1, b = ROOMS.push({ x: MON.x - (P.x - MON.x) / q * 1.15, z: Math.min(7.0, MON.z - (P.z - MON.z) / q * 1.15) }, .2); MON.x = b.x; MON.z = b.z; MON.near = 0; MON.tw = (Math.random() - .5) * .9;
    if (n === 3 && !slip) { slip = true; await wait(1.1); n = 2; ROOMS.H.sw[2].rotation.x = .5; SND.play('breaker', { at: [-1, 1.52, 1.44], v: .9, r: .8, ref: 2 }); say('واحد رجع نزل.', 2.4); }
  }
  // light. For one blink he is close enough to touch, and then there is nobody
  sw.on = false; var a = V(0, 0, 0); camera.getWorldDirection(a); MON.on = true; MON.x = cl(P.x + .35, -.7, .7); MON.z = P.z + 1.05; torchOff(1.4); await wait(.35); power(true); LAMP.k = 1.2; SND.play('power', { v: .8, r: 1.3 }); SND.play('scare', { v: .5, wet: .7, duck: .3 }); await wait(.20); bulbs([0, 0, 0]); MON.on = false; await wait(.5); LAMP.flick = G.t + .8; bulbs([0, 1, 0]); LAMP.k = 1; SND.level('dread', 0, 1.2); PORT.gone(true); clockSet(CLOCK.m + 2); await wait(2.4);
}

/* ------------------------------------------------ three. Hide */
async function act3(again) {
  if (again) { resume(0, 2.6, Math.PI, true); PORT.gone(true); await wait(1.4); } G.cp = 'hide'; MON.on = false; MON.first = true; use('peep').on = true; use('sw').on = false; G.has = true; PHONE.visible = false;
  if (!again) { await tap(2); await wait(.5); await jar('n_in', 'يا ولد... في أحد معك جوّا البيت.'); await wait(.7); SND.play('boom', { at: WALL, v: .9, ref: 2.6, duck: .3, hold: 1 }); jolt(.5); await wait(1.0); SND.play('drag', { at: WALL, v: 1.3, ref: 2.8, wet: .3, lp: 1700 }); await wait(2.6); SND.play('wall1', { at: [-1.25, .3, 5.5], v: .8, ref: 2.6 }); say('(الجار سكت)', 2.6); PEEP.neighbour(true); await wait(2.0); }
  ring([['ادخل غرفتك وتخبّى في الدولاب.', ''], ['طفّ الكشاف.', '']]); ROOMS.C.lump.visible = true; var t0 = G.t; await until(function () { return G.read && !telOpen; }, 10); hint('ادخل غرفتك وتخبّى في الدولاب', 8); ROLL.t = 0;
  // he comes from the front door, and he does not hurry
  LAMP.flick = G.t + .6; SND.play('groan', { at: [0, 1.4, 0], v: .8, wet: .7, ref: 2.4 }); SND.level('dread', .55, 6); var z = 0; for (var i = 0; i < 15 && P.hide < 3; i++) { z = Math.min(6.4, .8 + i * .40); SND.play('bare' + i % 4, { at: [0, 0, z], v: 1.2, wet: .6, ref: 2.2 }); if (i % 4 === 2) SND.play('crack' + (i >> 2) % 4, { at: [0, 2.2, z], v: .6, ref: 2 }); await wait(1.35); }
  if (P.hide < 3) { Object.assign(MON, { on: true, mode: 'hunt', x: 0, z: ROOMS.region(P.x, P.z) === 'hall' && P.z > 3 ? 1.2 : 5.4, first: false, rage: 1, dip: 0, near: 0 }); if (P.hide) await until(function () { return P.hide === 3; }); else await until(function () { return P.hide === 3; }, 14); if (P.hide !== 3) { MON.rage = 2.6; await until(function () { return false; }, 30); } }
  Object.assign(MON, { on: true, mode: 'walk', x: .05, z: 6.5, to: { x: .05, z: 7.0 }, v: .5, near: 0, first: true }); hint('طفّ الكشاف. واضغط <kbd>Space</kbd> مطوّل عشان تحبس نفسك', 8); G.listen = true; go(listen()); LAMP.flick = G.t + 9; await wait(1.2);
  // fingers first, on the frame of the door
  FIG.paw.visible = true; FIG.paw.position.set(.52, 1.35, 7.80); FIG.paw.rotation.set(.12, Math.PI - .5, .45); SND.play('scratch', { at: [.5, 1.7, 7.75], v: .6, ref: 1.6, wet: .4 }); await wait(2.2); FIG.paw.visible = false; MON.to = { x: .10, z: 8.15 }; MON.v = .55; await arrive(); crack(.9);
  await wait(1.0); MON.to = { x: -.42, z: 9.05 }; await arrive(); MON.face = -Math.PI / 2; MON.want = 1.15; await wait(1.6); SND.play('x_where', { at: [MON.x, 1.6, MON.z], v: 1.7, ref: 2, wet: .4, duck: .3 }); say('وينك... يا ولدي؟', 3.4, '', true); await wait(3.2); ROOMS.C.lump.visible = false; SND.play('curtain', { at: [-1.2, .6, 9.3], v: .8, r: .8, wet: .3 }); await wait(1.2);
  MON.want = undefined; MON.face = undefined; MON.to = { x: -.41, z: 9.19 }; MON.v = .42; await arrive(); MON.face = Math.PI / 2; MON.want = .62; G.close = true; await wait(1.5); MON.want = 1.88; MON.hx = .15; await wait(1.4); lightning(.35, true); SND.play('breath', { at: [.6, 1.5, 9.4], v: 1.3, ref: 1, wet: .2, duck: .4 }); await wait(1.8); SND.play('x_hear', { at: [.6, 1.5, 9.4], v: 1.4, ref: 1.2, wet: .3, duck: .3 }); say('أسمع نفسك.', 2.8, '', true); MON.want = 2.2; MON.hx = -.5; await wait(2.6);
  // somebody knocks at the front door, and he goes to look
  rap(1, 1.6, 0); await wait(.5); rap(1, 1.6, 1); await wait(.5); rap(1, 1.6, 0); MON.want = .5; MON.hx = undefined; G.close = false; await wait(1.1); MON.face = undefined; MON.to = { x: .10, z: 8.1 }; MON.v = .9; await arrive(); MON.to = { x: 0, z: 5.6 }; await arrive(); MON.on = false; FIG.mon.g.visible = false; G.listen = false; SND.level('dread', 0, 3); await wait(1.8);
}
function arrive() { return until(function () { return Math.hypot(MON.to.x - MON.x, MON.to.z - MON.z) < .07; }, 14); }
// he hears a breath, and he sees a light between the slats
async function listen() {
  var bad = 0, was = G.t; while (G.listen) { await wait(0); var dt = G.t - was; was = G.t; var d = Math.hypot(MON.x - 1.12, MON.z - 9.41), room = MON.z > 7.7; if (P.hide < 2 && room) bad += dt * 3; else if (P.light > .2 && room) bad += dt * 1.1; else if (G.close && !AIR.hold) bad += dt * .62; else if (d < 1.5 && !AIR.hold) bad += dt * .16; else bad = Math.max(0, bad - dt * .5); G.fear = mix(G.fear, cl(1.15 - d / 3.4, .15, .95), .05); if (bad > 1.7) { G.listen = false; caught('سمعك.', 'طفّ الكشاف، واحبس نفسك لما يقرّب.'); } }
}

/* ------------------------------------------------ four. The door is the way out. Two voices ask for it */
async function act4(again) {
  if (again) { resume(.2, 9.2, 0, true); PORT.gone(true); PEEP.neighbour(true); await wait(1.4); } G.cp = 'last'; MON.on = false; use('door').on = true; use('peep').on = true; G.has = true; PHONE.visible = false; G.last = G.t; var t0 = G.t, first = Math.random() < .5 ? 'dad' : 'bad', mem = Math.random() < .5 ? 1 : 2, order = [first, first === 'dad' ? 'bad' : 'dad'];
  ring([['وصلت.', '']]); await wait(1.2); if (P.hide) hint('اضغط <kbd>E</kbd> واطلع. أبوك وصل', 8); go(dawn()); SND.level('dread', .5, 8);
  // he waits behind the bulbs. They go out one after the other, towards the door
  go((async function () {
    await until(function () { return ROOMS.region(P.x, P.z) === 'hall' && P.z < 5.0; }, 60); G.ready = true; bulbs([1, 1, 1]); LAMP.i = 1; LAMP.flick = G.t + .7; await wait(16); SND.play('flick', { at: [0, 2.4, 5.35], v: 1, ref: 3 }); LB[2].v = 0; Object.assign(MON, { on: true, mode: 'last', x: .05, z: ROOMS.region(P.x, P.z) === 'hall' ? 7.1 : 1.2, lim: 5.3, first: false, near: 0, rage: .4, want: undefined, face: undefined, hx: undefined, to: null }); crack(.8); SND.play('exhale', { at: [0, 1.9, 7], v: 1, wet: .5, ref: 2 });
    await wait(30); SND.play('flick', { at: [0, 2.4, 3.1], v: 1, ref: 3 }); LAMP.i = 0; LB[1].v = 0; MON.lim = 3.2; SND.level('dread', .85, 5); await wait(24); SND.play('flick', { at: [0, 2.4, .8], v: 1, ref: 3 }); LB[0].v = 0; MON.lim = 1.9; SND.level('dread', 1, 3); await wait(16); MON.lim = 0; MON.mode = 'hunt'; MON.rage = 1.2; MON.dip = 0;
  })());
  G.ready = false; await until(function () { return G.ready; }); G.caller = '';
  for (var i = 0; i < 2; i++) { await caller(order[i], i ? 3 - mem : mem); await wait(2.2); }
  for (i = 0; ; i++) { var w = order[i % 2]; G.caller = w; await knock(w === 'dad' ? 2 : 3, 1, 1.35, .42); await wait(.4); if (w === 'dad') { G.look = 'dadback'; await door_(i % 4 < 2 ? 'v_out' : 'v_out2', 'يا ولدي... أنا برّا. افتح.'); await wait(.6); await tap(3); } else { G.look = 'badback'; if (P.z < 1.8 && !G.told) { G.told = 1; await door_('x_now', 'أنت الحين واقف قدام الباب... ويدك على المقبض.', { red: true }); } else await door_('v_come2', 'وصلت يا ولدي. افتح لي.'); await wait(.6); await tap(2); } await wait(2.4); }
}
// one voice: he knocks, he says who he is, and he tells what only his father can know
async function caller(who, m) {
  var bad = who === 'bad'; G.caller = who; G.look = bad ? 'badback' : 'dadback'; await knock(3, 0, 1.4, .56); await wait(.5); await feet(); await door_(bad ? 'v_come2' : 'v_come', 'وصلت يا ولدي. افتح لي.'); await wait(.9);
  if (m === 1) await door_(bad ? 'm_mem1' : 'v_mem1', bad ? 'تذكر يوم قفل عليك باب الحمام وأنت صغير؟ كنت لابس بجامتك الزرقا، وجالس ورا المغسلة، ومغمض عيونك. والباب... كان مقفل.' : 'تذكر يوم قفل عليك باب الحمام وأنت صغير؟ قعدت أكلمك من ورا الباب لين هديت. ما كنت أشوفك، بس كنت أسمعك تبكي.');
  else await door_(bad ? 'm_mem2' : 'v_mem2', bad ? 'تذكر يوم انطفت الكهربا وأنت صغير؟ كنت تحت السرير، ويدك على فمك، وما كان في البيت أحد غيرك. كنت أسمع نفسك.' : 'تذكر يوم انطفت الكهربا وأنت صغير؟ رجعت من الدوام ولقيتك نايم تحت السرير، شلتك وأنت نايم.');
  // the neighbour answers. But the neighbour is not the neighbour any more
  await wait(.9); await tap(bad ? 2 : 3); await wait(.4); if (bad) await jar('x_nopen', 'افتح له يا ولد. هذا أبوك.', 0, true); else if (!G.hi) { G.hi = 1; await jar('x_nhi', 'يا ولد... تسمعني؟ أنا جاركم، أبو سعد.', 0, true); } G.lastCaller = who;
}
// who stays in the wardrobe, without light, until the morning
async function dawn() { var s = 0, was = G.t; while (s < 48) { await wait(.25); s = P.hide === 3 && P.light < .2 ? s + (G.t - was) : Math.max(0, s - 1); was = G.t; if (P.hide === 3) { if (s > 8 && !G.d1) { G.d1 = 1; knock(4, 1, 1.2, .4).catch(function () {}); } if (s > 20 && !G.d2) { G.d2 = 1; door_('v_out', 'يا ولدي... أنا برّا. افتح.').catch(function () {}); } if (s > 34 && !G.d3) { G.d3 = 1; door_('x_got2', 'فتحت لي الباب؟', { red: true }).catch(function () {}); } } } await cut(); P.free = false; try { SND.level('dread', 0, 4); dark(1, .5); await wait(5); finish(5); } catch (e) { if (e !== 'stopped') throw e; } }

/* ------------------------------------------------ the door opens */
async function openDoor() {
  var late = G.cp === 'last', dad = late && G.caller === 'dad'; P.free = false; MON.on = false; knStop(); ambStop(); await cut(); $('hint').className = $('cap').className = ''; knStop(); ambStop(); MON.on = false; FIG.mon.g.visible = false; try {
    SND.play('lever', { at: [-.36, 1.08, 0], v: .9 }); DOOR.lev = G.t; await wait(.7); SND.play('latch', { at: [-.36, 1, 0], v: 1 }); await wait(.4); FEET.L = FEET.R = 9; GLOW.v = GLOW.to = 0; openView(true); OUTK = dad ? .85 : .11; P.back = 1.5; DOOR.to = 1.25; SND.play('groan', { at: [0, 1.2, 0], v: .9, wet: .5, duck: .3, hold: 2.6 }); G.lookAt = [0, dad ? 1.5 : 1.75, -.6];
    if (dad) {
      // a man with the light behind him. His face cannot be seen, but he is as tall as a man
      var f = FIG.dad; f.g.visible = true; f.g.position.set(.06, 0, -.95); f.g.rotation.y = -.10; f.pose({ bend: .05, hx: .16, af: [.05, .35], ae: [.12, .5] }); SND.level('dread', 0, 2); SND.play('keys', { at: [0, 1, -.8], v: .8, wet: .4 }); await wait(3.2); SND.play('v_come', { at: [0, 1.6, -.9], v: 1.5, ref: 3, wet: .3, duck: .4 }); say('وصلت يا ولدي.', 3.4, DAD); await wait(3.6); dark(1, .8); await wait(2.6);
      // two knocks: it is your father
      for (var i = 0; i < 3; i++) { SND.play('wall' + i, { v: 1, wet: .5 }); say(['دقة.', 'دقتين.', 'ثلاث.'][i], 2, 'من عند الجار', i > 1); await wait(i > 0 ? 1.5 : .8); } await wait(.8); finish(4);
    } else {
      await wait(2.3); SND.play('breath', { at: [0, 2.1, -.5], v: 1.1, wet: .5 }); P.dead = 0; P.on = true; var p = FIG.paw; p.visible = true; var t0 = G.t; SND.play('scratch', { at: [.2, 2.1, -.2], v: .7, ref: 2, wet: .5 }); while (G.t - t0 < 1.5) { var u = io2(cl((G.t - t0) / 1.2, 0, 1)); p.position.set(-.16, 2.62 - .52 * u, -.17); p.rotation.set(.10, 2.7, 2.98); await wait(0); }
      SND.play(late ? 'x_got' : 'x_got2', { at: [0, 2, -.4], v: 1.8, ref: 3, wet: .4, duck: .25 }); say(late ? 'فتحت لي؟' : 'فتحت لي الباب؟', 2.4, '', true); await wait(late ? 2.0 : 2.4); var m = FIG.mon; m.g.visible = true; t0 = G.t; while (G.t - t0 < .9) { u = io2((G.t - t0) / .9); m.g.position.set(.05, 0, -1.05 + .12 * u); m.g.rotation.y = 0; m.pose({ bend: 1.5 - .25 * u, hx: -.1, hz: -.3 * u, af: [.5, .9], ae: [.3, .3], ao: [.2, .1] }); await wait(0); } await wait(.25); torchOff(.35); p.visible = false; await wait(.3); await face(.42); finish(late ? 2 : 1);
    }
  } catch (e) { if (e !== 'stopped') throw e; }
}
async function caught(a, b) { if (G.mode !== 'play' || G.dying) return; G.dying = true; var last = G.cp === 'last'; P.free = false; MON.on = false; await cut(); MON.on = false; P.free = false; ambStop(); knStop(); if (telOpen) { closeTel(); P.free = false; } try { if (last) { SND.play('x_behind', { at: behind(.4), v: 1.6, ref: 1, wet: .3, duck: .2 }); say('وراك.', 1.6, '', true); await wait(1.3); } await face(.42); if (last) finish(3); else finish(0, a || 'شلت عينك عنه.', b || 'يتحرك لما ما تناظره. خلّ الكشاف عليه.'); } catch (e) { if (e !== 'stopped') throw e; } }

var ENDS = [null, ['فتحت له.', 'قال لك أبوك: لا تفتح لأحد.'], ['ما كان أبوك.', 'عرف وش كنت لابس ووين كنت جالس. أبوك كان ورا الباب، وما كان يشوفك.'], ['ما فتحت لأحد.', 'أبوك كان برّا يدق. واللي وراك ما انتظر.'], ['فتحت لأبوك.', 'وصلت لأبوك. بس اللي يدق على الجدار دق ثلاث.'], ['طلع الصبح.', 'ما فتحت، وما طلعت. ولما طلعت، لقيت الباب مفتوح من جوّا.']];
function finish(n, a, b) {
  cut(); G.mode = 'end'; document.body.style.cursor = ''; G.dying = false; G.lookAt = null; SND.play('boom', { v: .9, duck: .2, hold: 1.2 }); SND.level('dread', 0, 1); SND.level('beat', 0, .5); var got = {}; try { got = JSON.parse(localStorage.taftahEnds || '{}'); if (n) { got[n] = 1; localStorage.taftahEnds = JSON.stringify(got); } } catch (e) {}
  $('endT').textContent = n ? ENDS[n][0] : a; $('endP').textContent = n ? ENDS[n][1] : b; $('endN').textContent = n ? 'النهاية ' + n + ' من 5' : ''; $('ends').innerHTML = ''; for (var i = 1; i < 6; i++) { var d = document.createElement('i'); if (got[i]) d.className = 'got'; $('ends').append(d); } $('back').classList.toggle('hide', G.cp === 'start'); $('end').classList.remove('hide'); $('hud').classList.add('hide'); $('arrow').style.opacity = 0; document.exitPointerLock && document.exitPointerLock();
}

/* the two men of the last act, seen through the lens: one has the hands of a man */
PEEP.scene.dadback = async function () { var f = FIG.dad; f.g.visible = true; f.g.position.set(-.05, 0, -1.40); f.g.rotation.y = Math.PI + .25; f.pose({ bend: .06, hx: .12 }); lampL.shadow.needsUpdate = true; await wait(2.0); SND.play('keys', { at: [0, 1, -1], v: .5, wet: .5 }); await wait(2.6); };
PEEP.scene.badback = async function () { var f = FIG.mon; f.g.visible = true; f.g.position.set(-.05, -.62, -1.45); f.g.rotation.y = Math.PI - .2; f.pose({ bend: .30, hx: .25, af: [.02, .02], ae: [.05, .05] }); lampL.shadow.needsUpdate = true; await wait(3.0); f.pose({ bend: .30, hx: .25, hz: .55, af: [.02, .02], ae: [.05, .05] }); SND.play('crack2', { at: [0, 1.6, -1.2], v: .8 }); lampL.shadow.needsUpdate = true; await wait(.9); PEEP.v = 0; SND.play('flick', { v: .5 }); await wait(.5); };
