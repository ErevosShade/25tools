"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check, Trash2 } from "lucide-react";

function capitalize(str: string): string {
  const cleaned = str.replace(/[^a-zA-Z0-9_$]/g, " ").trim();
  if (!cleaned) return "GeneratedType";
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function isValidIdentifier(key: string): boolean {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key);
}

function jsonToTs(
  value: unknown,
  rootName: string,
  useExport: boolean,
  optionalFields: boolean
): string {
  const interfaces: string[] = [];
  const seenNames = new Map<string, number>();

  function uniqueName(base: string): string {
    const count = seenNames.get(base) ?? 0;
    seenNames.set(base, count + 1);
    return count === 0 ? base : `${base}${count + 1}`;
  }

  function inferType(val: unknown, nameHint: string): string {
    if (val === null) return "null";
    if (Array.isArray(val)) {
      if (val.length === 0) return "unknown[]";
      const itemTypes = new Set<string>();
      for (const item of val) {
        itemTypes.add(inferType(item, `${nameHint}Item`));
      }
      const types = Array.from(itemTypes);
      if (types.length === 1) {
        const t = types[0];
        return t.includes(" ") || t.includes("|") ? `(${t})[]` : `${t}[]`;
      }
      return `(${types.join(" | ")})[]`;
    }
    if (typeof val === "object") {
      const ifaceName = uniqueName(capitalize(nameHint));
      buildInterface(val as Record<string, unknown>, ifaceName);
      return ifaceName;
    }
    return typeof val;
  }

  function buildInterface(obj: Record<string, unknown>, name: string) {
    const entries = Object.entries(obj);
    const lines = entries.map(([key, val]) => {
      const propName = isValidIdentifier(key) ? key : JSON.stringify(key);
      const opt = optionalFields ? "?" : "";
      const propType = inferType(val, key);
      return `  ${propName}${opt}: ${propType};`;
    });
    const prefix = useExport ? "export " : "";
    interfaces.push(`${prefix}interface ${name} {\n${lines.join("\n")}\n}`);
  }

  if (Array.isArray(value)) {
    const typeStr = inferType(value, rootName);
    const prefix = useExport ? "export " : "";
    return `${interfaces.join("\n\n")}${interfaces.length ? "\n\n" : ""}${prefix}type ${capitalize(rootName)} = ${typeStr};`;
  }

  if (typeof value === "object" && value !== null) {
    buildInterface(value as Record<string, unknown>, capitalize(rootName));
    return interfaces.reverse().join("\n\n");
  }

  const prefix = useExport ? "export " : "";
  return `${prefix}type ${capitalize(rootName)} = ${inferType(value, rootName)};`;
}

const SAMPLE_JSON = `{
  "id": 101,
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "isActive": true,
  "roles": ["admin", "developer"],
  "profile": {
    "github": "adalovelace",
    "followers": 4200
  }
}`;

const guide = {
  slug: "json-to-typescript",
  steps: [
    "Paste any valid JSON object or array into the input editor.",
    "Customize the root interface name, export keyword, and optionality.",
    "Copy the generated TypeScript interfaces with one click.",
  ],
  benefit: "Turn a sample response into a starting point for TypeScript declarations. Naming the root interface first saves cleanup when you paste it into a project.",
  questions: [
    ["What kind of JSON should I use?", "Start with a representative object or an array of similar records."],
    ["Are nested objects supported?", "Nested objects can generate additional interfaces referenced by the parent."],
    ["Can I rename the main interface?", "Edit the root name before copying the result."],
    ["What does the optional setting change?", "It adds question marks to properties so they may be absent."],
    ["Does the output validate data at runtime?", "TypeScript interfaces describe expected shapes. Runtime input still needs its own checks."],
  ],
  related: ["json-formatter", "text-diff", "json-escape-unescape", "json-to-csv", "csv-to-json", "json-yaml-converter", "xml-formatter"],
} satisfies ToolGuide;

export default function JsonToTypescriptPage() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [rootName, setRootName] = useState("Root");
  const [useExport, setUseExport] = useState(true);
  const [optionalFields, setOptionalFields] = useState(false);
  const [copied, setCopied] = useState(false);

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" };
    try {
      const parsed = JSON.parse(input);
      return {
        output: jsonToTs(parsed, rootName || "Root", useExport, optionalFields),
        error: "",
      };
    } catch (e) {
      return {
        output: "",
        error: e instanceof Error ? e.message : "Invalid JSON input.",
      };
    }
  }, [input, rootName, useExport, optionalFields]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="JSON to TypeScript"
      description="Convert JSON objects and arrays into clean TypeScript interfaces and types, 100% in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {/* Options */}
        <div className="flex flex-wrap items-center gap-4 p-3 bg-[#F5F5F5] rounded-[8px]">
          <label className="flex items-center gap-2 text-[13px] font-medium text-[#0A0A0A]">
            Root Name:
            <input
              type="text"
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              placeholder="Root"
              className="px-2.5 py-1 text-[13px] font-mono bg-white border border-[#E5E5E5] rounded-[6px] w-36 focus:outline-none focus:border-[#0A0A0A]"
            />
          </label>
          <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer">
            <input
              type="checkbox"
              checked={useExport}
              onChange={(e) => setUseExport(e.target.checked)}
              className="rounded accent-[#0A0A0A]"
            />
            Add <code className="font-mono text-[12px]">export</code>
          </label>
          <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer">
            <input
              type="checkbox"
              checked={optionalFields}
              onChange={(e) => setOptionalFields(e.target.checked)}
              className="rounded accent-[#0A0A0A]"
            />
            Optional properties (<code className="font-mono text-[12px]">?:</code>)
          </label>
        </div>

        {/* Editors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
                JSON Input
              </span>
              <button
                onClick={() => setInput("")}
                className="flex items-center gap-1 text-[12px] text-[#737373] hover:text-[#0A0A0A]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste JSON here..."
              rows={14}
              spellCheck={false}
              className="w-full p-3.5 font-mono text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A] resize-y"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
                TypeScript Output
              </span>
              <button
                onClick={handleCopy}
                disabled={!output}
                className="flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium bg-[#0A0A0A] text-white rounded-[6px] disabled:opacity-40 hover:bg-[#262626] transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            {error ? (
              <div className="p-3.5 text-[13px] font-mono text-red-600 bg-red-50 border border-red-200 rounded-[8px] min-h-[300px]">
                {error}
              </div>
            ) : (
              <textarea
                readOnly
                value={output}
                rows={14}
                spellCheck={false}
                placeholder="TypeScript interfaces will appear here..."
                className="w-full p-3.5 font-mono text-[13px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] focus:outline-none resize-y"
              />
            )}
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
