# Subtraction over addition — conflict elimination, induced complexity, and inputs for the next corpus wave

Status: amended 2026-12-26

**Start time:** 2026-12-21

**Initial purpose:** Distill the "subtraction over addition" systems philosophy from a real multi-turn MCP web-chat failure (and its subject matter: urban traffic paradoxes where removing capacity or options improves global throughput) into a durable research record for `AkiDevRule`, preparing the upcoming audit and improvement wave across `RULE-agent-behavior.md` (`agent`), `METHOD-deep-think.md` (`think`), `METHOD-audit-subtraction.md` (`subtract`), `METHOD-proportionality.md` (`proportion`), and `METHOD-audit-flow.md` (`flow`). Context: `AkiDevRule` working tree at `119e32d` (post-`3.9.0`), with `payload/RULE-agent-behavior.md` at `23,290 B` (`710 B` under the `24,000 B` Antigravity per-file cap), `payload/GEMINI.md` at `12,943 B`, `skills/akirule/SKILL.md` at `19,128 B`, and `21` payload files totaling `278,025 B`.

**Strategy:**
1. Separate the two distinct mechanisms bundled under "subtraction" in traffic/systems theory (Braess's Paradox vs Induced Demand / Traffic Evaporation), plus Price of Anarchy, Psychological Asymmetry, and the two hard boundary conditions where subtraction backfires.
2. Cross-check those mechanisms against `AkiDevRule`'s own empirical records (`agent-painpoints-oct28.md`, `question-vs-action-oct20.md`, `rule-delivery-second-hop-sep29.md`, `rule-delivery-force-load-sep25.md`, `gemini-helpfulness-bias-enforcement-2.md`, `proportionality-subtraction-aug6.md`, `modern-web-guidance-coding-think-auto-mode.md`) and live payload/tool-surface measurements.
3. Run 8-round `/akithink` self-run passes across four separate questions (platform/model limits, mechanism-fixable operations, persistently failing prose/guides/tool descriptions, and high-ROI priorities) before converging.
4. Record concrete, subtraction-first design inputs for the upcoming rule wave without editing `payload/` or `skills/` in this round.

**Checklist:**
1. Extracted verified mechanisms and boundary conditions from the observed session and cross-checked against public systems/economics principles.
2. Measured live byte sizes across `payload/*.md`, `skills/*/SKILL.md`, and downstream MCP/guide surfaces.
3. Re-read empirical compliance, routing, and bias-control records in `docs/research/`.
4. Completed 8-round `/akithink` triage (converged Round 7, saturated Round 8) separating host/model limits, trust-boundary mechanisms, and prose anti-patterns.
5. Recorded target-file inputs and dogfood constraints for the upcoming wave; registered this record in `docs/index.md`.

**Result:**

### 1. The "subtraction over addition" philosophy — mechanisms and boundaries

"Subtraction outperforms cumbersome addition" is not a slogan; it bundles two independent systems mechanisms plus one behavioral bias, bounded by two hard failure conditions:

| Concept | Mechanism | Systems / agent-corpus translation |
|---|---|---|
| **Braess's Paradox** (e.g. closing direct left turns / median-blocking an urban intersection) | Adding an option/shortcut in a multi-actor network creates crossing conflict; local Nash optimization degrades global throughput. Removing the conflicting option adds minor local friction to eliminate crossing stalls and raise global flow. | Adding a counter-clause, fallback, or mode to an already dense instruction set creates crossing conflicts in model attention (e.g. `question-vs-action-oct20.md`: 79 limit clauses colliding with 20 push clauses across 11 edits). Removing conflicting branches beats adding a meta-rule to arbitrate them. |
| **Price of Anarchy** | The gap between unconstrained local optimization and Social Optimum grows with every extra degree of freedom competing for a shared resource (road space, memory, context window, attention). | Every extra optional step, fallback path, or tool-description caveat competes for finite attention and tool-approval budget, degrading compliance on load-bearing rules. |
| **Induced Demand & Traffic Evaporation** (e.g. Seoul Cheonggyecheon expressway demolition, ~170,000 vehicles/day, 2003–2005) | Addition assumes workload/failure demand is fixed; adding capacity (lanes, layers, guards, checks) induces new load and technical debt. Removing bloated capacity evaporates a large fraction of the friction it supposedly handled. | Stacking defensive rules, multi-step bootstrap checklists, and tool-output reminders induces context bloat, faster compaction, approval fatigue, and even external prompt-injection false positives; removing redundant layers evaporates downstream friction. |
| **Psychological Asymmetry** (Addition Bias) | Subtraction inflicts immediate, localized pain and blame risk (Chesterton's Fence fear), while its gain is diffuse and delayed. Addition feels immediately proactive and tangible, hiding quadratic interaction cost `n(n-1)/2` until congestion hits. | After an agent blunder, adding a "NEVER do X" bullet feels like fixing the incident; deleting or refactoring two old bullets feels risky. Over dozens of incidents, resident prose hits physical caps while error rates plateau. |

**Two hard boundary conditions where subtraction backfires:**
1. **Conflict/artificial load vs real core capacity:** Removing an intersection works only when congestion stems from flow conflict or artificial demand, and when the remaining path has room so the bottleneck does not simply shift 200 m downstream. Cutting real safety invariants (`coding.C4`, `agent.B3` platform-capability floor) or core structural capacity breaks the system.
2. **Absorption channel required (the BRT prerequisite):** Tearing down a high-volume expressway works only when an absorption channel (public transit / BRT) takes the displaced load. Removing a load-bearing prose rule without a replacement absorption mechanism (a Rung-1 shape redesign, Rung-2 trust-boundary gate, or Rung-3 detector) causes an immediate supply break — already observed in `rule-delivery-force-load-sep25.md` (organic recall fell to ~18% when auto-load was removed without a replacement gate) and `question-vs-action-oct20.md` (relocating `agent.A3` kill-tests out of resident core fails on hosts with no forced-load mechanism).

### 2. Empirical isomorphism in `AkiDevRule` and MCP/guide surfaces

The corpus's own measured history already exhibits all four effects above:
- **COMPLY-fail dominates LOAD-fail (`agent-painpoints-oct28.md`):** Across 33,051 baseline turns and 37,201 remeasure turns, `19/20` top complaint clusters are governed by the always-resident core (`RULE-agent-behavior.md`), decidable rows split `44` COMPLY-fail vs `3` LOAD-fail, first-reply `[RULES]` receipts did not reduce corrections (Mac `sonnet-5-5` `1.82` with receipt vs `1.05` without; `opus-5-5` remeasure `0.92` vs `1.02`), and post-compaction receipt rate stayed flat (`0.311` vs `0.339`) even after installing a compaction notice hook. Adding prose to a COMPLY-fail hits diminishing or negative returns.
- **Oscillating addition (`question-vs-action-oct20.md`):** `11` consecutive edits on `agent.A3` accumulated `108` clauses (`79` limit, `20` push, `9` both) — every over-act added a limit, every over-ask added a push — and `agent.B1`/`§0` actively caused a second unauthorized edit on a correction turn.
- **Ritual compliance without execution (`rule-delivery-second-hop-sep29.md`):** Importing the router raised `[RULES]` receipts from `36%` to `81%`, while actual reads of routed files stayed flat (`56%` → `57%`, organic recall ~`18%`). Only a zero-hop mechanism (`PreToolUse` `aki-route-guard.mjs`) moved actual enforcement (subagent partial rule reads fell from `28/5,203` to `3/7,754` in `agent-painpoints-oct28.md`).
- **Ceiling-blind prose tests (`gemini-helpfulness-bias-enforcement-2.md`):** Single-turn trap suites scored `6/6` with `136` lines of `GEMINI.md`, `110` lines, and `0` lines (null control), confirming that real bias erupts under long multi-turn context noise and competing instructions — the exact Price-of-Anarchy regime.
- **Upfront attention saturation (measured 2026-12-21):** Resident core `RULE-agent-behavior.md` stands at `23,290 B` (`97%` of the `24,000 B` Antigravity cap), `GEMINI.md` at `12,943 B`, `akirule/SKILL.md` at `19,128 B`, total `payload/*.md` at `278,025 B` (`21` files), and total `skills/*/SKILL.md` at `123,144 B` (`13` files). In a web MCP session, upfront rule-context assembly (~`90 KB`), tool-state/guide dumps (`66.6 KB`), and tool schemas (`31.4 KB` across `38` tools) consume ~`188 KB` before user work begins — actively amplifying model attention drops and multiplying per-call confirmation popups on interactive web hosts.

### 3. Three-layer triage for recurring failures (separating prose, mechanism, and host limits)

| Layer | Examples observed | Why prose fails | Right response |
|---|---|---|---|
| **1. Closed host / platform runtime** | Hidden parallel rollouts firing real MCP writes concurrently; silent history drop of errored turns after side-effects; per-call confirmation cards with no Allow-All that fragment one turn into N micro-turns. | Upstream of the model prompt; parallel rollouts cannot see each other and erased turns never enter context. | Isolate by surface choice (forbid irreversible MCP writes on unstable consumer web surfaces); defend downstream at trust boundaries. |
| **2. Model priors amplified by context noise** | RLHF verbosity (`[FLUFF]`), polite over-asking, closure-confabulation (claiming done despite tool errors), attention drop over returned tool results. | First clear root rule helps, then further wording edits plateau (`44:3` COMPLY-fail) and add Braess conflict. | Stop stacking prose; shrink resident/bootstrap noise; enforce critical checks mechanically; accept irreducible floor with `/noyap` + adversarial verification on high-stakes tasks. |
| **3. Mechanism & flow-shape defects** | Unserialized concurrent state-changing ops (e.g. cold browser open race); brittle exact-URL fast-paths breaking on HTTP redirects; upfront mega-dumps in state/bootstrap tools; imperative strings in tool outputs tripping host firewalls. | Asking a model to remember locks, skip broken paths, or ignore noisy tool outputs is Rung-0 wishful thinking. | Reshape the flow (`proportion.B3` Rung 1) or enforce once at the trust boundary (Rung 2), then **delete** the prose workaround. |

### 4. Design inputs for the upcoming rule-improvement wave (target map)

**Dogfood constraint (mandatory for the wave):** Do NOT add a new `METHOD-*.md` file to `payload/` — creating a 22nd file to preach subtraction violates the principle itself. Every change below lands by merging/sharpening existing sections with a **net-zero or net-negative byte budget** on `RULE-agent-behavior.md` and `GEMINI.md`.

| Target file | Current gap exposed | Subtraction-first improvement candidate for the upcoming wave |
|---|---|---|
| `payload/RULE-agent-behavior.md` (`agent`) & `payload/GEMINI.md` | `23,290 B` resident core sits at `97%` of cap; COMPLY-fail incidents still tempt adding another prose clause instead of retiring/replacing. | Establish a strict **net-zero / replace-before-add rule** for resident core and `GEMINI.md`: no new clause without retiring a duplicate/conflicting clause or proving a LOAD-fail; explicitly distinguish COMPLY-fail (needs mechanism or subtraction, never more wording) from LOAD-fail. |
| `payload/METHOD-deep-think.md` (`think`) | `B2 Flow` and `B4 Simplification` ask what can be deleted, but lack the **Braess conflict check** and the **Absorption-channel boundary** (when subtraction backfires). | Sharpen `B2 Flow` / `B4 Simplification` with two compact checks: (1) identify which existing option/branch/freedom creates crossing conflict (Price of Anarchy) before adding layers; (2) verify the absorption channel before cutting a load-bearing control so subtraction never turns into a supply break. |
| `payload/METHOD-audit-subtraction.md` (`subtract`) | `B1` sweeps code, abstractions, guards, CSS, dependencies, docs, content, leftovers, and tests — but has **no explicit pass for instruction/prompt/guide/tool surfaces** (rules, `CLAUDE.md`, guides, MCP tool descriptions, bootstrap chains), and `B3` Chesterton's Fence does not explicitly require naming the absorption channel for load-bearing prose. | Add an **Instruction & Tool Surface** row to `B1` (auditing redundant clauses, conflicting limit/push pairs, upfront bootstrap bloat, and prose trying to enforce Rung 1–2 invariants) and pair `B3` with the absorption-channel check before removing load-bearing controls. |
| `payload/METHOD-proportionality.md` (`proportion`) | `B3` classifies client-side code limits as "UX, never enforcement", but does not state the same epistemic boundary for **prose rules / prompt warnings**. | State in `B3` alongside client-side limits that **prose rules and tool-description warnings are guidance, never enforcement** against COMPLY-fail, race conditions, or hostile/buggy hosts — preventing prose additions from being counted as Rung 1–2 controls. |
| `payload/METHOD-audit-flow.md` (`flow`) | `A1`/`B4`/`B6` target repeated guards and patches well, but do not explicitly name **oscillating/competing rules & multi-mode friction** (Price of Anarchy across host surfaces, e.g., a 9-step bootstrap hitting a per-click approval UI). | Add crossing-conflict / host-surface mismatch to `B4`/`B5` (detect when one universal bootstrap or competing limit/push pair taxes normal runs or breaks on constrained hosts) so redesign removes the conflicting branch rather than adding conditional patches. |
| `CLAUDE.md` (repo authoring) & `docs/arch/corpus-map.md` | Authoring principles enforce one root and deletion test, but have no explicit byte/surface cap guard for resident instruction files or COMPLY-vs-LOAD gate before new rule text. | Reinforce the COMPLY-vs-LOAD gate in authoring review: before adding rule prose, require proof that the failure is a missing rule (LOAD/content gap) rather than an ignored resident rule (COMPLY-fail). |

### Verification
- Verified directly from disk on 2026-12-21: all byte counts (`payload/*.md`, `skills/*/SKILL.md`, `RULE-agent-behavior.md`, `GEMINI.md`, `akirule/SKILL.md`), all empirical figures cited from `docs/research/*`, and live telemetry of the triggering MCP web-chat incident (dual-rollout timestamps, dropped-turn archive, approval-card turn fragmentation, and concurrent open/close failures).
- **Unverified:** The concrete wave candidates in § 4 are pre-wave design inputs; their net compliance effect and byte savings will only be verified during and after the upcoming rule wave (measured against `akistrict_extract.py` / `second_hop_audit.py` and live multi-turn sessions).

### Corroborating links
- [agent-painpoints-oct28.md](agent-painpoints-oct28.md) — 44 COMPLY-fail vs 3 LOAD-fail; 3.9.0 remeasure
- [question-vs-action-oct20.md](question-vs-action-oct20.md) — 11 edits / 108 oscillating clauses on `agent.A3`
- [rule-delivery-second-hop-sep29.md](rule-delivery-second-hop-sep29.md) — receipt ritual vs actual reads; `PreToolUse` gate
- [rule-delivery-force-load-sep25.md](rule-delivery-force-load-sep25.md) — regression when auto-load removed without absorption channel
- [gemini-helpfulness-bias-enforcement-2.md](gemini-helpfulness-bias-enforcement-2.md) — 6/6 null control proving single-turn bias tests are blind
- [proportionality-subtraction-aug6.md](proportionality-subtraction-aug6.md) — origin of `METHOD-proportionality.md` and `METHOD-audit-subtraction.md`
- [rename-sweep-rule-placement-dec15.md](rename-sweep-rule-placement-dec15.md) — growth estimate per kept mechanism; one root per rule
- [modern-web-guidance-coding-think-auto-mode.md](modern-web-guidance-coding-think-auto-mode.md) — resident core near 24 KB cap; persistent "before asking" reminders despite resident `agent.A3`

**Decision:**
- **No action on `payload/` or `skills/` in this round:** Deliberate preparation record ordered by the owner to establish the theoretical and empirical spine before modifying any rule or method file.
- **Follow-up:** Seed the upcoming subtraction-first audit and refactor wave targeting `agent`, `think`, `subtract`, `proportion`, and `flow` under a net-zero/net-negative resident byte budget and zero new `METHOD-*.md` files.
- **Cross-references:** `docs/index.md`, `docs/arch/corpus-map.md`.

## Amendments

- 2026-12-26 · § 4: the six candidates are settled, so the table is no longer open work.
  1. Core and `GEMINI.md`, net-zero rule: not adopted. A strict byte balance can push out a line that still holds. The repo's `CLAUDE.md` already budgets lines by the count of real violations and asks two questions before any machine; `think.B2` says that more text does not fix a rule that was written and not followed.
  2. `think`, conflict check and absorption channel: the conflict check is `think.B2` Flow (which guards exist only because the flow is badly shaped). The absorption channel is now a question of `think.B4` Simplification, and every round ends with it (`think.A2`).
  3. `subtract`: `B1` has a row for instruction files, skills, prompts and tool descriptions; `B3` asks what carries a removed protection afterwards.
  4. `proportion.B3`: done on 2026-12-25 as point-and-call: a reminder is a question at the act, never enforcement.
  5. `flow`: no change. `flow.B4` and `flow.B5` already ask which guard taxes every normal run and where one path carries too many modes.
  6. Repo `CLAUDE.md`, delivery against compliance: done by "Point-and-call before a machine" and `docs/ref/keyword-audit.md`.
