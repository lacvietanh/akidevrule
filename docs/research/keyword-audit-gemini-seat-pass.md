# Keyword audit by a Gemini seat, before 3.10.0

Status: amended 2026-12-25

An audit of the unreleased 3.10.0 batch, then the eight lenses ([ref/keyword-audit.md](../ref/keyword-audit.md)) on the lines that audit changed. Reader: a Gemini chat in AI Studio (model Neon, mode MAX), connected to the Mac through AkiMCP, that wrote none of the lines.

- **Start time:** 2026-12-25, 07:14 +07.
- **Initial purpose:** the owner asked for an independent challenger and auditor on another model family before the release instead of patches after it, and for proof that the Gemini-specific rule still forbids inferring and fabricating after the trim of this version. Audited range: `20ac99d..f926dff` on the Mac, the same file contents as the working tree on the dev box (213 files, one tree hash).
- **Strategy:** a contract in the brief: a finding is a path, a quote of 40 to 200 characters and a named harm; a program compares every quote with the file; what was not opened is reported as not checked; a failed call is reported and ends the run. The coordinating session (`claude-opus-5-6`) then checked each finding in the files before keeping it.
- **Checklist:** the comparison of `payload/GEMINI.md` with `59bd5bd` and an attack on a candidate wording; the owner's standing instruction taken apart clause by clause; up to eight defects in the batch; the eight rounds on the new lines.

## Result

**The ban was not removed.** `payload/GEMINI.md` § 7 and § 9 hold every line they held at `59bd5bd`. What left with the former rule 11 is a hand-off prompt that asked a second agent to check factuality.

**The owner's standing instruction** has a rule line for each of its ten clauses. For most of them nothing makes the agent look at that line when it acts: the hooks check that a rule file was read and ask at deletes, discards and runs, not whether an ordinary edit stays inside the order. More rule text does not close that gap.

| Finding on the batch | Verdict |
|---|---|
| The `test-run` question refuses the `file:line` that `test.§0` accepts for question 3 | Kept: hook changed, new test case seen red, then green |
| `aki-maker` lists three of the four files the route gate asks for | Kept: one line added |
| `akiship` `S6` repeats the text of `release.B7` step 6 | Kept: replaced by the address and what the receipt holds |
| The architecture doc calls all hooks Claude Code-only | Kept: line corrected |
| `CLAUDE.md` names a prompt template that `payload/GEMINI.md` no longer has | Kept: example removed |
| The run gate fires mostly on inline code that writes | Dropped: `test.§0` states it, and the cost is one read per compaction segment |
| Every code edit loads `RULE-test.md`, stylesheets included | Dropped: recorded tradeoff of the owner's order to apply the test rule at its strictest |
| `test-run` fires above its ceiling | Dropped: recorded as the one exception, with the reason |

The coordinating session found one more while reading: the `GEMINI.md` template at the repository root told a reader without the global file to run the installer without asking.

| Round | Change |
|---|---|
| R1 `token` | `path` became `path:line` |
| R2 `recall` | a truncated tool result joins the failed, refused and empty ones |
| R3 `misfire` | "a tool or a vendor" fitted general theory: now "what a tool or vendor does now" |
| R4 `harness` | the root template spoke to any agent: now to an Antigravity or Gemini agent |
| R5 `Vietnamese` | "sets it" could point at the wrong noun in translation: now "sets HOME" |
| R6 `precedence` | when to drop an unproven claim and when to mark it is stated |
| R7 `test` | 0 changes. The auditor asked for "since the last compaction or edit"; `agent.A2` already orders that re-read |
| R8 `deletion` | the last sentence of `S6` removed: `release.B7` step 6 holds it |

**Last read.** The auditor read the final wording again: no contradiction with `payload/GEMINI.md`, `RULE-agent-behavior.md` or `release.B7` step 6, and no duty lost. Asked to break the hook's line test, it named four lines, each true: `monkeypatch.setenv` and `${HOME:-/tmp}` are fixed and stand in the test, the shorthand key and the destructuring read are recorded as limits in [arch/ask-back.md](../arch/ask-back.md).

**Verification.** 20 of 20 quotes of the first answer stand in the files. The Mac tree hash is the same before and after the audit, so the seat wrote nothing there. The auditor confirmed that the shorter `S6` loses no duty of the old one. Not checked: how a Gemini session behaves under the new § 7 wording.

## Decision

**Action:** the wordings are in `payload/GEMINI.md`, `GEMINI.md`, `payload/ask-map.json`, `skills/akiship/SKILL.md` and `claude/agents/aki-maker.md`; the hook change is described in [arch/ask-back.md](../arch/ask-back.md).

**No action:** the clauses with nothing at the moment of acting. A question at every edit fires on routine work and is answered by habit (`proportion.B3`). The audit by a second model family before a release is the control used here.

## Amendments

- 2026-12-25 · § Result: `payload/GEMINI.md` was rewritten later the same day ([gemini-helpfulness-bias-enforcement-3.md](gemini-helpfulness-bias-enforcement-3.md)). The bans on inferring and fabricating named here as § 7 and § 9 stand in its § 3 and § 6.
