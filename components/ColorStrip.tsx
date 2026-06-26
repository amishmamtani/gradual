"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import ColorPickerPopover from "./ColorPickerPopover";
import type { Blob } from "@/lib/gradient";

interface Props {
  blobs: Blob[];
  onChange: (blobs: Blob[]) => void;
}

function HexInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (hex: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(value);
  }, [value, focused]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    setDraft(raw);
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) onChange(raw);
  }

  function handleBlur() {
    setFocused(false);
    if (!/^#[0-9a-fA-F]{6}$/.test(draft)) setDraft(value);
  }

  return (
    <input
      type="text"
      value={draft}
      onChange={handleChange}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      maxLength={7}
      spellCheck={false}
      className="flex-1 h-8 bg-zinc-800 text-zinc-300 text-[11px] font-mono px-2 rounded-md outline-none focus:ring-1 focus:ring-white/15 min-w-0 uppercase caret-white"
    />
  );
}

export default function ColorStrip({ blobs, onChange }: Props) {
  function updateColor(id: string, hex: string) {
    onChange(blobs.map((b) => (b.id === id ? { ...b, hex } : b)));
  }

  function addBlob() {
    if (blobs.length >= 6) return;
    onChange([
      ...blobs,
      { id: crypto.randomUUID(), hex: "#888888", position: [Math.random(), Math.random()] },
    ]);
  }

  function removeBlob(id: string) {
    if (blobs.length <= 2) return;
    onChange(blobs.filter((b) => b.id !== id));
  }

  return (
    <div className="space-y-2.5">
      {blobs.map((blob) => (
        <div key={blob.id} className="flex items-center gap-2">
          <ColorPickerPopover
            hex={blob.hex}
            onChange={(hex) => updateColor(blob.id, hex)}
          />
          <HexInput
            value={blob.hex}
            onChange={(hex) => updateColor(blob.id, hex)}
          />
          {blobs.length > 2 && (
            <button
              onClick={() => removeBlob(blob.id)}
              className="w-5 h-5 flex items-center justify-center text-zinc-600 hover:text-zinc-300 transition-colors duration-150 shrink-0 active:scale-[0.96]"
              aria-label="Remove"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      ))}

      {blobs.length < 6 && (
        <button
          onClick={addBlob}
          className="flex items-center gap-1.5 text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors duration-150 pt-0.5 active:scale-[0.96]"
        >
          <Plus className="w-3 h-3" />
          Add color
        </button>
      )}
    </div>
  );
}
