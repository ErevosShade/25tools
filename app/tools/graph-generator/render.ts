import { init, use as registerCharts } from "echarts/core";
import { BarChart, LineChart, PieChart, RadarChart, ScatterChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  MarkLineComponent,
  RadarComponent,
} from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
import { options } from "./options";
import { csv, type Project } from "./data";

registerCharts([
  BarChart,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
  GridComponent,
  LegendComponent,
  TitleComponent,
  MarkLineComponent,
  RadarComponent,
  SVGRenderer,
]);

export function draw(p: Project) {
  const config = options(p);
  const chart = init(null, undefined, { renderer: "svg", ssr: true, width: p.width, height: p.height });
  try {
    chart.setOption(config);
    return new Blob([chart.renderToSVGString()], { type: "image/svg+xml;charset=utf-8" });
  } finally {
    chart.dispose();
  }
}

function download(blob: Blob, ext: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "graph." + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

async function raster(p: Project, url: string, scale: number, jpeg: boolean) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement("canvas");
  if (p.width * p.height * scale ** 2 > 32000000)
    throw Error("Choose a smaller resolution or canvas for raster export.");
  canvas.width = p.width * scale;
  canvas.height = p.height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable.");
  if (jpeg) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error("Image export failed."))),
      jpeg ? "image/jpeg" : "image/png",
      0.96,
    ),
  );
}

export async function save(p: Project, svg: Blob, url: string, format: string, scale: number) {
  switch (format) {
    case "SVG":
      return download(svg, "svg");
    case "CSV":
      return download(new Blob([csv(p)], { type: "text/csv" }), "csv");
    case "JSON":
      return download(
        new Blob([JSON.stringify({ graphVersion: 1, project: p })], { type: "application/json" }),
        "json",
      );
    case "Copy":
      return navigator.clipboard.write([new ClipboardItem({ "image/png": raster(p, url, scale, false) })]);
    case "PDF": {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({
        orientation: p.width > p.height ? "landscape" : "portrait",
        unit: "pt",
        format: [p.width, p.height],
      });
      const png = await raster(p, url, scale, false);
      pdf.addImage(new Uint8Array(await png.arrayBuffer()), "PNG", 0, 0, p.width, p.height);
      return download(pdf.output("blob"), "pdf");
    }
    default:
      return download(await raster(p, url, scale, format === "JPG"), format.toLowerCase());
  }
}
