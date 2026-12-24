# Keyword audit of the two-depths rule lines

Eight lenses ([ref/keyword-audit.md](../ref/keyword-audit.md)) on every rule and skill line that differs from commit `20ac99d`, run by one independent read-only subagent that wrote none of them. No reader on another provider took part.

- **Start time:** 2026-12-24, 21:15 +07.
- **Initial purpose:** the audit [ref/keyword-audit.md](../ref/keyword-audit.md) asks for, on every rule and skill line of the working tree that differs from commit `20ac99d`, with weight on what [the pass of 2026-12-23](keyword-audit-ask-back-pass.md) did not see.
- **Strategy:** the auditor got the old and new lines and the lens table, not the authors' reasoning. Auditor: a Claude Code subagent, `claude-sonnet-5-6`, read-only. The wording of this batch was set by the coordinating session, `claude-opus-5-6`; the reviewer named under R6 and R8 was `claude-fable-5-2`. Neither Codex nor Antigravity was used: the machine has no Codex, and `agy` refused every command with "account not eligible, verify your account". The owner then took that pass out of the work.
- **Checklist:** pass 1, the eight rounds over the changed lines; pass 2, the same rounds over the six lines reworded after pass 1, and condition (c) checked against the code of the three commands.

## Result

| Round | Pass 1 | Pass 2 |
|---|---|---|
| R1 `token` | 0 changes | 0 changes |
| R2 `recall` | 0 changes | 0 changes |
| R3 `misfire` | `claude/CLAUDE.md` "a turn that starts a program is not one" also fits `grep`, which `akirule` calls a lookup. Reworded | 0 changes |
| R4 `harness` | `akirule` rule 2 named Claude Code alone as the gate. Reworded. `akihelp` left out a smoke and a CI step. Reworded | 0 changes |
| R5 `Vietnamese` | 0 changes | 0 changes |
| R6 `precedence` | The light depth of `test.§0` skipped question 5, the only one that forbids a delete outside what the run created: condition (c) added. A senior reviewer in the same run found the same hole independently and called it a blocker | Condition (c) let a teardown that removes `$HOME` through when the preload made that home, the shape `test.B3` forbids and the loss of 2026-12-22 took: the path is now never read back from a variable by the test code, and a failed create call ends the run first. Question 5 allowed a test's target only as a path, which forbade a suite to stop its own server: a kill of a process the run spawned is named there now |
| R7 `test` | "an installer, a script" also fitted the project's own smoke, so its depth was undecided. Reworded. The `B2` address in condition (b) asked for more than (b) does. Dropped. `ui.D3` "class read" could be given without naming a class. Reworded | "an installer or any script that is not that command" could read as any run that contains an installer: now "any installer or script that is not that command" |
| R8 `deletion` | 0 changes by the auditor. The reviewer found the last sentence of the `test.B1` addition implied by the one before it. Cut | 0 changes |

Not changed: rule 2 of `akirule` loads `test` for a script that only prints; the auditor asked for no rewording.

**Depth table after the changes.** The two suites and the linter probes owe questions 3 and 4. The same command with an argument, a pasted workflow step, a bare test file outside its preload, an installer, `npm test` with an inherited temp folder and `suite_lint.py` run as a CI step owe all eight. So does a suite with its own home whose teardown runs `git clean -fdx` or `pkill`, or whose test overwrites a tracked file; question 5 then forbids it. A `coverage/` folder the runner writes changes nothing.

**Verification.** No duty of an old line was lost. Every delete, overwrite and kill reachable from the two suites and the linter probes was read at its line: each lies below a folder the run made, none reads its path back in test code, and no process is killed beyond the run's own children. The installer's `git status`, which could refresh the repository's `.git/index`, runs without optional locks in the smoke since this pass. The wordings adopted from pass 2 were read again by the reviewer, not by the auditor. That reading cleared the blocker and changed two more: a kill goes by a PID `test.B3` allows, because a kill by port or by name can take the owner's process, and a run that reaches a host, a database or another service it did not start owes all eight, because only question 6 stops it. The auditor read these two last: no contradiction with `B1` to `B3`, and no row of the depth table changes. The `coverage/` exception then moved back beside the delete clause it belongs to, with no word changed in meaning.

## Decision

**Action:** the wordings above are in `payload/RULE-test.md`, `payload/RULE-ui-pattern.md`, `claude/CLAUDE.md`, `skills/akirule/SKILL.md` and `skills/akihelp/SKILL.md`.

**Follow-up:** none. The pass by a reader on another provider was dropped by the owner on 2026-12-24 ([the plan](../plan/done/ask-back-at-critical-acts.md)).
