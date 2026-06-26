export const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

export const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  #define MAX_BLOBS 6

  uniform int uBlobCount;
  uniform vec3 uColors[MAX_BLOBS];
  uniform vec2 uPositions[MAX_BLOBS];
  uniform float uSoftness;
  uniform float uGrain;

  float random(vec2 st) {
    return fract(sin(dot(st, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 uv = vUv;

    vec3 color = vec3(0.0);
    float totalWeight = 0.0;

    for (int i = 0; i < MAX_BLOBS; i++) {
      if (i >= uBlobCount) break;
      float dist = distance(uv, uPositions[i]);
      float weight = 1.0 / pow(dist + 0.001, uSoftness);
      color += uColors[i] * weight;
      totalWeight += weight;
    }

    color /= totalWeight;

    float grain = random(uv) - 0.5;
    color += grain * uGrain;
    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const FRAGMENT_SHADER_LIQUID = `
  precision highp float;
  varying vec2 vUv;

  #define MAX_BLOBS 6

  uniform int uBlobCount;
  uniform vec3 uColors[MAX_BLOBS];
  uniform vec2 uPositions[MAX_BLOBS];
  uniform float uSoftness;
  uniform float uGrain;

  float random(vec2 st) {
    return fract(sin(dot(st, vec2(127.1, 311.7))) * 43758.5453);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 3; i++) {
      v += amp * vnoise(p);
      p = p * 2.1 + vec2(3.7, 1.9);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;

    float warpAmp = uSoftness * 0.08;
    float wx = fbm(uv * 3.0 + vec2(0.0, 0.0));
    float wy = fbm(uv * 3.0 + vec2(5.2, 1.3));
    vec2 warpedUv = uv + warpAmp * (vec2(wx, wy) - 0.5);

    vec3 color = vec3(0.0);
    float totalWeight = 0.0;

    for (int i = 0; i < MAX_BLOBS; i++) {
      if (i >= uBlobCount) break;
      float dist = distance(warpedUv, uPositions[i]);
      float weight = 1.0 / pow(dist + 0.001, uSoftness);
      color += uColors[i] * weight;
      totalWeight += weight;
    }

    color /= totalWeight;

    float grain = random(uv) - 0.5;
    color += grain * uGrain;
    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const FRAGMENT_SHADER_LIGHTLEAK = `
  precision highp float;
  varying vec2 vUv;

  #define MAX_BLOBS 6

  uniform int uBlobCount;
  uniform vec3 uColors[MAX_BLOBS];
  uniform vec2 uPositions[MAX_BLOBS];
  uniform float uSoftness;
  uniform float uGrain;

  float random(vec2 st) {
    return fract(sin(dot(st, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 uv = vUv;

    vec2 center = vec2(0.5, 0.5);

    vec3 color    = vec3(0.0);
    float totalW  = 0.0;
    vec3 bloom    = vec3(0.0);
    float totalBW = 0.0;
    vec3 colorR   = vec3(0.0);
    vec3 colorB   = vec3(0.0);
    float totalWR = 0.0;
    float totalWB = 0.0;

    for (int i = 0; i < MAX_BLOBS; i++) {
      if (i >= uBlobCount) break;

      vec2 blobPos = uPositions[i];
      vec3 blobCol = uColors[i];

      vec2 toCenter = normalize(center - blobPos);
      vec2 delta = uv - blobPos;
      float along = dot(delta, toCenter);
      float perp  = length(delta - along * toCenter);
      float dirDist = length(vec2(along * 0.45, perp));

      float distCore = distance(uv, blobPos);
      float weightCore = 1.0 / pow(distCore + 0.001, uSoftness);
      color  += blobCol * weightCore;
      totalW += weightCore;

      float weightBloom = 1.0 / pow(dirDist + 0.001, uSoftness * 0.6);
      bloom  += blobCol * weightBloom;
      totalBW += weightBloom;

      float fringeOffset = 0.008;
      vec2 uvR = uv - toCenter * fringeOffset;
      vec2 uvB = uv + toCenter * fringeOffset;

      float wR = 1.0 / pow(distance(uvR, blobPos) + 0.001, uSoftness);
      float wB = 1.0 / pow(distance(uvB, blobPos) + 0.001, uSoftness);
      colorR  += blobCol * wR;
      totalWR += wR;
      colorB  += blobCol * wB;
      totalWB += wB;
    }

    color  /= totalW;
    colorR /= totalWR;
    colorB /= totalWB;
    bloom  /= totalBW;

    float bloomStrength = 0.25;
    float fringeMix = clamp(bloomStrength * 0.8, 0.0, 0.35);
    color.r = mix(color.r, colorR.r, fringeMix);
    color.b = mix(color.b, colorB.b, fringeMix);

    color = mix(color, bloom, bloomStrength);
    color *= vec3(1.04, 0.98, 0.92);

    float grain = random(uv) - 0.5;
    color += grain * uGrain;
    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const FRAGMENT_SHADER_CHROMATIC = `
  precision highp float;
  varying vec2 vUv;

  #define MAX_BLOBS 6

  uniform int uBlobCount;
  uniform vec3 uColors[MAX_BLOBS];
  uniform vec2 uPositions[MAX_BLOBS];
  uniform float uSoftness;
  uniform float uGrain;

  float random(vec2 st) {
    return fract(sin(dot(st, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec3 rgb2hsv(vec3 c) {
    vec4 K = vec4(0.0, -1.0/3.0, 2.0/3.0, -1.0);
    vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
    vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
    float d = q.x - min(q.w, q.y);
    float e = 1.0e-10;
    return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
  }

  vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0/3.0, 1.0/3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
  }

  vec3 sampleBlobs(vec2 sampleUv) {
    vec3 col = vec3(0.0);
    float totalW = 0.0;
    for (int i = 0; i < MAX_BLOBS; i++) {
      if (i >= uBlobCount) break;
      float dist = distance(sampleUv, uPositions[i]);
      float w = 1.0 / pow(dist + 0.001, uSoftness);
      col    += uColors[i] * w;
      totalW += w;
    }
    return col / totalW;
  }

  void main() {
    vec2 uv = vUv;
    vec2 center = vec2(0.5, 0.5);
    vec2 fromCenter = uv - center;
    float distFromCenter = length(fromCenter);
    vec2 radialDir = distFromCenter > 0.001 ? normalize(fromCenter) : vec2(1.0, 0.0);

    float aberrationScale = distFromCenter * 0.012;
    vec3 sampR = sampleBlobs(uv + radialDir * aberrationScale);
    vec3 sampG = sampleBlobs(uv);
    vec3 sampB = sampleBlobs(uv - radialDir * aberrationScale);

    vec3 color = vec3(sampR.r, sampG.g, sampB.b);

    float hueShift = sin(
      distFromCenter * 6.2831 * 2.0 +
      dot(uv, vec2(3.0, 1.5)) * 4.0
    ) * uSoftness * 0.025;

    vec3 hsv = rgb2hsv(color);
    hsv.x = fract(hsv.x + hueShift);
    hsv.y = clamp(hsv.y * 1.15, 0.0, 1.0);
    color = hsv2rgb(hsv);

    float grain = random(uv) - 0.5;
    color += grain * uGrain;
    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;
