import { histogram, palettes, read, type Project } from "./data";

function scale(min: string, max: string, step: string, values: number[], zero: boolean) {
  const lo = min.trim() ? Number(min) : undefined,
    hi = max.trim() ? Number(max) : undefined;
  const interval = step.trim() ? Number(step) : undefined;
  if (
    [lo, hi, interval].some((v) => v !== undefined && !Number.isFinite(v)) ||
    (lo !== undefined && hi !== undefined && lo >= hi)
  )
    throw Error("Check axis bounds. Minimum must be below maximum.");
  const span = (hi ?? Math.max(...values, 0)) - (lo ?? Math.min(...values, 0));
  if (interval !== undefined && (interval <= 0 || Math.abs(span) / interval > 500))
    throw Error("Choose a positive interval with at most 500 ticks.");
  return { min: lo, max: hi, interval, scale: !zero };
}

function regression(x: number[], y: number[]) {
  const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
  const mx = mean(x),
    my = mean(y);
  const variance = x.reduce((s, v) => s + (v - mx) ** 2, 0);
  if (!variance) throw Error("Trendlines need at least two different X values.");
  const slope = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / variance;
  return [Math.min(...x), Math.max(...x)].map((v) => [v, my + slope * (v - mx)]);
}

export function options(p: Project) {
  const { x, y, points } = read(p);
  const pie = ["Pie", "Doughnut"].includes(p.kind),
    bar = p.kind === "Bar",
    hist = p.kind === "Histogram",
    radar = p.kind === "Radar";
  const horizontal = bar && p.horizontal,
    stacked = bar && p.stack;
  const { x: labels, y: rows } = hist ? histogram(y[0], p.bins) : { x, y };
  const colors = palettes[p.palette];
  const format = (v: number) => {
    const n = p.precision < 0 ? String(+v.toPrecision(8)) : v.toFixed(p.precision);
    return p.format === "Percent" ? n + "%" : p.format === "Currency" ? "$" + n : n;
  };
  const showLegend = p.legend !== "Hidden" && (pie || rows.length > 1 || radar);
  const top = p.auto
    ? Math.max(
        32,
        (p.title || p.subtitle ? 95 : 20) + (showLegend && p.legend === "Top" ? 40 : 0) + (p.yTitle ? 25 : 0),
      )
    : p.top;
  const bottom = p.auto
    ? 55 + (showLegend && p.legend === "Bottom" ? 40 : 0) + (p.xTitle ? 30 : 0)
    : p.bottom;
  const left = p.auto ? 75 : p.left,
    right = p.auto ? 45 : p.right;
  const w = p.width - left - right,
    h = p.height - top - bottom;
  if (w < 80 || h < 80) throw Error("Increase canvas size or reduce margins to leave room for the plot.");
  const center = [left + w / 2, top + h / 2],
    r = Math.min(w, h) * 0.42;
  const base = {
    animation: false,
    backgroundColor: p.transparent ? "transparent" : p.background,
    color: colors,
    textStyle: { fontFamily: p.font, fontSize: p.size, color: p.text },
    title: {
      text: p.title,
      subtext: p.subtitle,
      left: "center",
      top: 8,
      textStyle: { fontSize: p.size * 1.5, color: p.text },
      subtextStyle: { fontSize: p.size, color: p.text },
    },
    legend: {
      show: showLegend,
      type: "scroll",
      left: "center",
      top: p.legend === "Top" ? (p.title || p.subtitle ? 85 : 5) : undefined,
      bottom: p.legend === "Bottom" ? 5 : undefined,
      textStyle: { color: p.text, fontSize: p.size },
    },
  };
  const itemStyle = { opacity: p.opacity / 100, borderColor: p.stroke, borderWidth: p.border };
  if (pie)
    return {
      ...base,
      series: [
        {
          type: "pie",
          center,
          radius: [p.kind === "Pie" ? 0 : (r * p.hole) / 100, r],
          startAngle: p.angle,
          padAngle: p.sliceGap,
          itemStyle,
          label: { color: p.text, fontSize: p.size, formatter: p.labels ? "{b}  {c} ({d}%)" : "{b}" },
          data: x.map((name, i) => ({ name, value: y[0][i] })),
        },
      ],
    };
  if (radar)
    return {
      ...base,
      radar: {
        center,
        radius: r,
        shape: p.polygon ? "polygon" : "circle",
        indicator: x.map((name) => ({ name, max: Math.max(...y.flat()) * 1.1 })),
        axisName: { color: p.text, fontSize: p.size },
      },
      series: [
        {
          type: "radar",
          areaStyle: { opacity: p.fill / 100 },
          symbolSize: p.point,
          label: { show: p.labels, color: p.text },
          data: y.map((value, i) => ({
            name: p.series[i].name,
            value,
            itemStyle: { color: p.series[i].color },
          })),
        },
      ],
    };
  const common = {
    nameLocation: "middle",
    nameGap: 40,
    nameTextStyle: { color: p.text, fontSize: p.size },
    axisLine: { show: true, onZero: false, lineStyle: { width: p.axisWidth, color: p.text } },
    axisTick: { show: true },
    minorTick: { show: p.minor },
  };
  const gridLines = (show: boolean) => ({
    splitLine: { show, lineStyle: { color: p.gridColor, type: p.gridType, width: p.gridWidth } },
    minorSplitLine: { show: show && p.minor, lineStyle: { color: p.gridColor, opacity: 0.45 } },
  });
  const tick = { fontSize: p.size, margin: p.labelGap, color: p.text, hideOverlap: true };
  const category = {
    ...common,
    ...gridLines(p.verticalGrid),
    name: p.xTitle,
    show: p.xShow,
    inverse: p.xReverse,
    axisLabel: { ...tick, rotate: p.rotate },
    ...(points
      ? { type: "value", ...scale(p.xMin, p.xMax, p.xStep, points, p.zero) }
      : { type: "category", data: labels, boundaryGap: bar || hist }),
  };
  const extent = stacked
    ? labels.flatMap((_, i) => [
        rows.reduce((s, a) => s + Math.max(0, a[i]), 0),
        rows.reduce((s, a) => s + Math.min(0, a[i]), 0),
      ])
    : rows.flat();
  const value = {
    ...common,
    ...gridLines(p.grid),
    name: p.yTitle,
    show: p.yShow,
    inverse: p.yReverse,
    axisLabel: { ...tick, formatter: format },
    type: "value",
    ...scale(p.yMin, p.yMax, p.yStep, extent, p.zero),
  };
  if (p.reference && !Number.isFinite(+p.reference)) throw Error("Enter a numeric reference value.");
  const groups = stacked ? 1 : rows.length;
  const available = (horizontal ? h : w) / labels.length;
  const autoWidth = (available * (1 - p.gap / 100)) / (groups + ((groups - 1) * p.innerGap) / 100);
  const width = p.barWidth || autoWidth;
  if (bar && p.barWidth && width * (groups + ((groups - 1) * p.innerGap) / 100) > available)
    throw Error("Bars would overlap. Reduce width or set it to 0 for automatic sizing.");
  const series = rows.map((row, i) => {
    const color = p.series[i].color;
    const marks = [
      ...(p.average ? [{ type: "average" }] : []),
      ...(i === 0 && p.reference ? [{ [horizontal ? "xAxis" : "yAxis"]: +p.reference }] : []),
    ];
    const shared = {
      name: p.series[i].name,
      color,
      itemStyle: { ...itemStyle, color },
      label: {
        show: p.labels,
        color: p.text,
        fontSize: p.size,
        position: stacked ? "inside" : horizontal ? "right" : "top",
        formatter: ({ value }: { value: number | number[] }) =>
          format(Array.isArray(value) ? value[1] : value),
      },
      markLine: marks.length ? { symbol: "none", data: marks } : undefined,
    };
    if (bar || hist)
      return {
        ...shared,
        type: "bar",
        stack: stacked ? "total" : undefined,
        barWidth: hist ? available * 0.98 : width,
        barGap: p.innerGap + "%",
        itemStyle: { ...shared.itemStyle, borderRadius: p.radius },
        data: row.map((v, j) =>
          p.multicolor ? { value: v, itemStyle: { color: colors[j % colors.length] } } : v,
        ),
      };
    return {
      ...shared,
      type: p.kind === "Scatter" ? "scatter" : "line",
      smooth: p.smooth,
      symbol: p.symbol,
      symbolSize: p.point,
      lineStyle: { width: p.lineWidth, type: p.lineStyle },
      areaStyle: p.kind === "Area" ? { opacity: p.fill / 100 } : undefined,
      data: points ? points.map((v, j) => [v, row[j]]) : row,
    };
  });
  const trends =
    p.trend && points
      ? rows.map((row, i) => ({
          type: "line",
          symbol: "none",
          silent: true,
          lineStyle: { type: "dashed", color: p.series[i].color },
          data: regression(points, row),
        }))
      : [];
  return {
    ...base,
    grid: { left, right, top, bottom, outerBoundsMode: p.auto ? "auto" : "none" },
    xAxis: horizontal ? value : category,
    yAxis: horizontal ? category : value,
    series: [...series, ...trends],
  };
}
