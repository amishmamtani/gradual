import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import palettes from "@/data/palettes.json";

const client = new Anthropic();

export interface PaletteSuggestion {
  name: string;
  colors: string[];
  vibe: string;
}

export async function POST(req: NextRequest) {
  const { inputColor, count = 4 } = await req.json();

  if (!inputColor || !/^#[0-9a-fA-F]{6}$/.test(inputColor)) {
    return NextResponse.json({ error: "Invalid hex color" }, { status: 400 });
  }

  const examplesText = palettes
    .map((p) => `- ${p.colors.join(", ")}`)
    .join("\n");

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `You are a color palette designer specializing in grainy mesh gradients for modern product design.

Here are examples of color combinations the user likes (these are their aesthetic references):
${examplesText}

Given the input color ${inputColor}, suggest ${count} palette combinations that complement it.
Each palette should have 3–5 hex color values total (including the input color if it fits).
The palettes should feel like the gradient examples above — muted, earthy, or rich — not neon or garish.

Return ONLY valid JSON, no explanation:
[
  { "name": "Short evocative name", "colors": ["#hex", "#hex", "#hex"], "vibe": "one word" }
]`,
      },
    ],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";

  // Extract JSON from response (handle potential markdown code fences)
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    return NextResponse.json({ error: "Invalid response from AI" }, { status: 500 });
  }

  const suggestions: PaletteSuggestion[] = JSON.parse(jsonMatch[0]);
  return NextResponse.json({ suggestions });
}
