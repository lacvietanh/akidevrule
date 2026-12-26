# Stack Rule — Nuxt 4 + Cloudflare

<!-- Address map: stack.A1-4 · stack.B1-5 · stack.C1-8 (⟨Aki⟩) -->

## Stack
Nuxt 4 · Vue 3 · Tailwind v4 · @nuxtjs/i18n · @nuxtjs/seo · SweetAlert2 · FontAwesome 7.2 · aki-info-detect

## A. Cloudflare & TypeScript foundation

### A1. Build & TypeScript
- Pin `packageManager` (e.g. `npm@10.9.2`) and `engines.node` in `package.json` to match the Cloudflare Pages build image version. Always use `npx npm@<pinned_version> install` to regenerate lockfiles before committing to avoid version drift (especially with optional peer dependencies).
- TypeScript `strict` mode
- Vue 3 `<script setup>` + Composition API only — Options API is forbidden
- Inside `server/`: use relative imports, never `~/server/...`
- Keep build logs clean — every remaining warning must be either traced to its root cause or filtered on purpose (`nitro.rollupConfig.onwarn`); never let warnings drift unexamined
- If the build spews sourcemap warnings, two Vite copies are likely loaded — pin one version via package.json `overrides` + clean reinstall
- Build-date stamp (e.g. a `__BUILD_DATE__` footer global): compute UTC in `nuxt.config.ts`, inject via `vite.define` — never via a shell env var (`VITE_BUILD_DATE=$(date -u ...) nuxt build` in `package.json` is dead code). Display side reads the raw global, formats with local `get*()` (never `getUTC*()`), wrapped in `<ClientOnly>` to avoid an SSR/client hydration mismatch.

### A2. Cloudflare Worker runtime constraints
- No `fs`, `child_process`, or `path` in Worker runtime
- Use `fetch()` for outbound requests
- Use `crypto.subtle`, not Node native crypto
- No `Buffer` here, so everything base64/UTF-8 is hand-rolled — this is exactly where the Unicode pitfalls in RULE-coding (Unicode / UTF-8 safety) bite in production. Concretely on this stack:
  - Decode Firebase/JWT/base64 payloads via `TextDecoder`, never `atob()`+`JSON.parse`, or unicode claims (e.g. a Firebase token's `name`) reach D1 already mojibaked — the DB stores the corrupt bytes faithfully, so this is an app-layer bug, not a DB one.
  - Non-ASCII in a response or `Set-Cookie` header value must be `encodeURIComponent`-ed — HTTP header values are Latin1.
  - Response size / `Content-Length` and any KV/D1 size check are counted in bytes (`new TextEncoder().encode(str).length`), not `str.length`.
  - `crypto.subtle` operates on bytes — feed it `new TextEncoder().encode(str)`, not the string.
- Do not enable `nodejs_compat` in `wrangler.toml` unless upstream issues are confirmed fixed
- Trailing slash: `trailingSlash: true` everywhere (routing, canonical, og:url, sitemap, schema.org) — canonical config lives in the i18n section below
- Site origin: `site.url` in `nuxt.config` is the single source, read through `useSiteConfig().url` (nuxt-site-config, bundled with `@nuxtjs/seo`) inside the one URL helper the SEO composable and schema use; never a `'https://domain'` literal in a composable, page, component or content record. URL form: `seo.A6`
- Never call h3's `readBody()` in a DELETE handler: on workerd, reading an unattached DELETE body hangs the promise until the platform kills it as a bare 500 (does not reproduce under `nuxt dev` on Node). Pass DELETE payloads via query string on client and server.
- Keep the isolate alive after the response with `event.context.cloudflare.context.waitUntil` (Nitro 2.13 also wraps it as `event.waitUntil`). Never copy Nitro v3 docs (`event.req.runtime.cloudflare` / `event.req.waitUntil` do not exist on Nitro 2.13, so the isolate dies silently). `nuxt dev` cannot prove isolate lifetime; a 200 returned before background work completes proves nothing.

### A3. Preset and output
- Use `cloudflare_pages`, not `cloudflare_module`
- Output directory is `dist/`
- `wrangler.toml` must keep `pages_build_output_dir = "dist"`

### A4. Environment variables & secrets (`.dev.vars` vs `.env` vs CF Pages)
- **Server secrets live in `.dev.vars` (local) + Cloudflare Pages Encrypted Secrets (prod), read via `event.context.cloudflare.env`:** Never use `useRuntimeConfig()` for new server secrets (missing `event` yields empty values on Workers; missing `NUXT_*` mapping in `nuxt.config.ts` drops values silently; does not expose D1/R2/KV bindings).
- **`.env` is strictly for build-time, `nuxt.config.ts`, and `NUXT_PUBLIC_*`:** Never duplicate server secrets into `.env`. Put non-secret server flags in `wrangler.toml [vars]`.
- **Local dev fails closed with zero secrets:** `npm run dev` must boot cleanly without `.dev.vars`/`.env`; integrations missing keys hide themselves or return `503`. Never place live production secrets or production notification bots on local machines (use sandbox/test keys only; CF Pages Preview uses separate sandbox flags, e.g. `PAYMENT_ENV=sandbox`, + sandbox keys).
- **Never hardcode new secrets or webhook tokens in source** (even in private repos); load from env secrets and fail closed with `503` using Web Crypto `crypto.subtle.timingSafeEqual` (compare equal-length byte buffers or fixed-length SHA-256 digests — never `node:crypto`).
- **`.gitignore` must include all 6 env lines** (`.env`, `.env.*`, `!.env.example`, `.dev.vars`, `.dev.vars.*`, `!.dev.vars.example`) with each `!` negation placed after its matching glob; every site with server secrets must commit a blank/sandbox `.dev.vars.example`.

## B. Render · i18n · Vue patterns

### B1. Rendering split
- Public pages: prerender/SSG when suitable
- Dynamic content: SSR
- Private admin routes: SPA/no-index when suitable
- NEVER index `/admin` or `/admin/**` in robots/sitemap

### B2. Vue/Nuxt patterns
- SSR guards belong at entry points only — no redundant client guards inside flows that are already client-only
- Prefer framework composables and runtime APIs over manual plumbing
- `v-for` must use stable `:key`
- `v-if` for conditional rendering; `v-show` for frequent toggles
- Internal links: `NuxtLink`
- External links: `<a target="_blank" rel="noopener noreferrer">`
- Dialogs: ONLY the repo's one popup wrapper, `useSwal()` (`ui.B6`); a new repo without it starts on the native `<dialog>` (`ui.A5`); never `window.alert()` or `window.confirm()`.
- Template attribute order: `id` → `v-for :key` → `v-if/show` → `v-model` → `@events` → `:bindings` → `class/static`

### B3. i18n
- Follow the current project's existing locale key convention before introducing a new one
- For new locale keys, prefer one short, stable convention and keep it consistent within the same project
- Repeated/shared UI strings: i18n keys
- Page-specific text belongs co-located with the page — in the `.vue` file's own `<i18n>` block, or in a `.ts` file next to the page. The site-wide `en.json`/`vi.json` files hold ONLY strings shared across the whole site — never stuff page-specific copy into them.
- Strategy: `prefix_except_default`
- **`trailingSlash: true` must be set inside the `i18n` block** in addition to `router.options` and `site`. Without it, `localePath()` strips trailing slash from generated URLs, causing canonical mismatch warnings on every page:
  ```ts
  i18n: {
    strategy: 'prefix_except_default',
    trailingSlash: true,   // ← required; prevents localePath() from stripping slash
    // ...
  }
  ```

### B4. State
- Prefer Nuxt `useState` first; reach for Pinia only when the state's shape genuinely needs it (cross-page store with actions/getters, not just shared reactive data)
- Sync any `localStorage`-backed persistence inside `onMounted`, never at setup-time top level — avoids SSR/hydration mismatch

### B5. UI baseline
- Desktop-first, but responsive across narrow to wide screens
- Scale spacing by breakpoint instead of hardcoding large values
- z-index: one `--z-*` scale on `:root`, ordered modal or drawer < dialog < toast. SweetAlert2's `.swal2-container` takes the dialog step, above every modal or drawer whichever opened first, and `body.swal2-toast-shown .swal2-container` the toast step, so a toast is never under a modal, drawer or dialog. Tailwind v4 builds `z-<name>` only from a `--z-index-<name>` theme key, so `z-toast` on a `--z-toast` scale emits no CSS and no warning: apply it as `z-[var(--z-*)]` in templates (a token reference, not a `ui.A3` arbitrary value) or `z-index: var(--z-*)` in CSS, never through a `--z-index-*` alias (a second name for one step). Outside the scale only a plain `z-10` ordering children inside one component's own box (a sticky table header), never for a layer that covers the app (fixed or teleported), and max-int for UI injected into third-party pages. Verify: no template holds a `z-<step>` class for a scale step, and the built CSS holds the toast's `z-index:var(--z-toast)` rule.
- Use standard border-radius dimensions (`radius-sm`, `md`, `lg`, `xl`, `pill`)
- Use FontAwesome Free. DO NOT write anything for FontAwesome in `.npmrc` (the free version does not need config).
- Add `aria-label` to icon-only controls
- Use focus trap for modals when needed
- Favicon: keep `favicon.ico` at the project's `public/` root
- Web manifest: full `name`/`short_name`/`icons` (192 + 512 maskable)/`apple-touch-icon`/`theme_color`, linked via `<link rel="manifest">` in `<head>`

## C. ⟨Aki⟩ Ecosystem conventions

### C1. Canonical component names
Fixed names for these roles — do not invent new names for them. Each site assembles from this set as needed (top nav is the minimum required; sidebar/rail/dock added when the site needs them). Rename on drift whenever you touch one of these files.

| Role | Canonical name |
|---|---|
| Footer | `AppFooter.vue` |
| Top nav | `AppTopNav.vue` |
| Sidebar (one side) | `AppSidebar.vue` |
| Sidebar (two sides) | `AppSidebarLeft.vue` / `AppSidebarRight.vue` |
| Rail / dock (optional) | `AppRail.vue` / `AppDock.vue` |
| Admin sidebar (admin layout only) | `AdminSidebar.vue` |
| Breadcrumb | `Breadcrumb.vue` |
| Auth boundary util | `server/utils/auth.ts` |

### C2. Layout chrome — breadcrumb · back-to-home · scroll-to-top
ONE mechanism for every site on this stack. Do not reinvent it per page; any drift here breaks cross-project consistency.

**Breadcrumb — single source of truth**
- Exactly ONE `<Breadcrumb>`, rendered in `default.vue` inside `<main>` before `<slot/>`. No page renders its own breadcrumb nav.
- It owns the VISUAL trail only. Derive the trail from `route.path`: strip the non-default locale prefix, map known segments to i18n labels via a lookup table, humanize the rest. Hide it on home (`crumbs.length <= 1`).
- Dynamic leaf: a detail page supplies the real last-crumb label via `useBreadcrumb(() => label)` (path-keyed `useState`). Render the leaf through `<ClientOnly>` with the humanized segment as the SSR fallback. NEVER read the page-set leaf during the layout's synchronous SSR render — it is not set yet (hydration-mismatch trap).
- Crumb links point ONLY to real prerendered routes. An intermediate segment with no page of its own renders as plain text, never a link — a dead link makes the Nitro `no-error-response` prerender check fail with a 404.
- Translated-slug sites (locale-specific slugs for the same page, e.g. `bai-viet`↔`articles`): build links by reconstructing the real path and re-applying the locale prefix (`/en${acc}/`), NOT `localePath(acc)` — `localePath` cannot round-trip an already-localized slug.

**BreadcrumbList JSON-LD — owned by the page, never the layout**
- The `<Breadcrumb>` component emits NO structured data. The `BreadcrumbList` JSON-LD is the page's responsibility (in-page `useHead` / `useSeoSchemas().breadcrumb`, or a page-scoped SEO composable).
- Exactly ONE `BreadcrumbList` per page. If a SEO composable already emits it, do not add a second copy in the page.

**Pre-footer chrome**
- One `<ScrollToTop>` in the layout. No per-page back-to-top. Back-to-home is the Home crumb — no separate back-to-home button.

### C3. Layout width — single source of truth
The layout (`default.vue`'s outer content wrapper, e.g. `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`) is the ONLY place site-wide page width is set.

- Never put a `max-w-*` or custom CSS `max-width` on a page's (`app/pages/**/*.vue`) or mini-app's outermost template element; delete any existing one so every route inherits the layout width instead of drifting narrower.
- Inner **reading-measure or widget** containers nested inside a full-width page (intro paragraph, search box, article prose column) may still set narrower widths.
- Full-bleed or non-standard route widths belong in the layout (or a documented per-route layout exception), never quietly overridden inside a page.

### C4. Admin isolation — English-only, `i18n.pages=false`, `localePath` trap
- **Admin UI is always English-only** — an internal SPA tool with no locale switcher. With `@nuxtjs/i18n` `customRoutes: 'config'`, disable each admin page via `i18n.pages['admin/xxx'] = false` (never `{ vi, en }`) so no locale-prefixed `/admin/**` URL is generated. Write admin copy directly in English — never locale ternaries (`isVI ? '...' : '...'`); domain terms with no precise English equivalent may stay in their original language per project convention.
- ⚠️ **Once a route has `i18n.pages[x] = false`, link to it with a plain string `to="/..."`, never `localePath()`.** `localePath()` silently returns `undefined` for a route that's been removed from i18n's route map — no error, no console warning — and `<NuxtLink :to="undefined">` renders an `<a>` with no `href` at all, so the link looks correct in code review but never navigates on click. This bites hardest when porting a component between sibling projects: one project may keep a given page (e.g. a `/me` profile page) under normal i18n routing while another disables it — copying the first project's `localePath('/me')` call into the second breaks silently. Always check that project's own `i18n.pages` entry before reusing a `localePath()`/`switchLocalePath()` call from elsewhere.
- **The admin layout is fully isolated from public UI**: `layouts/admin.vue` has its own chrome — navigation lives in its own `AdminSidebar.vue` — and never imports public chrome components (`AppTopNav`/`AppFooter`/`Breadcrumb`/…) unless there is a clear, recorded benefit. Admin and public UI evolve at different paces; sharing nav/UI couples them so a client change breaks admin and vice versa
- **Each admin feature area is its own route/page under `/admin/**`** (its own router view) — admin views are feature-dense, so give each area a real URL instead of cramming several areas into one page behind tab state; this keeps each view single-responsibility and code-splits naturally
- On multi-layout sites (default ↔ admin), any listener/timer/subscription registered while in the admin layout must be cleaned up in `onUnmounted` so it does not leak across a layout switch

### C5. Firebase / external integrations — composable boundary
- **Composable is the only boundary** — page components and layouts never import the provider SDK directly (no `import { getFirestore } from 'firebase/firestore'` in a `.vue` file)
- All provider-specific code lives in composables or utility modules; pages only call composable functions
- This means swapping a provider (Firebase → Supabase → D1) only touches the composable layer, not any page
- **Organize by domain, not by provider** — split into one file per data concern, not one god-file:
  ```
  utils/firebase/core.ts      ← init app, getDb(), getAuth() only
  composables/useAuth.ts      ← login, logout, session state
  composables/useUser.ts      ← user profile CRUD
  composables/useProjects.ts  ← project data
  ```
- Apply the Result pattern (see RULE-coding.md) at the composable boundary — composables return `Result<T>`, pages check `.ok`

### C6. aki-info-detect + AkiTao favicon tool
- Use [`aki-info-detect`](https://www.npmjs.com/package/aki-info-detect) (npm) to separate bot and real-browser behavior when needed. Import only the specific **named exports** you need — **never** the default `akiInfoDetect()`, which auto-fires `getNetworkInfo()` (ipinfo/ipwhois/ipify) in the background. Do NOT plugin-load the **default/whole** library. Tree-shaken **named local-only** exports (`parseUserAgent`/`getHighEntropyValues`/`getScreen`/`detectGPU`/`getBattery`) MAY run early via a `.client.ts` plugin in an isolated dynamic-import chunk — but verify the network functions (`getIP`/`getISP`/`getCountry`/`getLocation`/`getNetworkInfo`) are absent from the built chunk (`grep` the bundle for the IP URLs). Never auto-run `getIP`/network features unless explicitly requested.
- Recommended tool: [AkiTao Favicon Generator](https://akitao.com/t/favicon-generator/) — emits the full standard icon set (favicon.ico + PNG sizes + maskable + apple-touch-icon + manifest) in one pass

### C7. Dev workflow scripts (package.json)
Standard utility scripts — fixed names, per-project values (port, DB name):

- `killport`: `lsof -t -iTCP:<port> -sTCP:LISTEN | xargs kill -9 2>/dev/null || true` (without `-sTCP:LISTEN` it also kills a browser that has the page open) — each site pins ONE fixed dev port, and the `dev` script always runs `npm run killport && nuxt dev` so a stale process never blocks the port. An agent's own check runs `npx nuxt dev --port <another port>`, never `npm run dev`, which kills the server the owner is using (`agent.B3`, `coding.B3` rung 5)
- Projects with a D1 database:
  - `db.init.local`: `rm -rf .wrangler/state/v3/d1 && wrangler d1 execute <db-name> --local --file=schema.sql` — wipe local D1 state, reload the schema
  - `db.push`: `wrangler d1 execute <db-name> --remote --file=schema.sql`
  - `db.pull`: `bash scripts/db-pull.sh` — export the remote D1 database to a local backup file; the backup path C8's execution-ownership clause requires before an agent runs a migration itself

### C8. Deploy verification — push is not done
A push only *requests* a Cloudflare build; the task is not closed until the newest build for this project reaches a terminal state. (This is deployment, not releasing — versioning and release artifacts are owned by `RULE-release.md`.)

Sites on this stack deploy via **Cloudflare Pages**, not Workers — the `cloudflare-builds` MCP only covers the Workers Builds API and will show zero builds for a Pages project. For Pages, use `wrangler pages deployment list --project-name=<pages-project-name>` (project name may differ from the repo/site name — check with `wrangler pages project list` if unsure) or the general-purpose `cloudflare` MCP (`https://mcp.cloudflare.com/mcp`, covers the full API including Pages). Only use `cloudflare-builds` for a project that is an actual standalone Worker.

After every push, watch the newest build/deployment (general `cloudflare` MCP if connected, otherwise `wrangler`), polling about every 30s:
- **running** → keep waiting. Do not fetch logs.
- **success** → **CRITICAL:** Do not claim a deploy is successful based on the CLI or Cloudflare dashboard status alone. Verification is ONLY complete when the live production URL, fetched as `release.C5` says, returns the new version or the new feature code. Report "✅ deployed" only after this check confirms it.
- **failed** → fetch the build log, isolate the failing lines, fix the cause in the working tree, and report. Commit and push the fix only when the run's order covers the push (`release.B8`, `B10`); otherwise the user decides.

**D1 migrations do not run themselves — a green Cloudflare build proves nothing about the database.** A build only compiles/deploys application code; it never executes a `scripts/migrate-*.sql` file. If a task ships a new migration script, closing that task requires, in order:
1. Run it against the real target: `wrangler d1 execute <db-name> --remote --file=scripts/migrate-*.sql` (never claim done from a `--local` run alone — local and remote are separate SQLite files).
2. Check the postconditions the migration itself states (row counts, `PRAGMA table_info`) against remote, not assumed from the script having no errors.
3. Move the file into `scripts/done/` — a migration file left in `scripts/` is itself a visible signal, to the next person or the next session, that step 1 may not have happened.

**Execution ownership — the agent runs steps 1-3 itself; this is [[RULE-coding]] B3's ladder, not [[RULE-agent-behavior]] B3's ask-first gate.** An additive, idempotent migration (`CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS` — no `ALTER`/`DROP`, no existing-row mutation) with a backup path available (`db.pull`, C7, or an equivalent remote export) is a two-way door: back up, run `--local` then `--remote`, verify postconditions, move the file — in the same task, without a separate confirmation turn. The ladder's rung 5 applies first: `wrangler` must be present **and authenticated** (`wrangler whoami`) on this machine; when it is not, the item is a rung-6 hand-off carrying that reason, never an "ask first". Treating "touches production DB" as always-ask by reflex collapses the ladder straight to rung 6 and reproduces the forbidden rationalization it names, "only the owner can decide." B3's ask-before gate stays live for the actual irreversible case: any migration that alters or drops existing structure, rewrites existing rows, or has no backup path.

See [[RULE-release]] B5 — the CHANGELOG/release entry for this change is not truthful until all three steps above are done, not just written.

## SEO
See `RULE-seo.md` for all SEO rules (meta limits, schema matrix, robots, sitemap, OG image, AI visibility, entity linking).
