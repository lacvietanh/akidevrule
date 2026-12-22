# Research — v3.9.0+ Independent 8-Round Keyword Audit

- **Start time:** 2026-12-21
- **Auditor:** Codex CLI `0.179.0`, model `gpt-6.3-astra`, `model_reasoning_effort=max`, `--sandbox read-only --ephemeral`, `-C /tmp`, `mcp_servers={}`, `stdin=DEVNULL`.
- **Scope:** `[1]` `agent.A2`, `[2]` `agent.A4`, `[3]` `agent.B3`, `[4]` `docs.A7`, `[5]` `coding.A2`, `[6]` `coding.B2`, `[7]` `think.A2`, `[8]` `skills/akiauto/SKILL.md`, `[9]` `skills/noyap/SKILL.md`, `[10]` `CLAUDE.md`.
- **Note:** All 4 parallel 2-round slices finished `EXIT=0` with **0 model IDs leaked** into public `payload/`, `skills/`, or `claude/`. Non-conflicting high-signal fixes from R1–R8 were applied directly; the `R6` suggestion to override saturation stop on `[7]` (`and still complete k rounds`) was rejected because it conflicts with `think.A2` anti-Goodhart rules.

<!-- source: codex-r1r2.out.md (388.2s · EXIT=0 · 24,626 in / 516 out) -->
## Round 1 — `token`

| Item | Finding or 0 changes | Exact minimal fix (old -> new) |
|---|---|---|
| [1] | Cost slogan buries read order (−15 B) | `**Round trips cost full history, and large reads stay in it:** read rule files whole; elsewhere search` -> `**Read rule files whole. Elsewhere, search first** (each call carries the full history)` |
| [2] | Missing format keyword (0 B) | `mandated shapes` -> `required format` |
| [3] | 0 changes | — |
| [4] | Slogan hides citation targets | `Name the unit, not the line` -> `Cite headings or symbols` |
| [5] | Generic precedence label | `Precedence` -> `Reuse → built-in → fallback` |
| [6] | Trigger outside heading | `**Before:** grasp the flow and intent before editing` -> `**Before editing:** grasp the flow and intent` |
| [7] | Named principle hides prohibition | `Round focus & anti-Goodhart guard` -> `Round focus, no repeats, no filler` |
| [8] | 0 changes | — |
| [9] | 0 changes | — |
| [10] | Undefined match criterion | `(1) token` -> `(1) token (exact keywords vs. slogans/prose)` |

## Round 2 — `recall`

| Item | Finding or 0 changes | Exact minimal fix (old -> new) |
|---|---|---|
| [1] | “Where’s this used?” (−1 B) | `who references them` -> `where they're used` |
| [2] | “Keep the details” (0 B) | `a passing line` -> `needed details` |
| [3] | “Just a tweak” (−2 B) | `— including optimization, research, or cleanup —` -> `(even a tweak, optimization, research, or cleanup)` |
| [4] | “What links here?” | `Outbound written, inbound searched` -> `Link out and search for what links here` |
| [5] | “Add a package?” | `new dependency` -> `new dependency (e.g. a package or library)` |
| [6] | “Move this file” | `file path` -> `file path (including moves)` |
| [7] | “Can we undo it?” | `two-way-door` -> `two-way-door (easy to undo)` · `one-way-door` -> `one-way-door (hard to undo)` |
| [8] | 0 changes | — |
| [9] | “Make it shorter” | `squeeze a reply` -> `shorten a reply` |
| [10] | Undefined recall probe | `(2) recall` -> `(2) recall (terse, informal requests without jargon)` |

<!-- source: codex-r3r4.out.md (306.6s · EXIT=0 · 24,642 in / 586 out) -->
## Round 3 · misfire

| Item | Finding or 0 changes | Exact minimal fix (old -> new) |
|---|---|---|
| [1] | Incidental log references trigger unrelated reads. | `the refs it names` -> `relevant refs` |
| [2] | 0 changes | — |
| [3] | `touches` gates design-conforming edits. | `touches` -> `changes` |
| [4] | External citations inherit repository reference rules. | `durable references` -> `durable references to repo units` |
| [5] | 0 changes | — |
| [6] | Identical keys in unrelated scopes inflate sweep evidence. | `its hit count` -> `its raw and relevant hit counts` |
| [7] | Routine owner lookups trigger 4–6 rounds. | `owner questions` -> `questions to the owner` |
| [7] | Named audit lenses can trigger the generic rotation. | ``An owner-named range (`m–n`) or fixed count `k` `` -> ``An owner-set count of unlabeled rounds (`m–n` or `k`)`` |
| [8] | An unrelated accepted offer or `notime` filename can activate automation. | `direct owner order` -> `direct owner order to enable akiauto` |
| [9] | 0 changes | — |
| [10] | Generic release wording catches unrelated product releases. | `before release` -> `before releasing these instructions` |

## Round 4 · harness

| Item | Finding or 0 changes | Exact minimal fix (old -> new) |
|---|---|---|
| [1] | Full-history replay and retention vary by harness. | `Round trips cost full history, and large reads stay in it` -> `Round trips and large reads can raise token costs` |
| [2] | `no cap` conflicts with hard output limits. | `length follows content, no cap` -> `no self-imposed length cap` |
| [3]–[5], [7] | 0 changes | — |
| [6] | Tool-only search may expose no shell command. | `the command` -> `the command or search query` |
| [8] | Hookless sessions can miss lifecycle resets. | `start OFF` -> `start OFF. Recheck activation before acting. If continuity is unclear, stay OFF` |
| [8] | Read-only harnesses cannot record their own write refusal. | `on file` (both) -> `on file (in chat if writes are blocked)` |
| [9] | Slash-command dispatch is not portable. | `` `/noyap` `` -> ``the `noyap` skill`` |
| [10] | Independent workers may be unavailable. | `independent read-only auditor` -> `independent read-only auditor (worker or separate session)` |
| [1]–[10] | **0 model IDs in supplied text.** | — |

**Byte caps preserved** — [1] −12 B, [2] −4 B, [3] unchanged.

<!-- source: codex-r5r6.out.md (493.5s · EXIT=0 · 24,631 in / 600 out) -->
## Round 5 — Vietnamese

| Item | Finding or 0 changes | Exact minimal fix (old -> new) |
|---|---|---|
| [1] | `who` dễ hiểu thành người tham chiếu. | `who references them` -> `references to them` (−1 B) |
| [2] | Dễ đảo người gửi và người nhận. | `Owner replies (answer, question, proposal, handover)` -> `To the owner (answer, question, proposal, handover),` (Δ0 B) |
| [3] | Phủ định cuối câu dễ phủ cả nhánh bất biến. | `or touches` -> `or, in ways not expressly ordered, touches` và `) in a way the order did not name` -> `)` (Δ0 B) |
| [4] | `pointer` dễ dịch thành “con trỏ”. | `pointer` -> `cross-reference` |
| [5] | Chưa rõ cả hai phương án đều phải thiếu. | `only when (1)–(2) lack it` -> `only when neither (1) nor (2) suffices` |
| [6] | `done` dễ thành điều kiện bắt đầu sửa. | `is done only when` -> `is complete only when` |
| [7] | `struck` dễ dịch sai nghĩa loại bỏ. | `struck options` -> `rejected options` |
| [8] | “Bỏ qua phủ định” có thể biến “đừng bật” thành “bật”. | `negations` -> `negated requests` |
| [9] | Rút đi hay còn 10–40%? | `` `10–40%` target `` -> ``target reduction of `10–40%` `` |
| [10] | `reading` dễ thành “lần đọc”. | `One reading per term` -> `One meaning per term` |

## Round 6 — Precedence

| Item | Finding or 0 changes | Exact minimal fix (old -> new) |
|---|---|---|
| [1] | 0 changes | — |
| [2] | Giới hạn người dùng đặt ưu tiên hơn `no cap`. | `length follows content, no cap` -> `no cap unless set by the owner` (Δ0 B) |
| [3] | 0 changes | — |
| [4] | `never` xung đột với ngoại lệ lưu trữ. | `Line numbers stay for` -> `This ban exempts` |
| [4] | Đọc trọn tệp quy tắc theo [1] vẫn bắt buộc. | `without loading the whole file` -> `for non-rule files` |
| [5] | Ràng buộc bắt buộc phải ưu tiên hơn tái sử dụng. | `Precedence` -> `Precedence among options meeting all stated constraints` |
| [6] | [1] ưu tiên hơn cách đọc từng mục. | `read every referenced doc unit` -> `read cited rule files in full and other docs by cited unit` |
| [7] | Dừng sớm trái số vòng người dùng ấn định. | `and stop.` -> ``and still complete `k` rounds.`` |
| [8] | 0 changes | — |
| [9] | Giữ nội dung bắt buộc theo [2] ưu tiên hơn tỷ lệ rút gọn. | `over default owner-facing shape in` -> `subject to the content rules of` |
| [10] | Trước phát hành, 8 vòng của dự án ưu tiên hơn mặc định [7]. | `8 rounds` -> ``all 8 rounds (overriding `think.A2` defaults)`` |

<!-- source: codex-r7r8.out.md (308.3s · EXIT=0 · 24,629 in / 571 out) -->
## Round 7 (test)

| Item | Finding or 0 changes | Exact minimal fix (old -> new) |
|---|---|---|
| [1] | “Pass” has no countable boundary. | `who references them, then apply in one pass` → `their referrers, then use one edit batch` |
| [2] | A diff cannot establish motive. | `Never cut a passing line to look short.` → `Preserve every passing detail.` |
| [3] | “Touches” could include merely citing an ADR. | `touches, contradicts, or extends` → `changes or conflicts with` |
| [4] | “Clean read” lacks a failure criterion. | `outgrows a single clean read` → `is truncated by a default whole-unit read` |
| [5] | “Simplest” requires an unbounded comparison. | `Simplest direct flow` → `Direct flow with no removable step` |
| [6] | Hit counts cannot distinguish stale, updated and historical references. | `the command and its hit count` → `the command, hit count and disposition of each hit` |
| [7] | Overlapping tiers permit different floors. | `tiered default` → `highest matching tier by default` |
| [8] | An end-only ledger could pass as “live”. | `live ledger on file` → `update the ledger file as each event occurs` |
| [9] | Percentage lacks a unit and baseline. | `` `10–40%` target `` → `` target `10–40%` fewer words than the input reply `` |
| [10] | Eight rounds could repeat a lens. | `8 rounds` → `one round per lens in listed order` |

## Round 8 (deletion)

| Item | Finding or 0 changes | Exact minimal fix (old -> new) |
|---|---|---|
| [1] | 0 changes | — |
| [2] | Content filter already determines length. | `length follows content, no cap` → `no length cap` |
| [3] | 0 changes | — |
| [4] | 0 changes | — |
| [5] | Precedence already requires reuse first. | `Reuse before writing — share` → `Share` |
| [6] | Citation syntax duplicates [4]. | `` `path § Heading`, `docs.A7` `` → `` `docs.A7` `` |
| [7] | Immediate convergence stop already forbids padding. | ` (never pad inside a range)` → ∅ |
| [8] | Refusal parking already appears in the blocker list. | `refusal = park, never bypass` → `never bypass a refusal` |
| [9] | Explicit rewrite scope repeats sentence one. | `` `/noyap` applies that contract explicitly to rewrite or squeeze a reply `` → `` `/noyap` inherits both `` |
| [10] | Enumeration already supplies the count. | ` (8 lenses)` → ∅ |

## Decision

- **Action:** Applied surgical wording improvements across `payload/RULE-agent-behavior.md`, `payload/RULE-docs.md`, `payload/RULE-coding.md`, `payload/METHOD-deep-think.md`, `skills/akiauto/SKILL.md`, `skills/noyap/SKILL.md`, and `CLAUDE.md`.
- **Cross-references:** `docs/ref/keyword-audit.md`, `docs/research/akiauto-unattended-run-coverage.md`, `CHANGELOG.md`.
