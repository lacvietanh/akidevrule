# Keyword audit, 2026-12-26: `/akiflow`, `/akiauto`, the thinking lines, Tauri and `docs.A5`

## Start time

2026-12-26, 10:50 +07.

## Initial purpose

The eight-lens audit of [docs/ref/keyword-audit.md](../ref/keyword-audit.md) on every line that differs between the version installed at 06:15 +07 that day and the working tree of 3.10.0.

## Strategy

One read-only reader that did not write the text (`aki-judge`, Claude Sonnet) compared ten pairs of files, one lens after another. The configured auditor (Codex) was not used, and the second model family (`agy`) had no quota left that morning. Two earlier blind reads of the same text (`aki-challenger`) are in [akiflow-and-thinking-dec26.md](akiflow-and-thinking-dec26.md).

## Checklist

- [x] R1 token: 1 · every changed line, addresses resolved
- [x] R2 recall: 0 · tauri signals, the hand-over in `/akiauto`, the `/akiflow` description, `agent.A3` (c)
- [x] R3 misfire: 1 · `/akiauto` scope, triggers and signal words
- [x] R4 harness: 0 · host and seat wording of `/akiflow`, the `agent.B7` row
- [x] R5 Vietnamese: 0 of its own, finding 2 fails here too · negations and exceptions
- [x] R6 precedence: 3 · against `agent.A3`, `A4`, `B1`, `B3`, `docs.A5`, `think.B5`
- [x] R7 test: 2 · gates and declarations of `/akiflow`, rows of `subtract.B1`
- [x] R8 deletion: 0 · lines cut from `think.B4`, `pattern.B3` and `/akiflow`

## Result

| # | Line | Who went wrong | Change |
|---|---|---|---|
| 1 | `/akiauto` § 1, what a hand-over never covers | a model that does not count a hard reset, a forced push or a deleted branch as deleting data | names them, under "destroying what cannot be restored" |
| 2 | `think.B4` Simplification, three examples after a colon | read as the definition, so code is crammed into one line; an edge case nobody recorded yet is cut | "Try in turn", and a material edge case counts as a reason |
| 3 | `agent.B7` row on approval questions | an unordered push listed as an `N` | a step past the order is left out (`agent.B1`) |
| 4 | `/akiauto` § 1, every open question is an item | the agent guesses a fact only the owner holds | a choice is settled, such a fact or act stays a `Q` |
| 5 | `docs.A5` item 4 against item 3 | cannot tell which wins | item 4 says the name stays whatever item 3 says |
| 6 | `/akiflow` Step 0 and Step 1 | must declare item counts before the ledger exists | declared once the items are cut |
| 7 | `subtract.B1` Instructions | schedules the correct one of two contradicting lines for removal | both are reported, neither is a removal |

Outside the changed lines the reader found that the room template of `council_open.py` asked for a restated problem, which law R1 of the skill forbids: replaced by the referents of the owner's answers.

Finding 1 was taken in another form than proposed. The reader's "anything with no way back" also covers a push and a release, the very act of the recorded case behind the line ([agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments, 2026-12-26, on `P06`).

Finding 5 was too. The reader wanted the name only where no route loads the file; the owner's words are "đừng ỷ lại vào việc được tự nạp" ("do not rely on it being loaded by itself").

**Not checked by the reader:** whether the Tauri facts are true (they were read in the crate sources by the session that wrote them), and changed files outside the ten pairs, which have their own records.

## Second pass, same day: reading the task list at its original

Two independent read-only readers (Sonnet), on the lines written after the incident of 2026-12-26 in [agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments, on `P19`. The first attacked the draft and failed it: the sentence for `agent.B2` was dropped, two lines of `/akiauto` and one of `akidevsync-notes` were shortened, and the closing message of `/akiauto` stopped resting on the ledger. The second read the final lines through the eight lenses in one pass, which is not the auditor `docs/ref/keyword-audit.md` sets first.

| Lens | Line | Wrong reading | Outcome |
|---|---|---|---|
| 3 misfire | `/akiauto` § 1 | "whatever is left" also runs parked, future-dated and optional items | takes only what `akiopen` counts as pending |
| 4 harness | `akiopen` § Scan | a copy declared in `AGENTS.md` is answered "none" and scanned as the original | names the instruction files of the project and the machine |
| 7 test | `akidevsync-notes`, which copy | nothing tells a copy from the original | an instruction file calls it one |
| 7 test | same line | an edit is made in the copy, then reported | edit nothing there |
| 7 test | `/akiauto` § 4 question 3 | only a refusal or a price doc counts as the text | the rule or ban is named too |

Three optional findings were not taken: "sources of § 1" is understood from § 1 itself; a proof that a later change touched is already `agent.B2`; a project without a task file prints no time and needs no clause. **Left open:** two folders that no instruction file declares, for example two clones, each count as the original.

## Decision

- **Action:** the seven lines, the template and the lines of the second pass, in the same working tree. Listed in `CHANGELOG.md` 3.10.0.
- **Cross-references:** `docs/index.md`.
