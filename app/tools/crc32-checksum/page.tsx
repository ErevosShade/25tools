"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check, Upload } from "lucide-react";

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function computeCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const guide = {
  slug: "crc32-checksum",
  steps: [
    "Type or paste text, or select a file from your device.",
    "The IEEE 802.3 CRC32 checksum is computed locally in real time.",
    "Copy the hex or decimal checksum with one click.",
  ],
  benefit: "Check whether two copies of a file have the expected CRC32 value without transferring the file to another service.",
  questions: [
    ["Can I check a file?", "Yes. Select a file to calculate its checksum from its bytes."],
    ["Which output should I copy?", "Match the reference format, either hexadecimal or decimal."],
    ["Why do the two outputs look different?", "They express the same number in different bases."],
    ["Can a line break change the checksum?", "Yes. Line endings are part of the input bytes."],
    ["Does the checksum prove who made a file?", "No. CRC32 is used for accidental error detection and does not establish authorship."],
  ],
  related: ["hash-generator", "hmac-generator", "aes-encryptor", "token-generator", "base64-encoder", "jwt-reader"],
} satisfies ToolGuide;

export default function Crc32ChecksumPage() {
  const [text, setText] = useState("Hello, CRC32!");
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const crcValue = useMemo(() => {
    const bytes = fileBytes ?? new TextEncoder().encode(text);
    return computeCrc32(bytes);
  }, [text, fileBytes]);

  const hexUpper = crcValue.toString(16).padStart(8, "0").toUpperCase();
  const hexLower = hexUpper.toLowerCase();
  const decimal = String(crcValue);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    setFileBytes(new Uint8Array(buffer));
    setFileName(file.name);
  };

  const handleCopy = async (val: string, key: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="CRC32 Checksum"
      description="Calculate CRC32 checksums for text or files instantly in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="crc32-input" className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Input Text
            </label>
            <label className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium bg-[#F5F5F5] hover:bg-[#E5E5E5] text-[#0A0A0A] rounded-[6px] cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              {fileName ? `File: ${fileName}` : "Upload File"}
              <input type="file" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
          {fileBytes ? (
            <div className="p-4 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] flex items-center justify-between">
              <span className="text-[13px] text-[#0A0A0A]">
                Computing CRC32 for <strong>{fileName}</strong> ({fileBytes.length.toLocaleString()} bytes)
              </span>
              <button
                onClick={() => {
                  setFileBytes(null);
                  setFileName("");
                }}
                className="text-[12px] text-[#525252] hover:text-[#0A0A0A] underline"
              >
                Switch to text
              </button>
            </div>
          ) : (
            <textarea
              id="crc32-input"
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to compute CRC32..."
              className="p-3.5 font-mono text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { key: "hexUpper", label: "CRC32 (Hex Upper)", value: hexUpper },
            { key: "hexLower", label: "CRC32 (Hex Lower)", value: hexLower },
            { key: "decimal", label: "CRC32 (Decimal)", value: decimal },
          ].map((item) => (
            <div
              key={item.key}
              className="p-4 bg-white border border-[#E5E5E5] rounded-[8px] flex items-center justify-between gap-2"
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  {item.label}
                </div>
                <div className="mt-1 font-mono text-[16px] font-bold text-[#0A0A0A]">
                  {item.value}
                </div>
              </div>
              <button
                onClick={() => handleCopy(item.value, item.key)}
                className="p-2 text-[#525252] hover:text-[#0A0A0A] bg-[#F5F5F5] rounded-[6px]"
                aria-label={`Copy ${item.label}`}
              >
                {copiedKey === item.key ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
