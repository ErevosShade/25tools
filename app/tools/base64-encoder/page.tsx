"use client";

import { useState, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";


type Tab = "encode" | "decode";
type Charset = "utf-8" | "iso-8859-1" | "windows-1252" | "ascii";

const CHARSETS: { value: Charset; label: string }[] = [
  { value: "utf-8", label: "UTF-8 (Default)" },
  { value: "iso-8859-1", label: "ISO-8859-1 (Latin-1)" },
  { value: "windows-1252", label: "Windows-1252" },
  { value: "ascii", label: "ASCII" },
];

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

const guide = {
  slug: "base64-encoder",
  steps: [
    "Choose Encode for plain text or Decode for an existing Base64 value.",
    "Select the character set. Use UTF-8 unless the source requires another encoding.",
    "Paste the input, check the result and copy the output.",
  ],
  benefit: "Switching direction and character set in one place makes it easy to check a text payload before putting it in a test fixture.",
  questions: [
    ["What should I see for Hello?", "Encoding Hello without a line break gives SGVsbG8= in UTF-8."],
    ["Why do accented letters look wrong?", "Decode with the same character set used to create the original bytes."],
    ["What is the equals sign for?", "It pads the final Base64 group. Keep it when copying a padded value."],
    ["Can I use this for images?", "Use Image to Base64 for files. This panel works with text."],
    ["Is Base64 private?", "Anyone with the encoded value can decode it. Keep sensitive content out of shared examples."],
  ],
  related: ["text-to-binary", "html-entity-encoder", "url-encoder", "rot13-caesar-cipher", "morse-code-translator", "number-base-converter", "image-to-base64"],
} satisfies ToolGuide;

export default function Base64EncoderPage() {
  const [tab,     setTab]     = useState<Tab>("encode");
  const [charset, setCharset] = useState<Charset>("utf-8");
  const [input,   setInput]   = useState("");
  const [copied,  setCopied]  = useState(false);

  const output = useCallback((): { value: string; error: string } => {
    if (!input.trim()) return { value: "", error: "" };
    try {
      if (tab === "encode") {
        if (charset === "utf-8") {
          return { value: bytesToBase64(new TextEncoder().encode(input)), error: "" };
        }
        const maxCode = charset === "ascii" ? 127 : 255;
        const bytes = new Uint8Array(input.length);
        for (let i = 0; i < input.length; i++) {
          const code = input.charCodeAt(i);
          if (code > maxCode) {
            return { value: "", error: `Character "${input[i]}" is not valid in ${charset.toUpperCase()}.` };
          }
          bytes[i] = code;
        }
        return { value: bytesToBase64(bytes), error: "" };
      }

      const bytes = base64ToBytes(input);
      const decoded = new TextDecoder(charset, { fatal: true }).decode(bytes);
      return { value: decoded, error: "" };
    } catch {
      return {
        value: "",
        error:
          tab === "decode"
            ? `Invalid Base64 string or incompatible with ${charset.toUpperCase()}.`
            : "Encoding failed.",
      };
    }
  }, [input, tab, charset]);

  const { value: outputValue, error } = output();

  const handleCopy = async () => {
    if (!outputValue) return;
    await navigator.clipboard.writeText(outputValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTabChange = (t: Tab) => {
    setTab(t);
    setInput("");
    setCopied(false);
  };

  const handleLoadSample = () => {
    setInput(
      tab === "encode"
        ? "Hello, GriffinKit! Fast, private, client-side utilities."
        : "SGVsbG8sIDI1dG9vbHMhIEZhc3QsIHByaXZhdGUsIGNsaWVudC1zaWRlIHV0aWxpdGllcy4="
    );
    setCopied(false);
  };

  const handleClear = () => {
    setInput("");
    setCopied(false);
  };

  return (
    <ToolPageWrapper
      toolName="Base64 Encoder"
      description="Encode text to Base64 or decode Base64 strings back to plain text, instantly in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">

        {/* Tabs + Charset */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1 p-1 bg-[#F5F5F5] rounded-[8px] w-fit">
            {(["encode","decode"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleTabChange(t)}
                className={cn(
                  "px-4 h-7 rounded-[6px] text-[13px] font-[500] leading-none capitalize transition-colors duration-100",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-1",
                  tab === t
                    ? "bg-white text-[#0A0A0A] shadow-sm"
                    : "text-[#6B6B6B] hover:text-[#0A0A0A]"
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="base64-charset" className="text-[12px] font-[500] text-[#6B6B6B]">
              Charset:
            </label>
            <select
              id="base64-charset"
              value={charset}
              onChange={(e) => setCharset(e.target.value as Charset)}
              className="h-8 px-2.5 text-[12px] font-[500] bg-white text-[#0A0A0A] border border-[#E5E5E5] rounded-[6px] focus:outline-none focus:border-[#0A0A0A]"
            >
              {CHARSETS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Input */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label htmlFor="base64-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              {tab === "encode" ? "Plain text" : "Base64 string"}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="h-7 px-3 rounded-[6px] bg-white text-[#6B6B6B] border border-[#E5E5E5] text-[12px] font-[400] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors duration-100"
              >
                Load Sample
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={!input}
                className="h-7 px-3 rounded-[6px] bg-white text-[#6B6B6B] border border-[#E5E5E5] text-[12px] font-[400] hover:border-[#0A0A0A] hover:text-[#0A0A0A] disabled:text-[#9B9B9B] disabled:cursor-not-allowed transition-colors duration-100"
              >
                Clear
              </button>
            </div>
          </div>
          <textarea
            id="base64-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={tab === "encode" ? "Enter text to encode..." : "Enter Base64 to decode..."}
            spellCheck={false}
            className={cn(
              "w-full h-36 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5]",
              "bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] leading-relaxed",
              "placeholder:text-[#9B9B9B] resize-y outline-none",
              "focus:bg-white focus:border-[#0A0A0A] transition-colors duration-100"
            )}
          />
        </div>

        {/* Output */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              {tab === "encode" ? "Base64 output" : "Decoded text"}
            </label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!outputValue}
              className={cn(
                "h-7 px-3 rounded-[6px] border text-[12px] font-[500] leading-none transition-colors duration-100",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-1",
                copied
                  ? "bg-green-50 border-green-200 text-green-700"
                  : "bg-white border-[#E5E5E5] text-[#0A0A0A] hover:border-[#0A0A0A]",
                "disabled:text-[#9B9B9B] disabled:border-[#E5E5E5] disabled:cursor-not-allowed"
              )}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          {error ? (
            <p className="text-[13px] text-red-500 font-mono m-0">{error}</p>
          ) : (
            <textarea
              readOnly
              value={outputValue}
              placeholder="Output will appear here..."
              className={cn(
                "w-full h-36 px-3.5 py-3 rounded-[8px] border border-[#E5E5E5]",
                "bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] leading-relaxed",
                "placeholder:text-[#9B9B9B] resize-y outline-none cursor-default"
              )}
            />
          )}
        </div>

      </div>
    </ToolPageWrapper>
  );
}