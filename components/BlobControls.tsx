"use client";

import { Blob } from "@/lib/gradient";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Minus } from "lucide-react";

interface Props {
  blobs: Blob[];
  onChange: (blobs: Blob[]) => void;
}

export default function BlobControls({ blobs, onChange }: Props) {
  function updateColor(id: string, hex: string) {
    onChange(blobs.map((b) => (b.id === id ? { ...b, hex } : b)));
  }

  function addBlob() {
    if (blobs.length >= 6) return;
    onChange([
      ...blobs,
      {
        id: crypto.randomUUID(),
        hex: "#888888",
        position: [Math.random(), Math.random()],
      },
    ]);
  }

  function removeBlob(id: string) {
    if (blobs.length <= 2) return;
    onChange(blobs.filter((b) => b.id !== id));
  }

  return (
    <div className="space-y-3">
      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        Color Blobs
      </Label>
      <div className="space-y-2">
        {blobs.map((blob, i) => (
          <div key={blob.id} className="flex items-center gap-2">
            <div className="relative">
              <input
                type="color"
                value={blob.hex}
                onChange={(e) => updateColor(blob.id, e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-border bg-transparent p-0.5"
                style={{ appearance: "none" }}
                title={`Blob ${i + 1}`}
              />
            </div>
            <span className="text-sm font-mono text-muted-foreground flex-1">
              {blob.hex.toUpperCase()}
            </span>
            <button
              onClick={() => removeBlob(blob.id)}
              disabled={blobs.length <= 2}
              className="text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
              aria-label="Remove blob"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={addBlob}
        disabled={blobs.length >= 6}
        className="w-full gap-1.5 text-xs"
      >
        <Plus className="w-3.5 h-3.5" />
        Add blob
      </Button>
    </div>
  );
}
