# GriffinKit (`25tools`) — CI/CD Engineering Guide

[![CI/CD](https://github.com/ErevosShade/25tools/actions/workflows/ci.yml/badge.svg)](https://github.com/ErevosShade/25tools/actions/workflows/ci.yml)

**Workflow:** [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)  
**Target Platform:** Cloudflare Workers (`worker/index.ts`) + D1 (`griffinkit-db`) + Static Assets (`./out`)  
**Current Mode:** Option B-ready (`verify` CI active on GitHub Actions; `preview` / `deploy` CD gated behind `vars.ENABLE_CF_DEPLOY == 'true'`)

---

## 1. Overview & Branching Strategy

All changes follow a strict **branch-and-PR** workflow defined in [`AGENTS.md`](../AGENTS.md):

1. Create a feature branch (`dev` or `feat/<name>`) — never commit directly to `main`.
2. Open a Pull Request targeting `main`.
3. **4 parallel CI checks** validate types, lint, unit/edge-cache tests, and the Next.js static export (`123` routes).
4. Once all checks pass and the PR is merged to `main`, production deployment ships to `griffinkit.tech`.

```text
  feat/* branch ──▶ PR opened/updated (`pull_request` -> main)
                          │
        ┌─────────────────┼─────────────────┬──────────────────────┐
        ▼                 ▼                 ▼                      ▼
  [Typecheck (tsc)]  [Lint (ESLint)]  [Unit Tests (Vitest)]  [Build Static Export (Next.js)]
        │                 │                 │                      │
        └─────────────────┴─────────────────┴──────────────────────┘
                                            │
                          (All 4 pass + ENABLE_CF_DEPLOY == 'true')
                                            │
                ┌───────────────────────────┴───────────────────────────┐
                ▼                                                       ▼
      PR (`pull_request`):                                     Merge (`push` -> main):
      [Deploy PR Preview (Cloudflare)]                         [Deploy Production (Cloudflare)]
      wrangler versions upload --preview-alias pr-<num>        wrangler deploy -> griffinkit.tech
```

**Runtime & Tooling Baseline:**
- **Runner:** `ubuntu-latest` with `Node.js 22` (`actions/setup-node@v4` + `npm` cache)
- **Framework & Compiler:** Next.js `16.2.4` (`output: "export"`), TypeScript `^5`
- **Testing & Linting:** Vitest `^3.2.7`, ESLint `^9` (`eslint-config-next`)
- **Edge Deployment:** `cloudflare/wrangler-action@v3` + `wrangler.toml`

---

## 2. Workflow & Triggers Reference

| Job ID | Display Name in GitHub PRs | Trigger / Condition | Command(s) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `typecheck` | `Typecheck (tsc)` | `pull_request` & `push` (`main`) | `npm run typecheck` | Strict TS check across app, Web Worker, and Cloudflare Worker |
| `lint` | `Lint (ESLint)` | `pull_request` & `push` (`main`) | `npm run lint` | Enforces React 19 / Next.js / TS ESLint rules (`0` errors) |
| `test` | `Unit Tests (Vitest)` | `pull_request` & `push` (`main`) | `npm test` | Runs `tests/worker.test.ts` & `tests/pdf-ops.test.ts` |
| `build` | `Build Static Export (Next.js)` | `pull_request` & `push` (`main`) | `npm run build` | Exports static site to `./out` & uploads `nextjs-static-out` artifact |
| `preview` | `Deploy PR Preview (Cloudflare)` | `needs: [4 CI jobs]` + `pull_request` + `ENABLE_CF_DEPLOY == 'true'` | `wrangler versions upload --preview-alias pr-<num>` | Publishes isolated PR preview URL |
| `deploy` | `Deploy Production (Cloudflare)` | `needs: [4 CI jobs]` + `push` (`main`) + `ENABLE_CF_DEPLOY == 'true'` | `wrangler deploy` | Deploys `./out` + `worker/index.ts` to `griffinkit.tech` |

**Security / Permissions:**
- Workflow-level least privilege: `permissions: contents: read`.

---

## 3. Secrets, Variables & Branch Protection

Never store credentials in code or docs. Configure these in **GitHub Repo → Settings → Secrets and variables → Actions**:

| Type | Name | Required Value / Purpose |
| :--- | :--- | :--- |
| **Secret** | `CLOUDFLARE_API_TOKEN` | Cloudflare API token with **Edit Cloudflare Workers** + D1 permissions |
| **Secret** | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account identifier |
| **Variable** | `ENABLE_CF_DEPLOY` | Set to `true` to activate `preview` and `deploy` jobs (Option B) |

**Recommended Branch Protection (`main`):**
- Enable **Require a pull request before merging**.
- Enable **Require status checks to pass before merging** and mark all 4 CI checks required:
  - `Typecheck (tsc)`
  - `Lint (ESLint)`
  - `Unit Tests (Vitest)`
  - `Build Static Export (Next.js)`
- Disable Cloudflare Dashboard's automatic Git builds once `ENABLE_CF_DEPLOY=true` so Cloudflare does not run duplicate un-gated builds.

---

## 4. Environments, Artifacts & Rollback Runbook

### Environments
- **PR Preview (`pr-<number>`):** Built once in `build`, uploaded via `wrangler versions upload --preview-alias pr-<number>`. Shares the `griffinkit-db` D1 binding in `wrangler.toml` — avoid load-testing `/api/shorten` against preview URLs.
- **Production (`griffinkit.tech`):** Deployed only on `push` to `main` after all 4 CI checks succeed.
- **Artifacts:** `nextjs-static-out` (`out/`) is retained for `3` days so `preview` and `deploy` reuse the verified build without recompiling.

### Rollback Runbook
1. **Preferred (Git-tracked rollback):**
   - Revert the offending PR in GitHub (`git revert <merge-sha>` on a new branch → open PR → merge to `main`). CI re-verifies and redeploys cleanly.
2. **Emergency Worker Rollback (under 30 seconds):**
   - In Cloudflare Dashboard → **Workers & Pages → `25tools` → Deployments**, select the previous known-good version and click **Rollback** (or run `npx wrangler rollback` locally).

---

## 5. Local Pre-Push Verification & Troubleshooting

Run the exact CI commands locally before pushing:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

### Known Failure Modes & Fixes
- **`wrangler preview` fails with missing `previews` D1 binding:** Ensure `[[previews.d1_databases]]` (`binding = "DB"`, `database_id`) exists in [`wrangler.toml`](../wrangler.toml).
- **`vitest` install fails with `ERESOLVE` on `@types/node@^20`:** Pin `vitest@^3.2.4` (Vitest 5 requires `@types/node >= 22`).
- **PR `preview` / `deploy` jobs show `skipped` in GitHub:** Confirm `ENABLE_CF_DEPLOY` is set to `true` under Actions **Variables** (not Secrets) and both Cloudflare secrets are populated.

---

## 6. CI/CD Decision Log (Before → After & Why)

| Date | What Was Before | What Changed | Why We Changed It |
| :--- | :--- | :--- | :--- |
| **2026-12-28** | Direct Cloudflare Git auto-builds (`npm run build` → `wrangler deploy`) with no automated test/lint gates | Introduced GitHub Actions CI/CD in [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) + branch-PR workflow in [`AGENTS.md`](../AGENTS.md) | Direct Cloudflare builds skipped `tsc`, `eslint` (`22` errors existed), and `vitest` tests, and couldn't block broken PRs before merge. |
| **2026-12-28** | Sequential `verify` job running all 4 checks in one `~2m 10s` VM | Split `verify` into 4 parallel named jobs: `Typecheck (tsc)`, `Lint (ESLint)`, `Unit Tests (Vitest)`, `Build Static Export (Next.js)` | Parallel runs cut CI wall time nearly in half (`~1m 06s`) and show exact per-check pass/fail status directly in GitHub PR checks. |
| **2026-12-28** | Unconditional `deploy` step | Gated `preview` and `deploy` with `needs: [typecheck, lint, test, build]` and `vars.ENABLE_CF_DEPLOY == 'true'` | Prevents failed builds from deploying and stops CI from failing when Cloudflare secrets aren't configured (e.g., forks or pre-setup). |
| **2026-12-28** | `wrangler.toml` only declared `[[d1_databases]]` | Added `[[previews.d1_databases]]` in [`wrangler.toml`](../wrangler.toml) | `npx wrangler preview` on PR #1 failed because Cloudflare Workers Previews require an explicit `previews.d1_databases` binding. |

---

## 7. Pending Setup TODO (Switch Completely to Option B)

Right now all **4 GitHub Actions CI checks** run on every PR, while `Workers Builds: 25tools` (Cloudflare's built-in Git integration) still builds/deploys on Cloudflare's side and GitHub's `Deploy PR Preview` / `Deploy Production` jobs remain skipped until configured:

- [ ] **Disable Cloudflare's auto-builder (`Workers Builds: 25tools`):**
  - Open **Cloudflare Dashboard → Workers & Pages → `25tools` → Settings → Build** (or **Builds & Deployments**) and **Disconnect** the Git repository (or disable branch/PR builds). This does *not* affect your live Worker, `griffinkit.tech`, or `griffinkit-db`.
- [ ] **Add GitHub Secrets (`Settings → Secrets and variables → Actions → Secrets`):**
  - `CLOUDFLARE_API_TOKEN` (Workers Scripts Edit + D1 permissions)
  - `CLOUDFLARE_ACCOUNT_ID`
- [ ] **Enable GitHub Actions CD (`Settings → Secrets and variables → Actions → Variables`):**
  - Set `ENABLE_CF_DEPLOY` = `true` so `Deploy PR Preview (Cloudflare)` and `Deploy Production (Cloudflare)` run automatically after all 4 CI checks pass.
- [ ] **Enable `main` Branch Protection (`Settings → Branches`):**
  - Require a PR and require `Typecheck (tsc)`, `Lint (ESLint)`, `Unit Tests (Vitest)`, and `Build Static Export (Next.js)` to pass before merging.
- [ ] *(Optional)* Disconnect extra Vercel Git deployments (`Vercel – 25tools` / `Vercel – dev-kit25`) if `griffinkit.tech` on Cloudflare Workers is your sole production target.
