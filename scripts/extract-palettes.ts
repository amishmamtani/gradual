/**
 * Run this once against your example screenshots to build data/palettes.json:
 *   npx tsx scripts/extract-palettes.ts
 *
 * Place your example images in public/examples/ before running.
 */

import * as fs from "fs";
import * as path from "path";
import { Vibrant } from "node-vibrant/node";

const EXAMPLES_DIR = path.join(process.cwd(), "public/examples");
const OUTPUT_FILE = path.join(process.cwd(), "data/palettes.json");

const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp"];

async function extractPalette(imagePath: string): Promise<string[]> {
  const palette = await Vibrant.from(imagePath).getPalette();
  const swatches = [
    palette.Vibrant,
    palette.DarkVibrant,
    palette.LightVibrant,
    palette.Muted,
    palette.DarkMuted,
    palette.LightMuted,
  ]
    .filter(Boolean)
    .map((s) => s!.hex);
  return swatches;
}

async function main() {
  if (!fs.existsSync(EXAMPLES_DIR)) {
    console.error(`Examples directory not found: ${EXAMPLES_DIR}`);
    console.error("Create public/examples/ and add your gradient screenshots there.");
    process.exit(1);
  }

  const files = fs
    .readdirSync(EXAMPLES_DIR)
    .filter((f) => IMAGE_EXTS.includes(path.extname(f).toLowerCase()));

  if (files.length === 0) {
    console.error("No images found in public/examples/");
    process.exit(1);
  }

  console.log(`Found ${files.length} image(s). Extracting palettes...`);

  const palettes: { id: string; colors: string[]; source: string }[] = [];

  for (const file of files) {
    const fullPath = path.join(EXAMPLES_DIR, file);
    try {
      const colors = await extractPalette(fullPath);
      const id = path.basename(file, path.extname(file));
      palettes.push({ id, colors, source: file });
      console.log(`  ✓ ${file} → ${colors.join(", ")}`);
    } catch (e) {
      console.warn(`  ✗ ${file}: ${e}`);
    }
  }

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(palettes, null, 2));
  console.log(`\nWrote ${palettes.length} palettes to ${OUTPUT_FILE}`);
}

main();
