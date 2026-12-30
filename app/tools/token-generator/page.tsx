"use client";

import { useState, useCallback, useEffect } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type TokenFormat = "hex" | "base64url" | "alphanumeric";

const ALPHANUM = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function generateToken(bytesLength: number, format: TokenFormat, prefix: string): string {
  if (format === "alphanumeric") {
    const arr = new Uint32Array(bytesLength);
    crypto.getRandomValues(arr);
    const body = Array.from(arr)
      .map((n) => ALPHANUM[n % ALPHANUM.length])
      .join("");
    return prefix + body;
  }

  const bytes = new Uint8Array(bytesLength);
  crypto.getRandomValues(bytes);

  if (format === "hex") {
    const hex = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return prefix + hex;
  }

  // base64url
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64url = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return prefix + b64url;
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
      aria-label="Copy token"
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

const guide = {
  slug: "token-generator",
  steps: [
    "Choose Hex, Base64URL or Alphanumeric to match the input format you need.",
    "Set the length and count. Add a prefix such as demo_ if useful.",
    "Generate the values and copy the sample you need.",
  ],
  benefit: "Make sample identifiers that match your application’s prefix and character rules. Switch formats without changing a generator script.",
  questions: [
    ["Which formats can I choose?", "Hex, Base64URL and alphanumeric output are available."],
    ["Why do lengths vary across formats?", "Hex represents each byte with two characters. Base64URL groups bytes differently."],
    ["Can I add a recognizable prefix?", "Enter a label such as demo_ so test values are easy to identify."],
    ["Can I make a batch?", "Choose the number of results before generating."],
    ["Does a generated token grant access to a service?", "No. It is a random string. Only the service can issue credentials it recognizes."],
  ],
  related: ["password-generator", "passphrase-generator", "password-strength", "uuid-generator", "hash-generator", "aes-encryptor", "wifi-qr-generator"],
} satisfies ToolGuide;

export default function TokenGeneratorPage() {
  const [format, setFormat] = useState<TokenFormat>("hex");
  const [length, setLength] = useState(32);
  const [prefix, setPrefix] = useState("");
  const [count, setCount] = useState(1);
  const [tokens, setTokens] = useState<string[]>([]);

  const generate = useCallback(() => {
    setTokens(Array.from({ length: count }, () => generateToken(length, format, prefix)));
  }, [count, length, format, prefix]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setTokens(Array.from({ length: count }, () => generateToken(length, format, prefix)));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [count, length, format, prefix]);

  return (
    <ToolPageWrapper
      toolName="Token Generator"
      description="Generate cryptographically secure random tokens, API keys, and secrets using crypto.getRandomValues."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">Format</label>
            <div className="flex gap-1.5">
              {(
                [
                  { id: "hex", label: "Hex" },
                  { id: "base64url", label: "Base64URL" },
                  { id: "alphanumeric", label: "Alphanumeric" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormat(f.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-[6px] border text-[12px] font-[500] transition-colors",
                    format === f.id
                      ? "bg-[#0A0A0A] border-[#0A0A0A] text-white"
                      : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="token-prefix" className="text-[13px] font-[500] text-[#0A0A0A]">
              Prefix (optional)
            </label>
            <input
              id="token-prefix"
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="e.g. sk_live_"
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none focus:border-[#0A0A0A] font-mono"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between leading-none">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">
              {format === "alphanumeric" ? "Character Length" : "Random Bytes"}
            </label>
            <span className="text-[13px] font-[500] text-[#0A0A0A] tabular-nums">{length}</span>
          </div>
          <input
            type="range"
            min={16}
            max={64}
            step={1}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full h-1.5 appearance-none rounded-full bg-[#E5E5E5] cursor-pointer accent-[#0A0A0A]"
          />
          <div className="flex justify-between text-[11px] text-[#9B9B9B]">
            <span>16</span>
            <span>64</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-[500] text-[#0A0A0A] mr-1">Count:</span>
            {[1, 5, 10].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCount(c)}
                className={cn(
                  "px-2.5 py-1 rounded-[6px] border text-[12px] font-[500] transition-colors",
                  count === c
                    ? "bg-[#0A0A0A] border-[#0A0A0A] text-white"
                    : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
                )}
              >
                {c}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={generate}
            className="h-9 px-3.5 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] transition-colors"
          >
            Regenerate
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {tokens.map((tok, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 p-3.5 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]"
            >
              <p className="font-mono text-[13px] text-[#0A0A0A] break-all m-0 leading-snug">
                {tok}
              </p>
              <CopyBtn text={tok} />
            </div>
          ))}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
