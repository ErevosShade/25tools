"use client";

import { useState, useCallback, useRef } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
}

const guide = {
  slug: "pdf-to-images",
  steps: [
    "Open a PDF and select PNG for a lossless copy or JPG for smaller photos.",
    "Choose a scale. Start at 1x for previews and raise it if you need more pixels.",
    "Review the rendered pages. Download individual images or select Download All.",
  ],
  benefit: "Turn document pages into standalone images for slides or previews. Choose a higher scale for fine detail or save just the page you need.",
  questions: [
    ["Should I choose PNG or JPG?", "PNG is a useful starting point for diagrams and text. Try JPG for photographs."],
    ["What does 2x mean?", "Both pixel dimensions double compared with 1x. That makes four times as many pixels."],
    ["Can I save only one page?", "Use Download next to the page preview you want."],
    ["Does this extract the original embedded photos?", "The output captures the full page as it appears, including text and surrounding elements."],
    ["Why is a long document slow?", "Each page becomes a bitmap. Try a lower scale or extract a few pages first."],
  ],
  related: ["images-to-pdf", "image-converter", "image-resizer", "image-compressor", "pdf-splitter", "pdf-text-extractor", "pdf-page-counter"],
} satisfies ToolGuide;

export default function PdfToImagesPage() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [scale, setScale] = useState<number>(1.5);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const renderPdf = useCallback(
    async (pdfFile: File, outFormat: "png" | "jpeg", renderScale: number) => {
      setLoading(true);
      setError("");
      setPages([]);
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

        const buf = await pdfFile.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        const rendered: RenderedPage[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: renderScale });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;

          if (outFormat === "jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          const mime = outFormat === "png" ? "image/png" : "image/jpeg";
          const dataUrl = canvas.toDataURL(mime, 0.92);
          rendered.push({ pageNumber: i, dataUrl });
        }

        setPages(rendered);
      } catch {
        setError("Failed to render PDF pages. Ensure the file is a valid, unencrypted PDF.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleFile = useCallback(
    (incoming: File) => {
      if (incoming.type !== "application/pdf") {
        setError("Please select a valid PDF file.");
        return;
      }
      setFile(incoming);
      renderPdf(incoming, format, scale);
    },
    [format, scale, renderPdf]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    },
    [handleFile]
  );

  const downloadPage = (p: RenderedPage) => {
    if (!file) return;
    const base = file.name.replace(/\.pdf$/i, "");
    const a = document.createElement("a");
    a.href = p.dataUrl;
    a.download = `${base}-page-${p.pageNumber}.${format === "png" ? "png" : "jpg"}`;
    a.click();
  };

  const downloadAll = () => {
    pages.forEach((p, idx) => {
      setTimeout(() => downloadPage(p), idx * 150);
    });
  };

  return (
    <ToolPageWrapper
      toolName="PDF to Images"
      description="Convert every page of a PDF into high-resolution PNG or JPG images directly in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-[500] text-[#0A0A0A]">Output Format</span>
            <div className="grid grid-cols-2 gap-2">
              {(["png", "jpeg"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => {
                    setFormat(fmt);
                    if (file) renderPdf(file, fmt, scale);
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-[8px] border text-[12px] font-[500] uppercase transition-colors",
                    format === fmt
                      ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                      : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                  )}
                >
                  {fmt === "jpeg" ? "JPG" : "PNG"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-[500] text-[#0A0A0A]">Resolution</span>
            <div className="grid grid-cols-3 gap-2">
              {[1, 1.5, 2].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setScale(s);
                    if (file) renderPdf(file, format, s);
                  }}
                  className={cn(
                    "px-2 py-1.5 rounded-[8px] border text-[12px] font-[500] transition-colors",
                    scale === s
                      ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                      : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                  )}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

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
            "w-full h-32 rounded-[10px] border-2 border-dashed",
            "cursor-pointer select-none transition-colors duration-150",
            isDragging
              ? "border-[#0A0A0A] bg-[#F5F5F5]"
              : "border-[#D0D0D0] hover:border-[#0A0A0A] hover:bg-[#F5F5F5]"
          )}
        >
          <p className="text-[13px] font-[500] text-[#0A0A0A] m-0">
            {file ? file.name : isDragging ? "Drop PDF here" : "Drag & drop or click to upload PDF"}
          </p>
          <p className="text-[11px] text-[#6B6B6B] m-0">
            {loading ? "Rendering pages..." : "100% client-side — no upload"}
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            className="sr-only"
            tabIndex={-1}
          />
        </div>

        {error && (
          <p className="text-[12px] text-red-600 bg-red-50 border border-red-200 rounded-[8px] px-3 py-2 m-0">
            {error}
          </p>
        )}

        {pages.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-[500] text-[#6B6B6B] m-0">
                {pages.length} page{pages.length !== 1 ? "s" : ""} rendered
              </p>
              <button
                type="button"
                onClick={downloadAll}
                className="px-3 py-1.5 rounded-[8px] bg-[#0A0A0A] text-white text-[12px] font-[500] hover:bg-[#262626] transition-colors"
              >
                Download All ({pages.length})
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {pages.map((p) => (
                <div
                  key={p.pageNumber}
                  className="flex flex-col border border-[#E5E5E5] rounded-[8px] overflow-hidden bg-white"
                >
                  <img
                    src={p.dataUrl}
                    alt={`Page ${p.pageNumber}`}
                    className="w-full h-40 object-contain bg-[#F9F9F9] border-b border-[#E5E5E5]"
                  />
                  <div className="flex items-center justify-between px-2.5 py-2">
                    <span className="text-[11px] font-[500] text-[#6B6B6B]">
                      Page {p.pageNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => downloadPage(p)}
                      className="text-[11px] font-[500] text-[#0A0A0A] hover:underline"
                    >
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
