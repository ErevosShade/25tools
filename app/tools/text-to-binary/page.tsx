"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type Mode = "text-to-binary" | "binary-to-text";

function textToBinary(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return Array.from(bytes)
    .map((b) => b.toString(2).padStart(8, "0"))
    .join(" ");
}

function binaryToText(binary: string): { result: string; error?: string } {
  const cleaned = binary.trim().replace(/\s+/g, "");
  if (!cleaned) return { result: "" };
  if (/[^01]/.test(cleaned)) {
    return { result: "", error: "Binary input can only contain 0s, 1s, and spaces." };
  }
  const chunks = binary.trim().includes(" ")
    ? binary.trim().split(/\s+/)
    : cleaned.match(/.{1,8}/g) ?? [];
  try {
    const bytes = new Uint8Array(
      chunks.map((chunk) => {
        const val = parseInt(chunk, 2);
        if (Number.isNaN(val) || val > 255) throw new Error("Invalid byte");
        return val;
      })
    );
    return { result: new TextDecoder().decode(bytes) };
  } catch {
    return { result: "", error: "Invalid binary sequence." };
  }
}

const guide = {
  slug: "text-to-binary",
  steps: [
    "Choose Text → Binary or Binary → Text mode.",
    "Paste or type your input in the box below.",
    "Copy the converted binary or decoded text with one click.",
  ],
  benefit: "Inspect the bytes behind a piece of text and convert them back in the same panel. This makes the difference between characters and bytes visible.",
  questions: [
    ["Which encoding is used?", "Text is represented as UTF-8 bytes."],
    ["What does a capital A look like?", "Its byte is 01000001."],
    ["Why does one emoji produce several groups?", "A single Unicode character can take several bytes in UTF-8."],
    ["How do I enter binary?", "Use groups of eight bits, containing only zeros and ones."],
    ["Why do I get an unexpected symbol?", "Check for a missing bit or an incomplete group of UTF-8 bytes."],
  ],
  related: ["base64-encoder", "html-entity-encoder", "url-encoder", "rot13-caesar-cipher", "morse-code-translator", "number-base-converter", "image-to-base64"],
} satisfies ToolGuide;

export default function TextToBinaryPage() {
  const [mode, setMode] = useState<Mode>("text-to-binary");
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: undefined };
    if (mode === "text-to-binary") {
      return { output: textToBinary(input), error: undefined };
    }
    const res = binaryToText(input);
    return { output: res.result, error: res.error };
  }, [input, mode]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="Text to Binary Converter"
      description="Convert plain text to 8-bit binary (UTF-8 / ASCII) or decode binary back to readable text."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {(
              [
                { id: "text-to-binary", label: "Text → Binary" },
                { id: "binary-to-text", label: "Binary → Text" },
              ] as const
            ).map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  setInput("");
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
                  mode === "text-to-binary"
                    ? "Hello, World!"
                    : "01001000 01100101 01101100 01101100 01101111"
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
            {mode === "text-to-binary" ? "Text Input" : "Binary Input (8-bit bytes)"}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "text-to-binary"
                ? "Type or paste text (e.g. Hello World)..."
                : "Paste binary (e.g. 01001000 01101001)..."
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
              {mode === "text-to-binary" ? "Binary Output" : "Text Output"}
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
