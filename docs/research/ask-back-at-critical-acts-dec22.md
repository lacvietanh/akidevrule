# Ask-back at critical acts — a reminder at the moment of the act is followed when its exit is an act the hook can see

Status: amended 2026-12-24

After a route-gate denial the agent read the named rule first in 45 of 50 cases, while a notice with no required exit moved nothing. So a hook asks the agent back at a small set of acts, each trigger chosen by how often it would have fired on past work: one refusal, two command rows, two reply moments.

## Start time
2026-12-22, evening (+07), inside the akiflow council for [docs/plan/done/ask-back-at-critical-acts.md](../plan/done/ask-back-at-critical-acts.md).

## Initial purpose
The owner's proposal: «gặp lệnh quan trọng thì phản hồi lại với "một lời cụ thể"», «ép hỏi lại 2-3 lần», «checklist những điều dạng câu hỏi, dạng triết lý, nguyên tắc», because «khi nhắc thì vẫn nhớ ra và tuân thủ», «thay vì cái gì cũng phải luật máy chồng chất»; and, the same evening, «phải tìm cách khắc phục triệt để bằng checklist» for statements made as fact without a check. Questions: (1) does an agent answered at the moment of an act then comply; (2) which commands and which replies deserve it; (3) how often each trigger would have fired on real past work; (4) through which channel an answer comes back; (5) what a hook can check in an answer.

Context: corpus 3.9.0 at `119e32d`. Earlier that evening an agent ran a CI step's inline script by hand without the step's `env:` block; the script deletes the directory named by `HOME` recursively, and a home directory was lost ([home-wipe-ci-mirror-dec22.md](home-wipe-ci-mirror-dec22.md)). The call went from a web chat through an MCP server, which no Claude Code hook sees. Constraints: no paid run; no command taken from a transcript is executed; nothing private leaves the transcripts; the owner gets no extra prompts.

## Strategy
Measure from transcripts already on disk, by text matching only. Two corpora: the dev box (Claude Code, 2026-08 to 2026-12, the only one where `aki-route-guard` existed) and an archive of the owner's Mac transcripts taken on 2026-09-29 (before the gate, but the owner's real release work). Count each transcript file once by `(st_dev, st_ino)` and each tool-use id once: the projects folder holds links to folders inside itself, and resumed sessions repeat earlier calls. Read the vendor's hook reference for the channels (a local copy of `code.claude.com/docs/en/hooks`, read 2026-12-22) and the MCP server's receipt gate in its source.

## Checklist
1. Every `aki-route-guard` denial, grouped by denied batch (one assistant message), and the first relevant act after it: read of a named rule, same edit repeated unread, a Bash write to the same file, or nothing.
2. The same for a local Bash guard's `ask` and its runtime `rm` refusal.
3. Replay of the candidate command triggers over every Bash call; redacted command shapes for a right/false read.
4. Replay of the candidate reply triggers over every owner-typed turn of the main sessions; masked 70-character windows for a right/false read.
5. Replay of the final delete matcher, including one hop into a script file the command names.
6. Channels per harness; what each hook input carries.
7. Replay of two wider reply triggers, and of recursive deletes of a written path outside the working tree.

## Result

Corpora (measured). Dev box: 1,438 distinct transcript files, 161 main sessions, 51 active days, 21,267 distinct Bash calls (80 repeated tool-use ids skipped). Mac archive: 785 files, 382 main sessions, 36 days, 18,333 Bash calls. A first run that followed the directory links read 24,585 paths for the same 1,438 files and was discarded.

### R1. After a route-gate denial (dev box, 2026-09-30 to 2026-12-22)

| Measure | Count |
|---|---:|
| Denied calls / denied batches ("episodes") / transcripts | 73 / 50 / 27 |
| First relevant act: read a named rule | 45 of 50 (90%), 43 of them as the very next call |
| First relevant act: none (went on, never read, never edited that file again) | 5 of 50 (10%) |
| Every named rule read at some later point | 49 of 50 (98%) |
| Read, then edited the same file again / that edit passed | 43 / 43 |
| Same edit repeated while unread · Bash write to the same file while unread | 0 · 0 |
| A `head`/`sed`/`tail` print of the rule tried | 1 |
| By actor: main Opus 20 of 22 read first, main Fable 6 of 8, subagent Sonnet 17 of 18, subagent Opus 2 of 2 | |
| Rule-and-segment pairs that reached the gate's three-denial cap | 9, with 0 repeated tries: consistent with parallel edits denied in one batch using up the cap |

What this shows: told at the moment what to do, the agent took the offered exit and did not go around it. What it cannot show: whether the rule that was read changed the edit; any harness but Claude Code; any model outside these three; a reply whose exit is a judgment and not an act. One hook, one instruction type, n = 50.

### R2. The two counter-weights
(a) The exit of that denial is an act the hook requires and sees. A notice with no required exit moved nothing: after the compaction notice shipped, the post-compaction receipt rate stayed flat, 0.311 against 0.339 ([subtraction-over-addition-dec21.md](subtraction-over-addition-dec21.md) § 2); importing the router raised receipts from 36% to 81% while reads stayed at 56–57% ([rule-delivery-second-hop-sep29.md](rule-delivery-second-hop-sep29.md)). (b) An exit that costs more than a way around is not taken: of 6 recorded runtime refusals of a recursive `rm` by a local guard on the owner's machine, none took the printed exit (which ends in a prompt to the owner), 2 changed the `rm`, 2 deleted by another tool, 2 deleted nothing more. Weak: n = 6, classified by text, the same target not verified, and not separated from runs of the guard's own tests. That guard's `ask` leaves no hook record in the transcript, so nothing about it can be counted.

Answer to question 1: the owner's claim holds for one kind of reminder, a specific instruction at the moment of the act whose exit the hook can observe (90% at once, 98% eventually). It is not shown for a reminder that only asks the agent to think; the one supporting case is anecdotal (a session that, told to look again without haste, found five of its own statements wrong or unchecked).

### R3. Command triggers replayed (calls matching per 100 Bash calls)

| Candidate | Dev box (21,267) | Mac archive (18,333) | Read of the shapes | Verdict |
|---|---:|---:|---|---|
| Discard of work: `git checkout -- …`, `restore`, `reset --hard`, `clean -f`, `stash`, `branch -D` | 3 (0.01) | 37 (0.20), 22 of 382 sessions, at most 7 in one | all 40 are acts `agent.B3` lists; whether the tree was a scratch clone is not visible in the text | ask |
| Force-push or remote ref delete | 0 | 10 (0.05) | same | ask, same row |
| Any push, publish, release, deploy | 0 | 325 (1.77), 77 sessions, at most 23 in one, 32 of 36 days | 294 plain pushes and 106 release creations: ordered release work | out: fires on routine work |
| `wrangler d1 … --remote` | 7 (0.03) | 78 (0.43) | mostly `execute --command`; read or write is not separable by text | out |
| Recursive `rm` on a variable, in the command itself | 78 (0.37), 4 of them reading the environment | 44 (0.24), 4 | in 114 of 122 every variable of the target is assigned in the same command | out as such; the 8 fall under the next row |
| Recursive `rm` of a written path outside the working tree and the scratchpad | 14 (0.07), 11 sessions, at most 2 in one | 8 (0.04), 6 sessions | none is the root, the home directory or a parent of the tree; dev box: 7 under a dot-directory of home, 3 under another directory of home, 4 elsewhere | ask, in the row of the environment target |
| `find … -delete` or `-exec rm` | 5 (0.02) | 3 (0.02) | none has a written root outside the tree; 6 have a variable or unresolvable root, 2 a root inside | same matcher; no measured cost |
| Code the command runs (inline, or a script file it names) holding a recursive delete whose target is read from the environment | strict matcher (the target is an environment value, directly or through one assignment): 1 ask, 0 refusals in the 21,294 calls of that later run. A looser first reading (the assignment line reads the environment anywhere) hit 96 times in 2,055 script-running calls | scripts not replayable | 2,001 script runs name a file that no longer resolves, so this undercounts | refuse when the target is exactly the home variable and neither the command nor the code sets it; ask otherwise; strict matcher only |

The lost directory's own lines stood in this repository's workflow file until the home-wipe fix moved the smoke test into a script (`.github/workflows/install-smoke.yml`: `const home = process.env.HOME;` then `fs.rmSync(home, { recursive: true, force: true });`, with `HOME` set only by the step's `env:` block). Fed the script text of that step (text in, verdict out; nothing from the workflow was executed), the matcher returns the home variable through one assignment, not set by the code: refuse. Three negatives stay silent: a `mkdtemp` target, the variable set by the code, the variable set in the command. Not run: the live hook, and the exact command line the agent used, which is not in the record read here.

### R4. Reply triggers replayed (owner-typed turns: dev box 1,130, Mac archive 1,697)

| Candidate | Dev box | Mac archive | Sample read | Verdict |
|---|---:|---:|---|---|
| Owner's message carries `??` or `!!` | 6.9% | 6.3% | about 21 of 24 sampled dispute or correct the session; the rest do not (praise, a complaint about the product) | use, before the reply is written |
| Owner's message carries a correction word (a list in two languages) | 16.2% | 12.7% | about half of 27 sampled are ordinary instructions using the same words | out, as the marker line of [order-fidelity-decisions-dec09.md](order-fidelity-decisions-dec09.md) was |
| Owner's message was sent as an interrupt | 2.7% | 5.9% | not sampled | not visible in the prompt-time hook input; unused |
| Final text holds a state word (done, verified, running …) | 60.6% | 53.4% | far too wide alone | — |
| … and the turn made no tool call | 6.7% | 6.7% | not sampled | use, at the end of the reply |
| Owner's message carries a penalty card (`[SKIP]`, `[FLUFF]`, `[WRAP]`, `[YAP]`) | 0.3% | 0.1% | 3 and 1 turns, none of them also marked | use: the owner's own vocabulary, at no firing cost |
| Disputed message (mark or card) and a state word in the reply, tools or not | 4.3% | 3.6% | not sampled; 4.1% / 3.4% beyond the no-tool trigger, the two together 10.8% / 10.0% | use, at the ceiling |
| A tool call of the turn failed, and a state word | 29.2% | 15.1% | any error result counts, a non-zero exit included | out |
| A tool call of the turn was refused, and a state word | 18.3% | 1.0% | refusal read from the result text; on the dev box a refusal occurs in 24.7% of turns | out |

A calm correction carries no mark (the anecdote in R2 had none), so marks alone miss it; a literal token the owner types closes that gap at no firing cost.

### R5. Channels

| Harness | Channel for an answer bound to one call | Status |
|---|---|---|
| Claude Code, command | the Bash tool's own `description` field, present in `tool_input`; several `PreToolUse` hooks run in parallel on the same input and `deny` outranks `defer`, `ask`, `allow` | vendor-documented; not yet run live beside a second hook |
| Claude Code, reply | `Stop` hook input carries `last_assistant_message` and `stop_hook_active`; `"decision":"block"` with a `reason` makes the model continue; at most 8 continuations in a row. `UserPromptSubmit` output is added as context before the reply | vendor-documented. The reply text streams while written, so a `Stop` block arrives after the owner has seen it: an inference from the same document, untested |
| Claude Code, state | `transcript_path` "is written asynchronously … may not yet include the current turn's most recent messages" | vendor-documented: the transcript is safe for older messages only, never for the answer |
| MCP server (web chat) | a tool parameter, as `receipt` already is: a gated tool answers that the call was not run and asks for it again with a `receipt` parameter, receipts live in server memory, a re-anchor fires after 90 minutes | mechanism read in the server's source; no ask-back exists there |
| Antigravity | the route gate's adapter proves a hook surface; its command tool has no description field | channel is a guess |
| Codex, Kiro, Grok, WorkBuddy | no hook surface | none: rule text only |

### R6. What a hook can check, and what it cannot
Checkable: that a stated target is absolute and is not the home directory, the root, the working tree or a parent of one; that a variable the delete reads is set in the command, in the code, or in a named preload; that a quoted order is a substring of a message the owner typed earlier (in a subagent: of its brief); that an "it is mine" claim matches an earlier command of the same transcript; that an answer is not copied from the question. Not checkable: that the stated target is what the code computes; that the quoted words order this act; that a list of what is lost is complete; anything about a reply's truth. Those parts only make the agent look.

### Verification
Instruments: four read-only measuring scripts kept outside this repository (denials, reply triggers, the delete matcher, the wider triggers), each run once after the de-duplication fix; their printed output is the source of every count above. The two Bash-call totals differ (21,267 and 21,294) because the third script ran later, while sessions were still writing. Samples (masked windows per reply trigger, the command shapes) were read by the researching session alone, so the right/false shares are one reader's estimate. Not verified: everything marked untested or a guess in R5; the firing of the delete matcher on the Mac; whether any agent answers these questions by looking (no trial with an uncoached model was run); the six `rm` refusals as live events.

The finished hook was then fed 6,000 of the 13,919 past Bash calls on the dev box that reach its parser (2026-12-23; 4,500 drawn from calls that hold a delete, git, loop or wrapper word, 1,500 from the rest), as text, in an empty project with a stand-in home: no hang, slowest answer 0.33 s, 5,994 silent, four refused and two asked, all six of them scripts of this work that hold delete commands as test text. What depends on the real folder a call ran in (an existing target, a dirty tree) was not reproduced.

### Corroborating links
- [rule-delivery-second-hop-sep29.md](rule-delivery-second-hop-sep29.md) — the gate as zero-hop enforcement.
- [rule-delivery-force-load-sep25.md](rule-delivery-force-load-sep25.md) § 5 item 1 and [akiflow-compliance-enforcement-aug3.md](akiflow-compliance-enforcement-aug3.md) § No action — a prompt-time reminder hook declined twice.
- [subtraction-over-addition-dec21.md](subtraction-over-addition-dec21.md) § 2–3 — COMPLY-fail, the flat compaction notice.
- [order-fidelity-decisions-dec09.md](order-fidelity-decisions-dec09.md) — a marker firing on a third of lines is waved through.
- [agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments, the last 2026-12-22 entry — the statements made without a look.
- [docs/arch/rule-delivery-architecture.md](../arch/rule-delivery-architecture.md) § The route gate.

## Decision

**Action**
1. [docs/arch/ask-back.md](../arch/ask-back.md) — the design as built: one refusal, two command rows of two rounds each, two reply moments, one data file, one hook, no state on disk. Where it differs from R6 (a subagent's `owner=` quote is looked up in the main session, not in its brief), that doc holds the present state.
2. `payload/ask-map.json`, `claude/hooks/aki-ask.mjs`, `scripts/test-aki-ask.mjs`, and the registration in `install.mjs`.
3. `payload/METHOD-proportionality.md` § B3 — the principle's home (`proportion.B3`), with its address in `payload/RULE-docs.md` § A5.
4. [docs/plan/done/ask-back-at-critical-acts.md](../plan/done/ask-back-at-critical-acts.md) — the steps and how each closed.

**No action**
- The MCP server, the path the loss took, is outside this repository; until the same map is consumed there, that path is unprotected and the plan says so.

**Rejected**
- A question on every push, publish or release (1.77 per 100 calls on the owner's machine); a correction-word list as a trigger (half wrong); a failed or a refused tool call as a reply trigger (15–29% and 1–18% of owner turns); counting rounds; any answer that unlocks a delete of the home directory.

**Reopen triggers**
- A row is removed if a 30-day replay shows it above 1 firing per 100 Bash calls or 1 in 10 owner turns, or if its recorded answers are the same string every time. The end-of-reply row was built with a ceiling of 1 in 8: [docs/arch/ask-back.md](../arch/ask-back.md) § What is not proven.
- The prompt-time reminder is removed if, after 100 firings, the share of disputed turns followed by another disputed turn in the same session has not fallen below its pre-install value.

**Cross-references**
- `docs/arch/rule-delivery-architecture.md` (the hook beside the route gate), `docs/arch/corpus-map.md` § Cross-cutting lens, `README.md` (hook list, layout, `AKI_ASK=0`, the test command), `CLAUDE.md` § Content language and § Rule authoring principles, `docs/index.md`.

## Amendments

- 2026-12-24 · § R5, the reply row: a `Stop` block after streamed text is now seen, four blocks in two sessions, 2026-12-22 to 2026-12-23 (UTC), Claude Code 2.1.354 to 2.1.357. The first reply was already written out in all four and stays; three were followed by lookups (6, 13 and 7 tool calls) and a second message that corrected the first; one was followed by a context compaction and no correction.
- 2026-12-24 · § R5, the command row: run live beside a second hook, two denials on one Bash call show the agent one reason. `aki-ask` denied the call; `aki-route-guard`, replayed on the same call and the transcript as it stood, denies it too; only the `aki-ask` text arrived, and the agent answered both fields from lookups. None of the 1,532 recorded denials of the dev box carries both.
- 2026-12-24 · § R5, the Antigravity row: `aki-ask` is registered there for the `delete-home` refusal only, and no question until a field of the call is proven to reach the hook. Not run live yet.
- 2026-12-24 · § R5, the Antigravity row and the amendment above: the refusal was run live on `agy` 1.6.4, macOS. The model received the whole `aki-ask` text as the tool error, and the working tree it named stayed. Whether an answer field reaches the hook was not tested.
