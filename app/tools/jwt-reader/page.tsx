"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";
import { Copy, Check, Trash2, ShieldCheck, ShieldAlert, CheckCircle2, XCircle } from "lucide-react";

interface JwtParts {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
}

function base64UrlDecode(str: string): string {
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  return decodeURIComponent(
    atob(padded)
      .split("")
      .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
      .join("")
  );
}

function formatTimestamp(unix: number): string {
  return new Date(unix * 1000).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

function CopyIconButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!text}
      title={copied ? "Copied" : label}
      aria-label={copied ? "Copied" : label}
      className={cn(
        "inline-flex items-center justify-center w-7 h-7 rounded-[6px] border transition-colors duration-100 cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        copied
          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
          : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
      )}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTUxNjIzOTAyMiwiZXhwIjoxOTk5OTk5OTk5fQ.AjE9WUsrgMiXmP7qTwD2ZbklKXRUI5MGB_w9cH2nA-s";

const guide = {
  slug: "jwt-reader",
  steps: [
    "Inspect the sample token or paste a test token from your own application.",
    "Check the decoded header, payload and expiry information.",
    "For a supported HMAC test token, use its matching test secret to check the signature separately.",
  ],
  benefit: "Check a sample token’s claims, expiry and signature status together while testing your own application. It keeps decoding separate from verification.",
  questions: [
    ["What are the three sections?", "A signed token contains a header, a payload and a signature separated by dots."],
    ["Does reading the payload prove it is genuine?", "Decoding only displays the data. Verification is a separate check."],
    ["Which signatures can I verify?", "The panel supports HS256, HS384 and HS512 using a matching test secret."],
    ["What does exp represent?", "It is an expiry time in Unix seconds. Tokens without this claim have no expiry time to display."],
    ["Should I use a production token?", "Use a synthetic test token. Live tokens and signing secrets should stay in your application’s trusted environment."],
  ],
  related: ["jwt-generator", "base64-encoder", "json-formatter", "timestamp-converter", "hmac-generator", "hash-generator"],
} satisfies ToolGuide;

export default function JwtReaderPage() {
  const [input, setInput] = useState(SAMPLE_JWT);
  const [decoded, setDecoded] = useState<JwtParts | null>(() => {
    try {
      const parts = SAMPLE_JWT.split(".");
      return {
        header: JSON.parse(base64UrlDecode(parts[0])),
        payload: JSON.parse(base64UrlDecode(parts[1])),
        signature: parts[2],
      };
    } catch {
      return null;
    }
  });
  const [error, setError] = useState("");
  const [secret, setSecret] = useState("your-256-bit-secret");
  const [isBase64Secret, setIsBase64Secret] = useState(false);
  const [sigStatus, setSigStatus] = useState<"idle" | "valid" | "invalid" | "unsupported">("idle");
  const [headerTab, setHeaderTab] = useState<"json" | "claims">("json");
  const [payloadTab, setPayloadTab] = useState<"json" | "claims">("json");

  useEffect(() => {
    let cancelled = false;
    async function verifySig() {
      if (!decoded || !secret.trim()) {
        if (!cancelled) setSigStatus("idle");
        return;
      }
      const alg = String(decoded.header?.alg || "");
      const hashMap: Record<string, string> = {
        HS256: "SHA-256",
        HS384: "SHA-384",
        HS512: "SHA-512",
      };
      const hash = hashMap[alg];
      if (!hash) {
        if (!cancelled) setSigStatus("unsupported");
        return;
      }
      try {
        const parts = input.trim().split(".");
        if (parts.length !== 3) return;
        const enc = new TextEncoder();
        let keyBytes: Uint8Array;
        if (isBase64Secret) {
          const b64 = secret.trim().replace(/-/g, "+").replace(/_/g, "/");
          const pad = b64.padEnd(b64.length + ((4 - (b64.length % 4)) % 4), "=");
          keyBytes = Uint8Array.from(atob(pad), (c) => c.charCodeAt(0));
        } else {
          keyBytes = enc.encode(secret);
        }
        const key = await crypto.subtle.importKey(
          "raw",
          keyBytes as BufferSource,
          { name: "HMAC", hash },
          false,
          ["verify"]
        );
        const sigB64 = parts[2].replace(/-/g, "+").replace(/_/g, "/");
        const sigPad = sigB64.padEnd(sigB64.length + ((4 - (sigB64.length % 4)) % 4), "=");
        const sigBytes = Uint8Array.from(atob(sigPad), (c) => c.charCodeAt(0));
        const ok = await crypto.subtle.verify(
          "HMAC",
          key,
          sigBytes,
          enc.encode(`${parts[0]}.${parts[1]}`)
        );
        if (!cancelled) setSigStatus(ok ? "valid" : "invalid");
      } catch {
        if (!cancelled) setSigStatus("invalid");
      }
    }
    verifySig();
    return () => {
      cancelled = true;
    };
  }, [decoded, input, secret, isBase64Secret]);

  const decode = useCallback((raw: string) => {
    const token = raw.trim();
    if (!token) {
      setDecoded(null);
      setError("");
      return;
    }
    const parts = token.split(".");
    if (parts.length !== 3) {
      setError("Invalid JWT format — expected 3 parts separated by dots.");
      setDecoded(null);
      return;
    }
    try {
      const header = JSON.parse(base64UrlDecode(parts[0]));
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      setDecoded({ header, payload, signature: parts[2] });
      setError("");
    } catch {
      setError("Invalid JWT format — could not decode token.");
      setDecoded(null);
    }
  }, []);

  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  const handleChange = (val: string) => {
    setNow(Math.floor(Date.now() / 1000));
    setInput(val);
    decode(val);
  };

  const tokenParts = input.trim().split(".");

  return (
    <ToolPageWrapper
      toolName="JWT Reader"
      description="Decode, validate, and verify JSON Web Tokens (JWT) instantly in your browser. Nothing leaves your device."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-[#6B6B6B] m-0">
            Paste a JWT below that you&apos;d like to decode, validate, and verify.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleChange(SAMPLE_JWT)}
              className="h-8 px-3 rounded-[7px] border border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-800/70 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-900/60 text-[12px] font-[500] transition-colors cursor-pointer whitespace-nowrap"
            >
              Generate example
            </button>
            <Link prefetch={false}
              href="/tools/jwt-generator"
              className="h-8 px-3 rounded-[7px] border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-900/60 text-[12px] font-[500] inline-flex items-center transition-colors whitespace-nowrap"
            >
              JWT Encoder →
            </Link>
          </div>
        </div>

        {/* Main 2-Column Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* LEFT COLUMN: Encoded Token */}
          <div className="min-w-0 flex flex-col border border-[#E5E5E5] rounded-[12px] bg-white overflow-hidden">
            <div className="flex flex-col gap-1.5 px-4 py-3 border-b border-[#E5E5E5] bg-[#FAFAFA]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-[600] text-[#0A0A0A] uppercase tracking-[0.04em] whitespace-nowrap">
                  Encoded Token
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <CopyIconButton text={input} />
                  <button
                    type="button"
                    onClick={() => {
                      setInput("");
                      setDecoded(null);
                      setError("");
                    }}
                    disabled={!input}
                    title="Clear token"
                    className={cn(
                      "inline-flex items-center gap-1 h-7 px-2 rounded-[6px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B]",
                      "hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors cursor-pointer",
                      "disabled:opacity-40 disabled:cursor-not-allowed"
                    )}
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col p-4 gap-3">
              <textarea
                id="jwt-input"
                value={input}
                onChange={(e) => handleChange(e.target.value)}
                placeholder="Paste your JWT token here — eyJhbGciOiJIUzI1NiJ9..."
                spellCheck={false}
                rows={14}
                className={cn(
                  "w-full flex-1 min-h-[280px] p-3.5 rounded-[8px] border font-mono text-[12.5px] leading-relaxed resize-y outline-none transition-colors",
                  "bg-[#FAFAFA] text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:bg-white",
                  error ? "border-red-300 focus:border-red-500" : "border-[#E5E5E5] focus:border-[#0A0A0A]"
                )}
              />

              {/* Color-coded segment preview when valid */}
              {decoded && tokenParts.length === 3 && (
                <>
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[#6B6B6B] pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      Header
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-violet-500" />
                      Payload
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-cyan-600" />
                      Signature
                    </span>
                  </div>
                  <div className="p-3 rounded-[8px] bg-[#FAFAFA] border border-[#E5E5E5] font-mono text-[11.5px] break-all leading-relaxed">
                    <span className="text-rose-600">{tokenParts[0]}</span>
                    <span className="text-[#9B9B9B]">.</span>
                    <span className="text-violet-600">{tokenParts[1]}</span>
                    <span className="text-[#9B9B9B]">.</span>
                    <span className="text-cyan-700">{tokenParts[2]}</span>
                  </div>
                </>
              )}

              {error && (
                <div className="px-3.5 py-2.5 rounded-[8px] border border-red-200 bg-red-50">
                  <p className="text-[12.5px] text-red-600 font-[500] m-0">{error}</p>
                </div>
              )}
            </div>

            {/* Bottom Status Bar */}
            <div className="px-4 py-2.5 border-t border-[#E5E5E5] bg-[#FAFAFA] flex flex-wrap items-center gap-4 text-[12px]">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 font-[500]",
                  decoded ? "text-emerald-700" : error ? "text-red-600" : "text-[#6B6B6B]"
                )}
              >
                {decoded ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                {decoded ? "Valid JWT" : error ? "Invalid JWT" : "Waiting for JWT"}
              </span>

              {decoded && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 font-[500]",
                    sigStatus === "valid"
                      ? "text-emerald-700"
                      : sigStatus === "invalid"
                      ? "text-red-600"
                      : "text-[#6B6B6B]"
                  )}
                >
                  {sigStatus === "valid" ? (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  )}
                  {sigStatus === "valid"
                    ? "Signature Verified"
                    : sigStatus === "invalid"
                    ? "Invalid Signature"
                    : sigStatus === "unsupported"
                    ? "Algorithm not HS256/384/512"
                    : "Enter secret to verify"}
                </span>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Decoded Header, Payload & Signature Verification */}
          <div className="min-w-0 flex flex-col gap-4">
            {/* Decoded Header */}
            <div className="border border-[#E5E5E5] rounded-[12px] bg-white overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E5E5E5] bg-[#FAFAFA]">
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-[600] text-[#0A0A0A] uppercase tracking-[0.04em]">
                    Decoded Header
                  </span>
                  <div className="inline-flex rounded-[6px] border border-[#E5E5E5] bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setHeaderTab("json")}
                      className={cn(
                        "px-2 py-0.5 text-[11px] font-[500] rounded-[4px] transition-colors cursor-pointer whitespace-nowrap",
                        headerTab === "json"
                          ? "bg-violet-100 text-violet-900 dark:bg-violet-900/70 dark:text-violet-100"
                          : "text-[#6B6B6B] hover:text-[#0A0A0A]"
                      )}
                    >
                      JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeaderTab("claims")}
                      className={cn(
                        "px-2 py-0.5 text-[11px] font-[500] rounded-[4px] transition-colors cursor-pointer whitespace-nowrap",
                        headerTab === "claims"
                          ? "bg-violet-100 text-violet-900 dark:bg-violet-900/70 dark:text-violet-100"
                          : "text-[#6B6B6B] hover:text-[#0A0A0A]"
                      )}
                    >
                      Claims
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-4">
                {!decoded ? (
                  <p className="text-[12px] text-[#9B9B9B] m-0 font-mono">No valid header decoded.</p>
                ) : headerTab === "json" ? (
                  <div className="relative">
                    <div className="absolute top-1 right-1">
                      <CopyIconButton text={JSON.stringify(decoded.header, null, 2)} label="Copy header JSON" />
                    </div>
                    <pre className="pr-10 text-[12px] font-mono text-[#0A0A0A] leading-relaxed overflow-x-auto whitespace-pre-wrap break-all m-0">
                      {JSON.stringify(decoded.header, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <div className="flex flex-col divide-y divide-[#F0F0F0]">
                    {Object.entries(decoded.header).map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between py-1.5 text-[12px]">
                        <span className="font-mono text-[#6B6B6B]">{k}</span>
                        <span className="font-mono text-[#0A0A0A]">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Decoded Payload */}
            <div className="border border-[#E5E5E5] rounded-[12px] bg-white overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E5E5E5] bg-[#FAFAFA]">
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-[600] text-[#0A0A0A] uppercase tracking-[0.04em]">
                    Decoded Payload
                  </span>
                  <div className="inline-flex rounded-[6px] border border-[#E5E5E5] bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setPayloadTab("json")}
                      className={cn(
                        "px-2 py-0.5 text-[11px] font-[500] rounded-[4px] transition-colors cursor-pointer whitespace-nowrap",
                        payloadTab === "json"
                          ? "bg-violet-100 text-violet-900 dark:bg-violet-900/70 dark:text-violet-100"
                          : "text-[#6B6B6B] hover:text-[#0A0A0A]"
                      )}
                    >
                      JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayloadTab("claims")}
                      className={cn(
                        "px-2 py-0.5 text-[11px] font-[500] rounded-[4px] transition-colors cursor-pointer whitespace-nowrap",
                        payloadTab === "claims"
                          ? "bg-violet-100 text-violet-900 dark:bg-violet-900/70 dark:text-violet-100"
                          : "text-[#6B6B6B] hover:text-[#0A0A0A]"
                      )}
                    >
                      Claims Breakdown
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-4">
                {!decoded ? (
                  <p className="text-[12px] text-[#9B9B9B] m-0 font-mono">No valid payload decoded.</p>
                ) : payloadTab === "json" ? (
                  <div className="relative">
                    <div className="absolute top-1 right-1">
                      <CopyIconButton text={JSON.stringify(decoded.payload, null, 2)} label="Copy payload JSON" />
                    </div>
                    <pre className="pr-10 text-[12px] font-mono text-[#0A0A0A] leading-relaxed overflow-x-auto whitespace-pre-wrap break-all m-0">
                      {JSON.stringify(decoded.payload, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <div className="flex flex-col divide-y divide-[#F0F0F0]">
                    {Object.entries(decoded.payload).map(([key, val]) => {
                      const isExp = key === "exp" && typeof val === "number";
                      const isIat = (key === "iat" || key === "nbf") && typeof val === "number";
                      return (
                        <div key={key} className="flex items-center justify-between py-2 text-[12px] gap-3">
                          <span className="font-mono text-[#6B6B6B]">{key}</span>
                          <span className="flex items-center gap-2 text-right">
                            <span className="text-[#0A0A0A] font-mono break-all">
                              {isExp || isIat ? formatTimestamp(val as number) : String(val)}
                            </span>
                            {isExp && (
                              <span
                                className={cn(
                                  "px-1.5 py-0.5 rounded-full text-[10px] font-[500] border",
                                  (val as number) > now
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-red-50 text-red-600 border-red-200"
                                )}
                              >
                                {(val as number) > now ? "Valid" : "Expired"}
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* JWT Signature Verification */}
            <div className="border border-[#E5E5E5] rounded-[12px] bg-white overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E5E5E5] bg-[#FAFAFA]">
                <span className="text-[12px] font-[600] text-[#0A0A0A] uppercase tracking-[0.04em]">
                  JWT Signature Verification
                </span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-[500] text-[#6B6B6B] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isBase64Secret}
                    onChange={(e) => setIsBase64Secret(e.target.checked)}
                    className="rounded border-[#D4D4D4] accent-[#0A0A0A]"
                  />
                  <span>BASE64URL ENCODED</span>
                </label>
              </div>
              <div className="p-4 flex flex-col gap-2.5">
                <label htmlFor="jwt-verify-secret" className="text-[11.5px] text-[#6B6B6B]">
                  Enter the secret used to sign the JWT (HS256 / HS384 / HS512 — verified locally):
                </label>
                <input
                  id="jwt-verify-secret"
                  type="text"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter secret key..."
                  className="w-full px-3 py-2 font-mono text-[12.5px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
                />
                {decoded && sigStatus === "valid" && (
                  <p className="text-[12px] font-[500] text-emerald-700 m-0 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Valid secret — Signature Verified
                  </p>
                )}
                {decoded && sigStatus === "invalid" && (
                  <p className="text-[12px] font-[500] text-red-600 m-0 flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5" /> Invalid Signature
                  </p>
                )}
                {decoded && sigStatus === "unsupported" && (
                  <p className="text-[12px] text-[#6B6B6B] m-0">
                    Client-side verification supports HS256, HS384, and HS512.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SEO & Educational Content */}
        <section className="mt-4 pt-6 border-t border-[#E5E5E5] flex flex-col gap-3 text-[13.5px] text-[#6B6B6B] leading-relaxed">
          <h2 className="text-[15px] font-[500] text-[#0A0A0A] m-0">
            What is a JWT Decoder &amp; Reader?
          </h2>
          <p className="m-0">
            A <strong className="font-[500] text-[#0A0A0A]">JWT decoder</strong> (or{" "}
            <strong className="font-[500] text-[#0A0A0A]">JWT reader</strong>) lets you decode
            JSON Web Tokens online directly in your browser. Every token has three dot-separated
            Base64URL parts:
          </p>
          <ul className="list-disc pl-5 m-0 flex flex-col gap-1">
            <li>
              <strong className="font-[500] text-[#0A0A0A]">Header:</strong> Specifies the signing
              algorithm (e.g. HS256, RS256) and token type.
            </li>
            <li>
              <strong className="font-[500] text-[#0A0A0A]">Payload:</strong> Contains claims such
              as user ID (<code className="font-mono text-[12px]">sub</code>), issuer (
              <code className="font-mono text-[12px]">iss</code>), and expiration (
              <code className="font-mono text-[12px]">exp</code>).
            </li>
            <li>
              <strong className="font-[500] text-[#0A0A0A]">Signature:</strong> Cryptographic proof
              verified by your backend server using your secret or public key.
            </li>
          </ul>
          <p className="m-0">
            Everything runs 100% client-side in your browser — your tokens are never uploaded or
            logged.
          </p>
        </section>
      </div>
    </ToolPageWrapper>
  );
}
