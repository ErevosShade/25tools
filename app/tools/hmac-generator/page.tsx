"use client";

import { useState, useEffect } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const ALGORITHMS = ["SHA-256", "SHA-512", "SHA-384", "SHA-1"] as const;
type Algorithm = (typeof ALGORITHMS)[number];
type OutputFormat = "hex" | "base64";

function formatSignature(buffer: ArrayBuffer, format: OutputFormat): string {
  const bytes = new Uint8Array(buffer);
  if (format === "base64") {
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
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
      aria-label="Copy HMAC signature"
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
  slug: "hmac-generator",
  steps: [
    "Enter a sample message, preserving its spaces and line breaks.",
    "Use a disposable test key and choose the algorithm and output encoding for your test.",
    "Copy the generated value and compare it with your expected result.",
  ],
  benefit: "Generate expected signatures for test messages without adding debugging code to a webhook handler. Match the encoding your integration uses.",
  questions: [
    ["What inputs do I need?", "Supply a sample message and a disposable test secret."],
    ["Can I copy Base64 output?", "Yes. Choose Base64 or hexadecimal to match your test fixture."],
    ["Why do two signatures look different?", "Check that the message, secret, algorithm and output encoding all agree."],
    ["Does a final newline matter?", "Yes. A newline changes the message bytes used in the calculation."],
    ["Does this send a webhook?", "It calculates the value only. No request is made to your endpoint."],
  ],
  related: ["hash-generator", "crc32-checksum", "aes-encryptor", "token-generator", "base64-encoder", "jwt-reader"],
} satisfies ToolGuide;

export default function HmacGeneratorPage() {
  const [message, setMessage] = useState("");
  const [secret, setSecret] = useState("");
  const [algorithm, setAlgorithm] = useState<Algorithm>("SHA-256");
  const [format, setFormat] = useState<OutputFormat>("hex");
  const [computedSignature, setComputedSignature] = useState("");

  useEffect(() => {
    if (!message || !secret) return;
    let cancelled = false;
    (async () => {
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw",
        enc.encode(secret),
        { name: "HMAC", hash: algorithm },
        false,
        ["sign"]
      );
      const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
      if (!cancelled) {
        setComputedSignature(formatSignature(sig, format));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [message, secret, algorithm, format]);

  const signature = message && secret ? computedSignature : "";

  return (
    <ToolPageWrapper
      toolName="HMAC Generator"
      description="Generate keyed-hash message authentication codes (HMAC) using SHA-256, SHA-512, SHA-384, or SHA-1."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">Algorithm</label>
            <div className="flex gap-1.5 flex-wrap">
              {ALGORITHMS.map((alg) => (
                <button
                  key={alg}
                  type="button"
                  onClick={() => setAlgorithm(alg)}
                  className={cn(
                    "px-3 py-1.5 rounded-[6px] border text-[12px] font-[500] transition-colors",
                    algorithm === alg
                      ? "bg-[#0A0A0A] border-[#0A0A0A] text-white"
                      : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
                  )}
                >
                  {alg}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">Output Format</label>
            <div className="flex gap-1.5">
              {(["hex", "base64"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={cn(
                    "px-3 py-1.5 rounded-[6px] border text-[12px] font-[500] uppercase transition-colors",
                    format === fmt
                      ? "bg-[#0A0A0A] border-[#0A0A0A] text-white"
                      : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
                  )}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="hmac-secret" className="text-[13px] font-[500] text-[#0A0A0A]">
            Secret Key
          </label>
          <input
            id="hmac-secret"
            type="text"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="Enter secret key..."
            className="w-full h-10 px-3 rounded-[10px] border border-[#E5E5E5] bg-white text-[14px] text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none focus:border-[#0A0A0A] font-mono"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="hmac-message" className="text-[13px] font-[500] text-[#0A0A0A]">
            Message
          </label>
          <textarea
            id="hmac-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter message to sign..."
            rows={4}
            className="w-full p-3 rounded-[10px] border border-[#E5E5E5] bg-white text-[14px] text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none focus:border-[#0A0A0A] resize-y font-mono"
          />
        </div>

        <div className="flex flex-col gap-1.5 p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-[600] text-[#0A0A0A]">
              HMAC-{algorithm} ({format.toUpperCase()})
            </span>
            {signature && <CopyBtn text={signature} />}
          </div>
          <p className="font-mono text-[13px] text-[#0A0A0A] break-all m-0 leading-relaxed min-h-[20px]">
            {signature || <span className="text-[#9B9B9B]">Enter both a secret key and a message...</span>}
          </p>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
