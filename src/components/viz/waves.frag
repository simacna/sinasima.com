precision mediump float;

varying vec2 v_position;
uniform float u_aspect;

struct Wave {
  float angle;
  float freq;
  float phase;
  float amplitude;
};
uniform Wave u_waves[$N_WAVES];

float wave(vec2 p, Wave w) {
  float arg = w.freq * (cos(w.angle) * p.x + sin(w.angle) * p.y);
  return w.amplitude * cos(arg + w.phase);
}

float wavesum(vec2 p, Wave waves[$N_WAVES]) {
  float sum = 0.0;
  for (int i = 0; i < $N_WAVES; ++i) {
    sum += wave(p, waves[i]);
  }
  return 0.5 * (1. + cos(sum));
}

void main() {
  vec2 p = 100. * (v_position - 0.5);
  p.x *= u_aspect; // keep the pattern undistorted on wide canvases
  Wave waves[$N_WAVES];
  for (int i = 0; i < $N_WAVES; ++i) {
    waves[i] = u_waves[i];
  }
  float r = wavesum(p, waves);
  for (int i = 0; i < $N_WAVES; ++i) {
    waves[i].phase += 0.5;
  }
  float g = wavesum(p, waves);
  for (int i = 0; i < $N_WAVES; ++i) {
    waves[i].phase += 0.5;
  }
  float b = wavesum(p, waves);
  gl_FragColor = vec4(r, g, b, 1.0);
}
