// The window: rain on the pane (drops that sit, drops that run and leave a trail), each one a small lens that shows the street upside down; behind it the house across the street (pictures made once by SHOTS.FAC), what hangs on it, and what hangs at our own window.
var GL = { t: { value: 0 }, f: { value: 0 }, col: { value: new THREE.Color(.05, .061, .105) }, A: { value: null }, F: { value: null }, Gx: { value: null }, C: { value: null }, Cm: { value: null }, hang: { value: 0 }, who: { value: 0 }, cv: { value: new THREE.Vector3(0, 0, 0) }, H: { value: null }, hp: { value: 0 }, lod: { value: 1.2 }, amb: { value: 1 }, fb: { value: 1 } };
(function () {
  var hp = ctex(512, 512, false, function (g) {                              // two long hands that were pressed on the glass from outside, fingers down, and slid a little
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.lineCap = 'round';
    function hand(x, y, k, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k * s, k); g.filter = 'blur(2px)'; g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(0, 0, 19, 24, 0, 0, 6.2832); g.fill(); [[-15, 14, -27, 92, 7.5], [-5, 20, -9, 116, 7.5], [6, 20, 9, 112, 7.5], [15, 14, 26, 84, 7]].forEach(function (f) { g.lineWidth = f[4]; g.beginPath(); g.moveTo(f[0], f[1]); g.quadraticCurveTo((f[0] + f[2]) / 2 * 1.15, (f[1] + f[3]) / 2, f[2], f[3]); g.stroke(); g.beginPath(); g.ellipse(f[2], f[3], f[4] * .72, f[4] * 1.1, 0, 0, 6.2832); g.fill(); }); g.lineWidth = 8; g.beginPath(); g.moveTo(17, -6); g.quadraticCurveTo(36, 4, 45, 34); g.stroke();
      g.filter = 'blur(5px)'; g.strokeStyle = 'rgba(255,255,255,.28)'; [[-27, 92], [-9, 116], [9, 112], [26, 84]].forEach(function (f, i) { g.lineWidth = 9; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0] + 2, f[1] - 60); g.stroke(); }); g.restore(); }
    hand(120, 236, 1.02, 1, .06); hand(414, 262, 1.02, -1, -.10);
  });
  GL.H.value = hp;
  var old = M.glass, g = new THREE.ShaderMaterial({ uniforms: GL, vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: `precision highp float; varying vec3 w; uniform float t, f, hang, who, hp, lod, amb, fb; uniform vec3 col, cv; uniform sampler2D A, F, Gx, C, Cm, H;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// o: xy = where inside the drop (-1..1), z = cover, w = distance from its middle
void st(inout vec4 o, vec2 p, float cell, float dens, float seed, float keep){
  vec2 q = p / cell, i = floor(q), g = fract(q) - .5; if (h1(i + seed + 9.) > dens * keep) return; vec3 r = vec3(h1(i + seed), h1(i + seed + 17.1), h1(i + seed + 53.7));
  float R = mix(.15, .42, r.z * r.z); vec2 d = (g - (r.xy - .5) * (1. - 2. * R) * .95) / R; d.y *= .86; float an = atan(d.y, d.x), l = length(d) * (1. + .11 * sin(an * 2. + r.x * 6.3) + .06 * sin(an * 3. + r.y * 6.3)); if (l < 1.) o = mix(o, vec4(d, 1., l), smoothstep(1., .90, l)); }
float path(float i, float y, float r, float r2, float cw){ return (i + .5 + .20 * sin(y * 17. + r * 40.) + .09 * sin(y * 43. + r2 * 30.)) * cw; }
void run(inout vec4 o, inout float clr, vec2 p, float cw, float seed, float share){
  float i = floor(p.x / cw), r = h1(vec2(i, seed)), r2 = h1(vec2(i, seed + 3.)), r3 = h1(vec2(i, seed + 7.)); if (r > share) return;
  float P = mix(2.6, 7.5, r2), u = fract(t / P + r3 * 7.), yd = 2.30 - 1.50 * (u - .030 * sin(u * 31. + r * 9.)), R = mix(.0038, .0066, r3), L = mix(.35, .95, r2), up = p.y - yd;
  if (up > 0. && up < L) { float dx = p.x - path(i, p.y, r, r2, cw), k = 1. - up / L, wt = R * .62 * sqrt(k); clr = max(clr, smoothstep(R * 1.35, R * .7, abs(dx)) * smoothstep(0., .25, k)); if (abs(dx) < wt) { float m = smoothstep(wt, wt * .6, abs(dx)) * .62 * k; o = mix(o, vec4(dx / wt * .55, .05 * sin(p.y * 260.), 1., .35), m); }
    float c = .0125, j = floor(p.y / c), rr = h1(vec2(j, i + seed)); if (rr > .38) { float Rb = R * mix(.30, .72, fract(rr * 7.7)) * (.35 + .65 * k); vec2 d = vec2(p.x - path(i, (j + .5) * c, r, r2, cw) - (fract(rr * 13.) - .5) * R * .7, p.y - (j + .5) * c) / Rb; float l = length(d); if (l < 1.) o = mix(o, vec4(d, 1., l), smoothstep(1., .85, l)); } }
  vec2 d = vec2(p.x - path(i, yd, r, r2, cw), up) / R; if (d.y > 0.) { d.y *= .56; d.x *= 1. + .55 * d.y; } float l = length(d); if (l < 1.) o = mix(o, vec4(d, 1., l), smoothstep(1., .90, l)); }
vec3 street(vec3 d, float L){ float s = (-8.5 - w.x) / min(d.x, -.03), sc = (-1.33 - w.x) / min(d.x, -.03); vec2 q = vec2(w.z + d.z * s, w.y + d.y * s), uv = vec2(.5 - (q.x - 3.) / 12., (q.y + 1.6) / 6.75);
  vec3 a = textureLod(A, uv, L).rgb, b = mix(textureLod(F, uv, L).rgb, textureLod(Gx, uv, L).rgb, who), sky = vec3(.62, .74, 1.); float up = smoothstep(.30, .75, d.y / max(-d.x, .05));
  vec3 c = a * amb + col * .30 + b * f * fb * vec3(2.5, 2.75, 3.1); c = mix(c, col * 1.7 + sky * f * fb * 3., up);
  vec2 l = (q - vec2(-.62, 2.53)) * vec2(1., 1.25); c += vec3(1., .56, .20) * (7. * exp(-dot(l, l) / .0060) + .22 * exp(-dot(l, l) / .30) + .040 * exp(-length(l) / 1.1)) * amb;
  if (hang > 0.) { vec2 k = vec2(w.z + d.z * sc, w.y + d.y * sc) - cv.xy, ov = vec2(.5 - (k.x - 3.) / 2.9333, (k.y - .75) / 1.65); if (ov.x > 0. && ov.x < 1. && ov.y > 0. && ov.y < 1.) { float m = textureLod(Cm, ov, min(L, 2.)).r * hang; c = mix(c, textureLod(C, ov, min(L, 2.)).rgb * (f * vec3(2.2, 2.4, 2.7) + .02), m); } }
  return c; }
float rain(vec2 a, float s, float fr){ a.x += a.y * .035; vec2 c = vec2(a.x * s, a.y * s * .16 + h1(vec2(fr, s)) * 57.), i = floor(c), g = fract(c); float r = h1(i + fr * 1.7 + s); return step(.80, r) * smoothstep(.055, .0, abs(g.x - .5 - .7 * (fract(r * 31.) - .5))) * smoothstep(0., .25, g.y) * smoothstep(1., .55, g.y); }
void main(){ vec3 d = normalize(w - cameraPosition); vec2 p = vec2(w.z, w.y); vec4 o = vec4(0.); float clr = 0., fr = floor(t * 30. + .002);
  float hm = texture2D(H, vec2((3.6 - w.z) / 1.2, (w.y - .95) / 1.25)).r * hp;
  vec4 R1 = vec4(0.); run(R1, clr, p, .052, 11., .60); run(R1, clr, p + vec2(.021, .4), .083, 37., .55); float kp = (1. - clr) * (1. - smoothstep(.12, .4, hm)), fa = length(w - cameraPosition), k1 = kp * (1. - smoothstep(1.3, 2.4, fa)), k2 = kp * (1. - smoothstep(2.4, 4.4, fa));
  st(o, mat2(.82, -.572, .572, .82) * p + 3.1, .0052, .55, 3., k1); st(o, mat2(.927, .375, -.375, .927) * p + 5.37, .0098, .50, 21., k2); st(o, p + .71, .0185, .42, 43., kp); st(o, p + 1.13, .034, .26, 77., kp); o = mix(o, R1, step(.001, R1.z)); o.z = max(o.z, 0.);
  vec3 c = street(d, lod); vec2 a = d.zy / max(-d.x, .05); float rn = rain(a, 34., fr) + rain(a + .3, 21., fr) * .8 + rain(a + .7, 13., fr) * .55; c += rn * (vec3(.62, .74, 1.) * (.55 * f + .012 * amb) + vec3(1., .6, .28) * .05 * amb * exp(-2.2 * length(a - vec2(-.42, .12))));
  c = c * .93 + col * .05 + .015 * f;
  if (hm > .01) { float sk = h1(vec2(floor(p.x * 900.), 4.)); c = mix(c, street(d + vec3(0., (sk - .5) * .10, 0.), lod + 1.5) * 1.28 + col * .16 + .010, min(hm, 1.) * .85); }
  if (o.z > 0.) { vec3 e = d; e.z -= o.x * .62; e.y -= o.y * .62; vec3 k = street(e, 3.2); float rim = smoothstep(.55, 1., o.w); k *= 1.18 - .92 * rim * rim; k += (vec3(.62, .74, 1.) * (.9 * f + col * .9)) * smoothstep(.34, .0, length(o.xy - vec2(-.30, .42))) * .55; c = mix(c, k, o.z); }
  gl_FragColor = vec4(c, 1.); }` });
  g.color = GL.col.value; g.map = old.map; scene.traverse(function (o) { if (o.isMesh && o.material === old) { o.material = g; window.PANE = o; } }); M.glass = g;
})();
// level: the flash (0..1); the pane follows the clock of the film
function pane(t, f, amb) { GL.t.value = t; GL.f.value = f; GL.amb.value = amb === undefined ? 1 : amb; }
var _set2 = setReady;
setReady = async function (names) {
  await _set2(names); var L = new THREE.TextureLoader();
  for (var k of [['A', 'fac_a.jpg'], ['F', 'fac_f.jpg'], ['Gx', 'fac_g.jpg'], ['C', 'hang.jpg'], ['Cm', 'hang_m.png']]) { var r = await fetch(k[1]); if (!r.ok) continue; var x = await L.loadAsync(k[1]); x.colorSpace = k[0] === 'Cm' ? THREE.NoColorSpace : THREE.SRGBColorSpace; x.anisotropy = 4; x.wrapS = x.wrapT = k[0][0] === 'C' ? THREE.ClampToEdgeWrapping : THREE.MirroredRepeatWrapping; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; GL[k[0]].value = x; }
};
