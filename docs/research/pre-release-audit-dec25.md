# Audit of the whole package before 3.10.0

What a read of the entire tree against itself, and a run of the installer on states nobody had tried, found in the days the 3.10.0 changes were finished.

- **Start time:** 2026-12-25, 14:00 +07.
- **Initial purpose:** the owner asked that nothing outstanding stay behind, so that no small corrections follow the release. Audited against the working tree on top of `58261e8`, the last released version being 3.9.0.
- **Strategy:** read the corpus against itself (contradictions, dead addresses, orders nobody gave), read the installer against the states a user's home can be in, run it on those states, then have readers who wrote none of it attack the result.
- **Checklist:** every rule, skill and agent file; `install.mjs`, `lib/permissions.mjs`, `install.sh`, the hooks and the linters; first install, upgrade from the published 3.9.0 and repeated install in scratch homes; a home of the user's own making (own `CLAUDE.md`, shared hook entries, a Codex config that opens with a project table, a Kiro list, a one-word OpenCode permission, a space in the home path); the vendor pages behind the permission formats; the docs against the code.

## Result

**R1. The installer lost or misplaced what the user had written.** Each case was run, seen wrong, and is now an assertion of `scripts/test-install-smoke.mjs`.

| State of the home before the install | What happened | Now |
|---|---|---|
| a `CLAUDE.md` of the user's own | replaced, and its backup deleted at the end of the same run | one kept copy, named in the output |
| a line added anywhere in an installed `CLAUDE.md` or `~/.gemini/GEMINI.md` | lost on the next install | the same kept copy: the installer records a hash of what it writes and keeps every file that differs |
| a hook of the user's in one entry with ours | removed together with ours | only our commands are taken out |
| Codex `config.toml` opening with `[projects."/…"]` | `project_doc_max_bytes` written inside that table, where Codex ignores it and cuts the rules at 32 KiB | written before the first table; the copy 3.9.0 left is removed |
| a `[line]` inside a multi-line string of that file | taken for a table, and the key written into the user's text | strings are skipped |
| Kiro `rules: []`, or a key after the list | invalid YAML | the block stands under `rules:` |
| a Kiro list written at another indentation, or with Windows line ends | invalid YAML, or the file rewritten on every run | the user's indentation is taken; the second run changes nothing |
| OpenCode `"permission": "ask"` | the word was erased | kept as the `"*"` key |
| a space in the path of the home or a profile, or Cursor on Windows (`py:-3`) | the permission entries were added again on every run | an entry is ours when its script lies in a folder this run installs to |
| a rule of the user's for a skills folder of their own, or for one of our scripts behind another command | taken for ours and removed | kept, by the same test |
| a script the user denied in OpenCode | allowed | stays denied |
| one `CLAUDE.md` shared by two profiles through a link | two copies kept at every install (first draft of the record) | recorded under its real path |

The first drafts guessed: our instruction file by its title and what stands below its last import, our permission entries by a pattern. Two independent readings of the installer each found states the guess missed, a line above or in the middle, a folder named `OneDrive - Work`. Both guesses are gone: the file is compared with a hash of what was written, the entry with the folders being installed to.

**R2. The piped install did not work.** `curl … | bash` gives the script no file name: `install.sh` stopped on an unset variable, or started an `install.mjs` that lay in the current folder. It now hands over to `npx`.

**R3. Rule surfaces contradicted each other.** The ones that could cause damage came first: `release.B4` and `akiship` let a GitHub Release or a registry publish go out before, or without, the ordered push; `akihtmlreport` deleted any `REPORT.html` at the project root, its own or not; `stack.C7` stopped every process with a connection to a port, a browser included. The rest were two texts that gave different numbers, seats or steps for one case; the list is in the CHANGELOG entry.

**R4. Two vendors moved their documentation.** Read on 2026-12-25:
- `opencode.ai/docs/permissions` describes OpenCode 2: the key is `permissions`, an array of `{ action, resource, effect }` in which the last match wins, and `bash` is now `shell`. The page says that version 1 uses other names and does not say whether version 2 still reads them. What the installer writes is verified for version 1 only.
- `cursor.com/docs/cli/reference/permissions` and `…/configuration` redirect to `docs.grok.com`, whose pages describe `~/.grok/config.toml`. The format of `~/.cursor/cli-config.json` was read on 2026-09-25 and can no longer be checked at its source.

**R5. Smaller faults:** `scythe.py` skipped every file whose name is not ASCII and called it clean; the `test-run` question of `aki-ask` refused a truthful answer that was followed by the description it asks for; messages of the installer named a cache folder as the place to edit, or a foreign repository's commit as the installed one.

**R6. The documents, read against the tree by a reader of their own:** twelve corrections. The three that mattered: README said `akihtmlreport` asks before it overwrites; the 3.10.0 entries described steps on the way that do not ship; `CLAUDE.md` said a settings example is installed.

**R7. Raised and not changed:**

| Finding | Reason |
|---|---|
| a target that cannot be written in the middle of a run | it stops with the path, and the next run repairs it |
| the update notice may come minutes before npm serves the version | gone by itself |
| a top-level nested array in a Codex `config.toml` whose last line looks like a table header | no Codex key has that shape |
| every `~/.claude*` folder is taken for a Claude profile, one made by another tool included | chosen in 3.2.0 so that one install reaches every profile; README lists it, and the preview names each folder before the prompt |
| `~/.cursor/cli-config.json` is created with only the allow list | the page that would name its required keys is gone (R4) |
| the Vietnamese gloss beside `Q`, `T`, `N` in `agent.A4`; the `cl-9rt` lane | both decided by the owner |

## Verification

All on the tree this record belongs to. The installer smoke and the 214 hook tests exit 0 with Node 18.20.8, 20.20.2 and 22.17.0 on Linux, and on macOS. Each new smoke assertion was seen failing with its fix undone in a scratch copy. In a scratch home, with the packed tarball: an upgrade from the published 3.9.0 over a `CLAUDE.md`, a `GEMINI.md` and a Codex config that held the user's own lines, then a second install that changed nothing. On three machines in use, two Linux and one macOS: settings, permission lists and configs unchanged by the install. Not run: Windows, which the CI job covers after a push.

## Decision

**Action:** `install.mjs`, `install.sh`, `lib/permissions.mjs`, `claude/hooks/aki-ask.mjs`, `skills/akiflow/scripts/scythe.py`, the rule, skill and agent files named in `CHANGELOG.md` § 3.10.0, and [the permission formats](../ref/fact-cli-permission-allowlist-standard.md) (R4).

**Reopen** the OpenCode row when a user of version 2 reports that the skill scripts ask for permission; the Cursor row when its vendor publishes the format again.

**Cross-references:** the wording of the changed lines is audited in [keyword-audit-pre-release-pass.md](keyword-audit-pre-release-pass.md); the rewrite of `/akiauto` in [akiauto-unattended-run-coverage-2.md](akiauto-unattended-run-coverage-2.md); the kept-behavior rule in [keyword-audit-kept-behavior-pass.md](keyword-audit-kept-behavior-pass.md).
