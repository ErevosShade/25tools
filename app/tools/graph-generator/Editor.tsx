import { useState } from "react";
import { columns, fromRows, importData, maxSeries, palettes, type Project, type Series } from "./data";

export default function Editor({ p, change }: { p: Project; change: (patch: Partial<Project>) => void }) {
  const [tab, setTab] = useState("Direct");
  const [paste, setPaste] = useState("");
  const [error, setError] = useState("");
  const patch = (i: number, part: Partial<Series>) =>
    change({ series: p.series.map((s, j) => (i === j ? { ...s, ...part } : s)) });
  function load(text: string) {
    try {
      change(importData(text, p));
      setError("");
      setTab("Table");
      setPaste("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function table() {
    let cols;
    try {
      cols = columns(p, true);
    } catch {
      return <p>Fix quotation marks in Direct first.</p>;
    }
    const count = Math.max(1, ...cols.map((c) => c.length));
    if (count > 500) return <p>Reduce data to 500 rows in Direct.</p>;
    const rows = Array.from({ length: count }, (_, i) => cols.map((c) => c[i] ?? ""));
    const names = ["X", ...p.series.map((s) => s.name)];
    const apply = (body: string[][]) => change(fromRows([names, ...body], p));
    return (
      <>
        <div className="g-table">
          <table>
            <thead>
              <tr>
                {names.map((n, i) => (
                  <th key={i}>{n}</th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>
                      <input
                        value={cell}
                        aria-label={names[j] + " row " + (i + 1)}
                        onChange={(e) => {
                          row[j] = e.target.value;
                          apply(rows);
                        }}
                      />
                    </td>
                  ))}
                  <td>
                    <button
                      aria-label={"Delete row " + (i + 1)}
                      disabled={count === 1}
                      onClick={() => apply(rows.filter((_, k) => k !== i))}
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button disabled={count >= 500} onClick={() => apply([...rows, names.map(() => "")])}>
          + Add row
        </button>
      </>
    );
  }
  return (
    <section>
      <div className="g-row">
        {["Direct", "Table", "Import"].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Import" ? (
        <>
          <small>
            Use CSV or spreadsheet rows with headers, a JSON array of records or a saved chart project. First
            column gives X labels.
          </small>
          <textarea
            rows={5}
            aria-label="Paste data"
            value={paste}
            placeholder={"Month,Sales\nJan,20\nFeb,30"}
            onChange={(e) => setPaste(e.target.value)}
          />
          <button disabled={!paste} onClick={() => load(paste)}>
            Use pasted data
          </button>
          <input
            type="file"
            aria-label="Import data file"
            accept=".csv,.tsv,.json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (file.size > 500000) return setError("Maximum file size is 500 KB.");
              try {
                load(await file.text());
              } catch {
                setError("Unable to read file.");
              }
            }}
          />
          {error && <p role="alert">{error}</p>}
        </>
      ) : (
        <>
          {tab === "Direct" && (
            <>
              <label>
                X values
                <textarea rows={2} value={p.x} onChange={(e) => change({ x: e.target.value })} />
              </label>
              <small>Separate by commas, spaces or new lines. Quote a single multiword label.</small>
            </>
          )}
          {p.series.map((s, i) => (
            <div className="g-set" key={i}>
              <div className="g-row">
                <b>Y{i + 1}</b>
                <input
                  type="color"
                  aria-label={"Dataset " + (i + 1) + " color"}
                  value={s.color}
                  onChange={(e) => patch(i, { color: e.target.value })}
                />
                <input
                  aria-label={"Dataset " + (i + 1) + " name"}
                  value={s.name}
                  onChange={(e) => patch(i, { name: e.target.value })}
                />
                {p.series.length > 1 && (
                  <button
                    aria-label={"Delete dataset " + (i + 1)}
                    onClick={() => change({ series: p.series.filter((_, j) => j !== i) })}
                  >
                    ×
                  </button>
                )}
              </div>
              {tab === "Direct" && (
                <textarea
                  aria-label={"Y" + (i + 1) + " values"}
                  rows={2}
                  value={s.raw}
                  onChange={(e) => patch(i, { raw: e.target.value })}
                />
              )}
            </div>
          ))}
          {tab === "Table" && table()}
          <button
            disabled={p.series.length >= maxSeries}
            onClick={() =>
              change({
                series: [
                  ...p.series,
                  {
                    name: "Series " + (p.series.length + 1),
                    color: palettes[p.palette][p.series.length % 6],
                    raw: "",
                  },
                ],
              })
            }
          >
            + Add dataset
          </button>
        </>
      )}
    </section>
  );
}
