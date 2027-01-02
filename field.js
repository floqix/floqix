// The field of light: ribbons of particles drawn with WebGL, one ribbon per session.
// The hero's field is one still frame laid out around the app window, with the ribbon of
// the session that asks for you in gold. The spine down "What Floqix does" is one thin ribbon
// that moves, gold beside the feature where a session asks. Without WebGL the page keeps
// its CSS; with reduced motion the spine holds still too.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const VERT = `
    attribute vec4 aA; // centre point, normal
    attribute vec4 aB; // along, across, random, sheet
    uniform vec2 uRes;
    uniform float uTime, uScale, uDpr, uMinW, uMaxW, uTwists, uPhi0, uRipples, uRipple, uSheetOff;
    uniform float uAlpha, uFadeIn, uFadeOut, uWarm, uWarmFrom, uWarmTo, uGlow, uPulse, uPulseSpeed;
    uniform vec4 uShade[8];
    uniform float uShadeK[8];
    uniform int uShadeN;
    varying vec3 vCol;
    varying float vA;
    varying float vSoft;
    vec3 ramp(float b, vec3 c0, vec3 c1, vec3 c2, vec3 c3, vec3 c4, vec3 c5) {
      float t = clamp(b, 0.0, 1.0) * 5.0;
      vec3 c = mix(c0, c1, clamp(t, 0.0, 1.0));
      c = mix(c, c2, clamp(t - 1.0, 0.0, 1.0));
      c = mix(c, c3, clamp(t - 2.0, 0.0, 1.0));
      c = mix(c, c4, clamp(t - 3.0, 0.0, 1.0));
      return mix(c, c5, clamp(t - 4.0, 0.0, 1.0));
    }
    void main() {
      float u = aB.x, v = aB.y, r = aB.z, sheet = aB.w;
      float ph = uTime * 0.32 + sheet * 0.8;
      float phi = uPhi0 + ph * 0.6 + uTwists * 3.14159265 * u;
      float c = cos(phi);
      float w = (uMinW + (uMaxW - uMinW) * pow(sin(3.14159265 * u), 0.7)) * uScale;
      float wav = (sin(u * uRipples + v * 2.6 + ph * 2.0) * (0.3 + abs(v)) + sin(u * uRipples * 2.7 + r * 6.2831) * 0.35) * uRipple * uScale;
      vec2 p = aA.xy + aA.zw * (w * c * v + wav + sheet * uSheetOff * uScale);
      p += vec2(sin(uTime * 0.21 + aA.y * 0.004), cos(uTime * 0.17 + aA.x * 0.003)) * 5.0 * uScale;

      // The edge of the twisting sheet that turns toward you comes forward: larger and brighter.
      float depth = 0.5 + 0.5 * sin(phi + v * 1.3);
      float b = 0.12 + 0.42 * pow(abs(v), 8.0) + 0.38 * pow(1.0 - abs(c), 4.0) + 0.2 * r + 0.18 * depth;
      if (fract(r * 97.13) > 0.9975) b += 0.8;
      float d = u - fract(uTime * uPulseSpeed + 0.37);
      b += uPulse * exp(-d * d * 700.0) * (1.0 - abs(v)) * 1.2;
      b = min(b, 1.0);

      float fade = smoothstep(0.0, uFadeIn, u) * (1.0 - smoothstep(1.0 - uFadeOut, 1.0, u));
      float a = 1.8 * uAlpha * (sheet > 0.5 ? 0.42 : 1.0) * fade * (0.3 + 0.9 * b);
      // Where the sheet folds edge-on its particles pile up; thin them so the fold stays light, not white.
      a *= mix(0.55, 1.0, depth) * mix(0.5, 1.0, abs(c));

      // Keep the field quiet under text.
      float shade = 0.0;
      for (int i = 0; i < 8; i++) {
        if (i >= uShadeN) break;
        vec4 R = uShade[i];
        float e = min(min(p.x - R.x, R.z - p.x), min(p.y - R.y, R.w - p.y));
        shade = max(shade, smoothstep(-26.0, 16.0, e) * uShadeK[i]);
      }
      a *= 1.0 - shade;

      vec3 cool = ramp(b, vec3(0.165, 0.208, 0.439), vec3(0.227, 0.282, 0.565), vec3(0.353, 0.42, 0.69), vec3(0.557, 0.612, 0.902), vec3(0.824, 0.843, 0.933), vec3(0.953, 0.957, 0.98));
      vec3 rose = ramp(b, vec3(0.29, 0.141, 0.251), vec3(0.557, 0.31, 0.4), vec3(0.788, 0.502, 0.557), vec3(0.906, 0.612, 0.643), vec3(0.965, 0.788, 0.788), vec3(1.0, 0.945, 0.925));
      vec3 gold = ramp(b, vec3(0.353, 0.227, 0.165), vec3(0.906, 0.612, 0.643), vec3(1.0, 0.761, 0.294), vec3(1.0, 0.82, 0.45), vec3(1.0, 0.89, 0.651), vec3(1.0, 0.973, 0.918));
      // Rose at the ends of the warm stretch, gold toward its middle.
      float span = max(uWarmTo - uWarmFrom, 0.001);
      float along = clamp((u - uWarmFrom) / span, 0.0, 1.0);
      vec3 warm = mix(rose, gold, clamp(0.2 + 0.72 * sin(3.14159265 * along) + 0.25 * b, 0.0, 1.0));
      float wz = uWarm * smoothstep(uWarmFrom - 0.05, uWarmFrom + 0.02, u) * (1.0 - smoothstep(uWarmTo - 0.02, uWarmTo + 0.05, u));
      vCol = mix(cool, warm, wz);

      float size = (1.1 + 1.5 * depth + 0.5 * b) * uDpr;
      vSoft = uGlow;
      // The glow pass draws a third of the particles large and faint: the ribbon's soft body.
      if (uGlow > 0.5) { a *= 0.03; size = r > 0.33 ? 0.0 : size * (6.0 + 4.0 * depth); }
      vA = a;
      gl_PointSize = size;
      vec2 clip = p / uRes * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    }`;
  const FRAG = `
    precision mediump float;
    varying vec3 vCol;
    varying float vA;
    varying float vSoft;
    uniform float uOpaque;
    void main() {
      vec2 d = gl_PointCoord - 0.5;
      float r2 = dot(d, d) * 4.0;
      float k = vA * (vSoft > 0.5 ? exp(-r2 * 2.6) : exp(-r2 * 3.2));
      gl_FragColor = vec4(vCol * k, uOpaque > 0.5 ? 1.0 : k);
    }`;
  const GROUND_VERT = `
    attribute vec2 aPos;
    void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;
  const GROUND_FRAG = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec2 uRes, uGlowAt;
    uniform float uGlowR, uDpr;
    void main() {
      vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
      vec3 col = vec3(0.024, 0.035, 0.094);
      float g1 = 1.0 - smoothstep(0.0, uGlowR, distance(p, uGlowAt));
      col = mix(col, vec3(0.18, 0.227, 0.486), g1 * g1 * 0.66);
      float g2 = 1.0 - smoothstep(0.0, uRes.x * 0.55, distance(p, uRes * vec2(0.1, 0.1)));
      col = mix(col, vec3(0.102, 0.125, 0.298), g2 * g2 * 0.5);
      // Fine film grain, still like the rest of the hero.
      float n = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
      gl_FragColor = vec4(col + (n - 0.5) * 0.055, 1.0);
    }`;

  function program(gl, vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
    return { p, u, a: name => gl.getAttribLocation(p, name) };
  }

  // Samples a centre line through its points at even spacing, with normals.
  function centreLine(pts, spacing) {
    const poly = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      for (let k = i ? 1 : 0; k <= 48; k++) {
        const t = k / 48, m = 1 - t;
        const a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
        poly.push([a * p1[0] + b * c1[0] + c * c2[0] + d * p2[0], a * p1[1] + b * c1[1] + c * c2[1] + d * p2[1]]);
      }
    }
    const cum = [0];
    for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
    const L = cum[cum.length - 1];
    const n = Math.max(2, Math.ceil(L / spacing) + 1);
    const xs = new Float32Array(n), ys = new Float32Array(n), nx = new Float32Array(n), ny = new Float32Array(n);
    for (let i = 0, j = 0; i < n; i++) {
      const s = (i / (n - 1)) * L;
      while (j < cum.length - 2 && cum[j + 1] < s) j++;
      const f = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
      xs[i] = poly[j][0] + (poly[j + 1][0] - poly[j][0]) * f;
      ys[i] = poly[j][1] + (poly[j + 1][1] - poly[j][1]) * f;
    }
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      const tx = xs[b] - xs[a], ty = ys[b] - ys[a], m = Math.hypot(tx, ty) || 1;
      nx[i] = -ty / m; ny[i] = tx / m;
    }
    return { L, n, xs, ys, nx, ny };
  }

  // One canvas of ribbons, which `spec()` describes in pixels. A ribbon with `warm` set is
  // rose and gold from `warmFrom` to `warmTo` along it. A `still` field draws one frame.
  function createField(canvas, { transparent = false, maxDpr = 1.5, still = false, spec }) {
    const gl = canvas.getContext('webgl', { alpha: transparent, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: true });
    if (!gl) return null;
    let ribbons, ground;
    try {
      ribbons = program(gl, VERT, FRAG);
      ground = transparent ? null : program(gl, GROUND_VERT, GROUND_FRAG);
    } catch (err) {
      canvas.dataset.error = String((err && err.message) || err);
      return null;
    }
    const groundBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, groundBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pointsBuf = gl.createBuffer();

    let seed = 1;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    let S = null, batches = [], dpr = 1, lost = false;

    function layout() {
      S = spec();
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(1, Math.round(S.W * dpr));
      canvas.height = Math.max(1, Math.round(S.H * dpr));
      seed = 7;
      const lines = S.ribbons.map(r => ({ r, C: centreLine(r.pts, 2) }));
      let total = 64;
      for (const { r, C } of lines) total += Math.ceil(r.threads * 1.5 * (C.L / r.step) * 1.4);
      const data = new Float32Array(total * 8);
      let n = 0;
      batches = [];
      for (const { r, C } of lines) {
        const first = n;
        for (let sheet = 0; sheet < 2; sheet++) {
          for (let j = 0; j < r.threads; j++) {
            if (sheet && j % 2) continue;
            const v = -1 + (2 * j) / (r.threads - 1);
            for (let s = rand() * r.step; s < C.L && n < total; s += r.step * (0.5 + rand())) {
              const i = Math.min(C.n - 1, Math.round((s / C.L) * (C.n - 1)));
              const o = n * 8;
              data[o] = C.xs[i] + (rand() - 0.5) * 0.8; data[o + 1] = C.ys[i] + (rand() - 0.5) * 0.8;
              data[o + 2] = C.nx[i]; data[o + 3] = C.ny[i];
              data[o + 4] = s / C.L; data[o + 5] = v; data[o + 6] = rand(); data[o + 7] = sheet;
              n++;
            }
          }
        }
        batches.push({ r, first, count: n - first });
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, pointsBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * 8), gl.STATIC_DRAW);
    }

    function draw(time) {
      if (!S || lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (ground) {
        gl.disable(gl.BLEND);
        gl.useProgram(ground.p);
        gl.bindBuffer(gl.ARRAY_BUFFER, groundBuf);
        const aPos = ground.a('aPos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        const g = ground.u;
        gl.uniform2f(g.uRes, S.W, S.H);
        gl.uniform2f(g.uGlowAt, S.glow[0], S.glow[1]);
        gl.uniform1f(g.uGlowR, S.glow[2]);
        gl.uniform1f(g.uDpr, dpr);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disableVertexAttribArray(aPos);
      } else {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(ribbons.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, pointsBuf);
      const aA = ribbons.a('aA'), aB = ribbons.a('aB');
      gl.enableVertexAttribArray(aA);
      gl.enableVertexAttribArray(aB);
      gl.vertexAttribPointer(aA, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(aB, 4, gl.FLOAT, false, 32, 16);
      const u = ribbons.u;
      gl.uniform2f(u.uRes, S.W, S.H);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uScale, S.scale);
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform1f(u.uOpaque, transparent ? 0 : 1);
      const shades = (S.shades || []).slice(0, 8);
      const rects = new Float32Array(32), ks = new Float32Array(8);
      shades.forEach((s, i) => { rects.set(s.slice(0, 4), i * 4); ks[i] = s[4]; });
      gl.uniform4fv(u.uShade, rects);
      gl.uniform1fv(u.uShadeK, ks);
      gl.uniform1i(u.uShadeN, shades.length);
      for (const glow of [1, 0]) {
        gl.uniform1f(u.uGlow, glow);
        for (const { r, first, count } of batches) {
          gl.uniform1f(u.uMinW, r.w[0]);
          gl.uniform1f(u.uMaxW, r.w[1]);
          gl.uniform1f(u.uTwists, r.twists);
          gl.uniform1f(u.uPhi0, r.phi0);
          gl.uniform1f(u.uRipples, r.ripples);
          gl.uniform1f(u.uRipple, r.ripple);
          gl.uniform1f(u.uSheetOff, r.sheetOff === undefined ? 28 : r.sheetOff);
          gl.uniform1f(u.uAlpha, r.alpha);
          gl.uniform1f(u.uFadeIn, r.fadeIn);
          gl.uniform1f(u.uFadeOut, r.fadeOut);
          gl.uniform1f(u.uWarm, r.warm ? 1 : 0);
          gl.uniform1f(u.uWarmFrom, r.warmFrom === undefined ? 0 : r.warmFrom);
          gl.uniform1f(u.uWarmTo, r.warmTo === undefined ? 1 : r.warmTo);
          gl.uniform1f(u.uPulse, r.pulse || 0);
          gl.uniform1f(u.uPulseSpeed, r.pulseSpeed || 0.11);
          gl.drawArrays(gl.POINTS, first, count);
        }
      }
      gl.disableVertexAttribArray(aA);
      gl.disableVertexAttribArray(aB);
    }

    // Moves while the canvas is on screen; a still field, or reduced motion, holds one frame.
    const STILL = 3.2;
    let running = false, visible = true, raf = 0, pending = 0, shape = '';
    function frame(now) {
      draw(now / 1000);
      raf = requestAnimationFrame(frame);
    }
    function update() {
      const go = !still && visible && !document.hidden && !reduce.matches && !lost;
      if (go && !running) { running = true; raf = requestAnimationFrame(frame); }
      if (!go && running) { running = false; cancelAnimationFrame(raf); }
      if (!go) draw(STILL);
    }
    function relayout(key) {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        const now = key();
        if (now === shape) return;
        shape = now;
        layout();
        if (!running) draw(STILL);
      });
    }
    canvas.addEventListener('webglcontextlost', () => { lost = true; running = false; cancelAnimationFrame(raf); canvas.hidden = true; });
    if (!still) {
      document.addEventListener('visibilitychange', update);
      reduce.addEventListener('change', update);
      new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); }).observe(canvas);
    }
    return { relayout, update };
  }

  const box = (el, origin) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height, r: r.right - origin.left, b: r.bottom - origin.top };
  };

  // ---- The hero ----
  // Ribbons in units of the app window (x 0 to 1 across it, y 0 to 1 down it), or of the
  // headline ("title": x across the hero, y down the headline). Widths and ripples are in
  // pixels for a 760-pixel-wide window and scale with it. In the still frame (3.2s) the asking
  // ribbon's phi0 turns it edge-on, facing forward, at the ring on phones and a little past it
  // on wider screens, where a fold at the ring would glare white over the gold point. Move its
  // points or twists and work phi0 out again.
  const WIDE = [
    { // a session that has answered: a wide dim sheet along the bottom
      pts: [[-0.642, 1.809], [-0.063, 1.653], [0.463, 1.590], [0.858, 1.528], [1.2, 1.466]],
      w: [8, 130], twists: 1.1, phi0: 0.7, threads: 44, step: 3.2, ripples: 9, ripple: 5, alpha: 0.4, fadeIn: 0.3, fadeOut: 0.1 },
    { // the working session, sweeping under the window
      pts: [[-0.984, 1.705], [-0.379, 1.507], [0.147, 1.33], [0.68, 1.235], [0.95, 1.26], [1.2, 1.181]],
      w: [4, 104], twists: 1.75, phi0: 1.25, threads: 70, step: 3.0, ripples: 13, ripple: 5, alpha: 0.8, fadeIn: 0.34, fadeOut: 0.05 },
    { // the session that waits its turn, arcing over the window
      pts: [[-0.38, 0.02], [-0.06, -0.12], [0.3, -0.34], [0.66, -0.3], [0.98, -0.2], [1.25, -0.3]],
      w: [4, 92], twists: 1.3, phi0: 0.55, threads: 62, step: 3.0, ripples: 12, ripple: 5, alpha: 0.7, fadeIn: 0.3, fadeOut: 0.05 },
    { // the session that asks: through its label, folding through the ring under the window
      pts: [[-0.6, 1.6], [-0.25, 1.3], [0.12, 1.14], [0.476, 1.148], [0.753, 1.21], [0.989, 1.351], [1.213, 1.466]],
      w: [3, 118], twists: 1.6, phi0: -2.29, threads: 84, step: 2.8, ripples: 15, ripple: 6, alpha: 0.9, fadeIn: 0.22, fadeOut: 0.05, warm: true },
  ];
  const NARROW = [
    { // behind the headline
      anchor: 'title', pts: [[-0.15, 1.15], [0.25, 0.75], [0.6, 0.35], [0.9, 0.55], [1.15, 0.2]],
      w: [4, 70], twists: 1.4, phi0: 0.9, threads: 46, step: 3.0, ripples: 11, ripple: 4, alpha: 0.6, fadeIn: 0.2, fadeOut: 0.1 },
    { // over the window's top edge
      pts: [[-0.3, 0.12], [0.15, -0.12], [0.5, -0.2], [0.85, -0.1], [1.3, -0.28]],
      w: [4, 80], twists: 1.3, phi0: 0.4, threads: 52, step: 3.0, ripples: 12, ripple: 4, alpha: 0.75, fadeIn: 0.15, fadeOut: 0.1 },
    { // below it
      pts: [[-0.5, 1.9], [0.2, 1.65], [0.6, 1.55], [1.0, 1.6], [1.4, 1.45]],
      w: [4, 104], twists: 1.75, phi0: 1.25, threads: 56, step: 3.0, ripples: 13, ripple: 5, alpha: 0.75, fadeIn: 0.3, fadeOut: 0.05 },
    { // the one that asks, through its label, folding through the ring
      pts: [[-0.45, 1.6], [0.01, 1.31], [0.3, 1.2], [0.476, 1.148], [0.75, 1.2], [1.0, 1.33], [1.3, 1.45]],
      w: [3, 118], twists: 1.6, phi0: -1.73, threads: 66, step: 2.8, ripples: 15, ripple: 6, alpha: 0.9, fadeIn: 0.22, fadeOut: 0.05, warm: true },
  ];

  const hero = document.querySelector('.hero');
  const heroCanvas = hero && hero.querySelector('.field');
  const win = hero && hero.querySelector('.app');
  const title = hero && hero.querySelector('h1');
  const header = document.querySelector('.top');
  if (heroCanvas && win && title) {
    const field = createField(heroCanvas, {
      still: true,
      spec() {
        const o = hero.getBoundingClientRect();
        const a = box(win, o), t = box(title, o);
        const narrow = o.width < 900;
        const density = Math.min(1, Math.max(0.35, (o.width * o.height) / (1440 * 900)));
        const ribbons = (narrow ? NARROW : WIDE).map(r => ({
          ...r,
          threads: Math.max(16, Math.round(r.threads * density)),
          pts: r.pts.map(([x, y]) => (r.anchor === 'title' ? [x * o.width, t.y + y * t.h] : [a.x + x * a.w, a.y + y * a.h])),
        }));
        // Darken the field under every word on it: the header, the copy under the headline,
        // the label's words (not its dot) and the status line. At most 8.
        const shades = [];
        if (header) { const h = box(header, o); shades.push([0, 0, o.width, h.b + 18, 0.72]); }
        for (const el of hero.querySelectorAll('.sub, .actions, .fine')) { const s = box(el, o); shades.push([s.x - 6, s.y - 4, s.r + 8, s.b + 4, 0.88]); }
        for (const label of hero.querySelectorAll('.label')) {
          if (!label.offsetParent) continue;
          const l = box(label, o), dot = box(label.querySelector('.dot'), o);
          shades.push([dot.r + 3, l.y - 2, l.r + 4, dot.b + 5, 0.9]);
          const state = label.querySelector('span');
          if (state) { const s = box(state, o); shades.push([s.x - 4, s.y - 2, s.r + 4, s.b + 3, 0.9]); }
        }
        const status = hero.querySelector('.status');
        if (status && status.offsetParent) { const s = box(status, o); shades.push([s.x - 6, s.y - 6, s.r + 8, s.b + 6, 0.88]); }
        return { W: o.width, H: o.height, scale: a.w / 760, ribbons, shades, glow: [a.x + a.w * 0.6, a.y + a.h * 0.5, Math.max(o.width, o.height) * 0.62] };
      },
    });
    if (field) {
      // What the ribbons and shades are laid out from. The version line, the last of the copy,
      // moves whenever the copy above it reflows.
      const fine = hero.querySelector('.fine');
      const key = () => {
        const o = hero.getBoundingClientRect(), a = win.getBoundingClientRect(), t = title.getBoundingClientRect();
        const f = fine ? fine.getBoundingClientRect() : o;
        return [o.width, o.height, a.left - o.left, a.top - o.top, a.width, t.top - o.top, t.height, f.top - o.top, f.height].map(Math.round).join();
      };
      hero.classList.add('has-field');
      field.relayout(key);
      new ResizeObserver(() => field.relayout(key)).observe(hero);
      if (document.fonts) document.fonts.ready.then(() => field.relayout(key));
    }
  }

  // ---- The spine down "What Floqix does" ----
  const line = document.querySelector('.line');
  const spineCanvas = line && line.querySelector('.spine');
  if (spineCanvas) {
    const moments = [...line.querySelectorAll('.moment')];
    const field = createField(spineCanvas, {
      transparent: true,
      maxDpr: 1,
      spec() {
        const o = spineCanvas.getBoundingClientRect();
        const W = o.width, H = o.height, cx = W / 2;
        const tops = moments.map(m => m.getBoundingClientRect().top - o.top + 12);
        const y0 = tops[0], y1 = H - 24;
        const pts = [];
        for (let y = y0, i = 0; y <= y1; y += 140, i++) pts.push([cx + Math.sin(i * 1.7) * 3, y]);
        if (pts[pts.length - 1][1] < y1) pts.push([cx, y1]);
        const ask = moments.findIndex(m => m.classList.contains('ask'));
        const L = Math.max(1, y1 - y0);
        const warmFrom = ask >= 0 ? (tops[ask] - y0) / L : 0;
        const warmTo = ask >= 0 && tops[ask + 1] ? (tops[ask + 1] - y0) / L : warmFrom;
        return {
          W, H, scale: 1, glow: [0, 0, 1],
          ribbons: [{ pts, w: [1.5, 7], twists: 14, phi0: 0.3, threads: 10, step: 2.2, ripples: 60, ripple: 1.2, sheetOff: 3, alpha: 1, fadeIn: 0.015, fadeOut: 0.08, pulse: 0.45, pulseSpeed: 0.05, warm: true, warmFrom, warmTo }],
        };
      },
    });
    if (field) {
      const key = () => {
        const o = spineCanvas.getBoundingClientRect();
        return [o.width, o.height, ...moments.map(m => m.getBoundingClientRect().top - o.top)].map(Math.round).join();
      };
      line.classList.add('has-spine');
      field.relayout(key);
      new ResizeObserver(() => field.relayout(key)).observe(line);
      if (document.fonts) document.fonts.ready.then(() => field.relayout(key));
      field.update();
    }
  }
})();
