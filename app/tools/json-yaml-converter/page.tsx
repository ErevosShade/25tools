"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function jsonToYaml(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (value === null) return "null";
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  if (typeof value === "string") {
    if (
      value === "" ||
      /[:#\n\r"']/.test(value) ||
      /^(true|false|null|yes|no)$/i.test(value) ||
      !Number.isNaN(Number(value))
    ) {
      return JSON.stringify(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value
      .map((item) => {
        const rendered = jsonToYaml(item, indent + 1);
        if (typeof item === "object" && item !== null && !Array.isArray(item)) {
          const lines = rendered.split("\n");
          return `${pad}- ${lines[0].trimStart()}\n${lines.slice(1).join("\n")}`.trimEnd();
        }
        return `${pad}- ${rendered}`;
      })
      .join("\n");
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    return entries
      .map(([k, v]) => {
        const safeKey = /[:#\s"']/.test(k) ? JSON.stringify(k) : k;
        if (typeof v === "object" && v !== null && (Array.isArray(v) ? v.length > 0 : Object.keys(v).length > 0)) {
          return `${pad}${safeKey}:\n${jsonToYaml(v, indent + 1)}`;
        }
        return `${pad}${safeKey}: ${jsonToYaml(v, indent + 1)}`;
      })
      .join("\n");
  }
  return String(value);
}

function parseYamlScalar(raw: string): unknown {
  const s = raw.trim();
  if (s === "" || s === "null" || s === "~") return null;
  if (s === "true") return true;
  if (s === "false") return false;
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  if (!Number.isNaN(Number(s)) && s !== "") return Number(s);
  if (s.startsWith("[") && s.endsWith("]")) {
    try { return JSON.parse(s); } catch { return s; }
  }
  return s;
}

function yamlToJson(yamlStr: string): unknown {
  const lines = yamlStr
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+#.*$/, ""))
    .filter((l) => l.trim() !== "" && !l.trim().startsWith("#"));

  let index = 0;

  function parseBlock(minIndent: number): unknown {
    if (index >= lines.length) return null;
    const firstLine = lines[index];
    const firstTrim = firstLine.trimStart();

    if (firstTrim.startsWith("- ") || firstTrim === "-") {
      const arr: unknown[] = [];
      while (index < lines.length) {
        const line = lines[index];
        const indent = line.length - line.trimStart().length;
        if (indent < minIndent) break;
        const trimmed = line.trimStart();
        if (!trimmed.startsWith("- ") && trimmed !== "-") break;

        const rest = trimmed.slice(2).trim();
        index++;
        if (rest === "") {
          arr.push(parseBlock(indent + 1));
        } else if (rest.includes(": ")) {
          const colonIdx = rest.indexOf(": ");
          const key = rest.slice(0, colonIdx).trim();
          const val = rest.slice(colonIdx + 2).trim();
          const obj: Record<string, unknown> = { [key]: parseYamlScalar(val) };
          while (index < lines.length) {
            const nextLine = lines[index];
            const nextIndent = nextLine.length - nextLine.trimStart().length;
            if (nextIndent <= indent) break;
            const nextTrim = nextLine.trimStart();
            const cIdx = nextTrim.indexOf(":");
            if (cIdx === -1) break;
            const k = nextTrim.slice(0, cIdx).trim();
            const v = nextTrim.slice(cIdx + 1).trim();
            index++;
            obj[k] = v === "" ? parseBlock(nextIndent + 1) : parseYamlScalar(v);
          }
          arr.push(obj);
        } else {
          arr.push(parseYamlScalar(rest));
        }
      }
      return arr;
    }

    const obj: Record<string, unknown> = {};
    while (index < lines.length) {
      const line = lines[index];
      const indent = line.length - line.trimStart().length;
      if (indent < minIndent) break;
      const trimmed = line.trimStart();
      if (trimmed.startsWith("- ")) break;

      const colonIdx = trimmed.indexOf(":");
      if (colonIdx === -1) {
        index++;
        continue;
      }
      const key = trimmed.slice(0, colonIdx).trim().replace(/^["']|["']$/g, "");
      const val = trimmed.slice(colonIdx + 1).trim();
      index++;
      if (val === "") {
        obj[key] = parseBlock(indent + 1);
      } else {
        obj[key] = parseYamlScalar(val);
      }
    }
    return obj;
  }

  return parseBlock(0);
}

const SAMPLE_JSON = `{
  "name": "GriffinKit",
  "version": 1,
  "features": ["fast", "private", "client-side"],
  "config": {
    "theme": "linear",
    "dark": false
  }
}`;

const guide = {
  slug: "json-yaml-converter",
  steps: [
    "Select JSON to YAML or YAML to JSON to match the source format.",
    "Paste a small example and inspect the indentation and value types.",
    "Copy the output and check it with the application that will read it.",
  ],
  benefit: "Compare the same configuration in two common formats. A small sample helps you check nesting and value types before updating a larger configuration.",
  questions: [
    ["Which direction can I convert?", "Choose JSON to YAML or YAML to JSON."],
    ["Why is indentation important?", "YAML uses indentation to identify which keys and list items belong together."],
    ["Will YAML comments survive?", "JSON has no comment syntax. Keep a copy of the annotated file."],
    ["How do I preserve a number-like string?", "Quote it in the YAML and check the type in the JSON output."],
    ["Is every YAML feature supported?", "The parser is designed for basic structures. Use a full YAML parser for anchors, tags and complex multiline values."],
  ],
  related: ["json-to-csv", "csv-to-json", "xml-formatter", "markdown-table-generator", "json-formatter", "sql-to-json", "json-to-typescript"],
} satisfies ToolGuide;

export default function JsonYamlConverterPage() {
  const [mode, setMode] = useState<"json-to-yaml" | "yaml-to-json">("json-to-yaml");
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" };
    try {
      if (mode === "json-to-yaml") {
        const parsed = JSON.parse(input);
        return { output: jsonToYaml(parsed), error: "" };
      } else {
        const parsed = yamlToJson(input);
        return { output: JSON.stringify(parsed, null, 2), error: "" };
      }
    } catch (err) {
      return { output: "", error: err instanceof Error ? err.message : "Conversion failed" };
    }
  }, [input, mode]);

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="JSON ↔ YAML Converter"
      description="Convert between JSON and YAML formats cleanly and instantaneously in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {(["json-to-yaml", "yaml-to-json"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  if (output) setInput(output);
                }}
                className={cn(
                  "h-8 px-4 rounded-[8px] border text-[13px] font-[500] transition-colors duration-100",
                  mode === m
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                )}
              >
                {m === "json-to-yaml" ? "JSON → YAML" : "YAML → JSON"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMode("json-to-yaml");
                setInput(SAMPLE_JSON);
              }}
              className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
            >
              Load Sample
            </button>
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">
              {mode === "json-to-yaml" ? "JSON Input" : "YAML Input"}
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === "json-to-yaml" ? '{"key": "value"}' : "key: value"}
              rows={11}
              className={cn(
                "w-full p-3.5 rounded-[8px] border border-[#E5E5E5] font-mono text-[13px]",
                "bg-[#F5F5F5] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none resize-y",
                "focus:bg-white focus:border-[#0A0A0A] transition-colors duration-100"
              )}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-[500] text-[#0A0A0A]">
                {mode === "json-to-yaml" ? "YAML Output" : "JSON Output"}
              </label>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!output}
                className="h-7 px-2.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] disabled:opacity-40 hover:border-[#0A0A0A] transition-colors"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="Converted output will appear here..."
              rows={11}
              className="w-full p-3.5 rounded-[8px] border border-[#E5E5E5] font-mono text-[13px] bg-[#FAFAFA] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none resize-y"
            />
          </div>
        </div>

        {error && <p className="text-[13px] text-red-500 m-0">Error: {error}</p>}
      </div>
    </ToolPageWrapper>
  );
}
