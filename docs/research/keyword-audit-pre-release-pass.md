# Keyword audit of the wording changed before 3.10.0

The eight lenses of [ref/keyword-audit.md](../ref/keyword-audit.md) over every rule, skill and agent line that the audit of the whole package ([pre-release-audit-dec25.md](pre-release-audit-dec25.md)) changed.

- **Start time:** 2026-12-25, 17:20 +07.
- **Initial purpose:** the owner asked that nothing need a small correction after the release, so the corrected lines themselves are read by somebody who wrote none of them, before the tag. Read against the working tree on top of `58261e8`.
- **Strategy:** one independent read-only reader (`aki-challenger` on Opus 5.6), one lens per round, given the diff, the files as they stand and the owner's words, and not the author's reasons.
- **Checklist:** the diff in full; each changed payload, skill and agent file whole, except `akirule`, `akiauto` and `harness-facts.md`, read through the diff; every address in a changed line followed to its target. `akiauto` and the `coding.B2` lines have audits of their own ([keyword-audit-akiauto-pass.md](keyword-audit-akiauto-pass.md), [keyword-audit-kept-behavior-pass.md](keyword-audit-kept-behavior-pass.md)).

## Result

Pass with conditions: no finding that blocks a release, five to fix now, five minor. All ten are applied.

| Round | Finding | Change |
|---|---|---|
| R1 `token` | `payload/GEMINI.md` § 6 said "the receipt" stays, a word its § 7 uses for the `[RULES]` line only, so the paths of a release gate or an audit finding could be stripped | "The `[RULES]` line, a report block whose shape a skill or rule fixes, …" |
| R2 `recall` | `agent.A1`: a turn that is only `/akiship` or a pasted English log has no language to follow | a bare command or pasted text does not count; the latest words of the user's own decide |
| R3 `misfire` | `db.A4` sent any nested query to a reshaped table, against the normalization of `db.A2` | only where two flat queries and a merge were tried first |
| R4 `harness` | `subtract.D1` and `D2` let a plain subtraction audit start `akiflow`, which only its owner may invoke | akiflow lanes only inside a run the owner invoked |
| R5 `Vietnamese` | `akiship` step 7: "surviving rung 5" reads in translation as "passed the run", and the production-only case of `release.B7` step 7 was lost, so such a flow would hold the push for ever | "a touched flow that step scores `unverified`", with the production-only case sent to `release.B11` |
| R6 `precedence` | `release.B4` and `B8` made the GitHub Release before CI was green, `akiship` after; `B8` left out the registry publish | one order in all three: push, green CI, GitHub Release, registry publish, deploy check, and never where the repo's workflow makes the release |
| R6 `precedence` | a repo without tags was promised a GitHub Release that cannot exist without one | `B4` gives it the copy-ready text; `A3` no longer names that release there |
| R7 `test` | `release.C3` asked for a line per `Deprecated` and `Security` section but named no allowed badge, so the linter would refuse the guess | the badge for each is written |
| R8 `deletion` | `harness-facts.md` pointed at a cutoff that is not in the table it named | pointer removed |
| beside a changed line | `akiflow` Step 2 wrote the seat as `judge -proportion` | `judge-proportion`, as `proportion.C3` writes it |

Read without a finding: `pattern.B2`, `think.C1`, `stack.B2`, `stack.C7`, `ui.C4`, `seo.A2`, `akigitcommit`, `akihelp`, `akihtmlreport`, `akithink`, `aki-article-writer`, `ask-map.json`, `aki-conduct`, `aki-hands`, `aki-maker`.

**Verification.** After the corrections the installer smoke refused the resident rule file once (36 bytes over its 23,500-byte target); `agent.A1` was shortened without losing its two cases, and the smoke passed. The shortened line was written after the audit and read by its author only. Not run: `gh release create --verify-tag` on a real tag, and a live Antigravity session on the new Gemini line.

## Decision

- **Action:** `payload/RULE-agent-behavior.md` § A1 · `payload/GEMINI.md` § 6 · `payload/RULE-db-design.md` § A4 · `payload/METHOD-audit-subtraction.md` § D · `payload/RULE-release.md` § A3, B4, B8, C3 · `skills/akiship/SKILL.md` · `skills/akiflow/SKILL.md` § Step 2 · `skills/akiflow/references/harness-facts.md`.
- **Reopen:** the wording of `release.B4` or `B8` changes again, or a repo that cuts no tags starts to publish GitHub Releases.
- **Cross-references:** `CHANGELOG.md` § 3.10.0.
