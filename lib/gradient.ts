export interface Blob {
  id: string;
  hex: string;
  position: [number, number];
}

export type GradientMode = 'blobs' | 'liquid' | 'lightleak' | 'chromatic';

export interface GradientState {
  blobs: Blob[];
  softness: number;
  grain: number;
  mode: GradientMode;
}

export function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

export function rgb01ToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => Math.round(v * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function randomBlobs(count: number, existingHexes: string[] = []): Blob[] {
  // Spread positions evenly with some randomness
  return Array.from({ length: count }, (_, i) => ({
    id: crypto.randomUUID(),
    hex: existingHexes[i] ?? "#888888",
    position: [Math.random(), Math.random()] as [number, number],
  }));
}

export function shufflePositions(blobs: Blob[]): Blob[] {
  return blobs.map((b) => ({
    ...b,
    position: [Math.random(), Math.random()] as [number, number],
  }));
}

export const DEFAULT_STATE: GradientState = {
  blobs: [
    { id: "1", hex: "#1B4D3E", position: [0.1, 0.15] },
    { id: "2", hex: "#4A7A3A", position: [0.8, 0.2] },
    { id: "3", hex: "#C8D67A", position: [0.5, 0.6] },
    { id: "4", hex: "#E8C89A", position: [0.85, 0.85] },
  ],
  softness: 3.5,
  grain: 0.06,
  mode: 'blobs',
};
