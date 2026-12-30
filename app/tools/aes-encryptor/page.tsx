"use client";

import { useState } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptText(plaintext: string, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const enc = new TextEncoder();
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(plaintext)
  );
  const combined = new Uint8Array(salt.length + iv.length + ciphertext.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(ciphertext), salt.length + iv.length);

  let binary = "";
  for (let i = 0; i < combined.length; i++) {
    binary += String.fromCharCode(combined[i]);
  }
  return btoa(binary);
}

async function decryptText(payloadB64: string, password: string): Promise<string> {
  const binary = atob(payloadB64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  if (bytes.length < 29) {
    throw new Error("Invalid encrypted payload");
  }
  const salt = bytes.slice(0, 16);
  const iv = bytes.slice(16, 28);
  const ciphertext = bytes.slice(28);
  const key = await deriveKey(password, salt);
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );
  return new TextDecoder().decode(decrypted);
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
      aria-label="Copy output"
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
  slug: "aes-encryptor",
  steps: [
    "Choose Encrypt and enter a short test message with a disposable passphrase.",
    "Select Encrypt Text and copy the entire encoded result.",
    "Switch to Decrypt and use the matching passphrase to check your test message.",
  ],
  benefit: "Test a round trip with a short sample message and a disposable passphrase. The encoded output is easy to copy into a local test fixture.",
  questions: [
    ["What kind of input is supported?", "Encrypt accepts text. Decrypt expects the complete Base64 output created by the tool."],
    ["Why is each encrypted result different?", "The tool generates fresh random values for each encryption operation."],
    ["What should I keep for my own test?", "Keep the full encoded output and the matching passphrase separately."],
    ["Can GriffinKit recover a lost passphrase?", "No. There is no recovery account or stored copy of your passphrase."],
    ["Why might decryption fail?", "Check that you have the original passphrase and that the encoded value was copied without changes."],
  ],
  related: ["hash-generator", "hmac-generator", "crc32-checksum", "token-generator", "base64-encoder", "jwt-reader"],
} satisfies ToolGuide;

export default function AesEncryptorPage() {
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [input, setInput] = useState("");
  const [password, setPassword] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setError("");
    setOutput("");
    if (!input || !password) {
      setError("Please provide both text and a passphrase.");
      return;
    }
    setLoading(true);
    try {
      const res =
        mode === "encrypt"
          ? await encryptText(input, password)
          : await decryptText(input, password);
      setOutput(res);
    } catch {
      setError(
        mode === "decrypt"
          ? "Decryption failed. Check your passphrase or encrypted payload."
          : "Encryption failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolPageWrapper
      toolName="AES-GCM Encryptor"
      description="Encrypt and decrypt sensitive text in your browser using AES-256-GCM and PBKDF2 key derivation."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex gap-1.5">
          {(["encrypt", "decrypt"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setOutput("");
                setError("");
              }}
              className={cn(
                "px-4 py-2 rounded-[6px] border text-[13px] font-[500] capitalize transition-colors",
                mode === m
                  ? "bg-[#0A0A0A] border-[#0A0A0A] text-white"
                  : "bg-white border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
              )}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="aes-passphrase" className="text-[13px] font-[500] text-[#0A0A0A]">
            Passphrase
          </label>
          <input
            id="aes-passphrase"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter encryption passphrase..."
            className="w-full h-10 px-3 rounded-[10px] border border-[#E5E5E5] bg-white text-[14px] text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none focus:border-[#0A0A0A]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="aes-input" className="text-[13px] font-[500] text-[#0A0A0A]">
            {mode === "encrypt" ? "Plaintext" : "Encrypted Payload (Base64)"}
          </label>
          <textarea
            id="aes-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "encrypt"
                ? "Enter text to encrypt..."
                : "Paste Base64 encrypted payload..."
            }
            rows={4}
            className="w-full p-3 rounded-[10px] border border-[#E5E5E5] bg-white text-[14px] text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none focus:border-[#0A0A0A] resize-y font-mono"
          />
        </div>

        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="h-10 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-50 transition-colors self-start"
        >
          {loading ? "Processing..." : mode === "encrypt" ? "Encrypt Text" : "Decrypt Text"}
        </button>

        {error && (
          <p className="text-[13px] text-red-600 m-0">{error}</p>
        )}

        {output && (
          <div className="flex flex-col gap-1.5 p-4 rounded-[10px] border border-[#E5E5E5] bg-[#F5F5F5]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-[600] text-[#0A0A0A]">
                {mode === "encrypt" ? "Encrypted Output (Base64)" : "Decrypted Plaintext"}
              </span>
              <CopyBtn text={output} />
            </div>
            <p className="font-mono text-[13px] text-[#0A0A0A] break-all m-0 leading-relaxed">
              {output}
            </p>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
