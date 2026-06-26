"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { initWebGL, renderFrame } from "@/lib/webgl";
import { hexToRgb01, type GradientState } from "@/lib/gradient";
import { getFragmentShader } from "@/components/GradientCanvas";

const PRESETS = [
  { label: "1:1", w: 2048, h: 2048 },
  { label: "16:9", w: 3840, h: 2160 },
  { label: "4:3", w: 2880, h: 2160 },
  { label: "9:16", w: 2160, h: 3840 },
];

interface Props {
  state: GradientState;
}

export default function ExportDialog({ state }: Props) {
  const [selected, setSelected] = useState(0);
  const [customW, setCustomW] = useState("1920");
  const [customH, setCustomH] = useState("1080");
  const [open, setOpen] = useState(false);

  function exportPng() {
    const preset = PRESETS[selected];
    const w = preset ? preset.w : parseInt(customW) || 1920;
    const h = preset ? preset.h : parseInt(customH) || 1080;

    const offscreen = document.createElement("canvas");
    offscreen.width = w;
    offscreen.height = h;

    const { gl, program } = initWebGL(offscreen, getFragmentShader(state.mode));
    renderFrame(gl, program, {
      blobs: state.blobs.map((b) => ({
        color: hexToRgb01(b.hex),
        position: b.position,
      })),
      softness: state.softness,
      grain: state.grain,
    });

    const dataUrl = offscreen.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `gradual-${Date.now()}.png`;
    a.click();
    setOpen(false);
  }

  const isCustom = selected === PRESETS.length;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="outline" size="sm" className="gap-1.5 text-[11px]" />}
      >
        <Download className="w-3.5 h-3.5" />
        Export
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm font-medium">Export PNG</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((p, i) => (
              <button
                key={p.label}
                onClick={() => setSelected(i)}
                className={`rounded-xl py-2.5 text-sm transition-[border-color,background-color,color] duration-150 border active:scale-[0.98] ${
                  selected === i
                    ? "border-zinc-400 bg-zinc-800 text-white"
                    : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
                }`}
              >
                <div className="font-medium text-[13px]">{p.label}</div>
                <div className="text-[11px] text-zinc-500 tabular-nums mt-0.5">
                  {p.w} × {p.h}
                </div>
              </button>
            ))}
            <button
              onClick={() => setSelected(PRESETS.length)}
              className={`rounded-xl py-2.5 text-[13px] transition-[border-color,background-color,color] duration-150 border col-span-2 active:scale-[0.98] ${
                isCustom
                  ? "border-zinc-400 bg-zinc-800 text-white"
                  : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
              }`}
            >
              Custom
            </button>
          </div>

          {isCustom && (
            <div className="flex gap-2 items-end">
              <div className="flex-1 space-y-1.5">
                <span className="text-[11px] font-medium text-zinc-400">Width</span>
                <input
                  type="number"
                  value={customW}
                  onChange={(e) => setCustomW(e.target.value)}
                  className="w-full bg-zinc-800 text-zinc-200 text-[11px] font-mono rounded-md px-2.5 py-1.5 border-0 outline-none focus:ring-1 focus:ring-white/20"
                />
              </div>
              <span className="text-zinc-500 text-sm pb-1.5">×</span>
              <div className="flex-1 space-y-1.5">
                <span className="text-[11px] font-medium text-zinc-400">Height</span>
                <input
                  type="number"
                  value={customH}
                  onChange={(e) => setCustomH(e.target.value)}
                  className="w-full bg-zinc-800 text-zinc-200 text-[11px] font-mono rounded-md px-2.5 py-1.5 border-0 outline-none focus:ring-1 focus:ring-white/20"
                />
              </div>
            </div>
          )}

          <Button onClick={exportPng} className="w-full gap-1.5 text-[11px]">
            <Download className="w-3.5 h-3.5" />
            Download PNG
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
