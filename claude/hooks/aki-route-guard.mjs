#!/usr/bin/env node
// PreToolUse route gate, fail-open. Design: docs/research/rule-delivery-second-hop-sep29.md, docs/plan/done/agy-scope-and-route-gate-dec06.md
import { readFileSync, existsSync, statSync, realpathSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname, basename, extname, isAbsolute, resolve } from "node:path";

const HOME = homedir();
const RULE_DIR = join(HOME, ".aki", "akidevrule");
const CONFIG_DIR = process.env.CLAUDE_CONFIG_DIR || join(HOME, ".claude");
const GEMINI_DIR = join(HOME, ".gemini");
const GEMINI_RULES_DIR = join(GEMINI_DIR, "config", "rules");
const GEMINI_SKILLS_DIR = join(GEMINI_DIR, "config", "skills");
const MARK = "aki-route-guard";
const COMPACT = "compact_boundary";
const COMPACT_ASK = `[${MARK}:compact]`;
const COMPACT_QUESTIONS = "Write both answers, then retry in the same turn (agent.B7): (1) Which of the owner's words order this act? Quote them from their record (session or plan file, council anchor, else the transcript) and name that file, or say that none is readable; the summary is not a record, and a worker quotes its brief. (2) Which routed rule files does this act need, and which were read whole since the compaction? Read the rest; the [RULES] line lists the resident rules plus what was read.";
const MAX_DENIALS_PER_RULE = 3; // a detection bug must never lock a session; after this many denials in one compaction segment the rule is treated as read for an edit, never for a run: a repeated command would pass unread, so a run is told the second reader (a whole cat) instead
const MAX_WIDEN_BYTES = 60000; // Claude Read refuses files over ~25k tokens; above this a partial read is the only possible one
const MAX_AGY_READ_BYTES = 46080; // Antigravity read_file chunk cap; files above this require ByteOffset continuation
const AGY_EDIT_TOOLS = new Set(["edit_file", "write_file", "write_to_file", "replace_file_content", "multi_replace_file_content", "notebook_edit"]);
const AGY_STATE_TOOLS = new Set([...AGY_EDIT_TOOLS, "delete_file", "move_file"]);
const AGY_READ_TOOLS = new Set(["read_file", "view_file"]);
const MCP_WRITE_RE = /^mcp__.+__(?:edit_file|write_file|move_file)$/;
const MCP_READ_RE = /^mcp__.+__.*read.*file$/i;

function allow() {
  process.exit(0);
}

const normPath = (x) => String(x || "").replace(/\\/g, "/").replace(/^([A-Z]):(?=\/|$)/, (_, d) => `${d.toLowerCase()}:`);
const normDir = (x) => normPath(x).replace(/\/+$/, "") + "/";
const unquote = (v) => {
  if (typeof v !== "string") return v;
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
    try {
      return JSON.parse(v);
    } catch {
      return v.slice(1, -1);
    }
  }
  return v;
};
const numArg = (v) => {
  if (v == null || v === "") return 0;
  const n = Number(unquote(v));
  return Number.isFinite(n) ? n : 0;
};

function resolveInputPath(fp, cwd) {
  let s = String(fp || "");
  if (!s) return "";
  if (s.startsWith("~/") || s.startsWith("~\\")) s = join(HOME, s.slice(2));
  if (process.platform !== "win32" && /^[a-zA-Z]:[\\/]/.test(s)) return s;
  if (cwd && !isAbsolute(s)) return resolve(cwd, s);
  return s;
}

function realOrNorm(x) {
  if (!x) return "";
  if (process.platform !== "win32" && /^[a-zA-Z]:[\\/]/.test(x)) return normPath(x);
  let cur = x;
  const tail = [];
  while (true) {
    try {
      const real = realpathSync(cur);
      return normPath(tail.length ? join(real, ...tail.reverse()) : real);
    } catch {
      const parent = dirname(cur);
      if (parent === cur || (parent === "." && !/^\.[\\/]/.test(cur))) return normPath(x);
      tail.push(basename(cur));
      cur = parent;
    }
  }
}

// Convert an Antigravity glob pattern (e.g. "app/**", "**/*.vue", "nuxt.config.*") to a RegExp matching a cwd-relative path.
function globToRe(pat) {
  const escaped = pat.trim().replace(/\*\*\/|\*\*|\*|\?|[.+^${}()|[\]\\]/g, (tok) => {
    if (tok === "**/") return "(?:.*/)?";
    if (tok === "**") return ".*";
    if (tok === "*") return "[^/]*";
    if (tok === "?") return "[^/]";
    return "\\" + tok;
  });
  return new RegExp(`^${escaped}$`);
}

/** payload/route-map.json (installed to RULE_DIR), the one path-to-rule map; null when missing or invalid so the gate fails open. */
function loadMap() {
  try {
    const m = JSON.parse(readFileSync(join(RULE_DIR, "route-map.json"), "utf8"));
    return Array.isArray(m.routes) && m.ungated ? m : null;
  } catch {
    return null;
  }
}

/** Rule files a path routes to, interpreting the map's routes. */
function routesFor(map, filePath, cwd) {
  const p = realOrNorm(resolveInputPath(filePath, cwd));
  const name = basename(p);
  const ext = extname(name).slice(1).toLowerCase();
  const rules = new Set();
  const root = cwd ? normDir(realOrNorm(cwd)) : "";
  const inCwd = Boolean(root && p.startsWith(root));
  const rel = "/" + (inCwd ? p.slice(root.length) : p.replace(/^\/+/, "")); // directory routes match inside the project only: a project under ~/tests/ or ~/lang/ must not route every file
  for (const r of map.routes) {
    const hit = (r.ext || []).includes(ext) || (r.name || []).includes(name) || (r.nameRe && new RegExp(r.nameRe).test(name)) || (r.dirRe && !(r.dirSkipExt || []).includes(ext) && new RegExp(r.dirRe).test(rel));
    if (hit && (!r.projectHas || (inCwd && r.projectHas.some((f) => existsSync(join(cwd, f)))))) for (const x of r.rules) rules.add(x);
  }
  return rules;
}

/** Scratchpad, harness state and the corpus itself: files no project rule governs, so a Q&A session that writes a throwaway script or a memory note stays ungated. */
function isUngatedPath(map, filePath, cwd, isMcp = false, isAgy = false) {
  const resolved = resolveInputPath(filePath, cwd);
  const p = realOrNorm(resolved);
  const rawP = normPath(filePath);
  const u = map.ungated;
  if ((u.segments || []).some((s) => p.includes(s) || rawP.includes(s))) return true;
  if (p.startsWith(normDir(realOrNorm(CONFIG_DIR)))) return true;
  if (isAgy && p.startsWith(normDir(realOrNorm(GEMINI_DIR)))) return true;
  if ((u.prefixes || []).some((s) => p.startsWith(s) || rawP.startsWith(s) || (s === "/tmp/" && p.startsWith("/private/tmp/"))) || (u.dirs || []).some((d) => p.includes(`/${d}/`) || rawP.includes(`/${d}/`))) return true;
  if (!isMcp && cwd && !p.startsWith(normDir(realOrNorm(cwd)))) return true;
  return false;
}

/** Rule files always embedded by the harness (Antigravity `always_on` rules) plus per-path Antigravity `glob` rules. */
function loadAgNativeRules() {
  const alwaysOn = new Set();
  const globRules = [];
  try {
    for (const name of readdirSync(GEMINI_RULES_DIR)) {
      if (!name.startsWith("akirule-") || !name.endsWith(".md")) continue;
      const text = readFileSync(join(GEMINI_RULES_DIR, name), "utf8");
      const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
      if (!fm) continue;
      const trig = fm[1].match(/^trigger:\s*(always_on|glob)\s*$/m);
      if (!trig) continue;
      const src = text.match(/Generated by akidevrule from payload\/((?:RULE|METHOD)-[\w-]+\.md)\./);
      if (!src) continue;
      if (trig[1] === "always_on") {
        alwaysOn.add(src[1]);
      } else {
        const globsLine = fm[1].match(/^globs:\s*(.+)$/m);
        if (!globsLine) continue;
        try {
          const parsed = JSON.parse(globsLine[1].trim());
          const patterns = String(parsed).split(",").map((s) => s.trim()).filter(Boolean).map(globToRe);
          if (patterns.length) globRules.push({ rule: src[1], patterns });
        } catch {
          /* ignore malformed globs */
        }
      }
    }
  } catch {
    alwaysOn.add("RULE-agent-behavior.md");
  }
  return { alwaysOn, globRules };
}

function residentRulesClaude() {
  const out = new Set();
  try {
    for (const line of readFileSync(join(CONFIG_DIR, "CLAUDE.md"), "utf8").split("\n")) {
      const m = line.match(/^@(.+\/((?:RULE|METHOD)-[\w-]+\.md))\s*$/);
      if (m && matchesInstalledRule(m[1], m[2], "", false)) out.add(m[2]);
    }
  } catch {
    /* no global file: nothing is resident */
  }
  return out;
}

function agGlobMatchesPath(globEntry, filePath, cwd) {
  const p = realOrNorm(resolveInputPath(filePath, cwd));
  const root = cwd ? normDir(realOrNorm(cwd)) : "";
  const rel = root && p.startsWith(root) ? p.slice(root.length) : p.replace(/^\/+/, "");
  return globEntry.patterns.some((re) => re.test(rel));
}

/** True only when rawTarget resolves to the canonical installed copy of rule (or a remote ~/.aki/akidevrule/<rule> path). */
const REMOTE_HOME_RULE_RE = /^(?:~|\/(?:Users|home)\/[^/]+|\/root|[a-z]:\/Users\/[^/]+)\/\.aki\/akidevrule\/([^/]+)$/i;
function matchesInstalledRule(rawTarget, rule, cwd = "", isMcpRead = false) {
  const t = normPath(unquote(rawTarget || ""));
  if (!t || /(?:^|\/)\.\.(?:\/|$)/.test(t)) return false;
  if (isMcpRead) {
    const m = t.match(REMOTE_HOME_RULE_RE);
    if (m && m[1] === rule) return true;
  }
  const targetReal = realOrNorm(resolveInputPath(t, cwd));
  const expectedReal = resolveReal(join(RULE_DIR, rule)) || normPath(join(RULE_DIR, rule));
  return targetReal === expectedReal;
}

/** True when a list of [start, end) byte intervals contiguously covers [0, totalBytes). */
function chunksCoverWhole(intervals, totalBytes) {
  if (totalBytes <= 0) return intervals.length > 0;
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  let covered = 0;
  for (const [s, e] of sorted) {
    if (s > covered) return false;
    if (e > covered) covered = e;
    if (covered >= totalBytes) return true;
  }
  return covered >= totalBytes;
}

/** Shared shell-command read detector: requires canonical ~/.aki/akidevrule/<rule> path with strict filename boundaries. */
function scanShellCommand(cmd, wanted, onRead, onPartial) {
  const ruleDirNorm = normPath(RULE_DIR).replace(/\/+$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const r of wanted) {
    const name = r.replace(/\./g, "\\.");
    const ruleRef = `(?:^|[\\s"'=])(?:(?:~|"?\\$(?:HOME|\\{HOME\\})"?)/\\.aki/akidevrule|${ruleDirNorm})/${name}(?=$|[\\s"'|;&)])`;
    for (const m of cmd.matchAll(new RegExp(`(?:^|[;&|(\\n])\\s*(?:cat|bat|less)(?=\\s)[^|;&\\n]*?${ruleRef}[^|;&\\n]*(\\|(?!\\|))?`, "g"))) {
      if (m[1]) onPartial(r);
      else onRead(r);
    }
    if (new RegExp(`\\b(head|sed|tail)\\b[^|;&\\n]*?${ruleRef}`).test(cmd)) onPartial(r);
  }
}

/** The transcript that records this actor's own tool calls: the subagent file when the hook fires inside a subagent, else the session transcript. */
function transcriptFor(input) {
  const main = input.transcript_path;
  if (input.agent_id) {
    const sub = join(dirname(main), input.session_id, "subagents", `agent-${input.agent_id}.jsonl`);
    if (existsSync(sub)) return sub;
  }
  return main;
}

/** Scan a Claude/Cursor transcript once for whole reads, prior denials and the compaction question since the last compaction (agent.B7). */
function scanTranscript(path, wanted, cwd = "") {
  const read = new Set();
  const partial = new Set();
  const denials = new Map();
  const pending = new Map(); // partial Read tool_use id -> rules, resolved when the hook's updatedInput attachment for that id appears
  const wholeCalls = []; // { id, rule } entries; filtered against failedToolUseIds at segment end
  const failedToolUseIds = new Set();
  let askDue = false;
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return { read, partial, denials, askDue, unreadable: true };
  }
  for (const line of text.split("\n")) {
    if (!line.includes("RULE-") && !line.includes("METHOD-") && !line.includes(MARK) && !line.includes(COMPACT) && !line.includes("tool_result") && !line.includes("is_error")) continue;
    let d;
    try {
      d = JSON.parse(line);
    } catch {
      continue;
    }
    const assistant = d.type === "assistant" || d.role === "assistant";
    const userMsg = d.type === "user" || d.role === "user";
    if (askDue && !assistant && !d.isCompactSummary && line.includes(COMPACT_ASK)) askDue = false; // any record of the question releases it, whatever its shape: a missed one would lock the session
    if (d.type === "system" && d.subtype === COMPACT) {
      askDue = true;
      read.clear();
      partial.clear();
      denials.clear();
      pending.clear();
      wholeCalls.length = 0;
      failedToolUseIds.clear();
    } else if (assistant) {
      const content = d.message && Array.isArray(d.message.content) ? d.message.content : [];
      for (const c of content) {
        if (!c || c.type !== "tool_use" || !c.input) continue;
        const isBuiltinRead = c.name === "Read";
        const isMcpRead = MCP_READ_RE.test(c.name || "");
        if (isBuiltinRead || isMcpRead) {
          const target = c.input.file_path || c.input.path || "";
          for (const r of wanted) {
            if (!matchesInstalledRule(target, r, cwd, isMcpRead)) continue;
            const whole = isBuiltinRead
              ? !(c.input.offset > 1) && (!c.input.limit || c.input.limit >= lineCount(r))
              : !c.input.head && !c.input.tail && !(c.input.offset > 1) && !(c.input.start_line > 1) && !c.input.end_line && (!c.input.limit || c.input.limit >= lineCount(r));
            if (whole) wholeCalls.push({ id: c.id || null, rule: r });
            else {
              partial.add(r);
              if (isBuiltinRead && c.id) pending.set(c.id, [...(pending.get(c.id) || []), r]);
            }
          }
        } else if (c.name === "Bash" || c.name === "Shell") {
          scanShellCommand(String(c.input.command || ""), wanted, (r) => wholeCalls.push({ id: c.id || null, rule: r }), (r) => partial.add(r));
        }
      }
    } else if (userMsg) {
      const content = d.message && Array.isArray(d.message.content) ? d.message.content : Array.isArray(d.content) ? d.content : [];
      for (const c of content) {
        if (c && c.type === "tool_result" && c.is_error === true) {
          if (c.tool_use_id) failedToolUseIds.add(c.tool_use_id);
          else if (wholeCalls.length) wholeCalls.pop();
        }
      }
    } else if (d.attachment && typeof d.attachment.stdout === "string" && d.attachment.stdout.includes(MARK)) {
      const a = d.attachment;
      const widened = String(a.hookName || "").startsWith("PreToolUse") && a.stdout.includes('"updatedInput"') && pending.has(a.toolUseID);
      if (widened) {
        for (const r of pending.get(a.toolUseID)) {
          partial.delete(r);
          wholeCalls.push({ id: a.toolUseID || null, rule: r });
        }
        pending.delete(a.toolUseID);
      } else if (a.stdout.includes('"permissionDecision":"deny"')) {
        for (const r of wanted) if (a.stdout.includes(r)) denials.set(r, (denials.get(r) || 0) + 1);
      }
    }
  }
  for (const call of wholeCalls) {
    if (!call.id || !failedToolUseIds.has(call.id)) read.add(call.rule);
  }
  return { read, partial, denials, askDue, unreadable: false };
}

/** Scan an Antigravity transcript_full.jsonl / transcript.jsonl once since the last SYSTEM CHECKPOINT (agent.B7). */
function scanAgyTranscript(path, wanted, extraDenyKey = null, cwd = "") {
  const read = new Set();
  const partial = new Set();
  const denials = new Map();
  let sawCheckpoint = false;
  let checkpointDenied = false;
  let postCheckpointStateCalls = 0;
  let extraDenials = 0;
  const readEntries = []; // { id, rule, start, end, whole, revoked }
  let lastBatch = [];
  let lastBatchAllIds = new Set();
  let lastTurnNonReadCount = 0;
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return { read, partial, denials, sawCheckpoint, checkpointDenied, postCheckpointStateCalls, extraDenials, unreadable: true };
  }
  for (const line of text.split("\n")) {
    let d;
    try {
      d = JSON.parse(line);
    } catch {
      continue;
    }
    if (d.source === "SYSTEM" && d.type === "CHECKPOINT") {
      read.clear();
      partial.clear();
      denials.clear();
      readEntries.length = 0;
      lastBatch = [];
      lastBatchAllIds = new Set();
      lastTurnNonReadCount = 0;
      sawCheckpoint = true;
      checkpointDenied = false;
      postCheckpointStateCalls = 0;
      extraDenials = 0;
    } else if (d.source === "MODEL" && d.type === "PLANNER_RESPONSE" && Array.isArray(d.tool_calls)) {
      const currentBatch = [];
      const currentAllIds = new Set();
      let nonReadCalls = 0;
      for (const tc of d.tool_calls) {
        if (!tc || !tc.args) continue;
        const name = String(tc.name || "");
        const args = tc.args;
        const callId = tc.id || tc.tool_call_id || null;
        if (callId) currentAllIds.add(callId);
        if (sawCheckpoint && (AGY_STATE_TOOLS.has(name) || MCP_WRITE_RE.test(name))) postCheckpointStateCalls += 1;
        const isBuiltinRead = AGY_READ_TOOLS.has(name);
        const isMcpRead = MCP_READ_RE.test(name);
        let matchedWanted = false;
        if (isBuiltinRead || isMcpRead) {
          const target = args.Path || args.AbsolutePath || args.TargetFile || args.file_path || args.path || "";
          for (const r of wanted) {
            if (!matchesInstalledRule(target, r, cwd, isMcpRead)) continue;
            matchedWanted = true;
            const startLine = numArg(args.StartLine ?? args.start_line ?? args.offset);
            const endLine = numArg(args.EndLine ?? args.end_line);
            const limit = numArg(args.limit);
            const head = numArg(args.head);
            const tail = numArg(args.tail);
            const byteOffset = numArg(args.ByteOffset ?? args.ContentOffset);
            const fileBytes = byteSize(r);
            const lineBounded = Boolean(head || tail || startLine > 1 || (endLine && endLine < lineCount(r)) || (limit && limit < lineCount(r)));
            let entry;
            if (lineBounded) {
              partial.add(r);
              continue;
            }
            if (isBuiltinRead && fileBytes > MAX_AGY_READ_BYTES) {
              entry = { id: callId, rule: r, start: byteOffset, end: byteOffset + MAX_AGY_READ_BYTES, whole: false, revoked: false };
            } else if (byteOffset > 0) {
              partial.add(r);
              continue;
            } else {
              entry = { id: callId, rule: r, start: 0, end: fileBytes, whole: true, revoked: false };
            }
            readEntries.push(entry);
            currentBatch.push(entry);
          }
        } else if (name === "run_command" || name === "Bash" || name === "Shell") {
          scanShellCommand(
            String(unquote(args.CommandLine || args.command || "")),
            wanted,
            (r) => {
              matchedWanted = true;
              const entry = { id: callId, rule: r, start: 0, end: byteSize(r), whole: true, revoked: false };
              readEntries.push(entry);
              currentBatch.push(entry);
            },
            (r) => {
              matchedWanted = true;
              partial.add(r);
            },
          );
        }
        if (!matchedWanted) nonReadCalls += 1;
      }
      lastBatch = currentBatch;
      lastBatchAllIds = currentAllIds;
      lastTurnNonReadCount = nonReadCalls;
    } else if (d.source === "MODEL" && d.type === "GENERIC" && d.status === "ERROR") {
      const errText = typeof d.error === "string" ? d.error : "";
      if (errText.includes(MARK)) {
        if (errText.includes(`[${MARK}:checkpoint]`)) {
          checkpointDenied = true;
        } else {
          for (const r of wanted) if (errText.includes(r)) denials.set(r, (denials.get(r) || 0) + 1);
          if (extraDenyKey && errText.includes(extraDenyKey)) extraDenials += 1;
        }
      }
      const isEditOrCheckpointDeny = errText.includes(MARK) && !errText.includes("Rule files must be read whole");
      if (!isEditOrCheckpointDeny) {
        const errId = d.tool_call_id || d.toolCallId || null;
        const idMatches = errId ? readEntries.filter((e) => e.id === errId) : [];
        if (idMatches.length > 0) {
          for (const e of idMatches) e.revoked = true;
        } else if (errId && lastBatchAllIds.has(errId)) {
          /* error belongs to another identified tool call in this batch; keep valid rule reads */
        } else if (lastBatch.length > 0) {
          const pool = errId ? lastBatch.filter((e) => !e.id) : lastBatch;
          const quotedPaths = [...errText.matchAll(/["']((?:~|[a-zA-Z]:)?(?:\/|\\)[^"']+)["']/g)].map((m) => m[1]);
          const pathMatches = quotedPaths.length > 0 ? quotedPaths : errText.match(/(?:~|[a-zA-Z]:)?(?:\/|\\)[^\s"',:;()]+/g) || [];
          const mentionsNonRulePath = pathMatches.length > 0 && !pathMatches.some((pm) => pool.some((e) => matchesInstalledRule(pm, e.rule, cwd, true)));
          if (!mentionsNonRulePath && pool.length > 0) {
            const named = pool.filter((e) => errText.includes(e.rule));
            if (named.length > 0) {
              for (const e of named) e.revoked = true;
            } else if (errId || (lastTurnNonReadCount === 0 && pool.length === 1)) {
              for (const e of pool) e.revoked = true;
            }
          }
        }
      }
    } else {
      lastBatch = [];
      lastBatchAllIds = new Set();
      lastTurnNonReadCount = 0;
    }
  }
  const chunksByRule = new Map();
  for (const e of readEntries) {
    if (e.revoked) continue;
    if (e.whole) {
      read.add(e.rule);
    } else {
      if (!chunksByRule.has(e.rule)) chunksByRule.set(e.rule, []);
      chunksByRule.get(e.rule).push([e.start, e.end]);
    }
  }
  for (const [r, intervals] of chunksByRule.entries()) {
    if (chunksCoverWhole(intervals, byteSize(r))) read.add(r);
    else partial.add(r);
  }
  return { read, partial, denials, sawCheckpoint, checkpointDenied, postCheckpointStateCalls, extraDenials, unreadable: false };
}

function lineCountByPath(filePath) {
  try {
    return readFileSync(filePath, "utf8").replace(/\n$/, "").split("\n").length;
  } catch {
    return Infinity;
  }
}

function byteSize(rule) {
  try {
    return statSync(join(RULE_DIR, rule)).size;
  } catch {
    return 0;
  }
}

function lineCount(rule) {
  return lineCountByPath(join(RULE_DIR, rule));
}

function buildDenyReason(missing, partial, label, readToolName, run = null) {
  const files = missing.map((r) => `~/.aki/akidevrule/${r}`).join(" and ");
  const repeated = run && missing.some((r) => (run.denials.get(r) || 0) >= MAX_DENIALS_PER_RULE) ? ` Repeating the command never releases a run. If a whole ${readToolName} is not being counted, print the file whole in a command of its own: ${missing.map((r) => `cat ~/.aki/akidevrule/${r}`).join("; ")}` : "";
  return `[${MARK}] ${run ? "Running" : "Editing"} ${label} is gated on rule files not read since the last compaction of this session: ${missing.join(", ")}. Read ${files} in full with the ${readToolName} tool, add them to the [RULES] receipt, then retry this ${run ? "command" : "edit"}.${missing.some((r) => partial.has(r)) ? " A partial read (limit/offset/StartLine/EndLine) or a head/sed/tail print does not count — read the whole file." : ""}${repeated}`;
}

function deny(missing, partial, label, run, askDue) {
  const reason = [missing.length ? buildDenyReason(missing, partial, label, "Read", run) : "", askDue ? `${COMPACT_ASK} First gated act since the compaction. ${COMPACT_QUESTIONS}` : ""].filter(Boolean).join(" ");
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } }) + "\n");
  process.exit(0);
}

function denyAgy(reason) {
  process.stdout.write(JSON.stringify({ decision: "deny", reason }) + "\n");
  process.exit(0);
}

function resolveReal(x) {
  try {
    return normPath(realpathSync(x));
  } catch {
    return null;
  }
}

function isCorpusRuleFile(realPath) {
  const inside = (dir) => dir !== null && realPath.startsWith(normDir(dir));
  if (inside(resolveReal(RULE_DIR)) && realPath.endsWith(".md")) return true;
  if (basename(realPath) !== "SKILL.md") return false;
  return [join(CONFIG_DIR, "skills"), GEMINI_SKILLS_DIR, join(RULE_DIR, "agskills")].some((d) => inside(resolveReal(d)));
}

/** A partial Read of a rule file is rewritten to a whole one; above the Read tool's size cap a partial read is the only one possible, so it passes. */
function widenRuleRead(ti) {
  if (ti.limit == null && ti.offset == null) allow();
  // permissionDecision allow skips the permission prompt, so it applies only to the corpus's own files, judged on the resolved path
  const p = resolveReal(String(ti.file_path || ti.path || ""));
  if (!p || !isCorpusRuleFile(p) || statSync(p).size > MAX_WIDEN_BYTES) allow();
  const { limit, offset, ...updatedInput } = ti;
  const reason = `[${MARK}] rule files are read whole: limit/offset removed`;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: reason, updatedInput } }) + "\n");
  process.exit(0);
}

/** Antigravity run gate: a `run_command` that holds a run is denied until the run rules were read whole since the last CHECKPOINT. No count of denials releases it, and the one-shot post-CHECKPOINT notice stays with file changes. */
async function gateAgyRun(input) {
  const { agyCommand } = await import("./aki_shell.mjs");
  const call = agyCommand(input);
  const map = loadMap();
  if (!call || !map?.runs || !input.transcriptPath) allow();
  const run = await runOf(map.runs, call.command, call.cwd, false);
  if (!run) allow();
  const { alwaysOn } = loadAgNativeRules();
  const gated = map.runs.rules.filter((r) => existsSync(join(RULE_DIR, r)) && !alwaysOn.has(r));
  const { read, partial, denials, unreadable } = scanAgyTranscript(input.transcriptPath, gated, null, call.cwd);
  const missing = gated.filter((r) => !read.has(r));
  if (unreadable || missing.length === 0) allow();
  denyAgy(buildDenyReason(missing, partial, run.label, "view_file", { denials }));
}

/** Antigravity PreToolUse adapter: partial rule-read guard, run gate, one-shot post-CHECKPOINT notice (agent.B7), and route-map edit gate. */
async function handleAgy(input) {
  const tc = input.toolCall || {};
  const toolName = String(tc.name || "");
  const args = tc.args || {};
  const isMcp = toolName.startsWith("mcp__");
  if (AGY_READ_TOOLS.has(toolName)) {
    const startLine = numArg(args.StartLine ?? args.start_line);
    const endLine = numArg(args.EndLine ?? args.end_line);
    const byteOffset = numArg(args.ByteOffset ?? args.ContentOffset);
    if (!startLine && !endLine && !(byteOffset > 0)) allow();
    if (!input.transcriptPath) allow();
    const rawTarget = String(unquote(args.Path || args.AbsolutePath || args.file_path || args.path || ""));
    const p = resolveReal(resolveInputPath(rawTarget, input.cwd));
    if (!p || !isCorpusRuleFile(p) || statSync(p).size > MAX_AGY_READ_BYTES) allow();
    if (!(byteOffset > 0) && !(startLine > 1) && (!endLine || endLine >= lineCountByPath(p))) allow();
    const denyKey = basename(p) === "SKILL.md" ? `${basename(dirname(p))}/SKILL.md` : basename(p);
    const { extraDenials, unreadable } = scanAgyTranscript(input.transcriptPath, [], denyKey, input.cwd);
    if (unreadable || extraDenials >= MAX_DENIALS_PER_RULE) allow();
    const displayTarget = rawTarget.includes(denyKey) ? rawTarget : `${rawTarget} (${denyKey})`;
    denyAgy(`[${MARK}] Rule files must be read whole: call ${toolName} on ${displayTarget} without StartLine/EndLine/ByteOffset.`);
  }
  if (toolName === "run_command") await gateAgyRun(input);
  if (!AGY_STATE_TOOLS.has(toolName) && !MCP_WRITE_RE.test(toolName)) allow();
  if (!input.transcriptPath) allow();
  const paths = [...new Set([args.Path, args.TargetFile, args.AbsolutePath, args.file_path, args.path, args.notebook_path, args.source, args.destination].map(unquote).filter(Boolean))];
  const map = loadMap();
  const gatedPaths = map ? paths.filter((fp) => !isUngatedPath(map, fp, input.cwd, isMcp, true)) : [];
  const { alwaysOn, globRules } = loadAgNativeRules();
  const wantedSet = new Set();
  if (map) {
    for (const fp of gatedPaths) {
      for (const r of routesFor(map, fp, input.cwd)) {
        if (!existsSync(join(RULE_DIR, r))) continue;
        if (alwaysOn.has(r)) continue;
        const globEntry = globRules.find((g) => g.rule === r);
        if (globEntry && agGlobMatchesPath(globEntry, fp, input.cwd)) continue;
        wantedSet.add(r);
      }
    }
  }
  const gated = [...wantedSet];
  const { read, partial, denials, sawCheckpoint, checkpointDenied, postCheckpointStateCalls, unreadable } = scanAgyTranscript(input.transcriptPath, gated, null, input.cwd);
  if (unreadable) allow();
  if (sawCheckpoint && !checkpointDenied && postCheckpointStateCalls === 0) {
    const missingNow = gated.filter((r) => !read.has(r));
    const extra = missingNow.length ? ` Routed rule(s) to re-read for this edit: ${missingNow.map((r) => `~/.aki/akidevrule/${r}`).join(", ")}.` : "";
    denyAgy(`[${MARK}:checkpoint] Context was compacted (CHECKPOINT). ${COMPACT_QUESTIONS}${extra}`);
  }
  if (gated.length === 0) allow();
  const missing = gated.filter((r) => !read.has(r) && (denials.get(r) || 0) < MAX_DENIALS_PER_RULE);
  if (missing.length === 0) allow();
  denyAgy(buildDenyReason(missing, partial, gatedPaths.map((fp) => basename(normPath(fp))).join(", "), "read_file"));
}

/** The first run a command holds, as `runs` of the route map defines one; null when it holds none. No file of an MCP command is read: it may lie on another machine. */
async function runOf(runs, command, cwd, remote) {
  const { runReader } = await import("./aki_shell.mjs");
  const run = runReader(runs, cwd, { remote })(command)[0];
  return run ? { label: `${runs.labels[run.kind]} (${[...run.entry].slice(0, 80).join("")})` } : null;
}

async function main() {
  if (process.env.AKI_ROUTE_GUARD === "0") allow();
  const input = JSON.parse(readFileSync(0, "utf8"));
  if (input.toolCall) {
    await handleAgy(input);
    return;
  }
  const ti = input.tool_input || {};
  const isMcp = String(input.tool_name || "").startsWith("mcp__");
  if (input.tool_name === "Read") widenRuleRead(ti);
  const map = loadMap();
  if (!map || !input.transcript_path) allow();
  const commandTool = Boolean(map.runs && new RegExp(map.runs.toolRe).test(String(input.tool_name)));
  const run = commandTool && typeof ti.command === "string" ? await runOf(map.runs, ti.command, input.cwd || process.cwd(), isMcp) : null;
  if (commandTool && !run) allow();
  const paths = run ? [] : [...new Set([ti.file_path, ti.notebook_path, ti.path, ti.source, ti.destination].filter(Boolean))];
  const gatedPaths = paths.filter((fp) => !isUngatedPath(map, fp, input.cwd, isMcp, false));
  if (!run && gatedPaths.length === 0) allow();
  const wantedSet = new Set(run ? map.runs.rules.filter((r) => existsSync(join(RULE_DIR, r))) : []);
  for (const fp of gatedPaths) {
    for (const r of routesFor(map, fp, input.cwd)) {
      if (existsSync(join(RULE_DIR, r))) wantedSet.add(r);
    }
  }
  const resident = residentRulesClaude();
  const gated = [...wantedSet].filter((r) => !resident.has(r));
  if (gated.length === 0) allow();
  const { read, partial, denials, askDue, unreadable } = scanTranscript(transcriptFor(input), gated, input.cwd);
  if (unreadable) allow();
  const missing = gated.filter((r) => !read.has(r) && (run || (denials.get(r) || 0) < MAX_DENIALS_PER_RULE));
  if (missing.length === 0 && !askDue) allow();
  deny(missing, partial, run ? run.label : gatedPaths.map((fp) => basename(normPath(fp))).join(", "), run && { denials }, askDue);
}

try {
  await main();
} catch {
  allow();
}
