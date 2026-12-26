# akidevrule

One install command turns a fresh environment into Aki's full working baseline — for **Claude Code, Antigravity/Gemini, Codex CLI, Kiro CLI, Grok CLI, WorkBuddy, Cursor and OpenCode**, generated from one agent-neutral source: a shared rule corpus that loads itself at the right moment (Claude Code + Antigravity), plus a small set of sharp, single-purpose skills synced to every CLI that natively consumes the shared `SKILL.md` open standard.

**Quick install (npm):**

```bash
npx @akinet/akidevrule@latest
```

`npx` always fetches the latest published version — re-running the command is how you update. Requires **Node.js 18+** and nothing else. Add `--check` to print installed-vs-latest without changing anything: `npx @akinet/akidevrule@latest --check`.

**Or install with the shell one-liner:**

```bash
curl -fsSL https://raw.githubusercontent.com/lacvietanh/akidevrule/master/install.sh | bash
```

Also available: `bash install.sh` from a local checkout (piped, it hands over to npx; from a checkout it runs that checkout). The launcher is intentionally simple — inspect it before running.

On **Windows** (without npm), clone the repo and run the installer directly (inspectable, matching this repo's philosophy):

```powershell
git clone https://github.com/lacvietanh/akidevrule.git; cd akidevrule; .\install.ps1
# or: node install.mjs
```

This Git repository is the source of truth; `dev.akitao.com` is the presentation layer. Edit here, run the installer, done. It is **not** an auto-updater, daemon, package manager, or control plane.

## Contents

- [Requirements](#requirements)
- [What you get](#what-you-get)
- [Usage model](#usage-model)
- [Repository layout](#repository-layout)
- [What the installer does](#what-the-installer-does)
- [Optional: rtk](#optional-rtk)
- [Gemini / Antigravity model](#gemini--antigravity-model)
- [What is excluded](#what-is-excluded)
- [Why `~/.aki/akidevrule`](#why-akiakidevrule)
- [Uninstall](#uninstall)

## Requirements

The installer is `install.mjs` — one cross-platform Node.js program (Node stdlib + global `fetch` only, no `rsync` / `find` / `awk`). `install.sh` and `install.ps1` are thin launchers that locate `node` and hand off to it. The skill helper scripts under `skills/*/scripts/` are Python — they run only when you invoke that skill, not to install or update.

| Platform | Status | Notes |
|---|---|---|
| macOS | ✅ Supported | Primary target. `npx @akinet/akidevrule@latest`, or `./install.sh` / `node install.mjs`. |
| Linux | ✅ Supported | Any distribution with Node 18+. `npx @akinet/akidevrule@latest`, or `./install.sh` / `node install.mjs`. |
| Windows | ✅ Supported | `npx @akinet/akidevrule@latest`, or `install.ps1` in PowerShell, or `node install.mjs`. No WSL, Git Bash, or POSIX shell required — the installer and hooks are pure Node (the deletion ask-back hook is POSIX-only). The installer test runs on `windows-latest` in CI. |

Tooling — have these installed first:

- **Node.js 18+** — the one hard requirement to install or update. The installer and the hooks are Node; the 18 floor is the built-in `fetch` the update check uses. `install.sh` / `install.ps1` locate `node` and stop with one clear message if it is missing.
- **Python 3.7+** — only to *run* the helper scripts of the `akiflow` and `akidevsync-notes` skills (`skills/*/scripts/*.py`); never needed for install or update.
- `git` — for the `git clone` remote install.

Interpreter convention (documented once): the installer and hooks run on `node` — the same command on every platform. The bundled skill helper scripts still use `python3` on Unix and `py -3` / `python` on Windows.

## What you get

### Thirteen skills

| Skill | Invoke | Purpose |
|---|---|---|
| `akirule` | automatic, every conversation | Rule router — `@`-imported by `~/.claude/CLAUDE.md` in Claude Code, a skill elsewhere. Routes each task turn by meaning (the domain touched and the act), anchored by bilingual concept signals that never gate; full corpus on an explicit load-everything request. Core rules do not pass through it. Also owns the **`[RULES]` receipt** — one mandatory line reporting the whole rule context (`core` + `router` — what is loaded, nothing else), so that "the rule never arrived" stops sharing a signature with "the rule arrived and was ignored". Hidden from the `/` menu by design. |
| `akiflow` | `/akiflow` | Lead-coordinated **agent council** for work needing more than one kind of judgment. The lead's job is two laws: **ANCHOR** — the owner's verbatim message is pinned as the run's immutable first block (`council_open.py` refuses to open a room without it) and every numbered requirement must quote a fragment of it; and **JUSTIFICATION** — every seat, check and script is OFF by default and turns on only when this run produces a reason, so there are no standing seats and no roster derived from a tier. It decomposes the request into owned work items, checks a three-condition activation gate, and convenes seats from the five definitions in `claude/agents/`, installed to `~/.claude/agents/` (the three read-only ones also rendered for Antigravity) — one batch, each seat traced to a requirement, never picked from a menu. **Two shapes, discriminated by whether anything is actually being arbitrated.** A *council* is items with adversaries, for work where two competent seats could reach different defensible answers. A *dispatch* is lanes with exclusive file ownership, for a fan-out whose answer is already knowable and whose only real hazard is two workers writing the same file — `--convene` refuses an overlapping `writes:` before a token is spent. Dispatch drops the challenger, the debate and the three-condition gate; it keeps the anchor, the quoted requirements, the `[RULES]` receipts, the durable record and the whole closure gate. It exists because 19 of 70 live rooms posted no debate turn at all and 11 of those still did substantive fan-out work, paying council overhead for machinery they never used. Orthogonally, three modes discriminated by one question, *what changes outside the room*: `discuss`, `audit` (read-only by construction), `execute` (only `aki-maker` may write). The lead does no menial work and settles what doctrine answers, escalating only a one-way door, a contradiction with documented design, or scope expansion — then writes the owner's answer back into doctrine the same turn, so a question never escalates twice. `council_verify.py` refuses closure on a missing anchor, a requirement quoting nothing the owner wrote, a declared seat that left no trace anywhere in the session, a seat with no `[RULES]` receipt, or an unanswered reminder — reading each seat's own `<seat>.md` as well as its turns, and printing `SKIP` rather than `PASS` where there was nothing to check — and deliberately requires no named seat, since an earlier version that did forced a seat to exist in a run with nothing to enforce and was gamed rather than questioned. **A read is a subscription, not a purchase** — the cost model that shapes how the room is used: every turn re-sends the whole history, so a read of size `S` at turn `t` of a `T`-turn run is charged about `S × (T − t)`, and pulling a 50k-token room at turn 50 of 200 costs ~7.5M cache-read tokens from one call. Measured on a real run with three `aki-maker` seats doing every file edit, the lead still held 70% of cache-read and 66% of output: delegation moves the work but not the money, because what a run pays for is the lead's own accumulated context. Hence `council_read.py --grep` to locate for a few hundred bytes and `--turn` to pull only what the grep pointed at. Close-out reconciles declared model tiers against actual spend, cross-CLI calls added by hand since they never appear in the transcript. Design record: [`docs/arch/akiflow.md`](docs/arch/akiflow.md). |
| `akiauto` | `/akiauto`, or an order that leaves the decisions to the agent | Unattended run: the agent settles questions from the record, parks a blocked item and goes on with the rest, keeps a ledger that carries the run across context compactions, checks until nothing ordered is left undone, then sends one closing message. ON permits nothing extra: a push, a release or a destructive act still needs the owner's words. Sent in reply to the agent's own question about one named act, such as a push, the hand-over is that answer. OFF after that message, in every new session and in every worker. |
| `akithink` | `/akithink`, or self-run | Structured deep thinking: restate → goal excavation → first principles → mandatory critique → convergence into a `docs/` decision record. Self-run (model-invoked, non-interactive, decide-and-report) whenever the task is a decision rather than execution; interactive only when the owner asks. Recommends a top-tier model (Opus/Fable). |
| `akihtmlreport` | `/akihtmlreport` | Distills a dense analysis already in the conversation into one self-contained, ultra-wide `REPORT.html` at the project root — no new analysis, no dropped detail — then opens it locally. Exactly one per project; a page of its own older than half a day is replaced, a file it did not write is never touched. |
| `akihelp` | `/akihelp` | Live introduction to the whole installed Aki system, rendered by reading the router's Routes table and skill frontmatters at runtime — it can never go stale. Includes a **painpoint → what to say** table (sprawling CSS, docs that no longer match code, a half-finished tree, a pre-ship check, a hard-to-reverse decision, padded or hard-wrapped output, over-guarded flows, UX friction, pricing calls) built from that live state, with any row whose target is not installed dropped rather than shown. Closes on the caveat that governs everything else: the router is always present but the `Read` of a routed file is still model-dependent, so name the rule file in the prompt whenever the load must be deterministic. |
| `akigitcommit` | `/akigitcommit` | Turns a messy working tree into a few clean, logically grouped Conventional Commits. Triages a half-finished tree first — finished vs mid-edit vs abandoned vs accidental, asking rather than guessing — then stages by explicit path, never `git add -A`, never pushes unasked. |
| `aki-article-writer` | `/aki-article-writer` or natural language | Per-project pipeline for publishable site prose (articles, news/blog posts, announcements, knowledge entries, including a release turned into a post): research & fact-verification, SEO metadata, JSON-LD schema, UX-psychology-aware content, a rendered-output pass on the built HTML before delivery, and a dedicated Image Scout subagent (cheap tier) for search → download → visual inspection → ffmpeg processing → slug-named WebP output. One subagent per article; image work is always isolated to a separate lightweight subagent. A channel post or notification about a release is `release.B6` Short, outside this skill. |
| `akidevsync-notes` | natural language | Reads/edits a project's `.akidevsync/notes.json` — the per-project task list the Aki-Dev-Sync app itself writes (list/add/pin/mark-done/edit/delete tasks) via a bundled script that preserves the app's own JSON formatting, plus a workflow for cross-checking pinned notes against a shipped release (CHANGELOG + code) before marking them done. |
| `akilint` | `/akilint` or a penalty card | Mechanical format lint for the penalty-card classes of `RULE-agent-behavior.md` §0: hard-wrapped code comments and markdown prose (`[WRAP]`) and oversize comments (`[YAP]`, always labeled *review* — a flag for judgment against `coding.B4`, never an auto-delete verdict). Thin wrapper over the shared `scythe.py` detector (deterministic line matching, exit-code aware, cannot fabricate evidence) — the same script akiflow's `aki-conduct` seat uses, so a card name means the same thing everywhere. `[FLUFF]` (density) is content judgment and explicitly out of a script's reach. |
| `noyap` | `/noyap`, `[FLUFF]`, or "too long" in any language | Rewrites the reply just given — or answers the current request — keeping only the answer and what the owner must do or heed; every other idea is cut, never parked in a note, then each surviving sentence is tightened to the fewest words that keep its full meaning (fact first, a number over an adjective, said once; shorter never means cryptic) and the draft passes a four-test self-check before sending (delete, squeeze, ask-back, complete). Leftovers are settled instead of listed (doable → done, unimportant → unsaid, important → decided after `/akithink`); passed checks, process, files touched, restated content and harness preambles are always cut; state and negation words, a failed or unverified claim, a needed command or path, and every shape another rule mandates stay exact. A rewrite lands at 10–40% of the reply it replaces, and the shape persists for later replies to the owner until they ask for detail. The fix procedure behind the `[FLUFF]` card; replies to the owner only. |
| `akiopen` | `/akiopen` or natural language | Session-opening brief: reads the working tree, `.akidevsync/notes.json`, active `docs/plan/` files, top-level `docs/*.md` inbox files, `[Unreleased]`, and hand-off lines in one pass, then reports only what is still pending — at most seven items in a fixed problem / why-still-open / proposal / goal shape, ranked by severity; parked, date-gated and optional items share one waiting line. Read-only. |
| `akiship` | `/akiship` | One-command full release: front-loads every check (release state, tree triage), then runs `RULE-release.md` B7's fail-closed checklist unattended (CRITICAL mandatory `Read` of `RULE-release.md`, `RULE-docs.md`, and `RULE-content-write.md` first; a `S0`–`S9` receipt line with quoted evidence per step or the step counts as NOT RUN; written self-interrogation) — diff-scoped hygiene (scythe, dead code, comment doc-refs on the accumulation only), the access surface (B7 step 9: who may call each entry point the accumulation opens or changes and the `file:line` inside the handler that refuses everyone else, plus one whole-repo listing of privileged handlers with no role check of their own, against `RULE-coding.md` C4), migration doctrine (`RULE-release.md` B5: detector over the diff on every release, startup-embedded migration counts, rehearsal from the PREVIOUS state) and external-action completeness, record truthfulness, build & test mirroring CI (B7 step 6), doc sync across every record surface (plans, `arch`/`feat`, README, task notes, bound standards docs), version mint or defer, registry publish for npm/crates/PyPI packages (`RULE-release.md` B9 — an OTP-gated publish is the single hand-off) — committing via `akigitcommit` with confirmation pre-answered — and ending every run with the release-copy block (`RULE-release.md` B6: headline / short / full plus an announce verdict, quoting the `releases.json` entry and GitHub Release body rather than writing a third text; once the version is verified live, an `Announce: yes` copy is sent through the user's own `~/.aki/announce` hook when one exists, so no project carries an announce script or token). **Activation is an explicit release order**: the literal token `/akiship`, or an equally explicit imperative naming the ritual for this repo ("release trọn vẹn đi") — a completion word with no release object ("làm cho trọn vẹn"), or `/akiship` inside a question, activates nothing and gets a consult (answer in chat, change nothing). Governed by the B8 contract: that order is the authorization, blockers are reported once as a batch or the run completes with zero mid-run questions, and it stops only for public-history ambiguity, unclassifiable work, or a design contradiction — an owner-worded completion criterion is derived from the anchor plus the repo's own records and decided/reported (`Decided: X · because Y · rejected Z (why) · reopen if W`), escalated only when competing readings would produce different irreversible artifacts. Push/deploy stay opt-in — named explicitly, or via completion-intensity phrasing (canonical list in `RULE-release.md` B8, e.g. "trọn vẹn") — and are held while any flow the accumulation touched is `unverified` after a local run (`RULE-release.md` B7 step 7), reported as a `Q`; after any push, CI is watched to green (`RULE-release.md` B10) regardless of whether the stack deploys, and after any deploy a data path the release touched is exercised (`RULE-release.md` B11). |

### Five agent definitions

A seat used to be convened by job title and then handed rules. The order is inverted here: an agent **is** a system prompt plus a rule set, and a name with no distinct filter behind it is a rule demanding a salary. Writing them as definition files (Claude Code's `~/.claude/agents/` format, rendered for Antigravity where every tool the file lists has a proven agy name) makes three properties mechanical that had only ever been prose — read-only enforcement (`tools:` simply omits Edit/Write), the model tier (`model:`, so it is never improvised mid-run), and the fact that an undefined seat cannot be convened at all.

| Agent | Tools (Claude Code) | Standard of "correct" |
|---|---|---|
| `aki-hands` | Read, Grep, Glob | none — **judgment forbidden**; facts with `file:line` only. Carries the cross-CLI substrate table (Claude subagent · agy light tier · kiro-cli · `cl-9rt` proxy lane), with flags and failure modes read from recorded harness facts rather than re-probed |
| `aki-judge` | Read, Grep, Glob | **exactly one** standard, named at spawn (`pattern`, `proportion`, `ux`, `db`, …). Several standards in one head average into one mild opinion and the disagreement — the useful part — disappears |
| `aki-conduct` | + Bash | the corpus itself. Its unique job is separating **LOAD-fail** (the rule never arrived) from **COMPLY-fail** (it arrived and was violated); `scythe.py` is one of its tools, never a seat and never a gate |
| `aki-challenger` | Read, Grep, Glob | attacks a plan before it is built and a result before it closes, from a clean context — defined by what it is *not* given (the reasoning), graded against the owner's verbatim words. Returns `PASS` / `PASS WITH CONDITIONS` / `FAIL`; always closes with *"what can be cut?"* and *"does this answer the anchored words?"* |
| `aki-maker` | Read, Edit, Write, Bash | `coding` + `pattern` + `test` + `think` + the domain rules in its brief. The only agent permitted to write, and therefore the most narrowly scoped: it implements a decision, it does not make one |

A catalog is not a roster. Five files on disk make it easy to pick seats from a menu, which is the failure they were built to end — a seat is convened only when it traces to a requirement in the owner's own words.

**One source, rendered per harness.** `SKILL.md` is an open standard with six implementations; the agent-definition format now has a second one, Antigravity's `~/.gemini/config/agents/<name>/agent.md`, and the installer renders it from the one definition in `claude/agents/`: `Read`, `Grep` and `Glob` become `view_file`, `grep_search`, `find_by_name` and `list_dir`, `model: haiku` becomes `flash`, any other model becomes `inherit`, and the Claude-only keys are dropped. Only a definition whose tools all have a proven Antigravity name is rendered, which today is the three read-only seats (`aki-hands`, `aki-judge`, `aki-challenger`); `aki-conduct` and `aki-maker` list `Bash`, `Edit` or `Write`, whose agy names no run has proven (a wrong name can hang the subagent), so they stay Claude Code only until one live agy run proves them. Verified live on `agy 1.6.1` (`--agent aki-challenger` preserves `model: inherit` and read-only tools). Reopen trigger for moving `claude/agents/` to a top-level `agents/`: a definition whose body has to differ per harness; a rename across this many references buys no behavior while one body serves both.

### A rule corpus that routes itself

`payload/` files follow a strict naming convention:

- `RULE-*.md` — constraints: what the agent must or must not do (behavior, coding, design/patterns, docs, content, stacks — Nuxt/Cloudflare + Tauri, UI, SEO, release, DB design, business/market).
- `METHOD-*.md` — analytical frameworks: how to reason through a specific class of problem. Heavy, loaded only when the task is genuinely analytical.

Loading happens on two different mechanisms.

**Resident — harness-embedded.** `RULE-agent-behavior.md` and the router `skills/akirule/SKILL.md` are `@`-imported by `~/.claude/CLAUDE.md`, which Claude Code reads mechanically at session start. No model decision is involved, so the behavior floor applies to every task and the routing is always present. The router joined the imports because as a skill it went uninvoked until the owner asked for it by name. `@` imports have this effect **only** inside `CLAUDE.md` — the same syntax written into a skill body looks like an import but loads nothing, because a skill body is read only after the model has already chosen to invoke the skill.

**Everything else — routed by meaning, and gated where the artifact gives it away.** Each task turn is classified by the domains it touches and the act (create, decide, audit, ship), in any language; each route carries concept signals in English and Vietnamese as evidence, never as the test, so a paraphrase routes as well as the listed word. The one model-dependent hop left is the `Read`/`read_file` of a routed file, and on both Claude Code (`~/.claude/settings.json`) and Antigravity (`~/.gemini/config/hooks.json`) the shared `aki-route-guard` PreToolUse hook (`claude/hooks/aki-route-guard.mjs`) enforces it for every route with an artifact signature (plus a one-shot post-`CHECKPOINT` compaction re-read notice on Antigravity): the first Edit/Write (including MCP file writes `^mcp__.+__(?:edit_file|write_file|move_file)$`) of each artifact type in a session — a code file (`coding` + `pattern` + `test` + `think`), `.md` (`docs`), `CHANGELOG.md` (`release`), `releases.json` (`release` + `content`), `.vue`/`.svelte`/`.tsx`/`.jsx`/`.html`/`.htm` (`ui` + `ux`), `.vue`/`.ts` in a Nuxt project (`stack`), `.css`/`.scss` (`ui`), `.rs` (`tauri`), `.sql` (`db`), `locales/` (`content`), a test file or `test/` directory (`test`), a workflow file `.github/workflows/*.yml`/`.yaml` (`test` + `release`) — is denied until those files have been read whole in that transcript (a `limit`/`offset` or `head` read does not count, and the hook widens a partial `Read` of a rule file to the whole file; a native edit outside the session's project folder, or of a throwaway path, is not gated); the path → rule map is the data file `payload/route-map.json`, not hook code; a subagent is gated on its own transcript. On Claude Code (`Bash`, MCP `run_cmd`/`task_start`) and Antigravity (`run_command`) the same hook also meets every command that runs a test, a smoke or spec file, a CI step's command, an installer, or a script or inline code that writes or deletes, and denies it until `RULE-test.md` was read whole after the last compaction (on Antigravity the last `CHECKPOINT`); a script it cannot read counts as one, and so does every script of an MCP command: the home folder loss of 2026-12-22 was a run with no edit before it, and every delivery of that rule fired on an edit. What counts as a run is data (`runs` in `payload/route-map.json`); a package script (`npm run <name>`), a shell script and another program's arguments are read for the run they hold, while a command that reads, lists or searches stays silent; repeating the command never releases it and a script in a scratch folder is not exempt (`docs/arch/rule-delivery-architecture.md` § The run gate). Zero model hops in the check, an edit bounded to three denials per rule per compaction segment before failing open (plus a one-shot post-`CHECKPOINT` notice on Antigravity), fail-open on any error, `AKI_ROUTE_GUARD=0` disables it. `RULE-coding.md` and `RULE-pattern-core.md` were resident imports from 2026-08-06 to 2026-09-30 because the router as a skill went uninvoked; importing the router restored the routing but not the read (measured: the model read a routed file unprompted in about one session in five — `docs/research/rule-delivery-second-hop-sep29.md`), so the gate now restores the guarantee by mechanism and the two files load only on code turns. Meaning-only routes (`think` outside routed code files, `proportion`, `biz`, `ux` outside routed component/HTML files, the audits) stay on the router alone, with sensitivity deliberately high (err toward loading — a false positive costs a few tokens, a false negative causes wrong behavior). The one deliberate exception is a lookup: a turn that only reads, counts, locates or explains what exists routes nothing, because no rule's act is performed (starting a program is never a lookup: it routes `test`) — those turns are the majority for many users of this corpus, and the tiering exists so they pay for nothing beyond the two resident files.

**Ask-back at critical acts — one refusal and five questions on Claude Code, the refusal alone on Antigravity.** A second hook, `claude/hooks/aki-ask.mjs`, meets the agent at the act instead of loading a rule. Before a Bash command it refuses a recursive delete of the home folder, the working tree or a folder that contains one (no answer releases it; the refusal names the changed command that passes), and it asks the agent, never you, about a recursive delete outside the working tree and about a git discard (`checkout --`, `restore`, `reset --hard`, `clean -f`, `stash`, `branch -D`, a forced push): the command runs once the retry's `description` carries the fact asked for — the absolute path and what is there, what would be lost, your own words quoted from the session. Before the first run of a test, an installer, a CI step's command or a script that deletes, before any run behind a set or dropped environment and before inline code that deletes, it asks which home directory the process will see and which deletes the run can reach, and checks that the path was printed and the cited lines exist. On a prompt carrying `??`, `!!` or a penalty card it adds three questions as context, and at the end of a reply that reports a state after no tool call, or after such a prompt, it asks what was seen. It reads the command or script as text and never runs any of it; every text and trigger is data in `payload/ask-map.json`. It fails open on any error, so a refusal holds whenever the hook runs and is not a guarantee; Antigravity gets the home refusal only; the other harnesses and a chat that drives the machine through an MCP server are not reached, and a server that starts commands carries its own guard; `AKI_ASK=0` disables the hook. What fires, what releases it, the accepted misses and what is not yet proven in a live session: `docs/arch/ask-back.md`.

- **Contextual and analytical — read on route match:** `RULE-coding.md` (code-quality floor: source of truth, changing existing code, verification and the hand-off ladder, comment budget, runtime safety), `RULE-pattern-core.md` (the 9 structural laws, decomposition, the critique gate before any abstraction), `RULE-test.md` (eight questions answered in writing, two for the project's own test command, before any run of a test, a smoke, an installer, a CI step's command, or a script or inline code that writes or deletes, an edit script excepted; fewest tests: no new test by default, no new test file or folder when one fits, nothing touched the test does not own, a verdict that means what it exercised — gated on every code and test-file edit and, on Claude Code and Antigravity, on every such run started through the harness's command tool), `RULE-docs.md` (structure and lifecycle, evidence-bound `ref/fact-*` fact docs, plus the docs-vs-code drift audit), `RULE-content-write.md` (UI copy and writing style, plus the content audit — canonical-term drift, density deletion test, i18n coverage, fact-check), `RULE-stack-akiNuxtCf.md`, `RULE-stack-tauri.md` (Tauri v2 + Rust: never-block-the-UI, version SSOT, target context, the macOS TCC/Gatekeeper boundary for spawned sidecars, Windows file, path and process semantics that only a native test run exercises, `B9` macOS DMG packaging layout & CI env trap, and `B10` hidden-window throttling), `RULE-ui-pattern.md` (design-system layer: the subtraction pass that runs before the tier ladder, class taxonomy, tokens, variant API, the audit playbook, and `ui.D` visual, focus & layout done gate), `RULE-seo.md` (metadata, schema, sitemap, and URL form: relative at rest, absolute only where a consumer requires it), `RULE-release.md`, `RULE-db-design.md`, `RULE-biz.md` (market-facing decisions: positioning, pricing, audience, build-vs-pre-test validation) — plus the analytical methods (`METHOD-*`, loaded on route match like the rest): `METHOD-audit-flow.md` (refactors, multi-file bugs, fragile flows), `METHOD-audit-zero-trust.md` (strict mechanical-first audit: detectors before opinion, exact matches separated from pattern-level candidates), `METHOD-deep-think.md` (scope/architecture/value decisions, first-principles and critique-style thinking), `METHOD-ux-psych.md` (UX/user-behavior evaluation, onboarding and conversion flows, and `ux.D` interaction, keyboard & a11y done gate), `METHOD-proportionality.md` (sizing a guard, check, limit or accepted risk against reach, capability, motive and blast radius — the lens that stops both over-engineering and client-side-limits-as-enforcement; home of **point-and-call**, one question at the act answered by naming a looked-up fact, tried before any hook or script), `METHOD-audit-subtraction.md` (repo-wide "does this need to exist" sweep, terminating on two dry rounds), and `METHOD-audit-frozen-reference.md` (compliance audit for a clause naming a concrete external artifact as the canonical shape to match — resolve to an exact path, diff literally against it, never judge from memory of the rule's prose).
- **Full load on explicit request:** asking, in any wording, to load the whole corpus reads every `RULE-*`/`METHOD-*` file at once.

No harness magic beyond the `CLAUDE.md` import: routes are instructions telling Claude to Read the file from `~/.aki/akidevrule/` when the task's domain matches; the full-load request is the escape hatch.

### Addressing — `topic.A1`, and the `⟨Aki⟩` flag

Every rule/method file is internally organized into groups `A`/`B`/`C` and numbered items `1`/`2`/`3…`, so any single rule can be named precisely — `coding.B2` (changing existing code), `stack.C1` (canonical component names) — without touching routing or renaming any file (`topic` is the filename minus its `RULE-`/`METHOD-` prefix). The full group map and the cross-cutting lens (which file holds the root of a subject several files touch) live in `docs/arch/corpus-map.md`, a maintainer's doc that is not installed.

Three files (`RULE-seo.md`, `RULE-release.md`, `RULE-stack-akiNuxtCf.md`) mix universal rules with content specific to Aki's own AkiNuxtCf ecosystem (usePageSeo API, releases.json schema, canonical component names, …). That ecosystem-specific content is isolated into each file's **last group**, logically flagged `⟨Aki⟩`. It stays in this public repo and auto-loads like everything else — Aki is this repo's heaviest user, so auto-load stays more valuable than a clean public/private split — but the flag marks exactly what a stripped public export would drop. Every other file, and every group outside `⟨Aki⟩`, is 100% universal.

### Project binding & change policy

Each project keeps a root `CLAUDE.md` that binds its stack and any reference implementation (a standing route signal for the router), defines project-specific facts and overrides, stays short, and avoids duplicating shared rules. Every line in it is paid on every request, so it is admitted line by line through `docs.A5`.

Aki-RULE changes affect many projects. Before changing rule files, clarify the intended rule, scope, and tradeoff unless the user explicitly requests the exact change.

### One brain, three modes

`METHOD-deep-think.md` is a single analytical brain — goal excavation, first principles, mandatory critique, option elimination, a techbiz lens for business context — consumed three ways:

- **Passive:** the router loads it inline whenever a task evaluates, decides or critiques rather than only executes. Applied briefly inside the current answer, at most one clarifying question.
- **Triggered self-run:** fired by `agent.A3`'s mandatory deep-think triggers (about to ask, escalate or leave the owner an open item, a one-way-door action, a repeated fix failure, work the owner calls wrong, conflicting rules, ambiguous owner wording, a touch on documented design or on behavior other features rely on, a diagnosis, proposal or plan about to be presented) or by owner authorization. Non-interactive — a run is at least two rounds of propose, attack, revise and cut back, repeated until one changes nothing or for the count the owner named, item by item when the subject is a list, on facts read this session, and the reply carries its trace (the rounds run, each edge case and side effect examined, what a proposal adds against the natural flow, the routed rule it bends, and what the critique changed); it ends in decide-and-act (reported as `Decided: X · because Y · rejected Z (why) · reopen if W`) or escalates per `agent.A3`'s outcomes, never in a question left hanging or an offer to open `/akithink`.
- **Active:** `/akithink` drives the same METHOD at maximum depth. It self-runs, model-invoked and non-interactive, whenever the task is a genuine decision — approach choice, critique of a plan/idea/rule, scope tradeoff, a documented-design change — and runs its 5-phase interactive protocol only when the owner asks for a session; both end in a decision record under `docs/` when the decision is durable (plus `/akihtmlreport` when the material is complex).

Content-wise, the triggered and active modes are supersets of the passive one; mechanically, only `/akithink`'s default invocation runs the interactive protocol.

### Update notifications — notify-only

A `SessionStart` hook and the installer's `--check` flag both classify install status through one shared parser (`claude/hooks/aki_version_check.mjs`), which reads a keep-a-changelog file's *latest released* version — its first `## [x.y.z]` heading, skipping the `[Unreleased]` buffer at the top (a version comparison that matched `[Unreleased]` against `[Unreleased]` on both sides never detected an update at all — fixed by porting a shared `parseChangelogVersion`/`cmpSemver` algorithm). Five states, one classifier, two consumers:

| State | Condition | Hook (SessionStart) | `install.mjs --check` |
|---|---|---|---|
| **missing** | no installed `CHANGELOG.md` (or `RULE-agent-behavior.md`) | announces every session — no 24h throttle | prints "not installed" + the install command |
| **current** | installed released semver == remote | silent | prints "up to date" (`runInstall` skips its y/n overwrite prompt only when `.version`'s `commit=` equals the checkout HEAD with a clean tree — the overwrite source is the checkout, not remote) |
| **update** | remote newer than installed | announces `x.y.z → a.b.c` + the update command (24h throttle) | prints `x.y.z → a.b.c` |
| **ahead** | installed newer than remote, or installed CHANGELOG is Unreleased-only | silent — never nag a dev machine | prints "ahead of remote" |
| **unknown** | network/parse failure (3s timeout) | silent, retries within 1h — never claims "current" | prints "unknown (network/parse error)" |

Notify-only either way: neither surface downloads or installs anything on its own — the printed command (`npx @akinet/akidevrule@latest`) is always something the user runs themselves.

## Usage model

Install once; from then on the system has two kinds of surface. **Rules load themselves** — you never invoke them for normal work: the two resident files (behavior floor and router) are in every session by construction, and the router reads the contextual ones when the task's domain matches, announcing the result in a `[RULES]` receipt line. **Skills are deliberate entry points** — each one maps to a moment in the working day, invoked when that moment arrives:

| Moment | Entry point |
|---|---|
| Any normal task | nothing — just describe the task; rules route themselves |
| A rule must be loaded *for certain* | name the rule file in the prompt, or ask to load the whole corpus — the `Read` of a routed file is one model hop, naming the file is the guarantee |
| "What is installed here and what do I say to it?" | `/akihelp` |
| A big, hard-to-reverse, or goal-ambiguous decision | `/akithink` |
| Work needing several kinds of judgment, or a parallel fan-out | `/akiflow` |
| Opening a project — what is still pending here? | `/akiopen` |
| A messy working tree that needs clean commits | `/akigitcommit` |
| Format lint — or someone called a penalty card | `/akilint` (or just say `[WRAP]` / `[YAP]`) |
| A reply was too long — keep the answer and what I must act on, cut the rest | `/noyap` (or just say `[FLUFF]`, "too long") |
| Ship a release end-to-end | `/akiship` |
| A dense analysis worth one self-contained page | `/akihtmlreport` |
| A researched, SEO-complete article | `/aki-article-writer` |

Three habits that make the system pay off:

- **Cite rules by address, not by pasting them.** Every rule item has a stable address — `coding.B4`, `pattern.A2`, `agent.A3` — mapped in `docs/arch/corpus-map.md`. One address in a prompt, review comment, or commit message names an exact obligation without duplicating its text.
- **Bind each project with a short root `CLAUDE.md`** — project facts and stricter constraints only, referencing the shared corpus instead of copying it (see [Project binding & change policy](#project-binding--change-policy)).
- **Edit rules in this repo, never in the installed copies.** Everything under `~/.aki/akidevrule`, `~/.claude/skills`, and the managed parts of `~/.claude/settings.json` is overwritten on every install; the change flow is always source repo → `node install.mjs` (or `npx @akinet/akidevrule@latest`).

## Repository layout

```text
payload/                          → installed to ~/.aki/akidevrule/
  RULE-agent-behavior.md
  RULE-coding.md
  RULE-pattern-core.md
  RULE-docs.md
  RULE-content-write.md
  RULE-stack-akiNuxtCf.md
  RULE-stack-tauri.md
  RULE-ui-pattern.md
  RULE-seo.md
  RULE-release.md
  RULE-db-design.md
  RULE-test.md
  RULE-biz.md
  METHOD-audit-flow.md
  METHOD-audit-zero-trust.md
  METHOD-deep-think.md
  METHOD-ux-psych.md
  METHOD-proportionality.md
  METHOD-audit-subtraction.md
  METHOD-audit-frozen-reference.md
  route-map.json                  → path → rule map read by the route gate, the audit and the lint, and `runs`, what counts as a run for the run gate and the ask-back hook (data, not a rule)
  ask-map.json                    → texts, marks, state words, limits and scratch roots read by the ask-back hook (data, not a rule)
  GEMINI.md                       → installed to ~/.gemini/GEMINI.md (NOT a rule file)

skills/                            → shared Agent Skills corpus (SKILL.md open standard), deployed
                                     unmodified to six skill roots: ~/.claude/skills/, ~/.gemini/config/skills/,
                                     ~/.agents/skills/, ~/.kiro/skills/, ~/.grok/skills/, ~/.workbuddy-ai/skills/
  akirule/SKILL.md
  akiflow/SKILL.md
  akiflow/scripts/council_open.py      (opens + prunes the session workspace)
  akiflow/scripts/council_read.py      (slices chat.md without loading it whole: --grep locates, --turn reads just that turn)
  akiflow/scripts/council_cost.py      (tallies per-agent token usage from the transcript at close-out)
  akiflow/scripts/council_verify.py    (mechanical closure gate: ghost seats, missing evidence tags, unanswered REMINDs)
  akiflow/scripts/scythe.py            (penalty-card lint [WRAP]/[YAP] — shared engine of /akilint and the enforcer's evidence sweeps)
  akiflow/scripts/release_lint.py      (release-record lint: CHANGELOG section order/vocabulary/level, v-prefix version check, releases.json parity, type keys, highlight shape/review, sparse-bullet review — RULE-release.md C4, B7 step 4)
  akiflow/scripts/plan_lint.py         (plan/index lint: fully ticked plan outside done/, unticked box in done/, dead or untracked index link; plan cited by CHANGELOG with open boxes as review — RULE-docs.md B1, RULE-release.md B7 step 5)
  akiflow/scripts/ship_gate.py         (akiship push gate: refuses push/deploy on a missing S0–S9 line, FAIL, evidence-free or hedged PASS, missing self-interrogation, or any open Q hold — RULE-release.md B7, B8)
  akiflow/scripts/suite_lint.py        (test-file lint: literal /tmp, missing temp cleanup, exit calls, a test file not bound to the suite preload, and `[HOMEWIPE]`, a recursive delete aimed at the home folder in any code file or workflow YAML (shapes and limits: the script's header), as verdicts; sleeps, vacuous asserts, ambient ifs, HOME reads, live URLs, ports, source pins, history comments, inherited path variables as review — RULE-test.md D1)
  akiflow/references/harness-facts.md  (subagent/cost/model facts, with sources)
  akiauto/SKILL.md
  akithink/SKILL.md
  akihtmlreport/SKILL.md
  akihelp/SKILL.md
  akigitcommit/SKILL.md
  akilint/SKILL.md
  noyap/SKILL.md
  akiopen/SKILL.md
  akiship/SKILL.md
  aki-article-writer/SKILL.md
  aki-article-writer/references/article-workflow.md
  akidevsync-notes/SKILL.md
  akidevsync-notes/scripts/notes_cli.py (reads and edits a project's .akidevsync/notes.json)

lib/permissions.mjs                → imported by install.mjs: pre-allow rules for the skill scripts, one adapter per harness rule dialect

scripts/                           → repo-only tooling, never installed
  akistrict_extract.py                 (counts agent-behavior signals in Claude Code transcripts — docs/research/agent-painpoints-oct28.md)
  akistrict_loadcomply.py              (splits those corrections by receipt and compaction, and gives a LOAD/COMPLY verdict per topic)
  sync-version.mjs                     (derives package.json version from CHANGELOG.md; --check exits non-zero on drift)
  clean-artifacts.mjs                  (prepack: removes __pycache__ and .DS_Store before the npm package is built)
  test-agy-bias.sh                     (6-trap agy/Gemini bias regression suite, runnable by anyone with agy — docs/plan/done/agy-helpful-bias-containment.md §3)
  second_hop_audit.py                  (measures, per route and era, whether Claude Code sessions read the routed rule before the first edit — docs/research/rule-delivery-second-hop-sep29.md; `--by-model` adds the per-model compaction and shell-read table behind agent.B7)
  codex_probe.sh                       (Mac hand-off: records the Codex CLI version and whether the managed AGENTS.md block reaches a fresh session — spends one Codex turn)
  test-install-smoke.mjs               (installer smoke: the one command CI and a local run share; builds its own home folder and never reads HOME — docs/research/home-wipe-ci-mirror-dec22.md)
  test_lint_probes.py                  (unit probes for the akiflow linters, same command in CI and locally; fixtures/homewipe.json holds the [HOMEWIPE] hit and clean cases)
  test-aki-ask.mjs                     (text test of the ask-back hook: every command in it is text on the hook's standard input, none is run. Run it as `HOME="$(mktemp -d)" node --test scripts/test-aki-ask.mjs`: once the hook is installed it asks for `home=` and `deletes=` first, as before any test run, and with the new home set in front any `home=` text passes; the delete code the file holds as strings is text, so neither form is refused or asked about as a delete; fixtures/refused-deletes.json holds the refused command texts — docs/arch/ask-back.md)

claude/                           → Claude Code runtime assets, installed to ~/.claude/ (for Antigravity, agents/ is also rendered to ~/.gemini/config/agents/, and the route gate and the ask-back refusal are also registered)
  CLAUDE.md
  agents/aki-hands.md             → ~/.claude/agents/, copied per file (your own agents there survive); rendered per file to ~/.gemini/config/agents/<name>/agent.md when every tool has a proven agy name (hands, judge, challenger)
  agents/aki-judge.md
  agents/aki-conduct.md
  agents/aki-challenger.md
  agents/aki-maker.md
  hooks/aki-update-check.mjs
  hooks/aki_version_check.mjs       (shared version-status parser, imported by both the hook and install.mjs --check)
  hooks/aki-route-guard.mjs         (PreToolUse route gate: denies the first built-in or MCP file edit of an artifact type — incl. releases.json → release+content and workflow YAML → test+release — until its routed rule was Read whole after the last compaction; denies a command (Bash or MCP run_cmd/task_start on Claude Code, run_command on Antigravity) that runs a test, smoke, installer, CI step's command, or a script or inline code that writes or deletes, until RULE-test.md was; widens partial Reads of rule files; reads ~/.aki/akidevrule/route-map.json)
  hooks/aki-compact-reread.mjs      (SessionStart on `compact` only: two questions, which of the owner's words order the next act and which rules were read since)
  hooks/aki-ask.mjs                 (PreToolUse on Bash, UserPromptSubmit and Stop on Claude Code: refuses a recursive delete of the home folder or the working tree, the one part that also runs on Antigravity; asks the agent back at a delete outside the tree, a git discard, a run of a test, installer or CI step's command, a disputed prompt and a state reported without a look; text only, fail-open; reads ~/.aki/akidevrule/ask-map.json and route-map.json — docs/arch/ask-back.md)
  hooks/aki_shell.mjs               (shared shell text reader, imported by aki-ask.mjs and aki-route-guard.mjs: the words and heads of a command and the runs it holds, script files and package scripts it names read as text; never runs the text)
  fragments/settings.akidoc.fragment.json   (illustrative reference only — never apply manually)

docs/                             → repo-internal records; one TCC lookup is installed
  index.md                        (master doc index)
  arch/                           (current-state design records: rule delivery, akiflow, ask-back, corpus-map — the topic.A1 address map and the cross-cutting lens)
  plan/ · plan/done/              (execution plans; completed plans move to done/)
  research/                       (event records: frozen body, dated amendments, a successor doc when the decision changes)
  ref/                            (stable lookups; fact-macos-codesign-tcc.md → ~/.aki/akidevrule/docs/ref/)

CLAUDE.md                                   (operating rules for agents working IN this repo — not installed anywhere)
GEMINI.md                                   (the per-project Antigravity bootstrap, serving this repo itself; copied into other projects by hand)
CHANGELOG.md                                (release history — also copied to ~/.aki/akidevrule/ so the update hook can compare versions)
install.mjs                                 (cross-platform Node SSOT installer; --check prints version status only)
install.sh                                  (thin launcher → node install.mjs)
install.ps1                                 (thin launcher → node install.mjs)
```

## What the installer does

```mermaid
flowchart TD
    subgraph SRC["📦 Source: akidevrule Repo"]
        PAYLOAD["payload/ (20 raw rule/method files)"]
        TCCREF["docs/ref/fact-macos-codesign-tcc.md"]
        PGEMINI["payload/GEMINI.md (template)"]
        CSKILLS["skills/ (13 skills, shared open standard)"]
        CCLAUDE["claude/CLAUDE.md (template)"]
        CAGENTS["claude/agents/ (5 agent definitions, 3 rendered for Antigravity)"]
        CHOOKS["claude/hooks/ aki-update-check.mjs + aki_version_check.mjs (shared parser) · aki-route-guard.mjs · aki-compact-reread.mjs · aki-ask.mjs + aki_shell.mjs (shared shell reader)"]
    end

    INSTALL["⚙️ install.mjs (via install.sh / install.ps1)"]
    SRC --> INSTALL

    %% TARGET 1: ~/.aki/akidevrule/
    subgraph T1["📂 1. Shared SSOT Rule Corpus (~/.aki/akidevrule/)"]
        R_CORPUS["*.md (Raw payload rules)"]
        R_TCC["docs/ref/fact-macos-codesign-tcc.md"]
        R_AGSKILLS["agskills/ (Shared skill tree for AG)"]
        R_META[".source-repo & .version"]
    end

    %% TARGET 2: ~/.claude/ and ~/.claude-*
    subgraph T2["🤖 2. Claude Code Agent (~/.claude/ & ~/.claude-*)"]
        C_MD["CLAUDE.md (Managed prompt)"]
        C_LOCAL["CLAUDE.local.md (Machine local)"]
        C_SKILLS["skills/<skill_name>/SKILL.md"]
        C_AGENTS["agents/aki-*.md (copied per file, your own agents kept)"]
        C_HOOKS["hooks/ aki-update-check.mjs + aki_version_check.mjs · aki-route-guard.mjs · aki-compact-reread.mjs · aki-ask.mjs + aki_shell.mjs"]
        C_SET["settings.json (Permissions + Skill Overrides + Attribution off)"]
    end

    %% TARGET 3: ~/.gemini/
    subgraph T3["🚀 3. Antigravity Engine (~/.gemini/)"]
        G_MD["GEMINI.md (Managed prompt global)"]
        G_LOCAL["GEMINI.local.md (Machine local)"]
        G_RULES["config/rules/akirule-*.md (one per rule file, YAML trigger)"]
        G_AGENTS["config/agents/aki-*/agent.md (3 read-only definitions rendered, your own agents kept)"]
        G_SKILLS["config/skills/ (13 skills, native auto-discovery)"]
        G_SJSON["config/skills.json (Inherits agskills, absolute path)"]
        G_HOOKS["config/hooks/ aki-route-guard.mjs · aki-ask.mjs + aki_shell.mjs, registered in config/hooks.json"]
    end

    %% TARGETS 4-7: other harnesses that natively consume the SKILL.md standard
    subgraph T4["🧩 4. Codex CLI (~/.agents/skills/ + $CODEX_HOME/)"]
        X_SKILLS["<skill_name>/SKILL.md"]
        X_AGENTS["AGENTS.md managed block (behavior floor + router) + config.toml project_doc_max_bytes"]
    end
    subgraph T5["🧩 5. Kiro CLI (~/.kiro/skills/)"]
        K_SKILLS["<skill_name>/SKILL.md"]
    end
    subgraph T6["🧩 6. Grok CLI (~/.grok/skills/)"]
        R_SKILLS["<skill_name>/SKILL.md"]
    end
    subgraph T7["🧩 7. WorkBuddy (~/.workbuddy-ai/skills/)"]
        W_SKILLS["<skill_name>/SKILL.md"]
    end

    INSTALL -->|"copy + prune stale"| T1
    INSTALL -->|"deploy & settings setup"| T2
    INSTALL -->|"deploy native rules, skills & skills.json"| T3
    INSTALL -->|"sync per skill folder"| T4
    INSTALL -->|"sync per skill folder"| T5
    INSTALL -->|"sync per skill folder"| T6
    INSTALL -->|"sync per skill folder"| T7
```

Targets 5-7 only get the shared skill corpus, plus on Kiro the script pre-allow of step 6 (no rule corpus / no `CLAUDE.md`/`GEMINI.md`-style overrides — those CLIs have no equivalent hard-load hook this baseline plugs into yet). Target 4 also gets the behavior floor and the router as a managed block in `$CODEX_HOME/AGENTS.md` (default `~/.codex/AGENTS.md`), the one file Codex hard-loads globally — only when that directory exists, lines of your own in the file are kept, and, because Codex stops loading instruction files once global plus project files pass its `project_doc_max_bytes` budget (32 KiB by default) and the block alone is larger than that, the installer sets `project_doc_max_bytes` before the first table of `config.toml` when the key is absent there. Codex expands no `@` imports and never reads Claude's global file, so copying `~/.claude/CLAUDE.md` would deliver nothing (`docs/research/codex-instruction-delivery.md`). A project's `CLAUDE.md` stays unread unless you opt in per machine with `project_doc_fallback_filenames = ["CLAUDE.md"]`; a native `AGENTS.md` in the same directory wins over it. Each sync is scoped per skill folder name via a Node `fs` copy plus a managed-names-only prune, same never-touch-the-rest guarantee as targets 2 and 3, and runs unconditionally — harmless if that CLI isn't installed on the machine, picked up the moment it is.

1. Syncs `payload/*` into `~/.aki/akidevrule/` (Node `fs` copy, excludes `ref-ECC/`), removes stale files left by renames, syncs `agskills/` for Antigravity skill inheritance when `~/.gemini` exists, and deploys the full TCC lookup to `~/.aki/akidevrule/docs/ref/fact-macos-codesign-tcc.md`.
2. Deploys to **all detected Claude config directories** — `~/.claude` (default primary), all existing `~/.claude*` profile variants (e.g. `~/.claude-9rt`, `~/.claude-prx`), plus `$CLAUDE_CONFIG_DIR` or `--claude-dir <path>` if provided:
   - Syncs every skill folder under `skills/*/` (whole directory, including any `references/` or `scripts/`) into `<target>/skills/`, one named folder at a time (copy + managed-names-only prune), removing only Aki's own old/renamed skill directories (`akidoc-*`, `akiadvise`) — any other skill you already have is never touched. `skills/` is a top-level, agent-neutral folder (siblings with `payload/`, not nested under `claude/`) because SKILL.md is a shared open standard both Claude Code and Antigravity/AGY consume identically — see [docs/ref/fact-agent-skills-standard.md](docs/ref/fact-agent-skills-standard.md).
   - Copies `claude/agents/*.md` into `<target>/agents/` **file by file, never a directory mirror with `--delete`** — that folder is a shared namespace where your own agent definitions sit beside Aki's, exactly like `<target>/skills/`, so nothing you did not install is ever removed. Antigravity gets a rendered copy of the read-only ones in step 4.
   - Replaces `<target>/CLAUDE.md` with the packaged guidance, appending where a shared rule is edited (this machine's source checkout, or the GitHub repository when the package came through `npx`) and an `@<target>/CLAUDE.local.md` import. The installer records what it wrote (`~/.aki/akidevrule/.written.json`, one hash per file). A `CLAUDE.md` that is not exactly that text (your own, one you added a line to anywhere, or one from 3.9.0 and earlier, which kept no record) is kept beside it as `CLAUDE.md.akidevrule-backup-<stamp>-kept`, which no later install removes, and the installer says so and points you to `CLAUDE.local.md` for the lines you still need. A file that is still the recorded text leaves no copy.
   - Creates `<target>/CLAUDE.local.md` **only if missing** — never overwritten afterward. On profile variants (`~/.claude-*`), the template imports `@~/.claude/CLAUDE.local.md` by default so machine-wide facts are inherited. Put per-machine/per-profile rules there; they survive every reinstall.
   - Before the confirmation prompt or any mutation, preflights every existing JSON file it may update: each detected profile's `settings.json`, `~/.gemini/config/skills.json`, `~/.gemini/config/hooks.json`, `~/.gemini/antigravity-cli/settings.json`, and `~/.gemini/settings.json`. A malformed file or non-object root aborts the install with originals untouched and names the file. After preflight, updates `<target>/settings.json` with a timestamped backup (removed once the run succeeds): read permission for `~/.aki/akidevrule/**`, one `Bash(<launcher> <script>*)` rule per Aki skill script per rendering (absolute and `~/`-literal — Claude Code does not expand `~` before matching), `skillOverrides.akirule = "on"`, `skillOverrides.akihelp = "name-only"` when that key is absent, `attribution` with empty `commit`/`pr` and `sessionUrl: false` (Claude Code then adds no `Co-Authored-By`, PR footer or session link — `agent.B4` by mechanism), idempotent registration of the `SessionStart` update-check hook (a hook of your own that shares an entry with one of ours stays).
   - Installs `<target>/hooks/aki-update-check.mjs` plus its shared parser `<target>/hooks/aki_version_check.mjs`, `<target>/hooks/aki-route-guard.mjs` registered as a `PreToolUse` hook on `Edit|MultiEdit|Write|NotebookEdit`, on `^mcp__.+__(?:edit_file|write_file|move_file)$`, on `Read` (the `Read` branch widens a partial read of a rule file) and on the command tools `^(?:Bash|mcp__.+__(?:run_cmd|task_start))$` (the matcher is `runs.toolRe` of `payload/route-map.json`), `<target>/hooks/aki-compact-reread.mjs` registered as a `SessionStart` hook with matcher `compact`, `<target>/hooks/aki-ask.mjs` registered on `PreToolUse` with matcher `Bash`, on `UserPromptSubmit` and on `Stop`, and `<target>/hooks/aki_shell.mjs`, the shell reader both import (all idempotent, same filter-then-push as the update check).
3. Writes `~/.aki/akidevrule/.version` with `installed=`/`version=`/`commit=`/`branch=` and records the source-repo path in `~/.aki/akidevrule/.source-repo` — `version=` is the just-installed CHANGELOG's latest released semver, the same value `install.mjs --check` and the hook compare against remote.
4. Installs `payload/GEMINI.md` to `~/.gemini/GEMINI.md` — the restraints particular to the Gemini model family and the Antigravity delivery facts, read in addition to the shared rules, stamped with a version marker (`[AKIRULE-AG-OVERRIDES-…]`) on line 1; a `GEMINI.md` that is not the text the last install wrote is kept as in step 2, and your own lines belong in `~/.gemini/GEMINI.local.md`. Generates one native rule file per `RULE-*`/`METHOD-*` under `~/.gemini/config/rules/` with YAML `trigger` frontmatter — `agent` `always_on` and the two stacks `glob` carry full inline bodies under the 24,000-byte cap, while every `model_decision` rule renders pointer-only (< 2 KB with full bilingual Signals, zero truncation) with its `Topic:` description generated from `akirule` so both harnesses route from one table and use one set of receipt names. Installs `aki-route-guard.mjs` to `~/.gemini/config/hooks/` with `aki-ask.mjs` and the shell reader `aki_shell.mjs` beside it, and merges only the two hooks' own keys into `~/.gemini/config/hooks.json` (preserving all foreign hook keys): the gate covers edits and `run_command`, `aki-ask` gives the home refusal only. Renders the agent definitions whose tools all have a proven agy name to `~/.gemini/config/agents/<name>/agent.md`, file by file (the summary names any definition left out and the tools that kept it out; each rendered file carries a `Generated by akidevrule` marker line and is overwritten freely with a run-only backup; a previously generated agent whose source later gains an unmapped tool is pruned cleanly; a file without the marker is your own, and its copy is kept as `agent.md.akidevrule-backup-<stamp>-kept` beside it across installs; another agent folder is never touched). Prints one warning when the assembled `~/.gemini/GEMINI.md` passes 24,000 bytes, because Antigravity truncates a rule file past that and the end, your own `GEMINI.local.md` part, is what is lost. Deploys 13 skills directly to `~/.gemini/config/skills/` for native auto-discovery (synced per skill folder, same never-touch-the-rest guarantee as step 2), configures `~/.gemini/config/skills.json` with absolute paths as secondary, and merges skill execution permissions into `~/.gemini/antigravity-cli/settings.json` and `~/.gemini/settings.json` — a `command()` prefix rule for every `skills/*/scripts/*.py` per skill root, in both the expanded and the tilde-literal rendering (agy's matcher compares command strings literally — no glob expansion, and no tilde expansion in either direction — so a directory wildcard never matches and a rule only matches a command written the same way; see [docs/ref/fact-cli-permission-allowlist-standard.md](docs/ref/fact-cli-permission-allowlist-standard.md) §1.2) plus scoped `write_file`/`read_file` rules for the council workspace and rule corpus.
5. Syncs the same skill folders to `~/.agents/skills/` (Codex CLI, Cursor), `~/.kiro/skills/` (Kiro CLI), `~/.grok/skills/` (Grok CLI), and `~/.workbuddy-ai/skills/` (WorkBuddy) — each a plain global skills root these harnesses read natively, synced per skill folder name exactly like step 2. Kiro, Grok and WorkBuddy are skills-only; on WorkBuddy nothing is resident, so the router's Delivery section makes the skill invocation also read the behavior floor once per session and again after any compaction ([docs/arch/rule-delivery-architecture.md](docs/arch/rule-delivery-architecture.md) § WorkBuddy). Codex additionally gets the managed `AGENTS.md` block and the `project_doc_max_bytes` key described above, only when `$CODEX_HOME` (default `~/.codex`) exists; the summary names the block size, the budget written or found, and a non-empty `AGENTS.override.md` that would shadow it.
6. Pre-allows every Aki skill script in each harness present on the machine, one adapter per rule dialect (`lib/permissions.mjs`): `~/.kiro/settings/permissions.yaml` (a marker-delimited managed block), `$CODEX_HOME/rules/akidevrule.rules` (default `~/.codex/rules/akidevrule.rules`, a file akidevrule owns), `~/.cursor/cli-config.json` (`Shell(python3:<script>*)`, never a bare `Shell(python3)`), `$XDG_CONFIG_HOME/opencode/opencode.json` (default `~/.config/opencode/opencode.json`, `permission.bash`). Every rule names one exact script, in both path renderings; entries a previous install wrote for these folders are replaced; your own rules, a script you denied included, are kept. Grok CLI and Ollama have no file-based allowlist, so nothing is written for them — [docs/ref/fact-cli-permission-allowlist-standard.md](docs/ref/fact-cli-permission-allowlist-standard.md).

7. If `rtk` is on `PATH`, asks once — in a terminal only — whether to write its accuracy-first config (next section). Default, and the only answer when there is no terminal, is to leave rtk alone; the summary then prints one line saying so, with the `--rtk` flag that opts in without a prompt.

Re-running the installer updates the same managed files cleanly.

## Optional: rtk

[rtk](https://github.com/rtk-ai/rtk) is an output compressor that hooks into Claude Code's Bash tool and rewrites commands so their output comes back shorter. It is optional and not needed, and the installer never installs it: with the accuracy-first config below, the dev box measured 2,212 tokens saved over 68 commands from 2026-10-20 to 2026-12-04, 97% of it from two `cargo` runs, while Claude Code's own offload (below) already keeps large output safe. The offer stays for anyone who already runs rtk. What it saves is limited to the noise class — `git status`, `git add/commit/push/pull`, package installs, build logs. What it costs is measured in `docs/research/rtk-output-loss-oct19.md`: its built-in filters also cut the commands an agent reads as evidence, and nothing in the shortened output says which lines are gone. Tested on rtk 0.50.0, raw against filtered: `ls` merges directories, caps at 50 entries and drops names ending in `.` with no marker; `grep` cuts lines at 80 characters and keeps 211 of 480; `find` hides dotfiles and gitignored paths; `git log` stops at 10 commits with no "more" line; `git diff` kept 610 of 7,541 lines; `jq` cuts every line at 120 characters. An agent that counts, quotes, diffs or claims "not found" from that output is wrong without knowing it, and the recovery hints rtk prints were followed 3 times in 480 elisions on the dev box. Large output needs no compressor to stay safe: Claude Code itself saves any Bash output past about 30,000 characters to a file and hands the model the path.

rtk has no lossless mode (upstream issue #1313, open since 2026-04), and its built-in filters ignore `filters.toml`. The one knob that makes them lossless is `[hooks] exclude_commands` in rtk's `config.toml`: a listed command is not rewritten at all. The installer offers to write exactly that — **accuracy over savings** — and only on an explicit yes:

| Answer | Effect |
|---|---|
| `y` in the terminal, or `--rtk` on the command line (`node install.mjs --rtk`, `npx @akinet/akidevrule@latest --rtk`) | writes the `[hooks]` table below into rtk's config (path taken from `rtk config`; `~/.config/rtk/config.toml` on Linux, `~/Library/Application Support/rtk/config.toml` on macOS, `%APPDATA%\rtk\config.toml` on Windows); an existing file is backed up first and other tables are kept; a `[hooks] exclude_commands` you wrote yourself is never touched — the summary lists what it still lacks |
| `N`, Enter, or no terminal (CI, an agent running the installer) | rtk stays exactly as it is; the summary prints one line saying so |
| a line `# akidevrule: rtk off` anywhere in the config | the installer skips rtk for good, even with `--rtk` |

````toml
# akidevrule: accuracy-first rtk — commands whose output is evidence run unfiltered (akidevrule README § Optional: rtk)
[hooks]
exclude_commands = [
  "ls", "tree", "find", "grep", "rg", "ast-grep", "wc", "diff",
  "cat", "head", "tail",
  "jq", "stat", "du", "df", "ps", "ssh", "rsync", "curl", "wget",
  "gh", "glab", "psql", "aws", "kubectl", "oc", "docker",
  "^git(\\s+-[Cc]\\s+\\S+)*\\s+(diff|log|show|stash|branch)\\b",
]
````

Everything not listed — `git status`/`commit`/`push`, `npm`, `cargo`, `pytest`, `make` — stays compressed, and the rule corpus covers that residue: `coding.B3` treats any output carrying an elision marker as a sample and reruns it raw (`RTK_DISABLED=1 <cmd>`) before counting or quoting from it. The exclusion list is honoured on every rtk from 0.47.0 to 1.0.1 (hook-tested on 0.47.0, 0.50.0 and 1.0.1); the 1.0 line adds pipelines, `rtk bypass`, and a licence split (Apache-2.0 CLI plus a BUSL-1.1 compression engine, free for production use; `rtk-oss` is Apache-only without the engine), none of which changes the config above. From 0.49.0 you may also enlarge the recall store, which fills in days at its default of 200 entries: `[retriever] mode = "sqlite"`, `max_entries = 2000`, `retention_days = 30` — not written by the installer, since older rtk versions have no sqlite store (they ignore the table). Decision trail: `docs/plan/done/rtk-accuracy-first.md`.

## Gemini / Antigravity model

Claude Code loads the core and the router automatically (harness-guaranteed `@`-imports in `~/.claude/CLAUDE.md`). Antigravity/Gemini has no such loader, so the split is: `~/.gemini/GEMINI.md` carries **only what restrains the Gemini family** (acting without an order, unrequested plan files, fabrication, long replies, a named skill left unread) and is read in addition to the shared rules, never instead of them; native rules route the corpus with descriptions generated from the `akirule` routes, and a tiny per-project `GEMINI.md` bootstrap points the agent at that project's `CLAUDE.md` as its single source of truth. The per-project bootstrap is copied into a project by hand (it is not distributed by the installer).

## What is excluded

- `ref-ECC/` — a large reference corpus, not needed for standard operation.
- API keys, model-router tokens, localhost project permissions, unrelated personal Claude settings.
- Automatic download/install logic — the update hook is strictly notify-only.
- Any skill, rule, or file you already have that isn't part of this repo's managed set — every sync (Claude Code, Antigravity, Codex CLI, Kiro CLI, Grok CLI and WorkBuddy skill directories included) touches only the paths/names akidevrule itself owns, never a blanket directory wipe. Verified in practice: `~/.grok/skills/` on this machine already held unrelated pre-existing skills (`best-of-n`, `docx`, `pptx`, …) and they were untouched by the sync.

## Why `~/.aki/akidevrule`

No sudo, user-local, easy to inspect and delete, consistent with the Aki ecosystem namespace.

## Uninstall

```bash
rm -rf ~/.aki/akidevrule
rm -rf ~/.aki/agent-council     # /akiflow session workspaces (self-prunes at 30 days anyway)
rm -rf ~/.claude/skills/{akirule,akiflow,akiauto,akithink,akihtmlreport,akihelp,akigitcommit,akilint,noyap,akiopen,akiship,aki-article-writer,akidevsync-notes}
rm -rf ~/.agents/skills/{akirule,akiflow,akiauto,akithink,akihtmlreport,akihelp,akigitcommit,akilint,noyap,akiopen,akiship,aki-article-writer,akidevsync-notes}   # Codex CLI
rm -rf ~/.kiro/skills/{akirule,akiflow,akiauto,akithink,akihtmlreport,akihelp,akigitcommit,akilint,noyap,akiopen,akiship,aki-article-writer,akidevsync-notes}     # Kiro CLI
rm -rf ~/.grok/skills/{akirule,akiflow,akiauto,akithink,akihtmlreport,akihelp,akigitcommit,akilint,noyap,akiopen,akiship,aki-article-writer,akidevsync-notes}     # Grok CLI (other, non-Aki skills already in this folder are untouched)
rm -rf ~/.workbuddy-ai/skills/{akirule,akiflow,akiauto,akithink,akihtmlreport,akihelp,akigitcommit,akilint,noyap,akiopen,akiship,aki-article-writer,akidevsync-notes}   # WorkBuddy
rm -f  ~/.claude/agents/aki-{hands,judge,conduct,challenger,maker}.md   # your own agents in that folder are untouched
rm -f  ~/.gemini/config/agents/aki-{hands,judge,challenger}/agent.md && rmdir ~/.gemini/config/agents/aki-{hands,judge,challenger} 2>/dev/null || true   # removes only rendered agent.md; preserves any *.akidevrule-backup-*-kept files and other agents
rm -f  ~/.claude/hooks/aki-update-check.mjs ~/.claude/hooks/aki_version_check.mjs ~/.claude/hooks/aki-route-guard.mjs ~/.claude/hooks/aki-compact-reread.mjs ~/.claude/hooks/aki-ask.mjs ~/.claude/hooks/aki_shell.mjs ~/.claude/hooks/aki-update-check.py ~/.claude/hooks/aki_version_check.py ~/.gemini/config/hooks/aki-route-guard.mjs ~/.gemini/config/hooks/aki-ask.mjs ~/.gemini/config/hooks/aki_shell.mjs  # also remove the "aki-route-guard" and "aki-ask" keys from ~/.gemini/config/hooks.json if present
# then delete the nine entries (two SessionStart, five PreToolUse, one UserPromptSubmit, one Stop) whose command names those hooks from hooks.SessionStart, hooks.PreToolUse, hooks.UserPromptSubmit and hooks.Stop in ~/.claude/settings.json
# Codex: delete the `>>> akidevrule managed` … `<<< akidevrule managed` block in ~/.codex/AGENTS.md (the rest is yours), and the project_doc_max_bytes line in ~/.codex/config.toml if unwanted
rm -f  ~/.codex/rules/akidevrule.rules   # Codex: a whole file the installer owns
rm -f  ~/.gemini/GEMINI.md          # restore from a *.akidevrule-backup-* if needed; GEMINI.local.md is left untouched
rm -rf ~/.gemini/config/skills/{akirule,akiflow,akiauto,akithink,akihtmlreport,akihelp,akigitcommit,akilint,noyap,akiopen,akiship,aki-article-writer,akidevsync-notes}   # Antigravity
rm -f  ~/.gemini/config/rules/akirule-*.md   # Antigravity native rules
# Antigravity: in ~/.gemini/config/skills.json, delete the `entries` item whose path ends in .aki/akidevrule/agskills
# Antigravity: in ~/.gemini/antigravity-cli/settings.json and ~/.gemini/settings.json, delete from permissions.allow the command(...) entries naming an Aki skill script, and the write_file(.../.aki/agent-council/) and read_file(.../.aki/akidevrule/) entries
# Kiro: delete the `>>> akidevrule managed` … `<<< akidevrule managed` block in ~/.kiro/settings/permissions.yaml
# Cursor: in ~/.cursor/cli-config.json, delete the Shell(...) entries in permissions.allow that name an Aki skill script
# OpenCode: in ~/.config/opencode/opencode.json (under $XDG_CONFIG_HOME if set), delete the permission.bash keys that name an Aki skill script
# other Claude profiles: repeat the ~/.claude lines for every ~/.claude* (or --claude-dir) folder the installer wrote to
# rtk, only if you answered y: remove the `# akidevrule: accuracy-first rtk` [hooks] table from rtk's config.toml (`rtk config` prints its path)
```

On **Windows** the same targets live under `%USERPROFILE%` (e.g. `%USERPROFILE%\.aki\akidevrule`, `%USERPROFILE%\.claude\skills\...`); remove owned directories with `Remove-Item -Recurse -Force`, and remove only `agent.md` inside `%USERPROFILE%\.gemini\config\agents\aki-{hands,judge,challenger}` so any `*.akidevrule-backup-*-kept` files remain intact.

`~/.claude/CLAUDE.md` is a whole file the installer writes: delete it, or restore your own from `CLAUDE.md.akidevrule-backup-*-kept`; `CLAUDE.local.md` is yours and stays. Then remove akidevrule's entries (permissions, additionalDirectories, skillOverrides, attribution, SessionStart, PreToolUse, UserPromptSubmit and Stop hooks) from `~/.claude/settings.json` if desired.

## Content for dev.akitao.com

This README is the source material for the public docs page. The page should cover: why shared Claude Code rules matter; the `RULE-*`/`METHOD-*` convention; the split between harness-embedded core rules and the signal-triggered `akirule` router; the passive/active thinking split; what gets installed where; and why Git is the source of truth.
