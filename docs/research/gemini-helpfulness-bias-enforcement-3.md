# Research: `GEMINI.md` is read in addition to the shared rules, so it holds only what is Gemini's own

> Supersedes [gemini-helpfulness-bias-enforcement-2.md](gemini-helpfulness-bias-enforcement-2.md) per `docs.B2`. Its measurement stands and is the ground of this decision; what changes is its Decision to keep the long file.

## Start time

2026-12-25, morning, +07.

## Initial purpose

The owner's design, stated on that day: a Gemini model reads `GEMINI.md` as well as `CLAUDE.md`, the rule files, the procedures and the tool descriptions, never instead of them; whatever those already say is a repetition to remove, and `GEMINI.md` keeps only what restrains the Gemini family. The file then had 13,411 bytes and defended its repetition in its own header.

## Strategy

A Gemini chat in AI Studio (model Neon, mode MAX), connected to the Mac through AkiMCP and not the author of the file, judged every line in eight rounds: keep, cut or move, with the address that already holds a cut line. The coordinating session (`claude-opus-5-6`) checked its quotes in the files, then wrote the text.

## Checklist

- [x] What each Gemini host receives without asking: Antigravity gets `~/.gemini/GEMINI.md` and the whole of `RULE-agent-behavior.md`; an AI Studio chat through AkiMCP gets the global and project `CLAUDE.md`, the router, `RULE-agent-behavior.md` and a project's own `GEMINI.md`, not `~/.gemini/GEMINI.md`.
- [x] For each line: does a surface of that list already say it?
- [x] For each line kept: which recorded Gemini failure does it answer?
- [x] The three yes/no checks at the end against `proportion.B3`.

## Result

**5,217 bytes.** Kept: no act without an order, no unrequested plan files, never fabricate or infer, say less, a named skill first, the Antigravity delivery facts. New: a claim of "I cannot" needs an attempt, and three questions answered by a quote replace the yes/no checks. The CHANGELOG entry of 3.10.0 lists what left and where it lives.

**Why the earlier Decision no longer holds.** It kept the incumbent because the condensed variant showed no gain: 6/6 with the full file, 6/6 condensed, 6/6 with no file at all. That tie is evidence that repeating the shared floor buys nothing measurable, and the cost of carrying it is certain. The earlier record weighed only the first half.

**Verification.** The seat's quotes stand in the files it named. Not verified: how a Gemini session behaves under the shorter text; the trap prompts cannot show a difference, since they pass without the file.

## Decision

**Action:** `payload/GEMINI.md`, the router line for a Gemini model outside Antigravity (`skills/akirule/SKILL.md` § Delivery), [arch/rule-delivery-architecture.md](../arch/rule-delivery-architecture.md).

**Rejected:** keeping the repetition as insurance against drift in a long session: the drift of 2026-08-23 happened with the repetition in place.

**Reopen** if a Gemini session breaks a rule that left this file while the shared copy of that rule was in its context.
