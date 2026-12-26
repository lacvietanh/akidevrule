# Keyword audit of the rewritten `akiauto` skill

The eight lenses of [ref/keyword-audit.md](../ref/keyword-audit.md) on `skills/akiauto/SKILL.md`, whose reasons are in [akiauto-unattended-run-coverage-2.md](akiauto-unattended-run-coverage-2.md). Reader: a Gemini chat in AI Studio (model Neon), connected to the Mac through AkiMCP, that wrote none of the lines.

- **Start time:** 2026-12-25, 11:17 +07.
- **Initial purpose:** the audit that `CLAUDE.md` asks for before changed skill wording is released, on the third draft (9,573 bytes, sha256 `ef374c2d`), after two blind attacks on the two drafts before it.
- **Strategy:** one lens per round on every line; a finding is a quoted line, one concrete run in which the wording makes an agent do the wrong thing, and a replacement. The coordinating session (`claude-opus-5-6`) checked each against the cited rule before taking it, then the seat read the changed text again. Two readers of smaller models answered 22 situations from the text alone.
- **Checklist:** the eight rounds; the owner's eleven repeated demands against the lines that answer them; pairs of lines that contradict each other; the second read; the 22 situations ([akiauto-unattended-run-coverage-2.md](akiauto-unattended-run-coverage-2.md) § R6).

## Result

| Round | Finding | Change |
|---|---|---|
| R1 `token` | the check for stale docs left out the plan lifecycle; the cost question sent only reading to workers | `docs.B1` named; "reading or separate piece of work … at which tier" |
| R2 `recall` | "go on" in a new session matched nothing in the description | the description names a run left open |
| R3 `misfire` | a command missing from an allowlist stood among tool faults, so another tool could be taken for a refused act | its own kind: only a tool made for that act and already allowed, never a carrier of the command |
| R3 `misfire` | "whatever is left" swept every active plan of the repository | the plans that the owner's messages and the session file name |
| R4 `harness` | a new session has no transcript with the quote, so continuing a run switched it off | the words copied into the ledger file are the record there; no transcript and no file: OFF |
| R4 `harness` | a call kept for after the closing message is never made in a runner that ends there | such a call is parked |
| R5 `Vietnamese` | "a prompt" meant the permission prompt and read as the owner's prompt | removed with the line above |
| R6 `precedence` | "easy to undo: decide at once" passed over the triggers of `agent.A3`, a third patch after two failures among them | "and no `agent.A3` trigger" |
| R6 `precedence` | "two readings" also covered whether the words are an order at all | words that may not order do not order |
| R6 `precedence` | an owner-only check was always an `N`, against `release.B7` step 7 | a `Q` when a push or another step waits on it |
| R7 `test` | nothing showed that the last pass was clean; a rule could be "checked" without a result | the ledger notes the pass; each check with its exit code or line |
| R8 `deletion` | one sentence repeated `agent.B1` and `agent.A4` | deleted |

**The eleven demands.** Each has a line. Two were thin: short replies had only a pointer, and rules that govern no file had no check at the end. Both have a question now.

**Added by the coordinating session,** each from a recorded run: the closing message says first that the run is over; the question which step of the plan stands in no guide; the owner's messages word for word in the ledger.

## Later reads of the changed text

Three more reads by the same chat, each of the whole file: eight findings taken in the second, five in the third, one in the fourth, which also walked ten real refusals through § 4 and found nine on the right line. Its last finding was repaired after that read; the repair was read with the whole file in the last read below.

| Finding | Change |
|---|---|
| an allowlist refusal is also a permission check, so the case "judged" above it took every such refusal and the permitted tool was never used | the allowlist case stands above it |
| a call left out because it would open a permission prompt fitted no case, and the last check then said "do it now" | it shares the allowlist case |
| an expired login or a missing code fell to the last case, which asks for a search of old sessions first | its own case: a tool or machine where the owner is already signed in, else parked |
| the ledger held no worker, window or process, so after a compaction the run could not say which were its own | each is written down when opened and crossed off when closed |
| at the quota ceiling the workers kept running, and the closing message would have called a paused job over | workers stop first; the message says paused, and until when |
| the last check covered only the rules listed before the first change | plus each rule that a changed file routes |
| the question about steps in no guide named no act; "its lines" pointed at the wrong noun | "which planned script or detour replaces an operation a guide already defines"; "which line of this message" |
| a sentence repeated `agent.A3` | deleted |
| third read: "on no allowlist" stood above "judged" and above "no words of the owner", so a denied push could go through a permitted `git` tool | the kinds that stop an act stand first; a bare allowlist refusal or an expired login is named as no judgment |
| third read: the owner's login elsewhere could belong to another account or to production | "the same account and target" |
| third read: at the quota ceiling the run would still walk through the last checks and be cut off without a message | the checks are skipped and the message goes out |
| third read: "ask me first" ended the mode but left the ledger ON and the wake-up set | ledger OFF, wake-ups cancelled |
| fourth read: a service's `429` fell to "judged", to "anything else" or to the run's own quota | its own case; the quota line says "your own" |

**Last read, 2026-12-25, 13:52 and 13:53 +07:** a new reader (`aki-challenger`, given the owner's words and none of the reasons) walked ten blocked situations through § 4, then six of them again on the corrected text, which it passed with one nit; the nit's replacement stands word for word.

| Finding | Change |
|---|---|
| "refused until you answer" stood above "an `agent.B3` act without the owner's words", so an unordered paid test that a hook questions was answered and repeated | the `agent.B3` case stands first |
| the act was repeated whatever the answer was, and the ban on another route sat in a later case | repeated only when the refusal and the answer allow it, else parked, by no other route |
| a `429` on the last item parked it although a wake-up could finish it | wait for the named time first; park when nothing can hold the run that long |
| after a timeout a send was repeated when nothing showed whether it had arrived | a second run that would add, send or overwrite is parked |
| at the quota ceiling a started program kept running | the programs are stopped with the workers |
| a single small step read as free of § 4 | "§ 4 binds it like any other" |

Not taken from it: limiting "a later order that leaves the decisions to you" to orders that name the wait; the owner had complained of exactly that question being asked again.

Not taken: deleting "a commit, push or release nobody ordered … stays undone and unmentioned" as a repeat of `agent.B1`. A recorded run closed on exactly such a request with that rule in its context, and both smaller readers rested on this sentence; it carries the address now.

## After the run of 2026-12-25, 23:07

Why the wording changed again: [akiauto-unattended-run-coverage-2.md](akiauto-unattended-run-coverage-2.md) § Amendments. Reader: `aki-challenger` (Sonnet), given the owner's words and none of the reasons; two reads, the first FAIL (4 major, 1 nit), the second PASS WITH CONDITIONS (2 major, 1 nit), all eight taken. Between them two smaller models answered twelve situations, then nine on the corrected text.

| Finding | Change |
|---|---|
| R7 `test`: "a line that forbids another way owes only the third" could not be marked on five of the eleven cases | the five kinds that owe only the third answer are named |
| R3 `misfire`: "with which … login did earlier sessions" sent a reader to transcripts for a credential | "take no secret and no permission from them", and the search stops at the first way that worked |
| R1 `token`: "the line above", "the service's own list" pointed at nothing certain | "your line of this section"; the list is gone |
| the second answer looked back only, so "none tried" passed | "which other ways do the order, the permissions and that line leave" |
| the third presumed a person where only time was missing | "whose one act, or which time" |
| R6 `precedence`: an answer found in the record could override a refusal of § 4 | "Found, and § 4 allows the act"; the latest answer counts; the limits name what an old answer never settles |
| R6 `precedence`: "an ordered release" let a run without a push order cut a public tag | "a release ordered with its push" |
| `release.B4`: the new sentence left out green CI, and a local annotated tag would have clashed with the one `gh` makes | both are conditions of the sentence |

The last corrections are the reader's own replacements and were read again by the author only.

## Decision

**Action:** [skills/akiauto/SKILL.md](../../skills/akiauto/SKILL.md).
