// Vercel Node.js serverless function — POST /api/photograph
//
// PARITY HOTFIX (clean_catalog_v1): this endpoint no longer runs its own
// image-generation prompt. It is a thin, rate-limited gateway to the canonical
// OPIFICA Studio pipeline (canary-api). The browser uploads the original
// photograph directly to the Studio service (POST /api/upload) and then calls
// this endpoint with the returned source asset id. This function:
//
//   1. Enforces the public-demo rate limit (separate from app allowances).
//   2. Verifies the uploaded source asset exists and is PNG or JPEG.
//   3. Calls the Studio's canonical POST /api/finish (Clean Catalog pipeline:
//      preservation-constrained plate -> deterministic composition ->
//      validation -> internal retries from the ORIGINAL source).
//   4. Retries ONCE more from the original uploaded asset on a hard failure.
//      It never retries from a failed generated output.
//   5. Returns an honest failure whenever the pipeline reverted to the source
//      or the final result did not pass preservation validation.
//
// No prompts, model ids or provider API keys live in this file. All provider
// credentials remain server-side inside the Studio service.

/// <reference types="node" />

import type { VercelRequest, VercelResponse } from "@vercel/node";

export const config = {
  maxDuration: 300,
};

const STUDIO_API_BASE = process.env.STUDIO_API_BASE || "https://canary-api.fly.dev";

/** Canonical pipeline/config identifier reported to the client. */
const PIPELINE_VERSIONS: Record<string, string> = {
  clean_catalog: "clean_catalog_v1",
  luxury_editorial: "luxury_editorial_v1",
  high_jewelry_hero: "high_jewelry_hero_v1",
};

type Finish = "clean" | "editorial" | "hero";

/** Website finish keys -> canonical Studio preset keys. */
const FINISH_TO_PRESET: Record<Finish, string> = {
  clean: "clean_catalog",
  editorial: "luxury_editorial",
  hero: "high_jewelry_hero",
};

const PRESERVATION_FAILURE_MESSAGE =
  "We could not produce a result that preserves every detail of your jewellery. " +
  "Please try a clearer, sharper photograph with the complete piece visible. " +
  "No altered result has been published.";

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

interface FinishValidation {
  valid?: boolean;
  reasons?: string[];
  [k: string]: unknown;
}

interface FinishResponse {
  id?: string;
  url?: string;
  preset?: string;
  preset_name?: string;
  accuracy_mode?: string;
  aspect_ratio?: string;
  validation?: FinishValidation;
  attempts?: unknown[];
  reverted?: boolean;
  method?: string;
  detail?: string;
}

/** Check the source asset exists on the Studio service and is PNG/JPEG. */
async function verifySourceAsset(
  sourceId: string,
): Promise<{ ok: true; mime: string } | { ok: false; status: number; error: string; message: string }> {
  let resp: Response;
  try {
    resp = await fetch(`${STUDIO_API_BASE}/api/assets/${sourceId}`, { method: "GET" });
  } catch {
    return {
      ok: false,
      status: 502,
      error: "studio_unreachable",
      message: "The photograph service is temporarily unavailable. Please try again shortly.",
    };
  }
  // Read headers only; discard the body without downloading it.
  try {
    await resp.body?.cancel();
  } catch {
    /* ignore */
  }
  if (!resp.ok) {
    return {
      ok: false,
      status: 400,
      error: "source_not_found",
      message: "Your uploaded photograph could not be found. Please upload it again.",
    };
  }
  const mime = (resp.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (mime !== "image/png" && mime !== "image/jpeg") {
    return {
      ok: false,
      status: 400,
      error: "unsupported_mime",
      message: "Please upload a PNG or JPEG photograph.",
    };
  }
  return { ok: true, mime };
}

/** One synchronous run of the canonical Studio finish pipeline. */
async function runFinish(
  sourceId: string,
  preset: string,
): Promise<
  | { kind: "success"; data: FinishResponse }
  | { kind: "hard_failure"; status: number; detail: string }
  | { kind: "unreachable"; detail: string }
> {
  let resp: Response;
  try {
    resp = await fetch(`${STUDIO_API_BASE}/api/finish`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Visitor-Id": "opifica-website-demo" },
      body: JSON.stringify({
        source_id: sourceId,
        preset,
        accuracy_mode: "strict",
        aspect_ratio: "auto",
      }),
    });
  } catch (err) {
    return { kind: "unreachable", detail: (err as Error).message };
  }

  const text = await resp.text();
  let data: FinishResponse;
  try {
    data = JSON.parse(text) as FinishResponse;
  } catch {
    return { kind: "hard_failure", status: 502, detail: text.slice(0, 300) };
  }

  if (!resp.ok) {
    return { kind: "hard_failure", status: resp.status, detail: data.detail || `Studio returned ${resp.status}` };
  }
  if (!data.id) {
    return { kind: "hard_failure", status: 502, detail: "Studio response missing result asset id" };
  }
  return { kind: "success", data };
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

  const fwd = req.headers["x-forwarded-for"];
  const ip =
    (Array.isArray(fwd) ? fwd[0] : fwd?.split(",")[0])?.trim() ||
    (req.headers["x-real-ip"] as string | undefined) ||
    "anonymous";

  const body = req.body as { source_id?: string; finish?: Finish } | undefined;
  if (!body || typeof body !== "object" || typeof body.source_id !== "string") {
    res.status(400).json({ error: "invalid_body", message: "Expected { source_id, finish }." });
    return;
  }

  const sourceId = body.source_id.trim();
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(sourceId)) {
    res.status(400).json({ error: "invalid_source_id" });
    return;
  }

  const finishKey: Finish =
    body.finish && body.finish in FINISH_TO_PRESET ? body.finish : "clean";
  const preset = FINISH_TO_PRESET[finishKey];

  // Public-demo rate limit — intentionally separate from authenticated app allowances.
  const rl = checkRateLimit(ip);
  if (!rl.ok) {
    res.status(429).json({
      error: "rate_limited",
      message:
        "You have used today's complimentary transformations. Continue in OPIFICA to create more product images.",
      retry_after_sec: rl.retryAfterSec,
    });
    return;
  }

  // Verify the source asset exists and is PNG or JPEG before spending a run.
  const src = await verifySourceAsset(sourceId);
  if (!src.ok) {
    releaseRateLimit(ip);
    res.status(src.status).json({ error: src.error, message: src.message });
    return;
  }

  // Attempt 1: canonical pipeline (which itself retries internally from the
  // original source). On a hard failure, retry ONCE more — again from the
  // original uploaded asset, never from a failed output.
  let result = await runFinish(sourceId, preset);
  if (result.kind === "hard_failure") {
    result = await runFinish(sourceId, preset);
  }

  if (result.kind === "unreachable") {
    releaseRateLimit(ip);
    res.status(502).json({
      error: "studio_unreachable",
      message: "The photograph service is temporarily unavailable. Please try again shortly.",
    });
    return;
  }

  if (result.kind === "hard_failure") {
    res.status(422).json({
      error: "generation_failed",
      message: PRESERVATION_FAILURE_MESSAGE,
      detail: result.detail,
    });
    return;
  }

  const data = result.data;

  // Honest failure semantics: a reverted result (source returned as output) or
  // a result that failed preservation validation is NEVER presented as success.
  if (data.reverted === true) {
    res.status(422).json({
      error: "preservation_failed",
      message: PRESERVATION_FAILURE_MESSAGE,
      reasons: data.validation?.reasons || [],
    });
    return;
  }
  if (data.validation && data.validation.valid === false) {
    res.status(422).json({
      error: "preservation_failed",
      message: PRESERVATION_FAILURE_MESSAGE,
      reasons: data.validation.reasons || [],
    });
    return;
  }

  res.status(200).json({
    ok: true,
    result_asset_id: data.id,
    result_url: `${STUDIO_API_BASE}/api/assets/${data.id}`,
    mime_type: "image/png",
    finish: finishKey,
    preset: data.preset,
    pipeline_version: PIPELINE_VERSIONS[data.preset || preset] || `${preset}_v1`,
    method: data.method || null,
    validation_status: data.validation?.valid === true ? "passed" : "indeterminate",
    attempts: Array.isArray(data.attempts) ? data.attempts.length : null,
  });
}
