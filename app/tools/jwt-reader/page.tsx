"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

interface JwtParts {
  header:    Record<string, unknown>;
  payload:   Record<string, unknown>;
  signature: string;
}

function base64UrlDecode(str: string): string {
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded  = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, "=");
  return decodeURIComponent(
    atob(padded)
      .split("")
      .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
      .join("")
  );
}

function formatTimestamp(unix: number): string {
  return new Date(unix * 1000).toLocaleString(undefined, {
    dateStyle: "medium", timeStyle: "medium",
  });
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "h-6 px-2 rounded-[5px] border text-[11px] font-[500] leading-none transition-colors duration-100",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]",
        copied
          ? "bg-green-50 border-green-200 text-green-700"
          : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
      )}
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function JwtCard({
  title,
  content,
  children,
}: {
  title:    string;
  content:  string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 border border-[#E5E5E5] rounded-[10px] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E5E5] bg-[#F5F5F5]">
        <span className="text-[12px] font-[500] text-[#0A0A0A] uppercase tracking-[0.05em] leading-none">
          {title}
        </span>
        <CopyButton text={content} />
      </div>
      {children && (
        <div className="px-4 pb-3 flex flex-col gap-2">
          {children}
        </div>
      )}
      <pre className="px-4 pb-4 text-[12px] font-mono text-[#0A0A0A] leading-relaxed overflow-x-auto whitespace-pre-wrap break-all m-0">
        {content}
      </pre>
    </div>
  );
}

const SAMPLE_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTUxNjIzOTAyMiwiZXhwIjoxOTk5OTk5OTk5fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

export default function JwtReaderPage() {
  const [input,   setInput]   = useState(SAMPLE_JWT);
  const [decoded, setDecoded] = useState<JwtParts | null>(null);
  const [error,   setError]   = useState("");
  const [secret,  setSecret]  = useState("your-256-bit-secret");
  const [sigStatus, setSigStatus] = useState<"idle" | "valid" | "invalid" | "unsupported">("idle");

  useEffect(() => {
    let cancelled = false;
    async function verifySig() {
      if (!decoded || !secret.trim()) {
        if (!cancelled) setSigStatus("idle");
        return;
      }
      const alg = String(decoded.header?.alg || "");
      const hashMap: Record<string, string> = { HS256: "SHA-256", HS384: "SHA-384", HS512: "SHA-512" };
      const hash = hashMap[alg];
      if (!hash) {
        if (!cancelled) setSigStatus("unsupported");
        return;
      }
      try {
        const parts = input.trim().split(".");
        if (parts.length !== 3) return;
        const enc = new TextEncoder();
        const key = await crypto.subtle.importKey(
          "raw",
          enc.encode(secret),
          { name: "HMAC", hash },
          false,
          ["verify"]
        );
        const sigB64 = parts[2].replace(/-/g, "+").replace(/_/g, "/");
        const sigPad = sigB64.padEnd(sigB64.length + ((4 - (sigB64.length % 4)) % 4), "=");
        const sigBytes = Uint8Array.from(atob(sigPad), (c) => c.charCodeAt(0));
        const ok = await crypto.subtle.verify("HMAC", key, sigBytes, enc.encode(`${parts[0]}.${parts[1]}`));
        if (!cancelled) setSigStatus(ok ? "valid" : "invalid");
      } catch {
        if (!cancelled) setSigStatus("invalid");
      }
    }
    verifySig();
    return () => { cancelled = true; };
  }, [decoded, input, secret]);

  const decode = useCallback((raw: string) => {
    const token = raw.trim();
    if (!token) { setDecoded(null); setError(""); return; }
    const parts = token.split(".");
    if (parts.length !== 3) {
      setError("Invalid JWT format — expected 3 parts separated by dots.");
      setDecoded(null);
      return;
    }
    try {
      const header  = JSON.parse(base64UrlDecode(parts[0]));
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      setDecoded({ header, payload, signature: parts[2] });
      setError("");
    } catch {
      setError("Invalid JWT format — could not decode token.");
      setDecoded(null);
    }
  }, []);

  const handleChange = (val: string) => {
    setInput(val);
    decode(val);
  };

  const now = Math.floor(Date.now() / 1000);

  return (
    <ToolPageWrapper
      toolName="JWT Reader"
      description="Decode and inspect JWT tokens instantly in your browser. Your token never leaves your device."
      category="Developer"
      isFree={true}
      howItWorks={[
        "Paste your JWT token into the input field.",
        "The header and payload are decoded and displayed instantly.",
        "Check the expiry status — green means valid, red means expired.",
      ]}
      relatedTools={[
        { name: "Base64 Encoder", slug: "base64-encoder", desc: "Encode and decode Base64 strings" },
        { name: "JSON Formatter", slug: "json-formatter", desc: "Format and validate JSON instantly" },
        { name: "URL Encoder",    slug: "url-encoder",    desc: "Encode and decode URLs safely" },
      ]}
    >
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        {/* Input */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="jwt-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              JWT Token
            </label>
            <button
              type="button"
              onClick={() => handleChange("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTUxNjIzOTAyMiwiZXhwIjoxOTk5OTk5OTk5fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c")}
              className="px-2.5 py-1 rounded-[6px] border border-[#E5E5E5] bg-[#FAFAFA] text-[12px] text-[#525252] hover:bg-[#F5F5F5] hover:text-[#0A0A0A] transition-colors cursor-pointer"
            >
              Load Sample JWT
            </button>
          </div>
          <textarea
            id="jwt-input"
            value={input}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Paste your JWT token here — eyJhbGciOiJIUzI1NiJ9..."
            spellCheck={false}
            rows={4}
            className={cn(
              "w-full px-3.5 py-3 rounded-[8px] border font-mono",
              "bg-[#F5F5F5] text-[12px] text-[#0A0A0A] leading-relaxed",
              "placeholder:text-[#9B9B9B] resize-y outline-none",
              "focus:bg-white transition-colors duration-100",
              error ? "border-red-300 focus:border-red-400" : "border-[#E5E5E5] focus:border-[#0A0A0A]"
            )}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => decode(input)}
            disabled={!input.trim()}
            className={cn(
              "h-8 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] leading-none",
              "transition-colors duration-100 hover:bg-[#1a1a1a]",
              "disabled:bg-[#E5E5E5] disabled:text-[#9B9B9B] disabled:cursor-not-allowed",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2"
            )}
          >
            Decode
          </button>
          <button
            type="button"
            onClick={() => { setInput(""); setDecoded(null); setError(""); }}
            disabled={!input}
            className={cn(
              "h-8 px-4 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[400] text-[#6B6B6B] leading-none",
              "transition-colors duration-100 hover:border-[#0A0A0A] hover:text-[#0A0A0A]",
              "disabled:text-[#9B9B9B] disabled:cursor-not-allowed",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2"
            )}
          >
            Clear
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="px-4 py-3 rounded-[8px] border border-red-200 bg-red-50">
            <p className="text-[13px] text-red-600 font-[500] m-0">{error}</p>
          </div>
        )}

        {/* Decoded output */}
        {decoded && (
          <div className="flex flex-col gap-4">
            <div className="h-px bg-[#E5E5E5]" />

            {/* Header */}
            <JwtCard
              title="Header"
              content={JSON.stringify(decoded.header, null, 2)}
            />

            {/* Payload */}
            <JwtCard
              title="Payload"
              content={JSON.stringify(decoded.payload, null, 2)}
            >
              {/* Highlighted fields */}
              <div className="flex flex-col gap-1.5 pt-1">
                {typeof decoded.payload.exp === "number" && (
                  <div className="flex items-center justify-between text-[12px] py-1.5 border-b border-[#F5F5F5]">
                    <span className="text-[#6B6B6B] font-mono">exp</span>
                    <span className="flex items-center gap-2">
                      <span className="text-[#0A0A0A]">{formatTimestamp(decoded.payload.exp as number)}</span>
                      <span className={cn(
                        "px-1.5 py-0.5 rounded-full text-[10px] font-[500] border",
                        (decoded.payload.exp as number) > now
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-red-50 text-red-600 border-red-200"
                      )}>
                        {(decoded.payload.exp as number) > now ? "Valid" : "Expired"}
                      </span>
                    </span>
                  </div>
                )}
                {typeof decoded.payload.iat === "number" && (
                  <div className="flex items-center justify-between text-[12px] py-1.5 border-b border-[#F5F5F5]">
                    <span className="text-[#6B6B6B] font-mono">iat</span>
                    <span className="text-[#0A0A0A]">{formatTimestamp(decoded.payload.iat as number)}</span>
                  </div>
                )}
                {["sub","iss","aud"].map((key) =>
                  decoded.payload[key] !== undefined ? (
                    <div key={key} className="flex items-center justify-between text-[12px] py-1.5 border-b border-[#F5F5F5] last:border-0">
                      <span className="text-[#6B6B6B] font-mono">{key}</span>
                      <span className="text-[#0A0A0A] truncate max-w-[60%] text-right">
                        {String(decoded.payload[key])}
                      </span>
                    </div>
                  ) : null
                )}
              </div>
            </JwtCard>

            {/* Signature */}
            <JwtCard title="Signature Verification (Optional)" content={decoded.signature}>
              <div className="flex flex-col gap-2 pt-1">
                <label htmlFor="jwt-verify-secret" className="text-[11px] font-[500] text-[#6B6B6B]">
                  Secret key (HS256 / HS384 / HS512 — verified locally)
                </label>
                <input
                  id="jwt-verify-secret"
                  type="text"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter secret to verify signature..."
                  className="w-full px-2.5 py-1.5 font-mono text-[12px] bg-white border border-[#E5E5E5] rounded-[6px] focus:outline-none focus:border-[#0A0A0A]"
                />
                {sigStatus === "valid" && (
                  <p className="text-[12px] font-[500] text-emerald-700 m-0">✓ Signature Verified</p>
                )}
                {sigStatus === "invalid" && (
                  <p className="text-[12px] font-[500] text-red-600 m-0">✗ Invalid Signature</p>
                )}
                {sigStatus === "unsupported" && (
                  <p className="text-[12px] text-[#6B6B6B] m-0">
                    Client-side verification supports HS256, HS384, and HS512.
                  </p>
                )}
              </div>
            </JwtCard>
          </div>
        )}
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
            <li><strong className="font-[500] text-[#0A0A0A]">Header:</strong> Specifies the signing algorithm (e.g. HS256, RS256) and token type.</li>
            <li><strong className="font-[500] text-[#0A0A0A]">Payload:</strong> Contains claims such as user ID (<code className="font-mono text-[12px]">sub</code>), issuer (<code className="font-mono text-[12px]">iss</code>), and expiration (<code className="font-mono text-[12px]">exp</code>).</li>
            <li><strong className="font-[500] text-[#0A0A0A]">Signature:</strong> Cryptographic proof verified by your backend server using your secret or public key.</li>
          </ul>
          <p className="m-0">
            Everything runs 100% client-side in your browser — your tokens are never uploaded or logged.
          </p>
          <p className="m-0">
            Need to create or sign a new token?{" "}
            <Link href="/tools/jwt-generator" className="text-[#0A0A0A] font-[500] underline underline-offset-2 hover:no-underline">
              Open JWT Encoder →
            </Link>
          </p>
        </section>
      </div>
    </ToolPageWrapper>
  );
}