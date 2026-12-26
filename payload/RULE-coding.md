# Core Coding Rules

<!-- Address map: coding.A1-3 · coding.B1-4 · coding.C1-5 -->

## A. Philosophy & source of truth

### A1. Language
- Code and comments: English only
- Commit messages: English, imperative style

### A2. Philosophy
- Single-maintainer friendly — about who maintains, not how many use; never an excuse to cut UX
- Share one unit per rule or lifecycle; no speculative abstraction for a single call site
- Build only what the task requires — omit unrequested branches, options, flags, and future hooks
- **Reuse → built-in → fallback (new or changed code meeting all stated constraints):** (1) existing repo unit or pattern → (2) native built-in (language, stdlib, runtime, browser API, installed framework) within declared target support (`browserslist`, `engines`, `rust-version`, `requires-python`) → (3) polyfill, shim, workaround, or new dependency (package or library) only when neither (1) nor (2) suffices; name the gap
- Direct flow with no removable step that satisfies the requirement without dropping correctness, security, or accessibility
- Interactive web DOM behavior outside files routed to both `ui` and `ux` (including vanilla `.js`/`.ts`/`.mjs` dialogs, drawers, menus, forms, `keydown`/`focus`/`aria-*`/`inert` handlers): read `METHOD-ux-psych.md` and `RULE-ui-pattern.md` whole and apply `ux.D3` + `ui.D4`

### A3. Source of truth
Priority order:
1. Local source code, type definitions, runtime output, and build output
2. Official documentation
3. Live observed results

Project docs and memory are useful context, not final truth.

## B. Quality & changing code

### B1. Code quality
- Naming: `pattern.A7` is the root rule — not restated here
- Prefer one clear responsibility per function/module
- Modularize only when it improves clarity, reuse, or testability
- Prefer existing code and patterns over re-implementation

### B2. Changing existing code
A principle with the procedure that guarantees it — apply to any edit of code you did not just write:
- **Before editing:** grasp the flow and intent — read cited rule files whole and other referenced doc units (`docs.A7`) first, then the target unit whole plus its file header and callees' contracts; read git history only when logic is complex or reworked (Chesterton's Fence: know why a piece exists before removing it).
- **Kept behaviors, listed before the change is designed** — owed by a change to what existing code does; a comment, whitespace, or a new unit not wired in yet owes none. Who else depends on what this change touches? Search, never recall: callers · other writers and readers of its state, flag, id, timer or event · stored data in its old form or place · the other side of a contract (another repo, service or version) · the tests and doc lines that state today's behavior. In the plan or session file, else in the reply, write one line per behavior found, as the user meets it (what it shows and does, its timing, steps, defaults), with where it was found; "none" carries the search that showed it.
- **After, once per batch, before calling it done:** for each listed line, which fact shows it still happens in the final code — the path read from its trigger to what the user gets, during and after other uses of the same state; a test that fails without it and fakes none of that path; or a run? That the call is still there is no such fact. A test or doc line whose stated result had to be rewritten marks a changed behavior, not a kept one; a behavior the change cannot keep needs the owner's words (`agent.B3`), never a side effect of the fix.
- **Rename, removal, and contract sweep:** removing, renaming, or changing the signature or contract of an identifier, cited heading (`docs.A7`), route, file path (including moves), or i18n/config/storage key is complete only when a repo-wide search for the old form itself — plus any dynamic dispatch strings, reflection/glob loaders, or code generators referencing it — finds no live reference left in code, templates, strings, config, or docs (past CHANGELOG entries and historical records excepted); the command or search query, raw and relevant hit counts, and each hit's disposition are the evidence (`B3`).

### B3. Verification — what counts, and who performs it
Done means verified — never claim success from intention alone. Verify by the narrowest tool that settles the doubt, and hand a check to the owner only as the last rung of the ladder below.

**What counts**
- **Static reading IS verification** when the property is fully determined by visible code flow: state what was read as the evidence and close on it. Escalate a tier (typecheck → unit → runtime) only when you can name the specific doubt that tier settles; never a full build or dev server to catch what a typecheck catches.
- **Never move uncommitted work to attribute a failing check** — `agent.B3` owns the ban on `git stash`/`checkout`/`restore`/`reset`/`clean` outside an explicit ask; read the error against the changed files and the diff.
- **Self-authorized checks, gated by the claim, never by the edit:** a check runs when a claim is about to rest on it — the batch of edits closes, the report is about to say done — once for the batch, at the tier the named doubt (above) requires: a type-level change → typecheck/lint; a behavior change → the unit tests of what changed, never the suite; a large batch (several modules, build config, dependencies) → add the build; ship/release/deploy → full build plus full test suite, commands per `release.B7`. An edit is not a trigger: ten edits before one claim are one run.
- **One run per change state.** Run a long check once and retain its complete output and original exit status. Use the runner's capture or a fresh, exclusively created log in this session's scratchpad (`agent.C5`). A changed command owes the depth `test.§0` assigns it. Read or grep the saved output for later questions — re-running an unchanged tree to read another slice of its output pays twice for one piece of evidence. Before a rerun, answer: which file changed since the recorded run — this session's, or a live check at a named earlier commit — can reach what that run observed, and which new claim does the rerun serve (name the commit and the diff; a dependency, build-config or shared-module change reaches everything)? Or which reason is written beside it: a flakiness probe, a baseline (ladder rung 6), raw output after an elision marker (below)? Neither: the recorded run stands, and doubt about it is answered by opening its log, never by running it again. A run is reported as a record — command, exit code, log path — and a record belongs to the tree, not to the seat that ran it.
- **A test result is evidence only for what that test exercised and could have failed on** (`test.C`); a suite that touches real user state or skips by machine state proves nothing about the code (`test.B`). A runtime probe is evidence only for what it could have failed on: run it on the surface the user hits (a browser for cross-origin fetch/XHR, since `curl` skips CORS) and at the input size where the risk lives (a tiny sample cannot hit a time or size limit) — still bounded by static-first and one-run-per-state above.
- **Output carrying a filter's elision marker (`omitted`, `hidden`, `truncated`, `filtered`, `capped`, `recall`) is a sample, never the result:** a count, a quote, a failure list or an absence claim taken from it is rerun raw first (rtk: `RTK_DISABLED=1 <cmd>`) — a compressor's "saved" bytes are the lines it dropped, and the sample does not say which.
- **When the real risk lives only at runtime** (hydration, layout/z-index, route/auth flow, a dynamically-built class a build step may purge) and cannot be settled statically, run it (ladder rung 5: the app on a port of its own, or the CLI/binary/installer against a scratch HOME, the touched flow exercised, the process stopped before reporting). Only what survives rung 5 is reported "unverified — needs a runtime check", as a rung-6 hand-off with the exact command, the expected output, and what a deviation would mean; never Done. A run that spends paid credits or session quota is an `agent.B3` ask: a `Q` with the command, never run unasked, never downgraded to an `N`. It draws on a key, account or pool kept for tests, named in the ask, never on the quota production depends on.
- **A change that needs a separate action against an external system is not done when the file describing it is written.** Migrations, remote config, env vars, cache purges, schedule registration: a green diff and a green build both stay silent about the target. Verify the action ran against the real target. Domain: [[RULE-release]] (an entry is not truthful until this holds), `stack.C8` for D1 migrations.

**Who performs it — the ladder.** A hand-off costs the owner a context switch, a read and an action, and converts a finished report into homework; it is a question in disguise and faces `agent.A3`'s kill-tests and this ladder. Climb in order, stop at the first rung that settles the doubt, record which.
1. **Read the flow.** Most "needs testing" items are "nobody traced the call path yet". A path a live client exercises every day is verified by that client only for code that client runs: name the client, the function both go through and the commit it runs, and close only when the diff since that commit cannot reach the path.
2. **Search the local tree** — a convention line in `README`, a CI matrix, a sibling implementation. *Worked example: "does the Windows rendering break?" was one `README` line naming this repo's `py -3` convention — no Windows machine involved.*
3. **Search the vendor's docs and the web.** Documented vendor behavior is already answered: cite the source, write a reopen trigger, schedule no experiment.
4. **Probe mechanically, here.** Render the other OS's path with `PureWindowsPath`, stub the clock or env var, run the pure function that builds the artifact and read the string it produces.
5. **Run the real thing, reversibly.** First confirm the tool exists (`command -v`, `--version`) — "the owner's machine has that CLI" is the most common false hand-off. A setting that can be backed up, flipped, exercised and restored is a two-way door (`think.A1`): back up, restore in a `trap`, report before/after.
6. **Hand off** — only what survives all five, as one ledger of `agent.A4` `N` items (`Q` when the run waits on one) at the end of the run, deduped by flow: one flow runs once at its final state; a repeat is legitimate only when an earlier run is the baseline that makes a later regression attributable, with that reason written beside it. Each item names the rung that failed and why, in one line, and hands over a result to confirm — command, expected output, meaning of a deviation — never a task to design. Re-climb at closing time: later work answers earlier items.

Hand the human only what genuinely needs human runtime judgment: UX feel, and visual rendering or a live external integration the agent cannot reach at rung 5 (no rendering tool, a credential only the owner holds), named in the hand-off. Never park finished work as "waiting for manual test" on items the code flow already proves, and never stall ordered work behind "needs a look in the browser first" when local code or a reference implementation already settles it — build from the code flow and check last; inspect the live browser first only when live third-party DOM, computed styles, or runtime state absent from local source IS the required input (using agent rung-5 browser/DevTools tooling before any rung-6 hand-off). Forbidden, each a claim about rungs 3–5 that must be demonstrated: "can only be verified end-to-end", "needs a real machine", "only the owner can decide", "I don't have access to that platform", and stalling with "needs a look in the browser first". A plan ending in five owner-run items and no findings skipped rungs 1–5. None of this weakens the honesty floor: what stays unverified is reported as unverified, never as Done.

### B4. Self-documenting code — comments are a last resort
Domain application of the density root (`agent.A4` deletion test); the naming root is `pattern.A7`. Penalty card: `[YAP]` (`agent` §0).
- Naming and shape come first: a comment that explains *what* a block does is a failed name or a failed extraction — fix the name/structure (`pattern.A7`, `pattern.A3`), then delete the comment. Clean flow plus role-named functions and variables need no narration.
- A comment may state only what the code cannot say: a non-obvious constraint, an external contract, a genuine why. Never narrate the next line, restate the signature, or record change history. What a pinned project doc already states, the code need not say either (`C1`).
- Deletion test, per comment: if removing it loses nothing a reader needs beyond what the code already says, remove it. Default is silence — comment density is a smell, not a virtue.
- Comments rot: no compiler checks a comment, so it drifts silently as the code under it changes, and a stale comment misleads worse than none — one more reason deletion is the default, and why a rationale that must stay current lives in a doc the code references ([[RULE-docs]] B3), never duplicated inline.
- One line when a comment is genuinely needed; a rationale bigger than that lives in docs, with the comment holding only the reference (see [[RULE-docs]] B3).

## C. Runtime safety

### C1. Error handling
- Validate at system boundaries: user input, external APIs, filesystem, network, persistence
- Do not add defensive guards for impossible internal states — and size the ones that do guard a reachable state against who can actually reach it (`METHOD-proportionality.md`), instead of adding protection by reflex
- **Impossible and obvious are judged against the project's pinned facts** — `CLAUDE.md`, `docs/biz`, `docs/feat|arch`, recorded research decisions — never against imagination: a state those documents rule out gets no guard, a dependency they declare present gets no fallback, a fact they state gets no comment (`B4`), and a path they define gets one natural flow, not a patch beside it (`pattern.A8`)
- Fail loudly in development when it helps reveal broken assumptions
- Keep production failures safe and user-appropriate
- **Catch-all error honesty:** Distinguish specific causes in code first (HTTP status, error code/class, `AbortError`/timeout signal, validation vs transport); only the true residual catch-all (`status 0`/network error, bare `catch`, or `null` from multiple sources) names no single cause — report only what was observed and offer next steps covering every cause it still catches, never guessing one.
- **Never fabricate mock/fixture data as a runtime fallback for a missing dependency** (DB, API, service binding). Throw/return a real error instead. If a local dev environment genuinely lacks that dependency, fix the environment itself (real local instance, proper binding/proxy) — don't paper over it with fake data. Verify the dependency is actually unavailable by reading how the runtime/framework wires it in dev before assuming a fallback is needed at all.

### C2. Result pattern for external calls
When calling external APIs, Firebase, or any fallible I/O at a system boundary, return a Result type instead of throwing:

```ts
type Result<T> = { ok: true; data: T } | { ok: false; error: string }
```

- The function that owns the boundary (composable, service module) does the try/catch once and returns Result
- Callers check `.ok` before using `.data` — no try/catch spread across UI or business logic
- TypeScript narrows the type correctly after the `.ok` check — no `data!` assertions needed
- For batch calls: each item returns its own Result; one failure does not crash the batch

```ts
// ✅ boundary function — catches once
async function fetchUser(uid: string): Promise<Result<User>> {
  try {
    const doc = await getDoc(ref('users', uid))
    return { ok: true, data: doc.data() as User }
  } catch (e: any) {
    return { ok: false, error: e.code ?? 'unknown' }
  }
}

// ✅ caller — no try/catch needed
const result = await fetchUser(uid)
if (!result.ok) return showError(result.error)
doSomethingWith(result.data) // TypeScript knows this is User
```

### C3. Performance
- Minimize query/call count and CPU cost **incrementally, everywhere** — not just identified hot paths
- Prefer flat, non-correlated queries over nested CTEs or per-row correlated subqueries; push merge/aggregation logic to plain application code when data volume makes that cheap and clearer
- Before shipping a nested/correlated query, ask: could two flat queries + an application-layer merge replace this more simply and just as fast?

### C4. Security
- Sanitize external input
- Never expose secrets in client code
- Avoid command and argument injection (a caller's string reaching a subprocess as a command, flag or path), XSS, SQL injection, unsafe redirects, and token leakage
- Treat generated files, external data, and user-provided content as untrusted until validated
- **Authorization lives inside every privileged handler.** Each entry point that reads or changes non-public data — HTTP route, server action, webhook, IPC command, job consumer — runs its own role check before any other work, with the role that act needs: a write is checked as a write, never covered by the read's check or a shared "is signed in". A route-bound per-handler wrapper or typed extractor (`defineAdminEventHandler`, `@Roles`, Rust `AdminUser` extractor, `Depends(require_admin)`) bound directly to the handler symbol and enforcing the specific role before body execution counts as handler-level authorization; a URL-string or path-matching layer in front (middleware, router guard, proxy rule) does NOT — it tests a raw string the router may decode differently (`/api/%61dmin/x` passes raw `startsWith('/api/admin/')` while the router matches the decoded path), guards only the spellings its pattern names, and remains a second layer only.
- **A server-side fetch of a caller-supplied URL (SSRF)** allows `http(s)` only, re-checks on every redirect (`redirect: 'manual'`), and carries a deadline and a size cap. Where the runtime exposes DNS/connect-time IP control (Node, Rust, Go, Python), refuse loopback, private, link-local, CGNAT, and metadata addresses after DNS resolution pinned at connect time (preventing DNS rebinding). On edge/serverless runtimes without app-layer DNS/connect pinning (e.g. Cloudflare Workers — without enabling forbidden `nodejs_compat`), never fake SSRF protection with a hostname regex or unpinned DoH lookup — enforce an exact host/origin allowlist, route arbitrary-URL fetches through a hardened egress proxy validating resolved IPs at connect time, or rely explicitly on a documented platform egress boundary (still applying `redirect: 'manual'` host re-check, deadline, and size cap).

### C5. Unicode / UTF-8 safety
A string and its byte representation are different things; nearly every Unicode bug comes from conflating them. Applies to every runtime, and bites hardest where there is no Node `Buffer` to hide it (e.g. Cloudflare Workers).
- **base64 / JWT / cookie payloads:** `atob()`/`btoa()` are Latin1-only, not UTF-8 codecs — `JSON.parse(atob(jwt))` silently mojibakes non-ASCII text (accented names, emoji) and `btoa()` throws on codepoints > U+00FF. Decode via `new TextDecoder().decode(bytes)`, encode via `new TextEncoder().encode(str)` before base64.
- **Compare / store / dedupe / keys:** normalize first with `str.normalize('NFC')`. The same visible text (e.g. "Nguyễn") can be two different byte sequences, so an un-normalized equality check, unique key, or dedupe treats identical-looking values as different.
- **Length limits & sizes:** measure bytes, not `str.length` (which counts UTF-16 units) — use `new TextEncoder().encode(str).length` for body size, storage/field limits, and `Content-Length`.
- **Truncating text:** never slice by index into the middle of a character — `slice`/`substring` split accented characters and emoji into `�`. Iterate codepoints (`[...str]`) when cutting previews or slugs.
