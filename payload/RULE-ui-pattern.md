# UI Pattern — Frontend & Web Enforcement (Native Web / Nuxt / Vue / Tailwind)

<!-- Address map: ui.A1-5 · ui.B1-6 · ui.C1-5 · ui.D1-4 -->

**Tier: Contextual, gated on UI files.** Routed by `akirule` on UI/web authoring, refactor, or audit signals, and mechanically gated on Claude Code by `aki-route-guard` on interactive UI (`.vue`, `.svelte`, `.tsx`, `.jsx`, `.html`, `.htm`, paired with `ux`) and stylesheet (`.css`, `.scss`, `ui` only) edits. This file is the **UI-specific enforcement** of `RULE-pattern-core.md` (not redefining universal laws); Nuxt/Cloudflare mechanics live in `RULE-stack-akiNuxtCf.md`. Owns the design-system layer (tokens, taxonomy, variants, UI audit) and visual/focus/layout done gate (`D`); interaction/keyboard/ARIA checks live in `ux.D`.

## Map to RULE-pattern-core (which universal law each rule enforces)

- **SSoT (Law 1)** → design tokens are the single source for every visual value.
- **Evidence-based abstraction (Law 2)** → Rule of Three before a pattern class or base component.
- **Composition over duplication (Law 5)** → slots / dynamic components / `v-for`, never hand-copied markup.
- **OCP (Law 4)** → extend a component via props / variant / slot, never fork a copy.
- **Name by role (Law 7)** → semantic tokens and variants, never value-names.
- **Draft, then commit once (Law 9)** → `dragenter`/`dragover`/`pointermove`/`input` handlers touch a local draft only; `drop`/`pointerup`/`Enter`/Save writes the store once. Grep: no store setter, `localStorage`, IPC or fetch inside a preview handler.
- **Reshape, don't stack (Law 8)** → before packaging a repeated style, try to remove it. The tier ladder only *packages* repetition; Law 8 is the only thing that *eliminates* it, and without it a codebase obeys every rule here while growing without bound.
- **Documentation** → every global pattern is looked up before writing and recorded after, so the next agent reuses instead of rewriting.

---

## A. Taxonomy & tokens

### A1. Four-tier class taxonomy

Every style belongs to exactly one tier — there is no fifth tier.

| Tier | Name | Definition | Lives in | Example |
|---|---|---|---|---|
| 0 | Design Token | Atomic value of the visual system | one source per project — `@theme` (Tailwind v4) or `tailwind.config` (v3), see A2 | `--color-primary`, `theme.spacing` |
| 1 | Utility | Single-property atomic class, used inline | Tailwind core | `flex`, `gap-4`, `text-sm` |
| 2 | Pattern class | Repeated utilities behind one semantic name, defined **once** — `@apply` or plain CSS, both valid | the shared stylesheet in `assets/css/*`, never an SFC `<style>` | `.c-card`, `.c-btn` |
| 3 | Variant (modifier) | Variation of a pattern — prefer a Vue prop + computed class-map; BEM modifier only where Vue can't control markup | SFC `computed()` or `.c-btn--sm` | `variant="primary"` |
| 4 | Component | Markup + variant logic packaged as a reusable SFC | `components/base/*.vue` | `<BaseButton variant="danger" />` |

**Before any tier — the subtraction pass (Law 8).** Every rung above adds something; none removes anything. Run these three first, and only what survives gets a tier:
1. **Delete** — does the element need this style at all, or is it restating a browser or framework default?
2. **Inherit** — is the property inheritable (color, font, size, leading, tracking, alignment)? Set it once on the nearest container and delete it from every child. A typography class repeated across siblings is almost always this case.
3. **Hoist** — if siblings share a non-inheritable style, does it belong on the parent as a layout rule (`space-y-*`, `divide-*`, a grid/flex gap) rather than on each child?

Rules between tiers:
- Tier 1 is the default first reach for any styling need that survives the subtraction pass.
- **The second copy is the STOP; the third is the extraction threshold.** Rule of Three (Law 2) counts ≥3 occurrences *repo-wide*, which one open file cannot observe. The observable trigger is in front of you (`pattern.A5`): before writing a class string a second time, stop and decide the shared shape ("leave both inline" is valid only as a deliberate choice). When the decision needs the real count, scan for it (`C1`); never estimate.
- Tier 3 in Vue is **always prop-driven** (a computed class-map). Loose CSS modifiers are only for markup Vue does not render — Markdown/CMS output, static email templates.
- Tier 4 is the destination: once a pattern has variants, package it as a base component so callers never hand-assemble class strings.

**Mandatory order:** subtraction → Utility → Pattern class → Component variant → hand-written CSS.

**Inline `style=` is not a fifth tier — it is a single escape hatch for a value computed at runtime** (`:style="{ width: pct + '%' }"`). A static inline style is always a violation: no scan in `C1` sees it, it cannot carry a token, and it cannot be overridden without `!important`. Convert it; never add one.

**A `<style>` block must earn its place (quantity claim, measured in aggregate via `C1`).** When SFC `<style>` blocks outweigh the shared stylesheet, the mandatory order is inverted regardless of how reasonable each file looks alone. Legitimate `<style>` residents: `@keyframes`, selectors the framework cannot express (`:has()`, `::-webkit-scrollbar`, `@media print`, sibling combinators `+`/`~`), third-party overrides, and unauthored markup (CMS/Markdown). Everything else belongs to a token, utility, or component.

### A2. Design tokens = the single visual source (Law 1)

- Every visual value (color, spacing, radius, shadow, font, breakpoint, z-index, easing, duration) exists **once** in the project's real theme source (`@theme` for Tailwind v4, `tailwind.config` for v3, plain CSS custom properties otherwise — read the setup first). Never rewrite hex / px / ms elsewhere.
- **One theme source per project (token SSoT):** multiple `@theme` blocks or ad-hoc custom properties across files reintroduce load-order drift.
- Name tokens by **role**, never hue/value (`primary`, `surface`, `danger`, `on-surface`, never `bg-blue-500`).
- Reuse `RULE-stack-akiNuxtCf.md` scales: `--z-*` (`stack.B5`) and `radius-sm | md | lg | xl | pill`.

### A3. Arbitrary-value policy (Law 1 + Law 7)

`w-[123px]`, `text-[#3b82f6]`, `top-[13px]` are forbidden unless **all three** hold: (a) no existing token in the scale fits, (b) the value provably appears exactly once system-wide, (c) an inline comment explains why it is a one-off. A value likely to repeat → add a token first, use the token second.

### A4. Framework-native scale first (Law 1 + Law 7)

Before adding **any** custom token — font-size, spacing, radius, shadow, whatever the framework already ships a scale for — check the framework's own default scale first. A custom token is only justified for the part of the range the framework genuinely does not cover.

- **Order of preference:** framework default utility (`text-sm`, `text-base`, `rounded-lg`, …) > project token that extends the framework's scale for a gap it doesn't cover > one-off arbitrary value (§A3).
- Never invent a parallel scale duplicating the framework's — that creates a second source of truth (Law 1).
- When cleaning ad-hoc values (§C), snap each by midpoint to the **nearest existing step** (framework or established project token; `0.78rem / 0.8rem / 0.82rem` is drift around one size, not three); never mint a token per raw value.
- Prefer **fewer, framework-aligned steps**; when redesigning a scale, count genuine semantic roles rather than raw values.
- Treat recurring drift across multiple pages/components (e.g. spread of hardcoded font-sizes) as a systemic token-layer gap: fix once at the token layer, then sweep every call site.

### A5. Native web platform first & Baseline (`coding.A2`)

- **Target W3C Baseline Widely Available** by default before writing custom JS widgets, polyfills, or extra UI dependencies; use Baseline Newly Available features only with lightweight progressive enhancement or an explicit project browser-support target.
- **Precedence (`agent.B6`):** an existing repo wrapper convention (e.g. `B6`'s single popup wrapper) wins inside that repo; native HTML/CSS/browser APIs (top-layer dialogs, popovers, disclosures, container/state selectors, view transitions, cascade layers) are the default for **new** patterns where no repo wrapper exists.
- **Optional external lookup (never bundled, never auto-run unpinned):** when auditing legacy web code or choosing a modern web API whose support or semantics are uncertain, offer — or run only when explicitly approved and `npx` is available (`coding.B3` rung 5) — progressive-disclosure lookup via `DISABLE_TELEMETRY=1 npx modern-web-guidance@<pinned-version> search "<query>"` / `retrieve "<id>"` / `legacy-scan <path>` (Apache-2.0, browser-vendor guides; `DISABLE_TELEMETRY=1` disables anonymous usage reporting). Never silently run unpinned `@latest` or dump full guide corpora into repo rules.

## B. Component structure

### B1. Atomic component structure (Law 3 + Law 6)

```
components/
  base/       # Atom — pure presentation, no fetch, no business logic
  composite/  # Molecule — ≥2 base components into one meaningful unit
  sections/   # Organism — page blocks; may use composables for data
  layout/     # Layout singletons (app.vue / layouts/)
composables/  # All data + business logic lives here — never duplicated in components
```

- Data and side effects live in composables (the boundary — see `RULE-stack-akiNuxtCf.md` External integrations), never duplicated across components.
- For the fixed layout roles (footer, top nav, sidebar, breadcrumb, admin sidebar…), reuse the **canonical component names** defined in `RULE-stack-akiNuxtCf.md`. Do not invent new names for those roles.

### B2. Variant API (CVA-style) (Law 4)

A base component exposes a **finite enum** of variants/sizes; a `computed` class-map resolves `prop → classes`. A new visual need is a **new entry in the same map**, never a forked `BaseButtonRed.vue`. Props / slots / emits are a stable contract — extend it, do not mutate it for one caller.

### B3. Composition, not hand-copied markup (Law 5)

Never duplicate a markup + logic block across components "for speed." Use slots, dynamic components (`<component :is>`), a composable, or `v-for` over data instead of writing N near-identical templates by hand.

### B4. Documentation duty (Law 1 for knowledge)

The duty runs **both ways, and the lookup half comes first**: grep the project's shared stylesheet and token source for the concept before defining any named style, and record a new **global** pattern class or variant in the project's pattern library the moment it is created. An undocumented pattern does not exist — the next agent rewrites it and the duplication returns.

A write-only record still fails when the next session redefines the name locally in an SFC `<style>` block — two live definitions resolve silently by load order, worse than raw duplication. One name, one definition, one file — verified by lookup, never memory.

### B5. Hover proximity — no dead gap on the pointer path (Law 8)

Invariant: a `:hover`-shown popup/menu/tooltip stays open while the pointer travels trigger → content. Root fix first: eliminate the gap — nest the popup in the trigger's hover scope (parent `:hover` / `group-hover`) and create visual spacing with inner `padding`, never external `margin`. Only when the popup must escape the flow (portal/teleport, `overflow` clipping): transparent `::before`/`::after` bridge over the gap, or a short close-grace delay (~300ms). Closing mid-travel is a bug, not a styling choice.

### B6. Popups: one wrapper, tokens only (Law 1 + Law 8)

*Applies where a repo standardizes on the popup library below (`agent.B6`); greenfield repos without one default to native platform primitives (`A5`). Unlayered `.swal2-container` overrides below apply strictly to library interop, never to app stylesheets.*

- One framework-free wrapper per repo owns every popup: `confirm` (→ boolean), `alert`, `toast`, and `fire`, the themed raw escape hatch. The library is loaded by a dynamic `import()` inside the call, never statically. Every surface of the repo (web app, desktop frontend) shares that one file and one stylesheet block; a framework composable is a thin adaptor that injects i18n labels. Call sites never import the library.
- The look is the library's `--swal2-*` variables mapped to project tokens (`A2`) once, on `.swal2-container`, in CSS outside any `@layer`: the library injects its own `:root` block after the project's CSS, so a `:root` mapping loses, and a rule inside `@layer` loses to the library's unlayered rules. Tokens live on `:root`/`html` because the container is appended to `body`, and every surface defines each token the block reads: an undefined `var()` makes its property invalid (a missing top-inset token drops the container to the bottom of the viewport). No per-popup class and no `!important`: the base selectors are `:where()`-wrapped (specificity 0), so one class wins. The exception is toast placement (`body.swal2-toast-shown .swal2-container.swal2-*`, not wrapped): offset a toast through `--swal2-container-padding`, never `top … !important`.
- A Tailwind v4 utility passed through `customClass` sits in the native `@layer utilities` and loses to the library's unlayered CSS unless suffixed `!`; set a variable instead (`customClass.popup: '[--swal2-width:40rem]'`). Dark/light follows the tokens, never `theme: 'dark'`.
- Modal defaults: `reverseButtons: true`, `heightAuto: false`, and `focusCancel: true` by default (the safe button takes focus; ignored when there is no cancel button), mapped across all `ux.D3` branches — `showCancelButton: true`, `focusCancel: true`, `focusConfirm: false` for branch (1) safe/Cancel; `focusCancel: false`, `focusConfirm: true` with the default highlight (`D4`) for branch (2) enabled primary safe CTA; for branches (2)-disabled/(3)/(4), retain `focusCancel: true` where compatible or focus the declared control/heading via `didOpen`. Omit all modal defaults (`reverseButtons`, `heightAuto`, `showCancelButton`, `focusCancel`, `focusConfirm`) on toasts. Retain library `Esc` and outside-click defaults subject to `ux.D3`'s topmost-layer contract; button labels come from i18n via the adaptor, never hardcoded `'OK'`/`'Cancel'`. One popup at a time: skip or defer a toast while a non-toast popup is open so it never replaces and dismisses an active confirm.

---

## C. Audit playbook — cleaning existing code

**Triggers for this section:** any request to clean up, deduplicate, audit or refactor classes, tokens or styles. Pair with `METHOD-audit-flow.md` for the flow-level mindset; this section is the concrete UI grep layer. Run the steps in order — do not skip.

### C1. Inventory by scan (quantify before refactoring by feel)

**Run the inversion check first — it decides whether anything else here is worth doing** (§A1): compare the shared stylesheet against SFC `<style>` blocks; scattered outweighing shared signals project-wide tier inversion (fix at the token/component layer, not per-file):
```bash
find . -path ./node_modules -prune -o -name '*.css' -print | xargs cat | wc -l        # shared layer
find . -path ./node_modules -prune -o -name '*.vue' -print | xargs awk '/<style/{f=1} f{n++} /<\/style>/{f=0} END{print n+0}' | awk '{s+=$1} END{print s+0}'   # scattered layer
```
One name, several definitions (§B4 — the failure that is worse than duplication):
```bash
grep -rhoE '^\.[a-zA-Z][a-zA-Z0-9_-]*[ ]*\{' --include="*.css" --include="*.vue" . | tr -d ' {' | sort | uniq -c | awk '$1>=2' | sort -rn
```
Duplicate long class strings (pattern-class candidates — Law 2):
```bash
grep -rhoE 'class="[^"]{20,}"' --include="*.vue" . | sort | uniq -c | sort -rn | awk '$1>=3'
```
Un-tokenized arbitrary values (Law 1 + Law 7 / §A3):
```bash
grep -rnoE 'class="[^"]*\[[^]]+\][^"]*"' --include="*.vue" .
```
Hardcoded hex/rgb outside the token source (Law 1 / §A2):
```bash
grep -rnoE '#[0-9a-fA-F]{3,6}\b|rgb\([^)]+\)' --include="*.vue" --include="*.css" --include="*.ts" . | grep -viE 'tokens|theme|tailwind\.config'
```
Hand-written `px`/`ms` in `<style>`, and static inline `style=` — same treatment.

**Report two blind spots:** only literal `class="…"` matches (`:class`/`v-bind:class` are invisible, so counts are floors), and an `@apply` grep proves neither presence nor absence of Tier 2 (plain CSS rules are valid, and standard in Tailwind v4).

### C2. Classify severity

SSoT breach (hardcoded value that should be a token) **>** duplicated business/logic **>** duplicated presentation style. Fix in that order of danger.

### C3. Priority matrix (impact × effort)

Plot each finding on impact × effort. Do high-impact / low-effort first. Do not start a large refactor by feel before this matrix exists.

### C4. Safe refactor loop

One pattern at a time: extract the token / pattern class / variant → replace every call site → verify build + type + visual → next pattern. CHANGELOG and version follow `RULE-release.md`; a commit or a push only when the order names it (`agent.B1`).

### C5. Compliance scorecard

Score the codebase against `RULE-pattern-core.md` Definition of Done and the four-tier taxonomy: any tier-0 breach (hardcoded value), any un-evidenced abstraction, any forked component, any value-named token is a fail to record.

**Report template**

```
UI Pattern Audit — <project> — <date>
1. Inventory counts: dup class strings / arbitrary values / hardcoded colors / hand px-ms
2. Top violations by severity (SSoT > logic > style)
3. Priority matrix: quick wins vs large refactors
4. Recommended extractions (token / pattern class / base component) with call-site counts
5. Score against Definition of Done
```

---

## D. Done gate — visual & layout, before visual UI work is reported done

Checks on rendered geometry, visual hierarchy, focus visibility, and motion, each answered by the evidence `D3` names, never by "yes" (`proportion.B3`). Applies when the edit changes template markup, layout classes, styles, or state affecting geometry, visibility, focus/default-CTA presentation, mnemonic styling, or motion — use `N/A — script-only` only when all of those remain unchanged. Interaction, keyboard, and ARIA checks live in `ux.D`. Settle each check by the narrowest evidence (`coding.B3`): class read where decisive (`min-w-0`, `truncate`, `flex-wrap`), render only where classes cannot prove it.

### D1. Layout holds at both ends of the width range
At the narrowest width the app allows and at the widest: no text or control overflows its parent; no text is squeezed into a one- or two-character column; a flex child holding text has `min-w-0`; long text truncates with a `title` or wraps, never clips silently; a button group wraps as a group; a transient state toggle (hover, active, loading, status text) never causes unintended layout shift (height or position jump) — reserve height changes for intentional expansions (accordions, expandable detail rows, inline validation errors).

### D2. Primary text wins the space
A row's name or title is never pushed or cut by its metadata. In compact single-column lists (sidebars, item/profile pickers, narrow mobile cards), keep at most one icon-sized mark beside the title and move detail to the detail view; in multi-column data, media, ops, or admin tables, place status badges, pills, counts, and actions in dedicated columns so they never steal width from the primary title column (which keeps a readable minimum width / `min-w-0`).

### D3. Evidence in the report
For visual/layout edits, the report's UI line names the widths, themes, and focus/motion checks (`D4`; plus `ux.D3` when interactive controls change), how (which class was read, or what was rendered), and what still fails (`N/A — script-only` only when none of the `ui.D` applicability criteria changed). Fixes follow `A1`'s order: fewest classes, no arbitrary value (`A3`).

### D4. Focus visibility, default-CTA highlight, mnemonic legibility & reduced motion
Check only affected visual states (absent controls, default actions, mnemonics, or motion are individually `N/A`). In Light and Dark themes, keyboard focus shows an unclipped `:focus-visible` `outline` without changing `border-width` or control/neighbor bounding rectangles (`D1`); only the current `Enter` target carries a token-backed default highlight (`background-color`/`box-shadow`, `A2`); `.c-mnemonic` marks only the bound glyph using a muted `text-decoration-color` token via `text-decoration: underline dotted` + `text-underline-offset` or a space-reserved `1px dotted` bottom border toggled from transparent, legible in Light and Dark without layout shift; under `@media (prefers-reduced-motion: reduce)`, nonessential `transition` and `animation` are disabled or reduced.

## One-line reminder

Diversity of UI comes from a controlled variant system, not from ad-hoc class strings — one source per value, one pattern per repeated problem.
