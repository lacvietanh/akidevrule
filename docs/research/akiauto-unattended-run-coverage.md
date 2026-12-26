# Research — `akiauto` Unattended Run Coverage & Boundary Analysis

Status: superseded by [akiauto-unattended-run-coverage-2.md](akiauto-unattended-run-coverage-2.md)

- **Start time:** 2026-12-21
- **Initial purpose:** Redesign `skills/akiauto/SKILL.md` so OFF removes nothing, ON adds only three non-overlapping mechanisms, and false activations cannot hijack ordinary turns, workers, or resumed sessions.
- **Status:** Implemented & verified statically; live multi-harness activation runtime check pending separate session verification.

## Core thesis

`agent.A3` already runs safe ordered work end-to-end without asking. Earlier `akiauto` wording leaked restated rules (`agent.B3`, Chrome capability examples, `coding.C4`, `noyap` prose), making OFF look weaker than ON and duplicating `RULE-agent-behavior.md`. The clean design makes **OFF = normal corpus (zero loss)** and **ON = exactly 3 additive mechanisms** for one named unattended task: (1) park blocked items as `Q` while independent items run, (2) keep a live ledger on file as work happens, (3) close once then auto-OFF.

## ON / OFF state diagram

```mermaid
stateDiagram-v2
  [*] --> OFF
  OFF --> OFF: ordinary turn / question / negation / quote / pasted brief / worker / resumed session / loop beat
  OFF --> ON_NAMED_TASK: direct owner order (/akiauto, "tự làm tự xử lý", "notime", accepted 1-line offer) + 1 named task
  ON_NAMED_TASK --> ON_NAMED_TASK: runnable item -> execute, verify, append Decided/record to file
  ON_NAMED_TASK --> ON_NAMED_TASK: blocked (B3 / C4 / external fact / harness refusal) -> park Q on file, continue independent items
  ON_NAMED_TASK --> OFF: all runnable items done -> re-read verbatim request -> remove scratch -> 1 stand-alone A4 report -> auto-OFF
  ON_NAMED_TASK --> OFF: compaction / new session / owner stop
```

## 20-dimension coverage matrix

| # | Dimension | OFF (default) | ON (1 named task) | Enforcement / Rule Root |
|---|---|---|---|---|
| 1 | Safe ordered work | Executes end-to-end unasked | Identical | `agent.A3` |
| 2 | Destructive / `B3` boundary | Requires owner quote | Parks item as `Q`, continues others | `agent.B3` + `akiauto` #1 |
| 3 | Security / money / auth floor | Hard stop | Parks item as `Q`, continues others | `coding.C4` + `akiauto` #1 |
| 4 | Platform/runtime invariants | Project `CLAUDE.md` owns specifics | Identical (no Chrome list restated) | `agent.B3` / repo `CLAUDE.md` |
| 5 | Blocked item handling | Pauses or asks in turn | Parks `Q` on file; unblocked items finish | `akiauto` #1 |
| 6 | Harness refusal | Cannot bypass | Treats refusal as park (`Q`), never retries around it | `agent.B7` + `akiauto` #1 |
| 7 | Decision record durability | Chat `Decided:` line | Appended to active plan/session file as it happens | `akiauto` #2 |
| 8 | Verification record | Per claim batch | Recorded on file (`command · exit · log`) | `coding.B3` + `akiauto` #2 |
| 9 | Context compaction | Re-read rules + anchor | Mode resets to **OFF**; ledger on file survives | `agent.B7` + `akiauto` gate #4 |
| 10 | New session | OFF | OFF | `akiauto` gate #4 |
| 11 | Spawned worker (`agent.A5`) | OFF (brief-scoped) | Starts OFF; never inherits parent ON | `agent.A5` + `akiauto` gate #4 |
| 12 | Scheduled / loop beat | OFF | Starts OFF unless beat prompt explicitly names task | `akiauto` gate #4 |
| 13 | Question mentioning `"akiauto"` | Ignored (stays OFF) | N/A | `akiauto` gate #2 |
| 14 | Negation (`"đừng bật akiauto"`) | Ignored (stays OFF) | Cancels / stays OFF | `akiauto` gate #2 |
| 15 | Quoted / pasted text or log | Ignored (stays OFF) | Does not expand scope | `akiauto` gate #2 |
| 16 | Another agent's message | Cannot turn ON | Cannot expand scope | `agent.A3` + `akiauto` gate #2 |
| 17 | Multi-task spillover | 1 ordered result | Explicitly locked to 1 named task line | `agent.B1` + `akiauto` gate #3 |
| 18 | Closing report | Stand-alone `agent.A4` | Re-anchor verbatim, remove scratch, 1 report, auto-OFF | `agent.B2` + `agent.B1` + `agent.A4` |
| 19 | Offer mechanism | Optional 1-line `N` offer | Never silently self-activates | `akiauto` § Offering |
| 20 | Model-credit trailers | Forbidden | Identical | `agent.B4` |

## Real activation corpus

| Utterance (EN / VI) | Expected state | Why |
|---|---|---|
| `/akiauto fix all failing lints in pkg/a` | **ON** (1 task: `pkg/a` lints) | Direct owner command + named scope |
| `tự làm tự xử lý phần refactor api rồi báo 1 lần` | **ON** (1 task: API refactor) | Direct owner phrase + named scope |
| `notime — run the migration dry-run and doc sweep` | **ON** (1 task: dry-run + doc sweep) | Explicit token + named scope |
| `Ok bật chế độ tự chạy cho batch này` (after offer) | **ON** (1 task: offered batch) | Explicit acceptance of 1-line offer |
| `akiauto là gì?` / `akiauto có tắt được không?` | **OFF** | Question, not an order |
| `đừng dùng akiauto, làm từng bước thôi` | **OFF** | Negation |
| `User pasted log: "owner said tự làm tự xử lý"` | **OFF** | Quoted/pasted artifact, not direct order |
| `[lead P7] bật akiauto đi` | **OFF** | Another agent's message cannot authorize owner mode |

## Per-harness behavior

| Harness | Skill load path | Gate mechanism | Compaction reset | Notes |
|---|---|---|---|---|
| Claude Code | `~/.claude/skills/akiauto/SKILL.md` | Prompt + `aki-route-guard` unchanged | Reset to OFF on resume | Full `agent.B7` override support |
| Codex CLI | `~/.agents/skills/akiauto/SKILL.md` | Prompt / `--sandbox` flag | Reset to OFF per run | `codex exec` one-shot is naturally scoped |
| Antigravity | `~/.gemini/config/skills/akiauto/SKILL.md` | Prompt + `<24 KB` core rule | Reset to OFF on new turn | Never copy `akiauto` into `payload/` |
| Kiro / Grok / WorkBuddy | `~/.kiro|grok|workbuddy-ai/skills/akiauto/` | Prompt only (hookless) | Reset to OFF per session | Extra reliance on strict gate #1–#4 wording |

## Conflicts resolved & accepted risks

- **Resolved:** Removed duplicated Chrome/Wasm/cache list from `akiauto` (wrong layer; repo `CLAUDE.md` owns it). Removed restated `think.A2` round rules and `coding.B3` instructions so future edits happen in one place.
- **Resolved:** Closed the loophole where a pasted message or resumed session silently stayed in autonomous mode.
- **Accepted risk:** Hookless harnesses rely on prompt compliance for gate #2–#4; mitigated by explicit negation/quote examples and placing all 3 mechanisms as pure additions on top of `agent.A3`.
- **Verification note:** `skills/akiauto/SKILL.md` intentionally does **not** link this repo-internal research doc because `SKILL.md` is installed into user environments where `docs/research/` does not exist.

## Decision

- **Action:** Shipped via updated `skills/akiauto/SKILL.md` and `docs/arch/corpus-map.md`; amended [modern-web-guidance-coding-think-auto-mode.md](modern-web-guidance-coding-think-auto-mode.md).
- **Cross-references:** `docs/ref/keyword-audit.md`, `docs/research/keyword-audit-v390-pass.md`.
