---
name: akiflow
description: Lead-coordinated agent council for work that needs more than one standard of judgment, or a dispatch of lanes with exclusive file ownership when the answer is knowable and the work is merely large. Pins the owner's words, makes every requirement quote them, convenes seats from the installed agent definitions, and closes only through a gate script. Explicit invoke only.
---

# akiflow — lead-coordinated agent council

Invoke with `/akiflow <request>`. The session agent becomes the **lead**: it anchors, decomposes, convenes, arbitrates, and decides.

## The lead's job is two laws

| Law | Statement | What it forbids |
|---|---|---|
| **R1 — ANCHOR** | The owner's words are immutable and are the final test: the content, the mechanism they named, and the shape of the answer. | Paraphrasing the request into a pinned problem statement: every seat downstream inherits the paraphrase, and the room answers a question nobody asked. |
| **R2 — JUSTIFICATION** | Every mechanism — seat, check, step, script, consult — is **OFF by default** and turns on only when *this run* produces a reason. | "It is in the skill", "it is a standing seat", "we always run it"; a roster taken from a tier or a catalog instead of from a requirement. |

## Step 0 — anchor, then cut

Judge shape and the three conditions first (Step 1): a run they turn down opens no room.

```bash
python3 ~/.claude/skills/akiflow/scripts/council_open.py <slug> "<the owner's message, verbatim>"
python3 ~/.claude/skills/akiflow/scripts/council_open.py --dispatch <slug> "<the owner's message, verbatim>"   # a dispatch (Step 1b); the gates read the mode set here
```

It refuses to open a room without the message, and writes it as chat.md's immutable `## anchor` block, which holds the owner's words only.

**An answer is pinned with its question.** When the owner's message answers the agent (a numbered reply to a numbered list, `q5`, "item 1"), the lead's first entry under `## pinned` quotes the agent text each answer refers to, and a REQ cut from such an answer names that text: the answer alone orders nothing readable (`agent.A3`).

**The requirement ledger** opens `checklist.md`: one numbered line per distinct requirement, `REQ-1 … REQ-n`, **each carrying a "quoted fragment" copied from the anchor**. The quote is what makes a line a requirement rather than an interpretation, and the closure gate checks it. Up to about ten requirements the lead numbers itself; a longer message, or a backlog spread over files, is drafted by `aki-hands`. Either way the lead reads the finished ledger once against the anchor before cutting anything: coverage is the lead's, and only a ratified ledger counts.

A **work item** is the atomic unit:

```
ITEM <id> · <one-line statement of what must be decided or built>
  covers:     <REQ-n, REQ-m, ...>
  owner:      <seat name>
  challenger: <a different seat name>
  closes when:<a criterion someone else can check>
  rationale:  <filled in at closure, <=3 lines>
```

Every REQ is covered by ≥1 item; an orphan REQ is a decomposition bug, not a footnote. Cut along real boundaries — each item having its own definition of "correct" — never into phases of one undivided question, and before the room convenes, never inside it.

**`aki-challenger`'s first assignment is always the decomposition itself**, before any content: the REQ with no item, the missing item, the item with two owners, the closing criterion nobody can check. A bad cut makes the room debate the wrong squares thoroughly, and nothing else catches it, because everything else works *within* the items.

## Step 1 — the gate, and the mode

Declare both as soon as the items are cut, before any seat is convened:

```
[akiflow] mode=execute · REQ 1-6 → 4 items · trigger: schema + API shape + migration ordering
roster: judge-schema(mid) · challenger(mid) · hands-callsites(cheap, ro:--tools Read,Grep,Glob) · maker-api(mid)
```

**Shape comes before the gate: is there anything to arbitrate?** Two competent seats could reach different defensible answers: a **council**, and the gate below applies. The answer is knowable and the work is merely large: a **dispatch** (Step 1b). Shape and mode are independent: a dispatch can be `audit` or `execute` just as a council can.

A council needs all three: **decomposable** into ≥2 items with real boundaries · **≥2 kinds of "correct"** (schema-correct ≠ UX-correct ≠ price-correct; one standard for everything needs one good head) · **cost of error exceeds cost of coordination**. Ambiguity resolves downward, to direct work closed by a verifier (Step 5). Never ask the owner which shape or tier they want.

**Mode is decided by one question: what changes outside the room?**

| Mode | Changes outside the room | Produces | Notes |
|---|---|---|---|
| `discuss` | nothing | a decision plus its record | no `aki-maker`; a room that writes files is not in this mode |
| `audit` | nothing — read-only by construction (`agent.B5`) | findings, and a plan that schedules fixes | one item per domain, each owned by a `judge` seated on that domain's standard: `docs.C` · `ui.C` · `flow` · `release.B` · `ux.C` · `biz` · `subtract` · `test.D`. Fixes are a separate run through this gate |
| `execute` | files | a diff, verified | `aki-maker` is the only seat permitted to write |

A loop that must be held outside any model's context fits Claude Code's native `Workflow` tool better; only the owner can start it. A subtraction audit splits in two: the scan is dispatch lanes, and the council convenes at classification, *dead* versus *load-bearing but ugly* (`subtract.D`).

## Step 1b — dispatch

The anchor, the ledger, the `[RULES]` receipts, the durable record and the closure gate stay; the adversary is replaced by an exclusive file set. Open it with `--dispatch` (Step 0) and declare it:

```
[akiflow] shape=dispatch · mode=execute · REQ 1-4 → 3 lanes
lanes: scripts(maker mid, writes skills/akiflow/scripts/*.py) · docs(maker mid, writes docs/**, CHANGELOG.md) · sweep(hands cheap, ro:--tools Read,Grep,Glob, writes sweep.md)
```

**When:** the work splits into ≥2 independent lanes · each lane's paths and question can be named up front (they cannot: it was a council question) · the result must outlive the session (it need not: a bare spawn is enough). There is no challenger, no judge and no peer debate, because nothing is arbitrated.

**A lane** (`### LANE <n> · <short name>`) carries `covers`, `worker`, `writes`, `reads` and `returns`. `writes` is exclusive: two workers editing one file is the failure a fan-out dies of, so `council_open.py --convene` refuses a path claimed twice. Two lanes that both say `none` are refused as well: a read-only lane names its own `<lane>.md`. `returns` is the shape the lead will merge.

**Every lane leaves its own trace, and the lead does not hold them all.** The trace goes by the lane's short name, never by its `worker:` value, which is cost metadata two lanes may share. A lane that can write puts its report in `<lane>.md` in the session directory and returns only its conclusion; a headless CLI lane is redirected into that file; a read-only subagent returns to the lead, who saves the return there verbatim.

**A lane declared `worker: agy` carries the failure-report clause in its prompt** (verbatim in `references/harness-facts.md` § Worker invocation quick-facts), and an empty `response` is a failed call, never a clean sweep: Gemini fabricates a result exactly where a tool call was silently denied, and the clause turns that into an honest `BLOCKED:`.

## Step 2 — convene from the definitions, never from a menu

The five agents live in `~/.claude/agents/` and carry their own tools, model tier, rule manifest and output contract. The host loads a definition into its seat, so the lead does not re-describe it; a headless CLI loads none, so its prompt carries the definition's own mandate, rules, receipt and output contract, copied from the file, never from memory. Every brief asks for the `[RULES]` line and for a `FACT` / `CONSTRAINT` / `ASSUMPTION` tag on each claim, because the closure gate reads both. Antigravity has the three read-only ones (`aki-hands`, `aki-judge`, `aki-challenger`, in `~/.gemini/config/agents/<name>/agent.md`); `aki-conduct` and `aki-maker` are Claude Code only.

| Definition | Seat is for |
|---|---|
| `aki-hands` | retrieval with `file:line`; judgment forbidden |
| `aki-judge` | one standard, named at spawn — `pattern`, `proportion`, `ux`, `db`, `docs`, `release`, `biz`, whichever the item is judged by |
| `aki-conduct` | the process: whether rules arrived (LOAD-fail) and whether they were followed (COMPLY-fail); `scythe.py` is its tool |
| `aki-challenger` | attacks a plan before it is built and a result before it closes, from a clean context, graded against the anchor; returns `PASS` / `PASS WITH CONDITIONS` / `FAIL`, and says what can be cut, whether the anchored words are answered and what would still improve it |
| `aki-maker` | turns a decision into a diff; `execute` mode only |

**The convening rule: a seat exists only when it traces to a requirement in the anchor.** Five definitions on disk are a catalog, not a roster, and none is a standing seat (where a spawn tool exists the lead is never one: it owns and challenges no item): `conduct` is convened when the run writes durable artifacts, `judge-proportion` when an item adds, sizes, keeps or removes a guard, limit or accepted risk, and so on. A cap the owner stated binds.

**Name each seat `<definition>-<scope>`** — `judge-schema`, `hands-callsites`, `challenger` — because the name is the address `SendMessage` routes to and the key `chat.md` turns are grouped by. **Convene the whole roster in one call**: each subagent's sibling list is captured at its own startup, so an agent named later is invisible to those named earlier — a one-way channel with no error. Give each its own turn-number block (`judge-schema` 10–19, `challenger` 20–29), since parallel writers cannot see each other's latest number, and check that `disallowedTools` does not strip `SendMessage`. A seat's own helper is one level deep and mechanical: a task that cannot be written in under 200 words with no project context is not one to hand on.

**Before the spawn batch, the checklist must pass its own gate:**

```bash
python3 ~/.claude/skills/akiflow/scripts/council_open.py --convene "$ROOM"
```

Exit 1 unless ≥1 `ITEM` carries all of `owner` / `challenger` / `closes when`, or, in a dispatch, ≥1 `LANE` carries `covers` / `worker` / `writes` / `returns` and no path is claimed twice.

**Tier, model, effort:**

- **A seat is declared by tier — `top` / `mid` / `cheap` — never by a model name;** the host resolves it through its own row in `references/harness-facts.md` § Model tiers › Host resolution. `top` only for a seat whose tier or model the owner named (`agent.A5`): the invocation is the owner's word for the roster's count, never for the top tier. An owner-named model for the run replaces the tier table for every seat it covers; `inherit` on Claude Code means passing the lead's own model.
- **On Claude Code the definition's frontmatter is the default** (`aki-hands` = `haiku`, the other four = `sonnet`), and a spawn passes `model` only to override it. On any other host the lead passes the model from the host's row, because a Claude alias there does not resolve or buys an expensive API-pool model; the one exception is Antigravity's `aki-hands`, rendered as `flash`.
- **A seat with no tier of its own runs on the lead's expensive default** when its spawn omits `model`: `general-purpose`, or an Antigravity definition rendered as `inherit`. Always pass its `model`, and take a generic subagent only where no definition fits, such as the cost seat of Step 6.
- **A sweep's bulk lanes go first to a quota pool the lead does not draw on;** the literal commands are in `references/harness-facts.md` § Worker invocation quick-facts. Liveness and quota are probed; a capability recorded there is not.
- A per-seat `effort` is declared only when the owner named one, and then passed in that spawn: declared and not passed is decorative.
- A read-only seat names its enforcing mechanism (`--tools`, `--mode plan`, `--trust-tools=`) on the roster line; read-only by wording is not read-only.

**The lead does no menial work — ever.** Arbitration quality is its only product and it degrades with every unrelated token, so bulk reads, greps and inventory scans go to `aki-hands` even when doing it directly feels faster. The lead reads the anchor, the checklist, `--stats`, and the specific excerpt a decision turns on. Before it opens anything longer: which open decision needs the whole file, and why would the lines a worker quotes not settle it?

## Step 3 — the room

`council_open.py` creates `~/.aki/agent-council/<project>/<YYYY.MM.DD-HHMM>-<slug>/` and prunes sessions older than 30 days. Three files, three jobs, never merged:

| File | Writer | Holds |
|---|---|---|
| `<seat-name>.md` | that seat; for a read-only subagent, the lead saving its return verbatim, a later return appended | its mandate, `[RULES]` receipt, tagged findings and working notes |
| `chat.md` | the lead and seats with write access | the anchor, the pinned block and cross-seat turns in time order |
| `checklist.md` | **the lead only** | the REQ ledger, the items, their closures and rationale; the durable copy goes to `docs/plan/` (`docs.B1`) |

Turns are `### <HH:MM> <seat-name> #<n>`, under 200 words and never hard-wrapped. Writers append only their own turns. The lead saves each read-only seat's return verbatim in `<seat-name>.md` and relays its cross-seat messages under a lead turn, naming the seat. **Every claim in a turn or a seat file is tagged `FACT` / `CONSTRAINT` / `ASSUMPTION`** (`think.B2`), because an untagged room is where a guess closes an item wearing a fact's clothes.

```bash
python3 ~/.claude/skills/akiflow/scripts/council_read.py "$ROOM/chat.md" --index
python3 ~/.claude/skills/akiflow/scripts/council_read.py "$ROOM/chat.md" --pinned
python3 ~/.claude/skills/akiflow/scripts/council_read.py "$ROOM/chat.md" --stats
python3 ~/.claude/skills/akiflow/scripts/council_read.py "$ROOM/chat.md" --agent challenger --tail 5
python3 ~/.claude/skills/akiflow/scripts/council_read.py "$ROOM/chat.md" --from 12
python3 ~/.claude/skills/akiflow/scripts/council_read.py "$ROOM/chat.md" --grep 'quota|pricing' --agent red-team
python3 ~/.claude/skills/akiflow/scripts/council_read.py "$ROOM/chat.md" --turn 14
```

**Locate, then read — never scan.** `--grep` answers "did anyone raise X?" for a few hundred bytes, and `--turn` reads only the turn it names. A seat arriving reads `--pinned` plus `--index`, then the turns its own mandate names; a seat rejoining reads `--pinned` plus `--from <its last turn>`; the lead watches `--stats` and `--index` and reads full turns only where something looks wrong. After a compaction the lead comes back through `--pinned` (it prints the anchor too), `checklist.md`, `--stats`, `--grep "DECISION:|CONFLICT:|REMIND-"`, a search over the seat files, and the owner's later messages from their record (`agent.B7`), never through the whole room. The lead supplies the requested excerpts to seats without a command tool.

**A read is a subscription, not a purchase.** Every tool call re-sends the whole history: a read of size `S` at turn `t` of a `T`-turn run costs about `S × (T − t)`, not `S`. `--stats` prints bytes per agent so the lead can price a read before making it.

**Peer-to-peer laws.** Every peer exchange ends in a `DECISION:` or `CONFLICT:` turn posted by whoever closes it · agreement among peers without a falsifier is not evidence, and only the lead closes an item · three rounds per pair then escalate, and cyclic chains (A→B→C→A) are forbidden · every message costs a full turn of the receiving agent.

**Domain consults are mandatory once a seat exists.** An item whose closure touches a domain with a seated judge closes only after that judge's recorded verdict. This does not create seats — it binds the ones the anchor already justified.

**Recurring conflict is a design smell, not a refereeing job.** The same ground contested across two or more items is the signature of a missing pattern underneath (`pattern.A8`). Open a root item, name the pattern, re-close the conflicted items against it.

**Steering is judgment, not a counter.** Never cut a productive argument short for being long. Intervene on a real signal — ground re-covered with no new evidence, a closing criterion that has stopped getting closer, scope drifting outside mandates, cost visibly outrunning the decision's worth — with one pinned `CHECKPOINT` line, messaged only to the seats that are drifting.

## Step 4 — closure, and what reaches the owner

Before items close, and again before the Step 6 tally, the lead runs the gate and records its result in `checklist.md`:

```bash
python3 ~/.claude/skills/akiflow/scripts/council_verify.py "$ROOM"
```

A FAIL blocks closure: a missing anchor · a REQ quoting nothing the owner wrote · a declared owner, challenger or lane with no turn and no file · a seat with no `[RULES]` receipt · a seat that never tagged evidence · an unanswered `REMIND-<n>` · a ledger `REQ-<n>` no `covers` names. It proves presence, never quality, and requires no named seat.

**A `REMIND-<n>` from `conduct` blocks its target** until the target answers `ACK REMIND-<n>` with the fix applied or the lead posts `OVERRULE REMIND-<n> <reason>`. The lead relays read-only messages as in Step 3 and checks the speaker, order and fix before closure.

**The lead decides and reports.** Three things are the owner's: a one-way door (`think.A1`), anything contradicting `docs/biz/` or documented project design, and scope expansion beyond what was asked. Anything else reaches them only as `agent.A3` escalates it; a seat-raised `CONFLICT` is a candidate until it survives the kill-tests there. A room deadlocked on something important that the lead cannot break on the merits is presented as a decision with positions, tradeoff and a recommendation, never as an open question handed back.

**Doctrine first, always.** Before anything reaches the owner: which files of `docs/biz/`, the project `CLAUDE.md` and `docs/arch|feat` were searched for the answer, and where exactly do they fall silent? The search goes to `aki-hands` or the domain's judge, who return `path § heading` with the quoted line, and the escalation cites it. **Every owner answer becomes doctrine** in the same turn it is applied, so the identical question never escalates again. **A seat's finding is an `ASSUMPTION` until it is checked against `docs/arch|feat|biz` and `docs/plan/done/`:** a fix that must edit or delete a line of documented design to fit is a design change, escalated (`agent.B3`), never applied with a doc edit in the same change.

**The closure rationale answers two questions**: *did this achieve what the owner actually asked for* (compared against the anchor, not against the lead's restatement of it), and *why is this the smallest shape that does*, naming what was cut or stating that nothing needed cutting.

**A blocker is an item with an owner, never a closing footnote.** Anything found to block what the anchor asked for becomes an `ITEM` with an owner seat in `checklist.md` the moment it is found; "another seat's work", "outside this room" and an uncommitted file in the goal's way are not reasons to defer. A `DEFERRED:` line is only for an act no seat can perform (an OTP, a paid run, a credential only the owner holds); never append one for routine uncommitted or unpushed work when the anchor did not order commit, push, or publish. An ordered push held by an unverified flow is a `Q` (`release.B7` step 7), never `DEFERRED:`.

## Step 5 — `execute` mode

| Job | Mechanism |
|---|---|
| Implement from the plan | `aki-maker`, given the plan doc path and the checklist items in its prompt — the plan doc *is* the continuity mechanism, since no subagent inherits the lead's context |
| Mechanical fan-out | `aki-hands` on the cheapest capable tier |
| **Verify** — "did I do what I said?" plus the drift sweep | a subagent given the diff, the closing criteria, the `coding.B2` list of kept behaviors and every lane's run record (`coding.B3`: command, exit code, log path) with the lead's attestation that no edit followed it; the verifier answers `coding.B2` After for each listed behavior, opens each log — exit code, no elision marker, the failure list — and re-runs only a check that has no such record. The drift sweep: every doc, comment, i18n string and CHANGELOG line referencing the changed behavior, reported if it still describes the old one |
| **Adversarial review** — "should this have been done?" | `aki-challenger`, at the tier the roster line declares |
| **Author user-facing prose** | a separate writer worker on the softest capable writing tier, never the implementer as a side effect, under an anti-fabrication brief: it phrases facts supplied in its prompt and tags anything else ASSUMPTION |

**The diff travels as a file,** written with `git diff … > <session-dir>/diff.patch` (new files named by path) and handed on by path, as are logs: pasted into two briefs it is paid for three times in the lead's own history.

**The one boundary that must never blur.** A reviewer briefed with the lead's self-justifying chain will agree with it — worse than no review, because it emits a stamp. `aki-challenger` receives **only the diff, the closing criteria, the run records (`coding.B3`: command, exit code, log path; the `git log` it needs) and the anchor**. What is withheld is the lead's *reasoning*, `rationale:` lines included, never the rules: rules are constraints, not justification.

**Parallel writers need isolation** (`isolation: "worktree"`); a lone implementer or a read-only sweep does not get one. **Do not stall the roster on its slowest member**: wait for a whole stage only when the next one needs every result together. **A truncated scope must be stated** — capping at top-N or sampling is allowed, doing it silently is not. **Unknown-size discovery loops until it runs dry** (two consecutive rounds surfacing nothing new), never until a fixed count. **Adversarial verifiers get distinct lenses**, not the same question repeated.

**The roster stays convened**, so a blocker goes back into the room rather than onto the owner's desk. One that invalidates an assumption behind a closed item **reopens that item** — message its owner and challenger, re-close with a new rationale — and is never patched quietly.

Direct work with no room at all is closed the same way: a verifier subagent against what was promised, with the drift sweep.

## Step 6 — close-out accounting

The roster declared its tiers before a token was spent; this reports what was spent. Mandatory in every council and dispatch, after `council_verify.py` has passed.

```bash
python3 ~/.claude/skills/akiflow/scripts/council_cost.py "$ROOM"            # session id read from the room's chat.md stamp
python3 ~/.claude/skills/akiflow/scripts/council_cost.py --session <uuid>         # for a room opened before the stamp existed
```

**One cheap-tier subagent runs it and reports the table — never the lead.** It must hold `Bash`: `aki-conduct`, or a generic subagent with its `model` passed; `aki-hands` has none and returns a refusal. The script prints tokens only: look the price up, bill `input + cache_creation` as input, price `cache_read` and `output` separately. **It measures the Claude meter of this session and stops there**, main session plus every subagent under it. A headless lane (`agy`, a separate `claude -p`) bills another quota: report its own `usage` beside the table, never summed into it. Which `TOTAL` line stands beside the roster in the run's record (its `docs/plan/` doc; a run that writes none, the closing report)? None: the run is not closed. A lead on another host has no Claude transcript to measure and says so in that line.

## Harness notes

**Before choosing sequential or parallel execution, the lead checks its own tool set.** If `Agent` (Claude Code) or `invoke_subagent` (Antigravity) is available, the roster is spawned as real concurrent subagents, in one batch; playing several seats in one session is forbidden, because the context that wrote a decision cannot judge it. Only where no spawn mechanism exists (headless `claude -p`, a read-only subagent) does the sequential path apply.

- **Claude Code:** `SendMessage` for peer challenge and for resuming completed seats; continuity travels as the plan doc or diff named in the prompt, since the one `subagent_type` that inherits session history (`fork`) is gated off by default. An agent the *user* stopped refuses to resume via message and must be resumed from its own transcript panel — do not respawn a duplicate.
- **Headless (`claude -p`):** nobody can answer an escalation or a permission prompt. Record it as `BLOCKED: needs owner` in `checklist.md` and continue the other items — never guess what the owner would have wanted.
- **Antigravity / AGY:** details in `references/harness-facts.md` § Antigravity / AGY. Where AGY is reachable from a Claude Code lead, it also serves as a wide-context worker substrate (`aki-hands`).
  - **Run the script commands exactly as written above** (`~/.claude/skills/akiflow/scripts/...`): this file is deployed byte-identical to `~/.gemini/config/skills/`, and the installer pre-allows both roots in both renderings (expanded and tilde-literal), so the form you copy is never what gets denied.

Verified harness facts behind every flag named here: `references/harness-facts.md` — its § Worker invocation quick-facts is the lookup table (literal command, read-only mechanism, silent failure per lane); the rest of the file is why. Design record: `docs/arch/akiflow.md` in the akidevrule repo.

## Invocation scope

Explicit invoke only — akirule never auto-triggers this skill. When ordinary work makes the three activation conditions obvious, suggest `/akiflow` in a single line; do not self-invoke.
