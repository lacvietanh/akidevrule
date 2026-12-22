# Modern web guidance, coding-to-think coupling, and opt-in autonomous mode

Plan executed and closed on 2026-12-20 per [modern-web-guidance-coding-think-auto-mode.md](../../research/modern-web-guidance-coding-think-auto-mode.md) on `/Volumes/DEV/AkiDevRule/` while preserving all 84 pre-existing dirty entries on `master` (no commit, no push, no release).

## Checklist

- [x] **Part A — Modern native web platform guidance**
  - [x] Add one stack-agnostic native-platform-first phrase to `payload/RULE-coding.md` (`coding.A2`).
  - [x] Generalize `payload/RULE-ui-pattern.md` title/scope beyond Nuxt/Vue/Tailwind and add `A5. Native web platform first & Baseline` (Baseline Widely Available target, progressive enhancement, explicit repo-wrapper precedence over `ui.B6`, optional user-approved `DISABLE_TELEMETRY=1 npx modern-web-guidance` lookup/legacy-scan with no bundled corpus and no auto-run of unpinned `@latest`).
  - [x] Route `.html`/`.htm` to `RULE-ui-pattern.md` only (not `ux`) and include them in the code route in `payload/route-map.json`.

- [x] **Part B — Couple `METHOD-deep-think.md` onto `coding` + `pattern`**
  - [x] Add `"METHOD-deep-think.md"` to the code route in `payload/route-map.json`.
  - [x] Add one passive-mode code-route scope sentence in `payload/METHOD-deep-think.md` (`think.A2`) so routine two-way-door edits run one inline Module 3 check without stalling in 5-phase interrogation.
  - [x] Update `skills/akirule/SKILL.md` (`Delivery` hook summary, `coding`/`ui`/`think` route clauses & signals).
  - [x] Add `'METHOD-deep-think.md':'think'` to `TOPIC` in `scripts/second_hop_audit.py`.

- [x] **Part C — Opt-in autonomous mode (`akiauto`) + capability-degradation boundary**
  - [x] Add a concise platform-capability parenthetical (`e.g. disabling Wasm, JIT, GPU, audio, or cache defaults — reversible or not`) to `payload/RULE-agent-behavior.md` `B3`'s last bullet while keeping rendered `akirule-agent-behavior.md <= 23,500 B` (measured `23,407 B`).
  - [x] Create `skills/akiauto/SKILL.md` (OFF by default, `user-invocable: true`, referencing `agent.A3`/`agent.B3`/`think.A2`/`coding.C4`/`noyap` by address, no duplicated kill-test prose, hard `"never silently degrade platform capabilities"` + `"never pad past convergence"` boundaries).

- [x] **Change sweep & verification**
  - [x] Update `docs/arch/corpus-map.md`, `docs/arch/rule-delivery-architecture.md`, `README.md` (12→13 skills, `akiauto` row, hook/route summary), `docs/index.md`, and `CHANGELOG.md` (`[Unreleased]` with full reasoning + sweep list).
  - [x] Run `scythe.py` on modified Markdown files (0 hits), `plan_lint.py docs/plan` (0 hits), verify exact byte caps (`akirule-agent-behavior.md` = `23,407 B <= 23,500 B`, `akirule-ui-pattern.md` = `23,169 B`, `akirule-deep-think.md` = `17,225 B`), run `node install.mjs` (exit 0), verify deployed `skills/akiauto/SKILL.md` in all 6 harness roots and `route-map.json` via functional probe, confirm public-boundary grep 0 hits and `git status --short` preserved all 84 pre-existing entries.
