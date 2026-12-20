"use client";

import { useState } from "react";
import { ToolPageWrapper } from "@/components/tools/ToolPageWrapper";
import { Copy, Check } from "lucide-react";

type Role = "owner" | "group" | "public";
type Perm = "read" | "write" | "execute";

type PermsState = Record<Role, Record<Perm, boolean>>;

const ROLE_LABELS: { key: Role; label: string }[] = [
  { key: "owner", label: "Owner (User)" },
  { key: "group", label: "Group" },
  { key: "public", label: "Public (Others)" },
];

const PERM_BITS: { key: Perm; label: string; value: number; char: string }[] = [
  { key: "read", label: "Read", value: 4, char: "r" },
  { key: "write", label: "Write", value: 2, char: "w" },
  { key: "execute", label: "Execute", value: 1, char: "x" },
];

const PRESETS = [
  { label: "644 (Standard File)", code: "644" },
  { label: "755 (Executable / Dir)", code: "755" },
  { label: "600 (Private Key)", code: "600" },
  { label: "777 (Full Access)", code: "777" },
];

function digitToPerms(digit: number): Record<Perm, boolean> {
  return {
    read: (digit & 4) !== 0,
    write: (digit & 2) !== 0,
    execute: (digit & 1) !== 0,
  };
}

function permsToDigit(p: Record<Perm, boolean>): number {
  return (p.read ? 4 : 0) + (p.write ? 2 : 0) + (p.execute ? 1 : 0);
}

function permsToSymbolic(p: Record<Perm, boolean>): string {
  return `${p.read ? "r" : "-"}${p.write ? "w" : "-"}${p.execute ? "x" : "-"}`;
}

export default function ChmodCalculatorPage() {
  const [perms, setPerms] = useState<PermsState>({
    owner: { read: true, write: true, execute: true },
    group: { read: true, write: false, execute: true },
    public: { read: true, write: false, execute: true },
  });
  const [copiedCmd, setCopiedCmd] = useState(false);

  const octal = `${permsToDigit(perms.owner)}${permsToDigit(perms.group)}${permsToDigit(perms.public)}`;
  const symbolic = `${permsToSymbolic(perms.owner)}${permsToSymbolic(perms.group)}${permsToSymbolic(perms.public)}`;
  const command = `chmod ${octal} filename`;

  const toggle = (role: Role, perm: Perm) => {
    setPerms((prev) => ({
      ...prev,
      [role]: { ...prev[role], [perm]: !prev[role][perm] },
    }));
  };

  const applyOctal = (code: string) => {
    if (!/^[0-7]{3}$/.test(code)) return;
    setPerms({
      owner: digitToPerms(Number(code[0])),
      group: digitToPerms(Number(code[1])),
      public: digitToPerms(Number(code[2])),
    });
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(command);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="Chmod Calculator"
      description="Calculate Linux file permissions in octal (755) and symbolic (rwxr-xr-x) formats."
      category="Developer"
      isFree={true}
      howItWorks={[
        "Check or uncheck Read, Write, and Execute permissions for Owner, Group, and Public.",
        "Or click a common preset like 644 or 755.",
        "Copy the generated chmod command or octal/symbolic notation.",
      ]}
      relatedTools={[
        { name: "JSON to TypeScript", slug: "json-to-typescript", desc: "Convert JSON to TS interfaces" },
        { name: "HTTP Status Codes", slug: "http-status-codes", desc: "Search HTTP status codes" },
        { name: "Base64 Encoder", slug: "base64-encoder", desc: "Encode and decode Base64 strings" },
      ]}
    >
      <div className="flex flex-col gap-6">
        {/* Presets */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.code}
              onClick={() => applyOctal(preset.code)}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-[6px] border transition-colors ${
                octal === preset.code
                  ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                  : "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:bg-[#F5F5F5]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Permission Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {ROLE_LABELS.map(({ key, label }) => (
            <div
              key={key}
              className="p-4 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#0A0A0A]">{label}</span>
                <span className="font-mono text-[13px] font-bold text-[#0A0A0A]">
                  {permsToDigit(perms[key])}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {PERM_BITS.map((bit) => (
                  <label
                    key={bit.key}
                    className="flex items-center justify-between text-[13px] text-[#525252] cursor-pointer"
                  >
                    <span>
                      {bit.label} ({bit.value})
                    </span>
                    <input
                      type="checkbox"
                      checked={perms[key][bit.key]}
                      onChange={() => toggle(key, bit.key)}
                      className="w-4 h-4 rounded accent-[#0A0A0A]"
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white border border-[#E5E5E5] rounded-[8px]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
              Octal
            </div>
            <div className="mt-1 font-mono text-[22px] font-bold text-[#0A0A0A]">{octal}</div>
          </div>
          <div className="p-4 bg-white border border-[#E5E5E5] rounded-[8px]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
              Symbolic
            </div>
            <div className="mt-1 font-mono text-[22px] font-bold text-[#0A0A0A]">{symbolic}</div>
          </div>
          <div className="p-4 bg-white border border-[#E5E5E5] rounded-[8px] flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                Command
              </div>
              <div className="mt-1 font-mono text-[14px] font-semibold text-[#0A0A0A]">
                {command}
              </div>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium bg-[#0A0A0A] text-white rounded-[6px] hover:bg-[#262626] shrink-0"
            >
              {copiedCmd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCmd ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
