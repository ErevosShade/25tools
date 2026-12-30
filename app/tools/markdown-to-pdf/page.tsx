"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { marked } from "marked";
import { Download, Check } from "lucide-react";

const SAMPLE_MD = `# Project Proposal

## Overview
This document was converted from **Markdown** to **PDF** 100% client-side in your browser.

### Key Features
- Instant live preview
- Clean typography and automatic page breaks
- Zero server uploads — your content stays private

> "Simplicity is the ultimate sophistication." — Leonardo da Vinci

\`\`\`js
const greeting = "Hello, PDF!";
console.log(greeting);
\`\`\`
`;

const guide = {
  slug: "markdown-to-pdf",
  steps: [
    "Replace the sample Markdown with your own headings and paragraphs.",
    "Choose A4 or Letter, set the orientation and font size, then enter a filename.",
    "Select Export PDF and check the downloaded pages.",
  ],
  benefit: "Turn Markdown notes into a printable handout without setting up a separate publishing tool. Choose the paper and font settings before export.",
  questions: [
    ["Which page sizes are available?", "Choose A4 or Letter."],
    ["Can I make a wide document?", "Switch to landscape orientation when a page needs more horizontal room."],
    ["How do I name the download?", "Enter your preferred filename before exporting the PDF."],
    ["Will the output match a website theme?", "The exporter applies its own formatting. Review complex Markdown in the downloaded file."],
    ["Can I keep editing the source?", "Save a separate copy of your Markdown. The download contains the PDF."],
  ],
  related: ["images-to-pdf", "word-to-pdf", "pdf-merger", "pdf-compressor", "pdf-watermark", "pdf-page-numbers", "markdown-to-html"],
} satisfies ToolGuide;

export default function MarkdownToPdfPage() {
  const [markdown, setMarkdown] = useState(SAMPLE_MD);
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [fontSize, setFontSize] = useState<number>(11);
  const [filename, setFilename] = useState("document");
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);

  const previewHtml = useMemo(() => {
    return marked.parse(markdown, { async: false }) as string;
  }, [markdown]);

  const exportPdf = async () => {
    setExporting(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation,
        unit: "mm",
        format: pageSize,
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 16;
      const maxWidth = pageWidth - margin * 2;
      let y = margin;

      const ensureSpace = (needed: number) => {
        if (y + needed > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }
      };

      const writeWrapped = (
        text: string,
        size: number,
        style: "normal" | "bold" | "italic" = "normal",
        font: "helvetica" | "courier" = "helvetica",
        indent = 0
      ) => {
        doc.setFont(font, style);
        doc.setFontSize(size);
        const lineHeight = size * 0.45;
        const lines: string[] = doc.splitTextToSize(text, maxWidth - indent);
        for (const line of lines) {
          ensureSpace(lineHeight);
          doc.text(line, margin + indent, y);
          y += lineHeight;
        }
      };

      const tokens = marked.lexer(markdown);
      for (const token of tokens) {
        if (token.type === "heading") {
          const sizes: Record<number, number> = { 1: 20, 2: 16, 3: 13.5, 4: 12, 5: 11, 6: 10.5 };
          const hSize = sizes[token.depth] || 12;
          y += 3;
          writeWrapped(token.text, hSize, "bold");
          y += 2;
        } else if (token.type === "paragraph") {
          const plain = token.text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1").replace(/`(.*?)`/g, "$1");
          writeWrapped(plain, fontSize, "normal");
          y += 3;
        } else if (token.type === "list") {
          for (let i = 0; i < token.items.length; i++) {
            const item = token.items[i];
            const prefix = token.ordered ? `${i + 1}. ` : "• ";
            const plain = item.text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1").replace(/`(.*?)`/g, "$1");
            writeWrapped(`${prefix}${plain}`, fontSize, "normal", "helvetica", 4);
            y += 1;
          }
          y += 2;
        } else if (token.type === "blockquote") {
          const plain = token.text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1");
          writeWrapped(plain, fontSize, "italic", "helvetica", 6);
          y += 3;
        } else if (token.type === "code") {
          y += 1;
          writeWrapped(token.text, Math.max(9, fontSize - 1.5), "normal", "courier", 4);
          y += 3;
        } else if (token.type === "hr") {
          ensureSpace(4);
          doc.setDrawColor(200);
          doc.line(margin, y, pageWidth - margin, y);
          y += 5;
        }
      }

      doc.save(`${filename.trim() || "document"}.pdf`);
      setExported(true);
      setTimeout(() => setExported(false), 1800);
    } finally {
      setExporting(false);
    }
  };

  return (
    <ToolPageWrapper
      toolName="Markdown to PDF"
      description="Write or paste Markdown, preview it live, and export a clean PDF document in your browser."
      guide={guide}
    >
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border bg-card">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Size</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as "a4" | "letter")}
                className="rounded-lg border bg-background px-2.5 py-1.5 text-xs"
              >
                <option value="a4">A4</option>
                <option value="letter">Letter</option>
              </select>
            </label>

            <label className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Orientation</span>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
                className="rounded-lg border bg-background px-2.5 py-1.5 text-xs"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>

            <label className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Font</span>
              <select
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="rounded-lg border bg-background px-2.5 py-1.5 text-xs"
              >
                <option value={10}>10 pt</option>
                <option value={11}>11 pt</option>
                <option value={12}>12 pt</option>
                <option value={14}>14 pt</option>
              </select>
            </label>

            <label className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Filename</span>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-32 rounded-lg border bg-background px-2.5 py-1.5 text-xs"
                placeholder="document"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={exportPdf}
            disabled={exporting || !markdown.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {exported ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            {exporting ? "Generating..." : exported ? "Exported" : "Export PDF"}
          </button>
        </div>

        {/* Split Editor & Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="markdown-input" className="text-xs font-medium text-muted-foreground">
              Markdown Input
            </label>
            <textarea
              id="markdown-input"
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              rows={20}
              className="w-full rounded-xl border bg-background p-4 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Write your Markdown here..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Live Preview</label>
            <div
              className="h-[468px] overflow-y-auto rounded-xl border bg-card p-6 prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
