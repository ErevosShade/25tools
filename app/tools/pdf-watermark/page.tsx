"use client";

import { useState, useCallback, useRef } from "react";
import { watermarkPdfInWorker } from "@/lib/pdfWorkerClient";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const COLORS = [
  { id: "gray", label: "Gray", rgb: [0.45, 0.45, 0.45] as [number, number, number] },
  { id: "black", label: "Black", rgb: [0.05, 0.05, 0.05] as [number, number, number] },
  { id: "red", label: "Red", rgb: [0.8, 0.15, 0.15] as [number, number, number] },
  { id: "blue", label: "Blue", rgb: [0.12, 0.35, 0.8] as [number, number, number] },
] as const;

const guide = {
  slug: "pdf-watermark",
  steps: [
    "Choose the PDF from your device.",
    "Customize the watermark text, font size, opacity, angle, and color.",
    "Click Apply Watermark & Download to save your watermarked PDF.",
  ],
  benefit: "Mark a review copy as a draft without editing each page individually. Set one text style and use it throughout the document.",
  questions: [
    ["Can I use my own wording?", "Replace the default label with a short message such as DRAFT."],
    ["How do I keep the document readable?", "Reduce the opacity and check a page with dense text after downloading."],
    ["Can I make the text diagonal?", "Adjust the angle before applying the watermark."],
    ["Can I add a company logo?", "This panel uses a text watermark. It has no image upload for a logo."],
    ["Does a watermark prevent copying?", "It adds a visible label. It does not impose access controls."],
  ],
  related: ["pdf-metadata-editor", "pdf-page-numbers", "pdf-page-counter", "pdf-merger", "pdf-rotator", "pdf-splitter", "pdf-compressor"],
} satisfies ToolGuide;

export default function PdfWatermarkPage() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("CONFIDENTIAL");
  const [fontSize, setFontSize] = useState(48);
  const [opacity, setOpacity] = useState(0.25);
  const [rotation, setRotation] = useState(-45);
  const [colorId, setColorId] = useState<(typeof COLORS)[number]["id"]>("gray");
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const loadFile = useCallback((incoming: File) => {
    if (incoming.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }
    setError("");
    setSuccessMsg("");
    setFile(incoming);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
    },
    [loadFile]
  );

  const handleApply = useCallback(async () => {
    if (!file || !text.trim()) {
      setError("Please upload a PDF and enter watermark text.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      const buf = await file.arrayBuffer();
      const selectedColor = COLORS.find((c) => c.id === colorId)?.rgb ?? COLORS[0].rgb;
      const { bytes, pageCount: totalPages } = await watermarkPdfInWorker(buf, {
        text,
        fontSize,
        opacity,
        rotation,
        color: selectedColor,
      });
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${file.name.replace(/\.pdf$/i, "")}-watermarked.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setSuccessMsg(`Added watermark to ${totalPages} page${totalPages !== 1 ? "s" : ""}.`);
    } catch {
      setError("Failed to watermark PDF. Ensure the file is not password-protected.");
    } finally {
      setLoading(false);
    }
  }, [file, text, fontSize, opacity, rotation, colorId]);

  return (
    <ToolPageWrapper
      toolName="PDF Watermark"
      description="Stamp a customizable text watermark across every page of your PDF entirely in your browser."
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
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[8px]">
              <div className="flex flex-col gap-0.5 min-w-0">
                <p className="text-[13px] font-[500] text-[#0A0A0A] m-0 truncate">{file.name}</p>
                <p className="text-[11px] text-[#6B6B6B] m-0">
                  {file.size < 1024 ? `${file.size} B` : file.size < 1024 * 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${(file.size / (1024 * 1024)).toFixed(2)} MB`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setFile(null); setError(""); setSuccessMsg(""); }}
                className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 shrink-0"
              >
                Change file
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="wm-text" className="text-[12px] font-[500] text-[#0A0A0A]">
                Watermark Text
              </label>
              <input
                id="wm-text"
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="CONFIDENTIAL"
                className="w-full px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="wm-size" className="text-[12px] font-[500] text-[#0A0A0A]">
                  Font Size ({fontSize}px)
                </label>
                <input
                  id="wm-size"
                  type="range"
                  min={16}
                  max={96}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="accent-[#0A0A0A]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="wm-opacity" className="text-[12px] font-[500] text-[#0A0A0A]">
                  Opacity ({Math.round(opacity * 100)}%)
                </label>
                <input
                  id="wm-opacity"
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="accent-[#0A0A0A]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="wm-angle" className="text-[12px] font-[500] text-[#0A0A0A]">
                  Angle ({rotation}°)
                </label>
                <input
                  id="wm-angle"
                  type="range"
                  min={-90}
                  max={90}
                  step={5}
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="accent-[#0A0A0A]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-[500] text-[#0A0A0A]">Color</span>
              <div className="grid grid-cols-4 gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorId(c.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-[8px] border text-[12px] font-[500] transition-colors",
                      colorId === c.id
                        ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                        : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleApply}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-50 transition-colors"
            >
              {loading ? "Applying..." : "Apply Watermark & Download PDF"}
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
