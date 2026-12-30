"use client";

import { useState } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check, Menu, ChevronDown } from "lucide-react";

type Role = "owner" | "group" | "public";
type Perm = "read" | "write" | "execute";
type OutputFlag = "" | "-v" | "-c" | "-f";

type PermsState = Record<Role, Record<Perm, boolean>>;

const ROLE_LABELS: { key: Role; label: string; short: string }[] = [
  { key: "owner", label: "Owner Rights", short: "U" },
  { key: "group", label: "Group Rights", short: "G" },
  { key: "public", label: "Others Rights", short: "O" },
];

const PERM_BITS: { key: Perm; label: string; value: number; char: string }[] = [
  { key: "read", label: "Read", value: 4, char: "R" },
  { key: "write", label: "Write", value: 2, char: "W" },
  { key: "execute", label: "Execute", value: 1, char: "X" },
];

const PRESETS = [
  {
    label: "644 (Standard File)",
    code: "644",
    pastel:
      "bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800/70 dark:hover:bg-sky-900/60",
    active:
      "bg-sky-200 text-sky-950 border-sky-400 ring-2 ring-sky-400/40 dark:bg-sky-800/80 dark:text-white dark:border-sky-400",
  },
  {
    label: "755 (Executable / Dir)",
    code: "755",
    pastel:
      "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800/70 dark:hover:bg-emerald-900/60",
    active:
      "bg-emerald-200 text-emerald-950 border-emerald-400 ring-2 ring-emerald-400/40 dark:bg-emerald-800/80 dark:text-white dark:border-emerald-400",
  },
  {
    label: "600 (Private Key)",
    code: "600",
    pastel:
      "bg-violet-50 text-violet-800 border-violet-200 hover:bg-violet-100 dark:bg-violet-950/50 dark:text-violet-200 dark:border-violet-800/70 dark:hover:bg-violet-900/60",
    active:
      "bg-violet-200 text-violet-950 border-violet-400 ring-2 ring-violet-400/40 dark:bg-violet-800/80 dark:text-white dark:border-violet-400",
  },
  {
    label: "777 (Full Access)",
    code: "777",
    pastel:
      "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800/70 dark:hover:bg-amber-900/60",
    active:
      "bg-amber-200 text-amber-950 border-amber-400 ring-2 ring-amber-400/40 dark:bg-amber-800/80 dark:text-white dark:border-amber-400",
  },
  {
    label: "400 (Read Only)",
    code: "400",
    pastel:
      "bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/70 dark:hover:bg-rose-900/60",
    active:
      "bg-rose-200 text-rose-950 border-rose-400 ring-2 ring-rose-400/40 dark:bg-rose-800/80 dark:text-white dark:border-rose-400",
  },
];

const OUTPUT_OPTIONS: { flag: OutputFlag; label: string }[] = [
  { flag: "", label: "Default" },
  { flag: "-v", label: "Verbose (-v)" },
  { flag: "-c", label: "Changes (-c)" },
  { flag: "-f", label: "Silent (-f)" },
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

function permsToClause(p: Record<Perm, boolean>): string {
  const chars = `${p.read ? "r" : ""}${p.write ? "w" : ""}${p.execute ? "x" : ""}`;
  return chars || "";
}

const guide = {
  slug: "chmod-calculator",
  steps: [
    "Select a permission preset or enter the read, write and execute choices for each group.",
    "Review the owner, group and other permissions in both symbolic and octal form.",
    "Check the command preview and copy only the permissions that match your intended change.",
  ],
  benefit: "Compare a Unix permission string with its numeric form before making a change. The three columns show which permissions belong to each group.",
  questions: [
    ["What do the three groups mean?", "They represent the file owner, group and other users."],
    ["What do R, W and X mean?", "They stand for read, write and execute permissions."],
    ["Why do the digits change independently?", "Each permission group has its own combination of selected bits."],
    ["Can I see symbolic and octal forms?", "Both update as you change the permission controls."],
    ["Does the calculator modify permissions?", "It only displays a command preview. It has no access to your files."],
  ],
  related: ["http-status-codes", "url-parser", "cron-parser", "number-base-converter", "text-diff", "json-formatter"],
} satisfies ToolGuide;

export default function ChmodCalculatorPage() {
  const [perms, setPerms] = useState<PermsState>({
    owner: { read: true, write: true, execute: true },
    group: { read: true, write: false, execute: true },
    public: { read: true, write: false, execute: true },
  });
  const [setuid, setSetuid] = useState(false);
  const [setgid, setSetgid] = useState(false);
  const [sticky, setSticky] = useState(false);

  const [outputFlag, setOutputFlag] = useState<OutputFlag>("");
  const [recursive, setRecursive] = useState(false);
  const [preserveRoot, setPreserveRoot] = useState(false);
  const [targetName, setTargetName] = useState("filename");

  const [copiedKey, setCopiedKey] = useState<"octal" | "symbolic" | null>(null);
  const [presetsOpen, setPresetsOpen] = useState(false);

  const specialDigit = (setuid ? 4 : 0) + (setgid ? 2 : 0) + (sticky ? 1 : 0);
  const baseOctal = `${permsToDigit(perms.owner)}${permsToDigit(perms.group)}${permsToDigit(perms.public)}`;
  const octal = specialDigit > 0 ? `${specialDigit}${baseOctal}` : baseOctal;
  const symbolic = `${permsToSymbolic(perms.owner)}${permsToSymbolic(perms.group)}${permsToSymbolic(perms.public)}`;

  const symbolicClause = [
    `u=${permsToClause(perms.owner)}`,
    `g=${permsToClause(perms.group)}`,
    `o=${permsToClause(perms.public)}`,
  ].join(",");

  const flags = [
    recursive ? "-R" : "",
    outputFlag,
    preserveRoot ? "--preserve-root" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const safeTarget = targetName.trim() || (recursive ? "folder_name" : "filename");
  const octalCommand = `chmod ${flags ? `${flags} ` : ""}${octal} ${safeTarget}`;
  const symbolicCommand = `chmod ${flags ? `${flags} ` : ""}${symbolicClause} ${safeTarget}`;

  const toggle = (role: Role, perm: Perm) => {
    setPerms((prev) => ({
      ...prev,
      [role]: { ...prev[role], [perm]: !prev[role][perm] },
    }));
  };

  const applyOctal = (code: string) => {
    const clean = code.trim();
    if (/^[0-7]{3}$/.test(clean)) {
      setSetuid(false);
      setSetgid(false);
      setSticky(false);
      setPerms({
        owner: digitToPerms(Number(clean[0])),
        group: digitToPerms(Number(clean[1])),
        public: digitToPerms(Number(clean[2])),
      });
    } else if (/^[0-7]{4}$/.test(clean)) {
      const sp = Number(clean[0]);
      setSetuid((sp & 4) !== 0);
      setSetgid((sp & 2) !== 0);
      setSticky((sp & 1) !== 0);
      setPerms({
        owner: digitToPerms(Number(clean[1])),
        group: digitToPerms(Number(clean[2])),
        public: digitToPerms(Number(clean[3])),
      });
    }
  };

  const handleCopy = async (text: string, key: "octal" | "symbolic") => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="Chmod Calculator"
      description="Calculate Linux file permissions in octal (755) and symbolic (rwxr-xr-x) formats with special bits and command flags."
      guide={guide}
    >
      <div className="flex flex-col gap-6">
        {/* Permission Matrix Table */}
        <div className="border border-[#E5E5E5] rounded-[10px] overflow-hidden bg-white">
          <div className="grid grid-cols-4 items-center bg-[#FAFAFA] border-b border-[#E5E5E5] px-2.5 sm:px-4 py-3 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
            <div>Perm</div>
            {ROLE_LABELS.map((r) => (
              <div key={r.key} className="text-center leading-tight">
                <span className="hidden sm:inline">{r.label} </span>({r.short})
              </div>
            ))}
          </div>

          {PERM_BITS.map((bit, idx) => (
            <div
              key={bit.key}
              className={`grid grid-cols-4 items-center px-2.5 sm:px-4 py-2.5 sm:py-3 ${
                idx < PERM_BITS.length - 1 ? "border-b border-[#F0F0F0]" : ""
              }`}
            >
              <div className="flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-[13px] font-medium text-[#0A0A0A]">
                <span>{bit.label}</span>
                <span className="px-1 sm:px-1.5 py-0.5 text-[10px] sm:text-[11px] font-mono bg-[#F5F5F5] text-[#525252] rounded">
                  {bit.value}
                </span>
              </div>

              {ROLE_LABELS.map((role) => {
                const active = perms[role.key][bit.key];
                return (
                  <div key={role.key} className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => toggle(role.key, bit.key)}
                      aria-pressed={active}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-[8px] font-mono text-[13px] font-bold transition-all border ${
                        active
                          ? "bg-[#059669] text-white border-[#059669] shadow-sm hover:bg-[#047857]"
                          : "bg-[#FAFAFA] text-[#A3A3A3] border-[#E5E5E5] hover:border-[#D4D4D4] hover:text-[#525252]"
                      }`}
                    >
                      {bit.char}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Presets: Hamburger dropdown on mobile, pastel row on desktop */}
        <div className="sm:hidden">
          <button
            type="button"
            onClick={() => setPresetsOpen((v) => !v)}
            aria-expanded={presetsOpen}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-[13px] font-medium bg-[#FAFAFA] dark:bg-[#171717] text-[#0A0A0A] dark:text-white border border-[#E5E5E5] dark:border-[#262626] rounded-[8px]"
          >
            <span className="flex items-center gap-2">
              <Menu className="w-4 h-4" />
              <span>
                Presets{" "}
                {PRESETS.find((p) => p.code === octal)
                  ? `(${PRESETS.find((p) => p.code === octal)?.code})`
                  : ""}
              </span>
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${presetsOpen ? "rotate-180" : ""}`}
            />
          </button>

          {presetsOpen && (
            <div className="mt-2 flex flex-col gap-1.5 p-2 bg-[#FAFAFA] dark:bg-[#171717] border border-[#E5E5E5] dark:border-[#262626] rounded-[8px]">
              {PRESETS.map((preset) => (
                <button
                  key={preset.code}
                  type="button"
                  onClick={() => {
                    applyOctal(preset.code);
                    setPresetsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-[12px] font-medium rounded-[6px] border transition-all ${
                    octal === preset.code ? preset.active : preset.pastel
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="hidden sm:flex flex-wrap justify-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.code}
              type="button"
              onClick={() => applyOctal(preset.code)}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-[6px] border transition-all ${
                octal === preset.code ? preset.active : preset.pastel
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Special Bits */}
        <div className="flex flex-col items-center gap-2.5 py-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
            Special Bits
          </span>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { label: "Setuid", code: "4000", active: setuid, toggle: () => setSetuid((v) => !v) },
              { label: "Setgid", code: "2000", active: setgid, toggle: () => setSetgid((v) => !v) },
              { label: "Sticky Bit", code: "1000", active: sticky, toggle: () => setSticky((v) => !v) },
            ].map((sp) => (
              <button
                key={sp.code}
                type="button"
                onClick={sp.toggle}
                aria-pressed={sp.active}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition-colors ${
                  sp.active
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#525252] border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    sp.active ? "bg-[#10B981]" : "bg-[#D4D4D4]"
                  }`}
                />
                <span>{sp.label}</span>
                <span className="font-mono text-[11px] opacity-70">{sp.code}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Octal & Symbolic Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                Octal Notation
              </div>
              <div className="mt-1 font-mono text-[24px] font-bold text-[#0A0A0A]">{octal}</div>
            </div>
            <input
              type="text"
              maxLength={4}
              value={octal}
              onChange={(e) => applyOctal(e.target.value)}
              aria-label="Edit octal permission"
              className="w-20 px-2.5 py-1.5 text-center font-mono text-[14px] font-semibold bg-white border border-[#E5E5E5] rounded-[6px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="p-4 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
              Symbolic Notation
            </div>
            <div className="mt-1 font-mono text-[24px] font-bold text-[#0A0A0A]">{symbolic}</div>
          </div>
        </div>

        {/* Extra Chmod Command Options */}
        <div className="p-5 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] flex flex-col gap-5">
          <div className="text-center text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
            Extra Chmod Command Options
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {/* Output Mode */}
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                Output
              </span>
              <div className="flex flex-col gap-1.5">
                {OUTPUT_OPTIONS.map((opt) => (
                  <label
                    key={opt.label}
                    className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="chmod-output"
                      checked={outputFlag === opt.flag}
                      onChange={() => setOutputFlag(opt.flag)}
                      className="accent-[#059669]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Modifiers */}
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                Modifiers
              </span>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2.5 text-[13px] text-[#0A0A0A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recursive}
                    onChange={(e) => setRecursive(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#059669]"
                  />
                  <span>Recursive (-R)</span>
                </label>
                <label className="flex items-center gap-2.5 text-[13px] text-[#0A0A0A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preserveRoot}
                    onChange={(e) => setPreserveRoot(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#059669]"
                  />
                  <span>Preserve Root</span>
                </label>
              </div>
            </div>

            {/* Target */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="chmod-target"
                className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]"
              >
                Target File / Folder
              </label>
              <input
                id="chmod-target"
                type="text"
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                placeholder="filename"
                className="px-3 py-2 text-[13px] font-mono bg-white border border-[#E5E5E5] rounded-[6px] focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>
          </div>

          {/* Command Outputs */}
          <div className="flex flex-col gap-3">
            {[
              { key: "octal" as const, label: "Octal CHMOD command", cmd: octalCommand },
              { key: "symbolic" as const, label: "Symbolic CHMOD command", cmd: symbolicCommand },
            ].map((item) => (
              <div key={item.key} className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-[#525252]">{item.label}</span>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex-1 min-w-0 px-3.5 sm:px-4 py-3 bg-[#0F172A] text-[#F8FAFC] rounded-[8px] font-mono text-[12px] sm:text-[13px] overflow-x-auto whitespace-nowrap">
                    <span className="text-[#64748B] select-none">$ </span>
                    {item.cmd}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.cmd, item.key)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-3 text-[12px] font-medium bg-white text-[#0A0A0A] border border-[#E5E5E5] rounded-[8px] hover:bg-[#F5F5F5] shrink-0"
                  >
                    {copiedKey === item.key ? (
                      <Check className="w-3.5 h-3.5 text-[#059669]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedKey === item.key ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
