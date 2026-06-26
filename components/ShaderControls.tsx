"use client";

import { useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";

interface Props {
  softness: number;
  grain: number;
  onSoftnessChange: (v: number) => void;
  onGrainChange: (v: number) => void;
}

function EditableNumber({
  value,
  onChange,
  min,
  max,
  display,
  parse,
  suffix,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  display: (v: number) => string;
  parse: (s: string) => number;
  suffix?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  function commit() {
    if (draft !== null) {
      const n = parse(draft);
      if (!isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
    }
    setDraft(null);
  }

  return (
    <span className="flex items-center">
      <input
        ref={ref}
        type="text"
        value={draft ?? display(value)}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={() => setDraft(display(value))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") { setDraft(null); e.currentTarget.blur(); }
        }}
        className="w-7 text-[11px] font-mono tabular-nums text-zinc-500 bg-transparent border-0 outline-none text-right hover:text-zinc-300 focus:text-zinc-200 transition-colors cursor-text"
      />
      {suffix && <span className="text-[11px] font-mono text-zinc-500">{suffix}</span>}
    </span>
  );
}

export default function ShaderControls({ softness, grain, onSoftnessChange, onGrainChange }: Props) {
  return (
    <div className="space-y-2.5">
      <div className="bg-zinc-800 rounded-xl px-4 pt-3 pb-4">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[11px] font-medium text-zinc-400">Blend softness</span>
          <EditableNumber
            value={softness}
            onChange={onSoftnessChange}
            min={1.5}
            max={8}
            display={(v) => v.toFixed(1)}
            parse={(s) => parseFloat(s)}
          />
        </div>
        <Slider
          min={1.5}
          max={8}
          step={0.1}
          value={[softness]}
          onValueChange={(val) => onSoftnessChange(Array.isArray(val) ? val[0] : val)}
        />
      </div>

      <div className="bg-zinc-800 rounded-xl px-4 pt-3 pb-4">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[11px] font-medium text-zinc-400">Grain</span>
          <EditableNumber
            value={Math.round(grain * 100)}
            onChange={(v) => onGrainChange(v / 100)}
            min={0}
            max={15}
            display={(v) => String(Math.round(v))}
            parse={(s) => parseFloat(s)}
            suffix="%"
          />
        </div>
        <Slider
          min={0}
          max={0.15}
          step={0.005}
          value={[grain]}
          onValueChange={(val) => onGrainChange(Array.isArray(val) ? val[0] : (val as number))}
        />
      </div>
    </div>
  );
}
