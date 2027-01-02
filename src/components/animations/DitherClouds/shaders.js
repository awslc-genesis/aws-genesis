// Drifting clouds drawn with ordered (Bayer) dithering: the picture only ever
// uses the few flat colors in `cloud`, and the shading between them comes from how
// densely the square cells of each color are packed. The sky is one plain color.

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;      // canvas size, in dither cells
uniform float uTime;
uniform float uPresence; // 0 -> 1 intro
uniform vec3 uPointer;   // x, y (cells, y up), strength
uniform vec3 uBanks;     // which banks to draw: far, mid, front (1 or 0)
uniform vec4 uGusts[3];  // shockwaves: x, y (cells, y up), age (s), strength
uniform vec3 uSky;       // one flat color
uniform float uSkyAlpha; // 0 lets the page show through the sky
uniform float uCalm;     // 0 default, 1 softer motion, edges and interaction
uniform vec3 uCloud[4];  // shadow -> lit top
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

// 8x8 Bayer matrix, as thresholds between 0 and 1.
float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x * 0.5 + a.y * a.y * 0.75);
}
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a) + 1.0 / 128.0; }

// One bank of clouds: rows of round puffs under a rolling skyline.
// Returns brightness in x, coverage (0 or 1) in y, and edge density (0..1) in z.
vec3 bank(vec2 p, vec2 view, float id, float spacing, float level, float swell, float drift) {
  float x = p.x + drift;
  float cell = floor(x / spacing);
  vec3 normal = vec3(0.0);
  float weight = 0.0;
  float skyline = 0.0;
  for (int i = -2; i <= 2; i++) {
    float c = cell + float(i);
    // Skyline height for this column: a slow roll, taller towards the right
    // of the screen so the headline keeps open sky around it.
    float roll = noise(vec2(c * 0.38 + id * 17.0, id * 3.7));
    float side = smoothstep(0.1, 0.95, ((c + 0.5) * spacing - drift) / view.x);
    float top = view.y * (level + swell * (roll - 0.45) + 0.14 * side);
    skyline += top * max(0.0, 1.0 - abs(x / spacing - c - 0.5));
    for (int j = 0; j < 4; j++) {
      float row = float(j);
      vec2 key = vec2(c, row + id * 11.0);
      float a = hash(key + 0.5);
      float b = hash(key + 41.3);
      float r = spacing * (0.5 + 0.5 * b + 0.14 * row);
      r *= 1.0 + mix(0.05, 0.02, uCalm) * sin(uTime * 0.5 + a * 40.0);
      vec2 center = vec2((c + 0.5 + (a - 0.5) * 0.9) * spacing - drift, top - row * spacing * 0.72 - r * 0.5);
      vec2 d = p - center;
      float q = r * r - dot(d, d);
      if (q <= 0.0) continue;
      float z = sqrt(q);
      // Soft maximum: the nearest puff wins, with a gentle crease between two.
      float w = exp((z + row * spacing * 0.22) / spacing * 7.0);
      normal += w * vec3(d, z) / r;
      weight += w;
    }
  }
  if (weight == 0.0) {
    if (uCalm > 0.5 || p.y >= skyline - spacing * 2.0) return vec3(0.0);
    return vec3(0.2, 1.0, 1.0);
  }
  normal = normalize(normal);
  vec3 light = normalize(vec3(0.5, 0.75, 0.42));
  float lit = dot(normal, light) * 0.62 + 0.3;
  // Keep orange along the curved puff edges and fade hollow toward the middle.
  float rim = smoothstep(0.18, 0.92, 1.0 - clamp(normal.z, 0.0, 1.0));
  rim = pow(rim, 1.25);
  // Gently taper lower interior edges so the base stays airy.
  rim *= mix(1.0, 0.45, smoothstep(spacing * 0.8, spacing * 3.6, skyline - p.y));
  // Clouds sink into their own shadow further below the skyline.
  lit *= mix(1.0, mix(0.4, 0.75, uCalm), smoothstep(0.0, spacing * 3.4, skyline - p.y));
  return vec3(clamp(lit, 0.0, 1.0), 1.0, mix(1.0, rim, uCalm));
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  // Puffs keep a similar size on tall phones and wide desktops.
  float unit = sqrt(uSize.x * uSize.y);
  vec2 view = uSize / unit;
  vec2 p = (cell + 0.5) / unit;

  // The pointer gently pushes the clouds apart and lights them.
  vec2 away = p - uPointer.xy / unit;
  float near = uPointer.z * exp(-dot(away, away) / 0.018);
  p -= away * near * mix(0.35, 0.12, uCalm);

  // Shockwaves: a ring spreads out from each gust's origin, shoving the
  // clouds outward and lighting them as it passes, then dies away.
  float gustLight = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 g = uGusts[i];
    if (g.w <= 0.0) continue;
    vec2 d = p - g.xy / unit;
    float r = length(d) + 1e-4;
    float front = g.z * 0.75;
    float band = exp(-pow((r - front) / 0.05, 2.0));
    float amp = g.w * exp(-g.z * 2.0);
    p -= (d / r) * band * amp * mix(0.012, 0.004, uCalm);
    gustLight += band * amp;
  }

  // Ragged, slowly boiling edges.
  vec2 w = p * 9.0 + vec2(uTime * 0.05, -uTime * 0.04);
  p += mix(0.022, 0.011, uCalm) * (vec2(noise(w), noise(w + 31.7)) - 0.5);
  p += mix(0.011, 0.004, uCalm) * (vec2(noise(w * 3.1), noise(w * 3.1 + 11.3)) - 0.5);

  // 1 on wide screens, where the hero text sits bottom-left over the clouds;
  // 0 on narrow ones, where it sits at the top over the sky.
  float wide = smoothstep(0.8, 1.5, uSize.x / uSize.y);
  // Lower skyline on narrow screens, to stay clear of that text.
  vec2 span = vec2(view.x, view.y * mix(0.64, 0.72, wide));

  float rise = (1.0 - uPresence) * 0.45;
  vec3 far = vec3(0.0);
  vec3 mid = vec3(0.0);
  vec3 front = vec3(0.0);
  if (uBanks.x > 0.5) far = bank(p + vec2(0.0, rise * 0.5), span, 1.0, 0.075, 0.36, 0.5, uTime * 0.006 + 3.0);
  if (uBanks.y > 0.5) mid = bank(p + vec2(0.0, rise * 0.8), span, 2.0, 0.11, 0.2, 0.42, uTime * 0.011 + 7.0);
  if (uBanks.z > 0.5) front = bank(p + vec2(0.0, rise * 1.2), span, 3.0, 0.15, 0.03, 0.3, uTime * 0.018 + 1.0);

  float threshold = bayer8(cell);
  vec3 color = uSky;

  float tone = 0.0;
  float density = 0.0;
  tone = mix(tone, far.x * mix(0.62, 0.78, uCalm), far.y);
  density = mix(density, far.z * mix(1.0, 0.55, uCalm), far.y);
  tone = mix(tone, mid.x * mix(0.85, 0.9, uCalm), mid.y);
  density = mix(density, mid.z * mix(1.0, 0.75, uCalm), mid.y);
  tone = mix(tone, front.x, front.y);
  density = mix(density, front.z, front.y);
  float cloud = max(far.y, max(mid.y, front.y));
  tone += near * mix(0.22, 0.08, uCalm) * cloud;
  tone += gustLight * mix(0.04, 0.015, uCalm) * cloud;
  tone *= mix(mix(0.4, 0.75, uCalm), 1.0, uPresence);
  density *= mix(mix(1.0, 0.6, uCalm), 1.0, uPresence);

  float alpha = uSkyAlpha;
  if (cloud > 0.5 && density > threshold) {
    float steps = clamp(tone, 0.0, 0.999) * 3.0;
    color = uCloud[int(floor(steps)) + (fract(steps) > bayer8(cell + vec2(3.0, 5.0)) ? 1 : 0)];
    alpha = 1.0;
  }
  // The canvas is premultiplied, so a see-through sky must be black too.
  outColor = vec4(color * alpha, alpha);
}`

const compile = (gl, type, source) => {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  console.error('DitherClouds:', gl.getShaderInfoLog(shader))
  return null
}

export function linkCloudProgram(gl) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  if (!vertex || !fragment) return null
  const program = gl.createProgram()
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.bindAttribLocation(program, 0, 'aPosition')
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}
