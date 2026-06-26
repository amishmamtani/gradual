import { VERTEX_SHADER, FRAGMENT_SHADER } from "./shader";

export interface BlobConfig {
  color: [number, number, number]; // 0–1 RGB
  position: [number, number];      // 0–1 UV
}

export interface ShaderUniforms {
  blobs: BlobConfig[];
  softness: number; // 2–8 typical
  grain: number;    // 0–0.15 typical
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error("Shader compile error: " + gl.getShaderInfoLog(shader));
  }
  return shader;
}

export function initWebGL(canvas: HTMLCanvasElement, fragmentShaderSrc?: string) {
  const gl = canvas.getContext("webgl");
  if (!gl) throw new Error("WebGL not supported");

  const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSrc ?? FRAGMENT_SHADER);

  const program = gl.createProgram()!;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error("Program link error: " + gl.getProgramInfoLog(program));
  }

  // Fullscreen quad
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPosition = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(aPosition);
  gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

  gl.useProgram(program);

  return { gl, program };
}

export function renderFrame(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  uniforms: ShaderUniforms
) {
  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);

  const { blobs, softness, grain } = uniforms;
  const count = Math.min(blobs.length, 6);

  gl.uniform1i(gl.getUniformLocation(program, "uBlobCount"), count);
  gl.uniform1f(gl.getUniformLocation(program, "uSoftness"), softness);
  gl.uniform1f(gl.getUniformLocation(program, "uGrain"), grain);

  const colors: number[] = [];
  const positions: number[] = [];
  for (let i = 0; i < 6; i++) {
    const b = blobs[i] ?? { color: [0, 0, 0], position: [0.5, 0.5] };
    colors.push(...b.color);
    positions.push(...b.position);
  }

  gl.uniform3fv(gl.getUniformLocation(program, "uColors"), new Float32Array(colors));
  gl.uniform2fv(gl.getUniformLocation(program, "uPositions"), new Float32Array(positions));

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
