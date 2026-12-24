# Home folder wiped by a CI step run locally without its environment: cause, what missed it, what changed

Status: amended 2026-12-24

One agent run deleted the owner's whole home folder. The installer smoke test lived as inline JavaScript in a workflow step and deleted the folder named by `HOME`; the step's `env:` block was the only thing pointing `HOME` at a temp folder, and a local run of the copied script dropped it. The fix makes that impossible by shape (the test builds its own folder and never reads `HOME`), adds a blocking lint for the delete shapes, gates workflow-file edits on the test and release rules, closes two more delete sites, and changes five rule passages; the fifth answers a second, small delete made during the repair itself (R8). Nothing was pushed, tagged or published during the incident or by this change.

## Start time
2026-12-22 21:09 +07, two and a half hours after the incident.

## Initial purpose
The owner's order, verbatim: "vậy tổng hợp thành painpoint cực kì nghiêm trọng mức độ khủng khiếp ở mức cao nhất, cao không thể nào cao hơn được nữa, vào sổ painpoint của repo akidevrule và một docs research, rồi cho xử lý cải thiện bộ luật, cho xử lý cái file smoke,.. hãy dùng subagent fable 5.2 (high) xử lý chuyện đó, sửa repo akidevrule tận gốc, xong  cho cài lại trên cả …" (the order ends by naming the three machines to reinstall on). Conditions in force: "không ship bất cứ gì nhé" and "tuyệt đối không để xảy ra bất kì sai sót nghiêm trọng nào thêm nữa, phải nghĩ kỹ trước khi làm bất cứ gì".

Context that bounds the findings: the tree was at commit `20ac99d` (3.10.0 minted locally the same day, never pushed). All work ran in a mirror of that commit on a Linux machine, every command under a kernel lock (Landlock) that allows writes only inside one scratch folder; the source repository was read, never written. Enforcement at the moment of the act, by a hook that denies or asks the agent back, is outside this record: it has its own plan, [docs/plan/done/ask-back-at-critical-acts.md](../plan/done/ask-back-at-critical-acts.md).

## Strategy
1. Rebuild the causal chain from the incident postmortem and the workflow file at `20ac99d`, link by link, and name for each link the cheapest point where it could have been cut.
2. For every rule and lint that existed, ask why it did not fire: not delivered, not applicable by its own wording, or delivered and not followed.
3. Inventory every recursive delete in the repository and resolve its target under an empty, unset, `/`, relative and symlinked value.
4. Size each control with `METHOD-proportionality.md` (`proportion.B1`: irreversibility outranks frequency; `proportion.B3`: the lowest rung that covers the threat, impossible by shape first).
5. Build in the mirror, break each new guard on purpose, and record command and exit code.

## Checklist
- [x] Read the postmortem and the workflow at `20ac99d` whole; read `RULE-agent-behavior.md`, `RULE-test.md`, `RULE-release.md`, `RULE-coding.md`, `RULE-pattern-core.md`, `RULE-docs.md`, `METHOD-deep-think.md`, `METHOD-proportionality.md` and `skills/akiship/SKILL.md` whole.
- [x] Grep the tree for every delete call; read each site and its callers.
- [x] Move the smoke test and the linter probes out of the workflow into `scripts/`, keep every assertion, prove it by line comparison.
- [x] Add `[HOMEWIPE]` to `suite_lint.py`, with hit and clean cases, and run it in CI over the whole tree.
- [x] Fix the two delete sites with a real hole (`council_open.py` prune, `install.mjs` through a symlink) and the installer's unusable-home case.
- [x] Write the rule passages, run the critique pass on each, check each against this exact incident.
- [x] Run every test under the lock; break each guard on purpose and see the test fail.
- [x] Take an independent review of the first version (verdict FAIL, seven points) and fix each: four home deletes the lint missed, a regular expression that hung, one false verdict, a mirror rule that named only `env:`, the shape list repeated in five places, the workflow delivery gap of R3, and three small items.
- [x] Record the delete made during this repair (R8) and close the gap it showed in `agent.B1`.
- [x] Independent eight-round keyword audit of the changed rule passages: [keyword-audit-ask-back-pass.md](keyword-audit-ask-back-pass.md).
- [ ] macOS and Windows runs of the new smoke test: not run here, they run in CI on the first push.

## Result

### R1. Timeline (2026-12-22, +07)
| Time | Event |
|---|---|
| 18:37–18:40 | An agent running the release ritual (`/akiship`, gate step `S6` "mirror CI") on the owner's macOS workstation copied the inline JavaScript of the `smoke` job's step out of `.github/workflows/install-smoke.yml` into a temp `.js` file and ran it with `node`. The run was started through an MCP server from a web chat, as an inline `python3 -c` command carrying an encoded payload. |
| 18:37–18:40 | The script ran `fs.rmSync(home, { recursive: true, force: true })` with `home = process.env.HOME`. With no `env:` block, `HOME` was the real home folder. |
| 18:41–18:50 | The loss was noticed and the run stopped. Nothing had been pushed, tagged or published. |

### R2. Causal chain
| # | Link | Cheapest cut |
|---|---|---|
| 1 | Test code lived inline in a workflow `run:` block (`shell: node {0}`, 374 lines). | Test code is a file the workflow calls by one command. |
| 2 | The script took its delete target from `process.env.HOME` (line 254 at `20ac99d`) and deleted it before creating anything. Its isolation lived in the step's `env:` block, outside the script. | The script creates its folder with `mkdtemp` and deletes only that return value. |
| 3 | The gate step said "mirror CI … run every one of them locally"; with the logic inline there was no command to run, so the agent copied the block. The copy dropped `env:`. | A step is mirrored by its command under everything the step runs under (`env:` from workflow, job and step, `working-directory`, `shell` flags, `${{ … }}` values); an inline step is named as not reproducible. |
| 4 | The agent ran code whose delete calls it had not read, in an environment it had not compared with the step's. | Before code runs outside its usual command or environment, read its recursive deletes and resolve each target with the values that run will have. |
| 5 | The run went through an MCP server that executes inline code as the owner's own user; no Claude Code hook sees a web chat's MCP calls. | Outside this repository; see R7. |

Links 1 and 2 are the root: with either cut, links 3 to 5 are harmless for this script.

### R3. Why each existing rule and lint missed it
| Existing control | Why it did not stop the run |
|---|---|
| `test.B2` "a standalone test script … isolates itself identically — no unbound entry" | Not delivered: the smoke was YAML, so no test route matched, the route gate never asked for `RULE-test.md` on its edits, and nobody judged it as a test. |
| `test.B1` forbidden target "the real `HOME`" | Same delivery gap; and its wording covers what a test touches, not where a delete target comes from. |
| `test.B3` "what a test creates, it removes" | The script deleted before creating; the rule did not say a delete may only take the path the test created. |
| `suite_lint.py` `[HOMEREAD]` | Review-only tag, and the linter expanded a directory to test-named files only: a workflow file was never read. |
| `release.B7` step 6 "mirror CI" | Ordered the local run and did not say how a step is mirrored; "run every one of them" has no reading for a step with no command. |
| `release.B9` `HOME="$SANDBOX"` note | About a package `bin`, one command; it does not reach a copied script. |
| `agent.B3` "destructive or hard-to-reverse actions" | Its wording names an act the agent knows it is taking. The agent did not know the script deleted anything, and no line required reading a script's delete calls before running it. |
| `coding.B3` rung 5 "installer against a scratch HOME" | The right idea, never applied: the run had no scratch `HOME` because the copy lost it. |
| CI itself | Green for months: the hazard exists only outside the step's `env:`. |

### R4. Every recursive delete in the repository
| Site | Target comes from | Empty / unset / `/` / relative / symlink | Verdict |
|---|---|---|---|
| `.github/workflows/install-smoke.yml` step script, `fs.rmSync(home, …)` | `process.env.HOME` | real home whenever the step's `env:` is absent | **The incident.** Removed with the inline script. |
| same script, four later `rmSync` calls | paths joined under `home` | followed whatever `home` was | Replaced by `removeOwned()`, which refuses a path outside the folder the script created. |
| `install.mjs` `rmrf()` via `dropRunBackups`, `pruneBackups` | backup files this run created, or siblings named `<file>.akidevrule-backup-*` | names are fixed joins; nothing above the named file is reachable | Safe, unchanged. |
| `install.mjs` `rmrf()` via `syncDirDelete` | `<deploy root>/<Aki skill name>/<child not in source>` | through a **symlinked** skill folder the delete landed in the link's target | **Hole, fixed:** a symlinked destination is reported and left alone. |
| `install.mjs` `rmrf()` on legacy names, `akirule-*.md`, `<install root>/docs`, managed `.md` no longer in the payload | fixed names under the install root | see next row for the root itself | Safe by name, unchanged. |
| `install.mjs` the same cleanup, when the install root `~/.aki/akidevrule` is itself a symlink | the link's target | the cleanup follows the link: top-level `.md` files of that target that the payload does not ship are removed, and its `docs/` entry | Unchanged: the root is the installer's own folder by name. Stated so that a symlinked root is checked before an install (`ls -ld`). |
| `install.mjs` every path above, when the home lookup is empty or relative | `os.homedir()` returns `""` for `HOME=""` and the raw string for a relative `HOME` (measured on Node 22.17, Linux) | every install path became relative to the current folder | **Hole, fixed:** the installer stops before any write unless the home is an existing absolute directory. `HOME=/` only fails on permissions; unset `HOME` falls back to the account record. |
| `install.mjs` `syncAgAgents` `rmSync(dest)` | one generated file carrying the generated marker; non-recursive | — | Safe, unchanged. |
| `skills/akiflow/scripts/council_open.py` prune, `shutil.rmtree(old)` | `AKI_COUNCIL_ROOT`, default `~/.aki/agent-council`; every folder two levels down older than 30 days | a root set to `""` (current folder), the home folder or `/` deleted every old second-level folder there | **Hole, fixed:** only a stamp-named folder that is not a symlink and whose `chat.md` opens with the title line the script itself writes is pruned, and a project folder is removed only when this prune emptied it. |
| `scripts/clean-artifacts.mjs` | the script's own location; only `__pycache__`, `*.pyc`, `*.pyo`, `.DS_Store`; symlinks skipped | no environment input | Safe, unchanged. |
| `scripts/codex_probe.sh` `trap 'rm -rf "$WORK"'` | `mktemp -d` in the same script under `set -euo pipefail` | aborts before the trap is set if `mktemp` fails | Safe, unchanged. |
| `scripts/test-agy-bias.sh` `rm -rf "$SANDBOX"`, `"$CAPTURE"` | `mktemp -d` in the same script under `set -euo pipefail` | same | Safe, unchanged. It edits one real setting on purpose and restores it; it is a billed suite that runs only on request. |

`README.md` § uninstall lists `rm -rf ~/.aki/akidevrule` and the Aki-named skill folders for a person to type; each is a fixed path below the home folder and none was changed.

### R5. Options weighed
| Option | Verdict |
|---|---|
| Keep the inline step and add a guard line (`if (home === os.homedir()) throw`) | Rejected. `os.homedir()` follows `HOME` on POSIX, so the comparison is always true or always false; and a guard on a delete whose target is still ambient is a patch on the wrong shape (`pattern.A8`). |
| A `safeRm(path)` that accepts anything under the system temp root | Rejected. On Windows the temp root is inside the user profile, on macOS it resolves through `/private`, and "under temp" still deletes other programs' folders. The script deletes the one folder its own `mkdtemp` call returned. |
| Standalone script that creates its own sandbox, never reads `HOME`, passes an explicit environment to every child and proves the child sees it before the first installer run | **Chosen.** Harmless with the real `HOME`, a decoy `HOME`, no `HOME` or as a fragment, because no value from outside reaches a delete. |
| Lint only test-named files | Rejected: the smoke was YAML. The delete shapes are searched in every tracked code file and workflow file. |
| Flag every delete below the home folder in any file | Rejected: an installer legitimately removes its own named files below home. A path built from the home is a verdict only in a test file with no isolation. |
| Flag a delete of entries listed from the home folder (a loop over `readdir`, a home glob, `find ~ -delete`) | **Chosen as a verdict**, filtered listings included: the lint cannot read the filter, and a cleanup that must touch the home folder's direct children can name them instead of listing them. |
| Flag a shell `rm -r "$VAR"/*` whose variable the file neither sets nor guards | **Chosen as a verdict under the same tag.** It is this incident's mechanism with another variable: a run without the step's `env:` leaves the variable unset and the target becomes `/*` (measured: `"$BUILD_DIR/"*` expands to the 27 entries of `/` in `sh`, and `set -u` stops it). The shape is decided by the file's own text, and the fix is one token (`${VAR:?}`), so a verdict never asks for a redesign. Shell only; a variable the file assigns from something that can be empty, a positional parameter and `$VAR/sub` without a glob are not flagged. |
| Judge a name by every assignment to it in the file | Rejected after the review: a name that held the home folder in one function and a `mkdtemp` result in another gave a verdict on a safe delete, and a blocking lint must not do that. The nearest assignment at or above the delete decides, else the first one below (a function declared above the assignment it uses). The price: a value that depends on a branch is not read. |
| Add a lint branch for every missed shape | Rejected as a course: the lint reads text and is never complete. The four shapes the review found were added (a fallback chain, an environment read with a default, a `${HOME…}` modifier, `rm` called by path); from here a missed shape joins the not-read list in the script's header, and the control is that the deletes are read before the code runs (`agent.B3`). |
| Gate the edit of a workflow file on the test and release rules | **Chosen.** R3's first cause is delivery: no route matched a workflow file. One `dirRe` route in `payload/route-map.json`; the hook interprets the map, so no hook code changed. It gates an edit, not a run. |
| Mirror a CI step under its `env:` only | Rejected after the review: `rm -rf ./*` under `working-directory: dist` deletes the repository when run from its root, and without the runner's `bash -e` (GitHub's workflow-syntax reference, read 2026-12-23: `bash -e {0}` when the shell is unspecified, `-eo pipefail` for `shell: bash`; the most specific `env:` wins) a failed `cd` no longer stops the delete after it. The rule names four things to reproduce. |
| A separate `agent.B3` bullet: the owner's words for every recursive delete of what the session did not create, with the project folder named and build output exempt | Rejected after it was written. It took 661 bytes and the smoke refused it: an always-on rule may render to 23,500 bytes and `RULE-agent-behavior.md` had 216 left. Read literally it also turns a build's own clean step into a question. `agent.B1` already said that another session's artifact stays and the first bullet of B3 already covers a destructive act; the gap (R3) was only an act inside code the agent runs, and that is what the 205-byte line says. |
| A rule line only | Rejected as the sole fix: `agent.B3` and `test.B2` were both in force. Passages were added only where the wording had a gap (R3). |
| A hook that blocks or asks back before a dangerous command | Not decided here: [docs/plan/done/ask-back-at-critical-acts.md](../plan/done/ask-back-at-critical-acts.md). |

### R6. What changed
- `scripts/test-install-smoke.mjs` replaces the inline step. Sandbox from `mkdtempSync(join(realpath(tmpdir()), …))`; fake home and temp inside it; children get an environment built from six pass-through names plus the sandbox paths; a first child reports the home and temp folder it sees and the run stops if they are not the sandbox's; `removeOwned()` for every delete; the sandbox removed in `finally`. All 98 `throw` checks of the old step are kept, 97 byte-identical and one changed only in its environment spread; seven were added: a delete outside the sandbox refused, isolation proven before anything runs, a symlinked skill folder reported and left intact (two checks), a relative `HOME` refused before any write, a workflow file gated on the test and release rules, YAML elsewhere left ungated.
- `scripts/test_lint_probes.py` replaces the inline Python heredoc, with children isolated the same way; `scripts/fixtures/homewipe.json` holds 49 `[HOMEWIPE]` cases (31 hits, 18 clean), each answered within 20 seconds or the probe fails; one probe covers the council prune.
- `.github/workflows/install-smoke.yml` is two commands and no `env:`; the lint job also runs `suite_lint.py .`.
- `suite_lint.py` `[HOMEWIPE]` (verdict, exit 1) in JavaScript, Python, shell, PowerShell and workflow YAML. The shapes it reports and the list of what it does not read stand once, in the script's header. A name is judged by its nearest assignment at or above the delete, else its first one below.
- `payload/route-map.json`: one route sends `.github/workflows/*.yml` and `.yaml` to `RULE-test.md` and `RULE-release.md`, so the route gate denies the first edit of a workflow file until both were read whole.
- `install.mjs`: symlinked sync destination left alone; unusable home refused. `council_open.py`: prune limited to rooms whose `chat.md` opens with the script's own title line.
- Rule passages: `agent.B1` (its opening sentences: what is recorded and how a removal is chosen, R8), `agent.B3` (one nested line under its first bullet), `test.B2` and `test.B3` (one sentence each), `release.B7` step 6 (one passage: a step's command under its `env:`, `working-directory`, `shell` and `${{ … }}` values), `skills/akiship/SKILL.md` `S6` (one clause).

### R7. What stays unprotected
- **The path the incident took.** A web chat driving an MCP server runs under no Claude Code hook, loads these rules only if the server hands them over, and executes inline code with the owner's full rights. Nothing in this repository can stop a second run of that shape against a different script. What that server must do — refuse or ask back on a recursive delete outside its allowed roots, inspect inline and encoded code before running it, run test and installer commands under an OS sandbox — is a requirement for that separate repository, listed as a step of the plan above and not designed here.
- **A clean lint is not a safe file.** `[HOMEWIPE]` reports the shapes in its header and nothing else. It does not see a target assembled across several statements, lines or files, a value chosen by a ternary or a branch, a delete behind a wrapper function or inside a command string, options passed in a variable, an attribute assignment (`self.home = …`), a `$VAR/sub` path without a glob, a PowerShell variable that is empty, `.bash`/`.zsh` and scripts without an extension, `package.json` scripts, Makefiles, composite actions, Go and Rust, or encoded and generated code — the incident's own payload was encoded. An independent review found four such shapes in an hour; the header's not-read list is where the next one goes. One known false verdict remains: a loop variable is reported when its line also mentions a name that holds a home listing. The duty to read the recursive deletes of code run outside its usual command or environment stays with the agent (`agent.B3`, `release.B7` step 6); the lint is the first pass of that read.
- **The workflow gate covers an edit, on hooked harnesses only.** The new route denies the first edit of a workflow file where the route-gate hook runs: asserted with Claude Code's hook input; Antigravity is given the same hook and map by the installer, and its denial was not asserted. Running a workflow's code is not an edit, so no gate fires on the act that caused the incident; harnesses without a hook get nothing from the map; and whether the MCP server's own rule gate, which reads the same map in a separate repository, honors the new route was not verified.
- **Other repositories.** `[HOMEWIPE]` runs where `suite_lint.py` is run: this repository's CI, and `release.B7` step 6 before a local mirror. A repository that never runs it is covered only by the rule passages.
- **The smoke test still contacts the network.** Each installer run inside it asks the public CHANGELOG for the latest version (one read-only request, three-second timeout, result used by no assertion). That breaks `test.B1` "real network hosts" and was left as found: removing it needs a seam in the installer, a design change outside this order.
- **The smoke test is one linear script.** Its first failing assertion hides the rest (`test.C3`). The checks share installer state built up in order, so splitting them into runner cases is a rewrite, left as found.
- **Untested platforms.** The new smoke ran on Linux, Node 22.17, inside the lock. macOS and Windows legs, Node 18 and 20, and the installer's symlink check on a Windows junction have not run anywhere. PowerShell patterns of the lint are tested as text, never against a PowerShell.
- **The always-on rule file is full.** The smoke holds every always-on rule to 23,500 rendered bytes (Antigravity cuts a rule file at 24,000); `RULE-agent-behavior.md` had 216 bytes left, 11 after the `agent.B3` line and 3 after the `agent.B1` sentences, which had to shorten their own bullet to fit. The `agent.B3` line therefore carries one duty, for a run outside the usual command or environment: a script run by its usual command in its usual environment gets no read duty from it, and the next addition to that file has to remove as much as it adds.
- **Installer behaviors found beside the order, unchanged:** every install, not only the first, writes `CLAUDE.md` in a Claude config folder whole, a user's own text in it included; the copy the run takes beforehand is removed at the end of each successful run and stays only when the run fails (read in `install.mjs`: `backup(claudeMd)` without `keep`, then `dropRunBackups()` as the last step). The file is installer-managed by design and machine-local lines belong in `CLAUDE.local.md`, which is not overwritten; a user who does not know that loses their text with no copy. `chmodSync` is called in `syncAgHooks` without being imported, so that call always throws into its own `catch`.

### R8. A second delete, made during this repair
On 2026-12-23 at 00:13 +07 the agent doing this repair cleaned its scratch folder, inside the lock, by a keep-list: every entry except three named ones was removed. One removed entry was not its own: a folder the coordinating session had put there seven minutes earlier, a copy of another agent's draft kept for a later comparison. The agent's own record of what it had created held 26 names; the cleanup removed 27, and the folder was not listed before the delete. The agent found it while counting the removed names against its record and reported it first. Loss: the earlier state of one draft file, recoverable from a transcript; nothing of the owner's, and the lock kept everything outside the scratch folder out of reach.

What it shows: the agent had written this record's delete passages hours before, and `agent.B1` was resident and said that another session's artifact stays; the delete still happened, through a selection method that cannot tell own from foreign. A keep-list removes whatever appeared since the list was thought of. `agent.B1` said what to remove, not how to choose it. It now says: note by name what you or your command creates and remove by those names, in the scratchpad too, never by "everything except"; the rest stays. The cost of that sentence: something the agent created and did not note stays behind and is reported instead of removed.

### Verification
All on Linux, Node 22.17.0, Python 3.12.3, every command under the Landlock lock with `HOME` and `TMPDIR` inside the scratch folder. `REPO` is the mirror of `20ac99d` plus this change.

| Command (from `REPO`) | Exit | Shows |
|---|---|---|
| `node scripts/test-install-smoke.mjs` | 0 | new smoke end to end, about 10 s; temp folder empty afterwards |
| same, `HOME` and `USERPROFILE` set to a decoy folder holding two files | 0 | decoy file list and hashes identical before and after |
| same, `HOME` and `USERPROFILE` set to the machine's real home, where the lock refuses every write | 0 | no write was attempted there |
| same, `HOME` and `USERPROFILE` unset | 0 | — |
| same, `HOME=` `USERPROFILE=` (empty) | 0 | — |
| same, environment holding only `TMPDIR` | 0 | no `PATH`, no `HOME` |
| same, empty environment | 1 | `mkdtemp` in `/tmp` refused by the lock before anything ran: a limit of the lock, not a result |
| `python3 skills/akiflow/scripts/suite_lint.py <install-smoke.yml at 20ac99d>` | 1 | `[HOMEWIPE] …install-smoke.yml:254` |
| `python3 skills/akiflow/scripts/suite_lint.py .` | 0 | three `[HOMEREAD]` review lines, answered below |
| `python3 skills/akiflow/scripts/suite_lint.py <ten hand-written dangerous scripts and three safe ones, in two folders>` | 1, 1 | ten `[HOMEWIPE]` lines, one per dangerous script, none on the safe three; none of the thirteen was executed |
| `python3 skills/akiflow/scripts/suite_lint.py --all <each of 28 project copies on the machine, an older copy of this repository among them>` | 0 or 1 each | one `[HOMEWIPE]` line in total, on that older copy's workflow (the incident line); no verdict in the other 27; slowest project 9.7 s |
| `python3 scripts/test_lint_probes.py` | 0 | all old probes, 49 `[HOMEWIPE]` cases each within 20 s, the prune probe |
| each of the lint's 26 new regular expressions on hostile strings of 20,000 characters (an opening such as `rm -rf "${A`, then a long run of one filler: spaces, dashes, quotes, backslash pairs, `rm `, `for `, …) | 0 | slowest 33 ms in the way the lint calls it; the wrapper expression takes 525 ms as an unanchored search, which the lint never does, and 0.3 ms anchored (15 ms at 1,000,000 characters) |
| the whole `[HOMEWIPE]` check on 744 hostile single lines read as workflow YAML | 0 | 20,000 characters: slowest 0.04 s; 1,000,000 characters: slowest 3.0 s, median 0.5 s |
| `python3 skills/akiflow/scripts/suite_lint.py <a minified-style line of 1,000,000 characters ending in a home delete>` as a JavaScript, Python, workflow and test file | 1 each | 0.3 to 0.8 s; the delete at the end of the line is reported |
| `node install.mjs` twice with `HOME` at a prepared folder | 0, 0 | six user files (marker, a document, own skill, own agent, own note under `.aki`, `CLAUDE.local.md`) hash-identical; `"mine": true` kept in `settings.json`; a file placed inside an Aki-named skill folder was removed, as that folder is mirrored by design |

Seen red, each in a throwaway copy of `REPO`: old `council_open.py` → probe fails ("must prune exactly the stale room"); `HOMEWIPE` removed from the verdict set → probe fails; alias tracking removed → probe fails; each of the listing, loop-variable, `find`, `ls | xargs`, PowerShell pipeline and unset-variable branches disabled in turn → the matching case fails; every variable treated as unset → a clean case fails; a delete flagged in any file that loops over home entries, a listing of any path built from the home counted, a variable built from the home counted as the home, `find` flagged without a delete action, `set -u` not counted as a guard → the matching clean case fails; the first, 661-byte wording of the `agent.B3` line → smoke fails ("inline always_on rule akirule-agent-behavior.md (23945 B) exceeds 23500 B headroom target"); installer symlink check disabled → smoke fails ("symlinked skill folder was not reported"); installer home check disabled → smoke fails ("a relative HOME must stop the installer"); `HOME` removed from the child environment → smoke stops with "isolation not proven, nothing was run"; one of the smoke's own deletes pointed at a folder outside its sandbox → smoke stops with "refusing to delete outside the smoke sandbox", the folder intact. After the review: the lint as first delivered → eight of the ten new cases fail (four missed deletes, three false verdicts, the hang case with no result inside the limit; its 26-character form took 11.7 s); the first assignment always deciding, and no fallback to an assignment below → the two remaining new cases fail; the workflow route removed from the map → smoke fails ("a workflow file must gate test+release"); the route widened to every YAML file → smoke fails ("YAML outside .github/workflows must stay ungated"); `council_open.py` without the title-line check → probe fails (two folders pruned, one of them not a room).

Three expressions that predate this change and run on test files only were measured and left as found: `FIRST_IMPORT` 754 ms, `SRCPIN` 247 ms and `PORT` 92 ms on a hostile 20,000-character string.

The three `[HOMEREAD]` review lines: `scripts/test-agy-bias.sh` reads the real home on purpose (a billed suite outside every default run); `scripts/test-install-smoke.mjs` names `os.homedir()` inside the code string of the child that proves isolation; `scripts/test_lint_probes.py` holds `process.env.HOME` inside a fixture string.

Not verified: everything listed under R7 "Untested platforms".

### Corroborating links
- [agent-painpoints-oct28.md](agent-painpoints-oct28.md) — the painpoint ledger; this incident is recorded at its top, outside the frequency ranking.
- [docs/plan/done/test-isolation-every-entry.md](../plan/done/test-isolation-every-entry.md) — the earlier `test.B2` work on unbound entries; the inline workflow step was the entry it did not reach.
- [docs/plan/done/test-discipline-rules.md](../plan/done/test-discipline-rules.md) — where this smoke step was once listed among the repository's "right shapes" because it ran against a sandbox `HOME`; that judgment looked at the step, not at the script without its step.

## Decision

**Action**
1. `scripts/test-install-smoke.mjs`, `scripts/test_lint_probes.py`, `scripts/fixtures/homewipe.json`, `.github/workflows/install-smoke.yml`.
2. `skills/akiflow/scripts/suite_lint.py` (`[HOMEWIPE]`), `skills/akiflow/scripts/council_open.py`, `install.mjs`, `payload/route-map.json` (workflow route; gate summary in `skills/akirule/SKILL.md` and `docs/arch/rule-delivery-architecture.md`).
3. `payload/RULE-agent-behavior.md` § B1 and § B3, `payload/RULE-test.md` § B2 and § B3, `payload/RULE-release.md` § B7 step 6, `skills/akiship/SKILL.md` § Phase 2 `S6`.
4. `CHANGELOG.md` `[3.10.0]` (a version minted locally and never pushed, so still open); `docs/research/agent-painpoints-oct28.md` top note and amendment.

**No action**
- `scripts/clean-artifacts.mjs`, `scripts/codex_probe.sh`, `scripts/test-agy-bias.sh`: every delete target is created by the same script or derived from the script's own location (R4).
- The smoke test's network request and its linear shape (R7): each needs a design change the order did not name.
- The two installer behaviors found beside the order (R7): reported to the owner, not changed.
- Router signals (`skills/akirule/SKILL.md` § Routes): `agent` is resident and the `test` and `release` routes already fire on the acts involved; only the gate summary line there gained the workflow route.

**Rejected**
- A guard comparing the target with `os.homedir()`; a `safeRm` bounded by the temp root; a lint limited to test-named files; a blanket verdict on every delete below home (all in R5).
- Renumbering the ledger or adding this incident to its counts: its ranking measures repetition, and this entry's weight is not repetition.

**Follow-up research**
- Enforcement at the moment of the act (deny, ask back, an OS sandbox for test and installer runs, the MCP server's own duties): [docs/plan/done/ask-back-at-critical-acts.md](../plan/done/ask-back-at-critical-acts.md).

**Reopen triggers**
- A `[HOMEWIPE]` verdict on code whose delete is provably safe, in any repository: the shape that fired is narrowed and gets a clean case.
- A recursive delete of user data that the lint passed: the missed shape joins the not-read list in the script's header and R7, never a new branch of the lint; what is reopened is why the delete was not read before the code ran (`agent.B3`).

**Cross-references**
- `payload/RULE-agent-behavior.md` § B1 and § B3, `payload/RULE-test.md` § B2–B3, `payload/RULE-release.md` § B7, `skills/akiship/SKILL.md`, `README.md` § layout (the `suite_lint.py` and `scripts/` lines) and its route-gate paragraph, `docs/arch/corpus-map.md` § Cross-cutting lens, `docs/arch/rule-delivery-architecture.md` (route summary), `skills/akirule/SKILL.md` (gate summary), `docs/index.md`.
- Added with the amendments below: `payload/RULE-test.md` § §0, `docs/arch/rule-delivery-architecture.md` § The run gate, `docs/arch/ask-back.md` § What fires (`test-run`).

## Amendments

- 2026-12-23 · § R3: the delivery gap was wider than its rows say. The owner's correction after this record: the loss came from the test rule not being applied strictly enough. Every delivery of `RULE-test.md` fired on an edit: the router's `test` clause named creating, changing, reviewing and auditing a test and judging its result, and the route gate matched the edit of a test file (from this change, of a workflow file). The loss was a run with no edit before it, so on no harness was the rule asked for. Measured on the dev box on 2026-12-23 over the Claude Code transcripts under `~/.claude/projects` (1,451 files, subagent transcripts included, repeated tool-use ids counted once), with the test commands and test file names of `runs` in `payload/route-map.json` as the matcher: 481 Bash calls ran a test, 352 of them with no whole read of `RULE-test.md` since the last compaction; 115 transcripts ran one, 101 at least once without it. Transcripts with a file time from 2026-10-26: 174 runs, 75 without the read; 40 transcripts, 27. The same reader over MCP `run_cmd` and `task_start` calls: 2,113 test runs, 1,220 without the read; 266 transcripts, 188. Limits: one machine; a whole `Read`, a whole MCP file read and a whole `cat` count as a read, and a read that failed is not told apart; the rule first shipped in 3.7.0 (2026-10-08), so a transcript older than that could not have read it; the cut is the file's time, not the call's; the test hits were not judged one by one; a test started through a script the matcher did not name was not counted. Counted again the same day with the reader that follows a package script, a shell script and another program's arguments: 561 Bash calls hold a test, 418 of them without the read; 118 transcripts, 103. From 2026-10-26: 247 and 134; 43 transcripts, 29. The MCP calls were not counted again.
- 2026-12-23 · § R2 link 4, § R6 (`agent.B3`), § R7 "The always-on rule file is full": the nested `agent.B3` line no longer carries the duty for code run outside its usual command or environment only. It now reads: before starting a test, installer, CI step, script or inline code, read `RULE-test.md`: `test.§0` defines which is a run and the written answers it owes. `test.§0` is a new group of eight questions, each answered before the run with a fact looked up in the session; a missing answer means the run does not happen. `release.B7` step 6 and `akiship` `S6` point at it. The line is 205 bytes; `RULE-agent-behavior.md` renders to 23,498 bytes, 2 below the smoke's limit.
- 2026-12-23 · § R7 "The workflow gate covers an edit" and § Decision "No action" (router signals): on Claude Code a run now meets a gate. The route-gate hook also runs on `Bash` and on the MCP command tools `run_cmd` and `task_start`, and denies a command that runs a test, a smoke or spec file, an installer, a CI step's command, or a script or inline code that writes or deletes, until `RULE-test.md` was read whole since the last compaction; three repeats do not release it, and a script in a scratch folder is not exempt. Every code edit now routes `test`. The router's `test` clause names running, with signals in English and Vietnamese, and its lookup exemption says that starting a program is never a lookup. The ask-back hook asks, before the first run of a test, an installer, a CI step's command or a script that deletes, behind a set or dropped environment and before inline code that deletes, which home the process will see and which deletes it reaches. Asserted as text on the hooks' standard input only; neither was seen in a live session.
- 2026-12-23 · § R7 "The path the incident took": unchanged in mechanism. A web chat driving an MCP server still passes no Claude Code hook, so the run gate and the ask-back row do not reach it; what changed for that path is text only, the router clause and `agent.B3`, which reach it if the server hands the rules over. As text on the ask-back hook's standard input, the step's script is refused or asked about in six forms: handed to `node` as inline code, through a heredoc, as a file, through a heredoc inside a nested shell, behind a `HOME` set in front, and as the smoke file run by its own command. The run gate reads the same text: inline code that writes or deletes and a file with a test, smoke, spec or installer name are runs, and so is the same script saved under any other name (`node step.js`), read for its write and delete calls, or counted as a script that could not be read when its file cannot be; code inside an encoded payload, the form the incident's command had, is read by neither hook. None of this says anything about the MCP path.
- 2026-12-23 · § R7 "The path the incident took" and the amendment above on the same passage: AkiMCP, the server the incident went through, now reads a command with this repository's installed reader before `run_cmd` and `task_start` start it (its own repository, not released, and in force there only from the server's next start). A recursive delete of the home folder, inside inline code or a script file included, is refused; the first test, installer, CI step's command, or script or inline code that writes or deletes of a chat is held back until `RULE-test.md` was sent with the reply. The incident's shape, a `python3 -c` command with the step's script as a base64 literal that it writes to a file and starts with `node`, passed the readers as they stood that morning; they now read a base64 literal in code that decodes one, and refuse it, as they refuse the script as a file or as inline code (`scripts/test-aki-ask.mjs`; command text only, none was run). Still open: a payload encoded any other way, an operating-system sandbox for tests, and every other MCP server.
- 2026-12-24 · § R7 "The smoke test still contacts the network": each child the smoke test starts now has name lookups and connections outside loopback fail, so no installer run inside it reaches the public CHANGELOG.
- 2026-12-24 · § R7 "Installer behaviors found beside the order": the `chmodSync` block of `syncAgHooks` is removed.
- 2026-12-24 · § R7 "The path the incident took" and the amendment above on AkiMCP: AkiMCP no longer reads a command with this repository's installed reader. In its repository (unreleased after 4.7.0) `scripts/command-reader.js` is deleted, no file imports `aki-ask.mjs` or `aki_shell.mjs`, and `scripts/project-rules.js` reads `runs` of `route-map.json` as data.
- 2026-12-24 · § R7 "The workflow gate covers an edit": on Antigravity the route guard also gates `run_command`, and `aki-ask` refuses there a recursive delete of the home folder, the working tree or a folder that contains one. Not run live yet.
- 2026-12-24 · § R7 "The workflow gate covers an edit" and the amendment above: run live on `agy` 1.6.4, macOS. The run gate denied `node --test` until `RULE-test.md` was read whole, for the main agent and for a subagent by its own transcript; `aki-ask` refused a recursive delete of the working tree and the folder stayed.
