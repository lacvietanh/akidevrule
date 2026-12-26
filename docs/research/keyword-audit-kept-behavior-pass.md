# Keyword audit of the kept-behavior rule, and why it stands where it stands

The decision and the eight lenses of [ref/keyword-audit.md](../ref/keyword-audit.md) for `coding.B2` "Kept behaviors" and "After", with the lines that point at them. The incidents and their evidence are in [agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments, 2026-12-25, code P29.

- **Start time:** 2026-12-25, 13:06 +07, when the case behind the order was proven.
- **Initial purpose:** the owner asked where in the corpus "a later change broke a working feature" belongs, and named three moments: planning a new batch, before calling work done, before shipping. The rule already existed (`coding.B2` "After", since 2026-07-13) and was broken anyway.
- **Strategy:** find what the rule asked and whether it was in context when it was broken; compare the options; replay ten recorded incidents against the new words; eight rounds by a reader (`aki-challenger` on Opus 5.6, read-only) that wrote none of them and did not get the author's reasons.
- **Checklist:** `git log -S` for the age of each line; the transcripts of the three breaking commits that can still be read, for the last whole read of `RULE-coding.md` and the last compaction; ten incidents; the eight rounds; a second read of the corrected words; the hook test and the installer smoke.

## Result

**R1. Two faults, not one.** "Confirm … still hold" is answered by "yes", and the look before the edit named the callees only, never the callers or the other users of a shared state. At all three readable commits a compaction lay 3, 4 and 31 minutes before the commit and the rule file had not been read again, so at "done" the line was not there to be broken.

**R2. Options.**

| Option | Verdict |
|---|---|
| Ask for a list found by search before the design, and one fact per line before "done", at `coding.B2` | chosen: each answer is a place, a path, a test or a run (`proportion.B3`); the same list then serves all three moments |
| Ask again before "done" in `agent.B2` | chosen, as one address and one question: it is the only surface that survives a compaction |
| Ask it of a plan (`think.B5`) and of the whole accumulation (`release.B7` step 7) | chosen, as addresses |
| Leave it in `flow.B1` only, where the list stood | rejected: a small fix never loads that file, and the refresh was broken by a one-line fix |
| Repeat the reminder in more files, or in capitals | rejected: written and not followed is no lack of text (`think.B2`) |
| A hook at commit or at "done" | rejected: no program can compute which behavior was lost, and the agent would be stopped on routine work |
| A test for every kept behavior | rejected: `test.A1` keeps its bar; a path read or a run is enough where it settles the doubt |
| A rule that an idle-looking screen must show the age of its data | not added: one case; reopen on a second |

**R3. Replay (predicted by the reader, not observed).** First draft: five of ten caught, one only at the release gate, one uncertain, three missed. After the corrections the refresh, the hidden checkbox, "no figures yet" and the moved results are closed; the PDF contract is closed once a test may fake none of the path; blank tabs are found at the list. Still missed by reading: Space after a click elsewhere, the empty phone companion, the quota reset in mid-week. Terminal copy is stopped at the release gate, by the older "unverified" rule. These four need one real use, which `coding.B3` rung 5 owns.

**R4. The rounds.**

| Round | Finding | Change |
|---|---|---|
| R1 `token` | the search list named neither an event nor a place | "timer or event", "old form or place" |
| R2 `recall` | several signals for one concept in the router row | two cut; "regression", "it worked before" and two Vietnamese terms stay |
| R3 `misfire` | "a format" excused a changed date or encoder format; "nothing calls yet" excused a new listener | "whitespace", "not wired in yet" |
| R3 `misfire` | a test renamed with its code read as a changed behavior | "whose stated result had to be rewritten" |
| R4 `harness` | the Gemini question on codes also stripped evidence from a worker's report to its lead | limited to a reply to the user |
| R5 `Vietnamese` | 0 changes; negations and the added signals checked | |
| R6 `precedence` | "something that already worked" let a fix of a faulty check answer "not applicable" | "existing code" at all three addresses |
| R6 `precedence` | the hook's sentence on installers was narrower than `test.§0` question 5 | it points at the question and asks which case allows the run |
| R7 `test` | the list had no home, and "must survive" let the author leave out what the design breaks | "in the plan or session file, else in the reply", "per behavior found" |
| R7 `test` | a path read while the flag is idle, or a mocked test, passed as a fact | "during and after other uses of the same state", "fakes none of that path" |
| R7 `test` | akiflow's verifier was handed the list and told to do nothing with it | it answers "After" for each line |
| R8 `deletion` | `akiship` `S7` repeated `release.B7` step 7; `flow.B1` restated the root's timing | both are addresses now |

**Verification.** `scripts/test-aki-ask.mjs` 214 of 214; `scripts/test-install-smoke.mjs` red once (the resident file 54 bytes over its 23,500-byte target), green after the closing question was shortened and one parenthesis that its own heading repeats was cut from `agent.B5`. Whether an agent now writes the list, and whether the list is complete, is not measured.

## Decision

- **Action:** `payload/RULE-coding.md` § B2 · `payload/METHOD-deep-think.md` § B5 · `payload/METHOD-audit-flow.md` § B1 · `payload/RULE-agent-behavior.md` § B2 · `payload/RULE-release.md` § B7 · `skills/akiflow/SKILL.md` § Step 5 · `skills/akiship/SKILL.md` · `claude/agents/aki-maker.md` · `skills/akirule/SKILL.md` · `payload/ask-map.json` · `payload/GEMINI.md` § 6.
- **Reopen:** a P29 case after the install in which the list was written and the break was not on it, or no list was written.
- **Cross-references:** `docs/arch/corpus-map.md` § Cross-cutting lens.
