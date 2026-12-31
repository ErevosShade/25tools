import { initial, palettes, type Project } from "./data";

export default function Settings({
  p,
  change,
  advanced,
}: {
  p: Project;
  change: (patch: Partial<Project>) => void;
  advanced: boolean;
}) {
  type Key = keyof Project;
  function update(key: Key, value: string | number | boolean) {
    if (p.linked && ["left", "right", "top", "bottom"].includes(key)) {
      const n = Number(value);
      change({ left: n, right: n, top: n, bottom: n });
    } else change({ [key]: value });
  }
  const check = (key: Key, title: string) => (
    <label className="g-check">
      <input type="checkbox" checked={Boolean(p[key])} onChange={(e) => update(key, e.target.checked)} />
      {title}
    </label>
  );
  const field = (key: Key, title: string, type = "text") => (
    <label>
      {title}
      <input
        type={type}
        value={String(p[key])}
        placeholder={type === "number" ? "Auto" : ""}
        onChange={(e) => update(key, e.target.value)}
      />
    </label>
  );
  const select = (key: Key, title: string, choices: string[]) => (
    <label>
      {title}
      <select value={String(p[key])} onChange={(e) => update(key, e.target.value)}>
        {choices.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
  const slider = (key: Key, title: string, min = 0, max = 100) => (
    <label>
      {title}
      <span className="g-slider">
        <input
          type="range"
          min={min}
          max={max}
          value={Number(p[key])}
          aria-label={title + " slider"}
          onChange={(e) => update(key, +e.target.value)}
        />
        <input
          type="number"
          aria-label={title}
          min={min}
          max={max}
          value={Number(p[key])}
          onChange={(e) => update(key, Math.min(max, Math.max(min, Math.round(+e.target.value))))}
        />
      </span>
    </label>
  );
  const pie = ["Pie", "Doughnut"].includes(p.kind),
    radar = p.kind === "Radar",
    line = ["Line", "Area"].includes(p.kind);
  const numeric = p.kind === "Scatter" || (line && p.numeric);
  return (
    <>
      <details open>
        <summary>{p.kind} settings</summary>
        <section>
          {p.kind === "Bar" && (
            <>
              {slider("barWidth", "Bar width in px (0 = auto)", 0, 300)}
              {!p.barWidth && slider("gap", "Group gap (%)", 0, 95)}
              {p.series.length > 1 && (
                <>
                  {check("stack", "Stack bars")}
                  {!p.stack && slider("innerGap", "Gap within group (%)", 0, 150)}
                </>
              )}
              {slider("radius", "Corner radius", 0, 50)}
              {check("horizontal", "Horizontal bars")}
            </>
          )}
          {p.kind === "Histogram" && (
            <>
              {slider("bins", "Bins", 1, 50)}
              <small>Counts observations in the Y dataset.</small>
            </>
          )}
          {pie && (
            <>
              {slider("angle", "Starting angle", 0, 360)}
              {slider("sliceGap", "Slice gap (°)", 0, 15)}
              {p.kind === "Doughnut" && slider("hole", "Hole (%)", 5, 90)}
            </>
          )}
          {line && (
            <>
              {check("numeric", "Space by numeric X value")}
              {check("smooth", "Smooth lines")}
              {slider("lineWidth", "Line width", 1, 20)}
              {select("lineStyle", "Line style", ["solid", "dashed", "dotted"])}
            </>
          )}
          {(line || p.kind === "Scatter" || radar) && slider("point", "Marker size", line ? 0 : 1, 50)}
          {(line || p.kind === "Scatter") &&
            select("symbol", "Marker", ["circle", "rect", "triangle", "diamond", "roundRect"])}
          {radar && check("polygon", "Polygon grid")}
          {(radar || p.kind === "Area") && slider("fill", "Fill opacity (%)")}
          {numeric && check("trend", "Linear trendline")}
          {check("labels", "Show values")}
        </section>
      </details>
      <details>
        <summary>Margins & canvas</summary>
        <section>
          <label>
            Canvas preset
            <select
              value=""
              onChange={(e) => {
                const [width, height] = e.target.value.split("x").map(Number);
                change({ width, height });
              }}
            >
              <option value="" disabled>
                Choose size
              </option>
              <option value="1200x1200">Square</option>
              <option value="1600x900">Presentation · 16/9</option>
              <option value="900x1600">Portrait · 9/16</option>
              <option value="1200x900">Landscape · 4/3</option>
              <option value="1123x1587">A4 proportions</option>
            </select>
          </label>
          {slider("width", "Width (px)", 320, 3000)}
          {slider("height", "Height (px)", 300, 3000)}
          {check("auto", "Automatic margins")}
          {!p.auto && (
            <>
              <label className="g-check">
                <input
                  type="checkbox"
                  checked={p.linked}
                  onChange={(e) =>
                    change(
                      e.target.checked
                        ? { linked: true, right: p.left, top: p.left, bottom: p.left }
                        : { linked: false },
                    )
                  }
                />
                Link sides
              </label>
              {slider("left", "Left (px)", 0, 500)}
              {slider("right", "Right (px)", 0, 500)}
              {slider("top", "Top (px)", 0, 500)}
              {slider("bottom", "Bottom (px)", 0, 500)}
              <small>Leave space for labels, title and legend.</small>
            </>
          )}
          <button
            onClick={() =>
              change({
                auto: true,
                linked: false,
                left: initial.left,
                right: initial.right,
                top: initial.top,
                bottom: initial.bottom,
              })
            }
          >
            Reset margins
          </button>
        </section>
      </details>
      <details>
        <summary>Titles & appearance</summary>
        <section>
          {field("title", "Chart title")}
          {field("subtitle", "Subtitle")}
          {!pie && !radar && (
            <div className="g-pair">
              {field("xTitle", "X title")}
              {field("yTitle", "Y title")}
            </div>
          )}
          <label>
            Color palette
            <select
              value={p.palette}
              onChange={(e) => {
                const palette = e.target.value as Project["palette"];
                change({
                  palette,
                  series: p.series.map((s, i) => ({ ...s, color: palettes[palette][i % 6] })),
                });
              }}
            >
              {Object.keys(palettes).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          {["Bar", "Histogram"].includes(p.kind) && check("multicolor", "Color by category")}
          <div className="g-pair">
            {field("text", "Text", "color")}
            {field("background", "Background", "color")}
          </div>
          {check("transparent", "Transparent background")}
          {select("font", "Font", ["Arial", "Georgia", "Verdana", "Courier New", "Times New Roman"])}
          {slider("size", "Font size", 10, 40)}
          {select("legend", "Legend", ["Hidden", "Top", "Bottom"])}
          {!radar && (
            <>
              {slider("opacity", "Opacity (%)")}
              {slider("border", "Border width", 0, 10)}
              {field("stroke", "Border", "color")}
            </>
          )}
        </section>
      </details>
      {advanced && !pie && !radar && (
        <>
          <details>
            <summary>Axes & ticks</summary>
            <section>
              {check("xShow", "Show X axis")}
              {check("xReverse", "Reverse X")}
              {slider("rotate", "X rotation (°)", -90, 90)}
              {numeric && (
                <>
                  <div className="g-pair">
                    {field("xMin", "X min", "number")}
                    {field("xMax", "X max", "number")}
                  </div>
                  {field("xStep", "X interval", "number")}
                </>
              )}
              {check("yShow", "Show Y axis")}
              {check("yReverse", "Reverse Y")}
              <div className="g-pair">
                {field("yMin", "Y min", "number")}
                {field("yMax", "Y max", "number")}
              </div>
              {field("yStep", "Y interval", "number")}
              {check("zero", "Include zero in auto bounds")}
              {select("format", "Y units", ["Number", "Percent", "Currency"])}
              {slider("precision", "Decimals (−1 = auto)", -1, 8)}
              {slider("axisWidth", "Axis width", 0, 8)}
              {slider("labelGap", "Label spacing", 0, 40)}
            </section>
          </details>
          <details>
            <summary>Grid & reference lines</summary>
            <section>
              {check("grid", "Y grid")}
              {check("verticalGrid", "X grid")}
              {check("minor", "Minor ticks and grid on numeric axes")}
              {field("gridColor", "Grid color", "color")}
              {slider("gridWidth", "Grid width", 1, 8)}
              {select("gridType", "Line style", ["solid", "dashed", "dotted"])}
              {field("reference", "Reference value", "number")}
              {check("average", "Show average")}
            </section>
          </details>
        </>
      )}
    </>
  );
}
