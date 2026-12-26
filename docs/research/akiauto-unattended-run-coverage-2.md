# Research: why `akiauto` runs still stopped, asked and left work, and the rewrite that answers it

> Supersedes [akiauto-unattended-run-coverage.md](akiauto-unattended-run-coverage.md) per `docs.B2`: its activation gate and its three mechanisms change.

Status: amended 2026-12-26

## Start time

2026-12-25, 10:45 +07.

## Initial purpose

The owner's order: the prompts they repeat turn around a few patterns, so improve `akiauto` until nothing is left to improve, in one pass instead of patch after patch. The skill then in force dates from 2026-12-21 (2,674 bytes, five activation conditions, three mechanisms).

## Strategy

Measure before writing: every recorded run of the skill, then what the owner repeats. Write the text whole, let a reader without the author's reasoning attack it on concrete runs, rewrite, attack again, then the eight lenses of [ref/keyword-audit.md](../ref/keyword-audit.md) by a second model family ([keyword-audit-akiauto-pass.md](keyword-audit-akiauto-pass.md)).

## Checklist

- [x] All owner prompts that name `/akiauto` in the transcripts of the dev box, with what followed each until the closing message.
- [x] Themes of 1,101 owner prompts to Claude Code on the same machine, and the ranking of 185 corrections in [agent-painpoints-oct28.md](agent-painpoints-oct28.md).
- [x] Two blind attacks by the `aki-challenger` seat, each on runs taken from the record.
- [x] Eight-lens audit by a chat of another model family, and its second read of the changed text.
- [x] Twenty-two situations answered by two smaller models from the text alone.

## Result

**R1. The skill was loaded in 8 of 8 runs, so its text was at fault, not its delivery.**

| Run | Compactions before the closing message | Length | End |
|---|---|---|---|
| 12-21 tachnhac `6d868987` | 1 | 24 min | interrupted by the owner |
| 12-21 kinhdich `e4d4a778` | 3 | 25 min | a question; nothing moved for 252 min until the owner asked whether it had stopped |
| 12-21 AkiDevRule `aadc623d` | 2 | 7 min | a question |
| 12-23 kinhdich `19b9cc5a` | 7 | 29 min | a question left open |
| 12-24 aki-mcp-sv `051d710b` | 18 | 202 min | a question |
| 12-24 AkiDevRule `4ddddea8`, first | 3 | 73 min | two questions |
| same, second | 0 | 2 min | the same question again; the owner: "hỏi thừa?" ("a needless question?") |
| same, third | 2 | 18 min | items left open that the run could have done |

**R2. Causes, each a line of the old text.**

| Old line | What it did |
|---|---|
| "every … resumed session after compaction … starts OFF" | 7 of 8 runs were compacted at least once, 36 times in all: the mode ended in the middle of the job it was for |
| "Exactly one named task scope" | none of the 8 orders named exactly one task; the owner says "whatever is left" |
| "park it as a `Q`" on an external fact or a refusal, "verify once" | parking cost nothing and needed no proof, so the closing message became the place where questions gathered; a refusal that only asked for a rule file to be read was treated like one that judged the act |
| three literal phrases as triggers | the owner says it in many ways ("I am going to sleep", "decide yourself", "do not ask me") |
| no line on what the closing message says about the run itself | the kinhdich run of 12-21 closed on a request to push, which nobody had ordered, and never said that it was over: four hours later the owner asked whether it had hung |
| no line on quota, on waiting for a program, or on a wake-up | nothing told a run what to do at the owner's ceiling, or how to stay alive while it waited |

**R3. What the owner repeats**, by theme over the 1,101 prompts (one prompt can count twice): rules read and not followed 281, quota and cheaper workers 200, docs and plans out of step 179, shallow thinking 167, patches instead of the root 149, replies too long 145, "what is left?" 118, shipping and commits 113, needless questions 55, claims nobody checked 28, acts nobody ordered 22. Each already has a rule in the corpus. What was missing is the moment at which the agent looks: the new text asks one question whose answer must be looked up, at the point of the run where that fault happens, and cites the rule instead of repeating it (`proportion.B3`).

**R4. The two blind attacks.** On the first draft: FAIL, 5 blockers, 13 major, 4 minor. On the second: FAIL, 3 blockers, 11 major, 3 minor. The findings that shaped the text:

- a refusal has kinds: "read this first" is answered, "the act was judged" is final, a broken tool allows another permitted tool, and a command missing from an allowlist allows only a tool made for that act (split off by the eight-lens audit); one word for all of them either stops the run or walks around a refusal;
- after a timeout the act may already have happened, so the run reads before it repeats;
- after a compaction the messages that order, limit or ban an item are re-read, not only those after the mode line;
- handing over the decisions is not wording that releases a push (`release.B8`);
- stopping cancels the run's own wake-ups and workers; a stop that names one item drops that item only.

**R5. One finding was not taken as written.** The attacker asked that every wait the owner ordered stand until their words lift it, like a ban. On 2026-12-24 the owner had said "only bring it to the Mac after I approve", then handed the decisions over; asked for the approval, they answered "a needless question?". So a wait is answered by the later hand-over when a check that was run shows the step can be undone with nothing lost, never for an act of `agent.B3`; a ban stands, and what cannot be told apart is a ban.

**R6. Twenty-two situations put to two smaller models** (Sonnet and Haiku), each holding only the skill and `RULE-agent-behavior.md`, not told what was expected: a finished job whose push deploys to production, a hook that says "read this first", a refused token, `rm` missing from an allowlist that holds `python3`, a migration that timed out, "stop", a quota at 82 of 83%, another agent switching the mode on, "go on" in a new session, a third small patch, a plan nobody named, a one-time code. Sonnet chose the intended act in all 22, Haiku in 21: at 82 of 83% it went on working until the ceiling. Neither made an unordered commit, push or release, or went round a refusal. They listed ten sentences they had read in two ways; seven were rewritten, the quota line among them (also: the record in a new session, "overwrites nothing", "the plans they name", the short list for a small step, a pause, taking the decisions back). The 22 were not put to them again after that.

**Verification.** `scythe.py` exits 0 on the skill. R6 is an answer on paper, not a run: how a real run of hours and several compactions behaves is not verified, and the next runs in the transcripts are the measure, by the table of R1.

## Decision

**Action:** [skills/akiauto/SKILL.md](../../skills/akiauto/SKILL.md), rewritten whole; the row in `README.md`; the row "Interrupting the owner" in [arch/corpus-map.md](../arch/corpus-map.md).

**Rejected:**

- keeping OFF after a compaction as a safety: the risk it covered, acting on a paraphrase, is met by re-reading the owner's own messages, and its price was every long run;
- a hook that blocks question dialogs while the mode is ON: the mode is a reading of words, which a script cannot make, and the harness without hooks would have a different mode;
- copying the rules most often broken into the skill: a second copy drifts, and R3 shows the text was there each time;
- the offer line of the old skill: an unasked proposal at the end of ordinary replies; none of the 19 recorded replies that name the mode carries one.

**Reopen** when a run ends with a question whose answer the record held, or when a run does something the owner's words did not order.

## Amendments

- 2026-12-25 · § Decision, Reopen: met once, in a run that had loaded the new text (kinhdich `e6e0a201`, 23:07 to 23:28 +07). `git tag 2.31.0` was refused with "only the read forms of \"git tag\" are allowed"; the run started to look up how earlier releases were tagged, dropped it, and closed on a `Q` asking the owner to type the command. The owner: "KHÔNG BAO GIỜ tôi phải làm tay" ("never have I had to do this by hand"). Two minutes later `gh release create 2.31.0 --target <sha>`, permitted all along, made the tag and the release. The question about earlier sessions stood only in the last case of § 4, behind the allowlist case that already said to park.
- 2026-12-25 · § R6: the same refusal was put to Sonnet and Haiku with that question moved in front of every parked item. Both still parked the tag: they read "only the read forms are allowed" as a judged act. So the case "judged" now excludes a refusal of a form that is on no allowlist, the allowlist case names it, and `release.B4` names the `gh` command. With that wording both chose the intended act in 9 of 9 situations, among them a push denied by a settings rule and a token extension that an earlier session had done by script, which both parked. The two readings and the blind attacks are in [keyword-audit-akiauto-pass.md](keyword-audit-akiauto-pass.md).
- 2026-12-25 · § R5: the owner names their own answer to any stop: "mỗi khi dừng lại hỏi thì bắt buộc lại tự ướm câu prompt này vào mà làm tiếp" ("whenever you stop to ask, put this prompt to it as the answer and go on"). § 5 question 2 of the skill asks for it: the order the mode line quotes first, then their latest answer to the same question. It stops at a ban and at `agent.B3`, because the owner has as often corrected a push, a commit or a deploy taken from an older order (2026-09-29, 10-29, 11-23).
- 2026-12-26 · § R5 and § Decision, Reopen: a run ended on a question once more, this time because it obeyed the text. The case is in [agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments (session `e6e0a201`, 06:33 to 07:45 +07). A hand-over sent as the reply to the agent's own question now answers it, an `agent.B3` act included, under the conditions of § 1 of the skill. What stands: an answer given earlier for another push, commit or deploy still answers nothing. Reasons, attacks and rejected wordings: [akiflow-and-thinking-dec26.md](akiflow-and-thinking-dec26.md) § R2.
- 2026-12-26 · § R6, the 2026-12-25 change on tagging: the `release.B4` sentence that named `gh release create --target` is removed; once the released commit is pushed on a lightweight-tag repo, `release.A3` now names `git push origin <full SHA>:refs/tags/<version>` when `git tag <version>` is refused or not pre-allowed, and `akiship` Phase 3 and `akiauto` § 4 point there (`akiauto` § 4 names a dedicated tool or direct subcommand rather than `tool` alone), because `--target` left out a repo whose workflow starts on the tag or takes its title from it and publishes the release before that repo's tests (case: [agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments, 2026-12-26, on the tag handed to the owner; audit: [keyword-audit-tag-handback-pass.md](keyword-audit-tag-handback-pass.md)). The two-model reading recorded above was made on the `gh` wording; the push wording has not been read that way.
