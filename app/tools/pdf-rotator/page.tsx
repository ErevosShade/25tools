"use client";

import { useState, useCallback, useRef } from "react";
import { countPdfPagesInWorker, rotatePdfPagesInWorker } from "@/lib/pdfWorkerClient";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function parsePageRanges(input: string, maxPages: number): number[] {
  const pages = new Set<number>();
  const parts = input.split(",").map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end) && start >= 1 && end <= maxPages && start <= end) {
        for (let i = start; i <= end; i++) pages.add(i);
      }
    } else {
      const num = parseInt(part, 10);
      if (!isNaN(num) && num >= 1 && num <= maxPages) {
        pages.add(num);
      }
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
}

const guide = {
  slug: "pdf-rotator",
  steps: [
    "Choose the PDF from your device.",
    "Select the rotation angle (90° CW, 180°, or 270° CW) and which pages to rotate.",
    "Click Rotate & Download to save the updated PDF.",
  ],
  benefit: "Fix a sideways scan without changing the orientation of correctly aligned pages. A page range makes it easy to handle several consecutive sheets.",
  questions: [
    ["Which angle fixes an upside-down page?", "Choose 180 degrees."],
    ["How do I turn a page left?", "A 270-degree clockwise turn is equivalent to a quarter turn left."],
    ["Can I rotate one page?", "Choose the page selection option and enter just that page number."],
    ["Can I apply different angles to different pages?", "Save one set of changes, then open that copy for the next angle."],
    ["Is this the same as rotating the viewer?", "The downloaded PDF keeps the new rotation when you open it again."],
  ],
  related: ["pdf-merger", "pdf-splitter", "page-trim", "pdf-compressor", "pdf-page-numbers", "pdf-watermark", "pdf-page-counter", "images-to-pdf"],
} satisfies ToolGuide;

export default function PdfRotatorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [scope, setScope] = useState<"all" | "specific">("all");
  const [rangeInput, setRangeInput] = useState("1");
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const loadFile = useCallback(async (incoming: File) => {
    if (incoming.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }
    setError("");
    setSuccessMsg("");
    try {
      const buf = await incoming.arrayBuffer();
      const count = await countPdfPagesInWorker(buf);
      setFile(incoming);
      setPageCount(count);
      setRangeInput(`1-${count}`);
    } catch {
      setError("Could not read PDF file.");
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
    },
    [loadFile]
  );

  const handleRotate = useCallback(async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      const buf = await file.arrayBuffer();
      const targetIndices =
        scope === "all"
          ? Array.from({ length: pageCount }, (_, i) => i)
          : parsePageRanges(rangeInput, pageCount).map((p) => p - 1);

      if (targetIndices.length === 0) {
        setError(`Enter valid page numbers between 1 and ${pageCount}.`);
        setLoading(false);
        return;
      }

      const { bytes } = await rotatePdfPagesInWorker(buf, targetIndices, angle);
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${file.name.replace(/\.pdf$/i, "")}-rotated.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setSuccessMsg(`Rotated ${targetIndices.length} page${targetIndices.length !== 1 ? "s" : ""} by ${angle}°.`);
    } catch {
      setError("Failed to rotate PDF. Ensure it is not password-protected.");
    } finally {
      setLoading(false);
    }
  }, [file, angle, scope, rangeInput, pageCount]);

  return (
    <ToolPageWrapper
      toolName="PDF Page Rotator"
      description="Rotate all or specific pages of a PDF by 90°, 180°, or 270° directly in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {!file ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Upload PDF file"
            onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
            className={cn(
              "flex flex-col items-center justify-center gap-2 px-4 text-center",
              "w-full h-36 rounded-[10px] border-2 border-dashed",
              "cursor-pointer select-none transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2",
              isDragging
                ? "border-[#0A0A0A] bg-[#F5F5F5]"
                : "border-[#D0D0D0] hover:border-[#0A0A0A] hover:bg-[#F5F5F5]"
            )}
          >
            <svg className="w-7 h-7 text-[#6B6B6B]" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 3h11l7 7v15a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z" />
              <polyline points="16 3 16 10 23 10" />
            </svg>
            <p className="text-[13px] font-[500] text-[#0A0A0A] m-0">
              {isDragging ? "Drop PDF here" : "Drag & drop or click to upload PDF"}
            </p>
            <p className="text-[11px] text-[#6B6B6B] m-0">PDF only — 100% client-side, no size limit</p>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])}
              className="sr-only"
              tabIndex={-1}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[8px]">
              <div className="min-w-0">
                <p className="text-[13px] font-[500] text-[#0A0A0A] m-0 truncate">{file.name}</p>
                <p className="text-[11px] text-[#6B6B6B] m-0">
                  {formatBytes(file.size)} · {pageCount} page{pageCount !== 1 ? "s" : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setFile(null); setError(""); setSuccessMsg(""); }}
                className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 shrink-0 ml-3"
              >
                Change file
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-[500] text-[#0A0A0A]">Rotation Angle</span>
              <div className="grid grid-cols-3 gap-2">
                {([90, 180, 270] as const).map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setAngle(deg)}
                    className={cn(
                      "px-3 py-2 rounded-[8px] border text-[13px] font-[500] transition-colors",
                      angle === deg
                        ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                        : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                    )}
                  >
                    {deg}° {deg === 90 ? "CW" : deg === 270 ? "CCW" : ""}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-[500] text-[#0A0A0A]">Apply To</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setScope("all")}
                  className={cn(
                    "px-3 py-2 rounded-[8px] border text-[13px] font-[500] transition-colors",
                    scope === "all"
                      ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                      : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                  )}
                >
                  All Pages
                </button>
                <button
                  type="button"
                  onClick={() => setScope("specific")}
                  className={cn(
                    "px-3 py-2 rounded-[8px] border text-[13px] font-[500] transition-colors",
                    scope === "specific"
                      ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                      : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                  )}
                >
                  Specific Pages
                </button>
              </div>
            </div>

            {scope === "specific" && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="rotate-range" className="text-[12px] font-[500] text-[#0A0A0A]">
                  Page numbers (1–{pageCount})
                </label>
                <input
                  id="rotate-range"
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="e.g. 1, 3-5"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleRotate}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-50 transition-colors"
            >
              {loading ? "Rotating..." : "Rotate & Download PDF"}
            </button>
          </div>
        )}

        {error && (
          <p className="text-[12px] text-red-600 bg-red-50 border border-red-200 rounded-[8px] px-3 py-2 m-0">
            {error}
          </p>
        )}
        {successMsg && (
          <p className="text-[12px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-[8px] px-3 py-2 m-0">
            {successMsg}
          </p>
        )}
      </div>
    </ToolPageWrapper>
  );
}
