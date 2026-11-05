# Qoder — native `AGENTS.md` reader, `~/.agents/skills` behind a flag, empty hook surface

`updated 2026-11-01 · v3.9.0`

**Trail.** Verified 2026-11-01 on the owner's macOS install by reading three pinned artifacts, plus three non-model CLI runs and one live skill invocation. No vendor documentation page was opened, so every row cites the artifact site in its own Evidence cell; no research doc preceded this lookup. Re-verify before citing against a newer build.

Lookup. Other harnesses: `fact-agents-md-standard.md` (who reads `AGENTS.md` — Qoder belongs in that table), `fact-agent-skills-standard.md` (`SKILL.md` targets), `fact-workbuddy-harness.md` (a harness with nothing resident and no hook surface at all).

## The two surfaces — same product, two runtimes

| Surface | Runtime | Version | Config root |
|---|---|---|---|
| **Desktop app** (what the owner uses) | the agent SDK worker `Contents/Resources/app.asar.unpacked/node_modules/@qoder-ai/qoder-agent-sdk/dist/_worker/qoder-worker-runtime.obf.mjs`, launched by Electron | app `0.5.1`, build `84759507`, commit `ef036639`, Electron `43.1.1` (`Contents/Resources/build-manifest.json`) | `~/.qoder/` |
| **Standalone CLI** | `~/.qoder/bin/qodercli/qodercli-1.1.81`, a Mach-O arm64 bundle; also reachable as `qoder` through the dispatcher at `~/.qoder/entry/qoder` | `1.1.81` (`version.txt`) | `~/.qoder/`, overridable per run with `--config-dir` |

Both carry the same memory, import-gate and skill code, but they are separate builds and were probed separately — a behavior observed on one is not thereby true of the other, and two rows below differ between them.

## The facts

| Claim | Surface | Evidence |
|---|---|---|
| Qoder hard-loads **`~/.qoder/AGENTS.md`** plus an `AGENTS.local.md` sibling; `CLAUDE.md` is not a name its loader reads | both | `var ta="AGENTS.md"` default of `qoderMdFilenames`; global path `join(getGlobalConfigDir(), name)` with config root `{user:".qoder",project:".qoder"}`; `.local` derived by name; `/memory list` is the in-band check. `AGENTS.md`, `AGENTS.local.md` and `qoderMdFilenames` are all present in the worker bundle too |
| The loaded names are **configurable and take an array**: `context.fileName`; `agentsMdExcludes` takes globs to drop files from the chain | both | `Array.isArray(de)?de:[de]` on `C.merged.context.fileName`; settings labels `settings.agentsMdExcludes.*` |
| **`@import` is expanded** with `~/` and `%userprofile%` resolved, but imports **outside the project root are gated**, default-off, behind `enableAllExternalImports` or `security.approvedExternalImportProjects` | both | expansion function at its definition site; messages `N external @import(s) blocked in AGENTS.md: …` and `@import(s) failed`; the gate reads both keys. `enableAllExternalImports` present in the worker bundle |
| The chain is **size-budgeted**; the threshold is an evaluated policy, not a constant in the binary | both | `…instruction chain reached the size budget`, `[AGENTS.md size] Policy evaluation failed`, `AGENTS_MD_SIZE_SNAPSHOT` |
| The primary user skills dir is **`~/.qoder/skills`**, with `~/.qoder/commands` and the project's `.qoder/skills` and `.qoder/commands` also enumerated | both | enumeration order in the skill handler: `userDir/skills`, `userDir/commands`, `.agents/skills` when flagged, then `projectDir/skills`, `projectDir/commands` |
| **`~/.agents/skills` — the corpus `install.mjs` already syncs for Codex — is a *legacy compatibility* dir, off unless `skills.loadFromAgentsDirectory: true`**, and the setting needs a restart | both, but **flagged differently** | setting label/description "Load skills from the legacy `.agents/skills` compatibility directories. Restart the CLI after changing this setting."; collector default `??!1`. **Desktop: on** — a live invocation returned `Base directory for this skill: /Users/aki/.agents/skills/akirule`, and `~/.qoder/settings.json` holds no `skills` key, so the host sets it in code. **CLI: off** — `qodercli skills list` from `/tmp` returned only the two plugin skills |
| A **hook surface exists and is empty**: `hooks` in `settings.json` (user or project scope, filtered by `--setting-sources`), with an event set that is a superset of Claude Code's — `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `SessionStart`, `SessionEnd`, `UserPromptSubmit`, `Stop`, `StopFailure`, `PreCompact`, `PostCompact`, `SubagentStart`, `SubagentStop`, `Notification`, `PermissionRequest`, `PermissionDenied`, `ConfigChange`, `InstructionsLoaded`, `CwdChanged`, `FileChanged`, `TeammateIdle`, `QueryEnd`, `Setup`, worktree and task events. Nothing of Aki's is installed there | both | event enum at its definition site; `PreToolUseHookOutput`/`PostToolUseHookOutput`/`UserPromptSubmitHookOutput`/`StopHookOutput` types; `Compaction was blocked by a PreCompact hook`; live Desktop log line `hook.started hook_name="PreToolUse:Bash" source="runtime"`; `~/.qoder/settings.json` holds only `enabledPlugins`, and there is no `~/.qoder/hooks/` |
| `qodercli hooks migrate --from-claude` imports Claude Code hooks, reading `.claude/settings.json` and `settings.local.json` **relative to `process.cwd()`**, not `$HOME` — **never run** | CLI only | `hooks --help` lists `migrate`; its code joins `process.cwd()` with `.claude` and reports `No Claude Code settings found in .claude directory` otherwise; writes project-scope `settings.json` |

## What this repo does with it

Nothing in the installer, on either surface. Skills already reach the Desktop through the `~/.agents/skills/` sync that exists for Codex — a third consumer of one copy, no new target — because that host turns the legacy-compat flag on itself. A **CLI** session sees none of them until `skills.loadFromAgentsDirectory` is set true in `~/.qoder/settings.json` and the CLI is restarted; that is a settings flip, not an installer change.

The rule floor arrives only through the machine-level bridge below, which the installer deliberately does not write, because `~/.qoder/` is vendor-owned config state and `docs.A5` wants a per-harness `AGENTS.md` to be a pointer at `CLAUDE.md`, never a second copy:

```sh
ln -s ~/.claude/CLAUDE.md ~/.qoder/AGENTS.md
```

Resolve by path, not by copy, so the installer's overwrite of `~/.claude/CLAUDE.md` keeps landing on the file the link points at. The hook surface exists but is empty, so `aki-route-guard` enforces nothing on either surface today; until it is migrated, the WorkBuddy-shaped fallback applies — the router is invoked as a skill, and reading a routed file is the model's own unenforced step.

## Open / re-verify

- Whether the symlinked chain actually loads on the next fresh session, or is cut by the import gate or the size budget — the corpus chain is ~51.6 KB before any project file. Closes with `/memory list` plus one look at the block-import line. A filename found in a binary is not proof the loader reached it.
- Whether a migrated `aki-route-guard` (PreToolUse deny) actually blocks an edit under Qoder's permission modes, and whether `aki-compact-reread` survives `PostCompact`; the event names exist, the behavior was never exercised.
- Whether `hooks migrate --from-claude` run from `$HOME` picks up `~/.claude/settings.json`, and whether the migrated commands still resolve (`$CLAUDE_PROJECT_DIR` is expanded by Qoder alongside `$QODER_PROJECT_DIR`).
- Whether the walk-up collector also picks a project-level `.agents/skills` from cwd ancestors when the flag is on — read from code, never observed.
- `skills/akirule/SKILL.md` § Delivery does not name Qoder; that row is a corpus change carrying the full change sweep (`CLAUDE.md` § Required operating rules), not a docs edit.
- Qoder keeps its own persistent memory at `~/.qoder/memory/` (`user-memory-settings.v1.json`: `globalEnabled: true`, `projectEnabled: false`) — a surface `agent.C4` gates behind an explicit ask and no other harness in this corpus has. Not audited.
