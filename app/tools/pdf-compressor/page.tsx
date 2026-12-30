"use client";

import { useState, useRef, useCallback } from "react";
import { PDFDocument } from "pdf-lib";
import { useHomeFile } from "@/components/tools/useHomeFile";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Mode = "preset" | "target";
type Preset = "low" | "medium" | "high" | "custom";

const PRESETS: Record<Exclude<Preset, "custom">, { label: string; desc: string; dpi: number; quality: number }> = {
  low: { label: "Low (High Quality)", desc: "150 DPI · 85% quality", dpi: 150, quality: 0.85 },
  medium: { label: "Medium (Balanced)", desc: "110 DPI · 65% quality", dpi: 110, quality: 0.65 },
  high: { label: "High (Max Compression)", desc: "72 DPI · 45% quality", dpi: 72, quality: 0.45 },
};

const TARGET_PRESETS = [100, 200, 500] as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const guide = {
  slug: "pdf-compressor",
  steps: [
    "Choose a PDF and start with Medium for a balanced screen copy.",
    "Choose a preset or a target file size and check the resolution and JPEG quality.",
    "Select Compress PDF. Compare the file sizes, then download and inspect the pages.",
  ],
  benefit: "For scanned forms and photo-heavy pages, adjust resolution and JPEG quality together. Check fine print before sending the smaller copy.",
  questions: [
    ["Which preset should I start with?", "Try Medium for a screen copy. Low compression keeps more detail, while High prioritizes size."],
    ["Can I target 200 KB?", "Choose Target File Size and enter the limit. A large document may still exceed the target."],
    ["Will I still be able to select text?", "This compressor renders each page as an image. Keep the original for searchable text, forms and links."],
    ["Why did the file get bigger?", "A PDF made mostly of text can be smaller than rendered page images. Compare sizes before replacing anything."],
    ["How can I keep small print legible?", "Raise the DPI and JPEG quality, then inspect a detailed page at normal reading size."],
  ],
  related: ["pdf-text-extractor", "pdf-page-counter", "pdf-to-images", "pdf-splitter", "pdf-merger", "page-trim", "pdf-metadata-editor"],
} satisfies ToolGuide;

export default function PdfCompressorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<Mode>("preset");
  const [preset, setPreset] = useState<Preset>("medium");
  const [dpi, setDpi] = useState(110);
  const [quality, setQuality] = useState(65);
  const [targetKb, setTargetKb] = useState(100);
  const [grayscale, setGrayscale] = useState(false);
  const [stripMeta, setStripMeta] = useState(true);

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; size: number; pages: number } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File | undefined) => {
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a valid PDF file.");
      return;
    }
    setFile(f);
    setResult(null);
    setError(null);
    setProgress(0);
  }, []);

  useHomeFile(([file]) => handleFile(file));

  const selectPreset = (p: Exclude<Preset, "custom">) => {
    setPreset(p);
    setDpi(PRESETS[p].dpi);
    setQuality(Math.round(PRESETS[p].quality * 100));
  };

  async function buildCompressedPdf(
    pdfDocSource: Awaited<ReturnType<typeof import("pdfjs-dist")["getDocument"]>["promise"]>,
    renderDpi: number,
    jpegQuality: number,
    useGrayscale: boolean,
    removeMeta: boolean,
    onPage?: (current: number, total: number) => void
  ): Promise<Uint8Array> {
    const outPdf = await PDFDocument.create();
    const scale = renderDpi / 72;
    const total = pdfDocSource.numPages;

    for (let i = 1; i <= total; i++) {
      onPage?.(i, total);
      const page = await pdfDocSource.getPage(i);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable.");

      if (useGrayscale) {
        ctx.filter = "grayscale(100%)";
      }

      await page.render({ canvasContext: ctx, viewport, canvas }).promise;

      const dataUrl = canvas.toDataURL("image/jpeg", jpegQuality);
      const jpgBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
      const jpgImage = await outPdf.embedJpg(jpgBytes);

      const origViewport = page.getViewport({ scale: 1 });
      const newPage = outPdf.addPage([origViewport.width, origViewport.height]);
      newPage.drawImage(jpgImage, {
        x: 0,
        y: 0,
        width: origViewport.width,
        height: origViewport.height,
      });
    }

    if (removeMeta) {
      outPdf.setTitle("");
      outPdf.setAuthor("");
      outPdf.setSubject("");
      outPdf.setKeywords([]);
      outPdf.setProducer("GriffinKit");
      outPdf.setCreator("GriffinKit");
    }

    return outPdf.save({ useObjectStreams: true });
  }

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);
    setProgress(0);

    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

      const buf = await file.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
      const totalPages = pdfDoc.numPages;

      let finalBytes: Uint8Array;

      if (mode === "preset") {
        setStatusText("Compressing pages...");
        finalBytes = await buildCompressedPdf(
          pdfDoc,
          dpi,
          quality / 100,
          grayscale,
          stripMeta,
          (curr, tot) => setProgress(Math.round((curr / tot) * 100))
        );
      } else {
        const targetBytes = Math.max(10, targetKb) * 1024;
        const dpiSteps = [110, 85, 65, 50];
        let bestBytes: Uint8Array | null = null;

        for (let dIdx = 0; dIdx < dpiSteps.length; dIdx++) {
          const currentDpi = dpiSteps[dIdx];
          let low = 0.15;
          let high = 0.85;
          let foundUnder = false;

          for (let step = 0; step < 4; step++) {
            const mid = (low + high) / 2;
            setStatusText(`Optimizing for < ${targetKb} KB (DPI ${currentDpi}, ${Math.round(mid * 100)}% quality)...`);
            setProgress(Math.min(95, Math.round(((dIdx * 4 + step + 1) / (dpiSteps.length * 4)) * 100)));

            const candidate = await buildCompressedPdf(pdfDoc, currentDpi, mid, grayscale, stripMeta);
            if (!bestBytes || candidate.byteLength < bestBytes.byteLength) {
              bestBytes = candidate;
            }
            if (candidate.byteLength <= targetBytes) {
              bestBytes = candidate;
              foundUnder = true;
              low = mid;
            } else {
              high = mid;
            }
          }

          if (foundUnder) break;
        }

        finalBytes = bestBytes!;
        setProgress(100);
      }

      const blob = new Blob([new Uint8Array(finalBytes)], { type: "application/pdf" });
      setResult({ blob, size: blob.size, pages: totalPages });
      setStatusText("Done!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to compress PDF.");
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!result || !file) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name.replace(/\.pdf$/i, "") + "-compressed.pdf";
    a.click();
    URL.revokeObjectURL(url);
  };

  const savedPercent =
    file && result ? Math.max(0, Math.round(((file.size - result.size) / file.size) * 100)) : 0;

  return (
    <ToolPageWrapper
      toolName="PDF Compressor"
      description="Reduce the size of a PDF by rendering pages as images. Adjust quality or aim for a target file size."
      guide={guide}
    >
      <div className="space-y-6">
        {/* Upload Area */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className="cursor-pointer rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-8 text-center transition hover:border-neutral-400 hover:bg-neutral-100"
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <p className="text-sm font-medium text-neutral-800">
            {file ? `${file.name} (${formatBytes(file.size)})` : "Drop a PDF file here, or click to browse"}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            100% client-side — your PDF never leaves your device
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex gap-2 rounded-lg bg-neutral-100 p-1">
          <button
            type="button"
            onClick={() => setMode("preset")}
            className={cn(
              "flex-1 rounded-md py-2 text-sm font-medium transition",
              mode === "preset" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600 hover:text-neutral-900"
            )}
          >
            Quality Presets
          </button>
          <button
            type="button"
            onClick={() => setMode("target")}
            className={cn(
              "flex-1 rounded-md py-2 text-sm font-medium transition",
              mode === "target" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600 hover:text-neutral-900"
            )}
          >
            Target File Size (100KB / 200KB)
          </button>
        </div>

        {/* Mode Options */}
        {mode === "preset" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(["low", "medium", "high"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectPreset(key)}
                  className={cn(
                    "rounded-lg border p-3 text-left transition",
                    preset === key
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300"
                  )}
                >
                  <div className="text-sm font-semibold">{PRESETS[key].label}</div>
                  <div className={cn("mt-0.5 text-xs", preset === key ? "text-neutral-300" : "text-neutral-500")}>
                    {PRESETS[key].desc}
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-lg border border-neutral-200 p-4 sm:grid-cols-2">
              <div>
                <label className="flex justify-between text-xs font-medium text-neutral-700">
                  <span>Resolution (DPI)</span>
                  <span>{dpi} DPI</span>
                </label>
                <input
                  type="range"
                  min={50}
                  max={200}
                  value={dpi}
                  onChange={(e) => {
                    setPreset("custom");
                    setDpi(Number(e.target.value));
                  }}
                  className="mt-2 w-full accent-neutral-900"
                />
              </div>
              <div>
                <label className="flex justify-between text-xs font-medium text-neutral-700">
                  <span>JPEG Quality</span>
                  <span>{quality}%</span>
                </label>
                <input
                  type="range"
                  min={20}
                  max={95}
                  value={quality}
                  onChange={(e) => {
                    setPreset("custom");
                    setQuality(Number(e.target.value));
                  }}
                  className="mt-2 w-full accent-neutral-900"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3 rounded-lg border border-neutral-200 p-4">
            <div className="text-xs font-medium text-neutral-700">
              Select Target Maximum Size (ideal for govt portals &amp; exam forms)
            </div>
            <div className="flex flex-wrap gap-2">
              {TARGET_PRESETS.map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => setTargetKb(kb)}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-sm font-medium transition",
                    targetKb === kb
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300"
                  )}
                >
                  Under {kb} KB
                </button>
              ))}
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={20}
                  max={10000}
                  value={targetKb}
                  onChange={(e) => setTargetKb(Math.max(20, Number(e.target.value)))}
                  className="w-24 rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm"
                />
                <span className="text-xs text-neutral-500">KB</span>
              </div>
            </div>
          </div>
        )}

        {/* Extra Options */}
        <div className="flex flex-wrap gap-6 text-sm text-neutral-700">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={grayscale}
              onChange={(e) => setGrayscale(e.target.checked)}
              className="rounded border-neutral-300 accent-neutral-900"
            />
            <span>Grayscale (smaller size)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={stripMeta}
              onChange={(e) => setStripMeta(e.target.checked)}
              className="rounded border-neutral-300 accent-neutral-900"
            />
            <span>Strip metadata</span>
          </label>
        </div>

        {/* Action Button */}
        <button
          type="button"
          disabled={!file || processing}
          onClick={handleCompress}
          className="w-full rounded-lg bg-neutral-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {processing ? statusText || `Compressing... ${progress}%` : "Compress PDF"}
        </button>

        {/* Progress Bar */}
        {processing && (
          <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
            <div
              className="h-full bg-neutral-900 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Result Card */}
        {result && file && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-semibold text-emerald-900">
                Compressed ({result.pages} {result.pages === 1 ? "page" : "pages"})
              </div>
              <div className="mt-0.5 text-xs text-emerald-700">
                {formatBytes(file.size)} → <strong>{formatBytes(result.size)}</strong> ({savedPercent}% smaller)
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownload}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Download PDF
            </button>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
