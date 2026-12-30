"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check } from "lucide-react";

const EXAMPLES = [
  { label: "Polynomial", expr: "3x^4 - 5x^2 + 7x - 2" },
  { label: "Trig", expr: "sin(x) + 2cos(x)" },
  { label: "Exponential", expr: "e^x + ln(x)" },
  { label: "Mixed", expr: "x^3 - 4sin(x) + 1/x" },
];

function differentiateTerm(term: string): { deriv: string; rule: string } {
  const t = term.replace(/\s+/g, "");
  if (!t) return { deriv: "", rule: "" };

  // Constant
  if (/^[+-]?\d+(\.\d+)?$/.test(t)) {
    return { deriv: "0", rule: `d/dx(${t}) = 0 (Constant rule)` };
  }

  // Match optional sign/coeff + x^n or x
  const polyMatch = t.match(/^([+-]?\d*(?:\.\d+)?)x(?:\^([+-]?\d+(?:\.\d+)?))?$/);
  if (polyMatch) {
    const rawC = polyMatch[1];
    const c = rawC === "" || rawC === "+" ? 1 : rawC === "-" ? -1 : parseFloat(rawC);
    const n = polyMatch[2] !== undefined ? parseFloat(polyMatch[2]) : 1;
    const newC = +(c * n).toFixed(4);
    const newN = +(n - 1).toFixed(4);
    let deriv = "";
    if (newC === 0) deriv = "0";
    else if (newN === 0) deriv = `${newC}`;
    else if (newN === 1) deriv = `${newC === 1 ? "" : newC === -1 ? "-" : newC}x`;
    else deriv = `${newC === 1 ? "" : newC === -1 ? "-" : newC}x^${newN}`;
    return { deriv, rule: `d/dx(${t}) = ${deriv} (Power rule)` };
  }

  // 1/x or c/x
  const invMatch = t.match(/^([+-]?\d*(?:\.\d+)?)\/x$/);
  if (invMatch) {
    const rawC = invMatch[1];
    const c = rawC === "" || rawC === "+" ? 1 : rawC === "-" ? -1 : parseFloat(rawC);
    const deriv = `${-c}/x^2`;
    return { deriv, rule: `d/dx(${t}) = ${deriv} (Power rule: x⁻¹)` };
  }

  // Trig / exp / ln with optional leading coeff
  const fnMatch = t.match(/^([+-]?\d*(?:\.\d+)?)(sin\(x\)|cos\(x\)|tan\(x\)|e\^x|ln\(x\))$/);
  if (fnMatch) {
    const rawC = fnMatch[1];
    const c = rawC === "" || rawC === "+" ? 1 : rawC === "-" ? -1 : parseFloat(rawC);
    const fn = fnMatch[2];
    const fmt = (val: number, body: string) =>
      val === 1 ? body : val === -1 ? `-${body}` : `${val}${body}`;

    if (fn === "sin(x)") return { deriv: fmt(c, "cos(x)"), rule: `d/dx(${t}) = ${fmt(c, "cos(x)")}` };
    if (fn === "cos(x)") return { deriv: fmt(-c, "sin(x)"), rule: `d/dx(${t}) = ${fmt(-c, "sin(x)")}` };
    if (fn === "tan(x)") return { deriv: fmt(c, "sec^2(x)"), rule: `d/dx(${t}) = ${fmt(c, "sec²(x)")}` };
    if (fn === "e^x") return { deriv: fmt(c, "e^x"), rule: `d/dx(${t}) = ${fmt(c, "e^x")}` };
    if (fn === "ln(x)") return { deriv: `${c}/x`, rule: `d/dx(${t}) = ${c}/x` };
  }

  return { deriv: `d/dx(${t})`, rule: `Symbolic derivative of ${t}` };
}

function evalNumeric(expr: string, x: number): number | null {
  try {
    const js = expr
      .replace(/\s+/g, "")
      .replace(/(\d)([a-zA-Z(])/g, "$1*$2")
      .replace(/\^/g, "**")
      .replace(/sin\(/g, "Math.sin(")
      .replace(/cos\(/g, "Math.cos(")
      .replace(/tan\(/g, "Math.tan(")
      .replace(/ln\(/g, "Math.log(")
      .replace(/e\*\*x/g, "Math.exp(x)")
      .replace(/sec\*\*2\(x\)/g, "(1/Math.cos(x)**2)");
    const fn = new Function("x", `return (${js});`);
    const res = fn(x);
    return typeof res === "number" && Number.isFinite(res) ? res : null;
  } catch {
    return null;
  }
}

const guide = {
  slug: "derivative-calculator",
  steps: [
    "Choose an example or enter a function of x, such as 3x^2 + 2x.",
    "Read the derivative and check the rule shown for each term.",
    "Enter a value of x to check the slope at a point, then copy the formula if needed.",
  ],
  benefit: "Check a derivative term by term and compare the symbolic result with the slope at a chosen point. The examples show the notation this calculator understands.",
  questions: [
    ["Which variable should I use?", "Write the function in terms of x."],
    ["How do I enter a power?", "Use a caret. For example, x^3 represents x cubed."],
    ["What is the derivative of x squared?", "The derivative is 2x, which gives a slope of 6 at x equal to 3."],
    ["Why is a constant missing from the answer?", "A constant has a derivative of zero."],
    ["Will it handle any expression?", "It covers a limited set of terms. Start from an example before trying a more complex function."],
  ],
  related: ["integral-calculator", "percentage-calculator", "number-base-converter", "unit-converter", "aspect-ratio-calculator", "roman-numeral-converter"],
} satisfies ToolGuide;

export default function DerivativeCalculatorPage() {
  const [expr, setExpr] = useState("3x^4 - 5x^2 + 7x - 2");
  const [xVal, setXVal] = useState("2");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const clean = expr.replace(/\s+/g, "");
    if (!clean) return { formula: "", steps: [] as string[], numeric: null as number | null };
    const terms = clean.match(/[+-]?[^+-]+/g) || [];
    const parts: string[] = [];
    const steps: string[] = [];

    for (const term of terms) {
      const { deriv, rule } = differentiateTerm(term);
      if (rule) steps.push(rule);
      if (deriv && deriv !== "0") {
        parts.push(deriv.startsWith("-") || parts.length === 0 ? deriv : `+ ${deriv}`);
      }
    }

    const formula = parts.length ? parts.join(" ").replace(/\+\s-/g, "- ") : "0";
    const xNum = parseFloat(xVal);
    const numeric = !Number.isNaN(xNum) ? evalNumeric(formula, xNum) : null;
    return { formula, steps, numeric };
  }, [expr, xVal]);

  const copy = () => {
    navigator.clipboard.writeText(result.formula);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="Derivative Calculator"
      description="Compute symbolic derivatives and evaluate slopes at any x — 100% client-side"
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-[#6B6B6B]">Examples:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => setExpr(ex.expr)}
              className="px-2.5 py-1 text-[12px] rounded-full border border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#0A0A0A] text-[#0A0A0A] transition-colors"
            >
              {ex.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-3 flex flex-col gap-1.5">
            <label htmlFor="deriv-expr" className="text-[12px] font-[500] text-[#6B6B6B]">
              Function f(x)
            </label>
            <input
              id="deriv-expr"
              type="text"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              placeholder="e.g. 3x^4 - 5x^2 + sin(x)"
              className="h-10 px-3 font-mono text-[14px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="deriv-x" className="text-[12px] font-[500] text-[#6B6B6B]">
              Evaluate at x =
            </label>
            <input
              id="deriv-x"
              type="number"
              value={xVal}
              onChange={(e) => setXVal(e.target.value)}
              className="h-10 px-3 font-mono text-[14px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
        </div>

        <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-[500] uppercase tracking-wider text-[#6B6B6B]">
              Derivative f&apos;(x)
            </span>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] rounded-[6px] bg-[#0A0A0A] text-white hover:bg-[#262626]"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="font-mono text-[18px] font-[500] text-[#0A0A0A] m-0 break-all">
            {result.formula || "—"}
          </p>
          {result.numeric !== null && (
            <p className="text-[13px] text-[#6B6B6B] m-0">
              Slope at <code className="font-mono text-[#0A0A0A]">x = {xVal}</code>:{" "}
              <strong className="font-mono text-[#0A0A0A]">{+result.numeric.toFixed(6)}</strong>
            </p>
          )}
        </div>

        {result.steps.length > 0 && (
          <div className="p-4 rounded-[10px] border border-[#E5E5E5] bg-white flex flex-col gap-2">
            <span className="text-[12px] font-[500] uppercase tracking-wider text-[#6B6B6B]">
              Step-by-Step Rules
            </span>
            <ul className="m-0 pl-4 flex flex-col gap-1 text-[13px] font-mono text-[#0A0A0A]">
              {result.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
