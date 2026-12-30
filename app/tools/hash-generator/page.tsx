"use client";

import { useState, useEffect } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const ALGORITHMS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
type Algorithm = (typeof ALGORITHMS)[number];

function bufferToHex(buffer: ArrayBuffer, uppercase: boolean): string {
  const bytes = new Uint8Array(buffer);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return uppercase ? hex.toUpperCase() : hex;
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      aria-label="Copy hash"
      className={cn(
        "h-6 px-2 rounded-[5px] border text-[11px] font-[500] leading-none transition-colors duration-100 shrink-0",
        copied
          ? "bg-green-50 border-green-200 text-green-700"
          : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
      )}
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

const EMPTY_HASHES: Record<Algorithm, string> = {
  "SHA-1": "",
  "SHA-256": "",
  "SHA-384": "",
  "SHA-512": "",
};

const guide = {
  slug: "hash-generator",
  steps: [
    "Enter or paste any text into the input box.",
    "Hashes for SHA-1, SHA-256, SHA-384, and SHA-512 are computed locally in real time.",
    "Toggle uppercase or lowercase hex output and click Copy on any digest.",
  ],
  benefit: "Compare several digest formats for the same sample text without running a separate command for each one.",
  questions: [
    ["Which outputs appear?", "The tool shows SHA-1, SHA-256, SHA-384 and SHA-512 hexadecimal digests."],
    ["Does uppercase change the value?", "It changes only the letter case of the hexadecimal representation."],
    ["Why is my result different from another tool?", "Compare the input bytes, including trailing newlines, spaces and text encoding."],
    ["Can I select a file here?", "This panel accepts text. Pasting a filename only hashes the name."],
    ["Why is there a result for an empty box?", "An empty input is a defined sequence of zero bytes and has its own digest."],
  ],
  related: ["hmac-generator", "crc32-checksum", "aes-encryptor", "token-generator", "base64-encoder", "jwt-reader"],
} satisfies ToolGuide;

export default function HashGeneratorPage() {
  const [input, setInput] = useState("");
  const [uppercase, setUppercase] = useState(false);
  const [computedHashes, setComputedHashes] = useState<Record<Algorithm, string>>(EMPTY_HASHES);

  useEffect(() => {
    if (!input) return;
    let cancelled = false;
    (async () => {
      const data = new TextEncoder().encode(input);
      const results = await Promise.all(
        ALGORITHMS.map(async (alg) => {
          const digest = await crypto.subtle.digest(alg, data);
          return [alg, bufferToHex(digest, uppercase)] as const;
        })
      );
      if (!cancelled) {
        setComputedHashes(Object.fromEntries(results) as Record<Algorithm, string>);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [input, uppercase]);

  const hashes = input ? computedHashes : EMPTY_HASHES;

  return (
    <ToolPageWrapper
      toolName="Hash Generator"
      description="Generate SHA-1, SHA-256, SHA-384, and SHA-512 cryptographic hashes in your browser using the Web Crypto API."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="hash-input" className="text-[13px] font-[500] text-[#0A0A0A]">
              Input Text
            </label>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-1.5 text-[12px] text-[#6B6B6B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={uppercase}
                  onChange={(e) => setUppercase(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#0A0A0A] cursor-pointer"
                />
                Uppercase
              </label>
              {input && (
                <button
                  type="button"
                  onClick={() => setInput("")}
                  className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            id="hash-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or paste text to hash..."
            rows={4}
            className="w-full p-3 rounded-[10px] border border-[#E5E5E5] bg-white text-[14px] text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none focus:border-[#0A0A0A] resize-y font-mono"
          />
        </div>

        <div className="flex flex-col gap-3">
          {ALGORITHMS.map((alg) => (
            <div
              key={alg}
              className="flex flex-col gap-1.5 p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-[600] text-[#0A0A0A] tracking-wide">
                  {alg}
                </span>
                {hashes[alg] && <CopyBtn text={hashes[alg]} />}
              </div>
              <p className="font-mono text-[13px] text-[#0A0A0A] break-all m-0 leading-relaxed min-h-[20px]">
                {hashes[alg] || <span className="text-[#9B9B9B]">—</span>}
              </p>
            </div>
          ))}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
