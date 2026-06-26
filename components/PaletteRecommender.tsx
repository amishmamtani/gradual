"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import PaletteCard from "./PaletteCard";
import ColorPickerPopover from "./ColorPickerPopover";
import type { PaletteSuggestion } from "@/app/api/recommend/route";
import { Loader2, Sparkles } from "lucide-react";

interface Props {
  onApply: (colors: string[]) => void;
}

function HexInput({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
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

export default function PaletteRecommender({ onApply }: Props) {
  const [inputColor, setInputColor] = useState("#6A4ACA");
  const [suggestions, setSuggestions] = useState<PaletteSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function suggest() {
    if (!/^#[0-9a-fA-F]{6}$/.test(inputColor)) return;
    setLoading(true);
    setError(null);
    setSuggestions([]);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputColor, count: 4 }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSuggestions(data.suggestions);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <Label className="text-[11px] font-medium text-zinc-400">
        Suggest palettes
      </Label>

      <div className="flex items-center gap-2">
        <ColorPickerPopover hex={inputColor} onChange={setInputColor} />
        <HexInput value={inputColor} onChange={setInputColor} />
      </div>

      <Button
        onClick={suggest}
        disabled={loading}
        size="sm"
        className="w-full gap-1.5 text-[11px]"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
        {loading ? "Thinking…" : "Suggest palettes"}
      </Button>

      {error && <p className="text-[11px] text-destructive">{error}</p>}

      {suggestions.length > 0 && (
        <div className="space-y-2">
          {suggestions.map((p, i) => (
            <PaletteCard key={i} palette={p} onApply={onApply} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
