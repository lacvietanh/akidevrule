# Rename sweep, rule placement by load flow, growth estimate, one reading per term

**Start time:** 2026-12-15

**Initial purpose:** One page of a Nuxt web project crashed for every visitor for nine days after a release. Three questions: why every gate passed it, whether the fix belongs in this corpus or in a team's workflow guides, and which layer should hold each fix. Context at the time: corpus `3.9.0` plus an uncommitted working tree; the page's `<script setup>` was plain JS (no `lang="ts"`), and the project build ran no typecheck.

**Strategy:** Trace the incident commit by commit and seat by seat (worker, lead, challenger, release run); run a self-run deep-think per candidate fix, measuring wherever a measurement existed; take the owner's critique of the first proposal as a second input; draft each rule line in a read-only worker that tested every term against the corpus's other uses of it.

## Checklist

1. Cause: a refactor that moved every dialog onto a shared composable deleted a preload helper (`loadSwal`) and left one call to it at mount. The browser threw `ReferenceError`, the framework rendered its error page, and the server logged nothing because the error was client-side.
2. Why the gates passed it: the worker searched for the pattern the task targeted (`Swal.`), never for the name it removed; `vue-tsc` checks only `lang="ts"` SFCs and skipped 14 of the 23 page modules, this one included; the pre-ship smoke opened other pages; the post-deploy check used `curl`, and a prerendered page returns 200 regardless.
3. Rule check: `coding.B2` After says "confirm the intents you did not set out to touch still hold" and names no procedure for a removal. This repo's own `CLAUDE.md` already needed a "Change sweep" line for rule changes; nothing equivalent existed for code.
4. Measurements: `vue-tsc` with `checkJs` filtered to TS2304/TS2552 caught the removed name with 0 false positives across the repo; it does not see undeclared names in the template of a JS SFC; a template pass through `@vue/compiler-sfc` caught 3 of 3 injected template names with 0 false positives on 91 SFCs; a generic "removed definition still referenced" detector over 170 commits raised 33 flags, 1 true.
5. The owner's critique of the first proposal: it stacked a per-page browser sweep after every build and a scheduled CI sweep of production, without estimating how either grows ("what if there are 1,000,000 paths?"). `think.B4` asked only whether a check can be removed, never how a kept one grows, and `proportion` did not route on checks or scheduled runs. Seats that already load the corpus were about to receive restated copies of root rules. A summary used the word "cost", which reads as money when the point was execution time.
6. Wording: each line drafted over eight rounds, each candidate term grepped against its other uses in the corpus (`item` collides with `agent.A4` open items, `job` with `think.B4`'s "one job is really two", `run time` with runtime, `key` with a credential).

## Result

- **R1 — `coding.B2` Rename and removal sweep.** Here the text was the gap, not compliance: the worker did search, for the wrong pattern. A removal, rename or signature change is done only when a search for the old form itself finds no live reference; the command and hit count are the evidence.
- **R2 — `think.B4` Decision test, growth.** Every kept layer, guard, check, step or scheduled run gets a growth estimate over two axes, what it covers and how often it runs. One that grows with an unbounded count moves onto a step that already runs (the edit, the build) or runs at diff scope, else it is dropped; a defensive one goes to `proportion`. `think.A2` trace scoping prints the estimate, so a skipped estimate is visible.
- **R3 — `proportion` route.** The route clause and signals cover checks, monitors and scheduled runs, so a proposal to add one loads the method that ranks "impossible by shape" above "detected and alerted".
- **R4 — repo `CLAUDE.md`, one root per rule placed by load flow.** Before writing a rule, trace which reader loads which surface; write it once where every intended reader loads it; elsewhere an address only. A checklist item is the address plus one yes/no question, placed only at a fixed verification step of a reader that already loads the root.
- **R5 — repo `CLAUDE.md`, one reading per term.** Each term is read as every reader would read it (another stack, another harness, a weaker model, a translation, a summary) and replaced when a second reading or another domain's everyday meaning is plausible; one concept, one term.
- **Verification:** each line was grepped against its old wording and its terms against the tree (the Change sweep). The effect on agent behavior is **unverified**: no run since the change has removed or renamed code, or proposed a recurring check.
- **Corroborating links:** `CHANGELOG.md` [Unreleased] entry naming these five changes; `docs/arch/corpus-map.md` "Subtraction before abstraction" row.

## Decision

- **Action:** `payload/RULE-coding.md` `B2`; `payload/METHOD-deep-think.md` `A2` trace scoping and `B4` Decision test; `skills/akirule/SKILL.md` `proportion` route; `skills/akithink/SKILL.md` Phase 3 reduced to an address of `think.B4`'s gating line (it had restated the list and dropped the Decision test); repo `CLAUDE.md` § Rule authoring principles; `claude/agents/aki-maker.md` checklist line; `claude/agents/aki-maker.md` and `claude/agents/aki-hands.md` reading lists reduced to address plus heading.
- **Rejected:**
  - A per-page browser sweep after every build or deploy, and a scheduled CI sweep: execution time grows with page count, while a build-time static check catches the whole class once per build.
  - The generic dangling-reference detector: 1 true flag in 33, a noise rate that teaches agents to ignore it.
  - Restating root rules in seat manifests or team guides: a copy drifts from its root; a seat that lacks the root gets it added to its manifest.
  - Rewriting every existing use of "cost": each names its resource in context (tokens, a read, money), and R5 binds lines as they are written.
  - A numeric threshold for "unbounded": no evidence for a number.
- **Follow-up (outside this repo):** the project's build-time guard against undeclared names (its plain-JS SFCs moved to `lang="ts"` under a build typecheck, or a filtered check over them) is decided in that project.
- **Cross-references:** `docs/arch/corpus-map.md` lens rows; `docs/arch/rule-delivery-architecture.md` (the load flow R4 traces).
