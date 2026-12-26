# Keyword audit, 2026-12-26: pre-3.10.0 safety, linter and wording fixes

## Start time
2026-12-26, 14:25 +07.

## Initial purpose
Eight-round `/akithink` deep analysis followed by an independent blind Codex CLI audit (`gpt-6.3-astra`, `model_reasoning_effort=max`, `--sandbox read-only --ephemeral`) per [docs/ref/keyword-audit.md](../ref/keyword-audit.md) across all ten pre-3.10.0 review items (`A1`–`A6`, `E1`–`E3`, `N1`) plus the `A7` reference typo (`METHOD-deep-think.md`).

Constraints: Antigravity rendered `akirule-agent-behavior.md` at most 23,500 B (`scripts/test-install-smoke.mjs` budget; hard cap 24,000 B); public `payload/`, `skills/`, and `claude/` strictly English without private paths or auditor model IDs; zero hard-wrapping (`agent.C3`).

## Strategy
1. Run eight deep-think rounds (`think.A2`, `think.B4`, `proportion`, `subtract`, `coding.B2`) on each of the ten items and fix the mechanical `A7` typo (`coding.C4 security/legal floor` -> `coding.C4 security floor`).
2. Hand only current excerpts and proposed diffs (blind to author reasoning) to Codex CLI (`gpt-6.3-astra`, `max`, read-only) for code/security edge-case inspection, CommonMark/POSIX verification, and all eight lenses of `docs/ref/keyword-audit.md`.
3. Synthesize Codex findings with independent Lead review — adopting concrete bugs and wording sharpenings while rejecting out-of-scope or premature suggestions — then implement with red-to-green regression tests (`test.C1`).

## Checklist
- [x] Eight-round `/akithink` proposals converged for `A1`–`A6`, `E1`–`E3`, `N1` and typo `A7` applied.
- [x] Blind Codex CLI (`gpt-6.3-astra`, `max`, read-only) audit completed with in-memory probes across all 11 items (3 ACCEPT, 7 REVISE, 1 REJECT).
- [x] Lead synthesis applied across hooks, linters, rules, skills, docs, fixtures, and regression tests.
- [x] Mechanical verification (`test-aki-ask.mjs`, `test_lint_probes.py`, `test-install-smoke.mjs`, `scythe.py --all --refs`, `release_lint.py --latest`, `plan_lint.py`, `suite_lint.py`).

## Result

### Per-item verdict and Lead synthesis
| Item | Target | Blind Codex verdict | Lead synthesis decision |
|---|---|---|---|
| A1 | `claude/hooks/aki-ask.mjs`, `docs/arch/ask-back.md`, `scripts/test-aki-ask.mjs` | ACCEPT | Adopted as proposed: `isHomeOrAbove` guard returns `null` from `treeRoot(cwd)` when started at `$HOME`, `/` or an ancestor of `$HOME`, and `classify()` returns `"ask"` when `!ctx.tree` after `inScratch`. |
| A2 | `skills/akiflow/SKILL.md`, `skills/akiflow/scripts/council_verify.py` | REVISE | Adopted Codex catches: direct `python3 ~/.claude/skills/akiflow/scripts/council_read.py "$ROOM/chat.md"` lines (preserving literal allowlist prefix matching in `lib/permissions.mjs` and removing `$R`, `<chat.md>`, `|`), explicit lead-relay contract for read-only seats and `REMIND-<n>`, and `\b(?:ACK|OVERRULE)` in `council_verify.py` to reject `NACK REMIND-1`. |
| A3 | `payload/RULE-coding.md`, `payload/RULE-test.md` | REVISE | Adopted Codex catch: kept `payload/RULE-test.md` §0 untouched (avoiding a redirection-target loophole where `aki_shell.mjs` drops redirect destinations) and replaced the invalid shell snippet in `payload/RULE-coding.md` B3 with runner capture or an exclusive scratchpad log obeying `test.§0`. |
| A4 | `skills/akiflow/scripts/ship_gate.py`, `scripts/test_lint_probes.py` | REVISE | Adopted Codex catches: NFC normalization on read, expanded `_UNVERIFIED` and `_NEGATED_UNVERIFIED` (`0 items not verified`, `did not verify`, `not **verified**`, Vietnamese NFD/NFC phrases), Markdown emphasis stripping before matching, `re.I` on `_QITEM`, `\bstill\s+open\b`, and fixing struck-Q `q_rest` slicing so `~~Q7 — still unverified~~` cannot bypass the hold. |
| A5 | `payload/RULE-agent-behavior.md` C3 | REJECT | Adopted Codex subtraction: removed the contradictory convention escape clause outright (231 B line, saving 57 B to 23,309 B raw / 23,426 B AGY rendered — 74 B under the 23,500 B budget). |
| A6 | `skills/akiauto/SKILL.md` §4–5 | REVISE | Adopted Codex generalization: classified parked items by what unblocks them (`Q` when owner answer/action is needed, `N` when a hold needs neither, naming what ends it and when per `agent.A4`) rather than hardcoding HTTP `429`, and synced §5 closing format. |
| A7 | `payload/METHOD-deep-think.md` B4 | ACCEPT | Kept as applied (`security/legal floor` -> `security floor`, matching `coding.C4`). |
| E1 | `skills/akiflow/scripts/suite_lint.py`, `scripts/fixtures/homewipe.json` | REVISE | Adopted Codex narrowing: skip literal single-quoted home tokens (`'$`, `'~`, `"~`) and strip internal quotes only when the operand ends with `*`, closing `rm -rf "$HOME/"*` and `rm -rf "$HOME""/"*` without falsely flagging `rm -rf "$HOME"/"*"` or `rm -rf '$HOME/'*`. |
| E2 | `skills/akiflow/scripts/release_lint.py`, `scripts/test_lint_probes.py` | REVISE | Adopted Codex separation of prose scope vs parity scope: empty `[Unreleased]` expands `--latest` prose scope to `all_blocks[:2]`; non-empty `[Unreleased]` stays prose-only while forward parity always validates the newest shipped version against full `releases.json` membership (`count == 1`). |
| E3 | `skills/akiflow/scripts/scythe.py`, `skills/akiflow/scripts/plan_lint.py` | REVISE | Adopted shared CommonMark §4.5 `_update_fence(raw, run)` helper (`^ {0,3}`, backtick info guard, EOF comment flush) across `_lint_md`, `_index_headings`, `_lint_refs`, aligned fence indentation in `ship_gate.py`/`release_lint.py`/`plan_lint.py`, fixed relative `docs/research/` exclusion in `_is_historical`, and prevented short-code heading double-counting in `_index_headings`. |
| N1 | `claude/hooks/aki-compact-reread.mjs`, `payload/RULE-agent-behavior.md` B7 | ACCEPT | Rejected adding a 3rd post-compaction question (`proportion.B3`, `ux.A1`, 23.5 KB budget). Reopen criterion: >5% avoidable post-compaction owner handback across >=30 post-3.10.0 sessions with compaction. |

### Cross-cutting Codex findings — Lead triage
- **Adopted:** commit all untracked `docs/research/` files indexed in `docs/index.md` (`plan_lint.py` exit 0); reconcile `CHANGELOG.md` 3.10.0 date to `2026-12-26`; qualify `README.md` Windows row noting the deletion ask-back hook is POSIX-only; apply the two 1-line `scythe.py` fixes (`_is_historical` leading slash, `_index_headings` duplicate key) and align `^ {0,3}` fence indentation across the four Python linters.
- **Rejected (out-of-scope / false positive):** removing model-tier tables from `skills/akiflow/references/harness-facts.md` and `claude/agents/aki-hands.md` (`skills/akiflow/SKILL.md` deliberately delegates host tier resolution to `harness-facts.md`; the public restriction in `docs/ref/keyword-audit.md` targets auditor model IDs); rewriting `council_verify.py` `check_req_coverage` (the docstring explicitly preserves block and pipe forms to avoid fail-open regressions); widening `release_lint.py` to fail on undated headings or empty sections (risks false-failing valid downstream Keep-a-Changelog drafts).

### Eight-round keyword audit (`docs/ref/keyword-audit.md`)
| Round | Lens | Surface checked | Result |
|---|---|---|---|
| R1 | `token` | A2 seat/ACK, A3 log capture, A5 physical lines, A6 parked holds, A7 C4 floor, N1 compaction | A2 names lead and `<seat-name>.md`; A3 names original exit status; A5 keeps `hard-wrap` and physical line; A6 names closing event and time; A7 and N1: 0 changes. |
| R2 | `recall` | Read-only return, long output, wrapped files, service/owner waits, security floor, resume | A6 keys on owner action vs hold instead of HTTP `429`; A2 covers all read-only cross-seat messages; other surfaces: 0 changes. |
| R3 | `misfire` | Shell placeholders, `NACK` substring, file convention escape, timed bans, historical failures | Removed A2 `$R`/`<chat.md>`/`|` and A3 redirect exception; removed A5 convention escape; A6 separates hold from owner approval; A7 and N1: 0 changes. |
| R4 | `harness` | Claude Code/Antigravity literal prefixes, Codex, Kiro, Grok, WorkBuddy, hookless/read-only | A2 uses direct script invocations matching `lib/permissions.mjs` and lead-supplied excerpts; A3 allows runner capture; A5–A7 and N1 portable across harnesses. |
| R5 | `Vietnamese` | Read-only relay, literal path, hard-wrap, timed wait vs approval wait, security, compaction | A6 cleanly separates waiting for a time/event from waiting for owner approval; A5 removes ambiguous convention escape; others: 0 changes. |
| R6 | `precedence` | Seat write boundaries, `test.§0` depth, C3 structural breaks, A4/B3, C4 floor, B7 recovery | A2 preserves read-only boundary; A3 preserves `test.§0`; A5 enforces no-wrap without contradiction; A6 aligns with `agent.A4` and `agent.B3`; A7 and N1: 0 changes. |
| R7 | `test` | Chat vs seat-file trace, shell syntax, rendered AGY UTF-8 bytes, closing conditions, reopen metric | A2 defines relay trace; A3 removes invalid `<` syntax; A5 yields measurable 23,426 B AGY render; A6 gives observable hold conditions; N1 defines >=30-session reopen denominator; A7: 0 changes. |
| R8 | `deletion` | Duplicate relay text, redirect snippet, convention escape, `429`-only wording, `/legal`, 3rd Q | Cut A5 convention escape (-57 B), A3 broken redirect snippet, A7 `/legal`, A2 `$R` indirection, and N1 3rd question. |

## Conclusion
`VERDICT: PASS` (after Lead synthesis and mechanical verification). Every wording change passed all eight lenses with net-negative resident bytes on `payload/RULE-agent-behavior.md` (`23,426 B` AGY rendered, 74 B below the 23,500 B budget).
