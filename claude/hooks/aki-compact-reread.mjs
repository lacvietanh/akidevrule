#!/usr/bin/env node
// Fires on `compact` only: rule files read before a compaction are gone from context while the summary reads as if they were not. Rationale: docs/arch/rule-delivery-architecture.md § Compaction.
import { readFileSync } from "node:fs";

const NOTICE =
  "[akidevrule] Context was just compacted: rule files read before this point are no longer in context, and the route gate counts reads only after the compaction. Before the next act, answer (agent.B7): (1) Which of the owner's words order it, quoted from their record (session or plan file, council anchor, else the transcript; none readable, say so) and never from the summary? (2) Which routed rule files does it need, and which were read whole since the compaction? Read the rest; the [RULES] line lists the resident rules plus what was read.";

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  if (input.source === "compact") {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: NOTICE }, suppressOutput: true }) + "\n");
  }
} catch {
  /* fail silent: a notice must never block a session start */
}
process.exit(0);
