# Research: a shorter `/akiflow`, a deep-think round that also cuts, and a hand-over that answers the question before it

## Start time

2026-12-26, 08:30 +07.

## Initial purpose

Three demands of the owner on one day, each with a recorded case behind it:

- `/akiflow`: the open project note "tối ưu token context · tối ưu chi phí (sử dụng hands/crossCLI hiệu quả) · tối ưu luồng hoạt động của từng agent · tối ưu cách tương tác giữa các agent · quản lý chat hiệu quả".
- How agents think, 08:41: "có thể phải áp subtract vào bất kì sự implement nào hoặc ý tưởng nào, nhưng để tránh subtract làm mất mát gì đó, thì lại phải xem xét  sâu rộng mọi khía cạnh".
- `/akiauto`, 08:11: "để tự phân tích từng câu hỏi tự akithink deep … để tự trả lời được mà biết thực sự cái gì nên làm cái gì không nên làm, nếu là tôi tôi sẽ chọn cái gì, vì sao, không chọn cái gì vì sao".

Constraints: working tree of 3.10.0, no new hook, gate or file in `payload/`, the resident core file at most 23,500 bytes.

## Strategy

Read the scripts, the seats and the design record behind each text first; take one outside analysis of `/akiflow`; write; then have two readers who did not know the author's reasons compare old and new and attack the result with concrete runs.

## Checklist

- [x] Room data of `/akiflow` recounted on the box: 18 rooms in 6 projects, script calls and spawns since 2026-09-07.
- [x] `council_open.py`, `council_verify.py`, `council_read.py` and `council_cost.py` read, and every sentence of the skill about them compared with the code.
- [x] One read-only analysis by a second model family (`agy`, Gemini 4 Carbon, high): 74 proposed edits to `/akiflow`. Two more, on `/akiauto` and on deep think, ended with `429` and no text, and were done in the session instead.
- [x] Two blind readers (`aki-challenger`): old `/akiflow` against new, and the changed lines of `/akiauto`, `think`, `pattern`, `agent.A3` and `subtract` against ten runs.

## Result

### R1. `/akiflow`: 34,815 to about 25,900 bytes

- **What was cut.** The closing list of eleven anti-patterns, each of which already stood at the step where the fault happens; stories of past runs, which `docs/arch/akiflow.md` keeps; second statements of one instruction. The step headings stay.
- **What was wrong against the code.** The skill never named `council_open.py --dispatch`, so dispatch rooms were stamped as councils. It told a read-only lane to write `none`, while the gate refuses two lanes that both claim `none`. Both now follow the code.
- **What the note asked for.** Context: a run that the gate turns down opens no room, the lead comes back after a compaction through the pinned block, the checklist and a search, and a diff travels as a file path. Cost: up to about ten requirements are numbered by the lead, which already holds the message; a sweep goes first to a quota pool the lead does not draw on; a generic subagent always gets its `model`. Each agent's flow: every brief asks for the two things the closure gate reads. Interaction and chat: `chat.md` holds turns between seats, never the lead's own progress log.
- **What the blind reader found lost,** all put back: the list of three things that are the owner's, the lead never being a seat, the citation of the doctrine search, the ratified ledger, the record of the gate's result, conflicts and the owner's later messages after a compaction.
- **Rejected from the 74.** A cap of 200 words on every worker's return (read-only seats cannot write a file, so findings would be lost); a cap of two to five seats a wave and a second approval for the seat count (the invocation is the owner's word for it, `agent.A5`); a cost report between waves.
- **Size of the gain.** The shorter file saves at most about 1% of the cache reads of the largest session measured (about 2,200 tokens a turn over 4,903 turns, of 1,014M; estimate at four bytes a token). The rest of the gain depends on the reading habits above and is not measured.

### R2. `/akiauto`: the hand-over can be the answer

The recorded run is in [agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments, 2026-12-26, on `P06`. The skill said that handing over the decisions names no push, which is right for an older order and wrong for a reply to the agent's own question. Now every unanswered question is an item. For an `agent.B3` act the hand-over counts only when the last message asked for that act on that target, the reply orders nothing else, every owed check passed and no ban stands; never for destroying what cannot be restored, spending money or quota, or showing a secret. A fact only the owner holds is still asked. A choice is made by asking which option the owner would take, on which of their words, and why not the others.

### R3. Deep think: each round ends with a cut

The recorded case is in the same section, on `P15`: a line of 396 characters went through eight rounds to drafts of 574 and 640, and the owner's one short sentence did the job. A round was propose, attack, revise. An attack can only ask for more, so the text grew with each round. A round now ends by cutting back to the smallest version that still holds, and `think.B4` Simplification asks two questions: which recorded failure or demand each further part answers, and what a cut part protected and what carries that now. The same check runs silently on ordinary code edits (`think.A2`, passive).

- `pattern.B3` "Smaller first" and two lines of the Decision test asked the same thing and are gone.
- `agent.A3` gains one trigger: the owner calls the work wrong. The owner, 08:56: "không phải cứ nói cái gì là sồn sồn lên phản ứng vội vàng cẩu thả ngay".
- `subtract.B1` looks at instruction files too, and `subtract.B3` asks what carries a protection after its removal.
- Rejected: fewer rounds for a one-line edit of rule text. The tokens of the recorded case went to four workers, which `agent.A5` "Narrow first" already rules out, and one line of a shared rule reaches every session.

### Verification

Every sentence about a script was checked against its code. The two blind reads returned FAIL on the first draft: 11 findings on the thinking lines, 10 taken; 10 on `/akiflow`, all taken. The eight-lens reading of the wording is in [keyword-audit-akiflow-thinking-pass.md](keyword-audit-akiflow-thinking-pass.md). **Not verified:** how a real run behaves under any of the three; no session has run on them yet.

### Corroborating links

- [subtraction-over-addition-dec21.md](subtraction-over-addition-dec21.md) § Amendments: the six candidates that this work closes.
- [akiauto-unattended-run-coverage-2.md](akiauto-unattended-run-coverage-2.md) § Amendments.
- [akiflow-cost-and-shape-aug15.md](akiflow-cost-and-shape-aug15.md): where the cost of a run sits.

## Decision

- **Action:** `skills/akiflow/SKILL.md`, `skills/akiauto/SKILL.md` §§ 1, 3 and 4, `payload/METHOD-deep-think.md` A2 and B4, `payload/RULE-pattern-core.md` B3, `payload/RULE-agent-behavior.md` A3, `payload/METHOD-audit-subtraction.md` B1, B3 and D1.
- **Reopen if:** a run closes on a question that its own last message asked and a hand-over answered; a deep-think draft ends longer than the version it started from with no recorded failure behind the added part; a room is closed with a requirement or an owner's later message missed.
- **Cross-references:** `docs/arch/akiflow.md`, `docs/arch/corpus-map.md`, `README.md`, `docs/index.md`, `CHANGELOG.md`.
