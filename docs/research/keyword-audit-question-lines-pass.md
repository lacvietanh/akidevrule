# Keyword audit of the question-form lines and the rewritten `GEMINI.md`

- **Start time:** 2026-12-25, 09:50 +07.
- **Initial purpose:** eight resident reminder lines and one line of `coding.B3` had become questions, the route guard had gained a question after a compaction, and `payload/GEMINI.md` had been rewritten. The repository asks for eight rounds, one per lens ([ref/keyword-audit.md](../ref/keyword-audit.md)), by a reader that did not write the lines.
- **Strategy:** a Gemini chat in AI Studio (model Neon, mode MAX), read-only through AkiMCP, compared each new line with its old wording in the untouched copy. It had proposed first drafts of several lines; the final wording was not its own. The coordinating session (`claude-opus-5-6`) checked each finding in the files before keeping it.
- **Checklist:** one lens per round; then three questions: which condition was lost, which question "yes" can still answer, which line of `GEMINI.md` another surface already holds.

## Result

| Round | Change kept |
|---|---|
| R1 `token` | `agent.B1`: "which command of yours" missed a file made by an edit tool and a delete the owner named; now "which act of yours, or which of the owner's words name it". `agent.C4`: "do not write" left update and delete open; now "no change" |
| R2 `recall` | The router line for a Gemini model fired at the first act only; now at the first reply or act |
| R3 `misfire` | `GEMINI.md`: "no tool call" on a question forbade the lookup its own § 3 asks for; now "no state-changing call". The attempt before "I cannot" is bounded by `agent.B3` |
| R4 `harness` | The compaction question says to write the answers and retry in the same turn, and what to do when no record is readable |
| R5 `Vietnamese` | 0 changes |
| R6 `precedence` | `GEMINI.md` called every correction talk, against `agent.A3`, where a correction of ordered work resumes it; now only a correction of an act nobody ordered. `[RULES]` lists the resident rules plus what was read |
| R7 `test` | `agent.A4` and `agent.B2` each kept one question that "yes" could answer; both now ask which part is missing or which part shows it |
| R8 `deletion` | The fourth question of `GEMINI.md` removed: `agent.A4` and its own § 4 hold it |

**Not kept.** The auditor read as lost a clause of `agent.A3`, "redirect only a question you could answer yourself"; the new wording holds it, since a kill-test now ends the question only when its fact is missing. It reported `skills/noyap/SKILL.md` as unopened; that skill does hold the line on lasting shape that left `GEMINI.md`.

**Verification.** The findings above were confirmed by reading both wordings. Not verified: whether the questions lower the rate of the faults they name.

## Decision

**Action:** `payload/GEMINI.md`, `payload/RULE-agent-behavior.md`, `skills/akirule/SKILL.md`, `claude/hooks/aki-route-guard.mjs`, `claude/hooks/aki-compact-reread.mjs`.
