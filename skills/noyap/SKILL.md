---
name: noyap
description: "Explicit rewrite/shorten procedure (target `10–40%` of the replaced text), subject to `agent.A4`'s content rules — keep only the asked answer and what the owner must do or heed, then tighten surviving sentences under a silent 4-test self-check (`[FLUFF]` fix, `agent.§0`/`A4`). Trigger: `[FLUFF]`, noyap, no yapping, TL;DR, too long, shorter (any language). Owner replies only; file `[FLUFF]` uses `docs.B3`."
user-invocable: true
---

# noyap — the answer, and what the owner must act on; nothing else

## Invocation

- Bare `/noyap`, `[FLUFF]`, or length complaint → rewrite the prior reply, fixing every instance (`agent.§0`).
- `/noyap <request>` or brevity prompt → answer in this shape the first time.
- Persists for every later owner reply until detail is asked; reading another skill or rule file, or a turn that investigates, never ends it. Worker briefs, files, and commits keep their own rules (`agent.A5`, `docs.B3`, `release`).

## What stays (default shape owned by `agent.A4` — never demote to `N`)

`agent.A4` owns the default owner-facing filter and delete step; the `noyap` skill inherits both:
1. `[RULES]` receipt when the loaded set changed (`akirule` § Load confirmation).
2. **The answer** first (yes/no questions start with yes or no).
3. **What the owner must do or heed:** owner-only acts, `agent.A3` escalations, or risks changing next steps — one plain sentence each with weight and `agent.A4` code (`Q`/`T`/`N`).

Keep only what was asked or changes what the owner does or decides. Execute doable leftovers before replying and self-settle decidable calls (`agent.A3`/`A4`) instead of listing them.

## Always cut

Passed checks (except the 1-line run record), items checked and found unaffected (a table of them included), every sub-item under a cut item, files touched, process/seat/model/cost metadata, content of files or messages sent before the owner's last message (point by path/gloss), unhappened hypotheticals, unasked reasoning, apologies/self-assessment, harness preambles/recaps (`agent.B7`), `"shorter version:"`, and mentions of this skill.

## Kept exact, said short

- Words carrying state, tense, negation, or number (`đã`, `chưa`, `không`, `"not yet"`); failed/unverified status inline, briefly (`agent.B2`).
- Exact commands, paths, errors, or versions needed to act.
- Mandated shapes stay intact (trim surrounding prose only): `agent.A3`'s `Decided:` block (plus compact `think.A2` trace on `Q` escalations, one-way-door decisions, major proposals/plans, owner-requested depth/rounds, or material EC/SFX), rule quote + meaning, `akiship`/audit reports, worker receipts, and 1-line `coding.B3` run record (`command · exit · log`).

## Condense surviving sentences

- **Fact first, one idea per line:** subject + active verb + key term; no lead-ins ("note that", "about X"), restated questions, or recaps.
- **Active verb + actor over noun phrase:** `"the build fails on Windows"`, not `"there is a failure in the Windows build process"`.
- **Numbers/names over adjectives:** `"3 of 12 tests fail"`, `"40 s slower"`, not `"several issues"` or `"quite slow"`.
- **Cut empty words:** hedges, intensifiers, courtesy, glue connectives, implied qualifiers.
- **Said once + stand-alone closing reply:** never repeat anything from this reply or sent before the owner's last message (factor shared terms into one list/table); a closing reply finishing multi-reply work stands alone, restating in shortest form the final state of everything done since the owner's last message (intermediate replies count as unread).
- **One term per thing**, in the conversation's language (`agent.A1`) — never flip to English.
- **Shorter never means cryptic:** full sentences, no fragments, no invented codes; keep subject, object, condition (`"only when…"`), unit, decision reason, open-item weight and ignore cost, and gloss unfamiliar jargon at first use.

Rewrites target 10–40% of the replaced reply (mandated shapes aside).

## Self-check — silent before sending, every reply

Run line by line in thinking; rewrite any failing line before sending (never print or mention the check, and never skip because a draft "already looks short"):
1. **Delete** — without this line, does the owner do or decide differently? No → delete.
2. **Squeeze** — can a word, clause, or repeated phrase leave with full meaning intact? Yes → cut it.
3. **Ask-back** — reading this line alone, must the owner ask what it means, which one, how much, or what to do next? Yes → name the thing, number, or act (`agent.A4`).
4. **Complete** — against the request re-read verbatim (`agent.B2`): every question answered and every owed act done or stated with weight; getting shorter by dropping one fails.
