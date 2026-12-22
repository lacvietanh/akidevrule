# Order fidelity: decisions on proposals P1–P5

## Start time

2026-12-08 (P5) and 2026-12-09 (P1–P4), in the session that holds the December rule round.

## Initial purpose

Decide each proposal of [order-fidelity-dec06.md](../plan/done/order-fidelity-dec06.md) (adopt, change, reject), as its item 1 asks. Context at the time:

- The owner's verdict on the same plan (Incident 2 row 6): «ủa có hết những điều này trong luật rule rồi mà?????? hook thì chồng chéo phức tạp quá» — no new rule text for what the rules already say, no new hook layer.
- The core file `payload/RULE-agent-behavior.md` had 41 B left under its 23,500 B generated target.
- The corpus under decision is the working tree of 2026-12-09, not installed on any machine; the installed corpus is 3.9.0.
- Owner's order for the run (2026-12-09): decide alone through the kill-tests and eight deep-think rounds per issue, with the proportion and subtraction methods; no commit, no release.

## Strategy

Per proposal: name the failure it would have caught, read what the working tree already says at that point, attack the proposal with the cheapest sufficient rung (`proportion.B3`) and the removal test (`subtract`), and measure where the plan asked for a measurement.

## Checklist

1. Re-read the plan's incident tables and proposal rows.
2. Re-read `agent.A3`, `B2`, `B3`, `B7` as edited on 2026-12-08, and `claude/agents/aki-challenger.md` as brought into the repo on 2026-12-09.
3. Read akiflow Step 0 and the checks `council_verify.py` runs.
4. Measure P4's marker list on the past council rooms of the owner's Mac (`~/.aki/agent-council/`, 29 rooms with a `checklist.md`).
5. Decide.

## Result

| # | Decision | Reason |
|---|---|---|
| P1 referent capture | **Changed.** One clause in akiflow Step 0: an owner message that answers the agent is pinned with the agent text it answers, in the lead's first pinned turn; a REQ cut from the answer names that text. No verifier check. | The failure is real and frequent in shape: 3 of 14 sampled REQ lines quote an answer-shaped message ("q2. …", "5. …"). The verifier check is rejected: recognizing an answer-shaped token across the owner's styles is a guess, and a false failure blocks closure. The anchor block stays the owner's words only, so the existing req-quotes check cannot pass on agent text. |
| P2 `authorized:` on an outward act | **Rejected.** | `agent.B3` (2026-12-08) already requires the owner's words quoted before a `B3` act runs, inside and outside a council. A second field checked by the verifier restates it; the plan's own open question says a misreading can quote the same words. |
| P3 compaction hook re-injecting the owner's messages | **Deferred**, unchanged. | The owner's verdict; the notice now names the record to re-read from (`agent.B7`). The harness facts it needs are unverified (plan item 3). |
| P4 `[POLARITY]` review line | **Rejected.** | Measured: the marker list flags 94 of 273 REQ lines that carry text beyond their quote (34%). In a sample of 14 flagged lines none had dropped the owner's negation or condition: the REQ text kept it in other words or in English ("Do NOT backport", "zero edits", "without opening"). A line that prints on a third of every ledger and is almost always wrong is waved through. The class goes to a seat that judges meaning: `aki-challenger` lens 1 now asks whether a condition, negation or reason the owner attached was dropped. |
| P5 root sentence and `[UNORDERED]` card | **Changed** on 2026-12-08: the definition landed inside existing clauses of `agent.A3`, `B2`, `B3`, `B7`; the card is rejected. | Recorded in the plan under the P5 draft and in `CHANGELOG.md`. |

**Verification.** The P4 count is one read-only script run on 2026-12-09 over every `checklist.md` under `~/.aki/agent-council/`: 286 REQ lines carry a quote, 273 of those carry at least 25 letters of text beyond the quote, 105 quotes hold a marker, 94 of the 273 hold a marker the remaining text lacks. The sample of 14 is every seventh flagged line, read by the deciding session, not by a second reader. Not verified: whether the Step 0 clause changes what a lead pins (no council has run on the new text); the two other counts of plan item 2 (the overdue remeasure, and this incident's class in the transcripts).

**Corroborating links.** [order-fidelity-dec06.md](../plan/done/order-fidelity-dec06.md) (both incidents) · [drift-painpoint-dec08.md](../plan/done/drift-painpoint-dec08.md) findings 2 and 3 (a dropped condition; approval graded against the lead's brief) · `CHANGELOG.md` `[Unreleased]`, the `agent.A3` bullet and the akiflow Step 0 bullet.

## Decision

**Action.** `skills/akiflow/SKILL.md` Step 0 (the P1 clause) · `claude/agents/aki-challenger.md` lens 1 and Round 1 (the home of P4's class and of anchor-graded review) · `payload/RULE-agent-behavior.md` `A3`, `B2`, `B3`, `B7` (P5, P2's root).

**Reopen.** P2: an outward act runs in a council without the owner's words quoted, once this corpus is installed. P4: a REQ that dropped a negation or condition passes a council that convened a challenger. P3: acts traced only to derived text do not fall after install.

**Cross-references.** [backlog-ledger-dec08.md](../plan/done/backlog-ledger-dec08.md) Set 5 and Reopen triggers · [post-compaction-discipline-dec07.md](../plan/done/post-compaction-discipline-dec07.md) (P3's facts).
