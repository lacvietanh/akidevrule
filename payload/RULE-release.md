# Release & Versioning Rule

<!-- Address map: release.A1-5 · release.B1-11 · release.C1-5 (⟨Aki⟩) -->

## A. Versioning core

### A1. Scope — when this applies, CHANGELOG mandatory
Every Aki project, any stack (Nuxt web — see `RULE-stack-akiNuxtCf.md` — Tauri v2, CLI, …). `CHANGELOG.md` is **mandatory from project creation**: the commit workflow and versioning discipline both anchor to it, so a repo without one is broken, not exempt — create it as the first fix. When a user-visible or dev-relevant task closes or ships, move its release artifacts with it — do not nag to commit or mint mid-iteration while work is still accumulating.

**Release vs deploy — two different events.** A *release* defines a version of the app (CHANGELOG, releases.json, GitHub Release) and applies to every project type. A *deploy* puts a web build live and is web-only — see `RULE-stack-akiNuxtCf.md` § Deploy verification. This rule owns releases only.

### A2. Versioning — semver `major.minor.patch`
- **patch** — bug fixes, internal-only changes
- **minor** — new backward-compatible features
- **major** — breaking changes
- One release = one version; bundle the session's changes under it. Bump deliberately — do not bump on every tiny edit, and do not skip a bump when something shipped.

### A3. Version string format (ABSOLUTE — never violate)
The version *attribute itself* is always bare semver, **never prefixed with `v`**: `package.json`/`Cargo.toml`/equivalent manifest `"version"` field, and every git tag, are `1.10.1` — not `v1.10.1`. This is a real bug class, not a style nit: an inconsistent prefix across tags silently breaks semver comparisons and diffing tools (`git describe`, `hasUpdate()`-style JS comparisons against a fetched tag name), and produces doubled-up UI text when display code does `` `v${version}` `` against a value that already contains `v` (rendered as `vv1.10.1`).
- **Tag priority is stack-dependent.** Distributed-artifact apps (Tauri/Desktop/CLI) already cut a tag on every release build (A5's atomic bump+tag+build) — treat tagging as standard practice there, not optional, and give it real weight. Web (continuously-deployed) apps already have CHANGELOG.md/releases.json/GitHub Release as the authoritative record, so a tag there is a lighter-weight, optional checkpoint, and inside an ordered release part of that release, not a step past it (`agent.B1`): mention it only lightly for an ordinary patch release, but actively recommend cutting one once a release bundles a major/minor bump or several substantial changes — that is exactly when a rollback/bisect anchor earns its keep.
- Tag only if the project already tags, or the user accepts a suggestion above: `git tag -l` empty and no acceptance → skip tag creation; CHANGELOG/releases.json/GitHub Release stay authoritative. Creating and pushing a tag is visible to others once pushed — propose it, never create or push one unasked ([[RULE-agent-behavior]] B3). Exception — an authorized full-release run (B8): the invocation is the acceptance, so an existing tag convention is followed mechanically (create the bare tag, no ask); an empty tag list still means skip, mentioned once. Pushing the tag stays bound to the run's push authorization.
- Create tags bare: `git tag 1.10.1`, never `git tag v1.10.1`.
- Before cutting any release, check the existing tag convention with `git tag -l | sort -V | tail -5` — if a project's history has drifted to `v`-prefixed tags partway through, treat that drift as the bug being corrected (go back to bare), not as the precedent to keep following.
- Human-facing display **may** prepend `v` at render time only — a GitHub Release title (`v{version}: …`, see below), a UI badge ("Update Available — v1.10.1"). That is a presentation concern, separate from and does not violate this rule. The forbidden thing is `v` baked into the stored/compared value itself.
- When resolving the last release's boundary commit, prefer the bare-tag form: `git rev-parse "<last-version>"`, falling back to `git rev-parse "v<last-version>"` only to read a legacy/already-existing `v`-prefixed tag — never as the form to create going forward.

### A4. Bump level — driven by content severity, not by step-count
Classify every accumulated change found in the git log:
- breaking / not backward-compatible → major
- new capability, backward-compatible → minor
- fix / internal-only → patch

**New version = the last version recorded in CHANGELOG (the Pre-bump baseline from the state table in B1) + exactly one step at the HIGHEST severity found across the full accumulation.** Do not add steps per session or per commit.

Unsure between two levels → choose the smaller, state the reason.

A jump like `1.4.2 → 2.0.0` is a correct single major step if the accumulation contains a breaking change. A jump like `1.4.2 → 1.6.0` remains invalid because it skips the minor version `1.5.0` (minor must only increment by 1).

### A5. A version is minted at the release event, never at work-completion (ABSOLUTE)

Finishing a piece of work does not earn a version number. Only shipping does — a production deploy, a published tag, a distributed build.

- **Continuously-deployed Web / Service Apps**: Between releases, the accumulation lives under `## [Unreleased]` at the top of `CHANGELOG.md` with **no version number and no manifest bump**. When the release actually happens, rename that `[Unreleased]` heading to the new version and bump the manifest once. Local version == production version at all times.
- **Distributed Artifact Apps (Tauri Desktop App, CLI Binaries, compiled packages)**:
  - Atomic bump + tag + build in the same release task is **PERMITTED** (because the version string is baked into the compiled binary artifact at build time).
  - **Mandatory Pre-Bump Guard (ABSOLUTE)**: This guards minting the **next** version — it does **not** block finishing the current one. Being at a manifest version with no tag yet is the *normal* mid-release state here: the manifest is bumped when work on the version starts, and the tag is cut only at build. The guard fires only when you would stack a **second** unshipped version on top of the first. Before advancing the manifest to a new, higher number, verify the current manifest version already has a matching tag/release build (`git tag -l "<current_manifest_version>"`). If it does not, **finish the current version (cut its tag/build) first** — do not open another version on top of an unshipped one (state: **Drifted**, see B1). Completing the current version (tag + build at its own number) is never blocked.

- **Never bump the manifest `version` field in the same task as a routine code change (Web apps)**. The bump belongs to the release task alone. A task that ends with "bumped to 0.2.0" but nothing deployed is the bug for web apps.
- **Many sessions collapse into one version, not one version per session.** Three or four rounds of local improvement on top of a `0.1.0` production release ship as `0.2.0` (or `0.1.1`, or `1.0.0` — whatever A4's severity rule gives), **never** as `0.3.4`.
- **Materiality test before minting.** A version must be worth seeing. Leave trivial or in-progress accumulation in `[Unreleased]` to ride with the next real change; never nudge a release mid-work or mint tiny 2-bullet versions.
- **Recovery when drift already happened.** Versions that were never published to production/tagged are not public, so they are **not protected by B3's "never renumber public versions"**. Squash them: collapse every unpublished version's entries into one `[Unreleased]` section, reset the manifest to the last *actually released* version, then mint one version. Only versions with a real deploy/tag/build behind them are frozen. If it is unclear whether a version ever shipped, treat it as shipped and ask the user.
- **Date = confirmed live, not drafted.** The version's date (CHANGELOG heading, `releases.json`) is the day C5's live-verification passes, never the day the entry was drafted or committed. Readers read the date as "when I got this," not "when the dev wrote the note." Same-day push makes the two dates match by default; they diverge on a late-night commit or a build that fails and gets fixed the next day — verified-live wins.

## B. Identify & audit

### B1. Identify the current version — cold-start, not session-memory

Run this check **each time a problem is closed and about to be recorded** — not once at the end of a session. It answers "does this entry go into a new version or the one already open?" Never rely on remembering a prior session: every time this step runs — 5 minutes or 5 months since the last run — it must re-derive the correct state from the repo alone.

1. Read `package.json` (or equivalent) for the recorded version.
2. Read `CHANGELOG.md` to identify the last documented version (`<last-version>`).
3. Determine the release state **before** deciding any bump. Web app: before concluding *Pre-bump* or *Mid-release*, confirm the top CHANGELOG version actually reached production (step 4b's remote check) — a manifest and CHANGELOG agreeing on a version production never received are consistent-looking drift, not Pre-bump. *Unreleased open* needs no remote check.

| State | Condition | Action |
|-------|-----------|--------|
| **Unreleased open** | `CHANGELOG.md` has an `## [Unreleased]` section on top | Normal working state (A5) — append the entry there, do NOT bump anything |
| **Pre-bump** | `package.json` == CHANGELOG top version | Nothing pending. Recording a change → open a new `## [Unreleased]`; releasing now → reconstruct the accumulation (steps 4–5) and mint exactly once |
| **Mid-release** | `package.json` > CHANGELOG top version | Already bumped, version still open — append to it, do NOT bump again |
| **Drifted** | unshipped versions sit above the last deployed/tagged version — the threshold follows A5's two shipping models. **Web / continuously-deployed: ≥1** — a single CHANGELOG version entry or manifest bump with no production deploy behind it already breaks A5's "local == production"; web has no normal one-ahead state. **Distributed-artifact (Tauri/CLI): ≥2** — one untagged version matching the manifest is the normal mid-release state (A5's Pre-Bump Guard); resolve via *Unreleased open* / *Pre-bump* above, do not block | Apply A5's recovery (squash unpublished entries back into `[Unreleased]`, reset the manifest to the last actually-released version, mint once) before doing anything else. Recovery always runs **backward**: never legitimize an orphan forward by backfilling it as a tag/GitHub Release — it was never public, so it has no history to protect (B3 shields published versions only) |
| **Mismatch** | any other disagreement | Warn the user, do not auto-fix |

4. Find the boundary commit for `<last-version>` using this sequence:
   a. The commit that wrote the CHANGELOG entry — the strongest anchor, since the entry itself marks the release boundary: `git log -1 --format=%H -S "[<last-version>]" -- CHANGELOG.md`
   b. Production baseline verification (stack-specific, strictly remote):
      - **App (Tauri/Desktop/CLI):** Check remote git tags (`git ls-remote --tags origin`) and GitHub Releases.
      - **Web (Nuxt Cloudflare / AkiNuxtCf):** Check remote GitHub state (published `app/data/releases.json` / remote GitHub tags).
   c. A release commit message — use fixed strings (`.` is a regex wildcard): `git log --fixed-strings --grep="<last-version>" -n 1 --format="%H"` (A later commit that merely *mentions* the version, e.g. "fix regression from 1.4.2", is NOT the boundary — inspect the hit before trusting it.)
   d. If no boundary is found, **do not scan the entire history**. Fall back to `git log --oneline -20`, analyze manually, and ask the user to confirm the boundary if there is any ambiguity.
5. Run `git log <boundary-commit>..HEAD --oneline` to get the complete, unbounded list of accumulated changes since the last release.
6. Fresh repo: fewer than ~5 commits, or no version recorded anywhere yet → treat the entire history as the current accumulation.

### B2. The real anti-skip invariant

A version jump is only actually wrong when there is evidence that a release boundary was already completed and left unrecorded. Concretely:
- Every git tag matching a version pattern (if tags are used) MUST have exactly one matching CHANGELOG entry.
- Every entry in `app/data/releases.json` (web stacks) MUST have exactly one matching CHANGELOG entry, and vice versa.
- CHANGELOG versions must increase monotonically with no gaps or duplicates.

If a tag or milestone exists without a matching entry, write the missing entry retroactively. Do not just warn and move on.

### B3. Audit mode — for legacy or imported projects

Run once when `CHANGELOG.md` was not produced under this rule from project inception:
1. Verify monotonic order of all versions in `CHANGELOG.md`.
2. Cross-check against all version-pattern git tags.
3. Cross-check against `app/data/releases.json` (if it exists).
4. Report mismatches and propose retroactive entries for any gaps. Never renumber or delete public versions.
5. If a gap's historical content cannot be determined (a tag exists but nobody knows what it contained), the retroactive entry must say so explicitly ("historical content unknown") — never invent or infer changes that cannot be verified.

### B4. GitHub Release — create it, do not just describe it

A pushed git tag is **not** a release: A1 lists the GitHub Release as a required artifact alongside CHANGELOG/releases.json. Stopping at `git push --tags` and reporting "released" is the exact gap this item closes — the Releases page still shows the previous version while the tag and code have moved on.

After updating CHANGELOG and the version bump, produce the GitHub Release without waiting to be asked:
- **Repo publishes GitHub Releases and `gh` is available** (`gh release list` succeeds) → create it directly: `gh release create <tag> --title "…" --notes-file <file> --latest`. An already-pushed tag is reused, not duplicated. Verify with `gh release list` that the new version now reads `Latest`.
- **Otherwise** (no `gh`, or the user will publish manually) → output the copy-ready block below instead.
- Before minting, cross-check tags against Releases (`gh release list` vs `git tag`) and offer to backfill any tag that has no matching Release, so the Releases page has no gaps.

**Title and body are B6's tiers, written once:** title `v{version}: {Headline}`, body = the Full tier. Nothing about their wording lives here.

**Compare link (GitHub-hosted repos — mandatory footer):** the notes end with `**Full Changelog**: <repo-url>/compare/<prev-tag>...<new-tag>` — or use `gh release create --generate-notes`, which inserts it automatically. The Release page renders notes only, never a diff, and the tag itself points at a single commit (usually the version-mint commit, a tiny diff) — without this line there is no one-click view of the commits accumulated since the previous release. First release with no prior tag: link `<repo-url>/commits/<new-tag>` instead.

**`--generate-notes` alone is not a substitute for Title/Body above.** It derives content from merged PRs only; a repo that commits straight to trunk (no PR history) gets a near-empty body — footer line only. Pair it with `--notes-file` for real content, or, when release creation is CI-automated rather than run interactively, have the workflow itself extract the tagged version's CHANGELOG section into the notes file — the content requirement above still applies even though no one is typing the `gh release create` command by hand.

### B5. Migration doctrine & completeness gate — a schema or infra change is not "released" until it ran

A CHANGELOG or `releases.json` entry that describes a database schema change or any other infra-dependent change (migration, remote config, env var, cron/schedule registration — see [[RULE-coding]] B3) is a claim that the change is live. That claim is only true once two things both hold, not one:

1. **The migration/infra action actually succeeded against the real target** — for a DB change, the migration ran against the production database (not just local/dev), and its own stated postconditions were checked (row counts, expected columns/tables), not assumed.
2. **The script is marked complete in the repo's own convention** — e.g. moved out of a pending location (`scripts/`) into its done location (`scripts/done/`), or whatever equivalent completion marker the project uses. A migration file still sitting in the pending location is itself the signal that step 1 has not been confirmed, regardless of what the CHANGELOG says.

Do not report a plan, task, or release/deploy as complete when a migration/infra step it depends on has not cleared **both** conditions. A written migration script plus a "Added" changelog line with the actual execution still outstanding is exactly the failure this gate exists to catch — the code shipped, the database did not, and nothing else in the release checklist would have noticed.

#### Migration doctrine — MANDATORY. No project is exempt without a written declaration in its own `CLAUDE.md`.

1. **DETECT by effect, never by location.** A migration is ANY change to the shape of persisted data: a `migrations/` script, an ORM auto-sync, a `CREATE`/`ALTER`/`DROP` of a table, column, index or constraint, a schema-version bump, a JSON state-file shape change, a re-keyed cache — **wherever it lives, including code that runs at application startup or inside a constructor.** Run the detector over the accumulation diff (boundary commit, B1.5) on EVERY release and paste its output or the word `empty` into the report: `git diff <boundary>..HEAD | grep -nEi 'ALTER +TABLE|CREATE +(UNIQUE +)?(TABLE|INDEX)|DROP +(TABLE|INDEX|COLUMN)|ADD +COLUMN|user_version|migrat|schema'`. A hit IS a migration until a written line proves otherwise. "It only auto-applies at startup" and "it is just an index" are NOT exemptions.
2. **SEPARATE migration from application.** A migration is its own artifact — versioned, ordered, idempotent, recorded — executed as its own named deploy step. Application startup VERIFIES the schema version and reports `degraded` (B11); it NEVER mutates schema. A project that embeds migration in startup code (single-process embedded database) is a declared exception in its project `CLAUDE.md`, and this gate still treats that code as a migration in full: points 1 and 3–5 apply unchanged.
3. **ORDER: expand → migrate → deploy code → contract.** Additive (expand) migrations run BEFORE the code that needs them restarts, so old code keeps running on the new schema; destructive (contract) steps ship in a LATER release, after nothing reads the old shape. Restarting new code onto an un-migrated schema is a VIOLATION.
4. **REHEARSE from the PREVIOUS state, never from empty.** A test or dry-run that starts from a fresh database exercises `CREATE`, not the migration, and proves NOTHING about an upgrade. REQUIRED evidence: the migration executed against (a) a schema generated or snapshotted from the previous release, AND (b) for any data-dependent change (unique index, `NOT NULL` backfill, type change, dedupe) a COPY of real target data. State which was run and quote its output. "The tests pass" is not evidence.
5. **POSTCONDITIONS asserted, ROLLBACK named.** After the real run, assert expected columns, indexes and row counts by query (condition 1 above), and record the backup or fix-forward path BEFORE any destructive step ([[RULE-agent-behavior]] B3). A migration with no stated rollback or fix-forward path does NOT ship.

### B6. Release copy — one user-facing text per release, three lengths, printed by default
The developer record and the user-facing copy are two channels (C1); this item owns the user-facing one for every project type, and every surface that shows a release to a person renders it: the GitHub Release (B4), `releases.json` (C2, web only), an in-app "what's new", a store listing, a post or notification the owner sends by hand or through the announce hook below. One source, three lengths, all telling one story (`biz.C4`):
- **Headline** — at most 12 words naming the one thing the user gets: the C2 highlight when there is one, else the most user-visible change. It is the GitHub Release title after `v{version}: ` (A3: the `v` is render-time only) and the `releases.json` `title`. Good: `fix production icons blank, caret, grid gap`; bad: `patch fixes`, `various improvements`, `bug fixes`.
- **Short** — the post, notification or chat message, and the only tier the announce hook sends. **Full scope coverage and minimal prose, both binding:** cover every user-visible category in Full without silently dropping items or padding words (`agent.A4`). Open with self-identifying `<project> <version> · <date>` and the Headline's plain user gain first; list remaining user-visible gains verb-first — one short line each on small releases, or grouped thematically on dense releases (>5–6 items) with the public release-page link carrying the full item-by-item list; one closing line for internal/admin work when present; end with the public release-page link (product link optional, or product link alone if no release page). Says nothing Full does not.
- **Full** — the highlight first as its own line, then every other change as one sentence each, grouped under C1's sections in C1's order, symptom first for fixes; the compare-link footer per B4 when GitHub-hosted.
Wording in every tier: benefit first, then proof (`biz.C1`); what the user can now do, never the file, route, symbol or component; no em/en dash, short sentences (`content.B2`); the audience's language per C1's table (English default, plus Vietnamese where the product is bilingual); one canonical term per concept across versions ("Release Notes", never a synonym — `content.A3`). Internal-only work is one honest line ("under-the-hood improvements…", C3), never dressed as a feature.
**Choosing the headline — a protocol with a written verdict, never a feeling.** The agent that wrote the code is the worst judge of what users gained: it ranks by effort spent, by what landed last, or by what the owner talked about most, and none of those is value. So the choice is made from the user's side, in five steps, and the reasoning is written into the run's receipt where the owner can overrule it:
1. **Candidates** — every change in the accumulation that alters what a user can do: a new tool, page, mode, format, integration, or an option inside one. `fixed` and `internal` are excluded by construction; a fix that unblocks a core flow may become the *Headline* when nothing else qualifies, but it is never a `highlight` (C2), because the highlight tier means capability gained, not capability restored.
2. **Three kill-tests per candidate, from the primary audience's seat** (`docs/biz/`, `biz.A1`; when no audience is recorded, the person the product's front page addresses). *Return:* would someone who last used the product before this version come back, or use it differently, because of this? *Tell:* can it be said in one sentence that person would repeat to a peer, with a concrete verb and no file, route, component or internal term? *Before/after:* is there something they could not do before, or could only do with a workaround? A polish, copy, layout or speed change fails the third unless it removes a workaround; an admin-only or owner-only capability fails the first; a candidate whose Tell sentence needs internal vocabulary fails the second. One failed test disqualifies.
3. **Rank survivors by reach × delta**, both estimated and labeled so: reach is how many of that audience meet it in a normal session (every session > a common task > a niche path); delta is the size of the gain (a new tool or mode > a new option inside an existing tool > a removed workaround).
4. **Cut to one.** A second only when it is independent of the first (a different job, not a sub-feature of it) and ranks close; three never — a third means the release bundled two releases (A5 materiality) or the ranking is undecided, and undecided resolves to one, not two. Zero survivors is a normal result: the Headline then names the most user-visible fix or change, and the announce verdict is judged on that.
5. **Cross-check the surfaces before writing.** The Headline, the first `changes[]` line, the `highlight` flag, the Short tier and the GitHub Release title must all point at the same thing; when the title you would naturally write names something the highlight does not, the selection is wrong, not the title. Then write the verdict into the receipt: one line per candidate — `highlight: <thing> — passes return/tell/before-after, reach every session, delta new mode` or `rejected: <thing> — fails return (admin-only)` — so a `release_lint.py` `[HILITE]` line is answered by this record and the owner can overrule a choice without re-deriving it.

**Announce verdict.** The copy ends with `Announce: yes` when the version carries a highlight or a fix the user would notice, or `Announce: no — <reason>` for an internal-only or invisible-fix accumulation: a follower who reads three "stability improvements" posts in a week stops reading the fourth, so the materiality test (A5) applies at the channel too. Channels are the project's own, read from `docs/biz/`, the project `CLAUDE.md` or an existing post history — never invented; with none recorded the verdict stands alone.
**Sending it — one user-owned hook, never a project script.** `Announce: yes` + the version verified live (B9, B11, C5 or the project's own live check) + an order that covers it (B8 push/deploy authorization, or an order naming the announcement) → run an executable `~/.aki/announce <repo-dir> <version> <file>` once, `<file>` holding the Short tier in the scratchpad (`agent.C5`), never the Full tier: the Full tier is a record for someone who opened a release page, a post lands unasked in a feed and its notification cannot be unsent, so the send is a publish-class one-way door (`agent.A3`). Run `think` at that depth over the post first and write four answers into the receipt. *Reader:* who is in the channel and which language they read, from its own post history or the project's records (unknown → the most public reader). *Feeling:* what each line makes that reader believe: frame routine fixes constructively by the reliable behavior users now get without erasing or gaslighting user-reported bugs (`ux.A6` honesty, `biz.C3` no deception); keep exploit mechanics non-disclosing on security/access hardening before users update, **except** under the **Transparency override:** for any billing error, data-loss bug, or security/privacy incident where affected users must act (verify charges, check data, rotate credentials, upgrade urgently), state the impact and required user action plainly (reworded responsibly, never silently dropped). *Reach:* every link opens for that reader, never a private repo (its GitHub Release and compare view included), an admin page or localhost. *Render:* the hook's format, plain text unless it names a parse mode, so no `**`, `#`, backticks or tables. Channel, credentials and duplicate guard live in that hook, outside every repo: a project carries no announce script, token or channel id. No hook → print only.
**Where it is produced.** Every `/akiship` run ends with this block, a deferred version included (`deferred — no copy`), and any other run that mints a version prints it in its closing report. It is reused, never rewritten: the `releases.json` entry and the GitHub Release body already are this copy, so the block quotes them rather than composing a third variant; where neither exists (CLI, desktop app without a GitHub Release) the block is the copy's only home and the owner pastes it where it goes, or the hook above sends its Short tier.

```
## Release copy — {version} ({date})
Headline: …
Short: …
Full:
…
Announce: yes | no — <reason>
```

Doc/version moves are part of the change, not an afterthought ([[RULE-docs]]).

### B7. Pre-ship gate — work finished, nothing pushed yet

The last moment a mistake is still cheap: the work is done, the tree is clean, and nothing is public. This gate **composes rules that already exist** rather than adding new ones — its value is being one entry point instead of five scattered ones. It is a **pass/fail check, not a report**: every failure is fixed before shipping, and it produces no audit doc (contrast `docs.C`, which records findings precisely because its baseline is already published).

Run in order, step 9 before step 6; each step names the rule that owns it.

**FAIL-CLOSED CONTRACT — this gate is NOT advisory, and a skipped step is a failed step.**
- Every step 0–9 MUST leave a receipt line in the run's report: `S<n> PASS | FIXED | FAIL | N/A — <evidence>`. Evidence is quoted command output, a `file:line` actually read, or an observed fact — never an adjective. `N/A` REQUIRES the cited fact that makes the step inapplicable; an `N/A` with no cited fact is scored FAIL.
- A step with NO receipt line was NOT RUN. NOT RUN means the gate FAILED. A failed gate FORBIDS commit, mint, tag, push and deploy — no exception for urgency, "hotfix", "tiny diff", or "same as the last release".
- FORBIDDEN as evidence: "should", "presumably", "probably", "looks fine", "seems", "expected to". Each is an unverified claim and is scored `unverified` under step 7, never PASS.
- **Self-interrogation is MANDATORY and REPORTED, not silent.** Before closing, answer in writing: (1) which step was cheapest to skip, and what did I actually do for it; (2) if this release broke production within the hour, which unchecked step caused it; (3) does the diff touch anything persisted, and did step 3 run against the PREVIOUS state; (4) which real data path touched by the diff (write when a write path changed) did verification exercise — not a version string or static 200. An unanswered question is a FAIL.

0. **Leftover triage** — a tree that is not uniformly finished is classified first: finished / mid-edit / abandoned / accidental (the `/akigitcommit` step-0 taxonomy, under [[RULE-agent-behavior]] B5's read-only floor). Mid-edit vs abandoned is undecidable from the tree alone — that is an escalation (B8), never a guess.
1. **Release state** — derive it cold from the repo per B1, never from session memory. `Drifted` blocks everything until A5's recovery has run.
2. **Hygiene sweep — scoped to the accumulation, never the whole repo.** On the files touched since the boundary commit (B1.5): scythe `[WRAP]`/`[YAP]` lint ([[RULE-agent-behavior]] §0), dead code / redundant guards / duplication the accumulation itself introduced (`pattern.A8`; subtract-class detectors at diff scope), and doc references in touched comments still resolving ([[RULE-docs]] B3). A repo-wide subtraction or zero-trust sweep is a separately scheduled audit, never a per-release cost — diff scope is what keeps this gate affordable at many releases per day. Unlike an audit, findings here are fixed in place: this is a gate, not a report.
3. **Migration & external-action completeness — the B5 detector runs FIRST, on EVERY release, without exception.** Paste its output (or `empty`) into the receipt. A hit obliges a written answer to each of B5 points 2–5: is it separate, is the order expand → migrate → deploy → contract, was it rehearsed from the PREVIOUS state (which one, quoted output), are postconditions and rollback stated. Startup-embedded migration code counts. Then every other change whose "done" lives outside the repo (remote config, env vars, cron registrations, cache purges) is confirmed live, and each script sits in its completion location ([[RULE-coding]] B3). A green build proves nothing about the database; a green test on an empty database proves nothing about an upgrade.
4. **Record truthfulness** — every closed problem has its `CHANGELOG.md` entry, and no entry claims something step 3 has not cleared (B2). Web stacks additionally need `releases.json` parity (C3). Shape is mechanical: `python3 ~/.claude/skills/akiflow/scripts/release_lint.py --latest .` (C4) must exit 0; a `[HILITE]` review line is answered in writing per C2, a `[SPARSE]` line by completing the bullet or defending it in one line (C1), never silently passed.
5. **Doc sync — every record surface the accumulation touched, not only `docs/`.** Enumerate, then check each against the diff: plans whose work shipped moved to `docs/plan/done/`; `arch`/`feat` docs match what is about to ship ([[RULE-docs]] B1, B3); `README.md` wherever the accumulation changed setup, commands, layout, or a documented behavior; the project's task-note file when one exists (`.akidevsync/notes.json`, edited only through the `akidevsync-notes` skill — a note whose fix is in this accumulation is marked done with the matching CHANGELOG line, an unmatched or unverified one stays open and is named in the report); and any external standards doc the project `CLAUDE.md` binds the project to, updated in place when the accumulation changed a convention that doc owns. A surface skipped because it was not in `docs/` is the same drift finding as a stale doc. Plan state and index links are mechanical: `python3 ~/.claude/skills/akiflow/scripts/plan_lint.py .` must exit 0 (`[DONE]`, `[OPEN]`, `[LINK]`, `[UNTRACKED]` fixed in place); a `[CLAIM]` review line is answered in writing — the entry claims only the ticked items.
6. **Build & test — mirror CI.** Commands are derived, never invented: the jobs `.github/workflows/*` run on push/tag take priority; a repo with no such workflow falls back to the manifest's own scripts (`npm run typecheck`/`build`/`test`, `cargo build`/`cargo test`, equivalent). Run every one of them locally, self-authorized ([[RULE-coding]] B3 — the release claim is the batch close that requires full build+test). A failure blocks the gate and is fixed in place, same as step 2. A CI step that cannot be reproduced locally (an other-OS matrix leg, a job needing secrets) is named explicitly and left to B10 to catch post-push. A repo with no build/test command at all says so plainly — that is a finding, not a silent pass. This step sits after 2–5 and 9 because those fix code and docs first, and the build must cover what is actually about to ship. The run counts only with its residue check, skips listed with reasons, and touched paths actually exercised (`test.B3`, `test.C4`, `coding.B3`); residue is a FAIL.
7. **Verification honesty** — anything only checkable at runtime is run before it is scored: each flow the accumulation touched whose risk cannot be settled statically, exercised against the app on a port of its own, or the CLI/binary/installer against a scratch HOME, the run recorded ([[RULE-coding]] B3 rung 5); a flow settled at rungs 1–4 is scored on that evidence. Only what survives rung 5 is scored `unverified`, each with the rung that failed; an `unverified` flow the accumulation touched blocks push and deploy (B8) — a `Q`, never an `N`. A flow is production-only only when no local, preview or staging run can reach it, with the missing dependency named (a production-only credential, an external system with no local binding); a flow that runs against a local binding or local database is not. Such a flow is checked by B11 right after deploy, with its rollback stated first (B5 point 5). A silent "Done" is not a gate output.
8. **Version decision** — mint or defer per A4/A5's materiality test. Do not mint a version to mark that a session ended.
9. **Access surface — every entry point the accumulation opens or changes, run before step 6 so the build covers its fixes** (`coding.C4`). From the diff, one receipt line each, or `empty`: `<route, command, job or outbound fetch> · who may call it · refused at <file:line>` — the role check inside the handler or its route-bound wrapper/extractor (`defineAdminEventHandler`, `@Roles`, Rust `AdminUser`), read there, never assumed from path-matching middleware, a folder name or a sibling. FAIL, fixed in place: a privileged entry with no handler-level check; a write open to the read role; a response carrying a secret or another user's data the caller's role does not need; a server-side fetch of a caller-supplied URL lacking `coding.C4` controls; a caller's string reaching a subprocess. **Then the whole repo, one command, on EVERY release:** list privileged handlers lacking the project's handler-level role check, wrapper, or extractor (e.g. `grep -rLE 'requireAdmin|defineAdminEventHandler' server/api/admin`) and paste output or `empty`. A refusal the code flow cannot settle (proxy, rewrite, second mount) is proven by one request without the role and one with a non-canonical path spelling (`%61` for `a`, doubled slash), both refused (`coding.B3` rung 5).

Post-push CI is B10; post-deploy functional verification is B11 (mandatory after every deploy or restart); stack deploy verification (C5, `stack.C8`) follows a green CI.

### B8. Autonomous full-release run — an explicit release order is the authorization

The B7 gate plus its surrounding ritual (fix findings → sync docs → CHANGELOG/`releases.json` → grouped commits → mint → artifacts) runs as one unattended pass ONLY inside a user turn accepted by the `/akiship` skill's activation gate — that skill is the single source of truth for activation (`pattern.A1`), never this section, its completion-intensity list, or keyword routing. Outside a valid release order, those words are ordinary vocabulary and questions are answered read-only (`agent.A3`). Nothing here weakens `agent.B3` elsewhere: a valid invocation authorizes only its enumerated steps and nothing beyond.

- **A valid `/akiship` invocation = standing authorization for every enumerated step.** Explicitly invoking the full run authorizes: fixing gate findings, CHANGELOG/`releases.json` edits, grouped commits (the akigitcommit confirm step is pre-answered — "commit luôn" semantics), the version mint per A4/A5, and tag/GitHub Release strictly per the repo's existing convention (A3, B4). Push and deploy are included only when the invocation names them **or carries a completion-intensity signal** (the same trigger set as the next bullet) — a plain `/akiship` with no intensity marker stays local-only; deploy still additionally requires the stack to auto-deploy on push (owned by the stack rule, not this contract).
- **Completion-intensity never unlocks push or deploy past a B7 step 7 `unverified` touched flow:** the run finishes local-only and reports that flow as a `Q` — not a mid-run stop, and not waived by any phrasing.
- **Front-load the asks.** Derive B1 state and run B7 step 0 first; every escalation found is reported once, as one batch, and the run stops there. A clean front check means the run completes with zero mid-run questions — an automation that stalls on a question halfway through has failed this rule.
- **Escalation floor (canonical — `/akiship` references this list, never restates it, `pattern.A1`) — stop only for:** (1) public-history ambiguity — cannot determine whether a version actually shipped, or a `Mismatch`/`Drifted` state whose recovery would rewrite published versions (A5, B1); (2) work the tree cannot classify — mid-edit vs abandoned (B7 step 0); (3) contradiction with documented design, or scope beyond what the invocation named ([[RULE-agent-behavior]] B3).
- **Completion-intensity phrasing collapses condition (2) and unlocks push/deploy/GitHub-Release, never conditions (1) or (3).** The canonical definition — every other file (the `/akiship` skill, `README.md`) points here (`pattern.A1`): wording in any language that insists the run finish everything, end to end — read **only inside a valid invocation**, where it modifies a run already authorized to start and never creates that authorization, does two things: resolves B7 step 0's mid-edit-vs-abandoned ambiguity toward **mid-edit by default** (finish and integrate the leftover instead of stopping to ask), and satisfies the previous bullet's push/deploy naming requirement, so the run pushes commits and tags, creates the GitHub Release, and runs post-push CI watch (B10) and deploy verification (C5) without a separate mid-run confirmation. Conditions (1) and (3) gate on irreversibility (a published-version rewrite) and correctness (a documented-design contradiction), not on effort, so no phrasing intensity waives them — a "nghiêm trọng"/major-contradiction hit still stops the run.
- **A question the repo already answers is a violation.** Anything determined by the repo, its docs, these rules, or the invocation itself — bump level (A4), tag or no tag (existing convention), changelog channel and tone (C1) — is self-answered, never asked — and every remaining candidate question runs through `agent.A3`'s kill-tests first.
- **A criterion stated in the owner's own words — what "complete" must include, which leftovers count as debt versus future plan — is resolved, not escalated by default.** Derive the default from the anchor wording plus the repo's own records (plans, task notes, CHANGELOG), decide, and list each such call in the report's `agent.A3` decision block (`Decided: X · because Y · rejected Z (why) · reopen if W`) so the owner can overrule after the fact. Ask mid-run only when the competing readings would produce different irreversible artifacts (a published tag, a minted version, a registry publish) — `agent.A3`'s escalation, not a default reflex on ambiguous wording.

### B9. Registry-published package (npm, crates.io, PyPI, …) — the registry version is the release

A package installed from a registry is a distributed artifact (A5): users get what the registry serves, so a tag plus GitHub Release with no registry version leaves `npx`/`pip install` on the old one. Released = tag + GitHub Release + `npm view <pkg>@<version> version` (or the registry's equivalent) returning the new version (`coding.B3`).
- **The publish mechanism is derived, never designed.** Read the existing convention first: project `CLAUDE.md`, `.github/workflows/`, and sibling packages the same account already publishes (`npm access list packages`) — a working sibling is the template (`coding.B3` rung 2). A CI publish job with a registry token adds a secret and automation: `agent.B3` territory, never the default.
- **Account facts are probed, not inferred** (`coding.B3` rung 5): `npm whoami` (session), `npm org ls <scope>` (scope ownership — a 404 on the package name means the name is unpublished, never that the scope is unowned), `npm profile get` (2FA mode).
- **2FA `auth-and-writes` makes `npm publish` the run's single hand-off** (rung 6: the OTP is human-held). Everything else is agent work — push, tag, GitHub Release, tarball verification — so the owner receives one command and the `npm view` check that proves it landed, never a list of prerequisites.
- **A published version number is burned forever** (`npm unpublish` is time-limited and a number is never reusable), so verify the tarball before publishing: `npm pack --dry-run` against the `files` allowlist, manifest version == CHANGELOG top == tag (A3), and the `bin` executed from the packed tarball installed in the scratchpad. A `bin` that writes to `$HOME` takes the override on its own command — `printf y | HOME="$SANDBOX" bin`, never `HOME="$SANDBOX" printf y | bin`, which scopes the variable to `printf` and runs against the real home.

### B10. Post-push CI — pushed is not passed

After any push or tag push, in any flow (not only `/akiship`): `gh run list --commit <sha>` (plus the tag's own runs), then `gh run watch <id> --exit-status` for each triggered run. The change is not Done until every triggered workflow is green.
- **Red** → `gh run view <id> --log-failed`, fix forward with a new commit, re-push, re-watch — never rewrite published history.
- A GitHub Release that CI creates (B4) is confirmed with `gh release view <tag>`.
- No workflows exist in the repo → say so; there is nothing to watch.

### B11. Post-deploy verification — a version string proves the code, never the function

After ANY deploy or restart, in any flow (not only `/akiship`), verify FUNCTION, not identity.
- Exercise the real data paths the release touched under real user auth — a write when a write path changed (upload, submit, payment, auth), not only a read — asserting success AND a non-trivial payload. Any live write that spends paid credits or triggers irreversible non-DB/external side effects (customer emails/notifications, live third-party webhooks, public channel/Telegram broadcasts, immutable audit or billing ledgers) is an `agent.B3` `Q` unless routed to a verified sandbox/test target or dedicated test recipient; any reversible test record created is removed after. `/version`, `/health`, or a static 200 proves identity only, never function.
- A health endpoint returning a constant `ok` regardless of subsystem state is a FALSE INSTRUMENT. It MUST derive its status from the real state of every required subsystem (`degraded` plus the subsystem names when one failed to open), and until it does, a gate that trusts it scores the verification `unverified`, never PASS. Degraded runtime state MUST be visible — health, a log line carrying the underlying error text, or the UI — and never swallowed by a bare `catch`. A component whose failure must not take the service down degrades VISIBLY; it is never silent and never fatal to unrelated work.
- Failure → stop and report the exact failing path, error output, and blast radius immediately — `"The process is up"` is not Done. Execute an already-authorized non-destructive mitigation (e.g. a pre-approved fix-forward commit/redeploy, or B5 point 5's documented reversible path on a migration release) only within the active order's authorization; any destructive rollback, data restore, or unapproved production revert is an `agent.B3` `Q` escalated to the owner first.

## C. ⟨Aki⟩ Web release artifacts

### C1. Two separate channels — do not merge them
| File | Audience | Language | Tone |
|------|----------|----------|------|
| `CHANGELOG.md` | developer / technical | English only | Precise, may name files/symbols. Keep a Changelog shape, closed and ordered — see below |
| `app/data/releases.json` | public / end user | Bilingual EN + VI if the site is multilingual (default EN); EN-only if single-language | Popular, user-friendly, benefit-first. No jargon, no file paths |

The changelog explains *what changed and why* for maintainers; the release note tells users *what they get* — write them separately, never pasted across. **Per-bullet CHANGELOG contract:** each bullet states who or which scenario it affects, the observed before→after behavior, and why this shape was chosen (plus tradeoff/rejected alternative when material); file/symbol names are evidence, never the bullet's body; bare file lists and vague entries (`misc fixes`, `cleanup`, `updated docs`) are incomplete.

**CHANGELOG shape — one canonical form, mechanically checked (`release_lint.py`, C4).** Version heading `## [x.y.z] - YYYY-MM-DD` (`## [Unreleased]` while open), sections `### <Name>` at exactly one level below, each at most once per version, in this fixed order and from this closed vocabulary: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`. Sections that ship nothing are omitted, never left empty. There is no `Internal`, `Docs`, `Notes`, `Verified`, `Refactored` or any other heading: internal, tooling and docs work is `Changed`; a verification or caveat is a clause on the bullet it qualifies; a decision's reasoning lives in the bullet or in `docs/research/`. The order is the standard's, not importance-ranked: an order chosen per release is unobservable across releases and drifts the moment two people, or two sessions, write entries.

`releases.json` exists **only where a public web page renders it** (the Nuxt stack's release-notes page). Tauri, CLI, and other non-web projects keep `CHANGELOG.md` only — a release-notes file nothing renders is dead data; do not create one. Where `releases.json` does not exist, every rule below that mentions it simply does not apply.

### C2. releases.json schema
- Single-language site: `{ version, date, title, changes: [{ type, text }] }`
- Multilingual site: localize the human text — `title: { en, vi }`, `changes: [{ type, text: { en, vi } }]`. Keep `version`, `date`, `type` locale-neutral. Default/fallback language is English.
- `type` is one of `new` | `improved` | `fixed` | `internal` (stable badge keys).
- `highlight: true` (optional, locale-neutral) marks the capability gained selected by `B6`'s headline protocol (per-candidate verdicts recorded in the receipt). It is a tier, never a filter: every change still ships as a line (`C3`), while the highlighted item renders as a lead card. Shape: placed **first** in `changes[]`; at most one (two only when `B6` step 4 allows it); never on `fixed` or `internal`; zero when no candidate survives. `title` is `B6`'s Headline tier and must name the same thing (`biz.C4`), written benefit-first with concrete mechanism as proof (`biz.C1`, `content.B2`). Mechanical review: `release_lint.py` emits `[HILITE]` when a version has a `new` item and no highlight — answered in the receipt per `B6` step 5, never silently passed.

### C3. No version gaps, and no content gaps, in releases.json
Every version that appears in `CHANGELOG.md` MUST also appear in `releases.json` (no missing version), and every `Added`/`Changed`/`Fixed`/`Removed` section in that version's CHANGELOG entry must be represented by at least one `changes[]` line in `releases.json` (no missing content). That line is the floor for a section, never the target: the entry is B6's Full tier, so every user-visible change is its own sentence, and only internal or admin-only work merges into one honest line per kind — skipping a version, or silently dropping a whole category of its work, because it reads as "internal" or "technical" is not allowed. This page is the one place both a human visitor and a crawling/LLM bot judge whether the product is actively maintained; a version that reads as empty is worse than one that reads as unglamorous.

**A version whose work is entirely internal (scripts, refactors, build tooling, admin-only changes) still gets an entry — tagged `"type": "internal"`, never disguised as `improved`/`fixed`.** Correcting existing entries follows this same rule (`release.B3` "never renumber or delete" protects *versions*, not a wrong `type` field within one). Keep the wording honest and generic — describe the capability gained, never a file, table, or route name:
- `"type": "internal"` — "Under-the-hood improvements for stability and performance, no visible change for users"
- `"type": "internal"` — "Build and SEO tooling updates (no visible change for users)"
- `"type": "fixed"` stays for a fix a user would actually notice (URL or display fixes); once the fix is invisible to the user (an internal build warning, an admin-only tool), it is `"type": "internal"` too, not `"fixed"`.
- A CHANGELOG `Removed` section has no badge of its own: `"type": "improved"` when the user notices the removal (a retired page, a dropped option), `"type": "internal"` when they cannot.

Never leave a gap like `1.0.5 → 1.0.7` or `0.1.0 → 0.1.3` in releases.json. A one-line entry is better than a missing version.

### C4. Sync check — required before closing a task
After editing `CHANGELOG.md` or `releases.json`, run from the project root:

```
python3 ~/.claude/skills/akiflow/scripts/release_lint.py --latest .
```

Exit 0 is the pass. Verdict tags (exit 1) — `[ORDER]`, `[SECTION]`, `[LEVEL]` (C1 shape), `[VERSION]` (`v`-prefixed version in `CHANGELOG.md` or `releases.json`, A3), `[PARITY]` (a version in one surface and not the other, C3), `[TYPE]` (a badge key outside C2), and `[HILITE]` for C2 shape breaches (>2 highlights, not first in `changes[]`, or on `fixed`/`internal`) — are fixed before the task closes. Review lines (exit 0) — `[HILITE]` when a version has a `new` change with no highlight (C2) and `[SPARSE]` for a bullet with fewer than twelve words outside code spans (C1) — are answered or completed in the receipt, never silently passed. Without `--latest` the script sweeps every version — that is an audit run (`agent.B5`), never a per-task cost; historical entries are corrected only when a task already touches them, never as a backfill sweep.

### C5. Live production verification
Never trust a deployment CLI's success status alone. A web deploy is only verified when the live production URL explicitly returns the new version data.
Wait ~3 minutes after a successful push/build, then fetch the rendered `/releases/` page and grep the version string — do NOT assume a `releases.json` static endpoint exists (it usually doesn't; `releases.json` is typically bundled into client JS, not served at a public path). The version-number CSS class differs per site (`rl-version`, `release-version`, or none at all), so match the semver text itself, not the class:

```
curl -s https://<production-domain>/releases/ | grep -oE 'v[0-9]+\.[0-9]+\.[0-9]+' | head -1
```

Confirm the printed version matches what was just released. Works regardless of markup since every site renders the version as literal `v{{version}}` text.
