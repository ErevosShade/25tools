# Search Architecture Decision (`SEARCH_DEC.md`)

**Date:** December 24, 2026  
**Component:** [components/ui/CommandSearch.tsx](file:///C:/Users/Mysha/Documents/Personal%20Projects/25tools/components/ui/CommandSearch.tsx) (`Ctrl+K` tool search)

---

## 1. Decision Taken
Implemented **client-side fuzzy search** using **`fuse.js`** (~5 KB gzipped, zero-dependency) over the static `TOOLS` array, with weighted fields (`name: 0.45`, `slug: 0.25`, `desc: 0.2`, `category: 0.1`) and `threshold: 0.35`.

## 2. Why This Decision Was Taken
- **Scale:** The site has ~25–100 static tools, which fits easily in memory on the client.
- **Performance:** Runs in **< 1 ms** in the browser with zero network round-trips per keystroke.
- **UX:** Supports typo-tolerant matching (e.g., `"chmd"` → `Chmod Calculator`, `"b64"` → `Base64 Encoder`).
- **Cost & Simplicity:** **$0** infrastructure cost and zero backend maintenance, aligning with the edge-first, static-first architecture.

## 3. Alternatives Rejected
- **Elasticsearch / OpenSearch:** Massive overkill for < 1,000 static items; requires paid/managed servers, adds network latency on every keystroke, and breaks the zero-backend model.
- **Plain `.includes()` substring match:** Fails on typos and partial word order.
- **`minisearch` / `ufuzzy`:** `minisearch` (~7 KB) is better suited for 1,000+ documents; `ufuzzy` (~3 KB) is smaller but less ergonomic for weighted multi-field object search than `fuse.js`.
