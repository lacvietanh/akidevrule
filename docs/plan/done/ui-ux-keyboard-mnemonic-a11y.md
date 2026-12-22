# Plan: Universal Keyboard-First CTA, Mnemonic Access Keys & ARIA A11y (`AkiDevRule`)

- **Status:** Done (2026-12-21 — implemented, 8-round Codex keyword audited, blind Challenger `C3 L8` verified, installed via `node install.mjs`)
- **Owner anchor:** `#31` & `#32` (2026-12-21)
- **Target repo:** `/Volumes/DEV/AkiDevRule` (universal public rule corpus — no `⟨Aki⟩` scoping)
- **Executor:** `P63·W4` (separate turn; this plan edits zero existing files)
- **Authoring constraint (`L4`):** Created as a single new file only; none of the 92 pre-existing dirty files (including `docs/index.md`) are modified here.

---

## 1. Goal & Owner Verbatim Trigger

Apply one universal, zero-duplication UI/UX baseline to **every** repo consuming `AkiDevRule` — not only one app.

**Trigger (`#31`, `#32`):**
1. **Native keyboard-first CTA & focus switching (macOS feel):**
   - Every CTA in dialogs, modals, popups, drawers, sheets, forms, and action bars must respond to `Enter` for the currently focused/default-highlighted button, with a visible default/focus highlight so the user knows immediately what `Enter` triggers.
   - `Tab` / `Shift+Tab` (and arrow keys inside menus, button groups, tabs, listboxes) move selection smoothly inside the focus trap.
   - `Esc` closes/cancels and restores focus to the invoker that opened the layer.
   - **Destructive safety:** Irreversible/high-cost/bulk destructive confirmations never auto-focus the destructive button — focus the safe/Cancel button first. Safe/constructive CTAs (e.g. `ConfirmModal` *"Make a temporary token?"* → **"Make and copy"**) auto-focus/highlight the primary safe CTA so `Enter` runs immediately.
2. **Windows-style mnemonic access keys (`Alt+<key>` with subtle dotted underline):**
   - Every popup, dialog, modal, context menu, and dropdown marks one mnemonic character per actionable control with a subtle dotted underline (e.g. `.c-mnemonic` using `text-decoration: underline dotted` or `border-bottom: 1px dotted`), legible without visual clutter.
   - Pressing `Alt+<key>` (case-insensitive, IME-safe, skipping `disabled`/hidden controls, scoped strictly to the topmost open layer, unique per scope) activates that button immediately and stays synchronized with `aria-keyshortcuts="Alt+<Key>"`.
3. **Complete `aria-*` & screen-reader semantics:**
   - Native semantic elements first (`<button>`, `<a>`, `<dialog>`/`role="dialog"`/`role="alertdialog"`, `role="menu"`/`menuitem`, `role="listbox"`/`option`, `role="tablist"`/`tab`/`tabpanel`).
   - Required attributes where applicable: `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, `aria-keyshortcuts`, `aria-label` (for icon-only controls and mnemonic-wrapped labels), `aria-expanded` + `aria-controls` + `aria-haspopup`, `aria-pressed`, `aria-selected`/`aria-current`, `aria-live="polite"|"assertive"` / `role="status"|"alert"`, `aria-hidden="true"` on decorative icons, focus trap (`inert` / native `showModal()`), focus restoration, visible `:focus-visible` ring, and `prefers-reduced-motion`.

**Public language rule (`CLAUDE.md § Content language`):** All authored text added to `payload/`, `skills/`, and `claude/` must be **English only**. Vietnamese appears only in worked examples (e.g. ASCII-folding `Lưu`/`Hủy`) and in the signals column of `skills/akirule/SKILL.md`.

---

## 2. SSoT Placement & Subtraction Map

Follows `CLAUDE.md § Rule authoring principles` (*"One root per rule, placed by load flow"*) and `pattern.A1` / `METHOD-audit-subtraction`: write each rule **once** where every intended reader loads it; all other surfaces hold only its address (`topic.A1`) plus at most one yes/no check.

| File (exact path) | Action | Role / Ownership | Why here (0 duplication) |
|---|---|---|---|
| `payload/METHOD-ux-psych.md` | Add **`ux.D3`**; update address map `ux.D1-2 → ux.D1-3` (address map) | **SINGLE ROOT** for interaction semantics: keyboard-first CTA (`Enter`, `Tab`/`Shift+Tab`, arrows, `Esc`), destructive vs safe default focus, `Alt+<key>` mnemonic behavior (`event.code`, IME, top-layer scope, uniqueness), and semantic `aria-*` / screen-reader contract | Interactive component rule (`ux.D`) already owns controls, exits, and confirmation semantics (`payload/METHOD-ux-psych.md`, group `D`). |
| `payload/RULE-ui-pattern.md` | Add visual tokens/pattern note in **`ui.A5`/token layer** (`.c-mnemonic` dotted underline, default-CTA highlight, `:focus-visible` ring, `prefers-reduced-motion`); refine **`ui.B6`**; add **`ui.D4`** (visual focus/highlight/mnemonic legibility & reduced-motion); update address map `ui.D1-3 → ui.D1-4` (address map) | Visual-system half only — never restates JS key handling or `aria-*` semantics | Keeps `ui.D3` (*Evidence in the report*, `:193-194`) untouched so existing `ui.D3` citations never break. Reconciles `ui.B6` (`focusCancel: true`) with `#31/#32`: destructive/irreversible/high-cost keeps `focusCancel: true`; safe/constructive CTAs may focus the primary safe button with `Esc` cancel still active. |
| `payload/RULE-coding.md` | Add **1-line pointer** under `coding.A2` or `coding.B1` (no rule prose) | Points vanilla JS/TS DOM modals/drawers (outside `.vue`/`.svelte`/`.tsx`/`.jsx`) to `ux.D3` + `ui.D4` | Prevents silent blind spot in non-SFC UI scripts without polluting `route-map.json` with every backend `.js`/`.ts` file. |
| `payload/route-map.json` | Narrow update on `routes` entry for `.html`/`.htm` | Split `.html`/`.htm` to load `["RULE-ui-pattern.md", "METHOD-ux-psych.md"]`; keep `.css`/`.scss` on `["RULE-ui-pattern.md"]` only | Matches `payload/METHOD-ux-psych.md` header tier line without falsely routing pure stylesheets or server `.js`/`.ts` files to `ux`. |
| `skills/akirule/SKILL.md` | Extend `ui` (`ui` row) & `ux` (`ux` row) concept signals (EN + VI) | Recall terms only: `keyboard-first`, `mnemonic`, `Alt+key`, `aria-*`, `screen reader`, `focus trap`, `focus-visible`, `prefers-reduced-motion`, `a11y`, `accessibility` · `phím tắt`, `gạch chân`, `khiếm thị`, `trình đọc màn hình`, `chuyển focus`, `bẫy focus` | Per `CLAUDE.md § Rule authoring principles`, signals raise recall on terse wording without turning into gate rules. |
| `docs/arch/corpus-map.md` | Update `ui` (`ui` row) & `ux` (`ux` row) group labels only | Address map only (`ux`: `D Interaction, keyboard & a11y done gate`; `ui`: `D Visual, focus & layout done gate`) | Per `docs/arch/corpus-map.md`, never add rule text here. |
| `claude/agents/aki-challenger.md` | Add 1 pointer-only check on Domain Hooks (Lens 6 Domain Hooks) | UI/UX hook cites `ux.D3` + `ui.D4` (yes/no artifact check, zero pasted rule text) | Respects `CLAUDE.md § Rule authoring principles` and keeps Challenger manifest small (`master-challenger-custom-agent.md`). |
| `docs/index.md` & `CHANGELOG.md` | Updated by `P63·W4` during implementation (`CLAUDE.md § Required operating rules`) | Index row for this plan + release reasoning (why, root cause, mechanism, rejected alternative per `CLAUDE.md § Rule authoring principles`) | Not edited in this plan-authoring turn (`L4`). |
| `install.mjs` | Verify only (no new rule file → `AG_RULE_MAP` already maps both `RULE-ui-pattern.md` and `METHOD-ux-psych.md`) | Confirms `~/.aki/akidevrule/`, `~/.claude/agents/aki-challenger.md`, and `~/.gemini/` stay in sync and under the 24 KB cap | Avoids unnecessary installer edits. |

### Subtraction — Explicitly Rejected
- **No new `RULE-a11y.md` / `METHOD-keyboard.md` file:** fragments `ux.D` / `ui.D`, adds a new `AG_RULE_MAP` entry, and burns resident router budget.
- **No blanket `.js`/`.ts`/`.mjs` route in `payload/route-map.json`:** would load UI/UX rules on every CLI, server, and test helper.
- **No bundled JS helper, polyfill, or npm dependency:** `AkiDevRule` distributes rules, not an app framework (`CLAUDE.md § Non-goals`, `ui.A5`).
- **No duplicated rule text** in `RULE-coding.md`, `aki-challenger.md`, or `docs/arch/corpus-map.md`.
- **No `⟨Aki⟩` private scoping:** applies universally to every repo.

---

## 3. Edge-Case & Pre-Mortem Table (`think.B3`)

Assume the shipped rule fails in real repos — catch every failure mode before writing rule text:

| # | Failure mode / edge case | Why it breaks | Required rule / design decision |
|---|---|---|---|
| 1 | **macOS `Option+<key>` composed characters** | On macOS, `Option+C` emits `event.key === "ç"` (`Option+A` → `"å"`, `Option+S` → `"ß"`). Matching `event.key` silently breaks all mnemonics on macOS. | Match **`event.code`** (`KeyA..KeyZ`, `Digit0..Digit9`) when `event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey`; fall back to normalized `event.key` only if `event.code` is absent/empty. |
| 2 | **Editable controls (`input`, `textarea`, `select`, `[contenteditable]`)** | Hijacking `Enter`, arrows, or `Alt+<key>` inside text fields breaks typing, multiline newlines, and native form behavior. | Guard key handlers when `target` is editable (`Enter` follows native form submit only where intended; arrow keys stay inside text cursor; `Alt+<key>` only activates explicit scope buttons/menu items outside text composition). |
| 3 | **IME composition (Vietnamese Telex/VNI, CJK)** | Confirming a syllable with `Enter`, canceling with `Esc`, or moving with arrows mid-composition corrupts input or submits prematurely. | Always early-return when `event.isComposing \|\| event.keyCode === 229` before handling `Enter`, `Esc`, arrows, or `Alt+<key>`. |
| 4 | **Nested modal / popup / menu stack** | Closing a dropdown on `Esc` also closes the parent modal; `Alt+C` fires a background button behind an open dialog. | Route `Enter`, `Esc`, `Tab` trap, and `Alt+<key>` strictly to the **topmost** open layer (prefer native `<dialog showModal()>` / `popover` top layer per `ui.A5`; otherwise maintain explicit layer check). Restore focus to the exact invoker that opened *that* layer. |
| 5 | **Destructive vs safe default focus (`#31/#32` vs `ui.B6`)** | Blanket auto-focusing the primary button makes `Enter` delete data; blanket `focusCancel: true` on safe dialogs (e.g. *"Make a temporary token?"* → **"Make and copy"**) forces extra `Tab` presses and contradicts `#31/#32`. | Classify every modal/dialog explicitly: **destructive/irreversible/high-cost/bulk** → focus safe/Cancel first (`ui.B6` `focusCancel: true`); **safe/constructive** → focus & visibly highlight the primary safe CTA so `Enter` confirms immediately. Never use a silent fallback. |
| 6 | **Disabled, hidden, detached, or colliding mnemonics** | `Alt+<key>` clicks a `disabled` button, hidden tab item, or ambiguous duplicate key in the same scope (catastrophic if one matches a destructive action). | Ignore `disabled`, `aria-disabled="true"`, `hidden`, `inert`, and non-visible nodes. Require **unique mnemonic keys per active scope**; never guess a match on collision. |
| 7 | **i18n & Vietnamese diacritic labels** | Labels like `"Lưu"` or `"Hủy"` carry combining/precomposed marks (`ư`, `ủ`, `đ`). Naive ASCII slicing fails or misses the visible letter. | Bind an explicit ASCII mnemonic (`data-mnemonic` or key map synced with `aria-keyshortcuts="Alt+L"` / `"Alt+H"`), matching `event.code`; if deriving from label text, normalize `NFD` + strip `/\p{Diacritic}/gu` + map `đ/Đ → d/D`. Keep the dotted underline visually on the corresponding glyph. |
| 8 | **Screen reader splitting wrapped mnemonic `<span>`** | Wrapping `<button><span class="c-mnemonic">C</span>ancel</button>` can cause VoiceOver/NVDA to announce `"C ancel"` instead of `"Cancel"`. | Give the control a complete `aria-label` (matching the unsplit visible word, e.g. `aria-label="Cancel"`) and mark decorative split spans `aria-hidden="true"` (or use CSS styling that does not break text runs), while exposing `aria-keyshortcuts="Alt+C"`. Verify AT reads the full word cleanly once. |
| 9 | **Browser / OS reserved shortcuts** | Globally intercepting `Alt+F`, `Alt+E`, `Alt+Left/Right`, `Alt+F4`, `Alt+Space`, `Cmd+W/Q`, or `Ctrl+W` fights browser chrome and OS window management. | Scope `Alt+<key>` strictly inside an active dialog/modal/popup/menu/dropdown (never hijack idle document chrome). Call `event.preventDefault()` **only** when an enabled in-scope control actually matches and activates. |
| 10 | **Background leak behind modal focus trap** | `Tab` escapes into background links behind an overlay, or AT navigates hidden controls underneath. | Native `<dialog showModal()>` sets the rest of the page `inert` automatically (`ui.A5`). Custom overlays must apply `inert` (preferred) or `aria-hidden="true"` to background siblings outside the top layer and trap `Tab`/`Shift+Tab` inside. |
| 11 | **Mnemonic visual noise / layout shift (`ui.D1`)** | Heavy underlines, bold boxes, or focus outlines that grow box height cause visual clutter and layout shift on hover/focus. | Use a subtle dotted underline token (`text-decoration: underline dotted`, `text-underline-offset`, low-contrast muted color) or `border-bottom: 1px dotted transparent` → visible; use `outline` (not `border` width growth) for `:focus-visible` so zero layout shift occurs; honor `prefers-reduced-motion`. |
| 12 | **Stale `aria-keyshortcuts` / mismatched `event.code`** | Copy or i18n changes the mnemonic letter while `aria-keyshortcuts` still advertises the old key (misleads screen-reader users). | Single source per control: drive both the visual highlight index/marker and `aria-keyshortcuts="Alt+<Key>"` + handler lookup from the same definition. |

---

## 4. Implementation Checklist (`A1–A6`) for `P63·W4`

- [x] **`A1` — `payload/METHOD-ux-psych.md` (single root):**
  - Update address map (`ux.D1-2` → `ux.D1-3`).
  - Add **`### D3. Keyboard-first CTAs, mnemonic access keys & ARIA semantics`** (English only per `CLAUDE.md § Content language`): covers `Enter` default CTA + visible highlight, `Tab`/`Shift+Tab` + arrow navigation, `Esc` + focus restoration, destructive vs safe default focus, `Alt+<key>` via `event.code` (macOS Option-safe, IME `isComposing` safe, editable-target guard, top-layer scope only, disabled/hidden skip, unique key per scope, ASCII-folded i18n), and required `aria-*` semantics including unsplit screen-reader labels + single-source `aria-keyshortcuts` + `inert` focus trap.
- [x] **`A2` — `payload/RULE-ui-pattern.md` (visual tokens + `ui.B6` reconciliation + `ui.D4`):**
  - Update address map (`ui.D1-3` → `ui.D1-4`).
  - Under `ui.A2`/`A5` (or token convention), define the shared visual roles: dotted mnemonic underline (`.c-mnemonic` pattern: `underline dotted`, zero clutter), default-CTA highlight, zero-shift `:focus-visible` outline ring, and `prefers-reduced-motion` guard.
  - Refine **`ui.B6`**: destructive/irreversible/high-cost keeps `focusCancel: true`; safe/constructive confirmations focus the primary safe CTA (`ux.D3`). Keep `reverseButtons: true`, `heightAuto: false`, and `Esc` cancel intact.
  - Add **`### D4. Focus visibility, default-CTA highlight, mnemonic legibility & reduced motion`** (keeping `ui.D3` *Evidence in the report* intact so citations never break); mention `ux.D3` in `ui.D3` UI report line when interactive controls change.
- [x] **`A3` — `payload/RULE-coding.md` & `payload/route-map.json`:**
  - Add 1-line pointer in `payload/RULE-coding.md` (`coding.A2` or `coding.B1`) directing non-SFC interactive DOM/UI code (`.js`/`.ts`/`.mjs` modals/drawers/menus) to `ux.D3` + `ui.D4`.
  - Update `payload/route-map.json`: split `html`/`htm` into `["RULE-ui-pattern.md", "METHOD-ux-psych.md"]`; keep `css`/`scss` on `["RULE-ui-pattern.md"]`.
- [x] **`A4` — Repo-wide sweep (`CLAUDE.md § Required operating rules`):**
  - Update `skills/akirule/SKILL.md` (`ui` and `ux` rows) signals (EN + VI) with the keyboard/mnemonic/ARIA concepts listed in §2.
  - Update `docs/arch/corpus-map.md` (`ui` and `ux` rows) group descriptions (address map only).
  - Add 1 pointer-only check in `claude/agents/aki-challenger.md` (Lens 6 Domain Hooks: `ux.D3` + `ui.D4`).
  - Run a repo-wide grep for `ux.D1-2`, `ui.D1-3`, and `focusCancel: true` to confirm zero stale references.
- [x] **`A5` — Index, changelog & keyword audit (`CLAUDE.md § Rule authoring principles`, `§ Required operating rules`, `§ Release process`):**
  - Add this plan row to `docs/index.md` (in `AkiDevRule`).
  - Update `CHANGELOG.md` explaining **why** (`#31/#32` real UX gap, macOS `Option+<key>` + AT split-word traps, `ui.B6` safe-vs-destructive split, rejected `RULE-a11y.md` split).
  - Run keyword audit per `docs/ref/keyword-audit.md` before tagging any release.
- [x] **`A6` — Verification gates (all recorded raw before closing):**
  - `node scripts/sync-version.mjs --check` → exit 0.
  - Installer smoke against a scratch `HOME` (`HOME="$SCRATCH/home" node install.mjs ...`) → verify `~/.aki/akidevrule/METHOD-ux-psych.md`, `RULE-ui-pattern.md`, `RULE-coding.md`, `route-map.json`, `~/.claude/agents/aki-challenger.md`, and assembled `~/.gemini/GEMINI.md` size (< 24 KB warning check) match repo source.
  - `bash scripts/test-agy-bias.sh` → explicitly skipped (live billed `agy` calls; neither `payload/GEMINI.md` nor `agy` permissions changed).
  - `python3 skills/akiflow/scripts/scythe.py --all --refs payload/METHOD-ux-psych.md payload/RULE-ui-pattern.md payload/RULE-coding.md docs/plan/ui-ux-keyboard-mnemonic-a11y.md` → exit 0.
  - `python3 skills/akiflow/scripts/plan_lint.py docs/plan` → no new errors introduced by this plan.
  - **C3 L8 Challenger review (`aki-challenger`):** `PASS` on anchor `#31/#32`, `CLAUDE.md § Rule authoring principles` zero-duplication, `CLAUDE.md § Content language` English-only public text, macOS `event.code` + AT split-word correctness, and `ui.B6` parity.

---

## 5. Out of Scope

- **Zero application code changes in `/Volumes/DEV/pj/aiobox`:** `ConfirmModal` (*"Make a temporary token?"*), desktop dialogs, and web UI fixes belong to `aiobox`'s own Wave F3 research/plan after `AkiDevRule` ships this baseline.
- **No modifications to any pre-existing dirty file in `/Volumes/DEV/AkiDevRule`** (including `docs/index.md`) during this plan-authoring turn; `P63·W4` executes `A1–A6`.
- **No new standalone rule file, runtime library, polyfill, or blanket `.js`/`.ts` rule route.**
- **No `git commit`, tag, or npm publish** as part of drafting this plan.

