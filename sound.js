// Sound: real recordings only. The tune never stops; it sinks while something else is loud, and comes back.
var SND = (function () {
  var names = 'tune rain drone clock dread ac hum beat rap0 rap1 rap2 fist0 fist1 bang wall0 wall1 wall2 scratch chair fall curtain creak shut breaker paper mirror drag bug v_open v_who v_key v_come v_come2 v_out v_out2 v_mem1 v_mem2 m_mem1 m_mem2 n_hi n_rule n_in x_nhi x_nopen x_who x_same x_open x_open3 x_know x_where x_got x_got2 x_now x_behind x_hear step0 step1 step2 step3 bare0 bare1 bare2 bare3 buzz torch flick flick2 thunder rumble boom iron third power scare suck breath exhale crack0 crack1 crack2 crack3 lever latch groan keys skin'.split(' ');
  var raw = {}, buf = {}, ctx = null, bus = {}, vol = {}, send = {}, VOL = { all: 1, music: 1, sfx: 1, voice: 1 }, rev, loops = {}, duckTo = 1, S = { ready: null };
  // one file for all of them: the length of the list, the list {name: [start, size]}, then the recordings
  S.load = function () { return S.ready = fetch('snd.pack').then(function (r) { if (!r.ok) throw new Error('snd.pack'); return r.arrayBuffer(); }).then(function (b) { var n = new DataView(b).getUint32(0, true), at = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); names.forEach(function (k) { if (!at[k]) throw new Error('snd ' + k); raw[k] = b.slice(4 + n + at[k][0], 4 + n + at[k][0] + at[k][1]); }); }); };
  S.start = async function () {
    if (ctx) { await ctx.resume(); return; }
    ctx = S.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); await ctx.resume();
    await Promise.all(names.map(function (n) { return ctx.decodeAudioData(raw[n]).then(function (b) { buf[n] = b; raw[n] = null; }); }));
    var lim = ctx.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 3; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .16; S.master = ctx.createGain(); S.trim = ctx.createGain(); S.trim.gain.value = .60; S.master.connect(S.trim); S.trim.connect(lim); lim.connect(ctx.destination);
    ['music', 'amb', 'sfx', 'voice'].forEach(function (k) { bus[k] = ctx.createGain(); vol[k] = ctx.createGain(); bus[k].connect(vol[k]); vol[k].connect(S.master); send[k] = ctx.createGain(); });
    // the room: a tiled corridor
    var n = ctx.sampleRate * 1.7 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c), lp = 0; for (var i = 0; i < n; i++) { var t = i / ctx.sampleRate, k = .10 + .55 * Math.exp(-t * 4); lp += ((Math.random() * 2 - 1) - lp) * k; d[i] = lp * Math.exp(-t * 4.6) * Math.min(1, t / .006); } }
    rev = ctx.createConvolver(); rev.buffer = ir; Object.keys(send).forEach(function (k) { send[k].connect(rev); }); var rg = ctx.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(S.master);
    S.box = pan(.88, .85, 1.36, 1.1, .75); S.box.connect(bus.music); var dry = ctx.createGain(); dry.gain.value = .30; dry.connect(bus.music); var wet = ctx.createGain(); wet.gain.value = .35; vol.music.connect(wet); wet.connect(rev);
    S.win = pan(-1.1, 1.5, 3.0, 1.6, .6); S.win.connect(bus.amb); var base = ctx.createGain(); base.gain.value = .45; base.connect(bus.amb);
    loop('tune', [S.box, dry], 1.15); loop('rain', [S.win, base], .55); loop('drone', [bus.amb], .55); loop('clock', [bus.amb], .7); loop('dread', [bus.amb], 0);
    // the air conditioner in his room, hardly there; the lamp of the bathroom; his own heart
    S.cold = pan(1.3, 2.3, 9.5, 2.2, .55); S.cold.connect(bus.amb); loop('ac', [S.cold], .5); S.lampP = pan(1.95, 2.3, 4.75, .8, 1.5); S.lampP.connect(bus.sfx); loop('hum', [S.lampP], 0); loop('beat', [bus.sfx], 0); S.vols();
  };
  function pan(x, y, z, ref, roll) { var p = ctx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref || 1; p.rolloffFactor = roll === undefined ? .8 : roll; p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; return p; }
  function loop(n, outs, v) { var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.loop = true; g.gain.value = v; s.connect(g); outs.forEach(function (o) { g.connect(o); }); s.start(); loops[n] = { s: s, g: g, v: v }; }
  S.level = function (n, v, sec) { if (!loops[n]) return; loops[n].g.gain.setTargetAtTime(v, ctx.currentTime, (sec || .5) / 3); };
  S.pitch = function (n, r, sec) { if (!loops[n]) return; var p = loops[n].s.playbackRate, t = ctx.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(r, t + (sec || .5)); };
  // o: at [x, y, z], v volume, r speed, wet, duck: how far the tune sinks (1 = not at all), hold seconds, lp
  S.play = function (n, o) {
    o = o || {}; if (!ctx || !buf[n]) return null; var b_ = /^[vxnm]_/.test(n) ? 'voice' : 'sfx'; var s = ctx.createBufferSource(), g = ctx.createGain(), out = g; s.buffer = buf[n]; s.playbackRate.value = o.r || 1; g.gain.value = o.v === undefined ? .8 : o.v; s.connect(g);
    if (o.lp) { var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); out = f; }
    if (o.at) { var p = pan(o.at[0], o.at[1], o.at[2], o.ref || 1.4, o.roll); out.connect(p); p.connect(bus[b_]); s.pan = p; } else out.connect(bus[b_]);
    var w = ctx.createGain(); w.gain.value = o.wet === undefined ? .35 : o.wet; out.connect(w); w.connect(send[b_]); s.start(ctx.currentTime + (o.wait || 0)); if (o.duck !== undefined) S.duck(o.duck, o.hold || buf[n].duration * .85, o.wait); S.log && S.log.push([n, ctx.currentTime]); return s;
  };
  S.len = function (n) { return buf[n] ? buf[n].duration : 0; };
  // how loud the player wants each kind
  S.vol = function (k, v) { VOL[k] = v; S.vols(); };
  S.vols = function () { if (!ctx) return; var t = ctx.currentTime, g = function (n, v) { n.gain.setTargetAtTime(v, t, .03); }; g(vol.music, VOL.music); g(vol.amb, VOL.sfx); ['sfx', 'voice'].forEach(function (k) { g(vol[k], VOL[k]); g(send[k], VOL[k]); }); g(send.amb, 0); g(send.music, 0); S.fade(VOL.all, .1); };
  S.duck = function (to, hold, wait) { var g = bus.music.gain, t = ctx.currentTime + (wait || 0); g.cancelScheduledValues(t); g.setTargetAtTime(to, t, .05); g.setTargetAtTime(1, t + hold, .7); };
  S.ear = function (cam, f, u) { if (!ctx) return; var L = ctx.listener, p = cam.position; if (L.positionX) { L.positionX.value = p.x; L.positionY.value = p.y; L.positionZ.value = p.z; L.forwardX.value = f.x; L.forwardY.value = f.y; L.forwardZ.value = f.z; L.upX.value = u.x; L.upY.value = u.y; L.upZ.value = u.z; } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); } };
  S.fade = function (v, sec) { if (ctx) S.master.gain.setTargetAtTime(v, ctx.currentTime, (sec || .5) / 3); };
  S.pause = function (on) { if (ctx) on ? ctx.suspend() : ctx.resume(); };
  return S;
})();
