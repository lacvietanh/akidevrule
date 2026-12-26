# akidevrule

This repository is the source of truth for Aki's reusable Claude Code rule and skill baseline.

## Project role

akidevrule packages Markdown rules, Claude Code skills, global Claude guidance, and their installer so the same baseline can be installed into another user's local Claude environment.

Treat this repository as a standards distribution project, not as an application repository.

## Source of truth

- Edit canonical rule and skill content in this Git repository first.
- `payload/` contains the packaged Aki rule corpus installed to `~/.aki/akidevrule`. `docs/` is repo-internal and never installed, with one exception: `docs/ref/fact-macos-codesign-tcc.md`, a lookup with no `RULE-`/`METHOD-` shape, which the installer (`install.mjs`) deploys to `~/.aki/akidevrule/docs/ref/`.
- `skills/` contains the shared Agent Skills corpus (the `SKILL.md` open standard) deployed unmodified to `~/.claude/skills/`, `~/.gemini/config/skills/`, `~/.agents/skills/` (Codex CLI), `~/.kiro/skills/` (Kiro CLI), `~/.grok/skills/` (Grok CLI), and `~/.workbuddy-ai/skills/` (WorkBuddy) — see `docs/ref/fact-agent-skills-standard.md`.
- `claude/` contains Claude Code runtime assets (CLAUDE.md template, `agents/` definitions, hooks) installed to `~/.claude`; `claude/fragments/` is an example of the settings the installer writes and is never installed. `agents/*.md` is Claude Code's agent format and lives here, not in a vendor-neutral top-level folder: the installer renders Antigravity's format (`~/.gemini/config/agents/<name>/agent.md`) from the same file, for the definitions whose tools all have a proven agy name (today the three read-only ones), and the folder moves only when a definition's body has to differ per harness. Each is copied or rendered per file into a directory shared with the user's own agents, so it is never mirrored with `--delete`.
- `README.md` documents the architecture, file conventions, and install flow for both humans and agents. Read it when you need to understand the full layout or how the smart router works. It is not an agent instruction file — it does not override this CLAUDE.md.

## File naming conventions

Files in `payload/` follow this convention:
- `RULE-*.md` — constraint rules: behavior, coding, content, stack requirements.
- `METHOD-*.md` — analytical frameworks loaded on demand for auditing or optimization tasks.

Do not rename existing files or introduce new top-level prefixes without the change sweep below; `install.mjs` is the pure-Node installer SSOT (`install.sh`/`install.ps1` are thin `node` launchers).

## Rule authoring principles

- **Standard over legacy.** This repo IS the standard. When a better name, shape, or convention is identified, adopt it fully and migrate every live reference in the same change — never keep a worse form for backward compatibility. Only immutable event records (past CHANGELOG entries, `docs/research/`, `docs/plan/done/`) keep their historical wording.
- **One meaning per term, keyword-first.** Every line written in this repo means one thing across every reader and context it reaches. Before shipping, test each rule/skill line through all 8 lenses: **(1) token** (exact pattern-match keywords vs slogans/prose — e.g. `group-hover`, `spawn_blocking`, `NFC`), **(2) recall** (triggers on terse, informal requests without jargon), **(3) misfire** (cannot fire on unrelated domains — e.g. `cost` read as money, or `cache defaults` blocking HTTP cache edits), **(4) harness** (holds across Claude Code, Codex, Antigravity, Kiro, and hookless runners), **(5) Vietnamese** (translates cleanly with no false cognate or lost negation), **(6) precedence** (states which rule wins on conflict, matching `agent.B6`), **(7) test** (pass/fail is checkable on a concrete artifact), and **(8) deletion** (removing it loses something no other line holds, `agent.A4`). One concept keeps one term repo-wide; line budget follows the count of real violations (`docs/research/agent-painpoints-oct28.md` § Taxonomy v2, Counting), not how often the owner repeats a demand and not felt importance.
- **Keyword audit — eight rounds by an independent auditor.** New or edited rule/skill wording in `payload/`, `skills/`, or `claude/agents/` passes one round per lens in listed order (overriding `think.A2` defaults, recording changes or saturation) run by an independent read-only auditor (worker or separate session) before releasing these instructions; durable auditor config lives in `docs/ref/keyword-audit.md` (never hardcoded into public `payload/`).
- **Route by meaning; signals anchor the meaning.** A trigger — router route, skill `description:`, Antigravity rule description — names the domain and the act in one semantic clause that holds in any language; that clause is the test. A router route also carries a signals list: one term per concept the domain owns (artifact, symptom, question shape), in English and Vietnamese, standing for every synonym. Signals raise recall on terse wording, which a clause alone lost on a weaker model; they never gate — a request with no listed signal still routes. Adding a phrasing variant of a concept already listed is a leaf patch; adding a missing concept is not. Only a literal command gate (`/akiship`) is a literal string.
- **Self-compliance (dogfood).** The corpus obeys its own rules: a new rule, section, or skill needs a unique evidence-backed reason to exist (`pattern.A2` bar) and passes the `pattern.B3` critique gate before shipping. A corpus that violates itself teaches violation.
- **Point-and-call before a machine** ("chỉ mặt gọi tên", `proportion.B3`). A rule that was broken or forgotten gets a sharper question at the step where it was broken, or nothing where `proportion.B3` says neither; "the agent forgets" alone never earns a hook, gate or script. Before proposing one, two questions: which damage of that act is hard to undo (data lost, a secret published), and, unless one failure is already past repair, where is the record of a question at that step that was read and still failed? Either one without an answer: propose no machine.
- **One root per rule, placed by load flow.** Before adding or changing rule text on any surface, trace which reader loads which surface and when — the session agent (core, router, routed `Read`), a subagent seat (its manifest or brief), another harness (`docs/arch/rule-delivery-architecture.md`) — then write the rule once, at the surface every intended reader loads (`pattern.A1`); any other surface carries at most its address (`topic.A1` or path § heading). A checklist item is that address plus one point-and-call about the artifact, its answer looked up there — a path, a quote, a count, an exit code — never one that "yes" answers (`proportion.B3`), never the rule's text or a condition the root lacks, and exists only where its reader verifies that rule at a fixed step (a done gate, a review lens) and already loads the root; a reader that does not load the root gets the root added to its manifest or brief, not a copy. Only a surface whose reader cannot load the root carries the text, beside the root address.
- **Release records carry their reasoning.** Every CHANGELOG entry and release note for this repo states why, not only what — the observed failure or evidence, the root cause, the mechanism chosen, and the tradeoff or rejected alternative. A bare list of changes is an incomplete entry. The reasoning is the durable value: downstream users and future sessions judge whether a rule still applies by the argument behind it, not by the diff alone.

## Content language

`payload/`, `skills/`, and `claude/` are **PUBLIC**, distributed to many users — not just Aki's own. All authored content, including section/group headers (`## A. …`), must be English. Vietnamese is allowed only in these narrow, functional cases:
- a worked example that specifically needs Vietnamese text to illustrate the point (e.g. a `Đây là...` FAQ preamble, NFC normalization of a Vietnamese name)
- a literal command token the user actually types, where the literal string itself is the gate (e.g. `commit luôn`)
- a concept term in the router's signals column (`skills/akirule/SKILL.md`) or a match term in `payload/ask-map.json` (`marks`, `stateWords`, `denialWords`), beside its English equivalent
- the one-word Vietnamese gloss beside each open-item letter in `agent.A4`, approved by the owner with the letters (`docs/research/open-item-codes-oct20.md`)

A ready-to-paste prompt template must not hardcode Vietnamese output either — instruct the agent to compose it in whatever language the current session is using, not ship a fixed-language example as the literal text.

## Required operating rules

- Route through `akirule` (imported via `~/.claude/CLAUDE.md`) and Read every routed file before editing durable project files, rule files, skill files, installer behavior, or project instructions.
- Changes to rules, skills, install targets, or generated Claude configuration can affect many downstream environments; clarify scope and tradeoffs before broad changes unless the requested edit is explicit.
- Preserve the separation between packaged source files in this repository and installed runtime files under `~/.aki/akidevrule` or `~/.claude`.
- **Change sweep — every add, change or removal of a rule, law, section, address, tier, skill or delivery mechanism is finished only when every reference to it in the tree agrees.** The rule text is one copy; the corpus carries it in many more places, each of which goes stale silently. Before closing, grep the repo for the old name, address, file name and tier wording, and update every hit: `docs/arch/corpus-map.md` (groups, lens rows), `skills/akirule/SKILL.md` (route clause and signals), `claude/CLAUDE.md`, `README.md` (manifest / "What you get" / layout), `docs/arch/*` and the active `docs/plan/*`, every `skills/*/SKILL.md` and `references/*` that names the rule or emits a `[RULES]` receipt (`akiship`, `akiflow`, `akihelp`), every `claude/agents/*.md` manifest and receipt, `install.mjs` (`AG_RULE_MAP`, hook registration, printed summary), the hooks under `claude/hooks/`, the scripts under `scripts/` and `skills/*/scripts/` (`scythe.py`, `release_lint.py`, `second_hop_audit.py`), the CI workflows, and code comments that cite an address. The CHANGELOG entry lists what was updated together, so a reviewer can check the sweep rather than repeat it. `skills/akihelp/SKILL.md` reads live installed state and needs no edit for a normal content change — it changes only when the *mechanism* of introducing the system changes (a new deploy surface, a new category of thing to introduce).
- Always update `CHANGELOG.md` for every change to `payload/`, `skills/`, or `claude/`.

## Reporting a rule change to the owner

When a rule line was added or changed, the report quotes it verbatim in a four-backtick fence (`agent.C3`), then gives its meaning in one or two plain sentences in the conversation's language directly beneath — what the line rules in, what it rules out, and where it sits (root law vs domain application, with the address). The owner reads rule text in a terminal between many projects and judges wording, not diffs: a paraphrase hides drift, a bare diff hides meaning, and the two together are what gets checked. One quoted line per change; a section that changed shape gets its address and a one-line summary, not a full paste.

## Release process

Governed directly by `RULE-release.md` (`A3`, `B4`, `B7`, `B10`). Repo-specific deltas:
- **Bare semver tags** (`3.0.0`, never `v3.0.0`), annotated with the `release.B4` title as subject (`git tag -a 3.1.0 -m "v3.1.0: <impact>"`) — pushing one triggers `.github/workflows/release.yml`, which creates the GitHub Release from the tagged CHANGELOG section and takes the title from that subject (a lightweight tag falls back to the bare tag as title). The workflow verifies the tag, publishes to npm, then creates the GitHub Release, in that order.
- **Keyword audit (`docs/ref/keyword-audit.md`) passes on changed rule/skill wording** before tagging a release; record the audit output in `docs/research/`.
- **`agent.B7` quotes (`claude/CLAUDE.md`) are re-verified before every release:** each harness fragment in `claude/CLAUDE.md`'s B7 override table is grepped against the Claude Code version about to be used (the current binary under `~/.local/share/claude/versions/`, or the live system prompt of a session), on Opus 5.5 and, when available, Sonnet 5.5; a fragment that no longer matches is updated with the row's meaning kept, never dropped silently.
- **`npm publish` runs in CI through npm Trusted Publishing** (GitHub Actions OIDC; publisher `lacvietanh/akidevrule` · `release.yml`, no environment), same as `@akinet/akimcp`: no OTP and no token exist anywhere. A failed publish is rerun from the Actions tab. Until the first tag release has passed, `npm run sync-version && npm publish` from an `npm login` session stays the fallback. Never add an `NPM_TOKEN` secret (see Non-goals below).

## Non-goals

This project is not an auto-updater, daemon, package manager, application framework, or control plane.

Do not add runtime automation, background services, unrelated personal Claude settings, secrets, model-router tokens, localhost project permissions, or bundled large reference corpora unless explicitly requested.
