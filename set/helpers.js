      function hfHash(i, s) { var h = Math.imul(i | 0, 374761393) + Math.imul(s | 0, 668265263); h = (h ^ (h >>> 13)) >>> 0; h = Math.imul(h, 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
      function hfNoise(x, s) { var i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10); return hfHash(i, s) * (1 - u) + hfHash(i + 1, s) * u; }
      function hfHand(t, amp, seed) {
        return {
          x: ((hfNoise(t * 0.33, seed) - 0.5) * 1.0 + (hfNoise(t * 1.25, seed + 1) - 0.5) * 0.45) * amp,
          y: ((hfNoise(t * 0.29, seed + 2) - 0.5) * 0.8 + (hfNoise(t * 1.1, seed + 3) - 0.5) * 0.4) * amp,
          r: (hfNoise(t * 0.21, seed + 4) - 0.5) * amp * 0.035
        };
      }
      function hfJolt(t, t0, amp) { if (t < t0) return 0; var u = t - t0; return amp * Math.exp(-u * 14) * Math.sin(u * 70); }
      function hfFlash(t, t0, peak, decay) { if (t < t0) return 0; return peak * Math.exp(-(t - t0) * decay); }
      function hfClamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
      function hfSeg(t, a, b) { return hfClamp((t - a) / (b - a), 0, 1); }
      function hfDrive(tl, dur, fn) {
        var d = {}, v = 0;
        Object.defineProperty(d, "t", { get: function () { return v; }, set: function (n) { v = n; fn(n); } });
        fn(0);
        tl.to(d, { t: dur, duration: dur, ease: "none" }, 0);
      }
