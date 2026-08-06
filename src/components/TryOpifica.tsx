import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { track } from "../lib/analytics";
import { APP_URL } from "../lib/config";

type Finish = "clean" | "editorial" | "hero";
type Stage = "upload" | "processing" | "result" | "error";

interface FinishOption {
  id: Finish;
  name: string;
  oneLine: string;
  thumb: string;
}

const FINISHES: FinishOption[] = [
  {
    id: "clean",
    name: "Clean Catalogue",
    oneLine: "Bright, neutral and colour-accurate for e-commerce and catalogues.",
    thumb: "./demo/finish-clean.webp",
  },
  {
    id: "editorial",
    name: "Luxury Editorial",
    oneLine: "Warm, refined lighting with an understated luxury finish.",
    thumb: "./demo/finish-editorial.webp",
  },
  {
    id: "hero",
    name: "Dark Hero",
    oneLine: "A dramatic high-jewellery presentation on a dark background.",
    thumb: "./demo/finish-hero.webp",
  },
];

const MAX_BYTES = 9 * 1024 * 1024; // Studio pipeline upload limit
const HARD_MIN_LONG_EDGE = 400; // Reject only genuinely unusable thumbnails
const SOFT_MIN_LONG_EDGE = 1200; // Below this we warn but still accept
const ACCEPT = "image/jpeg,image/png,.jpg,.jpeg,.png";

// Canonical OPIFICA Studio image-processing service. The original photograph
// is uploaded here directly (full resolution), then the site's /api/photograph
// gateway runs the same Clean Catalog pipeline the Studio app uses.
const STUDIO_API_BASE =
  (import.meta.env.VITE_STUDIO_API_BASE as string | undefined) ?? "https://canary-api.fly.dev";

const PROCESSING_STAGES = [
  "Preparing your photograph",
  "Identifying the jewellery",
  "Isolating the complete piece",
  "Refining the lighting",
  "Composing the product",
  "Checking product fidelity",
  "Preparing your result",
];

interface Uploaded {
  blob: Blob;
  dataUrl: string;
  base64: string;
  mimeType: string;
  filename: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export function TryOpifica() {
  const [stage, setStage] = useState<Stage>("upload");
  const [uploaded, setUploaded] = useState<Uploaded | null>(null);
  const [finish, setFinish] = useState<Finish>("clean");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [processStep, setProcessStep] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultLabel, setResultLabel] = useState<Finish>("clean");
  const [isExample, setIsExample] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [sliderX, setSliderX] = useState(50);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [acceptedTerms] = useState(true); // Terms accepted globally in the site; no separate checkbox in the demo.

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const stageTimerRef = useRef<number | null>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const headingId = useId();

  useEffect(() => {
    track("demo_viewed");
  }, []);

  // Cleanup timers/abort on unmount
  useEffect(() => {
    return () => {
      if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const announce = useCallback((msg: string) => {
    if (liveRef.current) liveRef.current.textContent = msg;
  }, []);

  const validateAndLoad = useCallback(
    async (file: File): Promise<void> => {
      setValidationError(null);
      const name = file.name || "photograph";
      const type = file.type;

      if (file.size > MAX_BYTES) {
        setValidationError("This image is larger than 9 MB. Please choose a smaller file.");
        track("upload_failed", { reason: "too_large" });
        return;
      }

      const blob: Blob = file;
      const mimeType: string = type || "image/jpeg";

      const isJpegOrPng = type
        ? /^image\/(jpeg|png)$/.test(type)
        : /\.(jpe?g|png)$/i.test(name);
      if (!isJpegOrPng) {
        setValidationError("Please upload a PNG or JPEG photograph.");
        track("upload_failed", { reason: "unsupported_type" });
        return;
      }

      // Decode dimensions
      const dataUrl = await blobToDataURL(blob);
      const dims = await getImageDimensions(dataUrl);
      if (!dims) {
        setValidationError("This file does not appear to be a valid image.");
        track("upload_failed", { reason: "decode_failed" });
        return;
      }
      const longEdge = Math.max(dims.width, dims.height);
      if (longEdge < HARD_MIN_LONG_EDGE) {
        setValidationError(
          `This image is very small (${dims.width}×${dims.height}). Please upload a photograph at least 400 px on the longest edge.`,
        );
        track("upload_failed", { reason: "too_small" });
        return;
      }
      if (longEdge < SOFT_MIN_LONG_EDGE) {
        // Soft warning — accept and continue; results may be less crisp on small inputs.
        announce(
          `Small photograph accepted (${dims.width}×${dims.height}). For sharper results, upload at least 1200 px on the longest edge.`,
        );
      }

      const base64 = dataUrl.split(",")[1] || "";
      setUploaded({
        blob,
        dataUrl,
        base64,
        mimeType,
        filename: name,
        width: dims.width,
        height: dims.height,
        sizeBytes: blob.size,
      });
      setIsExample(false);
      track("upload_validated", {
        width: dims.width,
        height: dims.height,
        mime: mimeType,
        bytes: blob.size,
      });
      announce("Photograph accepted. Choose a finish and continue.");
    },
    [announce],
  );

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      track("upload_started");
      void validateAndLoad(f);
      // Allow re-uploading the same file
      e.target.value = "";
    },
    [validateAndLoad],
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragActive(false);
      const f = e.dataTransfer.files?.[0];
      if (!f) return;
      track("upload_started");
      void validateAndLoad(f);
    },
    [validateAndLoad],
  );

  const loadExample = useCallback(async () => {
    track("example_selected");
    setValidationError(null);
    // Fetch the example source and preload the cached result
    const [beforeResp, afterResp] = await Promise.all([
      fetch("./demo/example-before-square.webp"),
      fetch("./demo/example-after.webp"),
    ]);
    if (!beforeResp.ok || !afterResp.ok) {
      setValidationError("The sample transformation could not be loaded right now.");
      return;
    }
    const beforeBlob = await beforeResp.blob();
    const dataUrl = await blobToDataURL(beforeBlob);
    const dims = await getImageDimensions(dataUrl);
    setUploaded({
      blob: beforeBlob,
      dataUrl,
      base64: dataUrl.split(",")[1] || "",
      mimeType: beforeBlob.type || "image/webp",
      filename: "sample-transformation.webp",
      width: dims?.width ?? 1400,
      height: dims?.height ?? 1400,
      sizeBytes: beforeBlob.size,
    });
    setIsExample(true);
    setFinish("clean");
    announce("Sample photograph loaded. Continue to see the sample transformation.");
  }, [announce]);

  const clearUpload = useCallback(() => {
    setUploaded(null);
    setIsExample(false);
    setValidationError(null);
  }, []);

  const startProcessing = useCallback(async () => {
    if (!uploaded) return;
    setStage("processing");
    setProcessStep(0);
    setErrorMessage(null);
    track("generation_started", { finish, isExample });

    // The canonical Studio pipeline (plate → composition → validation → retries)
    // takes noticeably longer than a single model call, so pace real jobs slower.
    const stepInterval = reduced ? 400 : isExample ? 900 : 2600;
    let currentStep = 0;
    const advance = () => {
      currentStep += 1;
      if (currentStep < PROCESSING_STAGES.length - 1) {
        setProcessStep(currentStep);
        stageTimerRef.current = window.setTimeout(advance, stepInterval);
      }
    };
    stageTimerRef.current = window.setTimeout(advance, stepInterval);

    if (isExample) {
      // Cached example — animate the stages, then reveal the pre-generated result.
      const totalDelay = PROCESSING_STAGES.length * stepInterval;
      window.setTimeout(() => {
        if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
        setProcessStep(PROCESSING_STAGES.length - 1);
        setResultUrl("./demo/example-after.webp");
        setResultLabel("clean");
        setStage("result");
        setSliderX(50);
        track("generation_completed", { finish: "clean", isExample: true });
        announce("Sample transformation ready.");
      }, totalDelay);
      return;
    }

    abortRef.current = new AbortController();
    try {
      // STEP A — upload the ORIGINAL photograph (full resolution, no client-side
      // re-encoding) directly to the canonical Studio service.
      const form = new FormData();
      form.append("file", uploaded.blob, uploaded.filename || "photograph.jpg");
      form.append("kind", "upload");
      const upResp = await fetch(`${STUDIO_API_BASE}/api/upload`, {
        method: "POST",
        body: form,
        signal: abortRef.current.signal,
      });
      const upData = (await upResp.json().catch(() => ({}))) as { id?: string; detail?: string };
      if (!upResp.ok || !upData.id) {
        if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
        setErrorMessage(
          "Your photograph could not be uploaded. Please check your connection and try again.",
        );
        setStage("error");
        track("generation_failed", { finish, step: "upload", status: upResp.status });
        announce("Upload failed. See the message below.");
        return;
      }

      // STEP B — run the canonical Studio pipeline via the site's rate-limited
      // gateway. This is the same Clean Catalog system the OPIFICA app uses.
      const resp = await fetch(`${import.meta.env.VITE_API_BASE ?? ""}/api/photograph`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          source_id: upData.id,
          finish,
        }),
      });

      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        result_url?: string;
        mime_type?: string;
        pipeline_version?: string;
        error?: string;
        message?: string;
      };

      if (!resp.ok || !data.ok || !data.result_url) {
        if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
        const msg =
          data.message ||
          "We could not produce a result from this photograph. Please try a clearer, sharper photograph with the complete piece visible. No altered result has been published.";
        setErrorMessage(msg);
        setStage("error");
        track("generation_failed", { finish, status: resp.status, error: data.error || "unknown" });
        announce("Generation failed. See the message below.");
        return;
      }

      // STEP C — fully load the finished asset BEFORE revealing the result.
      // If delivery fails, retry once, then report an honest delivery error.
      let outUrl = await preloadImage(data.result_url);
      if (!outUrl) outUrl = await preloadImage(data.result_url);
      if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
      if (!outUrl) {
        setErrorMessage(
          "Your photograph was processed, but the finished image could not be delivered to your browser. Please try again.",
        );
        setStage("error");
        track("generation_failed", { finish, step: "delivery" });
        announce("Delivery failed. See the message below.");
        return;
      }

      setResultUrl(outUrl);
      setResultLabel(finish);
      setProcessStep(PROCESSING_STAGES.length - 1);
      setStage("result");
      setSliderX(50);
      track("generation_completed", { finish, isExample: false });
      announce("Your result is ready.");
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setStage("upload");
        announce("Generation cancelled.");
        return;
      }
      setErrorMessage(
        "We could not reach the photograph service. Please check your connection and try again.",
      );
      setStage("error");
      track("generation_failed", { finish, error: (err as Error).message });
    }
  }, [uploaded, finish, isExample, reduced, announce]);

  const cancelProcessing = useCallback(() => {
    abortRef.current?.abort();
    if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
    setStage("upload");
  }, []);

  const tryAnother = useCallback(() => {
    track("try_another_selected");
    setResultUrl(null);
    setUploaded(null);
    setIsExample(false);
    setStage("upload");
  }, []);

  const downloadSample = useCallback(async () => {
    if (!resultUrl) return;
    track("sample_downloaded", { finish: resultLabel });
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = `opifica-${resultLabel}-sample.${resultUrl.includes(".webp") ? "webp" : "png"}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [resultUrl, resultLabel]);

  const continueToOpifica = useCallback(() => {
    track("continue_to_opifica_clicked", { finish: resultLabel });
    window.location.href = APP_URL;
  }, [resultLabel]);

  const canStart = uploaded !== null && acceptedTerms && stage === "upload" && !validationError;

  return (
    <section
      id="value"
      className="bg-ivory py-[72px] text-graphite md:py-[110px]"
      aria-labelledby={headingId}
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Editorial two-column header */}
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow accent-on-light">Try OPIFICA</p>
            <h2 id={headingId} className="text-section mt-5 max-w-[22ch] text-graphite">
              Upload your jewellery. See it{" "}
              <span className="serif-accent text-champagne">professionally photographed.</span>
            </h2>
          </div>
          <div className="md:col-span-5">
            <p className="text-graphite/80 md:text-right md:text-[15px] md:leading-relaxed">
              Turn an ordinary phone photograph into a polished, catalogue-ready product image.
              OPIFICA isolates the piece, removes simple stands and supports, refines the lighting and
              presents it against a professional background — while preserving the identity of the
              original jewellery.
            </p>
            <p className="mt-3 text-[13px] uppercase tracking-[0.14em] text-muted-graphite md:text-right">
              No studio. No specialist equipment. No retouching experience required.
            </p>
          </div>
        </div>

        {/* Screen-reader live region */}
        <div ref={liveRef} aria-live="polite" aria-atomic="true" className="sr-only" />

        <div className="mt-12 grid gap-8 md:mt-16 md:grid-cols-12">
          {/* LEFT — steps */}
          <div className="space-y-8 md:col-span-7">
            {/* STEP 1 — Upload */}
            <StepShell
              label="Step 1"
              title="Add your jewellery"
              active={stage === "upload" && !uploaded}
              done={!!uploaded}
            >
              {/* Single file input mounted at all times so both empty and uploaded states can trigger it via <label htmlFor>. */}
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                onChange={onFileChange}
                className="sr-only"
                id="opifica-upload-input"
                aria-describedby="opifica-upload-hint"
              />
              {!uploaded ? (
                <div>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={onDrop}
                    className={`relative rounded-[6px] border border-dashed ${
                      dragActive ? "border-champagne bg-paper" : "border-hair-dark bg-paper/40"
                    } px-6 py-10 text-center transition-colors md:px-10 md:py-14`}
                  >
                    <label
                      htmlFor="opifica-upload-input"
                      className="inline-block cursor-pointer text-[13px] uppercase tracking-[0.14em] text-graphite underline decoration-champagne underline-offset-4 hover:text-obsidian focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-champagne"
                    >
                      Upload your jewellery photo
                    </label>
                    <p id="opifica-upload-hint" className="mt-3 text-[12px] uppercase tracking-[0.14em] text-muted-graphite">
                      JPG · PNG — Maximum 9 MB
                    </p>
                    <p className="mt-3 text-[12px] text-muted-graphite">Drag and drop, or click to browse.</p>
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={loadExample}
                        className="text-[12px] uppercase tracking-[0.14em] text-champagne underline underline-offset-4 hover:text-obsidian focus:outline focus:outline-2 focus:outline-offset-4 focus:outline-champagne"
                      >
                        Try an example
                      </button>
                    </div>
                  </div>
                  <p className="mt-4 text-[12px] leading-relaxed text-muted-graphite">
                    For best results, use one clearly visible jewellery piece photographed in good focus.
                    Simple stands and holders can be removed automatically.
                  </p>
                  {validationError && (
                    <p role="alert" className="mt-3 text-[13px] text-obsidian">
                      {validationError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-4 md:flex-row md:items-start">
                  <div className="w-full md:w-48">
                    <img
                      src={uploaded.dataUrl}
                      alt="Uploaded jewellery preview"
                      className="block h-40 w-full rounded-[4px] border border-hair-dark object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2 text-[13px] text-muted-graphite">
                    <p className="text-graphite">
                      <span className="font-medium">{uploaded.filename}</span>
                    </p>
                    <p>
                      {uploaded.width} × {uploaded.height} · {(uploaded.sizeBytes / (1024 * 1024)).toFixed(1)} MB
                    </p>
                    {isExample && (
                      <p className="inline-block rounded-full bg-champagne/15 px-3 py-0.5 text-[11px] uppercase tracking-[0.14em] text-champagne">
                        Sample transformation
                      </p>
                    )}
                    <p className="text-[12px] text-champagne">Photograph accepted.</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <label
                        htmlFor="opifica-upload-input"
                        className="cursor-pointer text-[12px] uppercase tracking-[0.14em] underline underline-offset-4 hover:text-obsidian"
                      >
                        Replace photo
                      </label>
                      <button
                        type="button"
                        onClick={clearUpload}
                        className="text-[12px] uppercase tracking-[0.14em] underline underline-offset-4 hover:text-obsidian"
                      >
                        Remove photo
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </StepShell>

            {/* STEP 2 — Finish */}
            <StepShell
              label="Step 2"
              title="Choose your finish"
              active={stage === "upload" && !!uploaded}
              done={stage !== "upload"}
            >
              <p className="mb-4 text-[13px] text-muted-graphite">
                Choose how you would like the same piece to be professionally presented.
              </p>
              <fieldset className="grid gap-3 sm:grid-cols-3">
                <legend className="sr-only">Finish</legend>
                {FINISHES.map((f) => {
                  const selected = finish === f.id;
                  return (
                    <label
                      key={f.id}
                      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-[4px] border transition-colors ${
                        selected
                          ? "border-champagne shadow-[0_0_0_1px_rgba(195,161,94,0.35)]"
                          : "border-hair-dark hover:border-graphite/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="finish"
                        value={f.id}
                        checked={selected}
                        onChange={() => {
                          setFinish(f.id);
                          track("finish_selected", { finish: f.id });
                        }}
                        className="sr-only"
                      />
                      <div className="aspect-[4/3] w-full bg-paper">
                        <img
                          src={f.thumb}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden
                            className={`inline-block h-2.5 w-2.5 rounded-full border ${
                              selected ? "border-champagne bg-champagne" : "border-hair-dark"
                            }`}
                          />
                          <span className="text-[13px] font-medium text-graphite">{f.name}</span>
                        </div>
                        <p className="mt-1 text-[12px] leading-snug text-muted-graphite">{f.oneLine}</p>
                      </div>
                    </label>
                  );
                })}
              </fieldset>
            </StepShell>

            {/* STEP 3 — Generate CTA */}
            <div className="pt-2">
              <button
                type="button"
                disabled={!canStart}
                onClick={startProcessing}
                className={`inline-flex items-center gap-3 rounded-full px-6 py-3 text-[13px] uppercase tracking-[0.14em] transition-colors ${
                  canStart
                    ? "bg-obsidian text-ivory hover:bg-graphite"
                    : "cursor-not-allowed bg-graphite/20 text-muted-graphite"
                }`}
              >
                Create my product photograph
                <span aria-hidden>→</span>
              </button>
              <p className="mt-3 text-[12px] text-muted-graphite">
                Your photograph is processed by the same OPIFICA Studio pipeline used in the app.
                Results shown here are refined by AI — always confirm final imagery in OPIFICA Studio.
              </p>
            </div>
          </div>

          {/* RIGHT — live viewport */}
          <div className="md:col-span-5">
            <div className="sticky top-24">
              <div className="relative aspect-square overflow-hidden rounded-[6px] border border-hair-dark bg-paper">
                <AnimatePresence mode="wait">
                  {stage === "upload" && (
                    <motion.div
                      key="upload-view"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.35 }}
                      className="flex h-full w-full items-center justify-center"
                    >
                      {uploaded ? (
                        <img
                          src={uploaded.dataUrl}
                          alt="Your uploaded photograph"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="text-center text-muted-graphite">
                          <p className="text-[13px] uppercase tracking-[0.14em]">Your preview</p>
                          <p className="mt-2 text-[12px]">Upload a photo to see it here.</p>
                        </div>
                      )}
                    </motion.div>
                  )}
                  {stage === "processing" && (
                    <motion.div
                      key="processing-view"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.35 }}
                      className="relative flex h-full w-full items-center justify-center"
                    >
                      {uploaded && (
                        <img
                          src={uploaded.dataUrl}
                          alt=""
                          aria-hidden
                          className="h-full w-full object-contain opacity-40"
                        />
                      )}
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-paper/50 px-6 text-center backdrop-blur-sm">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-muted-graphite">
                          Preparing your photograph
                        </p>
                        <p className="mt-3 text-[15px] text-graphite" aria-live="polite">
                          {PROCESSING_STAGES[processStep] || PROCESSING_STAGES[0]}
                        </p>
                        <div className="mt-4 flex items-center gap-1.5">
                          {PROCESSING_STAGES.map((_, i) => (
                            <span
                              key={i}
                              className={`h-1 w-6 rounded-full ${
                                i <= processStep ? "bg-champagne" : "bg-hair-dark"
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={cancelProcessing}
                          className="mt-6 text-[12px] uppercase tracking-[0.14em] text-muted-graphite underline underline-offset-4 hover:text-obsidian"
                        >
                          Cancel
                        </button>
                      </div>
                    </motion.div>
                  )}
                  {stage === "result" && resultUrl && uploaded && (
                    <motion.div
                      key="result-view"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.5 }}
                      className="relative h-full w-full"
                    >
                      <BeforeAfter
                        beforeSrc={uploaded.dataUrl}
                        afterSrc={resultUrl}
                        sliderX={sliderX}
                        onSliderChange={(x) => {
                          setSliderX(x);
                          track("comparison_used");
                        }}
                        finishLabel={FINISHES.find((f) => f.id === resultLabel)?.name || "Clean Catalogue"}
                      />
                    </motion.div>
                  )}
                  {stage === "error" && (
                    <motion.div
                      key="error-view"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.35 }}
                      className="flex h-full w-full items-center justify-center bg-paper px-6 text-center"
                    >
                      <div>
                        <p className="text-[13px] uppercase tracking-[0.14em] text-obsidian">
                          We could not confirm every jewellery detail
                        </p>
                        <p className="mt-3 text-[13px] leading-relaxed text-muted-graphite">
                          {errorMessage ||
                            "Please try a clearer, sharper photograph with the complete piece visible. No altered result has been published."}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setStage("upload");
                            setErrorMessage(null);
                          }}
                          className="mt-6 rounded-full bg-obsidian px-5 py-2 text-[12px] uppercase tracking-[0.14em] text-ivory hover:bg-graphite"
                        >
                          Try another photograph
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Result actions */}
              {stage === "result" && (
                <div className="mt-5 space-y-4">
                  <div>
                    <p className="text-[13px] uppercase tracking-[0.14em] text-champagne">
                      Your piece, professionally presented.
                    </p>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted-graphite">
                      The background, lighting and presentation have been refined while preserving the
                      identity of the original jewellery. AI-refined result — always confirm final
                      imagery in OPIFICA Studio.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={continueToOpifica}
                      className="inline-flex items-center gap-2 rounded-full bg-obsidian px-5 py-2.5 text-[12px] uppercase tracking-[0.14em] text-ivory hover:bg-graphite"
                    >
                      Continue creating with OPIFICA
                      <span aria-hidden>→</span>
                    </button>
                    <button
                      type="button"
                      onClick={downloadSample}
                      className="text-[12px] uppercase tracking-[0.14em] underline underline-offset-4 hover:text-obsidian"
                    >
                      Download sample
                    </button>
                    <button
                      type="button"
                      onClick={tryAnother}
                      className="text-[12px] uppercase tracking-[0.14em] underline underline-offset-4 hover:text-obsidian"
                    >
                      Try another photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFullscreen(true)}
                      className="text-[12px] uppercase tracking-[0.14em] underline underline-offset-4 hover:text-obsidian"
                    >
                      Zoom
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-graphite">
                    Create additional finishes, campaign images, design directions, social content and
                    short-form video from one connected workflow.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen inspection */}
      {isFullscreen && resultUrl && uploaded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen comparison"
          className="fixed inset-0 z-[80] flex flex-col bg-obsidian/95 p-4"
          onClick={() => setIsFullscreen(false)}
        >
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              className="rounded-full bg-ivory px-4 py-2 text-[12px] uppercase tracking-[0.14em] text-obsidian"
              onClick={() => setIsFullscreen(false)}
            >
              Close
            </button>
          </div>
          <div
            className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full max-w-[min(90vh,90vw)]">
              <div className="aspect-square">
                <BeforeAfter
                  beforeSrc={uploaded.dataUrl}
                  afterSrc={resultUrl}
                  sliderX={sliderX}
                  onSliderChange={setSliderX}
                  finishLabel={FINISHES.find((f) => f.id === resultLabel)?.name || ""}
                  inverse
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------- Sub-components ---------- */

function StepShell({
  label,
  title,
  active,
  done,
  children,
}: {
  label: string;
  title: string;
  active: boolean;
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`rounded-[6px] border p-6 transition-colors md:p-8 ${
        active
          ? "border-champagne/50 bg-white"
          : done
            ? "border-hair-dark bg-white/50"
            : "border-hair-dark bg-paper/30"
      }`}
    >
      <header className="mb-4">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted-graphite">
          {label}
          {done && !active && <span className="ml-2 text-champagne">— done</span>}
        </p>
        <h3 className="mt-1 text-[20px] font-medium leading-tight text-graphite">{title}</h3>
      </header>
      {children}
    </section>
  );
}

function BeforeAfter({
  beforeSrc,
  afterSrc,
  sliderX,
  onSliderChange,
  finishLabel,
  inverse = false,
}: {
  beforeSrc: string;
  afterSrc: string;
  sliderX: number;
  onSliderChange: (x: number) => void;
  finishLabel: string;
  inverse?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      onSliderChange(pct);
    },
    [onSliderChange],
  );

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      updateFromClientX(e.clientX);
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [updateFromClientX]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      onSliderChange(Math.max(0, sliderX - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      onSliderChange(Math.min(100, sliderX + 5));
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`relative h-full w-full select-none overflow-hidden ${inverse ? "bg-obsidian" : "bg-paper"}`}
      onMouseDown={(e) => {
        draggingRef.current = true;
        updateFromClientX(e.clientX);
      }}
      onTouchStart={(e) => updateFromClientX(e.touches[0].clientX)}
      onTouchMove={(e) => updateFromClientX(e.touches[0].clientX)}
    >
      {/* After (bottom layer) */}
      <img src={afterSrc} alt="OPIFICA result" className="absolute inset-0 h-full w-full object-contain" />
      {/* Before (clipped) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - sliderX}% 0 0)` }}
      >
        <img src={beforeSrc} alt="Original photograph" className="h-full w-full object-contain" />
      </div>
      {/* Labels */}
      <span
        className={`pointer-events-none absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${
          inverse ? "bg-ivory/90 text-obsidian" : "bg-obsidian/85 text-ivory"
        }`}
      >
        Original
      </span>
      <span
        className={`pointer-events-none absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${
          inverse ? "bg-champagne text-obsidian" : "bg-champagne text-obsidian"
        }`}
      >
        OPIFICA · {finishLabel}
      </span>
      {/* Slider handle */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Compare before and after"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(sliderX)}
        onKeyDown={onKeyDown}
        className="absolute top-0 h-full w-[2px] -translate-x-1/2 bg-champagne outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2"
        style={{ left: `${sliderX}%` }}
        onMouseDown={(e) => {
          e.stopPropagation();
          draggingRef.current = true;
        }}
      >
        <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-champagne bg-obsidian text-champagne">
          <span aria-hidden className="text-[10px]">‹ ›</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- utils ---------- */

async function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result as string);
    fr.onerror = () => reject(new Error("read_failed"));
    fr.readAsDataURL(blob);
  });
}

/**
 * Fully download and decode a finished asset before it is shown. Returns a
 * local object URL on success, or null if the asset could not be delivered.
 */
async function preloadImage(url: string): Promise<string | null> {
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    const objectUrl = URL.createObjectURL(blob);
    const ok = await new Promise<boolean>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = objectUrl;
    });
    if (!ok) {
      URL.revokeObjectURL(objectUrl);
      return null;
    }
    return objectUrl;
  } catch {
    return null;
  }
}

async function getImageDimensions(
  dataUrl: string,
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

/* Analytics is imported from ../lib/analytics; track is a no-op if not wired. */
