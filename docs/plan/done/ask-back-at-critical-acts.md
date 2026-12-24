# Ask back at critical acts

Status: done (opened 2026-12-22, closed 2026-12-24). The hook, its data file and its test are in the tree and the installer registers them on Claude Code and, for the refusal alone, on Antigravity: [arch/ask-back.md](../../arch/ask-back.md). One box was closed without being done: the wording audit by a reader on another provider, which an independent Claude reader did instead.

## Goal

When an agent is about to do something important, the harness answers it with a few specific questions, and the act runs only after a real answer. A rule read at the start of a session fades; the same rule met at the moment of action is remembered and followed. This keeps judgment calls out of an ever-growing pile of machine rules.

The owner's words:

> gặp lệnh quan trọng thì phản hồi lại với "một lời cụ thể" hoàn toàn có thể giúp khắc phục thay vì cái gì cũng phải luật máy chồng chất. ví dụ những cái việc quan trọng, thì ép hỏi lại 2-3 lần (phải cân  bằng để tránh phiền toái cản trở nhưng lại không được tạo ra sai sót) kiểu như checklist những điều dạng câu hỏi, dạng triết lý, nguyên tắc,... ép các LLM "bị phải đọc phản hồi đó" thì cũng là cách giúp nó "tỉnh táo chấn chỉnh" mà không tới mức phải thêm luật máy rườm rà cho những việc mơ hồ

## Fixed before the review

1. The questions go to the agent, never to the owner.
2. Three tiers. **Deny**: a small fixed set of acts whose damage is irreversible and certain to a machine, such as deleting a home directory or a volume root. **Ask back**: important acts that need judgment. **Nothing**: everyday acts.
3. Asking back never replaces the deny tier: an agent that is wrong and confident answers "yes, I checked".
4. A reply carries what the hook found in this exact command (the target, the line, the missing variable), not a generic warning.
5. Where asking back makes an existing or planned machine rule unnecessary, that rule is removed.
6. A reply to the owner is an important act too, not only a command. The owner's order: "phải tìm cách khắc phục triệt để bằng checklist". The incident behind it is the last 2026-12-22 entry of [research/agent-painpoints-oct28.md](../../research/agent-painpoints-oct28.md) § Amendments.

## Reply checklist, first draft

Met when a reply is about to end, only when a trigger holds. Each question is answered about the sentences of that reply, never with "checked".

1. Which sentences state a fact or a state (done, running, disabled, a count, a name)? For each: what did I see that shows it, and was it before I wrote the sentence?
2. Which of them rest only on a label, a summary, a habit or another agent's word? Look it up now, or write that it is unchecked.
3. Does the owner's last message contradict me, or already contain the answer? Read it again word for word and doubt my own premise first.
4. Is that message an order, a question or a remark? Did I do or offer more than it asked?
5. What did I narrow, widen or leave out of the owner's words?

## Questions the research and the review must settle

- Does a reminder at the moment of action change behaviour? Measured on past sessions where `aki-route-guard` denied an edit.
- Which acts are asked back, and how often would each trigger have fired on real past commands?
- How does the agent hand its answer back on each harness, and how is the answer tied to one exact command, once?
- Which parts of an answer can a machine check, and which only make the agent think?
- When is a second or third round justified, and what ends it?
- How does the wording stay effective when it is seen often?
- Which signal triggers the reply checklist without firing on every reply, and is the first text already on the owner's screen when it does?
- What happens where no hook runs: MCP servers, other harnesses, subagents?

## Steps

- [x] Research: evidence, prior art in this repo, harness facts, firing counts; recorded in [research/ask-back-at-critical-acts-dec22.md](../../research/ask-back-at-critical-acts-dec22.md)
- [x] Draft design with the literal text of every reply, the reply checklist included: [arch/ask-back.md](../../arch/ask-back.md); the texts are data in `payload/ask-map.json`
- [x] Council review: size of the threat, friction and wording, structure and reuse, adversarial attack (three rounds)
- [x] Implementation on top of the home-wipe fix, with tests seen red then green: `claude/hooks/aki-ask.mjs`, `payload/ask-map.json`, `scripts/test-aki-ask.mjs`, the registration in `install.mjs` and its assertions in `scripts/test-install-smoke.mjs`
- [x] Independent review of the diff against `RULE-agent-behavior.md` and `RULE-test.md`, two passes: eight major findings, then one blocker (an endless loop); all fixed or listed as accepted misses. The final fixes were checked by the coordinating session, not by the reviewer
- [x] Change sweep, `docs/index.md`, CHANGELOG with the reasoning
- [x] Live-session trial on Claude Code: the answer in the Bash `description` field reaches the hook, `deny` holds beside a second Bash hook
- [x] The run itself, after the owner's correction that the test rule was not applied strictly enough and loaded on edits only: `test.§0` (eight written answers before a run), the route gate's run check (`RULE-test.md` read whole before a test, smoke, installer, CI step's command, or a script or inline code that writes or deletes; [arch/rule-delivery-architecture.md](../../arch/rule-delivery-architecture.md) § The run gate) and the `test-run` row (the home the process sees, the deletes it reaches), with text tests seen red then green and a replay over past Bash calls of the dev box
- [x] Live-session trial of a `Stop` block after streamed text: four live blocks read from past sessions, the first reply stays on screen, three of four were followed by lookups and a correction ([arch/ask-back.md](../../arch/ask-back.md) § Seen in a live session)
- [x] Live-session trial of the run gate and the `test-run` row, one session
- [x] The same with both hooks denying one call: the agent is shown one reason, the `aki-ask` text, and answered both of its fields from lookups ([arch/ask-back.md](../../arch/ask-back.md) § Seen in a live session)
- [x] Requirements for the MCP server: met by code in its own repository instead of a list; it reads `runs` of `route-map.json` as data and imports no hook file ([arch/ask-back.md](../../arch/ask-back.md) § Where it does not reach)

## Second batch: Antigravity, a frozen reader, two depths (opened 2026-12-24)

Approved by the owner on 2026-12-24 as one table. What is built, and what is deliberately left out:

1. **Antigravity: two refusals, no questions.** `aki-route-guard.mjs` applies the run gate to `run_command` (`CommandLine`, `Cwd`) with the reader and the `runs` map Claude Code uses, releasing on a whole read of `RULE-test.md` since the last `CHECKPOINT`. `aki-ask.mjs` answers an Antigravity `PreToolUse` with the `delete-home` refusal only. The installer copies the three files that import each other and registers both hooks. The rows that need an answer wait for proof that a field of the call reaches the hook; `PreInvocation` and `Stop` wait for proof that the same rows change anything on Claude Code.
2. **The shell reader is frozen.** No new pattern is added for a command shape it misses: a program that reads text cannot close that list, and a hard stop belongs to an operating-system sandbox or to the server that starts the command. A defect in a shape it already claims to read is still fixed. `homeDelete` has no importer left and is no longer exported.
3. **`test.§0` has two depths.** The project's own test command, typed as written with the environment left alone, over a suite whose setup gives every process its home and temp folder and whose deletes, overwrites and kills reach only what the run made or started, owes questions 3 and 4, the two the `test-run` row asks. Everything else owes all eight.
4. **Three additions to `RULE-test.md`:** a guard is tested with a command that is harmless when the guard fails; a test kills only what it started; the shared setup refuses the network outside loopback.
5. **`ui.D` and `ux.D`** ask for the fact looked at instead of a yes or no.

- [x] Antigravity adapter, registration, text tests seen red then green
- [x] One live Antigravity run where the model receives both refusals, on the owner's Mac, plus one for a subagent ([arch/ask-back.md](../../arch/ask-back.md) § Seen in a live session). The hook input was not captured, so whether an answer field reaches the hook stays open there under § What is not proven
- [x] Reader frozen, `homeDelete` unexported, every line about a server importing it corrected
- [x] `test.§0` at two depths and the three additions; `ui.D`, `ux.D`
- [-] Eight-lens wording audit of every rule line changed after the pass of 2026-12-23, by a reader on another provider. Dropped by the owner on 2026-12-24 with the Antigravity run on the dev box; an independent Claude reader did the audit ([record](../../research/keyword-audit-two-depths-pass.md))
- [x] Change sweep, CHANGELOG with the reasoning, all suites and linters on the final tree

Close-out of the second batch, 2026-12-24: five seats. Tokens written: coordinating session (`claude-opus-5-6`) 638,186; senior reviewer (`claude-fable-5-2`) 1,289,890; judge 237,920, code maker 161,521 and text maker 120,428 (all `claude-sonnet-5-6`); inventory 84,914 (`claude-haiku-5-5`). The three live Antigravity runs that followed used 192,348 tokens on `gemini-helium-high`, the subagent's included, cache reads apart.

## Boundaries

No commit, push or release belongs to this plan. The MCP server's code is not changed here. The home-wipe fix (smoke script, delete audit, lint, rule lines) is a separate change that lands first.
