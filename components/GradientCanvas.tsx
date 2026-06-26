"use client";

import { useEffect, useRef } from "react";
import { initWebGL, renderFrame } from "@/lib/webgl";
import { hexToRgb01, type GradientState, type GradientMode } from "@/lib/gradient";
import {
  FRAGMENT_SHADER,
  FRAGMENT_SHADER_LIQUID,
  FRAGMENT_SHADER_LIGHTLEAK,
  FRAGMENT_SHADER_CHROMATIC,
} from "@/lib/shader";

interface Props {
  state: GradientState;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

export function getFragmentShader(mode: GradientMode): string {
  switch (mode) {
    case 'liquid':    return FRAGMENT_SHADER_LIQUID;
    case 'lightleak': return FRAGMENT_SHADER_LIGHTLEAK;
    case 'chromatic': return FRAGMENT_SHADER_CHROMATIC;
    default:          return FRAGMENT_SHADER;
  }
}

export default function GradientCanvas({ state, canvasRef: externalRef }: Props) {
  const internalRef = useRef<HTMLCanvasElement>(null);
  const ref = externalRef ?? internalRef;
  const glRef = useRef<{ gl: WebGLRenderingContext; program: WebGLProgram } | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // Clean up previous program when mode changes
    if (glRef.current) {
      glRef.current.gl.deleteProgram(glRef.current.program);
      glRef.current = null;
    }
    try {
      glRef.current = initWebGL(canvas, getFragmentShader(state.mode));
    } catch (e) {
      console.error(e);
    }
  }, [ref, state.mode]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = glRef.current;
    if (!canvas || !ctx) return;

    const { width, height } = canvas.getBoundingClientRect();
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    renderFrame(ctx.gl, ctx.program, {
      blobs: state.blobs.map((b) => ({
        color: hexToRgb01(b.hex),
        position: b.position,
      })),
      softness: state.softness,
      grain: state.grain,
    });
  }, [state, ref]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => {
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = width;
      canvas.height = height;
      const ctx = glRef.current;
      if (!ctx) return;
      renderFrame(ctx.gl, ctx.program, {
        blobs: state.blobs.map((b) => ({
          color: hexToRgb01(b.hex),
          position: b.position,
        })),
        softness: state.softness,
        grain: state.grain,
      });
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [state, ref]);

  return (
    <canvas
      ref={ref}
      className="w-full h-full block"
      style={{ display: "block" }}
    />
  );
}
