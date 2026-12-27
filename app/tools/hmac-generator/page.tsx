"use client";

import { useState, useEffect } from "react";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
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
      category="Developer"
      isFree={true}
      howItWorks={[
        "Enter the message you want to authenticate.",
        "Provide your secret key and choose the hash algorithm and output format.",
        "Your HMAC signature is computed locally using the Web Crypto API.",
      ]}
      relatedTools={[
        { name: "Hash Generator", slug: "hash-generator", desc: "Compute SHA-1, SHA-256, SHA-384, and SHA-512 digests" },
        { name: "Token Generator", slug: "token-generator", desc: "Generate cryptographically random API keys and tokens" },
        { name: "AES-GCM Encryptor", slug: "aes-encryptor", desc: "Encrypt and decrypt text with AES-256-GCM" },
      ]}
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
