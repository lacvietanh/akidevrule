# Aki Method — UX Psychology Audit

<!-- Address map: ux.A1-6 · ux.B1-6 · ux.C1-4 · ux.D1-3 -->

**Tier: Analytical, gated on interactive UI components.** Routed by `akirule` when evaluating an interface, user-facing message, or flow through user behavior and psychology, and mechanically gated on Claude Code by `aki-route-guard` on interactive UI edits (`.vue`, `.svelte`, `.tsx`, `.jsx`, `.html`, `.htm`; `.css`/`.scss` gate `ui` only). This METHOD owns *how users think and behave* and the interaction done gate (`D`); visual-system enforcement and layout checks stay in `RULE-ui-pattern.md`, and persuasion/messaging structure stays in `RULE-biz.md` §C.

## A. Lenses — how a real user actually experiences the interface

### A1. Cognitive load is the primary budget
Every element, choice, and word spends the user's attention. Audit each screen for what can be removed, deferred, or defaulted before anything is added. The question is never "does this feature fit?" but "what does it cost the user to ignore it?"

### A2. Recognition over recall
Users recognize; they do not memorize. Anything the user must remember across steps (a code, a filename, which mode they are in) is a defect — show state, carry values forward, label the current mode visibly.

### A3. Feedback and perceived status
Every action gets an immediate, proportionate response: press → visible change, wait → progress signal, done → confirmation, failed → what happened and what to do next. Perceived speed (instant acknowledgment, skeleton, optimistic UI) matters as much as actual speed — see the Tauri never-block-the-UI rule for the runtime side of the same law.

### A4. Defaults and choice architecture
The default path is the design — most users never leave it. Every choice presented must earn its place (more options = slower decisions and more abandonment); prefer a good default plus an escape hatch over an upfront question. Never exploit defaults against the user's interest (`RULE-biz.md` C3 applies).

### A5. Physical and interaction cost
Frequent targets are big and close; destructive targets are separated and deliberate. Count real motor cost per core task: clicks, cursor travel, keyboard↔mouse switches, precision demands. On hover-revealed UI, remember the hover-bridge rule (`RULE-ui-pattern.md` B5).

### A6. Mental-model match and trust
The interface's concepts and vocabulary must match how the primary audience (from `docs/biz/`) already thinks — not the implementation's internal model. Trust is built by consistency (same term, same behavior everywhere) and honesty (errors admitted plainly); it is destroyed by surprise.

## B. Walkthrough protocol — run in order

### B1. Walk as the persona, not as the builder
Take the primary audience from `docs/biz/` and traverse the real flow start-to-end at their knowledge level — no insider shortcuts, no "they'll figure it out". Note every point where you needed builder knowledge to proceed.

### B2. First-run and empty states
Audit the very first experience separately: what does the user see before any data exists? An empty state must explain what is missing and the one action that fixes it (`RULE-content-write.md` B1). First impressions are formed in seconds and rarely revised.

### B3. Friction ledger
Count, per core task: steps, decisions, waits, context switches, and things to remember. Record the numbers — friction is measured, not felt. Then ask which entries the flow's *shape* could eliminate (defer to `METHOD-audit-flow.md` when the answer is "reshape the flow, not the screen").

### B4. Error, failure, and dead ends
Walk every failure path: wrong input, denied permission, offline, stale data. Each must state the problem in user language and offer a next action — never attribute a catch-all failure branch to a single guessed cause (`coding.C1`). A dead end (error with no exit) is always a severe finding.

### B5. State completeness
Every view is checked in all its states: loading, empty, partial, full, error, success. A view designed only for the happy full-data state is half-designed.

### B6. Outbound message & channel gate
Any user-facing outbound post, notification, or announcement is a one-way door (`release.B6`): run the four checks of `release.B6` Sending it (reader, feeling, reach, render) before sending.

## C. Output & decision

### C1. Findings weighted by severity
Report findings per `METHOD-deep-think.md` B5: trivial → name and move on; material → state with its fix; severe (blocks the core task, breaks trust, dead end) → raise immediately, may override the planned scope. Never pad a report with cosmetic nits at equal rank to task-blocking defects.

### C2. Fixes route through the design system
Every recommended fix lands in the existing token/pattern/variant system (`RULE-ui-pattern.md`) — a UX fix that ships as ad-hoc CSS creates the next audit's findings. The checkable floor of a screen splits cleanly: visual and layout in `ui.D`, interaction and exits in `ux.D`.

### C3. Respect the floor
No recommendation may trade user trust for a metric: no dark patterns, no anxiety-manufacturing, no attention traps (`RULE-biz.md` C3 is the shared absolute floor).

### C4. Validate with behavior, not opinion
For each material change, name the smallest observable behavioral signal that would confirm it worked (task completion, drop-off point moved, support questions gone) — not "it looks cleaner". If no signal is observable, say so explicitly.

## D. Done gate — interaction & exits, before interactive UI work is reported done

Checks on user-facing controls, overlays, keyboard/ARIA semantics, and feedback, each answered by what was looked at (the handler, element or attribute at `file:line`, or the key pressed and what happened), never by "yes" (`proportion.B3`). Applies when the edit adds, removes, or changes interactive controls, overlays, forms, zones, warnings, confirmations, accessibility semantics, or action feedback — skip this group (`N/A`) only when both user interaction and accessibility semantics remain unchanged. Visual/layout/focus-ring checks live in `ui.D`.

### D1. One purpose per zone, one meaning per control
A zone serves one purpose and holds one primary action; controls of another purpose (account against content) sit in a visibly separate zone. An icon never borrows a familiar meaning for a different act (upload is not share); where the icon alone is ambiguous the control carries a verb label.

### D2. Every warning, repeated action, and risky act has an exit
A warning says what to do next and offers that action in place (`B4`): one with no exit is a defect, never information. An action repeated N times to reach one goal (e.g. extending a window in small increments repeatedly) becomes one direct choice. A low-cost reversible action asks no confirmation; reserve confirmation for irreversible acts, high rework/disruption cost (discarding unsaved drafts, signing out mid-work, resetting complex state), or bulk/broad-scope changes (e.g. bulk archive) when instant Undo is absent — prefer instant Undo over a blocking modal whenever Undo is cheap. A confirmation that stays names the object and the loss (`Delete 83 notes`), never "Are you sure?"; where the loss is large and permanent it is a point-and-call (`proportion.B3`): the user types the object's name. Every action shows its result (`A3`).

### D3. Keyboard-first CTAs, mnemonic access keys & ARIA semantics
- **Keyboard flow:** Early-return on `event.isComposing || event.keyCode === 229`. Leave `Enter` to any editable control or widget that owns it; otherwise, in dialogs, modals, popups, drawers, sheets, forms, and action bars, `Enter` activates the focused enabled CTA exactly once, falling back to the active scope's single enabled default CTA only when no CTA has focus. Trap `Tab` / `Shift+Tab` (wrapping at ends) strictly inside an active **modal**; non-modal overlays follow their widget's WAI-ARIA navigation pattern. For menus, tabs, listboxes, and radio groups, verify arrow keys and `Home`/`End` against the named WAI-ARIA Authoring Practices pattern (distinguishing focus from selection); for button groups/toolbars, arrow keys (and `Home`/`End` where applicable) move focus between enabled buttons (WAI-ARIA toolbar pattern where applicable) without conflating focus with radio selection. `Esc` dismisses only the **topmost** open layer and restores focus to its exact invoker (never closing a parent modal when dismissing a nested menu/popover).
- **Initial focus (exhaustive precedence, one owner per active scope):** Assign exactly one initial-focus owner per active interaction scope — nested forms and action bars inherit the enclosing overlay unless independently activated, preserving destructive precedence across the entire scope — and declare its initial `document.activeElement` target (never leave a silent fallback): **(1)** destructive, irreversible, high-cost, or bulk-destructive confirmations always take precedence and require an enabled, visible safe/Cancel target focused first (never autofocusing a destructive action); **(2)** safe or constructive surfaces with a primary action (including non-confirmation modals, popups, drawers, sheets, forms, and action bars) focus and visibly highlight an enabled, visible, focusable primary safe CTA so `Enter` runs immediately — if that CTA starts disabled (e.g. awaiting input or async validation), focus in order: first enabled editable control → enabled safe/Cancel control → focusable heading/content, and never steal deliberate user focus when the CTA later enables; **(3)** actionable surfaces without a single primary CTA (e.g. menus, listboxes, equal-weight choice popups) focus their widget-specific initial target per WAI-ARIA (either direct DOM focus on the selected/first enabled item or container focus with synchronized `aria-activedescendant`); **(4)** purely informational surfaces with no primary action target their close control or dialog heading/content.
- **Windows-style mnemonic access keys (`Alt+<key>`):** Each actionable control in a dialog, modal, popup, context menu, or dropdown carries one unique, non-reserved ASCII mnemonic (`A–Z`, `0–9`) per active scope and locale, with the marked glyph (`ui.D4`), `aria-keyshortcuts="Alt+<Key>"`, and handler derived from one binding. When `event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey`, resolve the unmodified character via layout-aware matching first (case-folded printable ASCII `event.key`, or `Keyboard.getLayoutMap()` where available); permit verified layout-based resolution via physical `event.code` (`KeyA`–`KeyZ`, `Digit0`–`Digit9`) whenever `Option`/`Alt` modifies `event.key` away from the unmodified alphanumeric ASCII binding (composed non-ASCII like macOS `Option+C` → `"ç"` or `Option`-remapped ASCII punctuation like `"@"`) **only** when correspondence to the active layout is established; leave unresolved combinations unhandled (never guessing physical-key mappings on AZERTY/QWERTZ), and verify every advertised mnemonic activates on supported platforms/layouts (replace any unresolved binding rather than advertising a dead mnemonic). Scope strictly to the **topmost** open layer (never hijack idle document or OS/browser shortcuts like `Alt+F`, `Alt+Left/Right`, `Alt+F4`); preserve IME composition, text-entry/`AltGr` combinations, and widget-owned shortcuts on text-entry controls (`input` text/search/email/number/etc., `textarea`, `select`, `[contenteditable]`) while still allowing unambiguous, non-reserved mnemonic activation from non-text controls (e.g. buttons, checkboxes, `<input type="button">`) inside the active layer; ignore `disabled`, `aria-disabled="true"`, `hidden`, `inert`, and non-visible nodes; resolve collisions **after** normalization — duplicate or reserved bindings fail review and never activate or call `event.preventDefault()`. Call `event.preventDefault()` **only** when an enabled in-scope control matches and activates. For diacritic/non-ASCII labels (e.g. Vietnamese `"Lưu"` → `Alt+L`, `"Hủy"` → `Alt+H`), bind an explicit ASCII key (or fold via `NFD` + strip `/\p{Diacritic}/gu` + map `đ/Đ → d/D`) while marking the corresponding glyph per `ui.D4`; when a non-Latin label (e.g. `保存`) has no matching ASCII glyph or every eligible glyph in the label is already allocated in scope, append a visible parenthesized suffix derived from the same binding (e.g. `保存 (S)`, keeping the full localized `aria-label` and `aria-keyshortcuts` synced) or explicitly omit a mnemonic once the scope's available keyspace is exhausted.
- **ARIA & screen-reader semantics:** Use native semantic elements first (`<button>`, `<a>`, `<dialog>` opened via `dialog.showModal()`, `popover`, `<label>` per `ui.A5`); add ARIA roles only where native semantics fall short (`dialog`/`alertdialog`, `menu`/`menuitem`, `listbox`/`option`, `tablist`/`tab`/`tabpanel`, `radiogroup`/`radio`). Verify each widget's accessible name, role, required attributes, relationships, and synchronized state in the DOM and accessibility tree: `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, `aria-keyshortcuts`, `aria-label`, `aria-expanded` + `aria-controls` + `aria-haspopup`, `aria-pressed`, `aria-selected` (tabs/options), `aria-checked` (radios/checkboxes/switches), `aria-current`, `aria-live="polite"|"assertive"` / `role="status"|"alert"`, and `aria-hidden="true"` on decorative icons/spans. **Prevent split-word speech:** when a decorative `<span>` underlines one mnemonic glyph (which can make VoiceOver/NVDA read `"C ancel"`), set the **complete localized control label** — including multiword labels (e.g. `aria-label="Make and copy"`, `aria-label="Hủy bỏ"`) — and mark decorative split spans `aria-hidden="true"` (or use non-splitting styling) so assistive tech announces the full label cleanly once alongside `aria-keyshortcuts`. **Modal background isolation:** native `<dialog>` opened with `dialog.showModal()` makes background content inert automatically; custom modals must apply real `inert` (never `aria-hidden="true"` alone, which leaves background controls focusable) to background siblings outside the top layer and restore prior `inert` state on dismissal.

## One-line reminder

Design for the user's attention budget and existing mental model — measure friction, and never buy a metric with their trust.
