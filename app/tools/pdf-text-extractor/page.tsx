"use client";

import { useState, useCallback, useRef } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";
import { Copy, Check, Download, FileText, Upload, X, Loader2 } from "lucide-react";

interface PageText {
  pageNumber: number;
  text: string;
}

const guide = {
  slug: "pdf-text-extractor",
  steps: [
    "Choose a PDF with selectable text and wait for its pages to be read.",
    "Review the combined text or switch to the page view to check individual passages.",
    "Copy the text you need or download the complete TXT file.",
  ],
  benefit: "Copy a passage from one page or export the document as text. Page markers help you trace a quotation back to its source.",
  questions: [
    ["Why is a scan returning no text?", "A scan may contain only pictures of words. It needs OCR before a text extractor can read it."],
    ["Can I check one page at a time?", "Switch to the per-page view to inspect individual pages."],
    ["Can I download everything together?", "Use the text download to save a TXT file containing the extracted pages."],
    ["Will the fonts and columns be preserved?", "Plain text loses formatting. Review line order, especially in tables or multi-column documents."],
    ["Can I count the extracted words?", "Copy the text to Word Counter and remove any page markers you want to exclude."],
  ],
  related: ["pdf-splitter", "pdf-page-counter", "pdf-to-images", "word-counter", "find-and-replace", "whitespace-cleaner", "text-diff"],
} satisfies ToolGuide;

export default function PdfTextExtractorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageText[]>([]);
  const [viewMode, setViewMode] = useState<"combined" | "by-page">("combined");
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const extractText = useCallback(async (pdfFile: File) => {
    setLoading(true);
    setError("");
    setPages([]);
    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

      const buf = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const extracted: PageText[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .filter(Boolean);
        extracted.push({
          pageNumber: i,
          text: strings.join(" ").replace(/\s+/g, " ").trim(),
        });
      }

      setPages(extracted);
    } catch {
      setError("Failed to extract text. Ensure the file is a valid, unencrypted PDF.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFile = useCallback(
    (incoming: File) => {
      if (incoming.type !== "application/pdf" && !incoming.name.toLowerCase().endsWith(".pdf")) {
        setError("Please select a valid PDF file.");
        return;
      }
      setFile(incoming);
      extractText(incoming);
    },
    [extractText]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) handleFile(dropped);
    },
    [handleFile]
  );

  const combinedText = pages
    .map((p) => `--- Page ${p.pageNumber} ---\n${p.text}`)
    .join("\n\n");

  const totalWords = pages.reduce(
    (acc, p) => acc + (p.text ? p.text.split(/\s+/).length : 0),
    0
  );
  const totalChars = pages.reduce((acc, p) => acc + p.text.length, 0);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
  };

  const downloadTxt = () => {
    const blob = new Blob([combinedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${file?.name.replace(/\.pdf$/i, "") || "extracted"}-text.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 1800);
  };

  return (
    <ToolPageWrapper
      toolName="PDF Text Extractor"
      description="Extract all readable text from any PDF document directly in your browser. Zero server uploads."
      guide={guide}
    >
      <div className="space-y-6">
        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/30"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          <Upload className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
          {file ? (
            <div className="flex items-center justify-center gap-2 text-sm font-medium">
              <FileText className="w-4 h-4 text-primary" />
              <span>{file.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                  setPages([]);
                  setError("");
                }}
                className="p-1 rounded hover:bg-muted"
                aria-label="Clear file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium">Drop a PDF file here or click to browse</p>
              <p className="text-xs text-muted-foreground mt-1">
                100% client-side processing via pdf.js
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span>Extracting text from PDF pages...</span>
          </div>
        )}

        {pages.length > 0 && (
          <div className="space-y-4">
            {/* Stats & Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border bg-card">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span>
                  <strong className="font-semibold">{pages.length}</strong>{" "}
                  <span className="text-muted-foreground">pages</span>
                </span>
                <span>
                  <strong className="font-semibold">{totalWords.toLocaleString()}</strong>{" "}
                  <span className="text-muted-foreground">words</span>
                </span>
                <span>
                  <strong className="font-semibold">{totalChars.toLocaleString()}</strong>{" "}
                  <span className="text-muted-foreground">chars</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border p-0.5 bg-muted/40">
                  <button
                    type="button"
                    onClick={() => setViewMode("combined")}
                    className={cn(
                      "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                      viewMode === "combined" ? "bg-background shadow-sm" : "text-muted-foreground"
                    )}
                  >
                    Combined
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("by-page")}
                    className={cn(
                      "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                      viewMode === "by-page" ? "bg-background shadow-sm" : "text-muted-foreground"
                    )}
                  >
                    By Page
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => copyText(combinedText, "all")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border hover:bg-muted transition-colors"
                >
                  {copied === "all" ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied === "all" ? "Copied" : "Copy All"}
                </button>

                <button
                  type="button"
                  onClick={downloadTxt}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  {downloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                  {downloaded ? "Downloaded" : "Download .txt"}
                </button>
              </div>
            </div>

            {/* Output */}
            {viewMode === "combined" ? (
              <textarea
                readOnly
                aria-label="Extracted PDF text"
                value={combinedText}
                rows={16}
                className="w-full rounded-xl border bg-background p-4 font-mono text-sm leading-relaxed focus:outline-none"
              />
            ) : (
              <div className="space-y-3">
                {pages.map((p) => (
                  <div key={p.pageNumber} className="rounded-xl border bg-card p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Page {p.pageNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(p.text, `page-${p.pageNumber}`)}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                      >
                        {copied === `page-${p.pageNumber}` ? (
                          <Check className="w-3.5 h-3.5 text-green-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        Copy
                      </button>
                    </div>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {p.text || <span className="italic text-muted-foreground">No selectable text on this page.</span>}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
