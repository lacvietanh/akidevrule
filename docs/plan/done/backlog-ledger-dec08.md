# Backlog ledger for the December rule round: every pending item, its home and its set

Status: closed 2026-12-16, see the last ticks; before that: active 2026-12-08 — a map, never a second backlog. An item keeps one box in one home (its plan or its note); this doc links to that home and holds a `- [ ]` only for an item recorded on no surface `akiopen` reads. Placements were decided under the owner's message of 2026-12-09; the owner may move one. Source: a read-only sweep on 2026-12-08 of the pending notes, the nine other active plans, `docs/index.md`, CHANGELOG `[Unreleased]`, `REPORT.html`, two session files, the 2026-11-21 council room and four deep-think lane files — 229 rows, 58 of them duplicates folded into the rows below.

Owner, verbatim (2026-12-08): "trước khi đi vào sửa, tôi cần chắc chắn ta gom được tất cả các tình hình vào đã, những /akiopen mới, tham chiếu, report,... phải chuẩn hóa tình hình rồi mới làm tiếp, để \"đảm bảo không bỏ sót một /akiopen nào sau khi chỉnh sửa đợt lớn này\"" · "ta sẽ đi qua lần lượt theo nhóm các bộ skill".

## How to use it

- Work goes set by set. Opening a set: read its rows here, then the homes they point to.
- Closing an item: tick or close it in its home, then delete its row here. A row with no home loses its box here.
- A condition that would reopen a closed question is listed under Reopen triggers, never as a box: a box that waits on a measurement is not work (note task-1795437213112, law 3).
- This doc moves to `done/` when every set is closed.

## Sets

| Set | Covers |
|---|---|
| 1 Core conduct | `payload/RULE-agent-behavior.md` except A5; the `agent.B7` quote table in `claude/CLAUDE.md` |
| 2 Thinking and methods | `payload/METHOD-deep-think.md`, `skills/akithink`, the audit and sizing METHODs |
| 3 Reply shape | `skills/noyap`, the report shape of `agent.A4` |
| 4 Router, delivery, compaction | `skills/akirule`, `claude/hooks/`, `payload/route-map.json`, delivery in `install.mjs`, `docs/arch/rule-delivery-architecture.md` |
| 5 Delegation and councils | `agent.A5`, `skills/akiflow`, `harness-facts.md`, `claude/agents/` |
| 6 Release, plans, session opening | `payload/RULE-release.md`, `skills/akiship`, `skills/akiopen`, `plan_lint.py`, `release_lint.py`, `docs.B1` |
| 7 Antigravity | `payload/GEMINI.md`, the Antigravity rendering and byte cap in `install.mjs`, agy hooks |
| 8 Domain rules | coding, pattern, test, ui, ux, content, biz, stack rules; `skills/aki-article-writer` |
| 9 Outside this repo | external desktop app, downstream MCP server, the owner's machine-local files, `~/.aki/tg/` |
| M Measurement | the remeasure that tells delivery faults from compliance faults |

A core-file line whose subject belongs to another set (delegation in A5, paid test runs in B3) is designed with that set. The core file has one byte budget for all sets: 23,381 B after the 2026-12-16 edit of `A3`, `A4` and `B2` (23,498 B generated), Antigravity cap 24,000 B, target 23,500 B generated (`agy-rule-loader-epistemic-floor.md` C3.3). 2 B are left, so an addition pays for itself by a trim inside its own section. The round's closing check is the owner's before-and-after audit of every change (announced 2026-12-09); a subtraction pass on the core file runs when an addition needs room.

## Set 1 — Core conduct

The verbatim-anchor theme is no set of its own (decided 2026-12-08): its root is `agent.A3` with `B7` and `B2`, landed that day; each delivery point stays with its set (council checks, stage questions, brief fields and grading in Set 5; the compaction notice and a re-inject hook in Set 4; `[ANCHOR]` in Set 6; the context tool's reminder in Set 9).

- Self-triage of certain, urgent, cheap work when the owner is overloaded — home: note task-1795280607171. Decided 2026-12-08: covered by the 2026-12-07 means-and-ends boundary (`agent.B1`, `B3`, `A3` kill-tests, `A4` item sorting), no separate law (+420 B, and a "certain, urgent, cheap" licence leans toward acting unasked, the side whose damage can be irreversible). The note closes at the next notes cross-check unless the owner overrules.
- Full-chain verbatim prompt anchor from session open — home: note task-1796534600001 part 1. Landed for the core 2026-12-08 (`agent.A3`, `B2`, `B7`); part 2 is Set 8.
- Never mention a release step as an open item — home: note task-1795606105293. Landed for the core (`agent.A4`, `B1`, `B3`); its (b) and (c) are Set 6.
- No denial or invented cause after a compaction — home: note task-1796495679349. Landed in `agent.B2`; the note closes with `post-compaction-discipline-dec07.md` item 4.
- [x] (2026-12-10: an `/akiflow` council ran it, three read-only seats; room record on remote Linux host, not in the repo. Closed 2026-12-11: four seats (two opus, two sonnet), three rounds, closure gate 7 of 7; output tokens per seat: challenger 577K, maker 518K, judge-corpus 404K, judge-sweep 218K. It replaces the 2026-12-09 `[-]`, which waited for a tier the owner names.) Independent challenge pass on the 2026-12-07 wording round (core file, `payload/GEMINI.md`, `coding.B2`, `skills/noyap`): the makers ran six to seven rounds per change, nobody attacked the result from a clean context.
- [x] Secrets: read variable names only, delete a copied secret the same turn (parent session file, item D7). Landed 2026-12-08 as an `agent.B3` bullet (printing a secret's value); the copy half is `agent.C5` (no side copy).
- [-] A failing gate means make it pass, never remove the capability the gate guards (parent session file, Goal-Inversion-Q). No new text: removing or swapping a capability is the 2026-12-07 `agent.B3` bullet, which leaves making the gate pass as the only path inside the order; the recorded case ran on the corpus before that bullet. See Reopen triggers.
- [-] A pushed rule block is read in full before the retry (parent session file, Push-Read). No core line: it is one tool's protocol, and the push response is where the instruction is read (Set 9, downstream MCP repo).
- [-] Opening tabs or windows in the owner's own browser profile (REPORT F6). No core text: `agent.B1` covers creating a window or process the task can do without, and the fix by shape is a separate automation profile at the tool (Set 9).
- [x] Re-measure and correct the byte figures the `[Unreleased]` bullets quote for the core file (CHANGELOG bullets on `agent.A3`'s trigger and on `noyap`, which said the file is over the cap). 2026-12-09: both now state the figure as of their change and point at the `agent.A5` bullet for the present size; a later edit of the core file updates that one bullet.

## Set 2 — Thinking and methods

Worked 2026-12-09 in the working tree; the reasoning is in `CHANGELOG.md` `[Unreleased]`.

- Elimination lens, surviving-set test — home: note task-1796482346073. Landed in `think.B4` with the five classes the note requires; the note closes at the next notes cross-check.
- Everyday-path invariance — home: note task-1795771649762 part 2. Landed in `flow.B4` and `flow.C1`. `METHOD-audit-zero-trust.md` gets no line: it defines scope and evidence classes and runs the checks the domain rule names. Part 1 was rejected (CHANGELOG `coding.B2` bullet). The note closes at the next notes cross-check.
- [-] One spine with three topologies: edge-case and side-effect forks in `think.B2`, a clean-context challenger in `pattern.C2`, a solo mode in akiflow (parent session file, Q2 of 2026-11-25, the owner's decision then). Decided 2026-12-09, no new text: each topology now exists under another name. The edge-case and side-effect pass is `think.A2`'s trace (2026-12-08); the clean-context challenger is `claude/agents/aki-challenger.md`, which any session can spawn; the solo mode is the triggered self-run. A challenger spawn required on every abstraction is ruled out by `agent.A5`'s spend rule. The owner may overrule.
- [x] `METHOD-deep-think.md` "Decision test" and "Red flags" sat under the conditional business module B4 although neither is business-only. 2026-12-09: `think.B4`'s gate names only Value, Cost and Validation as conditional; Simplification and Alternatives are freed with them.
- [-] (2026-12-09: no signal added. The router is public and routes by meaning; a two-letter private shorthand is no concept term, and the `think` row already lists edge case and side effect, the pair "sfx" travels with. If "sc" names a concept the row lacks, the owner's saying what it stands for adds that concept, not the letters.) The owner's shorthand "sc" (in "sfx/sc") is not a router signal.
- A single round number named by the owner is written as the count, a range as floor and cap (`think.A2`); the owner may mean a cap.

## Set 3 — Reply shape

- `/noyap` stays active until the owner's canary (Verify 3) passes — home: `noyap-skill.md`.
- The `[FLUFF]` card pointing at `/noyap` waits on the Antigravity cap work — home: `noyap-skill.md` Decision 7.

## Set 4 — Router, delivery, compaction

- Post-compaction floor, the `SessionStart(compact)` live probe, the notice wording, the architecture doc update — home: `post-compaction-discipline-dec07.md`. Items 1 to 3 closed 2026-12-09 (delivery is a dated row in `harness-facts.md`; the WorkBuddy line landed; the akiflow paragraph and two notice cues are not adopted); item 5 is folded into the remeasure (Set M); item 4 is the install.
- A compaction hook re-injecting the owner's messages (P3) — home: `order-fidelity-dec06.md`, deferred behind its reopen trigger. The three harness facts it would need (the hook's input fields, firing inside a subagent, a size limit) are checked when that trigger fires.
- A mechanical gate so deep-think fires without the owner typing it — home: note task-1793073500445 part A. Not built; see Reopen triggers. Part B landed (router signals); part C is Set M.
- [x] `docs/arch/rule-delivery-architecture.md` said the `agent.B7` row on the `Read` tool covers harnesses without the hook. 2026-12-09: the doc now says the row reaches Claude Code only and names what the other harnesses have (the read imperative in their own delivery text); byte figures and stamp rewritten.
- The route guard did not see edits made through AkiMCP — home: note task-1796841087670. Landed in the working tree: `aki-route-guard.mjs` gates `edit_file`, `write_file` and `move_file` of any MCP server (CHANGELOG `[Unreleased]` Fixed). The note closes at the next notes cross-check.

## Set 5 — Delegation and councils

Worked 2026-12-09 in the working tree; the reasoning is in `CHANGELOG.md` `[Unreleased]`.

- Master Challenger and custom agents on both harnesses — home: `master-challenger-custom-agent.md`, note task-1795690569968. Items 1.1, 1.2, 1.3, 2.1a, 2.2 and 2.3 are done: the repo copy is the longer one, and `install.mjs` renders the three read-only definitions for Antigravity from tool names two live subagent runs proved. Open: 2.1b (the live `agy models` table, which needs an agy listing) and the remaining install and live checks in 3.x. `aki-conduct` and `aki-maker` are not rendered because no run has proven the names of a write or shell tool, and no agy run has loaded a rendered file yet: both need a live run, which needs the owner's word on agy runs.
- Stage questions, worker brief fields, top tier only on the owner's word, bulk work on another quota pool — home: `drift-painpoint-dec08.md`. P2, P4 and P8 landed (`claude/agents/aki-challenger.md`, `agent.A5`, the `harness-facts.md` tier table, akiflow Step 2); P1 is closed with no shared table, each stage's question sitting at the rule that owns the stage. Same occurrence as REPORT row PC10.
- Council checks on the owner's words — home: `order-fidelity-dec06.md`, decided in `docs/research/order-fidelity-decisions-dec09.md`: referent capture became one akiflow Step 0 clause; the `authorized:` field and the `[POLARITY]` line are rejected (the second on a measurement: 94 of 273 past REQ lines flagged, none of 14 sampled a real drop). Items 2 and 3 are closed in the plan (the counts ride the remeasure, Set M; P3's facts wait on its trigger); item 4 closes with the release.
- Silent design change on a product repo — home: note task-1795895988533. Landed: the challenger's `ESCALATE:` rule and akiflow Step 4 (a seat's finding is an `ASSUMPTION` until checked against the design docs), beside the earlier `agent.B2` evidence line. No docs-diff lint: `docs.B3` requires a doc to change with its code, so a lint on "design doc edited beside code" fires on every correct change and cannot tell a sync from a design change. The note closes at the next notes cross-check.
- agy effort dial — home: note task-1795179091128 item 2. Landed in `claude/agents/aki-hands.md`. The note's two measurements wait on the owner's word because they spend quota.
- Loop and cron prompts re-inject the discipline keywords every beat — home: note task-1796500712361. Landed as one clause of `agent.A5`: a later beat of a loop or schedule is a worker and its prompt a brief, so it names the rule files, the paths, the output shape and the owner's words like any other. The note closes at the next notes cross-check.
- akiflow optimization (context, cost, seat interaction) — home: note task-1786757953125. Wishlist.
- [x] `harness-facts.md` gave adversarial review the top tier by default; 2026-12-09: mid tier at high effort, the top tier when the owner names the tier or a model.
- [-] A lead never pastes a prompt for the owner to carry when it can send it (parent session file, Lead-NoCopy). No new text: it is a hand-off that skipped `coding.B3`'s rung 5 (confirm the tool exists, run it), and that ladder already forbids it.
- [x] An audit brief carries the owner's verbatim order and is graded against it; a relayed item is checked against the owner's words before it is forwarded (parent session file, Close-Reanchor and Relay-Check). 2026-12-09: `agent.A5` (the brief quotes the owner's words, conditions included) and the challenger's `LOAD-fail: no anchor`.
- [-] A worker other than the one the owner expects, or one the owner cannot see (REPORT F7). No new text: swapping what the owner named is the 2026-12-07 `agent.B3` bullet, and `agent.A5` now ties a tier, model or count to the owner's word.
- [-] agy subagent lifecycle after `/quit` has no row in `harness-facts.md` (the `/compact` half is a vendor-changelog row there, not run). Needs an agy run: the owner's word. Closed 2026-12-16: nothing rests on it; the row is written when an agy run ordered for another reason shows it.
- The `aki-*` agent definitions carry no AkiMCP read tools, so a read-only seat cannot reach a repo kept on another machine — home: note task-1796841103912. Filed 2026-12-10 by another session; not built.

## Set 6 — Release, plans, session opening

Worked 2026-12-09 in the working tree; the reasoning is in `CHANGELOG.md` `[Unreleased]`.

- A push order relayed to a worker quotes the owner verbatim and the worker refuses without it; an owner message showing hold intent brakes a queued push — home: note task-1795606105293 (b), (c). Landed as two paragraphs under the Activation gate of `skills/akiship/SKILL.md`. The note closes at the next notes cross-check.
- One item one box in one plan; no wait-to-measure work; a feature built to its decided design in one run — home: note task-1795437213112 laws 1, 3 and 4. Landed as three `docs.B1` bullets. The version-increment filename line stays: it names a successor plan, law 4 now says when one may exist. Law 5 (no push while the accumulation's docs disagree with reality) gets no text: `release.B7` step 5 already blocks on it, so the recorded case is a compliance fault. No duplicate-box check in `plan_lint.py`: matching box text across plans flags every pointer line, and the copy is forbidden at its source. Law 2 is Set 8, laws 6–7 landed in `agent.A4` and `A3`. The note closes at the next notes cross-check.
- `plan_lint --close` and `--open` — home: note task-1796300494487. Decided: not built. `--close` cannot tie a commit to a box beyond the existing `[CLAIM]` line, a plan's Status against its index row is free text no script can compare, and `--open` repeats `akiopen`'s scan. See Reopen triggers.
- `release_lint` `[SPARSE]` review tag — home: note task-1796621263759. Landed with one criterion (fewer than twelve words outside code spans and link targets, which also covers a bullet that is mostly paths); the vague-word list is not built. The note closes at the next notes cross-check.
- [x] `release_lint.py` exited 1 on a `[HILITE]` line although `release.C4` calls it a review line (found 2026-12-09 while `[SPARSE]` was added). Fixed the same day: review tags print after the verdicts and leave the exit code alone; seen red then green on a seeded project.
- A `plan_lint` `[ANCHOR]` finding for a plan that quotes no owner line — home: `drift-painpoint-dec08.md` P3, closed there as not built.
- `skills/akiship` § Mandatory load named only `release` and `docs` — home: note task-1796841104055. Landed in the working tree: `RULE-content-write.md` is the third mandatory read, `RULE-biz.md` only for a market decision. The note closes at the next notes cross-check.
- [x] `plan_lint.py` ignored `[-]` boxes, so a plan closed without being done missed `[DONE]`. Fixed 2026-12-16, seen red then green; no check for a missing reason, since 0 of 23 `[-]` lines lack one.
- [-] A live-target step in `ship_gate.py`. Not built (2026-12-16): the gate runs before the push, so it cannot see a tag, a live page or a sent announcement; `release.B9`–`B11` own those checks, and `akiship`'s release copy now ends with a `Sent:` line that records the announcement.

## Set 7 — Antigravity

- Generated `agent` file under the cap and the pointer-only probe for the 54 KB release rule — home: `agy-rule-loader-epistemic-floor.md` Phase B (C3.3, C3.4, live gates 5–9).
- Scope symmetry in `payload/GEMINI.md`, the 24 KB warning for the assembled file, the `PreToolUse` route gate behind a live probe — home: `agy-scope-and-route-gate-dec06.md` items 1–9. Item 1 landed in other wording (annotated in the plan); its Rule 3 compaction line did not land.
- Rerun of `scripts/test-agy-bias.sh` against the new wording — same plan, item 5. Spends quota; the owner's word.
- One deny after each agy CHECKPOINT inside that Phase 2 gate — home: `agy-scope-and-route-gate-dec06.md` item 10 (written 2026-12-09).
- Open items, `/noyap` and the router on Antigravity — home: `agy-qtn-noyap-router-dec16.md`. Items 1 to 3 landed 2026-12-16; item 4 closes with the install.

## Set 8 — Domain rules

Worked 2026-12-09 in the working tree; the reasoning is in `CHANGELOG.md` `[Unreleased]`.

- Test isolation on every entry — home: `test-isolation-every-entry.md`, note task-1795353676874. C1 to C4 landed (`test.B2`, `test.B3`, two router signals, `suite_lint.py` `[UNBOUND]` and `[ENVLEAK]` seen red then green and run on two real suites). The note's ban on `HOME` reads in test files and its sentinel variable are not adopted: the binding makes the first safe and is the second.
- One path per job with the old one removed in the same change — home: note task-1795437213112 law 2. Landed as the `pattern.A4` sub-bullet "Replacement is not extension".
- Paid-API tests use a dedicated test account or pool first — home: note task-1796053064403. The tightening half landed in `coding.B3` (the ask names a test key or pool, never the quota production depends on). The other half of the note, running without the ask when a test pool exists, is not adopted: it loosens `agent.B3`'s ask for money, which is the owner's call.
- A UI gate (responsive layout, hierarchy, actionable warnings) with its route signals — home: note task-1796300494582. Landed as `ui.D1-5` with a pointer from `ux.C2` and signals on the `ui` and `ux` router rows. The note closes at the next notes cross-check.
- `aki-article-writer`: source citations and a "true as of" date note — home: note task-1796389028394. Landed in the workflow reference, Phase 1.2 and the 6.2 checklist, for time-bound pieces only.
- A browser or manual UI test only as a last resort — home: note task-1796534600001 part 2. Mostly a compliance fault against `coding.B3`'s ladder; one clause (build from the reference and the code flow, check last) and one forbidden claim were added there.
- [x] List the behaviors a refactor serves before it starts (parent session file, D6). 2026-12-09: one question in `flow.B1`; `coding.B2` After runs against that list.
- [-] No "unverified" open item without a failure mode only a live run can show (parent session file, Q4-Pole3). No new text: `coding.B3` already says a tier is escalated only for a named doubt, and a rung-6 hand-off carries the expected output and what a deviation means.
- [x] `METHOD-ux-psych.md`: expand it or keep it compact (parent session file, Q3-b part 2). Decided 2026-12-09: it stays compact; the checkable floor of a screen went into the gated file as `ui.D`, and the method points to it. The owner may overrule.
- [x] Hard-to-understand UI, noted without a scope (REPORT F8). Folded into `ui.D3` and `ui.D4`.
- [-] The four guardrail rules proposed after a browser-flag regression (shared config, plain naming of what is turned off, vendor-flag checks, a challenger blocker). No new text, 2026-12-16: existing rules cover each, addresses in `done/chrome-flags-guardrails-dec15.md`.

## Set M — Measurement

- Remeasure on both machines, then the agy transcripts — home: `agent-painpoints-oct28.md` items 3–4 (due 2026-11-03, not run); also note task-1793166819433 and note task-1793073500445 part C. The counts `order-fidelity-dec06.md` item 2 and `post-compaction-discipline-dec07.md` item 5 asked for are named on item 3 there, their own boxes closed.
- That plan's status still says no rule text changes before item 3 reports; the owner has since ordered rule text changes on 2026-11-18, 11-21, 12-07 and 12-08. The machines run 3.9.0 (installed 2026-11-09), so a run today measures the old corpus.

## Set 9 — Outside this repo

- external multi-seat app: who opened a window, the wake text, the close guard on queued messages, the brief's owner-verbatim slot, the shared guide's model line, the Monday pointer, the worker chain in `lead.md` (owner's word only), the selector test, the audit decisions not yet in files, the loop v2 observation session. Exact proposed text exists only in the temporary lane file named under Temporary files.
- The owner's machine-local files: reply shape by default, "thorough" is not more runs, one dev server per project (the Mac's `~/.claude/CLAUDE.local.md` line 59 still allows a second), cheapest subagent tier unless a model is named; the stale rtk reminder on another machine.
- downstream MCP repo: the context tool returning a post-compaction reminder to re-read `## Asked` (`drift-painpoint-dec08.md` P7); a session file created on "open the profile"; the push response saying the pushed block is read in full before the retry; a separate automation browser profile, so a session opens no tab in the owner's own.
- `~/.aki/tg/noti.mjs` head-line guard; the SEO site (note task-1793020222485); lock-test residue on sibling project and sibling admin gates.

## Reopen triggers (conditions, not work)

- Deep-think gate (Set 4): the owner's hand-typed `/akithink` count does not fall 30% after the round is installed.
- Worker spend (`agent.A5`, 2026-12-09): a fan-out above the rule recurs after install; then the harness caps (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`, `CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION`) become an installer setting. A mid-tier challenger passes a defect a top-tier run then catches, twice; then the tier table goes back to the top tier for that seat.
- Council checks (2026-12-09): an outward act runs in a council without the owner's words quoted; a REQ that dropped a negation passes a council that convened a challenger.
- Plan ticks (2026-12-09): a release leaves a shipped box open although its CHANGELOG entry cited the plan and `[CLAIM]` printed nothing, a second time; then `plan_lint --close`.
- `[SPARSE]` (2026-12-09): a vague bullet of twelve words or more ships; then the vague-word list. A project answers the line by padding; then the threshold or the tag is reconsidered.
- `ui.D` (2026-12-09): a defect of its classes (overflow, squeezed text, a warning with no exit) ships after install; then a render check at the widths becomes a gate step.
- Paid runs (2026-12-09): a test or generation run drains a quota production depends on, after install; then a mechanical deny at the tool or key level.
- `[ENVLEAK]` (2026-12-09): it proves noisy on two or more real suites; then its name pattern is narrowed. `[UNBOUND]`: a nested package run by a parent's test script leaks through a single-file run; then the preload lookup walks up to that script.
- Replacement (2026-12-09): an old path is kept beside its replacement with no named need, after install; then a `subtract` detector for paired flags.
- A guard that taxes the everyday path ships after install; then a `release.B7` step.
- The owner's words as the only order (`agent.A3`, 2026-12-08): acts traced only to derived text do not fall after the round is installed; then a visible quote before every state-changing call, or the re-inject hook (P3).
- Secrets: one more value printed into a transcript after the round is installed; then a mechanical deny or a search exclusion (Set 4).
- A capability removed to make a gate pass, after the round is installed; then text in `agent.B3`.
- A Stop hook on release words in coded items: three or more such rows at the next harvest.
- More text on patch-on-patch: ten or more complaints in three weeks after install.
- A tool-side refusal to close windows the session did not open: the acting-unasked classes recur at the same rate.
- `payload/GEMINI.md` final-audit rule (removed 2026-12-07): an Antigravity release ships a defect `release.B7` missed.
- An inherit or model swap by a subagent recurs; the reopen lists inside `noyap-skill.md`, `agy-rule-loader-epistemic-floor.md`, `agy-scope-and-route-gate-dec06.md`, `order-fidelity-dec06.md` and `post-compaction-discipline-dec07.md` stay in those plans.

## Records that disagree

- `noyap-skill.md` Decision 7 quotes 25,790 B for the generated `agent` file as measured on 2026-10-26; the source is 23,381 B, 23,498 B generated by count (source plus the 117 B wrapper), not yet measured on an install. `agy-rule-loader-epistemic-floor.md` C3.3 carries each dated figure.
- `REPORT.html` (git-ignored view): rebuilt 2026-12-12 against the released tag `3.9.0`. On top, every rule, skill and agent change since that tag as the English diff with its meaning, grouped under fifteen painpoints; below, the open items with a table mapping each older code to its state today, the code and tool changes, the lint record, and every section from 17/11 to 08/12 in one collapsed history block, unedited.

## Temporary files

- [x] Before the local staging folder below is removed, hand the lane texts to their owners (Set 9): lane 4 (external app proposals) and the four machine-local lines of lane 3. Both texts are staged locally since 2026-12-09: `<local-out-dir>/pp-survey-1207/lane3.md` and `lane4.md`, equal to the originals on the other machine but for one added closing newline (sha256 compared). The remote host's scratchpad copy is no longer the only one. Done 2026-12-16: lane 4's unbuilt proposals are a pinned note in the desktop app's repository; three of lane 3's four lines are now corpus text (`agent.A4`, `agent.A5`, `coding.B3`) and the dev-server line stays with the owner's own file. The staging folder is kept.

## State at close (2026-12-16)

The round is installed on the owner's three machines, unreleased. What stays open lives in its own home: `agy-rule-loader-epistemic-floor.md` Phase B, `agy-scope-and-route-gate-dec06.md` items 5 to 10, `master-challenger-custom-agent.md` 2.1b and 3.2, `noyap-skill.md` Verify 3, and the notes still pending in the project's task file. The rows above read as they stood on that day; § Reopen triggers is the part to consult when an old complaint returns.
