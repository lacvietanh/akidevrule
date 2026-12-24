# Keyword audit of the delete, CI-mirror and ask-back rule lines

Eight lenses ([ref/keyword-audit.md](../ref/keyword-audit.md)) on every rule line changed after the home wipe and for the ask-back hook, run by one independent read-only session that wrote none of them, in two passes. Five wordings changed, three proposals were rejected.

- **Start time:** 2026-12-23, 00:53 +07; second pass 01:25 +07.
- **Initial purpose:** the audit [ref/keyword-audit.md](../ref/keyword-audit.md) asks for before release, on the changes recorded in [home-wipe-ci-mirror-dec22.md](home-wipe-ci-mirror-dec22.md) and [ask-back-at-critical-acts-dec22.md](ask-back-at-critical-acts-dec22.md).
- **Strategy:** the auditor got the diff, the owner's words and the lens table, not the authors' reasoning. Auditor: a Claude Code subagent, `claude-sonnet-5-6`; the authors were `claude-fable-5-2` sessions. The primary auditor named in the reference (Codex CLI) was not used.
- **Checklist:** pass 1, every added or changed line in `payload/*.md`, `skills/**/SKILL.md` and `CLAUDE.md`; pass 2, only the lines reworded after pass 1 (`agent.B1`, the `run:` clause of `release.B7` step 6, the changed texts of `payload/ask-map.json`).

## Result

| Round | Pass 1 | Pass 2 |
|---|---|---|
| R1 `token` | `agent.B3` nested line: add `rmtree`, `find -delete`. Rejected | 0 changes |
| R2 `recall` | 0 changes; `test.B2`, `test.B3`, `akiship` `S6`, the router's gate line checked | 0 changes |
| R3 `misfire` | `release.B7` step 6 "a step whose logic is inline" also catches a two-line `run:` block. Reworded | `agent.B1` "Record by name" can be read as writing a file, which `agent.C5` restricts. Now "Note by name" |
| R4 `harness` | 0 changes; script paths and hook wording checked | 0 changes |
| R5 `Vietnamese` | 0 changes; negations in `agent.B1`, `agent.B3`, `proportion.B3` checked | 0 changes |
| R6 `precedence` | `agent.B3` nested line sits under acts that need the owner's words: say it is a duty to read. Rejected | 0 changes |
| R7 `test` | `agent.B1` "names recorded at creation" does not say who records what. Reworded | `release.B7` step 6 "a program or script body" leaves `if` and `for` lines open: now "a heredoc, inline code or shell control flow (`if`, `for`)". `ask-map.json` `whole` could be answered "none": now it asks to name what was seen and what it covers |
| R8 `deletion` | 0 changes; the line removed from `CLAUDE.md` is held by `docs.A5` | 0 changes |

Outside the lenses, pass 1 found the method of `agent.B1` limited to what lies outside the scratchpad, while the incident it answers happened inside one: the line now says "in the scratchpad too".

**Rejected.** R1: `agent.B3` speaks of any recursive delete and the file has 3 bytes left under its 23,500-byte limit; the call names stand in `suite_lint.py`, which reads for them. R6: the nested line's own verbs are "read" and "resolve", it asks for no approval, and a clause saying so does not fit the same limit. `docs.A5` cites `proportion.B3`, which its reader may not have loaded, and the auditor asked for "read it": an address already means that everywhere in the corpus. The auditor also saw two readings between `proportion.B3` ("neither, when the act is recoverable and frequent") and the hook's stop at `git stash`: both conditions must hold for that sentence, the discard row would have fired on at most 0.26 of 100 past Bash calls, and `agent.B3` names `git stash` as an act that needs the owner's words.

**Verification.** The auditor compared each changed line with its old text: no duty lost. The wordings adopted from pass 2 were checked by the coordinating session, not read again by the auditor.

## Decision

**Action:** the wordings above are in `payload/RULE-agent-behavior.md`, `payload/RULE-release.md` and `payload/ask-map.json`.
