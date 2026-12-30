"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";
import { Copy, Check, CheckCircle2, XCircle } from "lucide-react";

type HmacAlg = "HS256" | "HS384" | "HS512";

const ALG_HASH: Record<HmacAlg, string> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

function base64UrlEncodeBytes(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlEncodeString(str: string): string {
  return base64UrlEncodeBytes(new TextEncoder().encode(str));
}

async function signJwt(
  headerJson: string,
  payloadJson: string,
  secret: string,
  alg: HmacAlg
): Promise<string> {
  const headerB64 = base64UrlEncodeString(headerJson);
  const payloadB64 = base64UrlEncodeString(payloadJson);
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: ALG_HASH[alg] },
    false,
    ["sign"]
  );

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(signingInput)
  );

  const signatureB64 = base64UrlEncodeBytes(new Uint8Array(signatureBuffer));
  return `${signingInput}.${signatureB64}`;
}

const guide = {
  slug: "jwt-generator",
  steps: [
    "Start with the example header and enter fictional claims in the payload.",
    "Choose the HMAC algorithm for your test and enter a disposable test secret.",
    "Check the resulting sample in JWT Reader. Keep real credentials out of the example.",
  ],
  benefit: "Create a sample signed token for your own development environment. Adjust a test claim and inspect the result next to its source JSON.",
  questions: [
    ["Which signing options appear?", "Choose HS256, HS384 or HS512."],
    ["Why is the token missing?", "Check that the header and payload contain valid JSON and that a test secret is present."],
    ["Can I use real customer details?", "Use synthetic claims. A signed payload remains readable to anyone who has the token."],
    ["Does the sample grant access to a real account?", "No. This tool does not issue credentials on behalf of a service."],
    ["How can I check the claims?", "Open the generated sample in JWT Reader and compare the decoded payload with your input."],
  ],
  related: ["jwt-reader", "base64-encoder", "json-formatter", "timestamp-converter", "hmac-generator", "hash-generator"],
} satisfies ToolGuide;

export default function JwtGeneratorPage() {
  const [alg, setAlg] = useState<HmacAlg>("HS256");
  const [header, setHeader] = useState('{\n  "alg": "HS256",\n  "typ": "JWT"\n}');
  const [payload, setPayload] = useState(
    '{\n  "sub": "1234567890",\n  "name": "Ada Lovelace",\n  "iat": 1700000000\n}'
  );
  const [secret, setSecret] = useState("your-256-bit-secret");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAlgChange = (nextAlg: HmacAlg) => {
    setAlg(nextAlg);
    try {
      const parsed = JSON.parse(header);
      parsed.alg = nextAlg;
      setHeader(JSON.stringify(parsed, null, 2));
    } catch {
      // Keep user's header if it's currently invalid JSON
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function generate() {
      try {
        const parsedHeader = JSON.parse(header);
        const parsedPayload = JSON.parse(payload);
        if (!secret) {
          setError("Secret key cannot be empty.");
          setToken("");
          return;
        }
        const jwt = await signJwt(
          JSON.stringify(parsedHeader),
          JSON.stringify(parsedPayload),
          secret,
          alg
        );
        if (!cancelled) {
          setToken(jwt);
          setError("");
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Invalid JSON in header or payload.");
          setToken("");
        }
      }
    }
    generate();
    return () => {
      cancelled = true;
    };
  }, [header, payload, secret, alg]);

  const handleCopy = async () => {
    if (!token) return;
    await navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tokenParts = token ? token.split(".") : [];

  return (
    <ToolPageWrapper
      toolName="JWT Generator"
      description="Create and sign HS256 / HS384 / HS512 JSON Web Tokens (JWT) locally using the Web Crypto API."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-[#6B6B6B] m-0">
            Edit the header, payload, and secret to generate a signed JWT in real time.
          </p>
          <div className="flex items-center gap-2">
            <select
              aria-label="Signing algorithm"
              value={alg}
              onChange={(e) => handleAlgChange(e.target.value as HmacAlg)}
              className="h-8 px-2.5 rounded-[7px] border border-[#E5E5E5] bg-[#FAFAFA] text-[12px] font-[500] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] cursor-pointer"
            >
              <option value="HS256">HS256</option>
              <option value="HS384">HS384</option>
              <option value="HS512">HS512</option>
            </select>
            <Link prefetch={false}
              href="/tools/jwt-reader"
              className="h-8 px-3 rounded-[7px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] inline-flex items-center transition-colors"
            >
              JWT Decoder →
            </Link>
          </div>
        </div>

        {/* 2-Column Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* LEFT COLUMN: Header, Payload, Secret */}
          <div className="flex flex-col gap-4">
            <div className="border border-[#E5E5E5] rounded-[12px] bg-white overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#E5E5E5] bg-[#FAFAFA]">
                <span className="text-[12px] font-[600] text-[#0A0A0A] uppercase tracking-[0.04em]">
                  Header (JSON)
                </span>
              </div>
              <div className="p-3">
                <textarea
                  id="jwt-header"
                  rows={4}
                  value={header}
                  onChange={(e) => setHeader(e.target.value)}
                  spellCheck={false}
                  className="w-full p-2.5 font-mono text-[12.5px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] focus:bg-white focus:outline-none focus:border-[#0A0A0A] resize-y"
                />
              </div>
            </div>

            <div className="border border-[#E5E5E5] rounded-[12px] bg-white overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#E5E5E5] bg-[#FAFAFA]">
                <span className="text-[12px] font-[600] text-[#0A0A0A] uppercase tracking-[0.04em]">
                  Payload (JSON)
                </span>
              </div>
              <div className="p-3">
                <textarea
                  id="jwt-payload"
                  rows={6}
                  value={payload}
                  onChange={(e) => setPayload(e.target.value)}
                  spellCheck={false}
                  className="w-full p-2.5 font-mono text-[12.5px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] focus:bg-white focus:outline-none focus:border-[#0A0A0A] resize-y"
                />
              </div>
            </div>

            <div className="border border-[#E5E5E5] rounded-[12px] bg-white overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#E5E5E5] bg-[#FAFAFA]">
                <span className="text-[12px] font-[600] text-[#0A0A0A] uppercase tracking-[0.04em]">
                  Verify Signature ({alg} Secret)
                </span>
              </div>
              <div className="p-3">
                <input
                  id="jwt-secret"
                  type="text"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter signing secret..."
                  className="w-full px-3 py-2 font-mono text-[12.5px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] focus:bg-white focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Encoded JWT */}
          <div className="flex flex-col border border-[#E5E5E5] rounded-[12px] bg-white overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E5E5] bg-[#FAFAFA]">
              <span className="text-[12px] font-[600] text-[#0A0A0A] uppercase tracking-[0.04em]">
                Encoded Token
              </span>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!token}
                className={cn(
                  "inline-flex items-center gap-1 h-7 px-2.5 rounded-[6px] border text-[11px] font-[500] leading-none transition-colors cursor-pointer",
                  "disabled:opacity-40 disabled:cursor-not-allowed",
                  copied
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                )}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <div className="flex-1 p-4 flex flex-col gap-3">
              {error ? (
                <div className="px-3.5 py-2.5 rounded-[8px] border border-red-200 bg-red-50">
                  <p className="text-[12.5px] text-red-600 font-[500] m-0">{error}</p>
                </div>
              ) : tokenParts.length === 3 ? (
                <div className="flex-1 min-h-[260px] p-4 rounded-[8px] bg-[#FAFAFA] border border-[#E5E5E5] font-mono text-[13px] break-all leading-relaxed">
                  <span className="text-rose-600">{tokenParts[0]}</span>
                  <span className="text-[#9B9B9B]">.</span>
                  <span className="text-violet-600">{tokenParts[1]}</span>
                  <span className="text-[#9B9B9B]">.</span>
                  <span className="text-cyan-700">{tokenParts[2]}</span>
                </div>
              ) : null}
            </div>

            <div className="px-4 py-2.5 border-t border-[#E5E5E5] bg-[#FAFAFA] flex items-center gap-2 text-[12px]">
              {token && !error ? (
                <span className="inline-flex items-center gap-1.5 font-[500] text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Signed locally with {alg}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-[500] text-red-600">
                  <XCircle className="w-3.5 h-3.5" /> Fix errors to generate token
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
