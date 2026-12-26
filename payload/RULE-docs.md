# Core Docs Rules

<!-- Address map: docs.A1-7 · docs.B1-3 · docs.C1-4 -->

## Goals
Docs should be readable for both humans and LLMs.

## A. Index & Structure

### A1. Index
- `docs/index.md` is the master index
- Update it when docs or code changes affect discoverability
- Index entries should be short and descriptive

### A2. Topic folders
Use these short, stable topic folders:

- `docs/biz/` — business backbone: identity, USP, positioning, monetization (MANDATORY for any project with a business dimension)
- `docs/feat/` — features, systems, behaviors
- `docs/arch/` — architecture, structure, technical design
- `docs/plan/` — plans and execution notes
- `docs/ref/` — stable lookups: commands, paths and setup steps, verified by running them; `ref/fact-*.md` holds claims about the outside world, verified by evidence (A6)
- `docs/research/` — exploratory, comparative, or time-bound findings

Do not create new top-level doc topics unless the existing set clearly fails.

`biz/`, `feat/`, and `arch/` hold only current/target state — never accumulate history or superseded reasoning (`research/` is where that lives, see B2). Threshold: a rationale that fits in one sentence may stay inline (e.g. `(chose D1 over Postgres — serverless-native, no extra infra)`); a rationale that needs its own strategy, comparison, or verification to be trustworthy belongs in `research/` instead, with the doc here holding only the conclusion and a link.

Filenames across all `docs/*` never lead with a date — the content-identifying name comes first: concise, precise, and unique to that file's own content (short preferred). Dates live in the doc's own header stamp (A4), not the filename. A compact date suffix (abbreviated month + day, no year, no separator — e.g. `jun24`, `jul27`) may be appended at the very end as a lightweight, optional disambiguator (existing example: `docs/plan/done/improve-jun24.md`) — separate from the domain-specific supersede-chain naming already defined for `plan/` (B1, version-increment) and `research/` (B2, ADR-style numeric suffix).

### A3. Business backbone — `docs/biz/`
- For any project with a business dimension, `docs/biz/` is REQUIRED and is the spine.
- All `arch/`, `feat/`, and `plan/` docs that touch product direction or money must reference it.
- When code intent and a `biz/` doc disagree, the `biz/` doc wins — reconcile or escalate.
- `biz/` holds decisions, not facts: it wins because the owner chose it, never because a source proved it. A market fact the decision rests on (a competitor's price, a platform limit) belongs in `ref/fact-*` with its evidence (A6), and the `biz/` doc cites it.

### A4. Anchor stamp — `updated <time> <version>` on every `arch|biz|feat` doc and every `ref/fact-*`

`arch/`, `biz/` and `feat/` hold current state and are the SSoT other docs and code are written against, so a reader cannot tell a still-true doc from a silently rotted one without knowing when it was last confirmed. These three folders carry a stamp, and so does every `ref/fact-*` doc (A6): a fact is confirmed by reading a source on a date, and the outside world moves without touching this repo. `plan/`, `research/` and the rest of `ref/` do not — the first two are event records whose own schema already dates them (B1, B2), and a command lookup is verified by running it, not by a date.

**Placement** — first line of the file's own header block: immediately under the H1 for a plain Markdown doc, or as a `updated:` key in the frontmatter/description field where the file already has one. One stamp per file, never per section.

```markdown
# Rule delivery architecture

> updated 2026-08-12 · v2.1.0
```

**`<time>`** is `YYYY-MM-DD`, the date of this edit. **`<version>`** is the project version the doc's content was confirmed against — the last **released** version at edit time, read from `CHANGELOG.md` (`release.A`), never an `[Unreleased]` buffer and never a number invented for the doc. A project with no version scheme stamps the short commit hash instead.

**Every content update rewrites the stamp, in the same edit.** A stamp older than the change under it is worse than no stamp: it certifies as verified something nobody checked. Pure-cosmetic edits (typo, link fix, reflow) leave it alone — the stamp records when the *content* was last true, not when bytes last moved.

The stamp is what makes drift mechanically visible: a `docs/arch/` file stamped three releases back is a drift-audit lead (C3) before anyone reads a line of it.

### A5. The auto-loaded instruction file — `CLAUDE.md` / `AGENTS.md` / `GEMINI.md`

The harness prepends this file to every request, so every line in it is paid on every turn and read under every task, related or not. It is the most expensive doc in the project and carries the highest bar: `agent.A4`'s deletion test with a reach condition on top. A line stays only if it passes all five, and the whole file is re-run through them on every edit:
1. **Harm** — absent from every request, name the concrete mistake the agent makes. No nameable mistake, no line.
2. **Reach** — it governs the majority of requests in this project. A line that matters to one domain belongs in the doc that domain's route loads (`feat/`, `arch/`, `biz/`, a project rule file), not here.
3. **Not derivable** — it cannot be read from the code, the manifest (`package.json`, `Cargo.toml`), or a doc the router already loads for that task.
4. **Not a restatement** — a shared-corpus rule is pointed at by address (`coding.B3`), never copied; a copy drifts and doubles the cost. What is cut because a rule or doc holds it leaves that file's name, once, beside the work that needs it (`RULE-stack-tauri.md`: any `.vue` or `.rs` change), whatever item 3 says: never count on the file loading by itself.
5. **Facts and limits, not behavior** — the file binds the project's facts (stack, reference implementation, test and compile command, ship platform, hard limits) and stricter constraints; behavior rules live in the corpus (`agent.B6` Precedence). Those bindings are the router's standing signal for every task in the project.

A line that asks or reminds — here, in a skill, in a checklist — is a gate, a point-and-call or nothing by `proportion.B3`.

One file is the source: a per-project `GEMINI.md` or `AGENTS.md` is a bootstrap that points at `CLAUDE.md`, never a second copy.

### A6. Fact docs — `docs/ref/fact-*.md`

Three claim classes, three authorities, never interchangeable: a **biz** claim is decided by the owner and wins by decision (A3); a **decision** is reached by research and holds by its recorded reasoning (B2); a **fact** is a claim about the outside world — a vendor's behavior, a limit, a price, what a standard specifies, what an artifact of a given version contains — and holds only by evidence. A fact nobody can trace is an unverified claim: it lives in `research/` marked as such, never in `ref/fact-*`.

- **Every fact carries its own trail, on the claim, not only on the file**: the source — an official page with the date it was read, or a named artifact pinned by version with the path inside it — and the research doc and section that verified it (`research/<doc>.md § R3`). A fact with a source but no research origin was asserted, not verified.
- **Current state only; history lives in research.** The fact doc is the distilled answer (B2 Action). Every change lands through a research event — an `## Amendments` entry when the finding stands, a successor doc when it changes — and the fact doc is updated in the same edit with its stamp rewritten (A4). A fact doc edited with no research event behind it is a **Wrong** finding (C3).
- **A fact earns its row when a second consumer needs to cite it** — a rule, another doc, an audit (`content.C2`'s fact-check reads here before the product's repo or live page). A one-off finding stays in the research doc that produced it.
- **The filename declares the class**: `fact-<subject>.md`. The rest of `ref/` stays commands and setup, verified by running.

### A7. Addresses — cite units, never line numbers
- **Cite headings or symbols:** durable references to repo units cite `path § Heading` (docs) or `path › symbol` (code module, type, or function), never line numbers (`file:123`, `#L123`). This ban exempts ephemeral chat findings, raw logs, git diffs, and immutable event records (`CHANGELOG.md`, `docs/research/`, `docs/plan/done/`).
- **Link out, search inbound:** write a cross-reference only where flow splits or depends on another unit; discover callers and referrers by search at edit time (`coding.B2`), never via hand-maintained back-link lists (exception: `docs/ref/fact-*.md` two-way origin trails, `A6`).
- **One-line contract header:** open each referenced section with its scope or contract so reading the whole unit (`agent.A2`) suffices for non-rule files; split a unit truncated by a default whole-unit read.
- **Cited headings are identifiers:** keep them stable, assign short fixed codes (`§ R3`, `### A7.`) to multi-cited units, and rename or remove only with the reference sweep (`coding.B2`).

## B. Lifecycle & Sync

### B1. Plan lifecycle & Filename Rules
- Active plans live in `docs/plan/` (or `plan/`)
- Completed plans move to `docs/plan/done/`
- Use `done`, not `archived`, for completed plans
- A plan item closed without being done is `- [-]` with its reason on the line; a plan whose boxes are all closed (`[x]` or `[-]`) is in `done/`, and a plan in `done/` holds no `- [ ]` — checked by `plan_lint.py` (release.B7 step 5)
- **One item, one box, in one plan.** Another plan that needs the item links to it, never copies the box (`pattern.A1`): a copied box gets ticked in one plan and stays open in the other.
- **A box is work that can be done now.** A measurement that waits on time or traffic ("after 14 days compare the rate") is a reopen trigger written beside the decision, never a box and never a plan's closing condition.
- **A decided design ships whole with its plan — no fake closure by silent deferral.** Never silently cut or offload committed scope of an active plan into a successor plan just to close the current plan falsely (if scope genuinely shrinks, agree on the cut and mark dropped boxes `- [-]` with reason). Deliberate multi-phase plans (`v2-*`, Phase A / Phase B, expand → contract migrations per `release.B5`, or probe-gated follow-up phases) ARE permitted when each phase is designed up front with an independent shippable value boundary and explicit closing criteria — never a half-working slice of one indivisible design.
- **Filenames**: see A2 for the repo-wide no-leading-date rule and optional compact date suffix. Multi-phase plans that meet the independent-boundary rule above use version-increment naming (e.g. `v2-feature-name.md` or `v1.1-update.md`).
- **When to create a plan (`docs/plan/`)**: create a plan doc only for multi-step, cross-session, or architectural/one-way-door work (`think.A1`, `docs.C1` threshold) — or when explicitly ordered by the owner (`agent.B6`). Never create a plan doc for routine single-session or two-way-door code changes.

### B2. Research doc structure (`docs/research/`)

A research doc is an **event record** — the reasoning as it stood when written (the current-state vs. history split is defined in A2). Frozen is the default, not a wall: most corrections land **in place** here, and the discriminator is one mechanical read of the **Decision** field — if applying the fix would change Decision, write a successor doc; if not, edit in place (amendment or cosmetic). Refusing to touch a research doc, or spawning a new doc for a fix the Decision survives, is the failure this rule exists to prevent — it inflates the tree and buries the correction. What is actually frozen is narrow: a **claim, number, or verification status that the Decision still rests on** — never rewrite that in place, because the record of what was believed is the doc's whole value; append an amendment instead. Correction classes:
- **Cosmetic** (typo, broken link, a path after a rename) — edit in place, no marker.
- **Erratum on a claim** — a fact turned out wrong, a number was re-measured, an unverified claim was later verified or contradicted, but the **Decision** field still stands: append a dated entry to a closing `## Amendments` section (`- 2026-08-02 · § R9: verified on kiro-cli 2.16.0; the row above was written unverified`), naming the section it corrects and stating only the corrected fact (no story of finding it — `agent.C2`), and add `Status: amended <date>` under the H1 so a reader is warned before reaching the stale claim. The original text stays.
- **Decision changes** — applying the correction would alter the Decision field: create a **new** research doc and add `Status: superseded by <path>` at the top of the old one. Name the chain with a sequential numeric suffix, ADR-style: `db-engine-choice.md` → `db-engine-choice-2.md` → `db-engine-choice-3.md`, each `superseded by` pointing only at its immediate successor so the chain can be walked backward.
- **Decision-field links and cross-references** — an Action link to where the result landed, a new cross-ref: edit in place; those fields describe where the event's consequences live, not the event.

Anything outside research that links to a chain (`arch/feat/biz`) points at the latest number and gets updated each time the chain grows — that edit is allowed because those docs hold current state, not history.

Required fields, in order:
1. **Start time** — when the research began
2. **Initial purpose** — the question/goal, plus the context/constraints at the time (needed later to judge whether the research still holds)
3. **Strategy** — the approach taken
4. **Checklist** — the steps executed
5. **Result** — the finding/conclusion itself, plus:
   - **Verification** — the evidence/method that hardens the result (data, test, cross-check against another case). If not verified, say so explicitly — silence reads as certainty when it isn't.
   - **Corroborating links** — links to the evidence/cases the result rests on or conflicts with (not just a verified/unverified flag)
6. **Decision** — the resolution reached, one of:
   - **Action** — link to the artifact(s) where it materialized (`arch/`, `plan/`, `feat/`, `biz/`, `ref/`, or code/commit); 0 or many. Landing in `ref/` always means a **new** clean lookup doc, never the research doc itself relocated or rewritten into ref format — `ref/` is a distilled answer, research is the narrative trail behind it. A fact lands in `ref/fact-*` (A6) with this doc's section named on the claim, so the trail runs both ways.
   - **No action** — state why explicitly, so it reads as a deliberate stop, not an abandoned doc
   - **Follow-up research** — link to the new research doc opened by this result
   - **Rejected/closed** — an option eliminated with no replacement; no link needed
   - **Cross-references** — list any other existing docs affected by this decision, beyond the artifact(s) it materialized into

### B3. Documentation behavior
- Docs are dense by default (domain application of `agent.A4`): conclusion first, then structure (tables/bullets), prose last, deletion test per sentence — narrative filler and restatement make a doc worse for both humans and LLMs. Length follows content: never pad to look thorough, never cut load-bearing detail to look short.
- Keep docs synchronized with code. Code does not auto-generate docs unless complex/requested; when editing code derived from `feat|arch` docs, proactively sync the doc or comment the reference path.
- Comments should not restate what a doc already explains in detail — when the rationale/behavior is complex, or a doc already covers it precisely, comment a unit reference (`path § Heading`, `A7` — never a line number) instead of duplicating the explanation inline. Keeps the doc as the single source of truth and stops the comment from silently drifting out of sync with it.
- Prefer one clear canonical doc over multiple overlapping docs
- Use Markdown
- Prefer Mermaid when the subject is complex enough that plain text is harder to follow — flows, architecture, state transitions, or pipelines
- README should stay focused on setup and entry-level usage unless the project explicitly wants more

## C. Drift audit

B3 is a **process** rule — sync the docs while the code changes. This group is the **verification** rule — check afterwards whether that sync actually held. Every discipline decays, and a topology that mandates plan lifecycles, supersede chains, and a master index needs a way to prove it was followed. Sibling audits own their own domains and must not be restated here: `release.B` (version/CHANGELOG state), `ui.C` (class and token drift), `METHOD-audit-flow.md` (flow and state drift). This group owns **docs-vs-reality** only.

### C1. When it runs — and when it does not

The discriminator is not how big the audit is. It is whether the baseline is stable and whether the findings outlive the session.

- **Runs here** — the tree is clean and the last release is published: the "open the repo after a release, audit before starting the next version" moment. The baseline is stable, so a recorded snapshot stays true.
- **Not here, unstable baseline** — a long half-finished working tree (some committed, some not, some mid-edit). That needs triage of the tree state, not a docs snapshot, and belongs to the commit workflow (`/akigitcommit` step 0). A "state of the tree today" record is false tomorrow and would fill the `research/` chain with expired findings.
- **Not here, pre-ship gate** — work finished but not yet pushed, deployed, or released. That is a pass/fail gate whose findings must be *fixed* before shipping rather than filed for posterity: `release.B7`.
- **Below threshold** — a spot-check of one doc, or anything answerable inline, produces no doc at all. Two docs per question is the failure mode this threshold exists to prevent. The bar for the C2 output is a fan-out across two or more domains, or findings that cannot all be fixed in the current session.

### C2. Output contract — a research doc paired with a plan doc

An audit that qualifies under C1 produces **both**, never only one:

1. **The finding record** — a `docs/research/` doc on the B2 schema, which already fits an audit exactly. *Start time* = when the audit ran · *Initial purpose* = the scope audited plus the version/commit it ran against, since that context is what lets a later reader judge whether the findings still hold · *Strategy* = which domains and lenses · *Checklist* = the steps executed · *Result + Verification* = the findings, with anything only checkable at runtime marked "unverified" per `coding.B3` · *Decision → Action* = a link to the plan doc below.
2. **The execution doc** — a `docs/plan/` doc per B1 that sequences the fixes and links back to the research doc.

What makes the pair trustworthy:
- **Name by what was audited — never version-first or date-first** (A2): `audit-ui-jul27.md`, `audit-docs-drift-jul27.md`. The version audited belongs in the *Initial purpose* field, not the filename: a version in the name reads ambiguously against B2's supersede-chain suffix (`audit-ui-2.md` is the second audit; `audit-1.4.2.md` would look like one).
- **Re-auditing later opens a new doc in the chain** (B2) and never edits the old audit's body. An audit is an event record, not a living document.
- **A finding deliberately left unscheduled must be recorded as B2's "No action" with its reason.** Silence makes a deliberate deferral indistinguishable from an oversight, and low-severity findings are exactly what a plan doc otherwise swallows.

### C3. What to compare

Walk the topology, checking each doc against what is actually true now:
- `docs/index.md` — every entry resolves, and nothing that exists is missing from it (A1)
- `docs/plan/` — an active plan whose work already shipped belongs in `done/` (B1); an active plan nobody is executing is either dead or unstarted and must be labeled as one, not left ambiguous
- `docs/arch/` — module boundaries, data shapes, and diagrams still match the actual tree
- `docs/feat/` — the described behavior still matches what the code does
- `docs/biz/` — where code intent contradicts it, A3 decides: the `biz/` doc wins until it is explicitly changed
- `docs/research/` — a conclusion whose recorded context no longer holds needs a successor doc plus a `Status: superseded by` line; a claim corrected while the Decision stands needs an `## Amendments` entry plus a `Status: amended` notice; a body rewritten in place with neither is a **Wrong** finding (B2)
- `docs/ref/` — commands, paths, and setup steps still run; in `ref/fact-*`, every source still resolves and still says what the claim says, every pinned artifact version is still the one in use, and every claim's research origin exists — a claim changed with no research event behind it is **Wrong** (A6)
- Doc references inside code comments (B3) still point at a heading that exists
- **The inverse walk — code → docs:** a complex feature or subsystem shipped with no corresponding `feat/`/`arch/` doc is an **Incomplete** finding (C4). The audit checks both directions, never only whether existing docs still hold

### C4. Severity — drift is not one thing

- **Wrong** — the doc states something a reader would act on and be harmed by: a stale command that destroys data, an architecture diagram that routes work to the wrong module. Fix before anything else; a wrong doc is worse than no doc.
- **Stale** — accurate when written, since superseded. Goes into the plan doc.
- **Incomplete** — nothing false, something missing.
- **Cosmetic** — index ordering, a broken relative link.

Report the count per level. Never compress "wrong" and "cosmetic" into one number — an audit that reports "14 drift issues" hides whether the docs are currently dangerous.

Audits are read-only by construction: `agent.B5`.
