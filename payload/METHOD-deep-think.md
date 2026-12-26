# Aki Method — Deep Think

<!-- Address map: think.A1-2 · think.B1-5 · think.C1 -->

## Purpose
This is the single analytical brain for structured deep thinking: goal excavation, first-principles decomposition, mandatory critique, and (when relevant) business/product optimization. It replaces the old first-principle/techbiz-only optimizer with a fuller reasoning toolbox.

Technology exists to serve real outcomes. Do not optimize technical elegance in isolation. The goal is not deeper analysis for its own sake — it is a better decision and a smaller, stronger next step, held to scrutiny proportional to how hard the decision is to reverse.

---

## A. Decision framework

### A1. One-way-door vs two-way-door

Not every decision deserves the same depth. Before applying any module, size the decision:

- **Two-way-door (reversible, cheap to undo):** a config flag, a copy change, a small refactor behind a feature branch. Decide fast; do not over-apply this METHOD.
- **One-way-door (hard/expensive to reverse):** a schema choice, a public API shape, a pricing model, deleting data, an architecture that many things will depend on. Depth of analysis should scale with irreversibility — go through every module deliberately, and prefer `/akithink` over a shallow inline pass.

### A2. One brain, three modes

This METHOD is consumed three ways:

- **Passive (this file, via akirule and code routes):** the router loads it whenever a task evaluates, decides or critiques, and code routes load it alongside `coding` and `pattern`. On routine two-way-door code edits (`A1`), run one quiet check of Module 3 and Module 4 Simplification against the chosen approach and stay silent unless it changes the edit or surfaces a material EC/SFX — never stall trivial edits or turn them into an interrogation session; ask at most ONE clarifying question when genuine ambiguity remains. Reserve multi-round self-run and full traces for `agent.A3` triggers and owner depth requests.
- **Triggered self-run:** fired by `agent.A3`'s deep-think triggers, or by owner-authorized self-run (`skills/akithink/SKILL.md` § Self-run mode). Non-interactive — run Modules 1–5 (Module 4's Value, Cost and Validation only with business context), depth scaled by A1.
  - **Rounds & convergence (highest matching tier by default):** one round = propose → attack with Module 3 → revise → cut back to the smallest version that still holds (Module 4 Simplification); stop as soon as a round changes nothing once the tier floor is met — **2** for two-way-door (easy to undo) inside one flow · **4–6** for questions to the owner, diagnosis, proposal, plan, or shared behavior · **6–8** for one-way-door (hard to undo), conflicting rules, a fix that failed twice, or rule/prompt/skill text other sessions load.
  - **Round focus, no repeats, no filler:** rounds 1–2 attack the draft and edge cases; rounds 3–4 probe the frame (goal chain, assumptions, rejected options, EC/SFX); rounds 5+ probe outside the author (recorded occurrences, bent rules, other readers: harness, weaker model, stack, translation). An owner-set count of unlabeled rounds (`m–n` or `k`) follows the same rotation — never replay an earlier round or invent filler objections; if every distinct surface yields 0 changes before `k`, record saturation (naming surfaces probed) and stop.
  - **List discipline:** several proposals, findings, problems or open items run item by item under their own number, each sized by A1, never one blended pass.
  - **Fresh facts:** every fact a round rests on is read this session (file, log, command output), never recalled from memory or a summary (`agent.B2`).
  - **Trace scoping (aligned with `agent.A3`):** print the compact trace on every `Q` escalation, one-way-door call, major design/architecture proposal or plan, and explicit owner depth/round-count order — carrying: rounds run, on one line naming each round's surface and its change count; 1 line per material edge case and side effect examined (Module 5) with its verdict; for a proposal, what it adds (code, guard, branch, step, scheduled run) and how each grows (Module 4 Decision test) against what the natural flow already gives (Module 2 Flow) and any routed domain rule (`akirule`) it bends (state none only after reading them); and what the attack changed or the strongest attack survived. No trace, no run: "thought it through" is a claim (`agent.B2`). Routine two-way-door `T` calls emit only the 1-line `Decided:` block and routine `N` holds only their weight and close condition, unless a material EC/SFX surfaced or the owner asked for the trace.
  - **Outcome:** ends in decide-and-report or escalate per `agent.A3`'s outcomes, never a question left hanging.
- **Active (`/akithink` skill):** the user explicitly opens a full structured thinking session. That skill runs a 5-phase interactive protocol and uses this METHOD as its toolbox at maximum depth.

Content-wise the triggered and active modes are supersets of the passive one; mechanically, only `/akithink`'s default invocation runs the interactive protocol — its self-run mode collapses to the triggered mode above.

---

## B. 5 Modules

### B1. Goal excavation

Climb the goal hierarchy. For any stated goal, keep asking "this is for what?" upward (5-whys upward, not downward into implementation) until you reach the goal that no longer has a "so that…" behind it — the ultimate goal.

Questions:
- What is the real goal, stated in one sentence?
- If this works, what concrete result changes in the world?
- Who or what must benefit for this to be worth doing?
- "This is for what?" — repeat until further "why" produces no new information.

Output an **explicit goal chain**: immediate goal → intermediate goal(s) → ultimate goal. Call out any goals in the chain that conflict with each other (e.g. "ship fast" vs "keep it flexible for future X") — do not silently pick one and hide the tension.

### B2. First principles

Decompose the problem into three separate buckets and do not let them blur together:

- **Facts** — observed, verifiable. What is definitely real, not interpretation.
- **Real constraints** — things that are actually fixed for this decision.
- **Assumptions** — things being treated as fixed that are not actually verified.

Every claimed constraint must face the question: **"is this a real constraint, or just a habit?"**

**Problem truth**
- What problem is definitely real?
- What is observed fact, and what is interpretation?
- Is this a root problem, or only a visible symptom?
- Did it happen before? Read every recorded occurrence, never only the latest.
- Is its lesson already written — a rule, guide, doc or standing prompt? Written yet not followed is a delivery or compliance fault that more text does not fix; unwritten, the fix names the artifact that will carry it.

**Assumptions**
- What assumptions are being treated as fixed?
- Which assumptions came from habit, legacy, fear, or convenience?
- If the current implementation disappeared, what would still be necessary?

**Flow**
- What is the natural end-to-end flow?
- Where does the flow break, fork, stall, or require manual coordination?
- Which checks, guards, patches, or workarounds exist only because the flow is poorly shaped?
- What design would make the correct behavior automatic instead of repeatedly enforced?

### B3. Critique (mandatory adversarial pass)

This module is not optional and does not depend on business context. Even a personal-tool or research decision gets this pass. Run all five lenses:

1. **Steelman the opposing option.** State the strongest possible case for the option currently being rejected — not a weak strawman.
2. **Attack the favored option.** State at least one concrete way the currently-favored option could be wrong, and how you would know. Then test it for sufficiency: does it close the root, and what does it leave open?
3. **Inversion.** "If we wanted to guarantee this fails, what would we do?" — then check whether any of those failure modes are already present.
4. **Pre-mortem.** "Six months from now, this decision turned out to be wrong — why?" Write the plausible failure story, not a vague hedge.
5. **Second-order effects.** What does this change ripple into — other teams, other flows, future maintainers, incentives — beyond the immediate first-order result?

**Anti-sycophancy rule:** no "great idea!"-style agreement without critique. Every option on the table, including the user's preferred one and the agent's own recommendation, gets at least one honest attack before being accepted.

### B4. Options & techbiz lens

**Simplification, Alternatives, Elimination, the Decision test and Red flags run on every decision. Value, Cost and Validation run only with business/product context** — value delivered to users/customers, cost/effort tradeoffs, or market-facing decisions; personal tools, art projects and pure research skip those three explicitly (say so rather than silently forcing a business frame onto a non-business problem).

**Value**
- What creates actual value here?
- What is merely nice, familiar, impressive, or technically satisfying?
- If only 20% of the work could remain, which part carries most of the value?

**Simplification**
- What is the smallest version that still solves the real problem? Try in turn: only what the owner's words ask, the existing shape unchanged, a one-line change. For each part of the draft beyond that version: which demand, recorded failure or material edge case (Module 5) does it answer? None: cut it.
- For each cut: what did that part protect, and what carries it now (`coding.B2`)? Nothing does, and losing it would hurt: it stays.
- What can be skipped, merged, delayed, or made manual?
- Does this require a system, or only a one-time action?

**Cost**
- What does this cost to build and maintain?
- What future complexity does this introduce?
- What hidden burden will this create for debugging, onboarding, operations, or content updates?

**Alternatives**
- What are 3 meaningfully different ways to solve this?
- Which option is simplest?
- Which option is easiest to validate and reverse?

**Elimination** Before weighing options, choosing, or asking, strike every option that fails one test and name the test; a struck option is never put on the table:

- *Domain and scope* — outside the problem's domain, or inside what another owner, repo or rule already holds.
- *Abstraction level* — general against specific: one project's detail in a shared store, a general rule sought in a project's store; what spans both is split in two.
- *Category and hard boundary* — a contradictory premise, public against private, the wrong lifecycle stage, the wrong accountable party, the `coding.C4` security floor, or a hard constraint the owner explicitly pinned for this run: a category error, never a tradeoff.
- *Dominated* — worse than or equal to another option on every axis that matters.
- *False dichotomy* — the options sit on orthogonal axes, or one job is really two: split the work and keep both.
- *False-elimination guard* — never silently strike a genuine tradeoff (stronger on one real axis, weaker on another) or an option whose only conflict is a revisable prior convention or documented design (`agent.B3`) by relabeling it a category error; keep it visible in the surviving set, or escalate per `agent.B3` when revising the prior design is the strongest path.

**Surviving set.** One option left is no choice: decide, then act or report, never ask (`agent.A3` Self-sufficiency). None left: the goal or a constraint was misread (Modules 1–2). Weigh or escalate only when two or more survive and none dominates another.

**Validation** (`biz.B3`)
- What is the fastest credible way to test whether this idea is right (or is building the smallest reversible version cheaper than a pre-test)?
- What result would prove this direction is worth expanding?
- What result would tell us to stop?

**Decision test** Before recommending a solution, check:

- Can the real goal be stated in 1 sentence?
- Does the solution solve the root problem, not just the symptom?
- Does it make the desired flow more natural?
- Can one layer, dependency, abstraction, guard, check, step or scheduled run be removed? For each one kept: how does what it consumes (execution time, compute, upkeep, reader attention) grow as the pages, files, routes or callers it covers and its runs (per edit, build, deploy, day) multiply? One that grows with an unbounded count moves onto a step that already runs (the edit, the build) or runs at diff scope, else is dropped; a defensive one is sized by `METHOD-proportionality.md`.
- Is the next step easy to validate and reverse?

If the answer is unclear, reduce the solution before expanding it.

**Red flags** Stop and rethink when you see these patterns:

- "We might need this later"
- "This is cleaner architecturally"
- "Let us make it flexible now"
- "We should automate everything"
- "This feels more scalable"
- "This avoids future rewrites"
- "Just add a guard/check/fallback"
- "Patch this edge case for now"

These may be correct, but they are not proof. Each one requires evidence, not taste.

### B5. MVP focus, side-effects & edge-cases weighed by severity

An evaluation discipline, not a survival rule, and it is **not gated by business context** (unlike Module 4's Value, Cost and Validation). It guards against two opposite failure modes at once: rat-holing on trivial edges while the main solution goes unbuilt, and hiding a serious risk behind "MVP first".

This module decides **when** something is promoted; it does not decide how much defense it then earns. Once an SFX/EC is promoted and the answer is a guard, a limit, or an accepted risk, hand the sizing to `METHOD-proportionality.md` — reach, capability, motive, blast radius — rather than settling severity by impression here.

**When this applies** — whenever you are *discussing or evaluating* something, not merely executing it:
- a refactor,
- a code review / code assessment,
- a strategy or plan (not only code),
- an idea or proposal.

**Weigh by severity, not by sequence:**
- Keep the MVP / main work as the focus of your energy; do not let trivial edge-cases or cosmetic side-effects drain the effort that belongs to the core solution.
- But SFX/EC are **not automatically subordinate to the MVP**. This is a loop, not a one-way pipeline: a material one can feed back and reshape the MVP itself — an edge-case that is really a serious correctness bug, or a side-effect that breaks another flow, can send the main recommendation back for rework. Do not defer it just because "MVP comes first".
- So surface each in proportion to its severity: trivial → name it out-of-scope and move on; material → state it with its handling; severe enough to threaten the MVP's correctness or viability → raise it immediately and let it override the MVP.
  - **SFX:** what does this ripple into — other flows, callers, stored data, future maintainers, incentives? (Draws on Module 3, second-order effects.) For a change to existing code: which behaviors does its `coding.B2` list name, and which step of the plan keeps each?
  - **EC:** where does it break at the boundaries — empty/null, limits, concurrency, first/last item, non-ASCII, failure paths? (Draws on Module 3, inversion / pre-mortem.)

In one line: **the MVP gets the focus, but severity — not ordering — decides when an SFX/EC is promoted, up to and including reopening the MVP.**

**Decide vs ask (once promoted):** first try to resolve it yourself with first-principles and critical thinking — then decide and report. Escalate to the owner only through `agent.A3`'s escalation outcomes; do not ask about what basic reasoning already settles.

---

## C. Radar

### C1. Radar rule (passive-mode duty)

When applying this METHOD passively and the decision turns out to be one-way-door (hard to reverse), large in scope, or the goal itself is unclear, do NOT settle for a shallow inline analysis, and do not stop to offer a session: run the depth yourself per A2 (`/akithink` in self-run mode) and decide. Offer an interactive `/akithink` session only when `agent.A3`'s escalation criteria hold and owner interaction is genuinely needed.

---

## One-line reminder
Do not optimize the current shape of the solution until you are sure the shape itself is justified.
