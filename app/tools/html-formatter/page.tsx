"use client";

import { useState, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type IndentOption = "2" | "4" | "tab";

const VOID_ELEMENTS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

function formatHtml(raw: string, indentStr: string): string {
  const tokens: string[] = [];
  const regex = /<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z0-9-]+(?:\s+[^>]*)?\/?>|[^<]+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    const token = match[0].trim();
    if (token) tokens.push(token);
  }

  const lines: string[] = [];
  let depth = 0;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (token.startsWith("<!--") || token.startsWith("<!")) {
      lines.push(indentStr.repeat(depth) + token);
    } else if (token.startsWith("</")) {
      depth = Math.max(0, depth - 1);
      lines.push(indentStr.repeat(depth) + token);
    } else if (token.startsWith("<")) {
      const tagMatch = token.match(/^<([a-zA-Z0-9-]+)/);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : "";
      const isSelfClosing = token.endsWith("/>") || VOID_ELEMENTS.has(tagName);

      lines.push(indentStr.repeat(depth) + token);
      if (!isSelfClosing) {
        depth++;
      }
    } else {
      lines.push(indentStr.repeat(depth) + token);
    }
  }

  return lines.join("\n");
}

function minifyHtml(raw: string): string {
  return raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();
}

const guide = {
  slug: "html-formatter",
  steps: [
    "Paste your raw or minified HTML into the input area.",
    "Choose your preferred indentation (2 spaces, 4 spaces, or tabs).",
    "Click Format to pretty-print or Minify to strip whitespace and comments.",
  ],
  benefit: "Expand compact markup to follow nested sections or compress a small snippet for a template. Choose indentation to match the surrounding file.",
  questions: [
    ["Can I use tabs?", "Yes. The indentation choices also include two or four spaces."],
    ["Does this render the page?", "The result is formatted source code. Open your page separately to check the layout."],
    ["Can it fix missing tags?", "Formatting helps you spot structure. Repair incomplete markup in the source."],
    ["What happens to comments when I minify?", "Minification can strip comments. Keep your annotated copy."],
    ["Which parts should I check after formatting?", "Review inline text and blocks where spaces matter, such as preformatted code."],
  ],
  related: ["css-minifier", "markdown-to-html", "html-entity-encoder", "markdown-table-generator", "markdown-to-pdf", "text-diff", "meta-tag-generator"],
} satisfies ToolGuide;

export default function HtmlFormatterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [indent, setIndent] = useState<IndentOption>("2");
  const [copied, setCopied] = useState(false);

  const handleFormat = useCallback(() => {
    if (!input.trim()) return;
    const indentStr = indent === "tab" ? "\t" : " ".repeat(Number(indent));
    setOutput(formatHtml(input, indentStr));
  }, [input, indent]);

  const handleMinify = useCallback(() => {
    if (!input.trim()) return;
    setOutput(minifyHtml(input));
  }, [input]);

  const handleClear = useCallback(() => {
    setInput("");
    setOutput("");
    setCopied(false);
  }, []);

  const handleLoadSample = useCallback(() => {
    setInput(
      `<div class="card"><h2>Welcome to GriffinKit</h2><p>Format, indent, and minify HTML <strong>instantly</strong>.</p><ul><li>Fast</li><li>Private</li></ul></div>`
    );
    setOutput("");
  }, []);

  const handleCopy = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement("textarea");
      el.value = output;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [output]);

  return (
    <ToolPageWrapper
      toolName="HTML Formatter & Minifier"
      description="Format, indent, and minify HTML markup instantly in your browser. No data leaves your device."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="html-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Input HTML
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] text-[#737373]">Indent:</span>
              {(["2", "4", "tab"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setIndent(opt)}
                  className={cn(
                    "px-2.5 py-1 rounded-[6px] text-[12px] font-[500] transition-colors cursor-pointer",
                    indent === opt
                      ? "bg-[#0A0A0A] text-white"
                      : "bg-[#F5F5F5] text-[#525252] hover:bg-[#EBEBEB]"
                  )}
                >
                  {opt === "tab" ? "Tab" : `${opt} Spaces`}
                </button>
              ))}
            </div>
          </div>
          <textarea
            id="html-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={'<div class="card"><h2>Hello</h2><p>Paste your HTML here...</p></div>'}
            spellCheck={false}
            className="w-full h-52 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] leading-relaxed placeholder:text-[#9B9B9B] resize-y outline-none transition-colors duration-100 focus:bg-white focus:border-[#0A0A0A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleFormat}
            disabled={!input.trim()}
            className="px-4 py-2 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Format HTML
          </button>
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-4 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#6B6B6B] text-[13px] font-[400] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors cursor-pointer"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={handleMinify}
            disabled={!input.trim()}
            className="px-4 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#0A0A0A] text-[13px] font-[500] hover:bg-[#F5F5F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Minify HTML
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#737373] text-[13px] font-[500] hover:bg-[#F5F5F5] hover:text-[#0A0A0A] transition-colors cursor-pointer ml-auto"
          >
            Clear
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="html-output" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Output {output && <span className="text-[#737373] font-[400]">({output.length} chars)</span>}
            </label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!output}
              className="px-3 py-1.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:bg-[#F5F5F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {copied ? "Copied!" : "Copy Output"}
            </button>
          </div>
          <textarea
            id="html-output"
            value={output}
            readOnly
            placeholder="Formatted or minified HTML will appear here..."
            className="w-full h-56 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[13px] text-[#0A0A0A] leading-relaxed placeholder:text-[#9B9B9B] resize-y outline-none"
          />
        </div>
      </div>
    </ToolPageWrapper>
  );
}
