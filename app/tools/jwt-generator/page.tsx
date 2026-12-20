"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
import { Copy, Check } from "lucide-react";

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

async function signHs256(headerJson: string, payloadJson: string, secret: string): Promise<string> {
  const headerB64 = base64UrlEncodeString(headerJson);
  const payloadB64 = base64UrlEncodeString(payloadJson);
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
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

export default function JwtGeneratorPage() {
  const [header, setHeader] = useState('{\n  "alg": "HS256",\n  "typ": "JWT"\n}');
  const [payload, setPayload] = useState(
    '{\n  "sub": "1234567890",\n  "name": "Ada Lovelace",\n  "iat": 1700000000\n}'
  );
  const [secret, setSecret] = useState("your-256-bit-secret");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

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
        const jwt = await signHs256(
          JSON.stringify(parsedHeader),
          JSON.stringify(parsedPayload),
          secret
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
  }, [header, payload, secret]);

  const handleCopy = async () => {
    if (!token) return;
    await navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="JWT Generator"
      description="Create and sign HS256 JSON Web Tokens (JWT) locally using the Web Crypto API."
      category="Security"
      isFree={true}
      howItWorks={[
        "Edit the JWT Header and Payload JSON.",
        "Enter your HMAC-SHA256 secret key.",
        "Your signed JWT is generated locally via Web Crypto — nothing leaves your browser.",
      ]}
      relatedTools={[
        { name: "JWT Decoder", slug: "jwt-decoder", desc: "Inspect and decode JWT tokens" },
        { name: "Hash Generator", slug: "hash-generator", desc: "Generate SHA-256 & SHA-512 hashes" },
        { name: "Base64 Encoder", slug: "base64-encoder", desc: "Encode and decode Base64 strings" },
      ]}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="jwt-header" className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Header (JSON)
            </label>
            <textarea
              id="jwt-header"
              rows={5}
              value={header}
              onChange={(e) => setHeader(e.target.value)}
              spellCheck={false}
              className="p-3 font-mono text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="jwt-payload" className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Payload (JSON)
            </label>
            <textarea
              id="jwt-payload"
              rows={5}
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              spellCheck={false}
              className="p-3 font-mono text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="jwt-secret" className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
            HS256 Secret Key
          </label>
          <input
            id="jwt-secret"
            type="text"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="Enter signing secret..."
            className="px-3 py-2 font-mono text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
          />
        </div>

        <div className="p-4 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Signed JWT (HS256)
            </span>
            <button
              onClick={handleCopy}
              disabled={!token}
              className="flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium bg-[#0A0A0A] text-white rounded-[6px] disabled:opacity-40 hover:bg-[#262626]"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy JWT"}
            </button>
          </div>
          {error ? (
            <p className="text-[13px] font-mono text-red-600">{error}</p>
          ) : (
            <p className="font-mono text-[13px] text-[#0A0A0A] break-all leading-relaxed">
              {token}
            </p>
          )}
        </div>

        <p className="text-[13.5px] text-[#6B6B6B] m-0">
          Need to decode or inspect an existing token?{" "}
          <Link href="/tools/jwt-reader" className="text-[#0A0A0A] font-[500] underline underline-offset-2 hover:no-underline">
            Open JWT Decoder →
          </Link>
        </p>
      </div>
    </ToolPageWrapper>
  );
}
