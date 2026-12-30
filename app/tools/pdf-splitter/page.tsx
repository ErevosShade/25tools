"use client";

import { useState, useCallback, useRef } from "react";
import {
  countPdfPagesInWorker,
  extractPdfPagesInWorker,
  splitAllPdfPagesInWorker,
} from "@/lib/pdfWorkerClient";
import { useHomeFile } from "@/components/tools/useHomeFile";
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
  slug: "pdf-splitter",
  steps: [
    "Choose a PDF and check the total number of pages.",
    "Select Extract Page Range and enter a selection such as 1-3, 5, or choose Split All Pages.",
    "Use the download button for the selected mode. Allow multiple downloads if you split every page.",
  ],
  benefit: "Extract only the pages you need for an application, or make one PDF per page. Both options start from the same file.",
  questions: [
    ["How do I select pages 1 through 3 and page 5?", "Choose Extract Page Range and enter 1-3, 5."],
    ["Can I repeat a page in the result?", "The tool removes duplicate page numbers and places the selection in ascending order."],
    ["What does Split All Pages produce?", "It starts a separate PDF download for each page."],
    ["Why did only one file download?", "Your browser may ask for permission to download multiple files from this site."],
    ["Do I use the printed page number?", "Count from the first page of the file, including covers and unnumbered pages."],
  ],
  related: ["pdf-merger", "page-trim", "pdf-rotator", "pdf-compressor", "pdf-page-numbers", "pdf-watermark", "pdf-page-counter", "images-to-pdf"],
} satisfies ToolGuide;

export default function PdfSplitterPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<"extract" | "all">("extract");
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
      setRangeInput(count > 1 ? `1-${Math.min(2, count)}` : "1");
    } catch {
      setError("Could not read PDF file. It may be corrupted or encrypted.");
    }
  }, []);

  useHomeFile(([file]) => loadFile(file));

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) loadFile(dropped);
    },
    [loadFile]
  );

  const handleSplit = useCallback(async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      const buf = await file.arrayBuffer();
      const baseName = file.name.replace(/\.pdf$/i, "");

      if (mode === "extract") {
        const selected = parsePageRanges(rangeInput, pageCount);
        if (selected.length === 0) {
          setError(`Enter valid page numbers between 1 and ${pageCount}.`);
          setLoading(false);
          return;
        }
        const { bytes } = await extractPdfPagesInWorker(
          buf,
          selected.map((p) => p - 1)
        );
        const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${baseName}-pages-${selected[0]}-${selected[selected.length - 1]}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        setSuccessMsg(`Extracted ${selected.length} page${selected.length !== 1 ? "s" : ""} into a new PDF.`);
      } else {
        const pages = await splitAllPdfPagesInWorker(buf);
        for (let i = 0; i < pages.length; i++) {
          const bytes = pages[i];
          const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${baseName}-page-${i + 1}.pdf`;
          a.click();
          URL.revokeObjectURL(url);
        }
        setSuccessMsg(`Split into ${pages.length} individual PDF files.`);
      }
    } catch {
      setError("Failed to split PDF. Please ensure the file is not password-protected.");
    } finally {
      setLoading(false);
    }
  }, [file, mode, rangeInput, pageCount]);

  const handleReset = useCallback(() => {
    setFile(null);
    setPageCount(0);
    setError("");
    setSuccessMsg("");
  }, []);

  return (
    <ToolPageWrapper
      toolName="PDF Splitter"
      description="Extract specific pages or split a PDF into individual pages entirely in your browser. Your files never leave your device."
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
              "flex flex-col items-center justify-center gap-2",
              "w-full h-36 rounded-[10px] border-2 border-dashed",
              "cursor-pointer select-none transition-colors duration-150",
              isDragging
                ? "border-[#0A0A0A] bg-[#F5F5F5]"
                : "border-[#D0D0D0] hover:border-[#0A0A0A] hover:bg-[#F5F5F5]"
            )}
          >
            <p className="text-[13px] font-[500] text-[#0A0A0A] m-0">
              {isDragging ? "Drop PDF here" : "Drag & drop or click to upload PDF"}
            </p>
            <p className="text-[11px] text-[#6B6B6B] m-0">
              100% client-side — no file size limit
            </p>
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
                onClick={handleReset}
                className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 shrink-0 ml-3"
              >
                Change file
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("extract")}
                className={cn(
                  "px-3 py-2 rounded-[8px] border text-[13px] font-[500] transition-colors",
                  mode === "extract"
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                )}
              >
                Extract Page Range
              </button>
              <button
                type="button"
                onClick={() => setMode("all")}
                className={cn(
                  "px-3 py-2 rounded-[8px] border text-[13px] font-[500] transition-colors",
                  mode === "all"
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                )}
              >
                Split All Pages
              </button>
            </div>

            {mode === "extract" && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="page-range" className="text-[12px] font-[500] text-[#0A0A0A]">
                  Pages to extract (1–{pageCount})
                </label>
                <input
                  id="page-range"
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="e.g. 1-3, 5, 7-9"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
                />
                <p className="text-[11px] text-[#6B6B6B] m-0">
                  Separate individual pages or ranges with commas (e.g. 1-3, 5).
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleSplit}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-50 transition-colors"
            >
              {loading ? "Processing..." : mode === "extract" ? "Extract & Download PDF" : `Split into ${pageCount} PDFs`}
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
