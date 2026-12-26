# Point-and-call: the name, the lines real violations changed, and their keyword audit

Status: amended 2026-12-26

The decision and the eight lenses of [ref/keyword-audit.md](../ref/keyword-audit.md) for the changes of 2026-12-26. The counts and the two cases behind them are in [agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments, 2026-12-26.

- **Start time:** 2026-12-26, 05:40 +07.
- **Initial purpose:** the owner ordered the open holes fixed with a Fable 5.2 advisor, without turning everything into machinery, asked for a name for "a question at the act, tried before a machine" that works in rule text, developer talk and UX, and asked that patterns be judged by real violations, because some demands are repeated only to be safe.
- **Strategy:** count violations apart from precautions; one read-only advisor (Fable 5.2, eight rounds) on the counts, the raw rows and the rule text; the name tried on two smaller models; eight rounds by a reader (`aki-challenger` on Sonnet, read-only) that wrote none of the lines and did not get the reasons.
- **Checklist:** 333 messages classified; the harness sentence searched in three Claude Code binaries; one incident read in its raw transcript; the name tried on Haiku and Sonnet; the audit; nine cases replayed.

## Result

**R1. What changed, and which violation it answers.**

| Line | Fault it had | Violations |
|---|---|---|
| `agent.B7` table, sixth row | the harness offers a closing slot for an approval question and nothing asked whether the question should exist | the largest group: 19 needless questions or hand-backs |
| `agent.B2` closure | "reported as a miss" allowed an agent to report doable work instead of doing it, against `agent.A4` | an ordered count of eight rounds reported as "6 to 7" |
| `agent.B1` delete question | named a path and a delete, not a value and an undo | a setting cleared on the owner's live account on a guess |

**R2. What did not change.** Reply length and unclear codes (27 violations): `agent.A4` and `noyap` already ask the right question and were broken minutes after being read, so more text would not help. Quota, delegation, "keep the rules", overthinking, compaction: nearly all precautions. No rule on test accounts and nothing new in `release.B11`: the live check wrote, restored and read back correctly.

**R3. The name.** The same instruction, "at this step, use a <term>", was given to Haiku and Sonnet for the clean-up after a live test.

| Term | What they wrote | Verdict |
|---|---|---|
| point-and-call · "chỉ mặt gọi tên" | each item named by path, id or origin before it is removed, in both languages and both models | chosen; "yes" cannot answer it |
| nudge | "consider checking", "review what was left" | rejected: a soft reminder; also a word for dark patterns |
| wake question | one good question, one that "yes" answers | rejected: names the effect, and `akiauto` uses "wake" for a timer |
| anything with "ask" | not tried | rejected: reads as asking the owner, the largest violation |

The railway practice is described at https://en.wikipedia.org/wiki/Pointing_and_calling (read 2026-12-26), which reports a 1994 study by Japan's Railway Technical Research Institute with almost 85 percent fewer mistakes on simple tasks. That figure is about people, not models.

**R4. The rounds.** Verdict: pass with conditions; every condition was taken.

| Round | Finding | Change |
|---|---|---|
| R1 `token` | in `ux` the name stood for a dialog the user only clicks, a second meaning | the name is kept for the dialog where the user types the object's name |
| R2 `recall` | "before reporting a multi-step task complete" misses a partial report | "before the closing report" |
| R3 `misfire` | the router signal "a reminder that keeps failing" fires on an app's reminder job | "an ignored rule reminder" |
| R4 `harness` | 0 changes; the quoted harness sentence sits only in the Claude file | |
| R5 `Vietnamese` | "chỉ mặt gọi tên" also means singling a person out | kept: both models read it as naming each thing exactly |
| R6 `precedence` | the new table row could suppress an ask that is due, and drop the agent's own clean-up | asks which words of the owner settled it; "what the order needs is done" |
| R7 `test` | "set that value" passes when someone else set it again later | "last set that value" |
| R8 `deletion` | "report blockers early": no other line says "early" | accepted: no violation came from a late blocker |

**R5. Replay (predicted by the reader, not observed).** Before the corrections seven of nine cases held; the publish that must still be asked and the partial report did not. The reader then read the corrected words in place: all nine hold.

- **Verification:** the installer smoke, `release_lint.py --latest`, `plan_lint.py` and `scythe.py` on the changed tree. Whether replies hand back less work is not verified.

## Decision

**Action:** `payload/METHOD-proportionality.md` § B3 (root of the name), `payload/RULE-agent-behavior.md` § B1 and § B2, `claude/CLAUDE.md` § Claude Code harness overrides, `payload/METHOD-ux-psych.md` § D2, and the places named in `CHANGELOG.md` § 3.10.0.

**Reopen** the table row when the sentence leaves the Claude Code binary; the `agent.B1` wording on a second undo of something the agent had not made.

## Amendments

- 2026-12-26 · § R2: at most 2 of the 27 length and clarity rows came after `agent.A4` got its present question, so that question is unmeasured, not shown to fail. The four kinds with 17 rows together that § R2 leaves out, and the corrected counts, are in [agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments, last count entry of 2026-12-26. The lines stay as they are.
