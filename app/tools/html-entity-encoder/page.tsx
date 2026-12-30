"use client";

import { useState, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

const NAMED_ENCODE: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const NAMED_DECODE: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00A0",
  copy: "©",
  reg: "®",
  trade: "™",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  laquo: "«",
  raquo: "»",
  bull: "•",
  euro: "€",
  pound: "£",
  yen: "¥",
  cent: "¢",
};

function encodeEntities(text: string, encodeNonAscii: boolean): string {
  return text.replace(/[&<>"']|[\u0080-\uFFFF]/g, (ch) => {
    if (NAMED_ENCODE[ch]) return NAMED_ENCODE[ch];
    if (encodeNonAscii) {
      const code = ch.codePointAt(0);
      return code !== undefined ? `&#${code};` : ch;
    }
    return ch;
  });
}

function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&([a-zA-Z]+);/g, (full, name) => NAMED_DECODE[name] ?? full);
}

const guide = {
  slug: "html-entity-encoder",
  steps: [
    "Paste plain text or HTML-encoded text into the input area.",
    "Click Encode to convert special characters to HTML entities, or Decode to reverse them.",
    "Copy the result with one click.",
  ],
  benefit: "Prepare code samples for a webpage without replacing each angle bracket by hand. Decode a sample to check what the reader will see.",
  questions: [
    ["How do I display an HTML tag as text?", "Encode the tag so its angle brackets become entities."],
    ["Why does an ampersand turn into &amp;?", "The ampersand starts an entity. Encoding it preserves a literal ampersand."],
    ["Can I decode numeric entities?", "Decimal and hexadecimal character references are supported."],
    ["What does the non-ASCII option do?", "It can turn characters outside the basic ASCII range into numeric references."],
    ["Why do I see &amp;lt;?", "An existing entity was encoded again. Start from the plain text or decode one layer."],
  ],
  related: ["html-formatter", "markdown-to-html", "url-encoder", "json-escape-unescape", "text-diff", "base64-encoder"],
} satisfies ToolGuide;

export default function HtmlEntityEncoderPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [encodeNonAscii, setEncodeNonAscii] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleEncode = useCallback(() => {
    if (!input) return;
    setOutput(encodeEntities(input, encodeNonAscii));
  }, [input, encodeNonAscii]);

  const handleDecode = useCallback(() => {
    if (!input) return;
    setOutput(decodeEntities(input));
  }, [input]);

  const handleClear = useCallback(() => {
    setInput("");
    setOutput("");
    setCopied(false);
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
      toolName="HTML Entity Encoder / Decoder"
      description="Encode special characters into HTML entities or decode HTML entities back to plain text safely in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="entity-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
                Input
              </label>
              <button
                type="button"
                onClick={() => {
                  setInput('<div class="card">Price: €49 &amp; 5 < 10 — "Special" © 2026</div>');
                  setOutput("");
                }}
                className="px-2 py-0.5 rounded-[5px] border border-[#E5E5E5] bg-[#FAFAFA] text-[11px] font-[500] text-[#525252] hover:bg-[#F5F5F5] hover:text-[#0A0A0A] cursor-pointer"
              >
                Sample
              </button>
            </div>
            <label className="inline-flex items-center gap-1.5 text-[12px] text-[#525252] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={encodeNonAscii}
                onChange={(e) => setEncodeNonAscii(e.target.checked)}
                className="accent-[#0A0A0A] rounded"
              />
              Encode non-ASCII characters (&#...;)
            </label>
          </div>
          <textarea
            id="entity-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='<div class="note">5 &lt; 10 &amp; "hello"</div>'
            spellCheck={false}
            className="w-full h-44 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] leading-relaxed placeholder:text-[#9B9B9B] resize-y outline-none transition-colors duration-100 focus:bg-white focus:border-[#0A0A0A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleEncode}
            disabled={!input}
            className="px-4 py-2 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Encode Entities
          </button>
          <button
            type="button"
            onClick={handleDecode}
            disabled={!input}
            className="px-4 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[#0A0A0A] text-[13px] font-[500] hover:bg-[#F5F5F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Decode Entities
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
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="entity-output" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              Output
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
            id="entity-output"
            value={output}
            readOnly
            placeholder="Result will appear here..."
            className="w-full h-44 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] font-mono text-[13px] text-[#0A0A0A] leading-relaxed placeholder:text-[#9B9B9B] resize-y outline-none"
          />
        </div>
      </div>
    </ToolPageWrapper>
  );
}
