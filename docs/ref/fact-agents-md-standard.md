# `AGENTS.md` is a repo instruction file — not `SKILL.md`, not `CLAUDE.md`

`updated 2026-12-13 · v3.9.0`

**Trail.** Every row of the table below carries its own vendor source, read 2026-08-28 (Codex: 2026-10-07; Qoder: 2026-11-01 pinned binary inspection of Desktop `0.5.1` and `qodercli 1.1.81` recorded in `fact-qoder-harness.md`); no research doc preceded this lookup except the Codex row, verified in `../research/codex-instruction-delivery.md` § R1 and § Amendments.

Lookup. **`SKILL.md` (Agent Skills)** is a different standard: `docs/ref/fact-agent-skills-standard.md`. This repo’s Claude vs Gemini *rule delivery* is `docs/arch/rule-delivery-architecture.md`.

**`AGENTS.md`** is plain Markdown at a repo root (or nested; closest file wins; user chat overrides). No schema. Steward: [agents.md](https://agents.md/) / Agentic AI Foundation under the Linux Foundation (donated 2025). ~60k public repos. It is a growing convention, not a file every agent is required to hard-load.

## Who reads it

| Tool | Native `AGENTS.md`? | What it actually loads | Source |
|---|---|---|---|
| **Cursor** (IDE + CLI) | yes | `AGENTS.md` in root and nested dirs; also `.cursor/rules/*.mdc` and `CLAUDE.md` | [cursor.com/docs/rules](https://cursor.com/docs/rules) |
| **Claude Code** | **no** | `CLAUDE.md` only. Official: *“reads `CLAUDE.md`, not `AGENTS.md`.”* Bridge: first line `@AGENTS.md` in `CLAUDE.md`, or a symlink. `/init` can ingest `AGENTS.md` into a generated `CLAUDE.md`. | [code.claude.com/docs/en/memory](https://code.claude.com/docs/en/memory) |
| **Gemini CLI** | configurable | Default historically `GEMINI.md`. `context.fileName` in `.gemini/settings.json` can list `AGENTS.md`. PRs exist to default both names; do not assume an old binary does. | [agents.md FAQ](https://agents.md/), [google-gemini/gemini-cli#24913](https://github.com/google-gemini/gemini-cli/pull/24913) |
| **Antigravity CLI (`agy`) + IDE** | yes | Workspace: `GEMINI.md` **and** `AGENTS.md`. Global: `~/.gemini/GEMINI.md`. | [antigravity.google … gcli-migration](https://www.antigravity.google/docs/cli/gcli-migration) |
| **Kiro** (IDE + CLI, v0.5+) | yes | Root or `~/.kiro/steering/` `AGENTS.md`, always included (no inclusion modes). Plus `.kiro/steering/*.md` with always/fileMatch/manual/auto. Nested `AGENTS.md` supported. | [kiro.dev/docs/cli/steering](https://kiro.dev/docs/cli/steering/) (updated 2026-08-04) |
| **Codex CLI** (npm `@openai/codex`, 0.160.1 latest on 2026-10-07) | yes | Global: `$CODEX_HOME/AGENTS.override.md` if non-empty, else `$CODEX_HOME/AGENTS.md` (`CODEX_HOME` defaults to `~/.codex`). Project: one file per directory from the repository root down to the cwd — `AGENTS.override.md`, `AGENTS.md`, then names in `project_doc_fallback_filenames` (e.g. `CLAUDE.md`, opt-in, shadowed by a native file in the same directory) — concatenated root-first, closer wins. Stops adding files once global + project together reach `project_doc_max_bytes` (32 KiB default, `~/.codex/config.toml`). No `@` import expansion is documented. | [learn.chatgpt.com AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [config reference](https://learn.chatgpt.com/docs/config-file/config-reference), read 2026-10-07; `../research/codex-instruction-delivery.md` § R1, § Amendments |
| **Qoder** (Desktop `0.5.1`, `qodercli 1.1.81`) | yes | Global: `~/.qoder/AGENTS.md` + `AGENTS.local.md` (configurable via `context.fileName`; excludes via `agentsMdExcludes`; `CLAUDE.md` is not read). Expands `@import` (`~/` and `%userprofile%`), but out-of-project imports are gated off by default behind `enableAllExternalImports` or `security.approvedExternalImportProjects`; chain is size-budgeted by policy. | Pinned binary inspection (2026-11-01), `fact-qoder-harness.md` |
| **Copilot coding agent, Jules, Windsurf, Aider, Amp, Factory, …** | yes (per [agents.md](https://agents.md/) logo list) | `AGENTS.md` |
| **Postman Agent Mode** | **no** as a git-tree coding agent | In-app Skills `/`, `@` collections/specs, MCP. Official docs do not say it reads repo `AGENTS.md`. | [learning.postman.com Agent Mode](https://learning.postman.com/docs/agent-mode/overview.mdx) |

A claim that “Claude Code reads `AGENTS.md` as a fallback” is **not** in Anthropic’s memory docs (checked 2026-08-28). Do not rely on it.

## This corpus

akidevrule installs **`~/.claude/CLAUDE.md`**, **`~/.gemini/GEMINI.md`**, and for Codex a managed block (behavior floor + router) inside **`$CODEX_HOME/AGENTS.md`** when that directory exists — the one global file Codex hard-loads (`../arch/rule-delivery-architecture.md` § Codex). No other global `AGENTS.md` is written. A **project** that must serve Claude Code **and** Cursor/Kiro/`agy` either:

- keeps `CLAUDE.md` as Claude’s file and a byte-identical `AGENTS.md` for tools that will not follow `@` imports (this is the pattern some Aki apps use — non-Claude tools often do not expand `@AGENTS.md`), or
- uses a thin `CLAUDE.md` whose first line is `@AGENTS.md` (Anthropic’s recommended bridge when the other tools already own `AGENTS.md`).

Do not merge the two files and expect Claude Code to load `AGENTS.md` by filename.
