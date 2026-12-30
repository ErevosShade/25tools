"use client";

import { useState, useCallback, useRef } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Position =
  | "bottom-center"
  | "bottom-right"
  | "bottom-left"
  | "top-center"
  | "top-right"
  | "top-left";

type Format = "num" | "num-of-total" | "page-num" | "page-num-of-total";

const POSITIONS: { id: Position; label: string }[] = [
  { id: "top-left", label: "Top Left" },
  { id: "top-center", label: "Top Center" },
  { id: "top-right", label: "Top Right" },
  { id: "bottom-left", label: "Bottom Left" },
  { id: "bottom-center", label: "Bottom Center" },
  { id: "bottom-right", label: "Bottom Right" },
];

const FORMATS: { id: Format; label: string }[] = [
  { id: "num", label: "1, 2, 3..." },
  { id: "num-of-total", label: "1 / 10" },
  { id: "page-num", label: "Page 1" },
  { id: "page-num-of-total", label: "Page 1 of 10" },
];

const guide = {
  slug: "pdf-page-numbers",
  steps: [
    "Choose the PDF from your device.",
    "Choose the position, numbering format, starting number, and font size.",
    "Click Add Page Numbers & Download to save the numbered PDF.",
  ],
  benefit: "Number a combined report after merging its sections so the sequence continues across document boundaries.",
  questions: [
    ["Where can I place the numbers?", "Choose left, center or right in the header or footer."],
    ["Can I start at a number other than one?", "Set the starting number before exporting. This helps when numbering a later volume."],
    ["Can I include the page total?", "Select a format that includes the total page count."],
    ["Will it replace existing numbers?", "It adds a new label. Check for existing numbers before choosing a position."],
    ["Should I number pages before merging?", "For one continuous sequence, merge the documents first and number the result."],
  ],
  related: ["pdf-metadata-editor", "pdf-watermark", "pdf-page-counter", "pdf-merger", "pdf-rotator", "pdf-splitter", "pdf-compressor"],
} satisfies ToolGuide;

export default function PdfPageNumbersPage() {
  const [file, setFile] = useState<File | null>(null);
  const [position, setPosition] = useState<Position>("bottom-center");
  const [format, setFormat] = useState<Format>("num-of-total");
  const [startNumber, setStartNumber] = useState(1);
  const [fontSize, setFontSize] = useState(11);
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
    if (!file) return;
    setLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;
      const margin = 28;

      pages.forEach((page, idx) => {
        const num = idx + startNumber;
        const totalDisplay = total + startNumber - 1;
        let label = `${num}`;
        if (format === "num-of-total") label = `${num} / ${totalDisplay}`;
        else if (format === "page-num") label = `Page ${num}`;
        else if (format === "page-num-of-total") label = `Page ${num} of ${totalDisplay}`;

        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(label, fontSize);

        let x = width / 2 - textWidth / 2;
        if (position.endsWith("left")) x = margin;
        else if (position.endsWith("right")) x = width - textWidth - margin;

        const y = position.startsWith("top") ? height - margin - fontSize : margin;

        page.drawText(label, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.2, 0.2, 0.2),
        });
      });

      const bytes = await doc.save();
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${file.name.replace(/\.pdf$/i, "")}-numbered.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setSuccessMsg(`Added page numbers to ${total} page${total !== 1 ? "s" : ""}.`);
    } catch {
      setError("Failed to add page numbers. Ensure the file is not password-protected.");
    } finally {
      setLoading(false);
    }
  }, [file, position, format, startNumber, fontSize]);

  return (
    <ToolPageWrapper
      toolName="PDF Page Numberer"
      description="Add customizable page numbers to any PDF document entirely in your browser."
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
              <span className="text-[12px] font-[500] text-[#0A0A0A]">Position</span>
              <div className="grid grid-cols-3 gap-2">
                {POSITIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPosition(p.id)}
                    className={cn(
                      "px-2.5 py-1.5 rounded-[8px] border text-[12px] font-[500] transition-colors",
                      position === p.id
                        ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                        : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-[500] text-[#0A0A0A]">Format</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormat(f.id)}
                    className={cn(
                      "px-2.5 py-1.5 rounded-[8px] border text-[12px] font-[500] transition-colors",
                      format === f.id
                        ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                        : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="pn-start" className="text-[12px] font-[500] text-[#0A0A0A]">
                  Start Number
                </label>
                <input
                  id="pn-start"
                  type="number"
                  min={1}
                  value={startNumber}
                  onChange={(e) => setStartNumber(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="pn-size" className="text-[12px] font-[500] text-[#0A0A0A]">
                  Font Size ({fontSize}px)
                </label>
                <input
                  id="pn-size"
                  type="number"
                  min={8}
                  max={32}
                  value={fontSize}
                  onChange={(e) => setFontSize(Math.min(32, Math.max(8, Number(e.target.value) || 11)))}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleApply}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-50 transition-colors"
            >
              {loading ? "Numbering..." : "Add Page Numbers & Download PDF"}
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
