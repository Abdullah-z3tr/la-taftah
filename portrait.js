// The man on the wall. His head never moves, only his eyes do. In the dark he smiles; the light takes the smile away, slowly enough to be seen.
var PORT = (function () {
  var S = { st: 0, gz: 10, want: 10, hold: 0, dark: 0, quiet: 0, back: false }, U = { eyes: { value: null }, hole: { value: null }, st: { value: 0 }, gz: { value: 10 }, gone: { value: 0 }, em: { value: 0 } };
  function img(u) { return new Promise(function (a, b) { var i = new Image(); i.onload = function () { a(i); }; i.onerror = b; i.src = u; }); }
  S.load = async function () {
    var g = [], h = [], s = [], i, p = function (n) { return String(n).padStart(2, '0') + '.jpg'; }; for (i = 0; i < 21; i++) { g.push(img('tx/face/g' + p(i))); h.push(img('tx/face/h' + p(i))); } for (i = 0; i < 8; i++) s.push(img('tx/face/s' + p(i))); g = await Promise.all(g); h = await Promise.all(h); s = await Promise.all(s);
    var K = ROOMS.kit, A = K.cv(1356, 1800), E = K.cv(7 * 164, 6 * 58), st = [g[10]].concat(s); st.forEach(function (m, n) { A.g.drawImage(m, (n % 3) * 452, Math.floor(n / 3) * 600, 452, 600); }); g.concat(h).forEach(function (m, n) { E.g.drawImage(m, .32 * 452, .265 * 600, .36 * 452, .096 * 600, (n % 7) * 164, Math.floor(n / 7) * 58, 164, 58); });
    var ta = K.tex(A), te = K.tex(E); te.generateMipmaps = false; te.minFilter = THREE.LinearFilter; U.eyes.value = te; var L = new THREE.TextureLoader(), n = await L.loadAsync('tx/crq_n.jpg'), o = await L.loadAsync('tx/hole.jpg'); o.colorSpace = THREE.SRGBColorSpace; U.hole.value = o;
    var m = M.portrait; m.map = ta; m.normalMap = n; m.normalScale = new THREE.Vector2(.22, .22); m.roughness = .66; m.envMap = null; m.color.set(0xffffff);
    m.onBeforeCompile = function (sh) {
      Object.assign(sh.uniforms, { pE: U.eyes, pH: U.hole, pS: U.st, pG: U.gz, pO: U.gone, pM: U.em });
      sh.fragmentShader = 'uniform sampler2D pE, pH; uniform float pS, pG, pO, pM; vec3 pF;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
        { vec2 q = clamp(vMapUv, .004, .996); float a = floor(pS), b = min(8., a + 1.), f = pS - a;
          vec2 c0 = vec2((mod(a, 3.) + q.x) / 3., 1. - (floor(a / 3.) + 1. - q.y) / 3.), c1 = vec2((mod(b, 3.) + q.x) / 3., 1. - (floor(b / 3.) + 1. - q.y) / 3.);
          pF = mix(texture2D(map, c0).rgb, texture2D(map, c1).rgb, f);
          vec2 e = vec2((vMapUv.x - .32) / .36, (1. - vMapUv.y - .265) / .096);
          if (e.x > 0. && e.x < 1. && e.y > 0. && e.y < 1.) { vec2 p = vec2(vMapUv.x, 1. - vMapUv.y); float d = min(length((p - vec2(.402, .313)) / vec2(.064, .034)), length((p - vec2(.597, .313)) / vec2(.064, .034))), w = 1. - smoothstep(.72, 1., d);
            if (w > 0.) { vec2 k = clamp(e, .01, .99); float g0 = floor(pG), g1 = min(20., g0 + 1.), z = pG - g0; vec3 r = vec3(0.); for (int i = 0; i < 2; i++) { float o = i == 0 ? 0. : 21., m = i == 0 ? 1. - smoothstep(3., 6., pS) : smoothstep(3., 6., pS); float n0 = g0 + o, n1 = g1 + o; r += m * mix(texture2D(pE, vec2((mod(n0, 7.) + k.x) / 7., 1. - (floor(n0 / 7.) + k.y) / 6.)).rgb, texture2D(pE, vec2((mod(n1, 7.) + k.x) / 7., 1. - (floor(n1 / 7.) + k.y) / 6.)).rgb, z); } pF = mix(pF, r, w); } }
          pF = mix(pF, texture2D(pH, vMapUv).rgb * 3., pO); diffuseColor.rgb *= pF; }`).replace('#include <emissivemap_fragment>', 'float pL = dot(pF, vec3(.333)); totalEmissiveRadiance += pF * pM * (.35 + 2.6 * smoothstep(.30, .75, pL)) * vec3(1.05, 1.26, 1.60);');
    }; m.customProgramCacheKey = function () { return 'portrait'; }; m.needsUpdate = true;
  };
  S.reset = function () { Object.assign(S, { st: 0, gz: 10, want: 10, hold: 0, dark: 0, quiet: 0, back: false, lit: 0 }); U.gone.value = 0; U.st.value = 0; };
  S.gone = function (v) { U.gone.value = v ? 1 : 0; }; S.isGone = function () { return U.gone.value > .5; };
  // max: how wide he may smile now
  S.frame = function (dt, t) {
    var dx = 1.05 - P.x, dz = P.z - 2.7, d = Math.hypot(dx, dz), a = Math.atan2(dz, Math.max(.05, dx)); if (S.isGone()) { U.em.value = 0; return; }
    // the eyes: they rest, then jump after the player as real eyes do
    var w = cl(10 + a / 1.15 * 10, 0, 20); if (Math.abs(w - S.want) > .9 && t > S.hold) { S.want = w; S.hold = t + .10 + .22 * Math.random(); } S.gz += (S.want - S.gz) * near(26, dt); U.gz.value = cl(S.gz + .10 * Math.sin(t * 2.3) * Math.sin(t * .7), 0, 20);
    // the torch has to be on him, not only on
    var hall = ROOMS.region(P.x, P.z) === 'hall', on = P.light > .3 && hall && lightOn(1.04, 1.58, 2.7) > .90 && d < 5.5; S.lit = on; var max = G.power ? 5 : 8, min = G.power ? 0 : G.smile || 0;
    if (on) { S.dark = 0; if (S.st > min + .01) { if (!S.quiet) { S.quiet = 1; if (S.st > 3) SND.play('skin', { at: [1, 1.58, 2.7], v: .30, wet: .5, r: .8 }); } S.wait = (S.wait || 0) + dt; if (S.wait > .38) S.st = Math.max(min, S.st - dt * (S.st > 5 ? 4.2 : 6.4)); } }
    else { S.quiet = 0; S.wait = 0; if (P.light < .3) S.dark += dt; else S.dark = Math.max(0, S.dark - dt); if (S.dark > .9 && S.st < max) S.st = Math.min(max, S.st + dt * 3.0); }
    U.st.value = cl(S.st, 0, 7.999); var see = P.light < .3 ? 1 : .15; S.g = (S.g || 0) + (see - (S.g || 0)) * near(2.2, dt); U.em.value = S.g * (.012 + .0085 * S.st) * (G.power ? 1.2 : 1);
  };
  return S;
})();
