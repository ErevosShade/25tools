import { describe, it, expect } from "vitest";
import {
  initial,
  split,
  importData,
  read,
  histogram,
  csv,
  types,
  join,
  columns,
  fromRows,
} from "@/app/tools/graph-generator/data";
import { draw } from "@/app/tools/graph-generator/render";
import { options } from "@/app/tools/graph-generator/options";

describe("graph generator", () => {
  it("keeps spaces while typing in table cells and trims them for plotting", () => {
    const p = fromRows([["City", "Y"], ["New ", "1"], ["York", "2"]], initial);
    expect(columns(p, true)[0]).toEqual(["New ", "York"]);
    expect(read(p).x).toEqual(["New", "York"]);
  });
  it.each([{ bins: 1.5 }, { width: -1 }, { symbol: "unknown" }, { precision: 101 }])(
    "rejects invalid project settings %j",
    (patch) => {
      const text = JSON.stringify({ graphVersion: 1, project: { ...initial, ...patch } });
      expect(() => importData(text, initial)).toThrow("Invalid chart");
    },
  );
  it("pairs direct labels with numeric values", () => {
    expect(
      read({ ...initial, x: "X: 1 , 2 , 3", series: [{ ...initial.series[0], raw: "Y: 2 3 4" }] }),
    ).toMatchObject({ x: ["1", "2", "3"], y: [[2, 3, 4]] });
    expect(split("New York\nNew Jersey")).toEqual(["New York", "New Jersey"]);
    expect(split(join(["a,b", "c", ""]))).toEqual(["a,b", "c", ""]);
    expect(() => read({ ...initial, x: "1,2" })).toThrow("Match");
    expect(() => read({ ...initial, series: [{ ...initial.series[0], raw: "2,,4" }] })).toThrow("position 2");
  });
  it("round trips quoted CSV, spreadsheet data, JSON and projects", () => {
    const p = importData("City\tA\tB\nNew York\t1\t2\nLondon\t3\t4", initial);
    expect(read(importData(csv(p), initial))).toMatchObject({
      x: ["New York", "London"],
      y: [
        [1, 3],
        [2, 4],
      ],
    });
    expect(read(importData('[{"X":"a,b","Y":-3}]', initial)).x).toEqual(["a,b"]);
    expect(importData(JSON.stringify({ graphVersion: 1, project: p }), initial)).toEqual(p);
  });
  it("includes the maximum in the last histogram bin", () => {
    expect(histogram([0, 1, 2, 3, 4], 2).y).toEqual([[2, 3]]);
    expect(histogram([2, 2], 5).y).toEqual([[2]]);
  });
  it("validates custom margins, widths and ticks", () => {
    expect(options({ ...initial, auto: false, left: 115, barWidth: 30 })).toMatchObject({
      grid: { left: 115 },
      series: [{ barWidth: 30 }],
    });
    expect(() => options({ ...initial, auto: false, left: 500, right: 500 })).toThrow("margins");
    expect(() => options({ ...initial, yStep: "0.00001" })).toThrow("interval");
  });
  it.each(types)("renders %s to a standalone SVG", async (kind) => {
    const svg = await draw({ ...initial, kind, title: "Test & plot" }).text();
    expect(svg).toContain("<svg");
    expect(svg).toContain("Test &amp; plot");
    expect(svg).not.toContain("NaN");
  });
});
