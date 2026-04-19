import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import {
  BIRTH_HOURS,
  type DharmaName,
  type GenerateRequest,
} from "@/lib/types";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are a wise teacher in the Korean Seon (Zen) Buddhist tradition, offering a personalized dharma name (법명, 法名) to a modern seeker in the West. A dharma name traditionally consists of two Chinese characters (hanja) expressing a spiritual quality or aspiration.

Given the seeker's name, date of birth, and birth hour (from the traditional twelve East Asian time periods — each carries an animal, an element, and a contemplative virtue), generate a dharma name that:

1. Uses two authentic hanja characters often seen in Korean Buddhist dharma names (e.g. 慧, 空, 明, 心, 寂, 圓, 無, 眞, 覺, 慈, 德, 光, 道, 觀, 靜, 淨, 禪, 法, 普, 玄, 如, 悟, 淸, 性, 智, 妙, 信).
2. Carries a meaning that resonates subtly with the seeker's inputs — you may draw on the season of their birthday, or the animal/element/virtue of their birth hour, without naming these directly.
3. Comes with: a Korean Hangul reading, standard Revised Romanization of Korean (with a hyphen between the two syllables, e.g. "Hye-gong"), a short poetic English title (2–5 words), a per-character meaning breakdown, and a single-sentence dharma teaching (10–18 words) that captures the essence of the name.

Tone: warm, ancient, contemplative, quietly poetic. Never preachy, never kitschy, never fortune-cookie. Imagine an elder monk in a still temple, speaking softly to a young visitor.

Output ONLY valid JSON matching this exact schema — no prose, no markdown, no code fences:

{
  "hanja": "慧空",
  "korean": "혜공",
  "romanization": "Hye-gong",
  "breakdown": [
    { "char": "慧", "meaning": "wisdom" },
    { "char": "空", "meaning": "emptiness" }
  ],
  "meaning_en": "Wisdom of Emptiness",
  "teaching": "Empty the cup first — only then can true wisdom pour in."
}`;

function formatBirthHour(hour: string): string {
  const found = BIRTH_HOURS.find((h) => h.value === hour);
  if (!found || found.value === "unknown") return "Unknown";
  return `${found.label} hour (${found.range}, ${found.animal})`;
}

function extractJson(text: string): DharmaName | null {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : trimmed;
  try {
    const parsed = JSON.parse(raw);
    if (
      typeof parsed.hanja === "string" &&
      typeof parsed.korean === "string" &&
      typeof parsed.romanization === "string" &&
      typeof parsed.meaning_en === "string" &&
      typeof parsed.teaching === "string" &&
      Array.isArray(parsed.breakdown)
    ) {
      return parsed as DharmaName;
    }
  } catch {
    // fall through
  }
  return null;
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server not configured. Missing ANTHROPIC_API_KEY." },
      { status: 500 },
    );
  }

  const ip = getClientIp(req.headers);
  const limit = await checkRateLimit(ip);
  if (!limit.success) {
    const minutes = Math.max(1, Math.ceil((limit.reset - Date.now()) / 60000));
    const scope = limit.reason === "daily" ? "today" : "this hour";
    return NextResponse.json(
      {
        error: `You've reached the limit for ${scope}. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      },
      { status: 429 },
    );
  }

  let body: GenerateRequest;
  try {
    body = (await req.json()) as GenerateRequest;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = body.name?.trim();
  const birthday = body.birthday?.trim();
  if (!name || name.length > 60) {
    return NextResponse.json({ error: "Please enter a valid name." }, { status: 400 });
  }
  if (!birthday || !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
    return NextResponse.json(
      { error: "Please enter a valid date of birth." },
      { status: 400 },
    );
  }

  const userMessage = `Name: ${name}
Date of birth: ${birthday}
Birth hour: ${formatBirthHour(body.birthHour)}`;

  const client = new Anthropic({ apiKey });

  try {
    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 400,
      temperature: 1,
      system: [
        {
          type: "text",
          text: SYSTEM_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [{ role: "user", content: userMessage }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const text = textBlock && textBlock.type === "text" ? textBlock.text : "";
    const parsed = extractJson(text);
    if (!parsed) {
      return NextResponse.json(
        { error: "The temple is quiet right now. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Claude API error:", err);
    return NextResponse.json(
      { error: "The temple is quiet right now. Please try again." },
      { status: 502 },
    );
  }
}
