"use client";

import { useRef, useState } from "react";
import GradientCanvas from "@/components/GradientCanvas";
import ShaderControls from "@/components/ShaderControls";
import ExportDialog from "@/components/ExportDialog";
import PaletteRecommender from "@/components/PaletteRecommender";
import ColorStrip from "@/components/ColorStrip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DEFAULT_STATE, shufflePositions, type GradientState, type GradientMode, type Blob } from "@/lib/gradient";
import { Shuffle, RectangleHorizontal, RectangleVertical } from "lucide-react";

const RATIOS = [
  { label: "1:1", value: 1 / 1, square: true },
  { label: "16:9", value: 16 / 9, square: false },
  { label: "4:3", value: 4 / 3, square: false },
];

export default function Home() {
  const [state, setState] = useState<GradientState>(DEFAULT_STATE);
  const [ratioIndex, setRatioIndex] = useState(1); // default 16:9
  const [flipped, setFlipped] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const baseRatio = RATIOS[ratioIndex].value;
  const isSquare = RATIOS[ratioIndex].square;
  const ratio = flipped && !isSquare ? 1 / baseRatio : baseRatio;

  function updateBlobs(blobs: Blob[]) {
    setState((s) => ({ ...s, blobs }));
  }

  function applyPalette(colors: string[]) {
    setState((s) => {
      const newBlobs = colors.map((hex, i): Blob => ({
        id: s.blobs[i]?.id ?? crypto.randomUUID(),
        hex,
        position: s.blobs[i]?.position ?? [Math.random(), Math.random()],
      }));
      return { ...s, blobs: newBlobs };
    });
  }

  return (
    <div className="h-screen bg-black flex gap-3 p-3 overflow-hidden">

      {/* ── Left floating panel ── */}
      <Card size="sm" className="w-64 shrink-0 self-start max-h-full overflow-y-auto bg-zinc-900 border-0 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold tracking-tight">Gradual</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <ShaderControls
            softness={state.softness}
            grain={state.grain}
            onSoftnessChange={(v) => setState((s) => ({ ...s, softness: v }))}
            onGrainChange={(v) => setState((s) => ({ ...s, grain: v }))}
          />
          <Separator className="bg-zinc-800" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-400">Colors</span>
              <button
                onClick={() => setState((s) => ({ ...s, blobs: shufflePositions(s.blobs) }))}
                className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors duration-150 active:scale-[0.96]"
              >
                <Shuffle className="w-3 h-3" />
                Shuffle
              </button>
            </div>
            <ColorStrip blobs={state.blobs} onChange={updateBlobs} />
          </div>
          <Separator className="bg-zinc-800" />
          <PaletteRecommender onApply={applyPalette} />
        </CardContent>
      </Card>

      {/* ── Canvas area ── */}
      <div className="flex-1 flex flex-col gap-4 min-w-0 h-full">

        {/* Aspect ratio pills + Export */}
        <div className="flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5">
            {/* Mode picker */}
            <div className="flex items-center gap-0.5 bg-zinc-800 rounded-full p-0.5 mr-1">
              {(["blobs", "liquid", "lightleak", "chromatic"] as GradientMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setState((s) => ({ ...s, mode: m }))}
                  className={`px-2.5 py-1 text-[11px] rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${
                    state.mode === m
                      ? "bg-white text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {m === "blobs" ? "Blobs" : m === "liquid" ? "Liquid" : m === "lightleak" ? "Light leak" : "Chroma"}
                </button>
              ))}
            </div>
            {RATIOS.map((r, i) => (
              <button
                key={r.label}
                onClick={() => { setRatioIndex(i); setFlipped(false); }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${
                  ratioIndex === i
                    ? "bg-white text-black"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                }`}
              >
                {r.label}
              </button>
            ))}
            {/* Orientation flip — hidden for 1:1 */}
            {!isSquare && (
              <div className="flex items-center gap-0.5 ml-1 bg-zinc-800 rounded-full p-0.5">
                <button
                  onClick={() => setFlipped(false)}
                  title="Landscape"
                  className={`p-1 rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${
                    !flipped ? "bg-white text-black" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <RectangleHorizontal className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setFlipped(true)}
                  title="Portrait"
                  className={`p-1 rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${
                    flipped ? "bg-white text-black" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <RectangleVertical className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
          <ExportDialog state={state} />
        </div>

        {/* Canvas box — constrained to available space, aspect ratio maintained */}
        <div className="flex-1 min-h-0 flex items-center justify-start">
          <div
            className="rounded-xl overflow-hidden max-h-full max-w-full"
            style={{ aspectRatio: ratio, height: "100%" }}
          >
            <GradientCanvas state={state} canvasRef={canvasRef} />
          </div>
        </div>

      </div>
    </div>
  );
}
