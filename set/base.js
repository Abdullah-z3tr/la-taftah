      var THREE = window.THREE, X = window.THREEX;
      var DUR = 27.6, T_S4 = 4.3, T_S4B = 7.7, T_S5 = 9.55, T_COVER = 10.65, T_S6 = 17.0, T_S7 = 22.8, T_S7B = 26.0;
      var KN = [1.0, 1.7, 2.4];
      var KX = -0.36, KY = 0.975;
      var SLAB_Z = -0.065, SLAB_D = 0.045;

      var old = document.getElementById("hall-canvas");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      if (window.__hallRenderer) { try { window.__hallRenderer.dispose(); } catch (e) {} }
      var stage = document.getElementById("hall-stage");
      var canvas = document.createElement("canvas");
      canvas.id = "hall-canvas"; canvas.width = 1280; canvas.height = 720;
      canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;display:block";
      canvas.setAttribute("data-layout-allow-overflow", "");
      stage.appendChild(canvas);

      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" });
      window.__hallRenderer = renderer;
      renderer.setPixelRatio(1);
      
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;

      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0, 0, 0);
      var camera = new THREE.PerspectiveCamera(36, 1920 / 1080, 0.008, 30);

      /* ------------------------------------------------------------ textures (seeded, drawn once) */
      function ctex(w, h, srgb, draw) {
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        var g = c.getContext("2d"); draw(g, w, h);
        var t = new THREE.CanvasTexture(c);
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
      }
      function rep(t, rx, ry) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return t; }

      // porcelain floor tiles, 60 cm, 4 x 4 per texture (2.4 m)
      function drawTiles(g, rough) {
        for (var ty = 0; ty < 4; ty++) for (var tx = 0; tx < 4; tx++) {
          var id = tx + ty * 4;
          if (rough) { g.fillStyle = "rgb(0," + (96 + (hfHash(id, 4) * 22 | 0)) + ",0)"; }
          else { var v = 146 + Math.round((hfHash(id, 3) - 0.5) * 16); g.fillStyle = "rgb(" + v + "," + (v - 5) + "," + (v - 12) + ")"; }
          g.fillRect(tx * 256, ty * 256, 256, 256);
          for (var m = 0; m < 7; m++) {
            var cx = tx * 256 + hfHash(id * 10 + m, 9) * 256, cy = ty * 256 + hfHash(id * 10 + m, 10) * 256, r = 30 + hfHash(id * 10 + m, 11) * 100;
            var gr = g.createRadialGradient(cx, cy, 0, cx, cy, r), a = 0.04 + 0.06 * hfHash(id * 10 + m, 12);
            if (rough) { gr.addColorStop(0, "rgba(0,170,0," + (a * 1.6).toFixed(3) + ")"); gr.addColorStop(1, "rgba(0,170,0,0)"); }
            else { gr.addColorStop(0, "rgba(255,248,236," + a.toFixed(3) + ")"); gr.addColorStop(1, "rgba(255,248,236,0)"); }
            g.save(); g.beginPath(); g.rect(tx * 256, ty * 256, 256, 256); g.clip();
            g.fillStyle = gr; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); g.restore();
          }
          if (!rough) for (var k = 0; k < 1300; k++) {
            var x = tx * 256 + hfHash(k + id * 3000, 5) * 256, y = ty * 256 + hfHash(k + id * 3000, 6) * 256, s = hfHash(k + id * 3000, 7);
            g.fillStyle = s > 0.5 ? "rgba(255,246,232,0.07)" : "rgba(30,26,22,0.08)";
            g.fillRect(x, y, 1 + (s * 3 | 0), 1 + (s * 3 | 0));
          }
        }
        g.fillStyle = rough ? "rgb(0,235,0)" : "rgb(52,48,44)";
        for (var i = 0; i <= 4; i++) { g.fillRect(i * 256 - 2, 0, 4, 1024); g.fillRect(0, i * 256 - 2, 1024, 4); }
      }
      var tileCol = ctex(1024, 1024, true, function (g) { drawTiles(g, false); });
      var tileRough = ctex(1024, 1024, false, function (g) { drawTiles(g, true); });

      var plaster = ctex(512, 512, true, function (g) {
        g.fillStyle = "rgb(152,147,139)"; g.fillRect(0, 0, 512, 512);
        for (var k = 0; k < 70; k++) {
          var x = hfHash(k, 51) * 512, y = hfHash(k, 52) * 512, r = 30 + hfHash(k, 53) * 110, a = 0.035 * hfHash(k, 54);
          var gr = g.createRadialGradient(x, y, 0, x, y, r), c = hfHash(k, 55) > 0.5 ? "255,250,240" : "70,66,60";
          gr.addColorStop(0, "rgba(" + c + "," + a.toFixed(3) + ")"); gr.addColorStop(1, "rgba(" + c + ",0)");
          g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
        for (var j = 0; j < 9000; j++) {
          g.fillStyle = hfHash(j, 57) > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
          g.fillRect(hfHash(j, 58) * 512, hfHash(j, 59) * 512, 1.5, 1.5);
        }
      });

      // lightning cookie: the side window seen from outside, mullions and rain on the glass
      var cookie = ctex(512, 512, false, function (g) {
        g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
        var x0 = 158, y0 = 182, w = 196, h = 150;
        g.filter = "blur(2.5px)";
        g.fillStyle = "#fff"; g.fillRect(x0, y0, w, h);
        g.fillStyle = "#000"; g.fillRect(256 - 6, y0 - 4, 12, h + 8); g.fillRect(x0 - 4, y0 + h * 0.36 - 5, w + 8, 10);
        g.filter = "none";
        for (var k = 0; k < 150; k++) {
          var x = x0 + hfHash(k, 31) * w, y = y0 + hfHash(k, 32) * h, r = 0.4 + Math.pow(hfHash(k, 33), 2) * 1.6;
          g.fillStyle = "rgba(0,0,0," + (0.15 + 0.25 * hfHash(k, 34)).toFixed(3) + ")"; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
        }
        g.strokeStyle = "rgba(0,0,0,0.22)"; g.lineWidth = 1.0;
        for (var s = 0; s < 12; s++) { var sx = x0 + hfHash(s, 35) * w, sy = y0 + hfHash(s, 36) * h * 0.6, len = 16 + hfHash(s, 37) * 64; g.beginPath(); g.moveTo(sx, sy); g.bezierCurveTo(sx + 2, sy + len * 0.3, sx - 2, sy + len * 0.7, sx + 1, sy + len); g.stroke(); }
      });

      // cheat-light cookie: the light that leaks under the door only spreads over the door's width
      var slit = ctex(256, 256, false, function (g) {
        var gr = g.createLinearGradient(0, 0, 256, 0);
        gr.addColorStop(0.00, "#000"); gr.addColorStop(0.12, "#000"); gr.addColorStop(0.20, "#fff"); gr.addColorStop(0.80, "#fff"); gr.addColorStop(0.88, "#000"); gr.addColorStop(1.00, "#000");
        g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
        var vg = g.createLinearGradient(0, 0, 0, 256);
        vg.addColorStop(0.00, "rgba(0,0,0,1)"); vg.addColorStop(0.47, "rgba(0,0,0,1)"); vg.addColorStop(0.56, "rgba(0,0,0,0)"); vg.addColorStop(1.00, "rgba(0,0,0,0)");
        g.fillStyle = vg; g.fillRect(0, 0, 256, 256);
      });

      var glowTex = ctex(512, 512, true, function (g) {
        var gr = g.createRadialGradient(256, 300, 8, 256, 300, 330);
        gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.45, "#c3ccdc"); gr.addColorStop(1, "#2c313b");
        g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
      });

      var glassTex = ctex(256, 256, true, function (g) {
        var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#9aa6bc");
        g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
        for (var k = 0; k < 260; k++) { var x = hfHash(k, 61) * 256, y = hfHash(k, 62) * 256, r = 0.6 + Math.pow(hfHash(k, 63), 2) * 3;
          g.fillStyle = "rgba(20,26,40," + (0.25 + 0.4 * hfHash(k, 64)).toFixed(3) + ")"; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
      });

      var brassTex = ctex(256, 1024, true, function (g) {
        var gr = g.createLinearGradient(0, 0, 256, 0);
        gr.addColorStop(0, "#5f4c2c"); gr.addColorStop(0.16, "#a1854f"); gr.addColorStop(0.5, "#b99c62"); gr.addColorStop(0.84, "#a1854f"); gr.addColorStop(1, "#5f4c2c");
        g.fillStyle = gr; g.fillRect(0, 0, 256, 1024);
        for (var k = 0; k < 900; k++) { var x = hfHash(k, 71) * 256, y = hfHash(k, 72) * 1024, len = 40 + hfHash(k, 73) * 260;
          g.fillStyle = hfHash(k, 74) > 0.5 ? "rgba(255,240,200,0.06)" : "rgba(40,30,15,0.08)"; g.fillRect(x, y, 1, len); }
        for (var m = 0; m < 26; m++) { var cx = hfHash(m, 75) * 256, cy = hfHash(m, 76) * 1024, r = 10 + hfHash(m, 77) * 40;
          var tg = g.createRadialGradient(cx, cy, 0, cx, cy, r); tg.addColorStop(0, "rgba(38,32,18,0.38)"); tg.addColorStop(1, "rgba(38,32,18,0)");
          g.fillStyle = tg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
        g.strokeStyle = "rgba(255,236,190,0.2)"; g.lineWidth = 0.8;
        for (var q = 0; q < 14; q++) { var sx = hfHash(q, 78) * 256, sy = hfHash(q, 79) * 1024, a2 = (hfHash(q, 80) - 0.5) * 1.2, l2 = 20 + hfHash(q, 81) * 70;
          g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.sin(a2) * l2, sy + Math.cos(a2) * l2); g.stroke(); }
      });
      var brassRough = ctex(256, 1024, false, function (g) {
        g.fillStyle = "rgb(0,88,0)"; g.fillRect(0, 0, 256, 1024);
        for (var k = 0; k < 1400; k++) { var x = hfHash(k, 82) * 256, y = hfHash(k, 83) * 1024, len = 30 + hfHash(k, 84) * 200;
          g.fillStyle = hfHash(k, 85) > 0.5 ? "rgba(0,150,0,0.25)" : "rgba(0,40,0,0.25)"; g.fillRect(x, y, 1, len); }
        for (var m = 0; m < 26; m++) { var cx = hfHash(m, 75) * 256, cy = hfHash(m, 76) * 1024, r = 10 + hfHash(m, 77) * 40;
          var tg = g.createRadialGradient(cx, cy, 0, cx, cy, r); tg.addColorStop(0, "rgba(0,210,0,0.55)"); tg.addColorStop(1, "rgba(0,210,0,0)");
          g.fillStyle = tg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
      });

      var envTex = ctex(512, 256, true, function (g) {
        g.fillStyle = "#030304"; g.fillRect(0, 0, 512, 256);
        g.filter = "blur(14px)";
        g.fillStyle = "#33405a"; g.fillRect(70, 60, 64, 96);
        g.fillStyle = "#1c1f26"; g.fillRect(250, 150, 220, 60);
        g.fillStyle = "#4a5060"; g.fillRect(350, 120, 40, 24);
        g.filter = "none";
      });
      envTex.mapping = THREE.EquirectangularReflectionMapping;
      var pmrem = new THREE.PMREMGenerator(renderer);
      var envMap = pmrem.fromEquirectangular(envTex).texture;

      /* ------------------------------------------------------------ materials */
      var M = {
        floor: new THREE.MeshStandardMaterial({ map: rep(tileCol, 2.1 / 2.4, 7.6 / 2.4), roughnessMap: rep(tileRough, 2.1 / 2.4, 7.6 / 2.4), roughness: 1.0, metalness: 0, envMap: envMap, envMapIntensity: 0.06 }),
        outFloor: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.05, 0.055) }),
        wall: new THREE.MeshStandardMaterial({ map: rep(plaster, 1 / 1.5, 1 / 1.5), roughness: 0.93 }),
        ceil: new THREE.MeshStandardMaterial({ map: plaster, color: 0xd9d9d9, roughness: 0.97 }),
        skirt: new THREE.MeshStandardMaterial({ color: 0x8f8a83, roughness: 0.32, envMap: envMap, envMapIntensity: 0.12 }),
        wood: new THREE.MeshStandardMaterial({ color: 0xbfac98, roughness: 0.6, envMap: envMap, envMapIntensity: 0.05 }),
        darkWood: new THREE.MeshStandardMaterial({ color: 0x5a4c42, roughness: 0.55, envMap: envMap, envMapIntensity: 0.06 }),
        metal: new THREE.MeshStandardMaterial({ color: 0x9a8862, metalness: 0.9, roughness: 0.42, envMap: envMap, envMapIntensity: 1.0 }),
        black: new THREE.MeshBasicMaterial({ color: 0x000000 }),
        body: new THREE.MeshStandardMaterial({ color: 0x0e0e0f, roughness: 0.9 }),
        glow: new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(0.95, 0.68, 0.42) }),
        lens: new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) }),
        glass: new THREE.MeshBasicMaterial({ map: glassTex, color: new THREE.Color(0.01, 0.012, 0.018) }),
        picGlass: new THREE.MeshStandardMaterial({ color: 0x060606, roughness: 0.07, metalness: 0, envMap: envMap, envMapIntensity: 0.7 }),
        switchPlate: new THREE.MeshStandardMaterial({ color: 0xd5d1c8, roughness: 0.38 })
      };

      function add(geo, mat, x, y, z, opt) {
        var m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        m.receiveShadow = true;
        if (opt && opt.rx) m.rotation.x = opt.rx;
        if (opt && opt.ry) m.rotation.y = opt.ry;
        if (opt && opt.cast) m.castShadow = true;
        scene.add(m);
        return m;
      }
      function boxAt(x0, x1, y0, y1, z0, z1, mat, opt) {
        return add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, opt);
      }
      function poly(pts) { var s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; }

      /* ------------------------------------------------------------ the corridor (door wall at z = 0, corridor toward +z) */
      var CW = 1.05, CH = 2.7, CL = 7.6;
      add(new THREE.PlaneGeometry(2 * CW, CL), M.floor, 0, 0, CL / 2, { rx: -Math.PI / 2 });
      add(new THREE.PlaneGeometry(2 * CW, CL), M.ceil, 0, CH, CL / 2, { rx: Math.PI / 2 });

      // left wall with the window (z 2.4-3.6, y 0.95-2.2); u runs along -z
      var lw = poly([[0, 0], [CL, 0], [CL, CH], [0, CH]]);
      var wh = new THREE.Path(); wh.moveTo(CL - 3.6, 0.95); wh.lineTo(CL - 2.4, 0.95); wh.lineTo(CL - 2.4, 2.2); wh.lineTo(CL - 3.6, 2.2); wh.closePath(); lw.holes.push(wh);
      add(new THREE.ShapeGeometry(lw), M.wall, -CW, 0, CL, { ry: Math.PI / 2 });
      // right wall with a dark side doorway (z 4.4-5.3)
      var rw = poly([[0, 0], [4.4, 0], [4.4, 2.1], [5.3, 2.1], [5.3, 0], [CL, 0], [CL, CH], [0, CH]]);
      add(new THREE.ShapeGeometry(rw), M.wall, CW, 0, 0, { ry: -Math.PI / 2 });
      // door wall with the opening (x -0.47..0.47, y 0..2.1)
      var dw = poly([[-CW, 0], [-0.47, 0], [-0.47, 2.1], [0.47, 2.1], [0.47, 0], [CW, 0], [CW, CH], [-CW, CH]]);
      add(new THREE.ShapeGeometry(dw), M.wall, 0, 0, 0);

      // window reveal, glass and mullions
      boxAt(-CW - 0.14, -CW, 0.93, 0.95, 2.4, 3.6, M.skirt);
      boxAt(-CW - 0.14, -CW, 2.2, 2.22, 2.4, 3.6, M.wall);
      boxAt(-CW - 0.14, -CW, 0.95, 2.2, 2.38, 2.4, M.wall);
      boxAt(-CW - 0.14, -CW, 0.95, 2.2, 3.6, 3.62, M.wall);
      add(new THREE.PlaneGeometry(1.2, 1.25), M.glass, -CW - 0.12, 1.575, 3.0, { ry: Math.PI / 2 });
      boxAt(-CW - 0.12, -CW - 0.08, 0.95, 2.2, 2.98, 3.02, M.darkWood);
      boxAt(-CW - 0.12, -CW - 0.08, 1.73, 1.77, 2.4, 3.6, M.darkWood);

      // side doorway: reveals and darkness
      boxAt(CW, CW + 0.12, 0, 2.1, 4.38, 4.4, M.wall);
      boxAt(CW, CW + 0.12, 0, 2.1, 5.3, 5.32, M.wall);
      boxAt(CW, CW + 0.12, 2.1, 2.12, 4.4, 5.3, M.wall);
      add(new THREE.PlaneGeometry(0.9, 2.1), M.black, CW + 0.12, 1.05, 4.85, { ry: -Math.PI / 2 });
      boxAt(CW - 0.018, CW, 0, 2.17, 4.33, 4.4, M.wood); boxAt(CW - 0.018, CW, 0, 2.17, 5.3, 5.37, M.wood); boxAt(CW - 0.018, CW, 2.1, 2.17, 4.33, 5.37, M.wood);

      // skirting
      boxAt(-CW, -CW + 0.012, 0, 0.085, 0, CL, M.skirt);
      boxAt(CW - 0.012, CW, 0, 0.085, 0, 4.33, M.skirt); boxAt(CW - 0.012, CW, 0, 0.085, 5.37, CL, M.skirt);
      boxAt(-CW, -0.545, 0, 0.085, 0, 0.012, M.skirt); boxAt(0.545, CW, 0, 0.085, 0, 0.012, M.skirt);

      // door casing, jambs
      boxAt(-0.545, -0.47, 0, 2.175, 0, 0.02, M.wood); boxAt(0.47, 0.545, 0, 2.175, 0, 0.02, M.wood); boxAt(-0.545, 0.545, 2.1, 2.175, 0, 0.02, M.wood);
      boxAt(-0.49, -0.47, 0, 2.1, -0.12, 0, M.wood); boxAt(0.47, 0.49, 0, 2.1, -0.12, 0, M.wood); boxAt(-0.49, 0.49, 2.1, 2.12, -0.12, 0, M.wood);

      // console table by the door, a framed picture, the light switch
      boxAt(0.70, CW - 0.01, 0.785, 0.82, 0.92, 2.02, M.darkWood, { cast: true });
      boxAt(0.72, CW - 0.02, 0.20, 0.785, 0.95, 1.99, M.darkWood, { cast: true });
      boxAt(0.705, 0.72, 0.24, 0.76, 0.98, 1.47, M.wood); boxAt(0.705, 0.72, 0.24, 0.76, 1.49, 1.96, M.wood);
      boxAt(0.73, 0.77, 0, 0.2, 0.97, 1.01, M.darkWood, { cast: true }); boxAt(0.73, 0.77, 0, 0.2, 1.93, 1.97, M.darkWood, { cast: true });
      boxAt(CW - 0.035, CW, 1.3, 1.82, 2.35, 3.05, M.darkWood, { cast: true });
      add(new THREE.PlaneGeometry(0.62, 0.44), M.picGlass, CW - 0.036, 1.56, 2.7, { ry: -Math.PI / 2 });
      boxAt(CW - 0.01, CW, 1.14, 1.26, 0.30, 0.38, M.switchPlate);

      /* ------------------------------------------------------------ the door */
      function keyholePts(cx, cy) {
        var pts = [], r = 0.0058, yc = cy + 0.0045, hw = 0.0026, a = Math.asin(hw / r), n = 30;
        var a0 = -Math.PI / 2 + a, a1 = 1.5 * Math.PI - a;
        for (var i = 0; i <= n; i++) { var an = a0 + (a1 - a0) * i / n; pts.push(new THREE.Vector2(cx + r * Math.cos(an), yc + r * Math.sin(an))); }
        pts.push(new THREE.Vector2(cx - 0.0042, cy - 0.0115)); pts.push(new THREE.Vector2(cx + 0.0042, cy - 0.0115));
        return pts;
      }
      var doorGroup = new THREE.Group(); scene.add(doorGroup);
      var ds = poly([[-0.4665, 0.016], [0.4665, 0.016], [0.4665, 2.096], [-0.4665, 2.096]]);
      ds.holes.push(new THREE.Path(keyholePts(KX, KY)));
      var slab = new THREE.Mesh(new THREE.ExtrudeGeometry(ds, { depth: SLAB_D, bevelEnabled: false, curveSegments: 6 }), M.wood);
      slab.position.z = SLAB_Z; slab.receiveShadow = true; doorGroup.add(slab);
      var FZ = SLAB_Z + SLAB_D;   // front face (-0.02)
      function mold(x0, x1, y0, y1) {
        var w = 0.022, d = 0.01, ms = [[x0, x1, y1 - w, y1], [x0, x1, y0, y0 + w], [x0, x0 + w, y0, y1], [x1 - w, x1, y0, y1]];
        for (var i = 0; i < 4; i++) { var b = ms[i]; var m = new THREE.Mesh(new THREE.BoxGeometry(b[1] - b[0], b[3] - b[2], d), M.wood); m.position.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, FZ + d / 2); m.receiveShadow = true; doorGroup.add(m); }
      }
      mold(-0.30, -0.035, 1.18, 1.96); mold(0.035, 0.30, 1.18, 1.96); mold(-0.30, -0.035, 0.16, 0.98); mold(0.035, 0.30, 0.16, 0.98);
      // escutcheon backplate with the same keyhole, rose, lever
      var es = new THREE.Shape(); var ex = KX, ey = KY + 0.05, ew = 0.026, eh = 0.122, er = 0.012;
      es.moveTo(ex - ew + er, ey - eh); es.lineTo(ex + ew - er, ey - eh); es.quadraticCurveTo(ex + ew, ey - eh, ex + ew, ey - eh + er); es.lineTo(ex + ew, ey + eh - er);
      es.quadraticCurveTo(ex + ew, ey + eh, ex + ew - er, ey + eh); es.lineTo(ex - ew + er, ey + eh); es.quadraticCurveTo(ex - ew, ey + eh, ex - ew, ey + eh - er); es.lineTo(ex - ew, ey - eh + er); es.quadraticCurveTo(ex - ew, ey - eh, ex - ew + er, ey - eh);
      es.holes.push(new THREE.Path(keyholePts(KX, KY)));
      [brassTex, brassRough].forEach(function (tx) { tx.repeat.set(1 / (2 * ew), 1 / (2 * eh)); tx.offset.set(-(ex - ew) / (2 * ew), -(ey - eh) / (2 * eh)); tx.needsUpdate = true; });
      M.plate = new THREE.MeshStandardMaterial({ map: brassTex, roughnessMap: brassRough, roughness: 1.0, metalness: 0.88, envMap: envMap, envMapIntensity: 1.0 });
      var plate = new THREE.Mesh(new THREE.ExtrudeGeometry(es, { depth: 0.0028, bevelEnabled: true, bevelThickness: 0.0009, bevelSize: 0.0012, bevelSegments: 3, curveSegments: 10 }), M.plate);
      plate.position.z = FZ + 0.0009; plate.receiveShadow = true; doorGroup.add(plate);
      var rose = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.021, 0.008, 40), M.metal); rose.rotation.x = Math.PI / 2; rose.position.set(KX, KY + 0.105, FZ + 0.008); doorGroup.add(rose);
      var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0095, 0.05, 28), M.metal); neck.rotation.x = Math.PI / 2; neck.position.set(KX, KY + 0.105, FZ + 0.035); doorGroup.add(neck);
      var leverPivot = new THREE.Group(); leverPivot.position.set(KX, KY + 0.105, FZ + 0.058); doorGroup.add(leverPivot);
      var lever = new THREE.Mesh(new X.RoundedBoxGeometry(0.125, 0.018, 0.015, 3, 0.006), M.metal); lever.position.set(0.055, 0, 0); leverPivot.add(lever);

      /* ------------------------------------------------------------ outside: the landing, its lamp, the visitor */
      add(new THREE.PlaneGeometry(4, 2.5), M.outFloor, 0, 0, -1.95, { rx: -Math.PI / 2 });
      var OF = { x0: -0.8, x1: 0.8, z0: -0.7, W: 512, H: 224 };
      var ofCanvas = document.createElement("canvas"); ofCanvas.width = OF.W; ofCanvas.height = OF.H;
      var ofCtx = ofCanvas.getContext("2d");
      var ofTex = new THREE.CanvasTexture(ofCanvas); ofTex.colorSpace = THREE.SRGBColorSpace;
      M.outNear = new THREE.MeshBasicMaterial({ map: ofTex, color: new THREE.Color(2.7, 1.9, 1.15) });
      add(new THREE.PlaneGeometry(OF.x1 - OF.x0, -OF.z0), M.outNear, 0, 0.0004, OF.z0 / 2, { rx: -Math.PI / 2 });
      var LAMP = { x: 0.05, y: 2.35, z: -2.55 };
      function ofX(x) { return (x - OF.x0) / (OF.x1 - OF.x0) * OF.W; }
      function ofY(z) { return (z - OF.z0) / (-OF.z0) * OF.H; }
      function drawLanding(v) {
        var g = ofCtx, W = OF.W, H = OF.H;
        g.filter = "none";
        var gr = g.createRadialGradient(ofX(0.04), ofY(0.05), 6, ofX(0.04), ofY(0.05), W * 0.62);
        gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.55, "#d6dae3"); gr.addColorStop(1, "#7e8492");
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.filter = "blur(6px)";
        var legs = [[v.L, v.l1], [v.R, v.l2]];
        for (var i = 0; i < 2; i++) {
          var lx = legs[i][0], f1 = (0 - LAMP.z) / (-0.55 - LAMP.z);
          var cx1 = LAMP.x + (lx - LAMP.x) * f1, hw0 = 0.07, hw1 = 0.07 * f1;
          g.fillStyle = "rgba(0,0,0,0.86)";
          g.beginPath(); g.moveTo(ofX(lx - hw0), ofY(-0.55)); g.lineTo(ofX(lx + hw0), ofY(-0.55)); g.lineTo(ofX(cx1 + hw1), ofY(0.02)); g.lineTo(ofX(cx1 - hw1), ofY(0.02)); g.closePath(); g.fill();
          g.fillStyle = "rgba(0,0,0,0.9)";
          g.beginPath(); g.ellipse(ofX(lx), ofY(-0.45), (0.06 / 1.6) * W, (0.15 / 0.7) * H, 0, 0, Math.PI * 2); g.fill();
        }
        g.filter = "none";
        ofTex.needsUpdate = true;
      }
      add(new THREE.PlaneGeometry(6, 5), M.glow, 0, 1.3, -3.2);
      var visitor = { g: new THREE.Group() }; scene.add(visitor.g);
      function part(geo, x, y, z) { var m = new THREE.Mesh(geo, M.body); m.position.set(x, y, z); m.castShadow = true; visitor.g.add(m); return m; }
      var legGeo = new THREE.CylinderGeometry(0.062, 0.07, 0.84, 18);
      var shoeGeo = new X.RoundedBoxGeometry(0.105, 0.085, 0.28, 3, 0.03);
      visitor.legL = part(legGeo, 0, 0.5, -0.55); visitor.legR = part(legGeo, 0, 0.5, -0.55);
      visitor.shoeL = part(shoeGeo, 0, 0.0425, -0.45); visitor.shoeR = part(shoeGeo, 0, 0.0425, -0.45);
      visitor.torso = part(new THREE.BoxGeometry(0.42, 0.76, 0.24), 0, 1.3, -0.56);
      var lens = new THREE.Mesh(new THREE.CircleGeometry(0.03, 40), M.lens); lens.position.set(KX, KY + 0.002, -0.3); scene.add(lens);

      // the key (behind the door, enters along +z, turns about its shaft)
      var key = new THREE.Group(); scene.add(key);
      var keyMat = new THREE.MeshStandardMaterial({ color: 0x2b2824, metalness: 0.8, roughness: 0.45 });
      var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.09, 20), keyMat); shaft.rotation.x = Math.PI / 2; shaft.position.z = -0.045; key.add(shaft);
      var bit = new THREE.Mesh(new THREE.BoxGeometry(0.0036, 0.013, 0.012), keyMat); bit.position.set(0, -0.0095, -0.012); key.add(bit);
      var bow = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 10, 28), keyMat); bow.position.z = -0.1; key.add(bow);

      /* ------------------------------------------------------------ lights */
      var night = new THREE.HemisphereLight(0x9fb2d8, 0x17181c, 0.0);
      scene.add(night);
      var moon = new THREE.DirectionalLight(0x8fa3c8, 0.0); moon.position.set(-2.5, 3.2, 4.0); moon.target.position.set(0.4, 0, 2.0); scene.add(moon); scene.add(moon.target);

      var spill = new THREE.SpotLight(0xffc690, 4, 2.7, 0.55, 0.85, 2);
      spill.position.set(0, 0.2, -1.15); spill.target.position.set(0, 0, 1.0);
      spill.castShadow = true; spill.shadow.mapSize.set(2048, 2048); spill.shadow.camera.near = 0.2; spill.shadow.camera.far = 3.0; spill.shadow.bias = -0.0003; spill.shadow.normalBias = 0.012;
      spill.map = slit;
      scene.add(spill); scene.add(spill.target);

      var bounce = new THREE.PointLight(0xffd2a0, 0.06, 1.6, 2); bounce.position.set(0, 0.16, 0.42); scene.add(bounce);

      var fill = new THREE.SpotLight(0x9db0d6, 0.45, 0, 0.62, 1.0, 2);
      fill.position.set(0.2, 0.8, 2.7); fill.target.position.set(0, 1.0, 0);
      scene.add(fill); scene.add(fill.target);

      var macro = new THREE.SpotLight(0xd9cfbf, 0, 0, 0.16, 1.0, 2);
      macro.position.set(-0.62, 1.22, 0.22); macro.target.position.set(KX, KY, -0.02);
      scene.add(macro); scene.add(macro.target);

      var bolt = new THREE.SpotLight(0xd2deff, 0, 0, 0.52, 0.25, 0);
      bolt.position.set(-3.3, 3.45, 3.05); bolt.target.position.set(0.6, 0, 2.6);
      bolt.castShadow = true; bolt.shadow.mapSize.set(1024, 1024); bolt.shadow.camera.near = 1.0; bolt.shadow.camera.far = 9; bolt.shadow.bias = -0.0005;
      bolt.map = cookie;
      scene.add(bolt); scene.add(bolt.target);

      /* the film's composer is left out: game.js has its own, lighter one */
