<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Git Workflow
- Never commit directly to `main`. Always create a `dev` or `feat/<name>` branch, commit changes there, and open a Pull Request to `main` so GitHub Actions CI (`Typecheck (tsc)`, `Lint (ESLint)`, `Unit Tests (Vitest)`, `Build Static Export (Next.js)`) runs before merging.

## Architecture & Technical Decisions
- Always prefer lightweight, edge-first, zero-backend solutions (e.g., client-side fuzzy search over Elasticsearch, Cloudflare edge `caches.default` + D1 over external servers) when scale does not justify extra infrastructure.
- **Mandatory Decision Reports:** Whenever any technical decision or architectural choice is made, **always** create or update a report in `docs/` (e.g., `docs/DECISIONS.md` or `docs/PERFORMANCE_REPORT.md`) documenting:
  1. What decision was taken.
  2. Why it was taken (performance, cost, simplicity, scale).
  3. What alternatives were rejected and why.
