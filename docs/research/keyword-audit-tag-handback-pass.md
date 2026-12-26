# Keyword audit, 2026-12-26: remote tag push fallback and owner hand-back checks

## Start time

2026-12-26, 13:20 +07.

## Initial purpose

Eight-round `/akithink` subtraction pass followed by the blind eight-lens audit of [docs/ref/keyword-audit.md](../ref/keyword-audit.md) on the rule and skill lines written after the 2026-12-26 tag and restart hand-back incident ([agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments, session `92acbc75`), comparing the working tree of 3.10.0 against the snapshot installed at 10:53 +07 that morning.

Constraints: resident Antigravity core file (`akirule-agent-behavior.md`) at most 23,500 bytes; no new hook, gate or file in `payload/`; zero collision with the open review items of session `dca80e4f`.

## Strategy

1. Run eight deep-think rounds with mandatory per-round subtraction (`think.A2`, `think.B4`) over the draft left by session `92acbc75` (`payload/RULE-release.md` A3 and B4, `skills/akiauto/SKILL.md` § 4, `payload/RULE-agent-behavior.md` A4 `Q`, `skills/akiopen/SKILL.md` § Report).
2. Hand only the before/after diffs (blind to the author's reasoning) to an independent read-only `aki-judge` seat across all eight lenses of `docs/ref/keyword-audit.md` plus `CLAUDE.md` § Change sweep.
3. Address every standing finding, re-verify with the blind `aki-judge` seat across all eight lenses, and run the mechanical checks (`test-install-smoke.mjs`, `test-aki-ask.mjs`, `release_lint.py`, `scythe.py --refs`, `plan_lint.py`).

## Checklist

- [x] Eight-round `/akithink` pass: cut `akiopen` waiting-line `<who>` slot (parked/wishlist items have no active actor); closed pronoun and push-authorization gaps on `release.A3`; separated `agent.A4` `Q` branches with semicolons.
- [x] First blind `aki-judge` eight-lens pass: FAIL with 12 findings across R1, R2, R3, R4, R6, R7, R8 and Change sweep (R5 Vietnamese: 0 findings).
- [x] All 12 findings resolved in `payload/RULE-release.md`, `skills/akiship/SKILL.md`, `skills/akiauto/SKILL.md`, `payload/RULE-agent-behavior.md`, `skills/akiopen/SKILL.md`, `CHANGELOG.md`, and `docs/index.md`.
- [x] Second blind `aki-judge` pass and mechanical checks (`test-install-smoke.mjs`, `test-aki-ask.mjs`, `release_lint.py --latest`, `scythe.py --refs`, `plan_lint.py`).

## Result

### Pre-audit subtraction (from the 8-round `/akithink` pass)

- `skills/akiopen/SKILL.md` line 39: removed `and who acts on it (<step> ≥ <date>, <who> · <step> due <date>, <who> · <plan> wishlist, <who>)`. Waiting items are gated on future dates or `Status: wishlist / on hold` where no actor acts now; the recorded failure put an actionable check into the waiting line rather than lacking a `<who>` tag on a wishlist plan.

### Blind eight-lens audit findings (pass 1 → resolution)

| Round / Lens | Finding | Resolution |
|---|---|---|
| R1 `token` | F5: `akiauto` § 4 used `tool` to cover `git push`, a CLI subcommand inside the same shell tool | Renamed to `a dedicated tool or direct subcommand` (`skills/akiauto/SKILL.md` § 4) |
| R1 `token` | F6: `agent.A4` `Q` asked `"who did it last time, and how?"` without naming concrete lookup surfaces | Named ``docs, `git log` or sessions`` (`payload/RULE-agent-behavior.md` A4) |
| R1 `token` | F8: `release.A3` mixed `<version>` and `<full SHA>` placeholders with literal `1.10.1` in one refspec | Unified on `<version>` and `<full SHA>` in the fallback clause (`payload/RULE-release.md` A3) |
| R2 `recall` | F7: `but refuses git tag <version>` missed pre-call permission-prompt avoidance in unattended runs | Broadened to ``is refused or not pre-allowed`` (`payload/RULE-release.md` A3) |
| R3 `misfire` | F1 (CRITICAL): `akiopen` `the owner only where agent.A4 allows a Q` evaluated true on every un-ordered `agent.B3` item (`publish`, `tag`) via `A3`'s escalation list, licensing owner attribution on `tag` | Replaced with `the owner only when their own hands or eyes must perform it, never when an agent act merely waits on their order` (`skills/akiopen/SKILL.md`) |
| R3 `misfire` | F3a (HIGH): `"who did it last time, and how?"` locked in past mistaken owner hand-backs (`"last time = owner"`) and omitted `allowed` against past self-widened permissions | Replaced with `after your tools fail and docs, git log or sessions show no allowed agent way (cite both)` (`payload/RULE-agent-behavior.md` A4) |
| R3 `misfire` | F4a: annotated-tag exclusion named only GitHub Release titles, missing `git describe` and signed tags (`-s`) | Keyed to repo lightweight-tag convention: `(neither git tag -a nor -s required, and no local <version> tag exists)` (`payload/RULE-release.md` A3) |
| R4 `harness` | F5b: `akiauto` § 4 `only a tool ... never a script, a shell` collided with shell-only harnesses (Codex, Antigravity, Kiro, Grok, WorkBuddy, vanilla Claude Code) | Replaced with `never an interpreter, script, subshell or another machine used as a carrier for the refused command` (`skills/akiauto/SKILL.md` § 4) |
| R4 `harness` | F9: `akiopen` cited `agent.A4` on skills-only harnesses where `RULE-agent-behavior.md` is not preloaded at session open | Resolved by F1's self-contained actor condition (`skills/akiopen/SKILL.md`) |
| R5 `Vietnamese` | 0 findings | Checked across all changed files |
| R6 `precedence` | F1b: `akiopen` `where agent.A4 allows a Q` excluded non-blocking `coding.B3` rung-6 human visual/UX `N` items | Resolved by F1 (`hands or eyes must perform it` covers both `Q` and rung-6 `N`) |
| R6 `precedence` | F2a (CRITICAL) & F2b: `release.A3` remote tag push conflicted with `akiship` Phase 3 Step 3 (before `ship_gate.py` and branch push) and cited `B8` exclusively (excluding direct `agent.B3` push orders) | Gated `release.A3` on `Once the released commit is pushed` and aligned `skills/akiship/SKILL.md` Phase 3 Step 3 to defer the remote tag push to Step 4 (or report `Q` when local-only) |
| R7 `test` | F3b & F4b: `agent.A4` left no artifact trace in `Q`, and release-title extraction was not checkable from git refs alone | Added `(cite both)` in `agent.A4` and keyed `release.A3` to existing tag convention / local tag presence |
| R8 `deletion` | F3c (HIGH) & F4c: cutting `after your own tools failed` dropped the current-attempt floor on first-time acts; moving from `B4` dropped the local-tag clobber guard | Restored `after your tools fail` in `agent.A4` (net -5 bytes vs 10:53 baseline) and `no local <version> tag exists` in `release.A3` |
| Change sweep | F10: audit record path cited in `CHANGELOG.md` before creation and indexing | Created this record and indexed it in `docs/index.md`; updated `skills/akiship/SKILL.md` |

### Verification

- Second blind eight-lens pass by `aki-judge` (`d8475a18`) returned `VERDICT: PASS` (`0 findings` across `R1`–`R8` and `CLAUDE.md` § Change sweep). Local runs on `/Volumes/DEV/AkiDevRule`: `node scripts/test-install-smoke.mjs` exited `0` (`OK: installer smoke passed on darwin`, source `23,366` bytes, Antigravity rendered `23,483` bytes against `23,500` ceiling — `-5` bytes vs 10:53 baseline), `node --test scripts/test-aki-ask.mjs` exited `0` (`214/214` pass, `0` fail), `release_lint.py --latest` exited `0`, `scythe.py --refs` on all 10 touched files exited `0`, `suite_lint.py` exited `0`, and `plan_lint.py` reported only the 9 expected `[UNTRACKED]` uncommitted 3.10.0 research docs (`RESIDUE_CHECK=CLEAN`).
- **Not verified:** empirical multi-model situation replay on the updated push-ref wording (noted in [akiauto-unattended-run-coverage-2.md](akiauto-unattended-run-coverage-2.md) § Amendments) and a live release cutting its tag via `release.A3`'s push fallback.

### Corroborating links

- [agent-painpoints-oct28.md](agent-painpoints-oct28.md) § Amendments (2026-12-26 entries for session `92acbc75`).
- [akiauto-unattended-run-coverage-2.md](akiauto-unattended-run-coverage-2.md) § Amendments (2026-12-26 § R6 entry).
- [keyword-audit-akiflow-thinking-pass.md](keyword-audit-akiflow-thinking-pass.md).

## Decision

- **Action:** `payload/RULE-release.md` (§ A3, § B4), `skills/akiship/SKILL.md` (Phase 3 Step 3), `skills/akiauto/SKILL.md` (§ 4), `payload/RULE-agent-behavior.md` (§ A4 `Q`), `skills/akiopen/SKILL.md` (§ Report), `CHANGELOG.md`, `docs/index.md`. Held uncommitted and uninstalled on Mac for session `dca80e4f` to pull and bundle with its `Q3` install pass.
- **Cross-references:** `docs/research/agent-painpoints-oct28.md`, `docs/research/akiauto-unattended-run-coverage-2.md`, `docs/index.md`, `CHANGELOG.md`.
