"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

const QUICK_DISCOUNTS = [10, 15, 20, 25, 30, 40, 50, 70];

function formatCurrency(val: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(val);
}

const guide = {
  slug: "discount-calculator",
  steps: [
    "Enter the original price and primary discount percentage (or pick a quick preset).",
    "Optionally add a stacked extra discount and sales tax rate.",
    "Instantly see your sale price, total savings, and final checkout total.",
  ],
  benefit: "Check how two discounts combine and see the effect of tax on the final amount. The separate fields avoid adding discount percentages that apply to different prices.",
  questions: [
    ["What is 25% off 120?", "The saving is 30 and the price before tax is 90."],
    ["Do two discounts add together?", "The second discount applies to the already reduced amount."],
    ["What happens with two 10% discounts?", "A price of 100 falls to 90 and then 81, a total reduction of 19%."],
    ["Can I skip tax?", "Leave the tax percentage at zero to see only the discounted price."],
    ["Why might a receipt differ?", "A store can apply its own rounding, exclusions and tax rules."],
  ],
  related: ["percentage-calculator", "loan-emi-calculator", "compound-interest-calculator", "date-calculator", "unit-converter", "data-size-converter"],
} satisfies ToolGuide;

export default function DiscountCalculatorPage() {
  const [originalPrice, setOriginalPrice] = useState("120");
  const [discountPct, setDiscountPct] = useState("25");
  const [extraDiscountPct, setExtraDiscountPct] = useState("0");
  const [taxPct, setTaxPct] = useState("0");

  const result = useMemo(() => {
    const price = parseFloat(originalPrice);
    const d1 = parseFloat(discountPct);
    const d2 = parseFloat(extraDiscountPct) || 0;
    const tax = parseFloat(taxPct) || 0;

    if (
      isNaN(price) ||
      price < 0 ||
      isNaN(d1) ||
      d1 < 0 ||
      d1 > 100 ||
      d2 < 0 ||
      d2 > 100 ||
      tax < 0
    ) {
      return null;
    }

    const afterFirst = price * (1 - d1 / 100);
    const salePrice = afterFirst * (1 - d2 / 100);
    const totalSaved = price - salePrice;
    const effectiveDiscountPct = price > 0 ? (totalSaved / price) * 100 : 0;
    const taxAmount = salePrice * (tax / 100);
    const finalTotal = salePrice + taxAmount;

    return {
      salePrice,
      totalSaved,
      effectiveDiscountPct,
      taxAmount,
      finalTotal,
    };
  }, [originalPrice, discountPct, extraDiscountPct, taxPct]);

  return (
    <ToolPageWrapper
      toolName="Discount & Sale Price Calculator"
      description="Calculate sale prices, total savings, stacked discounts, and final price after sales tax."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setOriginalPrice("120");
              setDiscountPct("25");
              setExtraDiscountPct("0");
              setTaxPct("0");
            }}
            className="h-7 px-3 rounded-[6px] border border-[#E5E5E5] bg-white text-[11px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
          >
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label htmlFor="orig-price" className="text-[12px] font-[500] text-[#525252]">Original Price ($)</label>
            <input
              id="orig-price"
              type="number"
              min="0"
              step="any"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label className="text-[12px] font-[500] text-[#525252]">Discount (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={discountPct}
              onChange={(e) => setDiscountPct(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label className="text-[12px] font-[500] text-[#525252]">Extra Stacked Discount (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={extraDiscountPct}
              onChange={(e) => setExtraDiscountPct(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-2">
            <label className="text-[12px] font-[500] text-[#525252]">Sales Tax (%)</label>
            <input
              type="number"
              min="0"
              step="any"
              value={taxPct}
              onChange={(e) => setTaxPct(e.target.value)}
              className="h-9 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
        </div>

        {/* Quick Discount Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] text-[#737373] mr-1">Quick discount:</span>
          {QUICK_DISCOUNTS.map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setDiscountPct(String(pct))}
              className={cn(
                "h-7 px-2.5 rounded-[6px] text-[12px] font-[500] tabular-nums transition-colors",
                discountPct === String(pct)
                  ? "bg-[#0A0A0A] text-white"
                  : "bg-[#FAFAFA] border border-[#E5E5E5] text-[#525252] hover:bg-[#F5F5F5]"
              )}
            >
              {pct}%
            </button>
          ))}
        </div>

        {result ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#0A0A0A] text-white rounded-[10px] p-4 flex flex-col gap-1">
              <span className="text-[11px] text-[#A3A3A3] uppercase tracking-[0.04em]">
                {parseFloat(taxPct) > 0 ? "Final Price (incl. tax)" : "Sale Price"}
              </span>
              <span className="text-[24px] font-[600] tracking-[-0.02em] tabular-nums">
                {formatCurrency(result.finalTotal)}
              </span>
              {parseFloat(taxPct) > 0 && (
                <span className="text-[11px] text-[#A3A3A3] tabular-nums">
                  Before tax: {formatCurrency(result.salePrice)} (+{formatCurrency(result.taxAmount)} tax)
                </span>
              )}
            </div>

            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-1">
              <span className="text-[11px] text-[#737373] uppercase tracking-[0.04em]">You Save</span>
              <span className="text-[22px] font-[600] text-[#0A0A0A] tracking-[-0.02em] tabular-nums">
                {formatCurrency(result.totalSaved)}
              </span>
              <span className="text-[11px] text-[#737373] tabular-nums">
                {result.effectiveDiscountPct.toFixed(1)}% off original price
              </span>
            </div>

            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-4 flex flex-col gap-1">
              <span className="text-[11px] text-[#737373] uppercase tracking-[0.04em]">Original Price</span>
              <span className="text-[22px] font-[600] text-[#737373] line-through tracking-[-0.02em] tabular-nums">
                {formatCurrency(parseFloat(originalPrice) || 0)}
              </span>
              <span className="text-[11px] text-[#737373]">
                100% client-side calculation
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[10px] p-6 text-center text-[13px] text-[#737373]">
            Enter a valid price and discount percentage (0–100%) to calculate your savings.
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
