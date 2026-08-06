// Vercel Node.js serverless function — POST /api/photograph
// Live jewellery product-photograph refinement via Google Gemini 2.5 Flash Image (Nano Banana Pro).
// Env: GEMINI_API_KEY must be set in Vercel project settings.

/// <reference types="node" />

import type { VercelRequest, VercelResponse } from "@vercel/node";

export const config = {
  maxDuration: 60,
};

type Finish = "clean" | "editorial" | "hero";

const BASE_INSTRUCTION = `You are a fine-jewellery product photographer refining an input photograph.

TREAT THE INPUT AS THE GROUND TRUTH FOR THE PIECE. You must preserve, unchanged:
- Metal colour, tone and texture (yellow gold, white gold, rose gold, platinum, silver — do not shift colour).
- Every stone: count, position, cut, colour and relative size. Do not add, remove, reshape or restyle stones.
- Setting style (prong count, bezel, halo geometry, pavé placement) and the overall silhouette of the piece.
- Distinctive marks and design details visible in the input.

WHAT YOU MAY CHANGE:
- Remove simple stands, fingers, hands, wax supports, dust, lint, background clutter, tabletop textures.
- Refine lighting and reflections so the piece reads cleanly, without inventing structure.
- Replace the background with a clean professional presentation as specified by the finish.
- Sharpen focus, correct minor colour cast from the phone camera.

DO NOT:
- Fabricate hidden details behind a finger, hand, holder or support. If a support obscures a meaningful portion of the piece, refuse and return an error message asking for a clearer photograph.
- Add any logos, watermarks, UI, badges, labels or text inside the pixels of the output image.
- Change the aspect ratio: preserve the original composition or crop to a clean square only if the piece remains fully in frame.

OUTPUT: a single high-fidelity refined photograph of the same jewellery piece, ready to be used as a catalogue image.`;

const FINISH_INSTRUCTIONS: Record<Finish, string> = {
  clean:
    "Clean Catalogue: pure #FFFFFF seamless background, soft even studio lighting, colour-accurate, no shadows behind the piece beyond a faint contact shadow. E-commerce catalogue standard.",
  editorial:
    "Luxury Editorial: warm ivory / champagne backdrop (#F4F0E6 to #E9E3D8 range), gentle directional lighting with soft falloff, subtle warm reflections, understated luxury magazine feel.",
  hero:
    "Dark Hero: near-black background (#090909 to #11110F), dramatic high-jewellery key lighting, crisp specular highlights on facets, refined shadows, hero product photography for a flagship page.",
};

const rateLimits = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 3;

function checkRateLimit(ip: string): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const arr = (rateLimits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (arr.length >= MAX_PER_WINDOW) {
    const oldest = arr[0];
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000)) };
  }
  arr.push(now);
  rateLimits.set(ip, arr);
  return { ok: true };
}

function releaseRateLimit(ip: string) {
  const arr = rateLimits.get(ip);
  if (arr && arr.length) {
    arr.pop();
    rateLimits.set(ip, arr);
  }
}

interface GeminiInlinePart {
  inline_data?: { mime_type?: string; data?: string };
  inlineData?: { mimeType?: string; data?: string };
  text?: string;
}
interface GeminiCandidate {
  content?: { parts?: GeminiInlinePart[] };
  finishReason?: string;
}
interface GeminiResponse {
  candidates?: GeminiCandidate[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
}

const ALLOWED_ORIGINS = new Set([
  "https://www.opifica.ai",
  "https://opifica.ai",
  "https://opifica-site.vercel.app",
]);

function setCors(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCors(req, res);
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "method_not_allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "server_misconfigured", message: "GEMINI_API_KEY is not set." });
    return;
  }

  const fwd = req.headers["x-forwarded-for"];
  const ip =
    (Array.isArray(fwd) ? fwd[0] : fwd?.split(",")[0])?.trim() ||
    (req.headers["x-real-ip"] as string | undefined) ||
    "anonymous";

  const rl = checkRateLimit(ip);
  if (!rl.ok) {
    res.status(429).json({
      error: "rate_limited",
      message:
        "You have used today's complimentary transformation. Continue in OPIFICA to create more product images.",
      retry_after_sec: rl.retryAfterSec,
    });
    return;
  }

  const body = req.body as {
    image_base64?: string;
    mime_type?: string;
    finish?: Finish;
  } | undefined;

  if (!body || typeof body !== "object") {
    releaseRateLimit(ip);
    res.status(400).json({ error: "invalid_body" });
    return;
  }

  const { image_base64, mime_type, finish } = body;
  if (!image_base64 || !mime_type) {
    releaseRateLimit(ip);
    res.status(400).json({ error: "missing_image" });
    return;
  }

  const allowedMime = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedMime.includes(mime_type)) {
    releaseRateLimit(ip);
    res.status(400).json({
      error: "unsupported_mime",
      message: "Please upload a JPG, PNG or WebP image.",
    });
    return;
  }

  if (image_base64.length > 16 * 1024 * 1024) {
    releaseRateLimit(ip);
    res.status(413).json({ error: "too_large", message: "Image must be under 12 MB." });
    return;
  }

  const finishKey: Finish = finish && finish in FINISH_INSTRUCTIONS ? finish : "clean";
  const prompt = `${BASE_INSTRUCTION}\n\nFINISH FOR THIS JOB:\n${FINISH_INSTRUCTIONS[finishKey]}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${apiKey}`;

  const upstreamBody = {
    contents: [
      {
        role: "user",
        parts: [
          { text: prompt },
          { inline_data: { mime_type, data: image_base64 } },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["IMAGE"],
      temperature: 0.15,
    },
  };

  let resp: Response;
  try {
    resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(upstreamBody),
    });
  } catch (err) {
    releaseRateLimit(ip);
    res.status(502).json({ error: "upstream_unreachable", message: (err as Error).message });
    return;
  }

  const text = await resp.text();
  let data: GeminiResponse;
  try {
    data = JSON.parse(text) as GeminiResponse;
  } catch {
    releaseRateLimit(ip);
    res.status(502).json({ error: "upstream_invalid_response", message: text.slice(0, 300) });
    return;
  }

  if (!resp.ok) {
    releaseRateLimit(ip);
    res.status(resp.status).json({
      error: "upstream_error",
      status: resp.status,
      message: data.error?.message || `Upstream returned ${resp.status}`,
    });
    return;
  }

  if (data.promptFeedback?.blockReason) {
    releaseRateLimit(ip);
    res.status(422).json({
      error: "blocked",
      message:
        "The image could not be processed. Please try a clearer photograph of a single jewellery piece.",
      reason: data.promptFeedback.blockReason,
    });
    return;
  }

  const parts = data.candidates?.[0]?.content?.parts || [];
  const imagePart = parts.find(
    (p) => p.inline_data?.data || p.inlineData?.data,
  );
  const imageData = imagePart?.inline_data?.data || imagePart?.inlineData?.data;
  const outMime =
    imagePart?.inline_data?.mime_type ||
    imagePart?.inlineData?.mimeType ||
    "image/png";

  if (!imageData) {
    releaseRateLimit(ip);
    res.status(502).json({
      error: "no_image_returned",
      message:
        "We could not produce a result from this photograph. Please try a clearer, sharper photograph with the complete piece visible.",
      finish_reason: data.candidates?.[0]?.finishReason || "unknown",
    });
    return;
  }

  res.status(200).json({
    ok: true,
    image_base64: imageData,
    mime_type: outMime,
    finish: finishKey,
  });
}
