# Modern web guidance, coding-to-think coupling, and opt-in autonomous mode

**Start time:** 2026-12-20

**Initial purpose:** Three owner orders in one round on `AkiDevRule` (`master`, HEAD `119e32d`, working tree holding 84 pre-existing dirty entries): (1) apply `/akithink` deep analysis to `GoogleChrome/modern-web-guidance` so coding, web, pattern, and plan work favors modern native web platform APIs and native flows over legacy workarounds and bloated code; (2) couple `METHOD-deep-think.md` onto every `coding` and `pattern` signal so first-principles and adversarial critique always engage (owner accepts the extra token load); (3) survey real sessions where the owner repeatedly reminded the external `"before asking user"` prompt and `"notime please auto"` workflow, then distill that philosophy concisely into `AkiDevRule` as **OFF by default** (never loaded or applied by default; suggest asking the user or auto-load only on autonomous/long-task/`"tự làm tự xử lý"` signals). Hard constraints: `payload/RULE-agent-behavior.md` stood at `23,210 B` (`akirule-agent-behavior.md` = `23,327 B`, `173 B` under the `23,500 B` target and `673 B` under the `24,000 B` `AG_RULE_BYTE_CAP`); `CLAUDE.md` forbids bundling large reference corpora; `payload/`, `skills/`, and `claude/` are PUBLIC and English-only (except narrow VI router signals).

**Strategy:**
1. Verify `GoogleChrome/modern-web-guidance` architecture, token profile, CLI flags, Baseline model, and telemetry defaults via web search.
2. Read the exact prior rule corpus (`payload/RULE-agent-behavior.md`, `RULE-coding.md`, `RULE-pattern-core.md`, `RULE-ui-pattern.md`, `METHOD-deep-think.md`, `route-map.json`, `skills/akirule/SKILL.md`, `skills/akithink/SKILL.md`, `skills/noyap/SKILL.md`, `claude/hooks/aki-route-guard.mjs`, `install.mjs`, `scripts/second_hop_audit.py`, `scripts/akistrict_loadcomply.py`, `docs/arch/corpus-map.md`, `docs/arch/rule-delivery-architecture.md`, `README.md`) plus prior decision records (`question-vs-action-oct20.md`, `order-fidelity-decisions-dec09.md`, `rename-sweep-rule-placement-dec15.md`).
3. Inspect the two referenced prompt sources (`ask-user-gate.md` and `notime-please-auto.md`) and survey session records (`ss` and archived transcripts) for real reminder counts across session types.
4. Convene 3 stateless blind review seats via `aki__agy_run` (`mode="plan"`): **challenger** (`claude-opus-5-5-medium`), **architecture** (`gemini-4-neon-medium`), and **flow** (`gemini-4-hydrogen-high`).
5. Run self-run `/akithink` synthesis (Modules 1–5, 2+ rounds to convergence) resolving every seat finding before writing code.

**Checklist:**
1. Verified `GoogleChrome/modern-web-guidance` mechanics, token costs, `legacy-scan`, Baseline status, and `DISABLE_TELEMETRY=1`.
2. Read core, contextual, routing, guard, installer, and audit files whole.
3. Read `ask-user-gate.md`, `notime-please-auto.md`, and `operation-and-compaction-flow-audit.md` (layering note).
4. Surveyed session records (`ss` and archive JSON transcripts) across project and role types.
5. Executed 3 blind review seats (`challenger`, `architecture`, `flow`) and reconciled all disagreements.
6. Completed `/akithink` synthesis (goal chain, facts/constraints/assumptions, Module 3 critique, Module 4 decision test + growth estimate, Module 5 SFX/EC verdicts).

**Result:**

### 1. `GoogleChrome/modern-web-guidance` findings
- Apache-2.0 open-source agent skill + CLI stewarded by browser vendors (Chrome, Edge, Firefox, MDN) covering 10 domains: HTML, CSS, JavaScript, Web UI, Forms, Accessibility, Color, Performance (Core Web Vitals), Security, and Web AI.
- Progressive-disclosure retrieval keeps rest cost tiny: `SKILL.md` description (~205 tokens at rest) → `search "<query>"` (~530 tokens, returns IDs/scores) → `retrieve "<id>"` (~800 tokens, writes to `/tmp/mwg-guide-*.md` above ~9.5 KB).
- `legacy-scan <path>` statically detects deterministic legacy patterns (~20% of corpus, AST-based via `ts-morph`/`linkedom`) for modernization refactors.
- Uses W3C **Baseline** status (Widely Available vs Newly Available) with lightweight progressive-enhancement fallbacks.
- **Privacy / operational caveat:** sends anonymous usage telemetry (agent names, search keywords, retrieved IDs) unless `DISABLE_TELEMETRY=1` is set; unpinned `npx ...@latest` runs network code and stalls in offline/sandboxed environments.
- **Fit with `AkiDevRule`:** bundling 200+ guides violates `CLAUDE.md` Non-goals ("no bundled large reference corpora") and inflates context. Distilling the *native-platform-first + W3C Baseline Widely Available + progressive-disclosure lookup* discipline into existing rules captures the durable value with zero bundled corpus and zero mandatory network dependency.

### 2. Real session survey — `"before asking user"` & autonomous reminders
- **Source prompts inspected:** `ask-user-gate.md` (universal non-akirule layer) and `notime-please-auto.md` (owner opt-in autonomous prompt).
- **Measured session counts (local workspace records, read-only grep):**
  - `ss` session notes: **29 unique files across 4 project dirs** matched ask/autonomous reminders (including Lead/Coordinator, Worker, Pre-ship Audit, Media/Content, Council wrap-up, and Cross-repo sessions).
  - Archived transcripts: **35 non-boilerplate complaint hits** (excluding pasted prompt boilerplate), spanning unique-file counts of `tự quyết` (30 files), `before ask` (26 files), `hỏi thừa` (21 files), `ask-user-gate` (7 files), `tự xử lý` (6 files), and `đừng hỏi` (2 files).
- **Why reminders persisted even with `agent.A3` resident:**
  - Most items in `ask-user-gate.md` duplicate `agent.A3` (kill-tests, self-sufficiency, numbered escalation options) and `agent.B2` (re-read prompt/history). Two elements were **genuinely missing or split**:
    1. **Hard safety gap (universal):** `ask-user-gate.md` explicitly forbids auto-deciding global runtime or shared-infrastructure changes that disable/degrade standard platform capabilities (WebAssembly, JIT, audio, heap/cache/GPU defaults) as "reversible technical tweaks."
    2. **Opt-in operating mode (`notime-please-auto.md`):** during urgent or long autonomous runs, owners want *all* simple/urgent/important in-scope work executed automatically via `agent.A3` + `think` self-run while hard/complex items that genuinely need owner judgment defer cleanly to a compact `/noyap`-style report — **without turning that mode on for ordinary interactive sessions.**
  - Note: `ask-user-gate.md`'s hard `"4 to 6 rounds"` clause conflicts with `think.A2`'s convergence rule (`≥2 rounds`, stop once a round changes nothing, never pad) and is dropped in favor of `think.A2`.

### 3. Blind 3-seat review & `/akithink` synthesis

- **Goal chain (`think.B1`):**
  - Immediate: add native-platform-first modern web guidance, couple `METHOD-deep-think.md` onto `coding`+`pattern` routes, and add an OFF-by-default autonomous mode distilled from `"before asking user"` + `notime-please-auto`.
  - Intermediate: eliminate legacy JS workaround reflexes and shallow leaf-patching on code edits, close the silent platform-capability degradation gap, and give autonomous/long runs a dedicated opt-in mode that stays silent on ordinary turns.
  - Ultimate: leaner, modern native-flow code and fewer wasted owner interrupts with zero resident-context bloat across Claude Code, Antigravity, Codex, Kiro, Grok, and WorkBuddy.
- **Facts / Real constraints / Assumptions (`think.B2`):**
  - Facts: `RULE-agent-behavior.md` has `173 B` under `23,500 B`; `install.mjs:411` throws if any `payload/(RULE|METHOD)-*.md` lacks `AG_RULE_MAP` AND a `skills/akirule/SKILL.md` Routes row; `skills/` auto-deploys unmodified to all 6 harnesses; `aki-route-guard.mjs` resets reads only on `compact_boundary`, so gating `METHOD-deep-think.md` on code writes amortizes **once per compaction segment**, never per edit; `scripts/akistrict_loadcomply.py` already maps `"think": "METHOD-deep-think.md"`, whereas `scripts/second_hop_audit.py` lacks it.
  - Assumption overturned by review seats: initially favored a new `payload/METHOD-autonomous.md` (`C1`). All three seats converged on **`skills/akiauto/SKILL.md` (`C2`)** instead: `C1` forces an always-resident row in `skills/akirule/SKILL.md` (Claude + Codex `AGENTS.md`) and risks AG `model_decision` false-triggering on broad "long task" wording; `C3` (section in `METHOD-deep-think.md`) becomes **ON by default** once `coding`+`pattern` routes `think`!
- **Key critiques survived & absorbed (`think.B3` / `think.B5`):**
  - **Part A (`ui.B6` clash — material EC):** native `<dialog>`/Popover and `@layer` conflict with `ui.B6` (SweetAlert2 single wrapper, unlayered `.swal2-container` override). **Fix:** state explicit repo-wrapper precedence (`agent.B6`) — native primitives are the default for *new* patterns where no repo wrapper exists; unlayered override stays scoped to SweetAlert2 interop.
  - **Part A (offline/telemetry/unpinned `@latest` — material EC):** `npx modern-web-guidance@latest` fails offline/sandboxed and sends telemetry by default. **Fix:** keep as an **optional, user-approved external lookup hint** with `DISABLE_TELEMETRY=1`, never auto-run unpinned `@latest`, never bundled.
  - **Part A (backend leak — material SFX):** keep web-specific guidance strictly in `RULE-ui-pattern.md` (generalize title beyond Nuxt/Vue/Tailwind); add only **one stack-agnostic phrase** to `coding.A2` (prefer native platform/stdlib capabilities before custom workarounds or extra dependencies).
  - **Part A (`.html`/`.htm` routing — trivial/noise EC):** route `.html`/`.htm` to `ui` only (NOT `ux`), because generated reports and email templates trigger noisy `ux.D` checks; meaning-based `akirule` still loads `ux` when interaction is actually judged.
  - **Part B (1-line edit stall — material EC):** coupling `think` to every `coding`/`pattern` edit could trigger full 5-phase interrogation or stall trivial typos. **Fix:** add one sentence in `METHOD-deep-think.md` `A2` (Passive mode): on routine code edits, size with `A1` first and run one inline Module 3 check, staying silent unless it changes the edit or surfaces a material EC/SFX; reserve full self-run rounds for `agent.A3` triggers and owner depth requests. Keep lookup-only turns excluded (`akirule` rule 2 + write-only hook).
  - **Part C (capability degradation — severe universal boundary):** fits as a **~75-byte parenthetical** in `RULE-agent-behavior.md` `B3`'s last bullet (`e.g. disabling Wasm, JIT, GPU, audio, or cache defaults — reversible or not`), keeping `akirule-agent-behavior.md <= 23,500 B` (`~23,400 B`).
  - **Part C (`skills/akiauto/SKILL.md` — OFF by default):** references `agent.A3`, `agent.B3`, `think.A2`, `coding.C4`, and `noyap` by address (no duplicated kill-test prose); ~50–60 catalog tokens at rest, 0 B added to `RULE-agent-behavior.md`, `akirule`, or Codex `AGENTS.md`.
- **Decision test & growth (`think.B4`):**
  - `RULE-coding.md` `A2` phrase: ~115 B static, O(1).
  - `RULE-ui-pattern.md` native-web section: ~1.4 KB static, amortized once per UI session.
  - `METHOD-deep-think.md` in `route-map.json` code route + `think.A2` guard: 15.7 KB read **once per compaction segment per session**, O(1) per compaction (not per edit or per file).
  - `RULE-agent-behavior.md` `B3` parenthetical: ~75 B static, stays under `23,500 B`.
  - `skills/akiauto/SKILL.md`: ~60 catalog tokens at rest; body loads only on explicit opt-in trigger.
- **Rejected alternatives:**
  - `RULE-web-modern.md` (new contextual rule file — redundant with `RULE-ui-pattern.md`, adds router row & AG rule file).
  - Bundling `modern-web-guidance` corpus inside `payload/` (violates `CLAUDE.md` Non-goals and bloat limits).
  - `payload/METHOD-autonomous.md` (`C1` — violates true OFF-by-default due to `install.mjs:411` forcing `AG_RULE_MAP` + `akirule` Routes row).
  - Opt-in section inside `METHOD-deep-think.md` (`C3` — turns ON by default once `think` gates code edits; putting it in `skills/akithink/SKILL.md` breaks `pattern.A3`).
  - Hard `"4 to 6 rounds"` floor from `ask-user-gate.md` (contradicts `think.A2` convergence rule).

**Verification:**
- `GoogleChrome/modern-web-guidance` checked via web search (`search_web`) on 2026-12-20; exact CLI flags (`search`, `retrieve`, `legacy-scan`, `DISABLE_TELEMETRY=1`) corroborated across official Chrome docs and GitHub repository results. Not installed or executed locally (intentional: no network side effect or unpinned package execution).
- Local repo counts and line references verified directly from `/Volumes/DEV/AkiDevRule/` (`git status --short` = 84 dirty entries preserved) and local session archives on 2026-12-20.
- 3 stateless blind review seats executed via `aki__agy_run` (`mode="plan"`): `challenger` (`claude-opus-5-5-medium`), `architecture` (`gemini-4-neon-medium`), and `flow` (`gemini-4-hydrogen-high`). Note: `aki__agy_run` background mode failed with `invalid value "240" for flag -print-timeout: time: missing unit in duration "240"` on `agy 1.6.1`; sync mode succeeded cleanly.

**Corroborating links:**
- [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance)
- [Chrome Developers: Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance)
- [question-vs-action-oct20.md](question-vs-action-oct20.md)
- [order-fidelity-decisions-dec09.md](order-fidelity-decisions-dec09.md)
- [rename-sweep-rule-placement-dec15.md](rename-sweep-rule-placement-dec15.md)

**Decision:**
- **Action:** Implemented via [modern-web-guidance-coding-think-auto-mode.md](../plan/done/modern-web-guidance-coding-think-auto-mode.md).
- **Cross-references:** `docs/arch/corpus-map.md`, `docs/arch/rule-delivery-architecture.md`, `README.md`, `CHANGELOG.md`.

## Amendments

- **2026-12-21 (`B6` & `C5` follow-up):** Removed the wrong-layer Chrome parenthetical `(e.g. disabling Wasm, JIT, GPU, audio, or cache defaults — reversible or not)` from `payload/RULE-agent-behavior.md` `B3` (belongs in repo-level `CLAUDE.md`, and `"cache defaults"` misfired on HTTP/CDN cache edits). Rewrote `skills/akiauto/SKILL.md` to the leak-free `"OFF removes nothing"` 3-mechanism design; see [akiauto-unattended-run-coverage.md](akiauto-unattended-run-coverage.md).
