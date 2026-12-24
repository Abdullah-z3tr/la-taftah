// shadows with five soft steps instead of seventeen: the time saved goes into a bigger, sharper picture. Dark corners belong to the rooms themselves
(function () { var C = THREE.ShaderChunk, a = C.shadowmap_pars_fragment, i = a.indexOf('#if defined( SHADOWMAP_TYPE_PCF )', a.indexOf('float getShadow(')), j = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', i);
  C.shadowmap_pars_fragment = a.slice(0, i) + `#if defined( SHADOWMAP_TYPE_PCF )
			float sA = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) * 6.28318; vec2 sR = shadowRadius * 1.15 / shadowMapSize, sD = vec2( cos( sA ), sin( sA ) ), sP = vec2( - sD.y, sD.x );
			shadow = ( texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + sD * sR, shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy - sD * sR * .75, shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + sP * sR * .55, shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy - sP * sR * .95, shadowCoord.z ) ) * .2;
		` + a.slice(j);
  var b = C.lights_fragment_begin, k = 'irradiance += getHemisphereLightIrradiance('; if (b.indexOf(k) < 0) throw new Error('no hemisphere light'); C.lights_fragment_begin = b.replace(k, 'irradiance += roomAO * getHemisphereLightIrradiance(').replace('vec3 geometryPosition = - vViewPosition;', `vec3 geometryPosition = - vViewPosition;
	float roomAO; { vec3 w = cameraPosition + ( vec4( - vViewPosition, 0. ) * viewMatrix ).xyz, e; if ( w.z < - .02 ) e = vec3( 1.8 - abs( w.x ), min( w.y, 2.9 - w.y ), min( - w.z, w.z + 2.9 ) ); else if ( w.x > 1.11 && w.z < 7. ) e = vec3( min( w.x - 1.17, 3.05 - w.x ), min( w.y, 2.45 - w.y ), min( w.z - 3.7, 5.75 - w.z ) ); else if ( w.z > 7.66 ) e = vec3( min( w.x + 1.75, 1.45 - w.x ), min( w.y, 2.7 - w.y ), min( w.z - 7.72, 10.55 - w.z ) ); else e = vec3( 1.05 - abs( w.x ), min( w.y, 2.7 - w.y ), min( w.z, 7.6 - w.z ) ); e = max( e, 0. ); float m = max( min( e.x, e.y ), min( max( e.x, e.y ), e.z ) ); roomAO = .10 + .90 * smoothstep( 0., .85, m ); }`); if (C.lights_fragment_begin.indexOf('roomAO;') < 0) throw new Error('no corners');
  // a bulb without shadows lights its own room only
  var q = 'getPointLightInfo( pointLight, geometryPosition, directLight );'; if (C.lights_fragment_begin.indexOf(q) < 0) throw new Error('no point light'); C.lights_fragment_begin = C.lights_fragment_begin.replace('float roomAO; {', 'float roomAO, roomId; {').replace('e = max( e, 0. );', 'roomId = ROOM( w ); e = max( e, 0. );').replace(q, q + ' { vec3 lw = cameraPosition + ( vec4( pointLight.position, 0. ) * viewMatrix ).xyz; directLight.color *= step( abs( ROOM( lw ) - roomId ), .5 ); }');
  C.lights_pars_begin += '\n#define ROOM( p ) ( ( p ).z < - .02 ? 0. : ( p ).x > 1.11 && ( p ).z < 7. ? 1. : ( p ).z > 7.66 ? 2. : 3. )\n';
})();

// The picture: the room is drawn small enough for this graphics card, then blown up with glow, film colour and grain. The size follows the speed.
var PIC2 = (function () {
  var P = { scale: 0, auto: true, avg: 33, steps: [.42, .5, .6, .7, .8, .9, 1, 1.2], i: 6, floor: 1, u: null };
  var hdr = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: 0 }), gA = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, depthBuffer: false }), gB = gA.clone();
  var cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q);
  var vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  function mat(u, fs, tm) { return new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: !!tm }); }
  var down = mat({ t: { value: null }, px: { value: new THREE.Vector2() } }, 'varying vec2 v; uniform sampler2D t; uniform vec2 px; vec3 g(vec2 o){ vec3 c = min(texture2D(t, v + o * px).rgb, vec3(12.)); float m = max(c.r, max(c.g, c.b)); return c * smoothstep(.55, 1.5, m); } void main(){ gl_FragColor = vec4((g(vec2(-1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1.))) * .25, 1.); }');
  var blur = mat({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, v).rgb * .227; c += (texture2D(t, v + d * 1.385).rgb + texture2D(t, v - d * 1.385).rgb) * .316; c += (texture2D(t, v + d * 3.231).rgb + texture2D(t, v - d * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }');
  var U = P.u = { t: { value: hdr.texture }, g: { value: gA.texture }, time: { value: 0 }, fear: { value: 0 }, peep: { value: 0 }, ex: { value: 1 }, asp: { value: 1.78 }, red: { value: 0 }, near_: { value: 0 }, bright: { value: 1 }, eye: PEEP.eye, lid: PEEP.lid, scr: PEEP.scr, px: { value: new THREE.Vector2() } };
  var last = mat(U, `varying vec2 v; uniform sampler2D t, g; uniform float time, fear, peep, ex, asp, red, near_, bright, eye, lid, scr; uniform vec2 px;
float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float lm(vec3 c){ return dot(c, vec3(.3, .59, .11)) / (1. + dot(c, vec3(.3, .59, .11))); }
vec3 s(vec2 p){ vec3 n0 = texture2D(t, p + vec2(-.5, -.5) * px).rgb, n1 = texture2D(t, p + vec2(.5, -.5) * px).rgb, n2 = texture2D(t, p + vec2(-.5, .5) * px).rgb, n3 = texture2D(t, p + vec2(.5, .5) * px).rgb; float a = lm(n0), b = lm(n1), c_ = lm(n2), d = lm(n3); vec2 g_ = vec2(-((a + b) - (c_ + d)), (a + c_) - (b + d)); float mn = min(min(a, b), min(c_, d)), mx = max(max(a, b), max(c_, d)), hr = mx - mn; vec3 c = texture2D(t, p).rgb;
  if (hr > max(.015, mx * .11)) { g_ = clamp(g_ / (min(abs(g_.x), abs(g_.y)) + max((a + b + c_ + d) * .03, .008)), -5., 5.) * px; vec3 A = (texture2D(t, p + g_ * (1. / 3. - .5)).rgb + texture2D(t, p + g_ * (2. / 3. - .5)).rgb) * .5, B = A * .5 + (texture2D(t, p - g_ * .5).rgb + texture2D(t, p + g_ * .5).rgb) * .25; float lB = lm(B); c = lB < mn || lB > mx ? A : B; }
  vec3 n = (n0 + n1 + n2 + n3) * .25; float amt = .75; return max(c + clamp((c - n) * amt, -.10, .10), 0.); }
void main(){ vec2 c = v - .5, a = c * vec2(asp, 1.); float r = length(a), k = 1.;
  if (peep > .5) { float R = r / .47; k = smoothstep(1., .90, R); c *= .62 + .62 * R * R; a = c * vec2(asp, 1.); }
  vec2 p = .5 + c; vec2 o = c * (.0012 + .010 * fear) * dot(c, c) * 4.; vec3 col = s(p); if (fear > .02 || peep > .5) { col.r = texture2D(t, p + o).r; col.b = texture2D(t, p - o).b; }
  col += texture2D(g, p).rgb * .55;
  if (peep > .5) { vec2 e = (v - .5) * vec2(asp, 1.) / .47; float d = length(e);
    if (eye > .5) { float an = atan(e.y, e.x), st = h(vec2(floor(an * 26.), 3.)) * .6 + h(vec2(floor(an * 61.), 9.)) * .4; vec3 ir = mix(vec3(.10, .045, .012), vec3(.30, .16, .05), st) * smoothstep(1.02, .66, d) * (.55 + .45 * smoothstep(.55, .72, d)); col = mix(vec3(.0012, .0010, .0011), ir * .32, smoothstep(.50 + .03 * sin(time * 1.7), .60, d)); col += vec3(.55, .42, .28) * smoothstep(.075, .03, length(e - vec2(.20, .30))) * .30;
      float y = (1. - lid) * 1.25 * sqrt(max(0., 1. - e.x * e.x * .55)), q = abs(e.y - .06 * lid) - y; vec3 fl = vec3(.085, .040, .030) * (.65 + .5 * h(floor(gl_FragCoord.xy / 3.)) * .3) * (1. - .5 * abs(e.x)); col = mix(col, fl, smoothstep(-.02, .03, q)); col += vec3(.20, .10, .08) * smoothstep(.05, .0, abs(q)) * .5 * step(.01, lid); }
    if (scr > .0) { for (int i = 0; i < 4; i++) { float x = -.20 + .13 * float(i) + .05 * sin(e.y * 3. + float(i)), t0 = .55 - 1.3 * scr; col += vec3(.10, .085, .06) * smoothstep(.010, .0, abs(e.x - x)) * smoothstep(t0 - .02, t0 + .05, e.y) * step(e.y, .62) * h(vec2(floor(e.y * 90.), float(i))); } } }
  col *= ex * bright * k; float dn = max(fear, near_); col *= 1. - (.66 + .34 * dn) * smoothstep(mix(.30, .10, dn), mix(1.05, .74, dn), r);
  float y = dot(col, vec3(.2126, .7152, .0722)); col = mix(vec3(y), col, .92 - .25 * fear); col = mix(col, vec3(y * 1.9, y * .10, y * .06), red); col *= vec3(1.03, 1., .95);
  gl_FragColor = vec4(col, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
  float n = h(gl_FragCoord.xy + fract(time * 7.13) * 517.) + h(gl_FragCoord.yx + fract(time * 3.7) * 311.) - 1.; float l = dot(gl_FragColor.rgb, vec3(.333)); gl_FragColor.rgb += n * (.030 + .05 * fear) * (1. - .6 * l) * k; }`, true);
  P.size = function () {
    var w = innerWidth, h = innerHeight, d = Math.min(1, 1600 / w); renderer.setPixelRatio(1); renderer.setSize(Math.round(w * d), Math.round(h * d), false); var s = P.steps[P.i], W_ = Math.max(320, Math.round(w * d * s)), H_ = Math.max(180, Math.round(h * d * s)); P.w = W_; P.h = H_;
    hdr.setSize(W_, H_); gA.setSize(W_ >> 2, H_ >> 2); gB.setSize(W_ >> 2, H_ >> 2); U.px.value.set(1 / W_, 1 / H_); U.asp.value = w / h; down.uniforms.px.value.set(1 / W_, 1 / H_); camera.aspect = w / h; camera.updateProjectionMatrix(); dustM.uniforms.ph.value = H_;
  };
  function to(m, t) { q.material = m; renderer.setRenderTarget(t); renderer.render(sc, cam); }
  P.warm = function (say) { renderer.setRenderTarget(hdr); var w = renderer.compileAsync(scene, camera), n = setInterval(function () { var a = renderer.info.programs; say(a.filter(function (q) { return q.isReady(); }).length / a.length); }, 120); renderer.setRenderTarget(null); return w.then(function () { clearInterval(n); }); };
  P.draw = function (t) {
    U.time.value = t; renderer.shadowMap.enabled = true; renderer.setRenderTarget(hdr); renderer.render(scene, camera); P.calls = renderer.info.render.calls; P.tris = renderer.info.render.triangles;
    down.uniforms.t.value = hdr.texture; to(down, gA); blur.uniforms.t.value = gA.texture; blur.uniforms.d.value.set(1.05 / gA.width, 0); to(blur, gB); blur.uniforms.t.value = gB.texture; blur.uniforms.d.value.set(0, 1.05 / gA.height); to(blur, gA); to(last, null);
  };
  // slower than 27 pictures a second: a smaller picture; easily fast enough for a while: a bigger one, but never back to a size that failed
  var bad = 9, good = 0, slow = 0, rest = 0;
  P.pace = function (ms) { if (ms > 250) return; P.avg += (ms - P.avg) * .06; if (!P.auto || (rest -= ms) > 0) return; if (P.avg > 36) { slow += ms; good = 0; } else { slow = 0; good = P.avg < (P.i > 5 ? 17.6 : 21) ? good + ms : 0; } if (slow > 900 && P.i > P.floor) { bad = P.i; P.i = Math.max(P.floor, P.i - (P.avg > 60 ? 2 : 1)); P.size(); slow = 0; rest = 1500; P.avg = 30; } else if (good > 4000 && P.i < P.steps.length - 1 && P.i + 1 < bad) { P.i++; P.size(); good = 0; rest = 1500; P.avg = 26; } };
  P.quality = function (q) { P.auto = q === 'auto'; bad = 9; slow = good = 0; P.i = { low: 2, mid: 4, high: 7 }[q]; if (P.i === undefined) P.i = 6; P.size(); };
  addEventListener('resize', P.size); return P;
})();
