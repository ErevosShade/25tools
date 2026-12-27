# GriffinKit (`25tools`) — GitHub Actions CI/CD Guide

**Workflow File:** [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)  
**Target Platform:** Cloudflare Workers + D1 (`griffinkit-db`) + Static Assets (`./out`)

---

## 1. Pipeline Overview

Every Pull Request and `main` push runs **4 parallel CI checks** followed by gated **CD**:

```text
  PR opened / updated (`pull_request` -> main)  OR  PR merged (`push` -> main)
        │
        ├──▶ [Typecheck (tsc)]                 (npm run typecheck)
        ├──▶ [Lint (ESLint)]                   (npm run lint)
        ├──▶ [Unit Tests (Vitest)]             (npm test)
        └──▶ [Build Static Export (Next.js)]   (npm run build -> upload ./out)
                    │
                    ▼ (all 4 pass AND ENABLE_CF_DEPLOY == 'true')
        ├── PR:   [Deploy PR Preview (Cloudflare)]   (wrangler versions upload --preview-alias pr-<number>)
        └── main: [Deploy Production (Cloudflare)]   (wrangler deploy -> griffinkit.tech)
```

---

## 2. Jobs Breakdown

### Parallel CI Checks (Run on every PR & `main` push)
1. **`Typecheck (tsc)`**: Runs `tsc --noEmit` across Next.js app, PDF Web Worker, and Cloudflare Worker.
2. **`Lint (ESLint)`**: Runs `eslint` across all routes and components.
3. **`Unit Tests (Vitest)`**: Runs `vitest run` (`tests/worker.test.ts` and `tests/pdf-ops.test.ts`).
4. **`Build Static Export (Next.js)`**: Runs `next build` (`./out`) and uploads the `nextjs-static-out` artifact (retained 3 days).

### Gated CD Jobs (`needs: [typecheck, lint, test, build]`)
- **`Deploy PR Preview (Cloudflare)`** (`pull_request` only, when `vars.ENABLE_CF_DEPLOY == 'true'`): Downloads `nextjs-static-out` and publishes a PR preview via `wrangler versions upload --preview-alias pr-<number>`.
- **`Deploy Production (Cloudflare)`** (`push` to `main` only, when `vars.ENABLE_CF_DEPLOY == 'true'`): Downloads `nextjs-static-out` and ships `./out` + `worker/index.ts` to `griffinkit.tech` via `wrangler deploy`.

---

## 3. One-Time Setup Checklist

1. **Create a Cloudflare API Token:**
   - **Cloudflare Dashboard → My Profile → API Tokens → Create Token** using **Edit Cloudflare Workers** (include Workers Scripts + D1 permissions). Copy the **API Token** and **Account ID**.
2. **Add GitHub Repository Secrets:**
   - **GitHub Repo → Settings → Secrets and variables → Actions → Secrets:** add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. **Enable Automated Deployments via Repository Variable:**
   - **GitHub Repo → Settings → Secrets and variables → Actions → Variables:** add `ENABLE_CF_DEPLOY` = `true`.
4. **Enable Branch Protection on `main`:**
   - **GitHub Repo → Settings → Branches → Add branch protection rule** (`main`):
     - Require a pull request before merging
     - Require status checks to pass: `Typecheck (tsc)`, `Lint (ESLint)`, `Unit Tests (Vitest)`, `Build Static Export (Next.js)`
5. **Prevent Duplicate Builds in Cloudflare:**
   - Disable Cloudflare Dashboard's automatic Git builds once `ENABLE_CF_DEPLOY=true` is active so GitHub Actions owns the full test → build → deploy pipeline.

---

## 4. Local Pre-Push Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
