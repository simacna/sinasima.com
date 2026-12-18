/**
 * Waves hero background: a port of the 2023–2025 sinasima.com homepage
 * (archived in legacy/waves/index.html).
 *
 * Data flow: no external data. Ten plane waves (5 base + 5 harmonics at 3×
 * frequency) are randomized per load on the CPU; each frame their angles and
 * phases drift by their per-wave velocities, the params are written to
 * shader uniforms, and the fragment shader sums them per pixel. R, G and B
 * evaluate the same sum at phase offsets +0, +0.5 and +1.0, mapped with
 * 0.5 * (1 + cos(sum)), which is what makes the colors shift slowly.
 *
 * Modernizations over the original: WebGL2 with WebGL1 fallback, canvas
 * sized to CSS size × devicePixelRatio (capped at 2), pauses when the tab
 * is hidden or the canvas is off screen, draws a single still frame under
 * prefers-reduced-motion, and `R` re-rolls the random waves.
 */
import fragSource from './waves.frag?raw';
import vertSource from './waves.vert?raw';

const N_WAVES = 10;
const UNIFORM_ATTRS = ['freq', 'angle', 'phase', 'amplitude'] as const;
type UniformAttr = (typeof UNIFORM_ATTRS)[number];

interface Wave {
  freq: number;
  amplitude: number;
  angle: number;
  angle_v: number;
  phase: number;
  phase_v: number;
  uniform_locs: Record<UniformAttr, WebGLUniformLocation | null>;
}

function rand(k: number): number {
  return 2 * k * (Math.random() - 0.5);
}

/** 5 base waves + 5 harmonics at 3× frequency, as in the original. */
function makeWaves(): Omit<Wave, 'uniform_locs'>[] {
  const waves: Omit<Wave, 'uniform_locs'>[] = [];
  for (let i = 0; i < 5; i++) {
    const f = 0.3 + 0.1 * Math.random();
    const base = {
      freq: f,
      amplitude: 0.4 + 0.4 * Math.random(),
      angle: Math.random() * 2 * Math.PI,
      angle_v: rand(0.04 * 2 * Math.PI),
      phase: Math.random() * 2 * Math.PI,
      phase_v: rand(2 * Math.PI),
    };
    waves.push(base, {
      freq: 3 * f,
      amplitude: 0.2 + 0.2 * Math.random(),
      angle: base.angle,
      angle_v: base.angle_v,
      phase: Math.random() * 2 * Math.PI,
      phase_v: 3 * base.phase_v,
    });
  }
  return waves;
}

function makeShader(
  gl: WebGLRenderingContext,
  source: string,
  type: number,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('createShader failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? 'shader compile failed';
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

/**
 * Starts the waves animation on `canvas`. Returns a cleanup function, or
 * null when WebGL is unavailable (the caller's CSS fallback then shows).
 */
export function initWaves(canvas: HTMLCanvasElement): (() => void) | null {
  const gl = (canvas.getContext('webgl2') ??
    canvas.getContext('webgl')) as WebGLRenderingContext | null;
  if (!gl) return null;

  const program = gl.createProgram();
  if (!program) return null;
  const frag = fragSource.replace(/\$N_WAVES/g, String(N_WAVES));
  gl.attachShader(program, makeShader(gl, vertSource, gl.VERTEX_SHADER));
  gl.attachShader(program, makeShader(gl, frag, gl.FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? 'program link failed';
    gl.deleteProgram(program);
    throw new Error(log);
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]),
    gl.STATIC_DRAW,
  );
  const positionLoc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(positionLoc);
  gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

  const lookupUniforms = (waves: Omit<Wave, 'uniform_locs'>[]): Wave[] =>
    waves.map((w, i) => ({
      ...w,
      uniform_locs: Object.fromEntries(
        UNIFORM_ATTRS.map((u) => [
          u,
          gl.getUniformLocation(program, `u_waves[${i}].${u}`),
        ]),
      ) as Record<UniformAttr, WebGLUniformLocation | null>,
    }));

  let waves = lookupUniforms(makeWaves());
  const aspectLoc = gl.getUniformLocation(program, 'u_aspect');

  const draw = () => {
    for (const w of waves) {
      for (const u of UNIFORM_ATTRS) {
        gl.uniform1f(w.uniform_locs[u], w[u]);
      }
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // --- sizing ---
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform1f(aspectLoc, width / height);
  };
  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (!running) draw(); // keep the still frame crisp under reduced motion
  });
  resizeObserver.observe(canvas);
  resize();

  // --- animation, pausing when hidden / off screen / reduced motion ---
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let inView = true;
  let running = false;
  let rafId = 0;
  let lastTs: number | null = null;

  const frame = (ts: number) => {
    if (!running) return;
    if (lastTs !== null) {
      const dt = Math.min(0.1, (ts - lastTs) * 0.001);
      for (const w of waves) {
        w.angle += dt * w.angle_v;
        w.phase += dt * w.phase_v;
      }
      draw();
    }
    lastTs = ts;
    rafId = requestAnimationFrame(frame);
  };

  const updateRunning = () => {
    const shouldRun = inView && !document.hidden && !reducedMotion.matches;
    if (shouldRun && !running) {
      running = true;
      lastTs = null;
      rafId = requestAnimationFrame(frame);
    } else if (!shouldRun && running) {
      running = false;
      cancelAnimationFrame(rafId);
    }
  };

  const intersectionObserver = new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1]?.isIntersecting ?? true;
    updateRunning();
  });
  intersectionObserver.observe(canvas);

  const onVisibility = () => updateRunning();
  document.addEventListener('visibilitychange', onVisibility);
  const onMotionChange = () => {
    updateRunning();
    if (reducedMotion.matches) draw();
  };
  reducedMotion.addEventListener('change', onMotionChange);

  // `R` re-rolls the random wave parameters.
  const onKey = (event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== 'r' || event.metaKey || event.ctrlKey)
      return;
    const target = event.target as HTMLElement | null;
    if (target && /^(input|textarea|select)$/i.test(target.tagName)) return;
    waves = lookupUniforms(makeWaves());
    if (!running) draw();
  };
  document.addEventListener('keydown', onKey);

  draw(); // first frame — the only one under reduced motion
  updateRunning();

  return () => {
    running = false;
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('keydown', onKey);
    reducedMotion.removeEventListener('change', onMotionChange);
  };
}
