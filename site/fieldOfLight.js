// The field of light: ribbons of particles drawn with WebGL, one ribbon per session.
// The hero's field is one still frame laid out around the app window, with the ribbon of
// the session that asks for you in gold. The spine down "What Floqix does" is one thin ribbon
// that moves, gold beside the feature where a session asks. Without WebGL the page keeps
// its CSS; with reduced motion the spine holds still too.
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const PARTICLE_VERTEX_SHADER = `
    attribute vec4 aCentre; // centre point, normal
    attribute vec4 aParticle; // along, across, random, sheet
    uniform vec2 uResolution;
    uniform float uTime, uScale, uPixelRatio, uMinWidth, uMaxWidth, uTwists, uStartAngle, uRipples, uRippleHeight, uSheetOffset;
    uniform float uAlpha, uFadeIn, uFadeOut, uWarm, uWarmFrom, uWarmTo, uGlow, uPulse, uPulseSpeed;
    uniform vec4 uShades[8];
    uniform float uShadeStrengths[8];
    uniform int uShadeCount;
    varying vec3 vColor;
    varying float vAlpha;
    varying float vSoft;
    vec3 ramp(float brightness, vec3 color0, vec3 color1, vec3 color2, vec3 color3, vec3 color4, vec3 color5) {
      float position = clamp(brightness, 0.0, 1.0) * 5.0;
      vec3 color = mix(color0, color1, clamp(position, 0.0, 1.0));
      color = mix(color, color2, clamp(position - 1.0, 0.0, 1.0));
      color = mix(color, color3, clamp(position - 2.0, 0.0, 1.0));
      color = mix(color, color4, clamp(position - 3.0, 0.0, 1.0));
      return mix(color, color5, clamp(position - 4.0, 0.0, 1.0));
    }
    void main() {
      float along = aParticle.x, across = aParticle.y, random = aParticle.z, sheet = aParticle.w;
      float phase = uTime * 0.32 + sheet * 0.8;
      float angle = uStartAngle + phase * 0.6 + uTwists * 3.14159265 * along;
      float facing = cos(angle);
      float width = (uMinWidth + (uMaxWidth - uMinWidth) * pow(sin(3.14159265 * along), 0.7)) * uScale;
      float ripple = (sin(along * uRipples + across * 2.6 + phase * 2.0) * (0.3 + abs(across)) + sin(along * uRipples * 2.7 + random * 6.2831) * 0.35) * uRippleHeight * uScale;
      vec2 position = aCentre.xy + aCentre.zw * (width * facing * across + ripple + sheet * uSheetOffset * uScale);
      position += vec2(sin(uTime * 0.21 + aCentre.y * 0.004), cos(uTime * 0.17 + aCentre.x * 0.003)) * 5.0 * uScale;

      // The edge of the twisting sheet that turns toward you comes forward: larger and brighter.
      float depth = 0.5 + 0.5 * sin(angle + across * 1.3);
      float brightness = 0.12 + 0.42 * pow(abs(across), 8.0) + 0.38 * pow(1.0 - abs(facing), 4.0) + 0.2 * random + 0.18 * depth;
      if (fract(random * 97.13) > 0.9975) brightness += 0.8;
      float fromPulse = along - fract(uTime * uPulseSpeed + 0.37);
      brightness += uPulse * exp(-fromPulse * fromPulse * 700.0) * (1.0 - abs(across)) * 1.2;
      brightness = min(brightness, 1.0);

      float fade = smoothstep(0.0, uFadeIn, along) * (1.0 - smoothstep(1.0 - uFadeOut, 1.0, along));
      float alpha = 1.8 * uAlpha * (sheet > 0.5 ? 0.42 : 1.0) * fade * (0.3 + 0.9 * brightness);
      // Where the sheet folds edge-on its particles pile up; thin them so the fold stays light, not white.
      alpha *= mix(0.55, 1.0, depth) * mix(0.5, 1.0, abs(facing));

      // Keep the field quiet under text.
      float shade = 0.0;
      for (int i = 0; i < 8; i++) {
        if (i >= uShadeCount) break;
        vec4 box = uShades[i];
        float inside = min(min(position.x - box.x, box.z - position.x), min(position.y - box.y, box.w - position.y));
        shade = max(shade, smoothstep(-26.0, 16.0, inside) * uShadeStrengths[i]);
      }
      alpha *= 1.0 - shade;

      vec3 cool = ramp(brightness, vec3(0.165, 0.208, 0.439), vec3(0.227, 0.282, 0.565), vec3(0.353, 0.42, 0.69), vec3(0.557, 0.612, 0.902), vec3(0.824, 0.843, 0.933), vec3(0.953, 0.957, 0.98));
      vec3 rose = ramp(brightness, vec3(0.29, 0.141, 0.251), vec3(0.557, 0.31, 0.4), vec3(0.788, 0.502, 0.557), vec3(0.906, 0.612, 0.643), vec3(0.965, 0.788, 0.788), vec3(1.0, 0.945, 0.925));
      vec3 gold = ramp(brightness, vec3(0.353, 0.227, 0.165), vec3(0.906, 0.612, 0.643), vec3(1.0, 0.761, 0.294), vec3(1.0, 0.82, 0.45), vec3(1.0, 0.89, 0.651), vec3(1.0, 0.973, 0.918));
      // Rose at the ends of the warm stretch, gold toward its middle.
      float warmLength = max(uWarmTo - uWarmFrom, 0.001);
      float alongWarm = clamp((along - uWarmFrom) / warmLength, 0.0, 1.0);
      vec3 warm = mix(rose, gold, clamp(0.2 + 0.72 * sin(3.14159265 * alongWarm) + 0.25 * brightness, 0.0, 1.0));
      float warmth = uWarm * smoothstep(uWarmFrom - 0.05, uWarmFrom + 0.02, along) * (1.0 - smoothstep(uWarmTo - 0.02, uWarmTo + 0.05, along));
      vColor = mix(cool, warm, warmth);

      float size = (1.1 + 1.5 * depth + 0.5 * brightness) * uPixelRatio;
      vSoft = uGlow;
      // The glow pass draws a third of the particles large and faint: the ribbon's soft body.
      if (uGlow > 0.5) { alpha *= 0.03; size = random > 0.33 ? 0.0 : size * (6.0 + 4.0 * depth); }
      vAlpha = alpha;
      gl_PointSize = size;
      vec2 clip = position / uResolution * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    }`;
  const PARTICLE_FRAGMENT_SHADER = `
    precision mediump float;
    varying vec3 vColor;
    varying float vAlpha;
    varying float vSoft;
    uniform float uOpaque;
    void main() {
      vec2 fromCentre = gl_PointCoord - 0.5;
      float distanceSquared = dot(fromCentre, fromCentre) * 4.0;
      float alpha = vAlpha * (vSoft > 0.5 ? exp(-distanceSquared * 2.6) : exp(-distanceSquared * 3.2));
      gl_FragColor = vec4(vColor * alpha, uOpaque > 0.5 ? 1.0 : alpha);
    }`;
  const GROUND_VERTEX_SHADER = `
    attribute vec2 aPosition;
    void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`;
  const GROUND_FRAGMENT_SHADER = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec2 uResolution, uGlowCentre;
    uniform float uGlowRadius, uPixelRatio;
    void main() {
      vec2 position = vec2(gl_FragCoord.x, uResolution.y * uPixelRatio - gl_FragCoord.y) / uPixelRatio;
      vec3 color = vec3(0.024, 0.035, 0.094);
      float windowGlow = 1.0 - smoothstep(0.0, uGlowRadius, distance(position, uGlowCentre));
      color = mix(color, vec3(0.18, 0.227, 0.486), windowGlow * windowGlow * 0.66);
      float cornerGlow = 1.0 - smoothstep(0.0, uResolution.x * 0.55, distance(position, uResolution * vec2(0.1, 0.1)));
      color = mix(color, vec3(0.102, 0.125, 0.298), cornerGlow * cornerGlow * 0.5);
      // Fine film grain, still like the rest of the hero.
      float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
      gl_FragColor = vec4(color + (grain - 0.5) * 0.055, 1.0);
    }`;

  // A program of the two shaders, with where its uniforms and its attributes are, by name.
  function linkProgram(gl, vertexShader, fragmentShader) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    const uniforms = {};
    const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < uniformCount; i++) { const name = gl.getActiveUniform(program, i).name; uniforms[name.replace('[0]', '')] = gl.getUniformLocation(program, name); }
    return { program, uniforms, attribute: name => gl.getAttribLocation(program, name) };
  }

  // Samples a centre line through its points at even spacing, with normals.
  function centreLine(points, spacing) {
    const curve = [];
    for (let i = 0; i < points.length - 1; i++) {
      const before = points[i - 1] || points[i], start = points[i], end = points[i + 1], after = points[i + 2] || end;
      const startControl = [start[0] + (end[0] - before[0]) / 6, start[1] + (end[1] - before[1]) / 6];
      const endControl = [end[0] - (after[0] - start[0]) / 6, end[1] - (after[1] - start[1]) / 6];
      for (let step = i ? 1 : 0; step <= 48; step++) {
        const t = step / 48, rest = 1 - t;
        const fromStart = rest * rest * rest, fromStartControl = 3 * rest * rest * t, fromEndControl = 3 * rest * t * t, fromEnd = t * t * t;
        curve.push([fromStart * start[0] + fromStartControl * startControl[0] + fromEndControl * endControl[0] + fromEnd * end[0], fromStart * start[1] + fromStartControl * startControl[1] + fromEndControl * endControl[1] + fromEnd * end[1]]);
      }
    }
    const distances = [0];
    for (let i = 1; i < curve.length; i++) distances.push(distances[i - 1] + Math.hypot(curve[i][0] - curve[i - 1][0], curve[i][1] - curve[i - 1][1]));
    const length = distances[distances.length - 1];
    const count = Math.max(2, Math.ceil(length / spacing) + 1);
    const xs = new Float32Array(count), ys = new Float32Array(count), normalXs = new Float32Array(count), normalYs = new Float32Array(count);
    for (let i = 0, behind = 0; i < count; i++) {
      const distance = (i / (count - 1)) * length;
      while (behind < distances.length - 2 && distances[behind + 1] < distance) behind++;
      const fraction = (distance - distances[behind]) / (distances[behind + 1] - distances[behind] || 1);
      xs[i] = curve[behind][0] + (curve[behind + 1][0] - curve[behind][0]) * fraction;
      ys[i] = curve[behind][1] + (curve[behind + 1][1] - curve[behind][1]) * fraction;
    }
    for (let i = 0; i < count; i++) {
      const previous = Math.max(0, i - 1), next = Math.min(count - 1, i + 1);
      const tangentX = xs[next] - xs[previous], tangentY = ys[next] - ys[previous], tangentLength = Math.hypot(tangentX, tangentY) || 1;
      normalXs[i] = -tangentY / tangentLength; normalYs[i] = tangentX / tangentLength;
    }
    return { length, count, xs, ys, normalXs, normalYs };
  }

  // One canvas of ribbons, which `readScene()` describes in pixels. A ribbon with `warm` set is
  // rose and gold from `warmFrom` to `warmTo` along it. A `still` field draws one frame.
  function createField(canvas, { transparent = false, maxPixelRatio = 1.5, still = false, readScene }) {
    const gl = canvas.getContext('webgl', { alpha: transparent, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: true });
    if (!gl) return null;
    let ribbons, ground;
    try {
      ribbons = linkProgram(gl, PARTICLE_VERTEX_SHADER, PARTICLE_FRAGMENT_SHADER);
      ground = transparent ? null : linkProgram(gl, GROUND_VERTEX_SHADER, GROUND_FRAGMENT_SHADER);
    } catch (error) {
      canvas.dataset.error = String((error && error.message) || error);
      return null;
    }
    const groundBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, groundBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const particlesBuffer = gl.createBuffer();

    let seed = 1;
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    let scene = null, batches = [], pixelRatio = 1, contextLost = false;

    function layOut() {
      scene = readScene();
      pixelRatio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
      canvas.width = Math.max(1, Math.round(scene.width * pixelRatio));
      canvas.height = Math.max(1, Math.round(scene.height * pixelRatio));
      seed = 7;
      const lines = scene.ribbons.map(ribbon => ({ ribbon, line: centreLine(ribbon.points, 2) }));
      let maxParticles = 64;
      for (const { ribbon, line } of lines) maxParticles += Math.ceil(ribbon.threads * 1.5 * (line.length / ribbon.step) * 1.4);
      const particles = new Float32Array(maxParticles * 8);
      let particleCount = 0;
      batches = [];
      for (const { ribbon, line } of lines) {
        const first = particleCount;
        for (let sheet = 0; sheet < 2; sheet++) {
          for (let thread = 0; thread < ribbon.threads; thread++) {
            if (sheet && thread % 2) continue;
            const across = -1 + (2 * thread) / (ribbon.threads - 1);
            for (let distance = random() * ribbon.step; distance < line.length && particleCount < maxParticles; distance += ribbon.step * (0.5 + random())) {
              const sample = Math.min(line.count - 1, Math.round((distance / line.length) * (line.count - 1)));
              const offset = particleCount * 8;
              particles[offset] = line.xs[sample] + (random() - 0.5) * 0.8; particles[offset + 1] = line.ys[sample] + (random() - 0.5) * 0.8;
              particles[offset + 2] = line.normalXs[sample]; particles[offset + 3] = line.normalYs[sample];
              particles[offset + 4] = distance / line.length; particles[offset + 5] = across; particles[offset + 6] = random(); particles[offset + 7] = sheet;
              particleCount++;
            }
          }
        }
        batches.push({ ribbon, first, count: particleCount - first });
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, particlesBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, particles.subarray(0, particleCount * 8), gl.STATIC_DRAW);
    }

    function draw(time) {
      if (!scene || contextLost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (ground) {
        gl.disable(gl.BLEND);
        gl.useProgram(ground.program);
        gl.bindBuffer(gl.ARRAY_BUFFER, groundBuffer);
        const position = ground.attribute('aPosition');
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        const uniforms = ground.uniforms;
        gl.uniform2f(uniforms.uResolution, scene.width, scene.height);
        gl.uniform2f(uniforms.uGlowCentre, scene.glow[0], scene.glow[1]);
        gl.uniform1f(uniforms.uGlowRadius, scene.glow[2]);
        gl.uniform1f(uniforms.uPixelRatio, pixelRatio);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disableVertexAttribArray(position);
      } else {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(ribbons.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, particlesBuffer);
      const centre = ribbons.attribute('aCentre'), particle = ribbons.attribute('aParticle');
      gl.enableVertexAttribArray(centre);
      gl.enableVertexAttribArray(particle);
      gl.vertexAttribPointer(centre, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(particle, 4, gl.FLOAT, false, 32, 16);
      const uniforms = ribbons.uniforms;
      gl.uniform2f(uniforms.uResolution, scene.width, scene.height);
      gl.uniform1f(uniforms.uTime, time);
      gl.uniform1f(uniforms.uScale, scene.scale);
      gl.uniform1f(uniforms.uPixelRatio, pixelRatio);
      gl.uniform1f(uniforms.uOpaque, transparent ? 0 : 1);
      const shades = (scene.shades || []).slice(0, 8);
      const boxes = new Float32Array(32), strengths = new Float32Array(8);
      shades.forEach((shade, i) => { boxes.set(shade.slice(0, 4), i * 4); strengths[i] = shade[4]; });
      gl.uniform4fv(uniforms.uShades, boxes);
      gl.uniform1fv(uniforms.uShadeStrengths, strengths);
      gl.uniform1i(uniforms.uShadeCount, shades.length);
      for (const glow of [1, 0]) {
        gl.uniform1f(uniforms.uGlow, glow);
        for (const { ribbon, first, count } of batches) {
          gl.uniform1f(uniforms.uMinWidth, ribbon.widths[0]);
          gl.uniform1f(uniforms.uMaxWidth, ribbon.widths[1]);
          gl.uniform1f(uniforms.uTwists, ribbon.twists);
          gl.uniform1f(uniforms.uStartAngle, ribbon.startAngle);
          gl.uniform1f(uniforms.uRipples, ribbon.ripples);
          gl.uniform1f(uniforms.uRippleHeight, ribbon.rippleHeight);
          gl.uniform1f(uniforms.uSheetOffset, ribbon.sheetOffset === undefined ? 28 : ribbon.sheetOffset);
          gl.uniform1f(uniforms.uAlpha, ribbon.alpha);
          gl.uniform1f(uniforms.uFadeIn, ribbon.fadeIn);
          gl.uniform1f(uniforms.uFadeOut, ribbon.fadeOut);
          gl.uniform1f(uniforms.uWarm, ribbon.warm ? 1 : 0);
          gl.uniform1f(uniforms.uWarmFrom, ribbon.warmFrom === undefined ? 0 : ribbon.warmFrom);
          gl.uniform1f(uniforms.uWarmTo, ribbon.warmTo === undefined ? 1 : ribbon.warmTo);
          gl.uniform1f(uniforms.uPulse, ribbon.pulse || 0);
          gl.uniform1f(uniforms.uPulseSpeed, ribbon.pulseSpeed || 0.11);
          gl.drawArrays(gl.POINTS, first, count);
        }
      }
      gl.disableVertexAttribArray(centre);
      gl.disableVertexAttribArray(particle);
    }

    // Moves while the canvas is on screen; a still field, or reduced motion, holds one frame.
    const STILL_TIME = 3.2;
    let running = false, visible = true, nextFrame = 0, nextLayout = 0, layoutKey = '';
    function frame(now) {
      draw(now / 1000);
      nextFrame = requestAnimationFrame(frame);
    }
    function update() {
      const moves = !still && visible && !document.hidden && !reducedMotion.matches && !contextLost;
      if (moves && !running) { running = true; nextFrame = requestAnimationFrame(frame); }
      if (!moves && running) { running = false; cancelAnimationFrame(nextFrame); }
      if (!moves) draw(STILL_TIME);
    }
    function relayout(readKey) {
      cancelAnimationFrame(nextLayout);
      nextLayout = requestAnimationFrame(() => {
        const key = readKey();
        if (key === layoutKey) return;
        layoutKey = key;
        layOut();
        if (!running) draw(STILL_TIME);
      });
    }
    canvas.addEventListener('webglcontextlost', () => { contextLost = true; running = false; cancelAnimationFrame(nextFrame); canvas.hidden = true; });
    if (!still) {
      document.addEventListener('visibilitychange', update);
      reducedMotion.addEventListener('change', update);
      new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); }).observe(canvas);
    }
    return { relayout, update };
  }

  const boxWithin = (element, container) => {
    const box = element.getBoundingClientRect();
    return { left: box.left - container.left, top: box.top - container.top, width: box.width, height: box.height, right: box.right - container.left, bottom: box.bottom - container.top };
  };

  // ---- The hero ----
  // Ribbons in units of the app window (x 0 to 1 across it, y 0 to 1 down it), or of the
  // headline ("title": x across the hero, y down the headline). Widths and ripples are in
  // pixels for a 760-pixel-wide window and scale with it. In the still frame (3.2s) the asking
  // ribbon's startAngle turns it edge-on, facing forward, at the ring on phones and a little
  // past it on wider screens, where a fold at the ring would glare white over the gold point.
  // Move its points or twists and work startAngle out again.
  const WIDE_RIBBONS = [
    { // a session that has answered: a wide dim sheet along the bottom
      points: [[-0.642, 1.809], [-0.063, 1.653], [0.463, 1.590], [0.858, 1.528], [1.2, 1.466]],
      widths: [8, 130], twists: 1.1, startAngle: 0.7, threads: 44, step: 3.2, ripples: 9, rippleHeight: 5, alpha: 0.4, fadeIn: 0.3, fadeOut: 0.1 },
    { // the working session, sweeping under the window
      points: [[-0.984, 1.705], [-0.379, 1.507], [0.147, 1.33], [0.68, 1.235], [0.95, 1.26], [1.2, 1.181]],
      widths: [4, 104], twists: 1.75, startAngle: 1.25, threads: 70, step: 3.0, ripples: 13, rippleHeight: 5, alpha: 0.8, fadeIn: 0.34, fadeOut: 0.05 },
    { // the session that waits its turn, arcing over the window
      points: [[-0.38, 0.02], [-0.06, -0.12], [0.3, -0.34], [0.66, -0.3], [0.98, -0.2], [1.25, -0.3]],
      widths: [4, 92], twists: 1.3, startAngle: 0.55, threads: 62, step: 3.0, ripples: 12, rippleHeight: 5, alpha: 0.7, fadeIn: 0.3, fadeOut: 0.05 },
    { // the session that asks: through its label, folding through the ring under the window
      points: [[-0.6, 1.6], [-0.25, 1.3], [0.12, 1.14], [0.476, 1.148], [0.753, 1.21], [0.989, 1.351], [1.213, 1.466]],
      widths: [3, 118], twists: 1.6, startAngle: -2.29, threads: 84, step: 2.8, ripples: 15, rippleHeight: 6, alpha: 0.9, fadeIn: 0.22, fadeOut: 0.05, warm: true },
  ];
  const NARROW_RIBBONS = [
    { // behind the headline
      anchor: 'title', points: [[-0.15, 1.15], [0.25, 0.75], [0.6, 0.35], [0.9, 0.55], [1.15, 0.2]],
      widths: [4, 70], twists: 1.4, startAngle: 0.9, threads: 46, step: 3.0, ripples: 11, rippleHeight: 4, alpha: 0.6, fadeIn: 0.2, fadeOut: 0.1 },
    { // over the window's top edge
      points: [[-0.3, 0.12], [0.15, -0.12], [0.5, -0.2], [0.85, -0.1], [1.3, -0.28]],
      widths: [4, 80], twists: 1.3, startAngle: 0.4, threads: 52, step: 3.0, ripples: 12, rippleHeight: 4, alpha: 0.75, fadeIn: 0.15, fadeOut: 0.1 },
    { // below it
      points: [[-0.5, 1.9], [0.2, 1.65], [0.6, 1.55], [1.0, 1.6], [1.4, 1.45]],
      widths: [4, 104], twists: 1.75, startAngle: 1.25, threads: 56, step: 3.0, ripples: 13, rippleHeight: 5, alpha: 0.75, fadeIn: 0.3, fadeOut: 0.05 },
    { // the one that asks, through its label, folding through the ring
      points: [[-0.45, 1.6], [0.01, 1.31], [0.3, 1.2], [0.476, 1.148], [0.75, 1.2], [1.0, 1.33], [1.3, 1.45]],
      widths: [3, 118], twists: 1.6, startAngle: -1.73, threads: 66, step: 2.8, ripples: 15, rippleHeight: 6, alpha: 0.9, fadeIn: 0.22, fadeOut: 0.05, warm: true },
  ];

  const hero = document.querySelector('.hero');
  const heroCanvas = hero && hero.querySelector('.field');
  const appWindow = hero && hero.querySelector('.app');
  const title = hero && hero.querySelector('h1');
  const header = document.querySelector('.header');
  if (heroCanvas && appWindow && title) {
    const field = createField(heroCanvas, {
      still: true,
      readScene() {
        const heroBox = hero.getBoundingClientRect();
        const windowBox = boxWithin(appWindow, heroBox), titleBox = boxWithin(title, heroBox);
        const narrow = heroBox.width < 900;
        const density = Math.min(1, Math.max(0.35, (heroBox.width * heroBox.height) / (1440 * 900)));
        const ribbons = (narrow ? NARROW_RIBBONS : WIDE_RIBBONS).map(ribbon => ({
          ...ribbon,
          threads: Math.max(16, Math.round(ribbon.threads * density)),
          points: ribbon.points.map(([x, y]) => (ribbon.anchor === 'title' ? [x * heroBox.width, titleBox.top + y * titleBox.height] : [windowBox.left + x * windowBox.width, windowBox.top + y * windowBox.height])),
        }));
        // Darken the field under every word on it: the header, the copy under the headline,
        // the label's words (not its dot) and the status line. At most 8.
        const shades = [];
        if (header) { const box = boxWithin(header, heroBox); shades.push([0, 0, heroBox.width, box.bottom + 18, 0.72]); }
        for (const copy of hero.querySelectorAll('.subheadline, .actions, .version-line')) { const box = boxWithin(copy, heroBox); shades.push([box.left - 6, box.top - 4, box.right + 8, box.bottom + 4, 0.88]); }
        for (const label of hero.querySelectorAll('.label')) {
          if (!label.offsetParent) continue;
          const labelBox = boxWithin(label, heroBox), dotBox = boxWithin(label.querySelector('.dot'), heroBox);
          shades.push([dotBox.right + 3, labelBox.top - 2, labelBox.right + 4, dotBox.bottom + 5, 0.9]);
          const state = label.querySelector('span');
          if (state) { const box = boxWithin(state, heroBox); shades.push([box.left - 4, box.top - 2, box.right + 4, box.bottom + 3, 0.9]); }
        }
        const status = hero.querySelector('.status');
        if (status && status.offsetParent) { const box = boxWithin(status, heroBox); shades.push([box.left - 6, box.top - 6, box.right + 8, box.bottom + 6, 0.88]); }
        return { width: heroBox.width, height: heroBox.height, scale: windowBox.width / 760, ribbons, shades, glow: [windowBox.left + windowBox.width * 0.6, windowBox.top + windowBox.height * 0.5, Math.max(heroBox.width, heroBox.height) * 0.62] };
      },
    });
    if (field) {
      // What the ribbons and shades are laid out from. The version line, the last of the copy,
      // moves whenever the copy above it reflows.
      const versionLine = hero.querySelector('.version-line');
      const readKey = () => {
        const heroBox = hero.getBoundingClientRect(), windowBox = appWindow.getBoundingClientRect(), titleBox = title.getBoundingClientRect();
        const versionBox = versionLine ? versionLine.getBoundingClientRect() : heroBox;
        return [heroBox.width, heroBox.height, windowBox.left - heroBox.left, windowBox.top - heroBox.top, windowBox.width, titleBox.top - heroBox.top, titleBox.height, versionBox.top - heroBox.top, versionBox.height].map(Math.round).join();
      };
      hero.classList.add('has-field');
      field.relayout(readKey);
      new ResizeObserver(() => field.relayout(readKey)).observe(hero);
      if (document.fonts) document.fonts.ready.then(() => field.relayout(readKey));
    }
  }

  // ---- The spine down "What Floqix does" ----
  const timeline = document.querySelector('.timeline');
  const spineCanvas = timeline && timeline.querySelector('.spine');
  if (spineCanvas) {
    const moments = [...timeline.querySelectorAll('.moment')];
    const field = createField(spineCanvas, {
      transparent: true,
      maxPixelRatio: 1,
      readScene() {
        const spineBox = spineCanvas.getBoundingClientRect();
        const width = spineBox.width, height = spineBox.height, centre = width / 2;
        const nodeYs = moments.map(moment => moment.getBoundingClientRect().top - spineBox.top + 12);
        const top = nodeYs[0], bottom = height - 24;
        const points = [];
        for (let y = top, i = 0; y <= bottom; y += 140, i++) points.push([centre + Math.sin(i * 1.7) * 3, y]);
        if (points[points.length - 1][1] < bottom) points.push([centre, bottom]);
        const asking = moments.findIndex(moment => moment.classList.contains('asking'));
        const length = Math.max(1, bottom - top);
        const warmFrom = asking >= 0 ? (nodeYs[asking] - top) / length : 0;
        const warmTo = asking >= 0 && nodeYs[asking + 1] ? (nodeYs[asking + 1] - top) / length : warmFrom;
        return {
          width, height, scale: 1, glow: [0, 0, 1],
          ribbons: [{ points, widths: [1.5, 7], twists: 14, startAngle: 0.3, threads: 10, step: 2.2, ripples: 60, rippleHeight: 1.2, sheetOffset: 3, alpha: 1, fadeIn: 0.015, fadeOut: 0.08, pulse: 0.45, pulseSpeed: 0.05, warm: true, warmFrom, warmTo }],
        };
      },
    });
    if (field) {
      const readKey = () => {
        const spineBox = spineCanvas.getBoundingClientRect();
        return [spineBox.width, spineBox.height, ...moments.map(moment => moment.getBoundingClientRect().top - spineBox.top)].map(Math.round).join();
      };
      timeline.classList.add('has-spine');
      field.relayout(readKey);
      new ResizeObserver(() => field.relayout(readKey)).observe(timeline);
      if (document.fonts) document.fonts.ready.then(() => field.relayout(readKey));
      field.update();
    }
  }
})();
