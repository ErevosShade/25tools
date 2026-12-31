import Papa from "papaparse";

export const types = ["Bar", "Line", "Area", "Scatter", "Pie", "Doughnut", "Radar", "Histogram"] as const;
export const palettes = {
  Orchard: ["#ae2451", "#197a76", "#e79a30", "#6557b3", "#4378bb", "#db6046"],
  Ocean: ["#11628a", "#14a199", "#6244ac", "#449ddb", "#3352ac", "#86c646"],
  Ink: ["#202020", "#606060", "#909090", "#383838", "#777777", "#aaaaaa"],
};
export type Series = { name: string; raw: string; color: string };
export const initial = {
  kind: "Bar" as (typeof types)[number],
  x: "1, 2, 3",
  series: [{ name: "Series 1", raw: "2, 3, 4", color: palettes.Orchard[0] }],
  title: "",
  subtitle: "",
  xTitle: "",
  yTitle: "",
  font: "Arial",
  size: 18,
  text: "#34313a",
  background: "#ffffff",
  transparent: false,
  width: 1000,
  height: 650,
  top: 70,
  bottom: 70,
  left: 80,
  right: 50,
  linked: false,
  auto: true,
  horizontal: false,
  stack: false,
  barWidth: 0,
  gap: 30,
  innerGap: 15,
  radius: 6,
  border: 0,
  stroke: "#282735",
  opacity: 100,
  smooth: false,
  lineWidth: 4,
  lineStyle: "solid",
  point: 12,
  symbol: "circle",
  fill: 35,
  angle: 90,
  sliceGap: 2,
  hole: 52,
  bins: 6,
  polygon: true,
  labels: false,
  legend: "Bottom",
  palette: "Orchard" as keyof typeof palettes,
  multicolor: false,
  grid: true,
  verticalGrid: false,
  minor: false,
  gridColor: "#dddde5",
  gridType: "dashed",
  gridWidth: 1,
  numeric: false,
  xMin: "",
  xMax: "",
  xStep: "",
  yMin: "",
  yMax: "",
  yStep: "",
  xReverse: false,
  yReverse: false,
  xShow: true,
  yShow: true,
  rotate: 0,
  axisWidth: 1,
  labelGap: 12,
  zero: true,
  format: "Number",
  precision: -1,
  reference: "",
  average: false,
  trend: false,
};
export type Project = typeof initial;
export const limit = 500;
export const maxSeries = 12;

export function split(raw: string, preserveSpaces = false) {
  const text = raw.trim().replace(/^[xy]\d*\s*:\s*/i, "");
  if (!text) return [];
  if (!/[,\n\t"]/.test(text)) return text.split(/\s+/);
  const result = Papa.parse<string[]>(text, {
    delimiter: text.includes(",") || text.includes('"') ? "," : "\t",
  });
  if (result.errors.length) throw Error("Check the quotation marks in your values.");
  const cells = result.data.flat();
  return preserveSpaces ? cells : cells.map((s) => s.trim());
}

export function join(items: string[]) {
  return Papa.unparse([items], { quotes: items.length === 1 || items.some((s) => /^[xy]\d*\s*:/i.test(s)) });
}

export function columns(p: Project, preserveSpaces = false) {
  return [split(p.x, preserveSpaces), ...p.series.map((s) => split(s.raw, preserveSpaces))];
}

export function fromRows(rows: string[][], p: Project) {
  const [headers, ...body] = rows;
  if (!headers || headers.length < 2 || headers.length > maxSeries + 1 || !body.length || body.length > limit)
    throw Error("Use a header row, 1–12 datasets and 1–500 data rows.");
  if (body.some((row) => row.length !== headers.length || row.some((v) => /[\r\n]/.test(v))))
    throw Error("Use the same number of cells in every row and keep each cell on one line.");
  return {
    ...p,
    x: join(body.map((r) => r[0])),
    series: headers.slice(1).map((name, i) => ({
      name: name || "Series " + (i + 1),
      raw: join(body.map((r) => r[i + 1])),
      color: p.series[i]?.color ?? palettes[p.palette][i % 6],
    })),
  };
}

export function importData(text: string, p: Project) {
  if (text.length > 500000) throw Error("Use a file under 500 KB.");
  if (/^\s*[\[{]/.test(text)) {
    const data = JSON.parse(text);
    if (data?.graphVersion === 1) {
      const project = data.project;
      if (
        !project ||
        !Array.isArray(project.series) ||
        !project.series.length ||
        project.series.length > maxSeries ||
        !types.includes(project.kind) ||
        !["circle", "rect", "triangle", "diamond", "roundRect"].includes(project.symbol) ||
        !["Arial", "Georgia", "Verdana", "Courier New", "Times New Roman"].includes(project.font) ||
        project.width < 320 || project.width > 3000 ||
        project.height < 300 || project.height > 3000 ||
        project.bins < 1 || project.bins > 50 ||
        project.precision < -1 || project.precision > 8 ||
        !Object.hasOwn(palettes, project.palette) ||
        !project.series.every(
          (s: Series) =>
            s &&
            [s.name, s.raw, s.color].every((v) => typeof v === "string") &&
            /^#[\da-f]{6}$/i.test(s.color),
        )
      )
        throw Error("Invalid chart project.");
      const result = { ...initial };
      for (const key of Object.keys(initial) as (keyof Project)[]) {
        const v = project[key];
        if (
          typeof v !== typeof initial[key] ||
          (typeof v === "number" && (!Number.isInteger(v) || Math.abs(v) > 5000)) ||
          (String(initial[key]).startsWith("#") && !/^#[\da-f]{6}$/i.test(v))
        )
          throw Error("Invalid chart setting.");
        Object.assign(result, { [key]: v });
      }
      return result;
    }
    if (!Array.isArray(data) || !data.length || !data[0] || typeof data[0] !== "object")
      throw Error("Use a JSON array of records.");
    const keys = Object.keys(data[0]);
    return fromRows([keys, ...data.map((row) => keys.map((k) => String(row?.[k] ?? "")))], p);
  }
  const parsed = Papa.parse<string[]>(text.trim(), {
    skipEmptyLines: "greedy",
    delimiter: text.includes("\t") ? "\t" : ",",
  });
  if (parsed.errors.length) throw Error(parsed.errors[0].message);
  return fromRows(parsed.data, p);
}

export function csv(p: Project) {
  const [x, ...ys] = columns(p);
  return Papa.unparse(
    [["X", ...p.series.map((s) => s.name)], ...x.map((v, i) => [v, ...ys.map((y) => y[i])])],
    { escapeFormulae: /^(?:[=+@\t\r]|-(?!\d|\.\d))/ },
  );
}

export function read(p: Project) {
  const [x, ...ys] = columns(p);
  if (!x.length || x.length > limit || x.some((v) => !v)) throw Error("Enter 1–500 nonempty X values.");
  const numbers = (values: string[], name: string) =>
    values.map((v, i) => {
      if (!v || !Number.isFinite(+v) || Math.abs(+v) > 1e15)
        throw Error(name + " needs a number at position " + (i + 1) + ".");
      return +v;
    });
  const y = ys.map((values, i) => {
    if (values.length !== x.length)
      throw Error("Y" + (i + 1) + " has " + values.length + " values. Match all " + x.length + " X values.");
    return numbers(values, "Y" + (i + 1));
  });
  if (["Pie", "Doughnut", "Histogram"].includes(p.kind) && y.length !== 1)
    throw Error(p.kind + " needs one dataset. Remove extra datasets or switch chart type.");
  if (
    ["Pie", "Doughnut", "Radar"].includes(p.kind) &&
    y.some((row) => row.some((v) => v < 0) || !row.some(Boolean))
  )
    throw Error("Use nonnegative values with at least one positive number per dataset.");
  if (p.kind === "Radar" && x.length < 3) throw Error("Radar needs at least three X labels.");
  const numeric = p.kind === "Scatter" || (["Area", "Line"].includes(p.kind) && p.numeric);
  return { x, y, points: numeric ? numbers(x, "X") : null };
}

export function histogram(values: number[], count: number) {
  const min = Math.min(...values),
    max = Math.max(...values);
  if (min === max) return { x: [String(min)], y: [[values.length]] };
  const step = (max - min) / count,
    bins = Array<number>(count).fill(0);
  for (const v of values) bins[Math.min(count - 1, Math.floor((v - min) / step))]++;
  const edge = (i: number) => Number((min + i * step).toPrecision(5));
  return { x: bins.map((_, i) => edge(i) + "–" + edge(i + 1)), y: [bins] };
}
