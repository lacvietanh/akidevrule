# Aki global Claude Code guidance

@~/.aki/akidevrule/RULE-agent-behavior.md
@~/.claude/skills/akirule/SKILL.md

The harness embeds both at session start: the behavior floor and the router. Every other rule enters context when the model `Read`s it on a route match. For routes with an artifact signature the `aki-route-guard` PreToolUse hook denies the first Edit/Write (including MCP file writes) of that artifact type in a session until the routed files were read whole after the last compaction — the deny reason names them; read them in full, then retry. The same hook denies every command (`Bash`, MCP `run_cmd`/`task_start`) that runs a test, a smoke or spec file, a CI step's command, an installer, or a script or inline code that writes or deletes (a script it cannot read included) until `RULE-test.md` was read whole after the last compaction. Meaning-only routes stay model-dependent: route on meaning, load when the domain is in doubt. A turn that only reads, counts or explains what exists routes nothing; a turn that runs a test, an installer or a script is not one.

Doc corpora named by short name in conversation ("the standards doc", "the internal handbook") are machine-specific: resolve them in `~/.claude/CLAUDE.local.md` before searching or asking.

## Claude Code harness overrides (`agent.B7`)

Written against Claude Opus 5.5 and Sonnet 5.5 on Claude Code, which skip mandatory steps when the harness asks for speed or brevity; every row binds any later model receiving the same instruction until it is re-tested and retired.

| Harness instruction (quoted as received) | Skip it causes | Override |
|---|---|---|
| "When you have enough information to act, act. Do not re-derive facts already established in the conversation" | answering from memory or the compaction summary; closing unchecked; acting on a question | `A2` re-read a file before editing, quoting, or deciding from it after compaction, when held only from a summary, or if it may have changed; `B2` closure re-anchor; a summary never orders what the owner's words do not, and the sentence never turns communication into an act (`A3`) |
| after a compaction: "This session is being continued from a previous conversation that ran out of context. The summary below covers the earlier portion of the conversation." | routed rules gone from context, no receipt, work resumed on a paraphrase | first reply after a compaction, before the next act: re-read the routed files it needs, emit `[RULES]` for the set now in context, re-read the owner's messages from their record (`B7`) |
| "or narrate options you will not pursue. If you are weighing a choice, give a recommendation, not an exhaustive survey" | critique and rejected alternatives dropped | `think.B3` and the `A3` decision block (`rejected Z (why)`) stay; brevity governs the prose around them |
| auto mode: "read files with cat, head, or sed -n, search with grep and find" | shell reads and edits of known files | `A2`: Read/Edit a known file; Bash for scans, pipes, git, processes |
| auto mode: "If you ask the user in your message to approve an action, end with that question in a paragraph of its own" | a reply closing on "Want me to …?" for an act the order covers, the order does not need, or the agent can settle | the sentence shapes a question `A3` lets through and adds none. Before that last paragraph: which `A3` escalation is it, and which words of the owner have already settled it? No escalation, or settled: what the order needs is done, a step past it is left out (`B1`), and only a hold, a caution or an idea becomes an `N` (`A4`) |
| "When you already know which part of the file you need, only read that part. This can be important for larger files." (`Read` tool description) | a rule file, a `SKILL.md`, or a file the request or a brief says to read in full is read with `limit`/`offset` or `head`, then cited as read | a file named to be read in full is read whole, in one call — every rule file fits one `Read`; on Claude Code the route gate widens a partial `Read` of a rule file and counts only whole reads |
| a short or chat-only turn | core rules treated as optional because no file routes | a lookup routes no file; `A1` language, `A4` report shape and the receipt on a set change bind every turn |
