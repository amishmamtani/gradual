"use client";

import { motion } from "framer-motion";
import type { PaletteSuggestion } from "@/app/api/recommend/route";

interface Props {
  palette: PaletteSuggestion;
  onApply: (colors: string[]) => void;
  index: number;
}

export default function PaletteCard({ palette, onApply, index }: Props) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.25 }}
      whileTap={{ scale: 0.96 }}
      onClick={() => onApply(palette.colors)}
      className="w-full text-left rounded-lg overflow-hidden shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.16)] transition-shadow duration-150 group"
    >
      {/* Color swatches */}
      <div className="flex h-10">
        {palette.colors.map((hex, i) => (
          <div
            key={i}
            className="flex-1"
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>
      {/* Label */}
      <div className="px-3 py-2 flex items-center justify-between">
        <span className="text-xs font-medium">{palette.name}</span>
        <span className="text-xs text-muted-foreground">{palette.vibe}</span>
      </div>
    </motion.button>
  );
}
