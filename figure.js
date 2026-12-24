// Two men in the same white thobe: the father, and the one who wears it and is far too long for it.
// Everything is one body: the cloth bends along a spine, neck, head and arms hang on that spine, the face lies on the skull inside the head cloth.
var FIG = (function () {
  var F = {}, K, M_ = {};
  function sm01(x) { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }
  function noise(x, y, z) { return .5 + .25 * Math.sin(x * 31 + 3 * Math.sin(y * 17)) + .25 * Math.sin(z * 37 + y * 23 + 2 * Math.sin(x * 19)); }
  function paint(g, f) { var p = g.attributes.position, c = new Float32Array(p.count * 3); for (var i = 0; i < p.count; i++) { var q = f(p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = q[0]; c[i * 3 + 1] = q[1]; c[i * 3 + 2] = q[2]; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }

  // o: sh shoulder height, w width, up / fore arm lengths, fing finger lengths, fr finger thickness, bad
  function figure(o) {
    var f = { g: new THREE.Group(), arm: [], leg: [] }, sh = o.sh, w = o.w, hem = sh - 1.38, bad = o.bad;
    var shade = function (x, y, z) {                                          // cloth: worn, dirty at the hem; his is bled on from the neck
      var n = noise(x, y, z), a = Math.atan2(x, z + .02), run = Math.pow(.5 + .5 * Math.sin(a * 9 + 1.7 * Math.sin(a * 4 + y * 5)), 2.2), c = [.33, .312, .265], q = .80 + .26 * n, d = sm01((hem + .34 - y) / .34) * (.35 + .5 * n);
      c = [c[0] * q, c[1] * q, c[2] * q]; c = [mix(c[0], .13, d), mix(c[1], .095, d), mix(c[2], .06, d)]; if (!bad) return c;
      var front = .35 + .65 * sm01((z + .05) / .15), k = sm01((y - (sh - .30 - .62 * run * front)) / .16) * (.45 + .55 * n) * front, k2 = sm01((hem + .20 + .25 * run - y) / .2) * .8; k = .96 * sm01(Math.max(k, k2) * 1.55 - .12); var m = .5 + .5 * n; return [mix(c[0] * .80, .070 * m + .012, k), mix(c[1] * .74, .004, k), mix(c[2] * .68, .003, k)];
    };
    var Y = [[.115, .060, .060, .008, .010], [.070, .100, .080, .010, .004], [0, .212, .102, .020], [-.15, .208, .122, .032], [-.50, .182, .126, .050], [-.86, .186, .134, .075], [-1.12, .200, .148, .105], [-1.38, .222, .166, .140]].map(function (r) { return [sh + r[0], r[1] * w, r[2] * w, r[3], r[4] || 0]; });
    var cloth = f.cloth = K.mk(f.g, paint(FLAT.drape(Y, 9, bad ? 2.2 : 1.3, .20, .4), shade), M_.cloth, 0, 0, 0); cloth.frustumCulled = false; var P0 = cloth.geometry.attributes.position.array.slice(), N0 = cloth.geometry.attributes.normal.array.slice();
    if (!bad) K.tube(f.g, [[0, sh + .06, .088 * w], [0, sh - .10, .124 * w], [0, sh - .28, .128 * w]], .003, M_.seam, 12);
    // neck and head
    f.neck = new THREE.Group(); f.g.add(f.neck); var nl = bad ? .20 : .085; var nk = K.mk(f.neck, new THREE.CapsuleGeometry(bad ? .040 : .052, nl + .10, 6, 16), bad ? M_.skin : M_.tan, 0, nl * .5, .0); f.head = new THREE.Group(); f.head.position.set(0, nl + .13, .025); f.head.rotation.order = 'YXZ'; f.neck.add(f.head);
    if (bad) { [-1, 1].forEach(function (s) { K.tube(f.neck, [[s * .022, -.03, .036], [s * .030, nl * .5, .040], [s * .038, nl + .05, .020]], .0062, M_.skin, 14); }); var hm = MESH.tall_head; hm.parent && hm.parent.remove(hm); hm.visible = true; hm.position.set(0, 0, 0); hm.rotation.set(0, 0, 0); hm.scale.setScalar(.94); hm.traverse(function (m) { if (m.isMesh) { m.material = M_.skin; m.castShadow = true; } }); f.head.add(hm); }
    else { var s0 = K.mk(f.head, new THREE.SphereGeometry(.094, 26, 20), M_.tan, 0, -.02, .004); s0.scale.set(.92, 1.24, 1.04); K.mk(f.head, new THREE.SphereGeometry(.072, 18, 14), M_.beard, 0, -.085, .034).scale.set(.95, .85, .95); }
    // the head cloth: open over the face, falls on the shoulders and moves with the head
    var hs = bad ? 1.20 : 1.10, hd = new THREE.Group(); hd.position.y = bad ? -.040 : -.052; hd.scale.setScalar(hs); f.head.add(hd); var wide = bad ? .74 : .66;
    K.mk(hd, paint(FLAT.drape([[.205, .008, .010, 0], [.185, .062, .072, .010], [.120, .096, .112, .012], [.020, .107, .122, .020], [-.060, .124, .124, .030, -.002], [-.115, .160, .132, .035, -.008], [-.200, .186, .138, .042, -.014], [-.315, .180, .130, .060, -.022]], 9, 5, 0, .15, function (y) { return y > .112 ? 0 : y > -.05 ? wide * sm01((.112 - y) / .05) : mix(wide, .42, sm01((-.05 - y) / .14)); }), function (x, y, z) { var n = noise(x * 3, y * 3, z * 3), q = .66 + .20 * n, k = bad ? sm01((-.03 - y - .15 * n) / .09) * .85 * sm01((z + .10) / .12) : 0, d = bad ? .50 : .56; return [mix(.62 * q * d, .062, k), mix(.60 * q * d, .004, k), mix(.545 * q * d, .003, k)]; }), M_.cloth, 0, 0, 0);
    [0, 1].forEach(function (k) { var r = K.mk(hd, new THREE.TorusGeometry((bad ? .102 : .0945) - .0018 * k, .0085, 10, 50), M_.cord, 0, .138 + .0150 * k, 0); r.rotation.x = Math.PI / 2 - .10; r.scale.y = 1.17; });
    if (bad) {
      var fg = new THREE.PlaneGeometry(.178, .285, 16, 22), p = fg.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i); p.setZ(i, .146 - 4.6 * x * x - 1.15 * y * y); } fg.computeVertexNormals(); f.face = K.mk(f.head, fg, M_.face, 0, -.022, 0, false); f.face.renderOrder = 3;
      f.eyes = [-1, 1].map(function (s) { var e = new THREE.Mesh(new THREE.CircleGeometry(.0042, 12), M_.glint); e.position.set(s * .0335, .029, .1455); f.head.add(e); return e; });
    }
    // arms: the sleeve ends where his father's would; the rest of the arm goes on and on
    [-1, 1].forEach(function (s, k) {
      var a = new THREE.Group(), up = o.up, fo = o.fore; a.rotation.order = 'ZXY'; f.g.add(a); K.mk(a, paint(FLAT.drape([[.035, .050, .058, .02], [-.05, .070, .078, .03], [-.30, .062, .070, .06], [-.585, .066, .074, .12]], 6, 3 + s, 0, .6), function (x, y, z) { return shade(x + s * .2, sh + y, z); }), M_.cloth, 0, 0, 0); if (bad) K.mk(a, new THREE.CapsuleGeometry(.030, up - .05, 4, 12), M_.skin, 0, -up / 2, 0);
      var e = new THREE.Group(); e.position.y = -up; a.add(e); K.mk(e, new THREE.CapsuleGeometry(bad ? .0235 : .034, fo - .02, 4, 14), bad ? M_.skin : M_.cloth2, 0, -fo / 2, 0); if (bad) K.mk(e, new THREE.SphereGeometry(.033, 14, 10), M_.skin, 0, 0, -.004);
      var h = new THREE.Group(); h.position.y = -fo; h.rotation.set(0, s * .5, Math.PI); e.add(h); var pm = K.mk(h, new THREE.SphereGeometry(1, 18, 14), bad ? M_.gore : M_.tan, 0, .046, 0); pm.scale.set(.036, .060, .016); var z = bad ? 1 : .55;
      for (var i = 0; i < 4; i++) { var fi = K.finger(h, bad ? M_.gore : M_.tan, o.fing.map(function (l) { return l * [.86, 1, .97, .80][i]; }), o.fr, [.10 + .05 * i, .34, .42]); fi.position.set((i - 1.5) * .0185, .088 - .006 * Math.abs(i - 1.4), .002); fi.rotation.z = -(i - 1.5) * .10; } var th = K.finger(h, bad ? M_.gore : M_.tan, [o.fing[0] * .75, o.fing[1] * .75], o.fr * 1.08, [.2, .35]); th.position.set(-s * .030, .030, .006); th.rotation.z = s * .75;
      weld(h, []); f.arm.push({ g: a, fore: e, hand: h });
    });
    // legs
    [-1, 1].forEach(function (s, k) { var l = new THREE.Group(); l.position.set(s * .082, sh - 1.02, 0); f.g.add(l); var y0 = -(sh - 1.02); if (bad) { K.tube(l, [[0, 0, 0], [s * .006, y0 * .48, .022], [s * .004, y0 * .52, .016], [0, y0 * .72, -.010], [0, y0 + .055, -.012]], .030, M_.skin, 26); K.mk(l, new THREE.SphereGeometry(.040, 14, 10), M_.skin, s * .005, y0 * .50, .018); var ft = K.mk(l, new THREE.SphereGeometry(1, 20, 12), M_.skin, 0, y0 + .026, .055); ft.scale.set(.040, .028, .125); for (var i = 0; i < 5; i++) { var t = K.mk(l, new THREE.CapsuleGeometry(.0085, .045, 4, 8), M_.gore, (i - 2) * .0155, y0 + .013, .175 - .010 * Math.abs(i - 1.5)); t.rotation.x = 1.52; } } else { K.tube(l, [[0, 0, 0], [0, y0 * .5, .01], [0, y0 + .10, -.01]], .050, M_.cloth2, 14); var b = FLAT.his[k].clone(); b.visible = true; b.position.set(0, y0, .06); b.rotation.set(0, s * .08, 0); l.add(b); } weld(l, []); f.leg.push(l); });

    // the spine: a bend that starts at the waist and grows to the neck
    var y0 = sh - .90, L = .90 + .10, was = null, sp = function (y, A) { var s = y - y0; if (s <= 0 || Math.abs(A) < 1e-3) return [y, 0, 0]; var th = A * s / L; return [y0 + L / A * Math.sin(th), L / A * (1 - Math.cos(th)), th]; };
    f.top = o.sh + .1 + nl + .13 + .16;
    f.pose = function (q) {                                                   // bend, hx, hy, hz: head; af, ao, ae: arms forward, out, elbow; walk
      var A = q.bend || 0; if (was === null || Math.abs(A - was) > .006) { was = A; var p = cloth.geometry.attributes.position, n = cloth.geometry.attributes.normal; for (var i = 0; i < p.count; i++) { var j = i * 3, r = sp(P0[j + 1], A), c = Math.cos(r[2]), s = Math.sin(r[2]), z = P0[j + 2]; p.array[j + 1] = r[0] - z * s; p.array[j + 2] = r[1] + z * c; n.array[j + 1] = N0[j + 1] * c - N0[j + 2] * s; n.array[j + 2] = N0[j + 1] * s + N0[j + 2] * c; } p.needsUpdate = n.needsUpdate = true; var t = sp(sh + .085, A); f.neck.position.set(0, t[0], t[1]); f.neck.rotation.x = f.th = t[2]; t = sp(sh - .035, A); f.arm.forEach(function (a, k) { a.g.position.set((k ? 1 : -1) * .196 * w, t[0], t[1]); }); }
      f.head.rotation.set(-f.th + (q.hx || 0), q.hy || 0, q.hz || 0); var w_ = q.walk || 0; f.arm.forEach(function (a, k) { var s = k ? 1 : -1; a.g.rotation.x = -((q.af ? q.af[k] : 0) + .10 * Math.sin(w_ + k * Math.PI)); a.g.rotation.z = s * ((q.ao ? q.ao[k] : .05)); a.fore.rotation.x = -(q.ae ? q.ae[k] : .12); }); f.leg.forEach(function (l, k) { l.rotation.x = -(q.st || 0) * Math.sin(w_ + (k ? 0 : Math.PI)) * .34; });
    };
    f.pose({ bend: .02 }); f.g.visible = false; scene.add(f.g); ROOMS.own.push(f.g); return f;
  }

  F.build = function (man) {
    K = ROOMS.kit; var D = THREE.DoubleSide; M_.cloth = K.std(0xffffff, .93, { side: D, vertexColors: true, envMap: null }); M_.cloth2 = K.std(0x99927f, .93, { envMap: null }); M_.seam = K.std(0x6d6758, .9, { envMap: null }); M_.cord = FLAT.cord; M_.tan = K.std(0x5a3d2a, .62, { envMap: null }); M_.beard = K.std(0x0c0907, .95, { envMap: null }); M_.gore = K.std(0x3a0d09, .42, { envMapIntensity: .35 }); M_.skin = triplanar(K.std(0x564d47, .66, { envMapIntensity: .08 }), 7, .42, '.62,.56,.54'); M_.glint = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    // the face: cut out of its picture with a soft edge, so the skull underneath takes over
    var W = 332, H = 520, C = K.cv(W, H), a = C.g; a.drawImage(man, 112, 92, 166, 260, 0, 0, W, H); a.globalCompositeOperation = 'destination-in'; a.save(); a.translate(W / 2, H / 2); a.scale(1, H / W); var G_ = a.createRadialGradient(0, 0, W * .36, 0, 0, W * .50); G_.addColorStop(0, '#000'); G_.addColorStop(1, 'rgba(0,0,0,0)'); a.fillStyle = G_; a.fillRect(-W, -W, 2 * W, 2 * W); a.restore(); var t = K.tex(C); M_.face = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .55, emissiveMap: t, emissive: 0x000000 });
    F.face = M_.face; F.glint = M_.glint;
    F.mon = figure({ sh: 2.04, w: .90, up: .62, fore: .60, fing: [.110, .098, .090], fr: .0098, bad: true }); F.dad = figure({ sh: 1.46, w: 1, up: .30, fore: .24, fing: [.036, .026, .020], fr: .0088 });
    // a hand of his alone, for the little lens
    F.paw = new THREE.Group(); var h = F.mon.arm[1].hand.clone(); h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); F.paw.add(h); K.mk(F.paw, new THREE.CapsuleGeometry(.0235, .62, 4, 14), M_.skin, 0, -.33, 0); F.paw.visible = false; scene.add(F.paw); ROOMS.own.push(F.paw);
    // the player's own body: nobody sees it, but it has a shadow
    var gm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), G2 = F.ghost = { g: new THREE.Group(), legs: [] }; var pt = function (g, x, y, z, par) { var m = new THREE.Mesh(g, gm); m.position.set(x, y, z); m.castShadow = true; (par || G2.g).add(m); return m; }; pt(new THREE.SphereGeometry(.105, 18, 14), 0, 1.48, 0).scale.set(.9, 1.12, .95); pt(new THREE.CylinderGeometry(.04, .05, .12, 12), 0, 1.33, 0); var bd = pt(new THREE.CapsuleGeometry(.135, .36, 6, 18), 0, 1.02, 0); bd.scale.z = .62; pt(new THREE.CapsuleGeometry(.040, .44, 4, 10), -.17, 1.0, 0).rotation.z = -.10; G2.arm = new THREE.Group(); G2.arm.position.set(.17, 1.24, 0); G2.g.add(G2.arm); pt(new THREE.CapsuleGeometry(.040, .44, 4, 10), 0, -.24, 0, G2.arm); [-1, 1].forEach(function (s) { var l = new THREE.Group(); l.position.set(s * .072, .80, 0); G2.g.add(l); pt(new THREE.CapsuleGeometry(.056, .62, 4, 10), 0, -.40, 0, l); G2.legs.push(l); }); G2.g.visible = false; scene.add(G2.g); ROOMS.own.push(G2.g);
  };
  return F;
})();
