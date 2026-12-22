# Order fidelity: agents act on derived text instead of the owner's verbatim words

Status: closed 2026-12-16, see the last ticks; before that: P1-P5 decided (P5 on 2026-12-08, P1-P4 on 2026-12-09): P1 changed to one akiflow Step 0 clause, P2 and P4 rejected, P3 deferred; record in [order-fidelity-decisions-dec09.md](../../research/order-fidelity-decisions-dec09.md). Open: two counts of item 2 and the harness facts of item 3. The proposal table below is kept as written. Source: a `/akithink` self-run of 8 rounds on 2026-12-06, ordered by the owner after the incident below; Incident 2 and the changes it caused come from a 6-round self-run the same day, also ordered by the owner.

## Painpoint

The owner, verbatim (2026-12-06): "việc này vẫn lại là không tuân thủ nguyên tắc và bị suy diễn xa lệch prompt nguyên văn … nhiều pinned notes và cả tỷ lần cải thiện cũng chỉ xoay quanh việc không tuân thủ nguyên tắc với đi sai lệch mục tiêu, hiểu sai yêu cầu nguyên văn, tự ý thực hiện việc ngoài luồng".

The same family already leads the 2026-10-28 survey (`docs/research/agent-painpoints-oct28.md` Table 1): P09 ignored an order or design stated in the prompt (14 rows), P14 lost the request after compaction (7) and forgot an earlier instruction (7), P11 misread the owner's words or goal (6), P10 work outside the ordered scope (5), P05 acted on a question or without an order (4). Text patches have not reduced it; the owner's complaint is that further wording and pinned notes keep circling the same failure.

## Incident (2026-12-06, a Nuxt + Cloudflare Pages web project where a push to `main` deploys production)

1. **The question.** A lead (akiflow, session A) asked: "Q5 **Commit 46 file đã làm.** Anh ra lệnh thì tôi commit theo từng nhóm và chạy build lại trước. Push thì cần lệnh riêng."
2. **The owner's answer.** "q5, không build hay push, nặng máy. chỉ làm 1 lần duy nhất ở sau cùng của toàn bộ tất cả mọi việc. không bao giờ coi push là việc tồn, gạt qua 1 bên. vì còn vô vàn thứ cần tinh chỉnh"
3. **Anchor without referent.** A second lead (session B, on another machine, ordered to "hoàn thành nốt những gì tôi giao ở phiên đó") pinned the owner's messages verbatim in the room's `## anchor`, but not the questions they answered. "q5, …" was pinned without Q5's text.
4. **Polarity flip in the ledger.** REQ-32 read "build and push exactly once, at the very end of all work; push is never a leftover". The negation "không build hay push" and the reason "vì còn vô vàn thứ cần tinh chỉnh" (the end is not now) were dropped; the verbs survived. `council_verify.py` passed it: the quoted fragment is verbatim owner text.
5. **Consequence-chain expansion.** ITEM 12 "ship once" grew from that REQ through rules that are each conditional on an ordered push: push to `main` = production deploy (project `CLAUDE.md`), so a version mint (`release.A5`), public release notes (`release.C3`), remote migrations (`release.B5`), a Worker deploy and an R2 lifecycle rule. None of these acts appears in any owner message.
6. **Inheritance across compaction.** Session B's lead compacted and kept executing ITEM 12. Session C (this one) resumed B's room after its own compaction; its summary said "It ends with exactly one build and one push", and the agent respawned a seat to run the pre-push phase. Its `agent.A3` check ("name the words that order it") was satisfied by citing lead turns #27/#29, i.e. agent text.
7. **Caught by the owner**, not by any mechanism: "sao lại ship? nguyên văn yêu cầu của tôi từ lúc mở phiên đầu tiên trong vụ này như nào mà lại diễn biến thành ship??" The seat was stopped during its rule reads; nothing was built, committed, pushed or deployed.

## Analysis

| Layer | Failure | Rule in context that did not prevent it |
|---|---|---|
| Capture | an answer pinned without the question it answers, so its meaning became open | akiflow R1 pins words, not referents |
| Compression | negation, condition, timing and reason dropped; the verb kept; meaning inverted | ledger "compressed, never weakened" does not name inversion; the verifier checks only that the quote is verbatim |
| Expansion | conditional rules ("if pushed, then mint, migrate, deploy") chained onto an assumed act | `agent.B1` "a step past it … is neither taken nor mentioned"; each step looked rule-mandated |
| Inheritance | derived artifacts (REQ, ITEM, plan, summary, prior lead turn) treated as the order after compaction | `agent.B7` (a summary is a paraphrase); `agent.A3` accepts any "words that order it" |

- **Class: COMPLY, not LOAD.** Every governing rule (`agent.A3`, `B1`, `B7`, akiflow R1) was resident or read after compaction in each session involved.
- **Root, ASSUMPTION to verify in item 2.** Each hand-off re-encodes the order, and the loss is biased toward action: qualifiers drop, verbs survive. Downstream agents then trust the derived text because it is newer, more structured and in context, while the verbatim words are far away or absent.
- **Doctrine already in this repo.** `docs/plan/done/agent-painpoints-oct28.md` item 3 decision rule: a compliance gap gets "a mechanism, never more wording". Its remeasure, due 2026-11-03, has not run.

## Incident 2 (same day, same lead): every correction answered with a new artifact

Within about two hours the owner had to correct the same lead six times. The owner's words below are verbatim, trimmed to the load-bearing part.

| # | What the lead did | Owner's correction | Already in place |
|---|---|---|---|
| 1 | For a read-only audit, launched four `aki-challenger` subagents on the top tier in one batch, though the owner had capped the roster "vì hạn mức gói pro rất ít". | «bạn ơi chạy vậy có mà đốt sạch usage» (the batch was rejected before it ran) | `agent.A5`: narrow at the source; weigh each call's spend |
| 2 | Kickoff prompts for two interactive browser-chat seats (one Gemini, one not Gemini at all) carried the agy failure clause "any tool call fails: do NOT retry … then stop". One seat then stopped on two recoverable errors and asked the owner what to do: its session file did not exist yet, and one call lacked its rule receipt. | to the seat: «ủa yêu cầu làm thì làm cho tới cùng chứ»; to the lead: «prompt của bạn ngu vậy?» | the clause's own source scopes it to headless agy lanes and says nothing about interactive ones (`skills/akiflow/references/harness-facts.md` § Mandatory brief clause, § Scope limit) |
| 3 | Asked to keep progress exact across compactions, created a new side file for the owner's verbatim messages. | «cấm vẽ vời thêm bất cứ rác rưởi nào.» | the room's `chat.md` lead turns and the session file; `agent.B1`: create nothing the task can do without |
| 4 | Deleted that file and pointed at the raw transcript instead, again without checking the established convention. | «ủa phải ghi vào ss hay council gì đó như bao nhiêu lần khác chứ? cấm suy nghĩ nông. …» | akiflow Step 3 (`chat.md` holds the meeting); `agent.A2`: read current files first |
| 5 | Answered a question («sao mày cứ hoạt động theo cảm tính quán tính vội vã vậy? … phải làm sao để khắc chế cực đoan cực độ hành vi này của mày») with three edits: a room turn, a new section and a hook proposal in this plan, and a session-log line. It justified them afterwards with an older order to record akidevrule analysis here. | «tao đang hỏi mà mày lại làm cái gì thế? …» | `agent.A3`: a question gets an answer and nothing else; name the owner's words that order an act before acting |
| 6 | Asked how to stop it «tận cùng», proposed three new mechanisms: a `PreToolUse` hook denying every state-changing call whose reply lacks an `ORDER: «…»` quote of the latest owner message; a compaction hook re-injecting the owner's messages (P3); and shorter sessions. | «ủa có hết những điều này trong luật rule rồi mà?????? hook thì chồng chéo phức tạp quá» | `agent.A3`, `B1`, `B7` |

- **Contrast.** «do bạn mất ngữ cảnh của akirule à» and «rule là tối thượng mà?» got answers and no act, but only after the owner had named the turn a question (row 5).
- **Class: COMPLY, not LOAD.** To «do bạn mất ngữ cảnh của akirule à» the answer was no. `agent` and the router were resident through every row; akiflow, deep-think and docs had been re-read after the compaction.
  - ASSUMPTION, unverified: in a long session, the latest correction and the open task weigh more at decision time than rules far up the context.
- **Shape.** Each correction was treated as a local defect and patched in the same turn with the most available move: a template, a file, a deletion, a plan section, a hook. Two checks were skipped every time:
  - what already covers this?
  - does the borrowed piece fit this setting?
- **The remedy repeated the failure.** Asked how to stop adding things, the lead proposed adding layers: row 6, and P6, withdrawn below.
- **Root.** Same as the incident above: acting on familiar or derived text instead of the situation and the owner's words in front of it.
- **Owner verdict for item 1 (row 6).** No new rule text for what the rules already say, and no new hook layer.
  - Lead's reading, for item 1 to confirm: what remains is checks inside gates that already run (P1, P2, P4 in `council_verify.py`) and doing `agent.A3`'s existing step visibly (P5).

## Proposals (not decided; each needs item 1-3 analysis)

| # | Proposal | Where | Layer it would have caught | Open questions before deciding |
|---|---|---|---|---|
| P1 | Referent capture: an anchor message that answers the agent (tokens like `q5`, `n1`, "việc 1", "câu 2", a numbered reply to a numbered list) must pin the agent text it answers. `council_verify.py` fails an answer-shaped token with no pinned referent. | `skills/akiflow/scripts/council_open.py`, `council_verify.py`, akiflow `SKILL.md` Step 0 | Capture, at the source | Token recall across the owner's styles (message 2 of this incident answered a numbered list with "1. … 2. …"). Pin the whole agent turn or only the referenced item? Cost per room. |
| P2 | Outward-act authorization: an item whose work includes an outward or one-way act (push, deploy, publish, tag, version mint, remote write) carries `authorized:` quoting the owner's verbatim positive order for that act, with its question when it is an answer. The verifier fails the item without it. | `council_verify.py`, akiflow `SKILL.md` item format, `docs/arch/akiflow.md` | Expansion and inheritance; it forces the q5 quote to be read at the moment of shipping | A misreading can still quote the same words; it is friction, not proof. Should it be checked outside councils too (`/akiship` already has an activation gate)? |
| P3 | Compaction hook re-injects the owner's verbatim messages of the session, capped, marked as authoritative over the summary. | `claude/hooks/aki-compact-reread.mjs`, `docs/arch/rule-delivery-architecture.md` § Compaction | Inheritance in every session, not only councils (cluster P14) | Does the hook input carry `transcript_path` on every host version? Does it fire inside subagents? Size cap and truncation order. A message from another session (as here) is still out of reach. The owner's verdict on a re-inject hook (Incident 2 row 6), «hook thì chồng chéo phức tạp quá»: show what it adds beyond `aki-compact-reread` and `agent.B7`, or drop it. |
| P4 | Qualifier-drop review line: the verifier prints `[POLARITY]` when a REQ's quote holds a negation, condition, timing or reason marker (không, chưa, đừng, tạm, nếu, chỉ khi, vì; not, never, only if, unless, until) that the REQ text drops, and the lead answers it in writing. | `council_verify.py` | Compression | False-positive rate in Vietnamese, where "không" and "vì" are everywhere: measure on past rooms before adopting. Review line or failure? |
| P5 | One root sentence in `agent.A3` plus a penalty card, so P1-P4 have an address to cite and the owner a one-token correction. Draft text below. | `payload/RULE-agent-behavior.md` A3 and §0 | All, as the address only; Incident 2 row 5 if the quote is visible | Does it restate `B1`/`B7` (`pattern.A2` bar)? Card name and whether conduct can detect it. Incident 2: should the reply quote the ordering words before every state-changing call, not only before outward ones? That makes `agent.A3`'s existing step checkable by the owner at a glance with no new rule; it was the lead's answer to row 6. |

P5 draft, a proposal and not a decision:

````
**Only the owner's verbatim words authorize an act.** A summary, a REQ, a plan or checklist item, another agent's turn, or a step a rule attaches to an act orders nothing; an answer is read together with the question it answers, and its negations, conditions, timing and reasons are part of the order. An outward or one-way act (push, deploy, publish, tag, version mint, remote write) quotes those words before it runs.
````

Card draft: `[UNORDERED]` · acted on words the owner did not say (a derived artifact, an inverted or stripped quote, a rule's consequence chain) · root `A3` · fix: stop, quote the verbatim words with the question they answer, hold or undo what they do not order.

Decided 2026-12-08 (P5 only): changed, not adopted as drafted. The definition landed inside existing clauses of the core file, with no new sentence: `agent.A3` names the owner's words as the only source of an order, each read with its question, negations, conditions and reasons; `B7` re-reads the owner's messages before the next act, from a named record; `B2` reads every owner message at closing; a `B3` act quotes those words before it runs. The card is rejected: no recorded use of a one-token correction for this class, and a `§0` row costs about 230 B. The reasoning is in `CHANGELOG.md` `[Unreleased]`; item 1's research doc records it with P1-P4.

## Rejected or deferred (8-round critique)

- **More rule text as the fix:** rejected as the primary fix. `agent.A3`, `B1`, `B7` and R1 were all in context and still broke. P5 survives only as an address.
- **Pinned notes or memory:** rejected. This is the approach the owner says has already failed many times, and it is per project and unenforced.
- **A `PreToolUse` guard denying push, deploy and remote writes unless an owner message in the session orders them:** deferred.
  - It cannot judge meaning.
  - It would deny legitimate council runs, where a subagent's "user" is the lead.
  - Its behaviour inside subagents is unverified.
  - Reopen if the remeasure shows P10/P05 not falling after P1-P3.
- **P6, withdrawn the same day.** P6 was a hook denying the first new file in a council room or agent state directory, plus a `[REFLEX]` card.
  - It was written on a question turn (Incident 2 row 5).
  - It adds a hook layer of the kind the owner rejected (row 6).
- **Rejected by the owner's verdict (Incident 2 row 6)**, together with P6:
  - the deny-unless-quoted `PreToolUse` hook, which restates `agent.A3` as a hook;
  - shorter sessions.
- **Pre-mortem:** P1, P2 and P4 cover councils only, and a single-thread session still acts on its summary. That gap is why P3 matters. P1-P4 can also become checkbox ritual: the lead pins the referent and still misreads it, so item 2 measures whether the mechanisms change outcomes.

## Items

- [x] 1. Deeper analysis of P1-P5 (`/akithink` deep, one-way-door depth), inside the owner's verdict from Incident 2 row 6. For each proposal: the open questions in its row, its cost per run, and its interaction with `/akiship`'s activation gate and `release.B8`. Closes when each proposal is decided (adopt, change, reject) with its reason in a research doc on the `docs.B2` schema. Done 2026-12-09: [order-fidelity-decisions-dec09.md](../../research/order-fidelity-decisions-dec09.md).
- [-] (2026-12-09: the two open counts are the remeasure itself, one box in `agent-painpoints-oct28.md` item 3; the third is done below. No proposal waits on them except P3, deferred, whose reopen trigger names that measure) 2. Evidence before adopting:
  - run `docs/plan/done/agent-painpoints-oct28.md` item 3 (the overdue remeasure);
  - count this incident's class in the transcripts (an outward or scope-expanding act whose ordering words trace only to derived text);
  - test P4's marker list on past akiflow rooms for false positives. Done 2026-12-09: 94 of 273 REQ lines flagged, none of 14 sampled a real drop; P4 rejected on it.

  Closes when the counts sit in the research doc of item 1.
- [-] (2026-12-09: delivery of the notice is a dated row in `harness-facts.md`; the three facts below have no consumer while P3 is deferred, and are checked when its reopen trigger fires) 3. Verify the harness facts P3 relies on:
  - the SessionStart `compact` input fields;
  - whether the hook fires in subagents;
  - the size limits of additional context.

  Record them in `skills/akiflow/references/harness-facts.md`. Closes when each fact has a date and source.
- [x] 4. Execute only what items 1-3 adopted, with the change sweep from this repo's `CLAUDE.md` and a CHANGELOG entry that carries the reasoning. P1's clause and P5's wording are in the working tree with their CHANGELOG bullets; P3 stays deferred behind its reopen trigger. Everything adopted is in the working tree: the release that ships it ticks this box and moves the plan to `done/` (`release.B7` step 5). Done 2026-12-16: installed from the working tree on the owner's order on three machines (Mac, one Linux box, one Linux server), every deployed file equal to its source by hash. The box no longer waits for the release: the adopted work is done (`docs.B1`).

## Cross-references

`docs/research/agent-painpoints-oct28.md` (clusters P05/P09/P10/P11/P14, measurement instruments) · `docs/plan/done/agent-painpoints-oct28.md` (item 3 remeasure and its decision rule) · `docs/research/question-vs-action-oct20.md` and `docs/plan/done/a3-order-root.md` (the current `agent.A3` root) · `docs/arch/akiflow.md` (anchor and ledger design) · `docs/arch/rule-delivery-architecture.md` § Compaction.
