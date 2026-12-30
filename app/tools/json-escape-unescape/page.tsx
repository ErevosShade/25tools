"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Mode = "escape" | "unescape";

const guide = {
  slug: "json-escape-unescape",
  steps: [
    "Select Escape to convert quotes, newlines, and backslashes into JSON-safe sequences.",
    "Select Unescape to decode a JSON-escaped string back to readable text.",
    "Copy the result directly into your code or JSON payload.",
  ],
  benefit: "Prepare a text fragment for a JSON string field. The preview helps you see exactly which characters changed when a paragraph is placed on one line.",
  questions: [
    ["What gets escaped?", "Quotes, backslashes and control characters such as newlines are represented with JSON escapes."],
    ["Does the result include outer quotation marks?", "Escape returns the string contents. Add the surrounding quotes when inserting it into JSON."],
    ["Can I turn escapes back into readable text?", "Switch to Unescape and paste the escaped contents."],
    ["Why are there so many backslashes?", "Escaping the same value twice also escapes the first set of backslashes."],
    ["Can I format a full JSON document here?", "Use JSON Formatter for complete documents. This tool handles a string value."],
  ],
  related: ["json-formatter", "text-diff", "json-to-typescript", "json-to-csv", "csv-to-json", "json-yaml-converter", "xml-formatter"],
} satisfies ToolGuide;

export default function JsonEscapeUnescapePage() {
  const [mode, setMode] = useState<Mode>("escape");
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: undefined };
    if (mode === "escape") {
      // JSON.stringify wraps in quotes; strip outer quotes for raw escaped string
      const escaped = JSON.stringify(input).slice(1, -1);
      return { output: escaped, error: undefined };
    }
    try {
      const trimmed = input.trim();
      const wrapped =
        trimmed.startsWith('"') && trimmed.endsWith('"')
          ? trimmed
          : `"${trimmed}"`;
      const unescaped = JSON.parse(wrapped);
      if (typeof unescaped !== "string") {
        return { output: String(unescaped), error: undefined };
      }
      return { output: unescaped, error: undefined };
    } catch {
      return {
        output: "",
        error: "Invalid JSON-escaped string. Check for unescaped quotes or invalid escape sequences.",
      };
    }
  }, [input, mode]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="JSON Escape & Unescape"
      description="Escape special characters for JSON strings or unescape JSON-encoded text back to plain text."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {(
              [
                { id: "escape", label: "Escape String" },
                { id: "unescape", label: "Unescape String" },
              ] as const
            ).map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  setCopied(false);
                }}
                className={cn(
                  "h-8 px-3.5 rounded-[8px] border text-[13px] font-[500] leading-none transition-colors",
                  mode === id
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setInput(
                  mode === "escape"
                    ? 'Line 1: "Hello World"\nPath: C:\\Users\\demo'
                    : 'Line 1: \\"Hello World\\"\\nPath: C:\\\\Users\\\\demo'
                )
              }
              className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#737373] hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
            >
              Sample
            </button>
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#737373] hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
            {mode === "escape" ? "Raw Text" : "JSON-Escaped String"}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "escape"
                ? 'Paste text with "quotes", newlines, or \\backslashes...'
                : 'Paste escaped string e.g. Hello\\n\\"World\\"'
            }
            rows={5}
            className="w-full p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[13px] text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#0A0A0A] focus:bg-white transition-colors resize-y"
          />
        </div>

        {error && (
          <div className="p-3 rounded-[8px] border border-red-200 bg-red-50 text-[13px] text-red-700">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              {mode === "escape" ? "Escaped Output" : "Unescaped Output"}
            </label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!output}
              className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <textarea
            readOnly
            value={output}
            placeholder="Result will appear here..."
            rows={5}
            className="w-full p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[13px] text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:outline-none resize-y"
          />
        </div>
      </div>
    </ToolPageWrapper>
  );
}
