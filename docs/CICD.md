# GriffinKit (`25tools`) — GitHub Actions CI/CD Guide

**Workflow File:** [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)  
**Target Platform:** Cloudflare Workers + D1 (`griffinkit-db`) + Static Assets (`./out`)

---

## 1. Pipeline Overview

Every Pull Request and `main` push runs through a gated **3-job pipeline**:

```text
  PR opened / updated (`pull_request` -> main)
        │
        ▼
  [verify]   npm ci -> typecheck -> lint -> vitest -> next build -> upload ./out
        │
        ▼ (if ENABLE_CF_DEPLOY == 'true')
  [preview]  wrangler versions upload --preview-alias pr-<number>
             (Deploys an isolated PR preview URL without affecting production)

  PR merged (`push` -> main)
        │
        ▼
  [verify]   npm ci -> typecheck -> lint -> vitest -> next build -> upload ./out
        │
        ▼ (if ENABLE_CF_DEPLOY == 'true')
  [deploy]   wrangler deploy
             (Ships ./out + worker/index.ts to griffinkit.tech)
```

---

## 2. Jobs Breakdown

### `verify` (CI — Runs on every PR & `main` push)
1. Checks out code and sets up Node.js `22` with npm caching.
2. Installs exact lockfile dependencies (`npm ci`).
3. Runs `npm run typecheck` (`tsc --noEmit`).
4. Runs `npm run lint` (`eslint`).
5. Runs `npm test` (`vitest run` — Worker edge-cache, rate-limit, OG preview, and PDF ops tests).
6. Runs `npm run build` (`next build` static export into `./out`).
7. Uploads `./out` as the `nextjs-static-out` artifact (retained for 3 days).

### `preview` (CD for PRs — `pull_request` only)
- Depends on `verify` (`needs: verify`) and runs only when `vars.ENABLE_CF_DEPLOY == 'true'`.
- Downloads `nextjs-static-out` and runs `wrangler versions upload --preview-alias pr-<number>` via `cloudflare/wrangler-action@v3`.
- **Note:** Preview versions share the D1 binding in `wrangler.toml`; avoid heavy test writes to `/api/shorten` on preview URLs unless a separate staging D1 binding is configured.

### `deploy` (CD for Production — `push` to `main` only)
- Depends on `verify` (`needs: verify`) and runs only when `vars.ENABLE_CF_DEPLOY == 'true'`.
- Downloads `nextjs-static-out` and runs `wrangler deploy` via `cloudflare/wrangler-action@v3` to update `griffinkit.tech`.

---

## 3. One-Time Setup Checklist

1. **Create a Cloudflare API Token:**
   - Go to **Cloudflare Dashboard → My Profile → API Tokens → Create Token**.
   - Use the **Edit Cloudflare Workers** template (ensure Workers Scripts + D1 permissions are included).
   - Copy your **API Token** and **Account ID** (visible in the Workers & Pages overview sidebar).

2. **Add GitHub Repository Secrets:**
   - Go to **GitHub Repo → Settings → Secrets and variables → Actions → Secrets**.
   - Add:
     - `CLOUDFLARE_API_TOKEN`
     - `CLOUDFLARE_ACCOUNT_ID`

3. **Enable Automated Deployments via Repository Variable:**
   - Go to **GitHub Repo → Settings → Secrets and variables → Actions → Variables**.
   - Add `ENABLE_CF_DEPLOY` = `true`.

4. **Enable Branch Protection on `main`:**
   - Go to **GitHub Repo → Settings → Branches → Add branch protection rule** (`main`).
   - Enable **Require a pull request before merging**.
   - Enable **Require status checks to pass before merging** and select **`verify`**.

5. **Prevent Duplicate Builds in Cloudflare:**
   - In **Cloudflare Dashboard → Workers & Pages → `25tools` → Settings → Build**, disconnect or disable Cloudflare's automatic Git builds so GitHub Actions owns the full test → build → deploy pipeline.

---

## 4. Local Pre-Push Verification

Run the exact CI checks locally before opening a PR:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## 5. Applying This Pattern to Other Repos

- **CI (`verify`)**: Always run typecheck, lint, unit/integration tests, and production build on `pull_request` to `main`. For backends using Postgres/Redis, attach ephemeral Docker `services:` containers (`postgres:16`, `redis:7`) inside the `verify` job.
- **CD (`deploy`)**: Gate deployment with `needs: verify` and run production deploys only on `push` to `main` (never directly from unreviewed PRs), using either platform CLI actions (`wrangler-action`, Docker push) or a deploy-hook webhook (`curl -X POST ${{ secrets.DEPLOY_HOOK }}`).
