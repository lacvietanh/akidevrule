#!/usr/bin/env node
// akidevrule installer — cross-platform SSOT (pure Node). See docs/arch/rule-delivery-architecture.md.
import {
  existsSync,
  statSync,
  lstatSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  rmSync,
  rmdirSync,
  renameSync,
  realpathSync,
} from "node:fs";
import { homedir } from "node:os";
import { join, dirname, basename, extname, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import readline from "node:readline";
import {
  STATE_MISSING,
  STATE_CURRENT,
  STATE_UPDATE,
  STATE_AHEAD,
  STATE_UNKNOWN,
  classifyState,
  cmpSemver,
  fetchRemoteChangelog,
  localInstallPresent,
  parseChangelogVersion,
} from "./claude/hooks/aki_version_check.mjs";
import { applyHarnessPreAllow, claudeAllowRules, listSkillScripts, ownershipTest, replaceOwned, scriptInvocations } from "./lib/permissions.mjs";

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const HOME = homedir();
const INSTALL_ROOT = join(HOME, ".aki", "akidevrule");

const LEGACY_INSTALL_ROOT = join(HOME, ".aki", "claudedoc");
const PRIMARY_CLAUDE_DIR = join(HOME, ".claude");
const GEMINI_DIR = join(HOME, ".gemini");
const GEMINI_RULES_DIR = join(GEMINI_DIR, "config", "rules");
const GEMINI_SKILLS_DIR = join(GEMINI_DIR, "config", "skills");
const GEMINI_AGENTS_DIR = join(GEMINI_DIR, "config", "agents");
const GEMINI_HOOKS_DIR = join(GEMINI_DIR, "config", "hooks");
const GEMINI_HOOKS_JSON = join(GEMINI_DIR, "config", "hooks.json");

const CODEX_SKILLS_DIR = join(HOME, ".agents", "skills");
const CODEX_HOME = process.env.CODEX_HOME?.trim() ? expandTilde(process.env.CODEX_HOME.trim()) : join(HOME, ".codex");
const OPENCODE_DIR = join(process.env.XDG_CONFIG_HOME?.trim() ? expandTilde(process.env.XDG_CONFIG_HOME.trim()) : join(HOME, ".config"), "opencode");
const KIRO_SKILLS_DIR = join(HOME, ".kiro", "skills");
const GROK_SKILLS_DIR = join(HOME, ".grok", "skills");
const WORKBUDDY_SKILLS_DIR = join(HOME, ".workbuddy-ai", "skills");
const SKILLS_SRC = join(REPO_ROOT, "skills");
const REPO_URL = "https://github.com/lacvietanh/akidevrule";
const FROM_SOURCE = isFile(join(REPO_ROOT, "CLAUDE.md")); // the npm package carries no root CLAUDE.md
const INSTALL_COMMAND = FROM_SOURCE ? "node install.mjs" : "npx @akinet/akidevrule@latest";

const OLD_SKILLS = ["akidoc-rules", "akidoc-flow-audit", "akidoc-techbiz-optimizer", "akiadvise"];

const IS_WIN = process.platform === "win32";

if (Number(process.versions.node.split(".")[0]) < 18) {
  console.error("akidevrule requires Node.js 18 or later.");
  process.exit(1);
}

function expandTilde(p) {
  if (!p) return "";
  if (p === "~") return HOME;
  if (p.startsWith("~" + sep) || p.startsWith("~/")) {
    return join(HOME, p.slice(2));
  }
  return p;
}

function toTildePath(p) {
  if (!p) return "";
  if (p === HOME) return "~";
  if (p.startsWith(HOME + sep) || p.startsWith(HOME + "/")) {
    return "~" + p.slice(HOME.length).replace(/\\/g, "/");
  }
  return p.replace(/\\/g, "/");
}

function getClaudeDirs(argv = []) {
  const dirs = new Set();
  dirs.add(PRIMARY_CLAUDE_DIR);

  // 1. Explicit CLI arguments: --claude-dir <path> or --claude-dir=<path>
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--claude-dir" && argv[i + 1]) {
      const p = expandTilde(argv[i + 1].trim());
      dirs.add(isAbsolute(p) ? p : join(HOME, p));
    } else if (arg.startsWith("--claude-dir=")) {
      const p = expandTilde(arg.slice("--claude-dir=".length).trim());
      dirs.add(isAbsolute(p) ? p : join(HOME, p));
    }
  }

  // 2. Environment variable: CLAUDE_CONFIG_DIR
  if (process.env.CLAUDE_CONFIG_DIR) {
    const p = expandTilde(process.env.CLAUDE_CONFIG_DIR.trim());
    if (p) dirs.add(isAbsolute(p) ? p : join(HOME, p));
  }

  // 3. Auto-discover all ~/.claude* directories in HOME
  try {
    for (const name of listDir(HOME)) {
      if (!name.startsWith(".claude")) continue;
      const full = join(HOME, name);
      if (!isDir(full)) continue;
      if (name.includes("backup") || name.endsWith(".bak")) continue;
      dirs.add(full);
    }
  } catch {
    /* ignore */
  }

  // 4. Deduplicate symlinks resolving to the same real directory
  const canonicalMap = new Map();
  for (const d of dirs) {
    let canonical = d;
    try {
      canonical = realpathSync(d);
    } catch {
      /* directory might not exist yet */
    }
    if (!canonicalMap.has(canonical)) {
      canonicalMap.set(canonical, d);
    } else if (d === canonical) {
      canonicalMap.set(canonical, d);
    }
  }

  return Array.from(canonicalMap.values()).sort();
}

function pad2(n) {
  return String(n).padStart(2, "0");
}
function stampNow(d = new Date()) {
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`;
}
function dateTimeNow(d = new Date()) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}
const STAMP = stampNow();

// ---------------------------------------------------------------------------
// fs helpers
// ---------------------------------------------------------------------------

function isDir(p) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}
function isFile(p) {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}
function isSymlink(p) {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}
function listDir(p) {
  try {
    return readdirSync(p);
  } catch {
    return [];
  }
}
function rmrf(p) {
  rmSync(p, { recursive: true, force: true });
}
function copyTree(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src)) {
    const s = join(src, name);
    const d = join(dest, name);
    if (isDir(s)) copyTree(s, d);
    else copyFileSync(s, d);
  }
}

// ---------------------------------------------------------------------------
// ANSI color helpers
// ---------------------------------------------------------------------------

function ansiSupported() {
  if (!process.stdout.isTTY) return false;
  if (IS_WIN) return process.env.TERM != null || process.env.WT_SESSION != null;
  return true;
}
const USE_COLOR = ansiSupported();
function c(code, text) {
  return USE_COLOR ? `\x1b[${code}m${text}\x1b[0m` : text;
}
const cyanBold = (t) => c("1;36", t);
const greenBold = (t) => c("1;32", t);
const yellowBold = (t) => c("1;33", t);
const redBold = (t) => c("1;31", t);
const blueBold = (t) => c("1;34", t);

// ---------------------------------------------------------------------------
// Backup / prune
// ---------------------------------------------------------------------------

// Run-only backups drop on success and stay on failure; { keep: true } marks user-content backups that survive dropRunBackups() and pruneBackups().
const runBackups = new Set();
const KEPT_SUFFIX = "-kept";

function uniqueBackupPath(path, keep = false) {
  const tag = keep ? `${STAMP}${KEPT_SUFFIX}` : STAMP;
  const base = join(dirname(path), `${basename(path)}.akidevrule-backup-${tag}`);
  if (!existsSync(base)) return base;
  for (let i = 1; ; i++) {
    const candidate = `${base}-${i}`;
    if (!existsSync(candidate)) return candidate;
  }
}

function backup(path, { keep = false } = {}) {
  if (!existsSync(path)) return null;
  const dest = uniqueBackupPath(path, keep);
  if (isDir(path)) copyTree(path, dest);
  else copyFileSync(path, dest);
  if (!keep) runBackups.add(dest);
  return dest;
}

function dropRunBackups() {
  for (const dest of runBackups) rmrf(dest);
  runBackups.clear();
}

function pruneBackups(base, keep = 1) {
  const parent = dirname(base);
  const prefix = `${basename(base)}.akidevrule-backup-`;
  const candidates = listDir(parent)
    .filter((n) => n.startsWith(prefix) && !n.includes(KEPT_SUFFIX))
    .map((n) => join(parent, n))
    .filter((p) => !runBackups.has(p))
    .sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs);
  for (const old of candidates.slice(0, -keep)) {
    console.log(`  🗑️  Removing old backup: ${basename(old)}`);
    rmrf(old);
  }
}

// ---------------------------------------------------------------------------
// Directory sync (rsync -a --delete, scoped to Aki-owned names)
// ---------------------------------------------------------------------------

function isBuildArtifact(name) {
  const ext = extname(name);
  return name === "__pycache__" || ext === ".pyc" || ext === ".pyo" || name === ".DS_Store";
}

function syncDirDelete(src, dest) {
  if (isSymlink(dest)) {
    console.log(`  ⚠️  ${dest} is a symlink — left as is: the installer mirrors with delete and never follows a link out of its own folders`);
    return;
  }
  mkdirSync(dest, { recursive: true });
  const srcNames = new Set(listDir(src).filter((n) => !isBuildArtifact(n)));

  // Remove anything in dest not in src (also prunes artifacts from earlier installs).
  for (const child of listDir(dest)) {
    if (!srcNames.has(child)) rmrf(join(dest, child));
  }

  // Copy everything from src to dest.
  for (const child of listDir(src)) {
    if (isBuildArtifact(child)) continue;
    const s = join(src, child);
    const d = join(dest, child);
    if (isDir(s)) syncDirDelete(s, d);
    else copyFileSync(s, d);
  }
}

function syncAkiSkills(destRoot) {
  mkdirSync(destRoot, { recursive: true });
  const skillsSrc = join(REPO_ROOT, "skills");
  if (!isDir(skillsSrc)) return;
  for (const name of listDir(skillsSrc).sort()) {
    const skillDir = join(skillsSrc, name);
    if (!isDir(skillDir)) continue;
    syncDirDelete(skillDir, join(destRoot, name));
  }
  for (const oldSkill of OLD_SKILLS) {
    const oldPath = join(destRoot, oldSkill);
    if (existsSync(oldPath)) rmrf(oldPath);
  }
}

function syncAkiAgents(destClaudeDir) {
  const agentsSrc = join(REPO_ROOT, "claude", "agents");
  if (!isDir(agentsSrc)) return;
  const dest = join(destClaudeDir, "agents");
  mkdirSync(dest, { recursive: true });
  for (const name of listDir(agentsSrc).sort()) {
    if (name.endsWith(".md")) copyFileSync(join(agentsSrc, name), join(dest, name));
  }
}

// ---------------------------------------------------------------------------
// Text file writing (always LF, never CRLF)
// ---------------------------------------------------------------------------

function writeTextLf(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, Buffer.from(content, "utf-8"));
}

// ---------------------------------------------------------------------------
// Instruction files (CLAUDE.md, GEMINI.md) — whole files a user also writes in, so what an install wrote there is on record
// ---------------------------------------------------------------------------

const WRITTEN_RECORD = join(INSTALL_ROOT, ".written.json"); // { real path: sha256 of the text the last install wrote there }
const textHash = (text) => createHash("sha256").update(text).digest("hex");

function writtenRecord() {
  try {
    return JSON.parse(readFileSync(WRITTEN_RECORD, "utf-8")) ?? {};
  } catch {
    return {};
  }
}

// True unless the file is exactly what the last install wrote: the user's own, edited since, or from a release that kept no record.
function mayHoldUserText(path) {
  const text = isFile(path) ? readFileSync(path, "utf-8") : "";
  return text.trim() !== "" && writtenRecord()[realpathSync(path)] !== textHash(text);
}

function replaceInstructionFile(path, content, ownLinesPath) {
  const kept = mayHoldUserText(path) ? backup(path, { keep: true }) : null;
  writeTextLf(path, content);
  writeTextLf(WRITTEN_RECORD, JSON.stringify({ ...writtenRecord(), [realpathSync(path)]: textHash(content) }, null, 2) + "\n");
  if (!kept) return;
  console.log(`  ⚠️  ${toTildePath(path)} was not the text an install is on record as having written; it was replaced and is kept in ${toTildePath(kept)}.`);
  console.log(`      Move the lines of yours you still need into ${toTildePath(ownLinesPath)}, which no install touches, then delete that copy.`);
}

function replacementText(path) {
  if (!isFile(path)) return `will ${greenBold("CREATE")}`;
  return mayHoldUserText(path) ? `will ${yellowBold("REPLACE")} text that no install is on record as having written (a copy is kept beside it, *.akidevrule-backup-*${KEPT_SUFFIX})` : `will ${yellowBold("OVERWRITE")} the text the last install wrote`;
}

// ---------------------------------------------------------------------------
// Git helpers
// ---------------------------------------------------------------------------

function git(repo, args) {
  if (!existsSync(join(repo, ".git"))) return ""; // an npx copy inside another project's tree would answer with that project's commit
  try {
    const r = spawnSync("git", ["-C", repo, ...args], { encoding: "utf-8", timeout: 5000 });
    if (r.status === 0) return r.stdout.trim();
    return "";
  } catch {
    return "";
  }
}
function gitShortHash(repo) {
  return git(repo, ["rev-parse", "--short", "HEAD"]);
}
function gitTreeClean(repo) {
  try {
    const r = spawnSync("git", ["-C", repo, "status", "--porcelain"], {
      encoding: "utf-8",
      timeout: 5000,
    });
    return r.status === 0 && r.stdout.trim() === "";
  } catch {
    return false;
  }
}
function installedCommit() {
  try {
    for (const line of readFileSync(join(INSTALL_ROOT, ".version"), "utf-8").split("\n")) {
      if (line.startsWith("commit=")) return line.slice("commit=".length).trim();
    }
  } catch {
    /* ignore */
  }
  return "";
}
function gitBranch(repo) {
  return git(repo, ["rev-parse", "--abbrev-ref", "HEAD"]);
}

// ---------------------------------------------------------------------------
// Antigravity rule map
// ---------------------------------------------------------------------------

const ROUTER_SRC = join(SKILLS_SRC, "akirule", "SKILL.md");

function routerRoutes() {
  const table = readFileSync(ROUTER_SRC, "utf-8").matchAll(/^\| `((?:RULE|METHOD)-[^`]+\.md)` · `([\w-]+)` \| ([^|]+) \| ([^|]+) \|/gm);
  return new Map([...table].map(([, file, topic, clause, signals]) => [file, { topic, clause: clause.trim(), signals: signals.trim() }]));
}

const AG_RULE_MAP = [
  ["RULE-agent-behavior.md", "always_on", []],
  ["RULE-coding.md", "model_decision", []],
  ["RULE-pattern-core.md", "model_decision", []],
  ["RULE-test.md", "model_decision", []],
  ["RULE-docs.md", "model_decision", []],
  ["RULE-content-write.md", "model_decision", []],
  ["RULE-stack-akiNuxtCf.md", "glob", ["**/*.vue", "nuxt.config.*", "wrangler.toml", "app/**", "server/**", "composables/**", "middleware/**", "plugins/**", "layouts/**"]],
  ["RULE-stack-tauri.md", "glob", ["src-tauri/**", "**/*.rs", "tauri.conf.json"]],
  ["RULE-ui-pattern.md", "model_decision", []],
  ["RULE-seo.md", "model_decision", []],
  ["RULE-release.md", "model_decision", []],
  ["RULE-db-design.md", "model_decision", []],
  ["RULE-biz.md", "model_decision", []],
  ["METHOD-audit-flow.md", "model_decision", []],
  ["METHOD-audit-zero-trust.md", "model_decision", []],
  ["METHOD-deep-think.md", "model_decision", []],
  ["METHOD-ux-psych.md", "model_decision", []],
  ["METHOD-proportionality.md", "model_decision", []],
  ["METHOD-audit-subtraction.md", "model_decision", []],
  ["METHOD-audit-frozen-reference.md", "model_decision", []],
];

function agDestName(ruleFile) {
  let stem = ruleFile.replace(/^(RULE|METHOD)-/, "");
  stem = stem.replace(/\.md$/, "");
  return `akirule-${stem.toLowerCase()}.md`;
}

function agRuleDescription(ruleFile, routes) {
  if (!routes.has(ruleFile)) throw new Error(`akirule has no route for ${ruleFile}`);
  const { topic, clause, signals } = routes.get(ruleFile);
  // agy denies view_file on ~/.gemini/config/rules/ (hardcoded protection boundary, measured 2026-09-26), so the description names the readable copy.
  return `Topic: ${topic}. Load when the task ${clause}. Signals (evidence of the domain, never a literal gate): ${signals}. view_file / read_file ~/.aki/akidevrule/${ruleFile} (this rules directory itself is not readable).`;
}

const AG_RULE_BYTE_CAP = 24000;

// The one marker every generated Antigravity file carries; a file without it is the user's own.
const GENERATED_PREFIX = "<!-- Generated by akidevrule from ";
const generatedLine = (source) => `${GENERATED_PREFIX}${source}. Do not edit here. -->`;

// Pure render & validation run in preflight before Step 1 mutates disk: always_on and glob rules throw above 24,000 B; model_decision rules warn non-fatally.
function prepareAgRules() {
  const routes = routerRoutes();
  const mapped = new Set(AG_RULE_MAP.map(([f]) => f));
  const unmapped = listDir(join(REPO_ROOT, "payload")).filter((n) => /^(RULE|METHOD)-.*\.md$/.test(n) && !mapped.has(n));
  if (unmapped.length) throw new Error(`AG_RULE_MAP has no entry for: ${unmapped.join(", ")}`);

  const oversized = [];
  const rendered = AG_RULE_MAP.map(([ruleFile, trigger, globs]) => {
    const lines = ["---", `trigger: ${trigger}`];
    if (globs.length) lines.push(`globs: ${JSON.stringify(globs.join(", "))}`);
    if (trigger !== "always_on") lines.push(`description: ${JSON.stringify(agRuleDescription(ruleFile, routes))}`);
    lines.push("---", "", generatedLine(`payload/${ruleFile}`), "");
    const srcPath = join(REPO_ROOT, "payload", ruleFile);
    if (!isFile(srcPath)) throw new Error(`AG_RULE_MAP points to missing payload file: ${ruleFile}`);
    // model_decision rules are pointer-only: agy delivers only description and the model reads the canonical copy under ~/.aki/akidevrule/ (docs/plan/done/agy-rule-loader-epistemic-floor.md Phase B).
    lines.push(trigger === "model_decision" ? `Read \`~/.aki/akidevrule/${ruleFile}\` in full before acting on this domain.\n` : readFileSync(srcPath, "utf-8"));
    const content = lines.join("\n");
    const bytes = Buffer.byteLength(content, "utf8");
    if ((trigger === "always_on" || trigger === "glob") && bytes > AG_RULE_BYTE_CAP) {
      throw new Error(`AG ${trigger} rule ${ruleFile} is ${bytes} bytes (exceeds ${AG_RULE_BYTE_CAP}-byte hard cap)`);
    }
    if (trigger === "model_decision" && bytes > AG_RULE_BYTE_CAP) {
      oversized.push({ file: ruleFile, trigger, bytes });
    }
    return [join(GEMINI_RULES_DIR, agDestName(ruleFile)), content];
  });

  return { rendered, oversized };
}

function installAgRules(plan = prepareAgRules()) {
  mkdirSync(GEMINI_RULES_DIR, { recursive: true });
  for (const name of listDir(GEMINI_RULES_DIR)) {
    if (name.startsWith("akirule-") && name.endsWith(".md")) rmrf(join(GEMINI_RULES_DIR, name));
  }
  for (const [dest, content] of plan.rendered) writeTextLf(dest, content);
  return plan.rendered.length;
}

// The only place agy tool names are written. Each is proven by an agy subagent run; Edit, Write and Bash have no proven name, and a wrong one can hang an agy subagent.
const AG_TOOL_MAP = new Map([
  ["Read", ["view_file"]],
  ["Grep", ["grep_search"]],
  ["Glob", ["find_by_name", "list_dir"]],
]);

function splitFrontmatter(text, file) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file} has no frontmatter`);
  const fields = Object.fromEntries(match[1].split("\n").map((line) => line.match(/^([\w-]+):[ \t]*(.*)$/)).filter(Boolean).map(([, key, value]) => [key, value]));
  return { fields, body: match[2] };
}

// A definition whose tools are all mapped is rendered; any other is reported with its unmapped tools.
function renderAgAgents() {
  const agentsSrc = join(REPO_ROOT, "claude", "agents");
  const rendered = [];
  const skipped = [];
  for (const file of listDir(agentsSrc).filter((n) => n.endsWith(".md")).sort()) {
    const { fields, body } = splitFrontmatter(readFileSync(join(agentsSrc, file), "utf-8").replace(/\r\n/g, "\n"), file);
    const name = (fields.name || "").trim();
    if (!name) throw new Error(`${file} has no name`);
    const rawDesc = (fields.description || "").trim();
    if (!rawDesc) throw new Error(`${file} has no description`);
    let desc = rawDesc;
    if (rawDesc.startsWith('"') && rawDesc.endsWith('"')) {
      try {
        desc = JSON.parse(rawDesc);
      } catch {
        /* keep literal */
      }
    }
    // No tools: line means all tools in Claude Code, which has no agy equivalent.
    const claudeTools = fields.tools === undefined ? null : fields.tools.split(",").map((t) => t.trim()).filter(Boolean);
    const unmapped = claudeTools === null ? ["all tools"] : claudeTools.filter((t) => !AG_TOOL_MAP.has(t));
    if (unmapped.length) {
      skipped.push({ name, unmapped });
      continue;
    }
    const agTools = [...AG_TOOL_MAP].filter(([tool]) => claudeTools.includes(tool)).flatMap(([, names]) => names);
    const toolsLines = agTools.length ? ["tools:", ...agTools.map((t) => `  - ${t}`)] : ["tools: []"];
    const model = (fields.model || "").trim() === "haiku" ? "flash" : "inherit";
    const content = ["---", `name: ${name}`, `description: ${JSON.stringify(desc)}`, ...toolsLines, "subagent: true", "mainAgent: true", `model: ${model}`, "---", generatedLine(`claude/agents/${file}`), body].join("\n");
    rendered.push({ name, content });
  }
  return { rendered, skipped };
}

function unrenderedText(skipped) {
  return skipped.map(({ name, unmapped }) => `${name} (${unmapped.join(", ")})`).join(", ");
}

const agAgentDest = (name) => join(GEMINI_AGENTS_DIR, name, "agent.md");
const isHandMadeAgent = (dest) => isFile(dest) && !readFileSync(dest, "utf-8").includes(GENERATED_PREFIX);

// File by file: any other folder under agents/ is the user's and stays untouched; a same-name file without the marker is the user's own and its backup is kept.
function syncAgAgents(plan = renderAgAgents()) {
  const replaced = [];
  for (const { name, content } of plan.rendered) {
    const dest = agAgentDest(name);
    if (isFile(dest) && readFileSync(dest, "utf-8") === content) continue;
    const handMade = isHandMadeAgent(dest);
    const kept = backup(dest, { keep: handMade });
    if (handMade && kept) replaced.push({ name, backup: kept });
    writeTextLf(dest, content);
  }
  const pruned = [];
  for (const { name } of plan.skipped) {
    const dest = agAgentDest(name);
    if (isFile(dest) && readFileSync(dest, "utf-8").includes(GENERATED_PREFIX)) {
      rmSync(dest, { force: true });
      const dir = dirname(dest);
      if (listDir(dir).length === 0) rmdirSync(dir);
      pruned.push(name);
    }
  }
  return { rendered: plan.rendered.map((a) => a.name), skipped: plan.skipped, replaced, pruned };
}

const replacedAgentText = ({ name, backup: kept }) => `replaced your own ${name} agent file, the previous one is kept at ${kept}`;

// Deploy the two Antigravity hooks and the reader they import, and merge only their own two top-level keys into ~/.gemini/config/hooks.json (foreign keys untouched).
function syncAgHooks() {
  mkdirSync(GEMINI_HOOKS_DIR, { recursive: true });
  for (const name of ["aki-route-guard.mjs", "aki-ask.mjs", "aki_shell.mjs"]) {
    const dest = join(GEMINI_HOOKS_DIR, name);
    const srcText = readFileSync(join(REPO_ROOT, "claude", "hooks", name), "utf-8");
    if (!isFile(dest) || readFileSync(dest, "utf-8") !== srcText) writeTextLf(dest, srcText);
  }
  const existing = isFile(GEMINI_HOOKS_JSON) ? readFileSync(GEMINI_HOOKS_JSON, "utf-8") : null;
  const data = existing ? JSON.parse(existing) : {};
  const preToolUse = (name, matchers) => ({
    PreToolUse: matchers.map((matcher) => ({
      matcher,
      hooks: [{ type: "command", command: `node "${join(GEMINI_HOOKS_DIR, name)}"`, timeout: 10 }],
    })),
  });
  // No matcher for MCP command tools: Antigravity's run_command is the one command call both hooks read.
  data["aki-route-guard"] = preToolUse("aki-route-guard.mjs", [
    "^(?:edit_file|write_file|write_to_file|replace_file_content|multi_replace_file_content|delete_file|move_file|notebook_edit)$",
    "^mcp__.+__(?:edit_file|write_file|move_file)$",
    "^(?:read_file|view_file)$",
    "^run_command$",
  ]);
  data["aki-ask"] = preToolUse("aki-ask.mjs", ["^run_command$"]);
  const next = JSON.stringify(data, null, 2) + "\n";
  if (existing !== next) {
    if (existing !== null) {
      backup(GEMINI_HOOKS_JSON);
      pruneBackups(GEMINI_HOOKS_JSON, 1);
    }
    writeTextLf(GEMINI_HOOKS_JSON, next);
  }
}

// ---------------------------------------------------------------------------
// Codex global instructions — behavior floor + router as a managed block in $CODEX_HOME/AGENTS.md
// (docs/research/codex-instruction-delivery.md: Codex hard-loads that file; it expands no imports and reads no Claude global file)
// ---------------------------------------------------------------------------

const CODEX_BLOCK_START = "<!-- >>> akidevrule managed: behavior floor + router, regenerated on every install — edit the source repo, never this block -->";
const CODEX_BLOCK_END = "<!-- <<< akidevrule managed -->";
const CODEX_DOC_BUDGET = 131072; // Codex stops adding instruction files once global + project files reach project_doc_max_bytes (32 KiB by default); the managed block alone is larger
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const TOML_KEY = String.raw`(?:[\w-]+|"(?:[^"\\\n]|\\.)*"|'[^'\n]*')`; // a bare or quoted key part: a quoted one may hold any character, as in [projects."/work/app"]
const TOML_HEADER = new RegExp(String.raw`^[ \t]*\[\[?[ \t]*${TOML_KEY}(?:[ \t]*\.[ \t]*${TOML_KEY})*[ \t]*\]\]?[ \t]*(#.*)?$`, "m"); // a whole-line [table] or [[array]] header; a nested-array line of a multi-line value ends in a comma
const CODEX_BUDGET_LINE = /^project_doc_max_bytes = \d+ # akidevrule: .*\r?\n?/gm;

const TOML_TOKEN = /#[^\n]*|"""(?:\\[^]|[^\\])*?"""|'''[^]*?'''|"(?:[^"\\\n]|\\.)*"|'[^'\n]*'/g;

// The same text with the content of its multi-line strings blanked out, every offset kept: a line in there is neither a header nor a key.
const maskTomlStrings = (text) => text.replace(TOML_TOKEN, (token) => (/^("""|''')/.test(token) ? token.replace(/[^\n]/g, " ") : token));

// Offset of the first table header, or the end of the text when there is none.
function tomlTopEnd(text) {
  const header = maskTomlStrings(text).search(TOML_HEADER);
  return header === -1 ? text.length : header;
}

function codexInstructionBlock() {
  const preamble =
    "# akidevrule on Codex\n\n" +
    "This block is the resident rule context for Codex: the behavior floor (`RULE-agent-behavior.md`) and the rule router (`skills/akirule/SKILL.md`), both installed under `~/.aki/akidevrule/`. Codex has no route gate: the Read of a routed rule file is your own mandatory step before the first edit of that artifact type. Do not invoke the `akirule` skill as well — the routing below is already loaded.";
  const floor = readFileSync(join(REPO_ROOT, "payload", "RULE-agent-behavior.md"), "utf-8").trim();
  const router = readFileSync(ROUTER_SRC, "utf-8").trim();
  return [CODEX_BLOCK_START, preamble, floor, router, CODEX_BLOCK_END].join("\n\n") + "\n";
}

// Top-level TOML keys must precede the first table header, so the key goes there, only when absent; a copy 3.9.0 left inside a table has no effect and is removed.
function ensureCodexDocBudget(blockBytes) {
  const cfg = join(CODEX_HOME, "config.toml");
  const before = isFile(cfg) ? readFileSync(cfg, "utf-8") : "";
  const m = maskTomlStrings(before).slice(0, tomlTopEnd(before)).match(/^\s*project_doc_max_bytes\s*=\s*([\d_]+)/m);
  if (m) {
    const value = Number(m[1].replaceAll("_", ""));
    return { value, written: false, enough: value >= blockBytes };
  }
  const text = before.replace(CODEX_BUDGET_LINE, "");
  const firstTable = tomlTopEnd(text);
  const top = text.slice(0, firstTable).replace(/\s*$/, "");
  const line = `project_doc_max_bytes = ${CODEX_DOC_BUDGET} # akidevrule: the managed block in AGENTS.md plus project instructions exceed Codex's 32 KiB default\n`;
  const after = (top ? top + "\n\n" : "") + line + (firstTable === text.length ? "" : "\n" + text.slice(firstTable));
  if (before) {
    backup(cfg);
    pruneBackups(cfg);
  }
  writeTextLf(cfg, after);
  return { value: CODEX_DOC_BUDGET, written: true, enough: true };
}

function installCodexInstructions() {
  if (!isDir(CODEX_HOME)) return null;
  const file = join(CODEX_HOME, "AGENTS.md");
  const before = isFile(file) ? readFileSync(file, "utf-8") : "";
  const block = codexInstructionBlock();
  const user = before.replace(new RegExp(`\\n?${escapeRe(CODEX_BLOCK_START)}[\\s\\S]*?${escapeRe(CODEX_BLOCK_END)}\\n?`), "\n").trim();
  const after = (user ? user + "\n\n" : "") + block;
  const changed = after !== before;
  if (changed) {
    backup(file);
    pruneBackups(file);
    writeTextLf(file, after);
  }
  const override = join(CODEX_HOME, "AGENTS.override.md");
  const shadowed = isFile(override) && readFileSync(override, "utf-8").trim() !== "";
  const bytes = Buffer.byteLength(block, "utf-8");
  return { file, bytes, changed, shadowed, budget: ensureCodexDocBudget(bytes) };
}

// ---------------------------------------------------------------------------
// rtk — optional output compressor on Claude Code's Bash tool; opt-in accuracy-first config (README § Optional: rtk, docs/plan/done/rtk-accuracy-first.md)
// ---------------------------------------------------------------------------

const RTK_OPT_OUT = "# akidevrule: rtk off";
const RTK_MANAGED_MARK = "# akidevrule: accuracy-first rtk";
const RTK_EXCLUDE = [
  ["ls", "tree", "find", "grep", "rg", "ast-grep", "wc", "diff"],
  ["cat", "head", "tail"],
  ["jq", "stat", "du", "df", "ps", "ssh", "rsync", "curl", "wget"],
  ["gh", "glab", "psql", "aws", "kubectl", "oc", "docker"],
  ["^git(\\s+-[Cc]\\s+\\S+)*\\s+(diff|log|show|stash|branch)\\b"],
];
const RTK_EVIDENCE_FAMILIES = "ls, grep, find, git diff/log/show, jq";
const RTK_NOISE_FAMILIES = "git status, package installs and build logs";

// TOML basic strings take JSON's escapes for backslash and quote, so JSON.stringify renders each entry.
function rtkExcludeLines() {
  return RTK_EXCLUDE.map((group) => `  ${group.map((s) => JSON.stringify(s)).join(", ")},`).join("\n");
}

function rtkHooksTable() {
  return `${RTK_MANAGED_MARK} — commands whose output is evidence run unfiltered (akidevrule README § Optional: rtk)\n[hooks]\nexclude_commands = [\n${rtkExcludeLines()}\n]\n`;
}

// Fallback mirrors rtk's dirs::config_dir() layout (XDG, Application Support, RoamingAppData) when `rtk config` prints no path.
function rtkDetect() {
  let r;
  try {
    r = spawnSync("rtk", ["config"], { encoding: "utf-8", timeout: 5000, shell: IS_WIN });
  } catch {
    return null;
  }
  if (r.error || r.status !== 0) return null;
  const m = (r.stdout || "").match(/^Config:\s*(.+?)\s*$/m);
  if (m) return { path: expandTilde(m[1]) };
  const base = process.platform === "darwin" ? join(HOME, "Library", "Application Support") : IS_WIN ? process.env.APPDATA || join(HOME, "AppData", "Roaming") : process.env.XDG_CONFIG_HOME || join(HOME, ".config");
  return { path: join(base, "rtk", "config.toml") };
}

// The [name] table's body: from its header to the next table header. null when absent.
function tomlTable(text, name) {
  const header = new RegExp(`^[ \\t]*\\[${escapeRe(name)}\\][ \\t]*(#.*)?$`, "m");
  const h = text.search(header);
  if (h === -1) return null;
  const nl = text.indexOf("\n", h);
  const bodyStart = nl === -1 ? text.length : nl + 1;
  const rest = text.slice(bodyStart);
  const end = bodyStart + tomlTopEnd(rest);
  return { start: h, bodyStart, end, body: text.slice(bodyStart, end) };
}

// String entries of the array that follows `key =`, read until the unquoted `]` (a quoted entry may itself contain one).
function tomlStringArray(body, key) {
  const k = body.match(new RegExp(`^[ \\t]*${escapeRe(key)}[ \\t]*=[ \\t]*\\[`, "m"));
  if (!k) return null;
  const out = [];
  let i = k.index + k[0].length;
  while (i < body.length) {
    const ch = body[i];
    if (ch === "]") break;
    if (ch === '"' || ch === "'") {
      const close = ch === '"' ? /(?:[^"\\]|\\.)*"/y : /[^']*'/y;
      close.lastIndex = i + 1;
      const m = close.exec(body);
      if (!m) break;
      const raw = m[0].slice(0, -1);
      out.push(ch === '"' ? JSON.parse(`"${raw}"`) : raw);
      i = close.lastIndex;
      continue;
    }
    if (ch === "#") i = body.indexOf("\n", i) === -1 ? body.length : body.indexOf("\n", i);
    else i++;
  }
  return out;
}

// Read-only classification: the state the file is already in, or null when a write would be needed (no file, no [hooks], [hooks] without exclude_commands).
function rtkReadState(cfg) {
  const text = isFile(cfg) ? readFileSync(cfg, "utf-8") : "";
  if (text.includes(RTK_OPT_OUT)) return { path: cfg, state: "opt-out" };
  const hooks = tomlTable(text, "hooks");
  const have = hooks && tomlStringArray(hooks.body, "exclude_commands");
  if (!have) return null;
  const missing = RTK_EXCLUDE.flat().filter((s) => !have.includes(s));
  return { path: cfg, state: missing.length ? "kept" : "unchanged", missing };
}

// Smallest safe change: no file → write; no [hooks] → append the table; [hooks] without exclude_commands → insert the key; anything else is rtkReadState's answer.
function rtkConfigure(cfg) {
  const known = rtkReadState(cfg);
  if (known) return known;
  const text = isFile(cfg) ? readFileSync(cfg, "utf-8") : "";
  const write = (after) => {
    if (text) {
      backup(cfg);
      pruneBackups(cfg);
    }
    writeTextLf(cfg, after);
  };
  const hooks = tomlTable(text, "hooks");
  if (!hooks) {
    write((text ? text.replace(/\s*$/, "") + "\n\n" : "") + rtkHooksTable());
    return { path: cfg, state: text ? "appended" : "written" };
  }
  const prefix = text.slice(0, hooks.bodyStart);
  const sep = prefix && !prefix.endsWith("\n") ? "\n" : "";
  write(prefix + sep + `exclude_commands = [ ${RTK_MANAGED_MARK}\n${rtkExcludeLines()}\n]\n` + text.slice(hooks.bodyStart));
  return { path: cfg, state: "appended" };
}

function rtkPrompt(cfg) {
  console.log(`\n🔎 ${yellowBold("rtk found")} — an output compressor that hooks into Claude Code's Bash tool.`);
  console.log(`   Its built-in filters save tokens by dropping lines — also from ${RTK_EVIDENCE_FAMILIES}, whose output an agent reads as evidence (a count, a quote, a "not found").`);
  console.log(`   ${greenBold("y")} → write an accuracy-first rtk config at ${toTildePath(cfg)}: those commands run unfiltered; ${RTK_NOISE_FAMILIES} stay compressed. Existing file backed up; opt out later with a "${RTK_OPT_OUT}" line.`);
  console.log(`   ${greenBold("N")} → leave rtk as it is (default). Details: README § Optional: rtk`);
}

function printRtkSummary(rtk) {
  console.log();
  console.log(cyanBold("rtk (optional output compressor):"));
  if (!rtk) {
    console.log(`  ℹ️  rtk not found — nothing to configure. If you install it later, \`${INSTALL_COMMAND} --rtk\` runs evidence commands unfiltered (README § Optional: rtk)`);
    return;
  }
  const p = toTildePath(rtk.path);
  switch (rtk.state) {
    case "declined":
      console.log(`  ⚠️  rtk found, left as is — its default filters drop evidence lines from ${RTK_EVIDENCE_FAMILIES}. To run those unfiltered: \`${INSTALL_COMMAND} --rtk\` (README § Optional: rtk)`);
      break;
    case "written":
    case "appended":
      console.log(`  ✅ accuracy-first config ${rtk.state === "written" ? "written" : "added"}: ${p} — ${RTK_EVIDENCE_FAMILIES} … unfiltered; ${RTK_NOISE_FAMILIES} still compressed`);
      break;
    case "unchanged":
      console.log(`  ✅ accuracy-first config already in place: ${p}`);
      break;
    case "kept":
      console.log(`  ⚠️  ${p} has its own [hooks] exclude_commands — kept as yours; not in it yet: ${rtk.missing.join(", ")}`);
      break;
    case "opt-out":
      console.log(`  ℹ️  ${p} carries "${RTK_OPT_OUT}" — skipped`);
      break;
  }
}

// ---------------------------------------------------------------------------
// settings.json merge (Claude Code)
// ---------------------------------------------------------------------------

function validateJsonObject(path, label) {
  if (!isFile(path)) return;
  let data;
  try {
    data = JSON.parse(readFileSync(path, "utf-8"));
  } catch (err) {
    throw new Error(`${label} is not valid JSON, so nothing was installed: ${path} (${err.message})`);
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error(`${label} must be a JSON object, so nothing was installed: ${path}`);
  }
}

function preflightInstall(claudeDirs) {
  for (const claudeDir of claudeDirs) validateJsonObject(join(claudeDir, "settings.json"), "Claude settings");
  if (isDir(GEMINI_DIR)) {
    validateJsonObject(join(GEMINI_DIR, "config", "skills.json"), "Gemini skills config");
    validateJsonObject(GEMINI_HOOKS_JSON, "Antigravity hooks");
    validateJsonObject(join(GEMINI_DIR, "antigravity-cli", "settings.json"), "Antigravity settings");
    validateJsonObject(join(GEMINI_DIR, "settings.json"), "Antigravity settings");
  }
  const agRulesPlan = prepareAgRules();
  const agAgentsPlan = renderAgAgents();
  return { agRulesPlan, agAgentsPlan };
}

const AKI_HOOK = /aki-(?:update-check|compact-reread|route-guard|ask\.mjs)/;

// Takes out our own commands and nothing else: an entry that also runs a command of the user's stays with that command.
function withoutAkiHooks(entries) {
  return (Array.isArray(entries) ? entries : []).flatMap((entry) => {
    if (!Array.isArray(entry?.hooks)) return [entry];
    const own = entry.hooks.filter((h) => !AKI_HOOK.test(h?.command));
    if (own.length === entry.hooks.length) return [entry];
    return own.length ? [{ ...entry, hooks: own }] : [];
  });
}

const profileSkillRoots = (claudeDir) => [join(PRIMARY_CLAUDE_DIR, "skills"), join(claudeDir, "skills")];
const ownsProfileGrant = (claudeDir) => ownershipTest({ roots: profileSkillRoots(claudeDir), skillNames: akiSkillNames(), home: HOME });

function mergeSettings(settingsPath, installRoot, claudeDir) {
  const data = JSON.parse(readFileSync(settingsPath, "utf-8"));

  if (typeof data.permissions !== "object" || data.permissions === null || Array.isArray(data.permissions))
    data.permissions = {};
  const perms = data.permissions;
  if (!Array.isArray(perms.allow)) perms.allow = [];
  if (!Array.isArray(perms.additionalDirectories)) perms.additionalDirectories = [];

  const readRule = `Read(//${installRoot.replace(/^\/+/, "")}/**)`;
  const legacyRoot = join(HOME, ".aki", "claudedoc");
  const legacyReadRule = `Read(//${legacyRoot.replace(/^\/+/, "")}/**)`;
  perms.allow = perms.allow.filter((x) => x !== readRule && x !== legacyReadRule);
  perms.allow.push(readRule);

  const invocations = scriptInvocations({ roots: profileSkillRoots(claudeDir), scripts: listSkillScripts(SKILLS_SRC), home: HOME, isWin: IS_WIN });
  perms.allow = replaceOwned(perms.allow, ownsProfileGrant(claudeDir), claudeAllowRules(invocations));

  perms.additionalDirectories = perms.additionalDirectories.filter((d) => d !== legacyRoot);
  if (!perms.additionalDirectories.includes(installRoot)) perms.additionalDirectories.push(installRoot);

  if (typeof data.skillOverrides !== "object" || data.skillOverrides === null || Array.isArray(data.skillOverrides))
    data.skillOverrides = {};
  for (const old of ["akidoc-rules", "akidoc-flow-audit", "akidoc-techbiz-optimizer"])
    delete data.skillOverrides[old];
  data.skillOverrides.akirule = "on";
  if (!("akihelp" in data.skillOverrides)) data.skillOverrides.akihelp = "name-only";

  // agent.B4 by mechanism: an empty attribution string hides Claude Code's commit/PR trailer, sessionUrl=false the Claude-Session link; other keys stay the user's.
  if (typeof data.attribution !== "object" || data.attribution === null || Array.isArray(data.attribution)) data.attribution = {};
  Object.assign(data.attribution, { commit: "", pr: "", sessionUrl: false });

  if (typeof data.hooks !== "object" || data.hooks === null || Array.isArray(data.hooks)) data.hooks = {};
  const hooks = data.hooks;
  for (const event of ["SessionStart", "PreToolUse", "UserPromptSubmit", "Stop"]) hooks[event] = withoutAkiHooks(hooks[event]);

  hooks.SessionStart.push({
    matcher: "startup|resume",
    hooks: [
      {
        type: "command",
        command: `node "${join(claudeDir, "hooks", "aki-update-check.mjs")}"`,
        timeout: 8,
      },
    ],
  });
  hooks.SessionStart.push({
    matcher: "compact",
    hooks: [
      {
        type: "command",
        command: `node "${join(claudeDir, "hooks", "aki-compact-reread.mjs")}"`,
        timeout: 5,
      },
    ],
  });

  const MCP_WRITE_MATCHER = "^mcp__.+__(?:edit_file|write_file|move_file)$";
  const RUN_MATCHER = JSON.parse(readFileSync(join(REPO_ROOT, "payload", "route-map.json"), "utf8")).runs.toolRe;
  for (const matcher of ["Edit|MultiEdit|Write|NotebookEdit", MCP_WRITE_MATCHER, "Read", RUN_MATCHER]) {
    hooks.PreToolUse.push({
      matcher,
      hooks: [
        {
          type: "command",
          command: `node "${join(claudeDir, "hooks", "aki-route-guard.mjs")}"`,
          timeout: 10,
        },
      ],
    });
  }

  // All three events here. Antigravity gets the refusal alone (syncAgHooks): no field there is known to carry an answer back (docs/arch/ask-back.md § Where it does not reach).
  const askCommand = { type: "command", command: `node "${join(claudeDir, "hooks", "aki-ask.mjs")}"`, timeout: 10 };
  hooks.PreToolUse.push({ matcher: "Bash", hooks: [askCommand] });
  for (const event of ["UserPromptSubmit", "Stop"]) hooks[event].push({ hooks: [askCommand] });

  writeTextLf(settingsPath, JSON.stringify(data, null, 2) + "\n");
}

// ---------------------------------------------------------------------------
// Script pre-allow for the non-Claude harnesses (lib/permissions.mjs)
// ---------------------------------------------------------------------------

function akiSkillNames() {
  return listDir(SKILLS_SRC).filter((n) => isDir(join(SKILLS_SRC, n)));
}

function preAllowHarnessScripts(claudeDirs) {
  const ctx = {
    home: HOME,
    isWin: IS_WIN,
    scripts: listSkillScripts(SKILLS_SRC),
    akiSkillNames: akiSkillNames(),
    claudeSkillRoots: [...new Set([PRIMARY_CLAUDE_DIR, ...claudeDirs])].map((dir) => join(dir, "skills")),
    dirs: {
      gemini: GEMINI_DIR,
      geminiSkills: GEMINI_SKILLS_DIR,
      kiro: join(HOME, ".kiro"),
      kiroSkills: KIRO_SKILLS_DIR,
      codex: CODEX_HOME,
      agentsSkills: CODEX_SKILLS_DIR,
      cursor: join(HOME, ".cursor"),
      opencode: OPENCODE_DIR,
    },
  };
  const io = {
    backup(path) {
      backup(path);
      pruneBackups(path);
    },
    writeText: writeTextLf,
  };
  return applyHarnessPreAllow(ctx, io);
}

// ---------------------------------------------------------------------------
// Deploy single Claude target
// ---------------------------------------------------------------------------

// Closes both instruction files: what an install rewrites, and where an edit goes instead.
function editSourceText(deployed, ownLines) {
  const text = `${deployed} are deployed copies, **overwritten on every install**. ${ownLines}`;
  const never = "**NEVER edit the deployed copies directly** — changes are silently lost on the next install.\n";
  if (!FROM_SOURCE) return `${text} A change to a shared rule, skill or hook is made in the source repository, ${REPO_URL}; \`npx @akinet/akidevrule@latest\` installs it once it is released.\n\n${never}`;
  return (
    `${text} To change a shared rule, skill or hook:\n` +
    `1. Read \`${join(REPO_ROOT, "CLAUDE.md")}\` first — it names the files that must change together.\n` +
    `2. Edit in the source repo: \`${join(REPO_ROOT, "payload")}/\` (rules), \`${join(REPO_ROOT, "skills")}/\` (skills), \`${join(REPO_ROOT, "claude")}/\` (Claude Code assets).\n` +
    `3. Run \`node "${join(REPO_ROOT, "install.mjs")}"\` to propagate.\n\n${never}`
  );
}

function installClaudeDir(claudeDir) {
  mkdirSync(claudeDir, { recursive: true });

  // 1. Skills
  syncAkiSkills(join(claudeDir, "skills"));

  // 2. Agents
  syncAkiAgents(claudeDir);

  // 3. Hooks
  const hooksDest = join(claudeDir, "hooks");
  mkdirSync(hooksDest, { recursive: true });
  copyFileSync(join(REPO_ROOT, "claude", "hooks", "aki-update-check.mjs"), join(hooksDest, "aki-update-check.mjs"));
  copyFileSync(join(REPO_ROOT, "claude", "hooks", "aki_version_check.mjs"), join(hooksDest, "aki_version_check.mjs"));
  copyFileSync(join(REPO_ROOT, "claude", "hooks", "aki-route-guard.mjs"), join(hooksDest, "aki-route-guard.mjs"));
  copyFileSync(join(REPO_ROOT, "claude", "hooks", "aki-compact-reread.mjs"), join(hooksDest, "aki-compact-reread.mjs"));
  copyFileSync(join(REPO_ROOT, "claude", "hooks", "aki-ask.mjs"), join(hooksDest, "aki-ask.mjs"));
  copyFileSync(join(REPO_ROOT, "claude", "hooks", "aki_shell.mjs"), join(hooksDest, "aki_shell.mjs"));
  for (const legacy of ["aki-update-check.py", "aki_version_check.py"]) {
    const p = join(hooksDest, legacy);
    if (existsSync(p)) rmrf(p);
  }
  const pyCache = join(hooksDest, "__pycache__");
  if (isDir(pyCache)) {
    for (const n of readdirSync(pyCache)) if (n.startsWith("aki_version_check.")) rmrf(join(pyCache, n));
    if (readdirSync(pyCache).length === 0) rmrf(pyCache);
  }

  // 4. CLAUDE.md
  const routerImport = "@~/.claude/skills/akirule/SKILL.md";
  const template = readFileSync(join(REPO_ROOT, "claude", "CLAUDE.md"), "utf-8");
  if (!template.includes(routerImport)) throw new Error(`claude/CLAUDE.md no longer imports ${routerImport}`);
  const claudeMdSrc = template.replace(routerImport, `@${toTildePath(join(claudeDir, "skills", "akirule", "SKILL.md"))}`);
  const localMd = join(claudeDir, "CLAUDE.local.md");
  const localMdTilde = toTildePath(localMd);
  const ruleSourceBlock =
    "\n## akidevrule — edit source, not deployed copy (ABSOLUTE)\n\n" +
    editSourceText(`This file, the rule files at \`${INSTALL_ROOT}\` and the skills, agents and hooks under \`${toTildePath(claudeDir)}\``, `Lines of your own go into \`${localMdTilde}\`, which no install touches.`) +
    `\n@${localMdTilde}\n`;
  replaceInstructionFile(join(claudeDir, "CLAUDE.md"), claudeMdSrc + ruleSourceBlock, localMd);

  // 5. CLAUDE.local.md (create-only if missing)
  if (!isFile(localMd)) {
    const isPrimary = claudeDir === PRIMARY_CLAUDE_DIR;
    const templateContent = isPrimary
      ? "# Machine-local Claude instructions\n\n" +
        "This file is machine-specific and never touched by akidevrule installs.\n" +
        "Add any per-machine rules here (e.g. build constraints, IDE paths, remote flags).\n"
      : "# Machine-local Claude instructions (profile variant)\n\n" +
        "This file is machine-specific and never touched by akidevrule installs.\n" +
        "@~/.claude/CLAUDE.local.md\n\n" +
        "# Add any profile-specific instructions below:\n";
    writeTextLf(localMd, templateContent);
    console.log(`📝 Created ${localMd} (machine-local template)`);
  }

  // 6. settings.json
  const settingsPath = join(claudeDir, "settings.json");
  if (!isFile(settingsPath)) writeTextLf(settingsPath, "{}\n");
  backup(settingsPath);
  pruneBackups(settingsPath);
  mergeSettings(settingsPath, INSTALL_ROOT, claudeDir);
}

// ---------------------------------------------------------------------------
// skills.json for Antigravity
// ---------------------------------------------------------------------------

function updateSkillsJson() {
  const skillsJson = join(GEMINI_DIR, "config", "skills.json");
  mkdirSync(dirname(skillsJson), { recursive: true });
  const existing = isFile(skillsJson) ? readFileSync(skillsJson, "utf-8") : null;
  const data = existing === null ? {} : JSON.parse(existing);
  const entries = [...(Array.isArray(data.entries) ? data.entries : []), { path: join(INSTALL_ROOT, "agskills") }];
  const seen = new Set();
  data.entries = entries.flatMap((e) => {
    if (!e || typeof e !== "object" || typeof e.path !== "string") return [e];
    const path = expandTilde(e.path);
    if (seen.has(path)) return [];
    seen.add(path);
    return [{ ...e, path }];
  });
  const next = JSON.stringify(data, null, 2) + "\n";
  if (existing === next) return;
  if (existing !== null) {
    backup(skillsJson);
    pruneBackups(skillsJson);
  }
  writeTextLf(skillsJson, next);
}

// ---------------------------------------------------------------------------
// Version status (shared with the SessionStart hook)
// ---------------------------------------------------------------------------

async function getVersionStatus() {
  const present = localInstallPresent(INSTALL_ROOT);
  let localVersion = null;
  if (present) {
    try {
      localVersion = parseChangelogVersion(readFileSync(join(INSTALL_ROOT, "CHANGELOG.md"), "utf-8"));
    } catch {
      localVersion = null;
    }
  }
  const remoteText = await fetchRemoteChangelog();
  const remoteVersion = remoteText ? parseChangelogVersion(remoteText) : null;
  const state = classifyState(present, localVersion, remoteVersion);
  return { state, localVersion, remoteVersion };
}

async function printVersionCheck() {
  const { state, localVersion, remoteVersion } = await getVersionStatus();
  console.log(cyanBold("=== akidevrule version check ==="));
  let installedStr;
  if (state === STATE_MISSING) installedStr = "not installed";
  else if (localVersion === null) installedStr = "installed (no released version found -- Unreleased-only?)";
  else installedStr = localVersion;
  console.log(`Installed: ${installedStr}`);
  console.log(`Latest:    ${remoteVersion || "unknown (network/parse error)"}`);
  const labels = {
    [STATE_MISSING]: redBold("not installed"),
    [STATE_CURRENT]: greenBold("up to date"),
    [STATE_UPDATE]: yellowBold("update available"),
    [STATE_AHEAD]: cyanBold("ahead of remote"),
    [STATE_UNKNOWN]: yellowBold("unknown (network/parse error)"),
  };
  console.log(`Status:    ${labels[state]}`);
  if (state === STATE_UPDATE) console.log("Update:    npx @akinet/akidevrule@latest");
  else if (state === STATE_MISSING) console.log("Install:   npx @akinet/akidevrule@latest");
  console.log(cyanBold("================================="));
}

// ---------------------------------------------------------------------------
// inspect_status (pre-install preview)
// ---------------------------------------------------------------------------

async function inspectStatus(claudeDirs) {
  console.log(cyanBold("=== SYSTEM STATUS CHECK BEFORE INSTALL ==="));

  const head = gitShortHash(REPO_ROOT);
  const sameCheckout = !!head && installedCommit() === head && gitTreeClean(REPO_ROOT);
  if (sameCheckout)
    console.log(`✅ Already installed from this exact commit (${head}, clean tree) — reinstalling refreshes identical content.`);

  const { state, localVersion, remoteVersion } = await getVersionStatus();
  const sourceVersion = parseChangelogVersion(readFileSync(join(REPO_ROOT, "CHANGELOG.md"), "utf-8"));
  if (state === STATE_CURRENT)
    console.log(`ℹ️  Installed: ${localVersion}, the latest release; this run installs ${sourceVersion}${FROM_SOURCE ? " from this checkout, which may carry work not released yet" : ""}.`);
  else if (state === STATE_UPDATE)
    console.log(`🔔 Installed: ${localVersion}, latest release: ${remoteVersion}, this run installs: ${sourceVersion}${cmpSemver(sourceVersion, remoteVersion) < 0 ? " — for the latest, run npx @akinet/akidevrule@latest" : ""}.`);
  else if (state === STATE_MISSING)
    console.log("📦 Fresh install — akidevrule is not currently installed on this machine.");
  else if (state === STATE_UNKNOWN)
    console.log("⚠️  Could not reach the remote CHANGELOG to compare versions (network/parse error) — proceeding with local install only.");
  else if (state === STATE_AHEAD)
    console.log(`ℹ️  Local install (${localVersion || "Unreleased-only"}) is ahead of or diverged from remote (${remoteVersion}).`);

  if (isDir(INSTALL_ROOT)) console.log(`📦 Payload rules: will ${yellowBold("OVERWRITE")} ${INSTALL_ROOT}`);
  else console.log(`📦 Payload rules: will ${greenBold("CREATE")} at ${INSTALL_ROOT}`);

  console.log(`🤖 Claude config targets (${claudeDirs.length}): ${claudeDirs.map(toTildePath).join(", ")}`);
  for (const claudeDir of claudeDirs) {
    console.log(`  📝 Global CLAUDE.md (${toTildePath(claudeDir)}): ${replacementText(join(claudeDir, "CLAUDE.md"))}`);

    const oldPresent = OLD_SKILLS.filter((s) => isDir(join(claudeDir, "skills", s)));
    if (oldPresent.length) console.log(`  🗑️  Old skills in ${toTildePath(claudeDir)} will be REMOVED: ${redBold(oldPresent.join(" "))}`);
  }

  const skillsSrc = join(REPO_ROOT, "skills");
  if (isDir(skillsSrc)) {
    const skillList = listDir(skillsSrc).filter((n) => isDir(join(skillsSrc, n))).sort();
    console.log(`🔧 Skills (${skillList.length}): will sync to all Claude targets (${skillList.join(", ")})`);
  }

  const agentsSrc = join(REPO_ROOT, "claude", "agents");
  if (isDir(agentsSrc)) {
    const agentList = listDir(agentsSrc).filter((n) => n.endsWith(".md")).sort();
    console.log(`🧠 Agents (${agentList.length}): will sync to all Claude targets (${agentList.map((n) => basename(n, ".md")).join(", ")})`);
  }

  console.log("⚙️  settings: checking permissions and skill overrides across platforms...");
  for (const claudeDir of claudeDirs) {
    const settingsPath = join(claudeDir, "settings.json");
    if (isFile(settingsPath)) {
      try {
        const data = JSON.parse(readFileSync(settingsPath, "utf-8"));
        const readRule = `Read(//${INSTALL_ROOT.replace(/^\/+/, "")}/**)`;
        const allow = (data.permissions && data.permissions.allow) || [];
        const bashOk = allow.some(ownsProfileGrant(claudeDir));
        const readOk = allow.includes(readRule);
        const overrides = data.skillOverrides || {};
        const akiOk = overrides.akirule === "on";
        const attr = data.attribution || {};
        const attrOff = attr.commit === "" && attr.pr === "" && attr.sessionUrl === false;
        console.log(`  Claude (${toTildePath(claudeDir)}): Read=${readOk ? "✅" : "⚠️ missing"}, Bash=${bashOk ? "✅" : "⚠️ missing"}, akirule=${akiOk ? "✅" : "⚠️ will enable"}, attribution=${attrOff ? "✅ off" : "⚠️ will turn off"}`);
      } catch (e) {
        console.log(`  ❌ Error reading ${settingsPath}: ${e}`);
      }
    } else {
      console.log(`  ⚠️  Claude (${toTildePath(claudeDir)}): No settings.json yet. Will be CREATED.`);
    }
  }

  if (isDir(CODEX_HOME)) console.log(`🤖 Codex (${toTildePath(CODEX_HOME)}): will write the managed block in AGENTS.md (your own lines kept) and set project_doc_max_bytes in config.toml when absent`);

  if (isDir(GEMINI_DIR)) {
    console.log(`📝 Global GEMINI.md (${toTildePath(GEMINI_DIR)}): ${replacementText(join(GEMINI_DIR, "GEMINI.md"))}`);
    const { rendered, skipped } = renderAgAgents();
    console.log(`🧠 Antigravity agents (${rendered.length}): will render to ${toTildePath(GEMINI_AGENTS_DIR)} (${rendered.map((a) => a.name).join(", ")})${skipped.length ? `; not rendered, a tool has no proven agy name: ${unrenderedText(skipped)}` : ""}`);
    for (const { name } of rendered) if (isHandMadeAgent(agAgentDest(name))) console.log(`   ⚠️  will replace your own ${name} agent file in ${toTildePath(GEMINI_AGENTS_DIR)}, a copy is kept`);
    if (isFile(GEMINI_HOOKS_JSON)) {
      try {
        const hdata = JSON.parse(readFileSync(GEMINI_HOOKS_JSON, "utf-8"));
        const absent = ["aki-route-guard", "aki-ask"].filter((key) => !hdata?.[key]);
        if (!absent.length) console.log("  ✅ Antigravity hooks: aki-route-guard and aki-ask already registered in ~/.gemini/config/hooks.json.");
        else console.log(`  ⚠️  Antigravity hooks: ${absent.join(" and ")} will be added to ~/.gemini/config/hooks.json.`);
      } catch (e) {
        console.log(`  ❌ Error reading Antigravity hooks: ${e}`);
      }
    } else {
      console.log("  ⚠️  Antigravity hooks: ~/.gemini/config/hooks.json will be created with aki-route-guard and aki-ask.");
    }
    const agSettings = join(GEMINI_DIR, "antigravity-cli", "settings.json");
    if (isFile(agSettings)) {
      try {
        const data = JSON.parse(readFileSync(agSettings, "utf-8"));
        const allow = (data.permissions && data.permissions.allow) || [];
        const probeRule = `command(python3 ${join(GEMINI_SKILLS_DIR, "akiflow", "scripts", "council_open.py")})`;
        if (allow.includes(probeRule)) console.log("  ✅ Antigravity CLI: per-script skill permissions already granted.");
        else console.log("  ⚠️  Antigravity CLI: per-script skill permissions will be added.");
      } catch (e) {
        console.log(`  ❌ Error reading Antigravity settings: ${e}`);
      }
    } else {
      console.log("  ⚠️  Antigravity CLI: settings.json will be updated with skill permissions.");
    }
  }

  console.log(cyanBold("===================================================="));
  return sameCheckout;
}

// ---------------------------------------------------------------------------
// print_summary (post-install)
// ---------------------------------------------------------------------------

function printSummary(claudeDirs, preAllow, codex, rtk, agAgents, agWarnings) {
  console.log(`\n${greenBold("=== INSTALL SUCCEEDED ===")}`);

  const gitHash = gitShortHash(REPO_ROOT);
  const hashSuffix = gitHash ? ` (${gitHash})` : "";
  console.log(`📅 Time    : ${dateTimeNow()}${hashSuffix}`);
  console.log(`📁 Payload : ${INSTALL_ROOT}`);
  console.log(`🤖 Claude targets (${claudeDirs.length}):`);
  for (const dir of claudeDirs) {
    console.log(`   - ${toTildePath(dir)} (skills, agents, hooks, CLAUDE.md, settings.json)`);
  }
  console.log();

  console.log(cyanBold("Rules deployed:"));
  {
    const routes = routerRoutes();
    for (const [ruleFile, trigger] of AG_RULE_MAP) {
      const [tier, color] = trigger === "always_on" ? ["Core", redBold] : ruleFile.startsWith("METHOD-") ? ["Analytical", blueBold] : ["Contextual", yellowBold];
      const desc = trigger === "always_on" ? "behavior floor — resident every session" : `loads when the task ${routes.get(ruleFile)?.clause ?? "?"}`;
      console.log(`  ${color(tier.padEnd(12))} ${ruleFile.padEnd(34)} ${desc}`);
    }
  }

  console.log();
  console.log(cyanBold("Skills deployed:"));
  for (const name of akiSkillNames().sort()) console.log(`  🔧 ${name}`);

  const agentsSrc = join(REPO_ROOT, "claude", "agents");
  if (isDir(agentsSrc)) {
    console.log();
    console.log(cyanBold(`Agents deployed (${claudeDirs.map(toTildePath).join(", ")} — your own agents there are untouched):`));
    for (const name of listDir(agentsSrc).sort()) {
      if (name.endsWith(".md")) console.log(`  🧠 ${basename(name, ".md")}`);
    }
  }
  if (agAgents) {
    console.log();
    console.log(cyanBold(`Antigravity agents deployed (${toTildePath(GEMINI_AGENTS_DIR)} — your own agents there are untouched):`));
    for (const name of agAgents.rendered) console.log(`  🧠 ${name}`);
    for (const entry of agAgents.replaced) console.log(`  ⚠️  ${replacedAgentText(entry)}`);
    if (agAgents.pruned.length) console.log(`  🗑️  Pruned stale generated Antigravity agent(s) after tool change: ${agAgents.pruned.join(", ")}`);
    if (agAgents.skipped.length) console.log(`  ℹ️  Not rendered, a tool has no proven Antigravity name and a wrong one can hang the subagent: ${unrenderedText(agAgents.skipped)}`);
  }

  console.log();
  console.log(cyanBold("Other CLI skill roots synced (harmless if that CLI isn't installed):"));
  console.log(`  🤖 Codex CLI : ${CODEX_SKILLS_DIR}`);
  console.log(`  🤖 Kiro CLI  : ${KIRO_SKILLS_DIR}`);
  console.log(`  🤖 Grok CLI  : ${GROK_SKILLS_DIR}`);
  console.log(`  🤖 WorkBuddy : ${WORKBUDDY_SKILLS_DIR}`);

  console.log();
  console.log(cyanBold("Codex global instructions (behavior floor + router, resident):"));
  if (!codex) {
    console.log(`  ℹ️  ${toTildePath(CODEX_HOME)} not found — skipped; set CODEX_HOME or install Codex and re-run`);
  } else {
    console.log(`  📝 ${toTildePath(codex.file)} — managed block ${(codex.bytes / 1024).toFixed(1)} KB${codex.changed ? "" : ", unchanged"}; lines of your own in that file are kept`);
    const b = codex.budget;
    const budgetNote = b.written ? "written to config.toml — Codex stops loading instruction files past 32 KiB by default" : b.enough ? "already set" : `⚠️  smaller than the managed block (${codex.bytes} B) — raise it in ${toTildePath(join(CODEX_HOME, "config.toml"))}`;
    console.log(`  ⚙️  project_doc_max_bytes = ${b.value} — ${budgetNote}`);
    if (codex.shadowed) console.log(`  ⚠️  ${toTildePath(join(CODEX_HOME, "AGENTS.override.md"))} is non-empty and shadows AGENTS.md — Codex ignores the managed block until it is removed`);
    console.log(`  ℹ️  Codex does not read a project's CLAUDE.md; opt in per machine with project_doc_fallback_filenames = ["CLAUDE.md"] in config.toml (a native AGENTS.md in the same directory still wins)`);
  }

  console.log();
  console.log(cyanBold("Skill scripts pre-allowed (no prompt when a skill runs its own scripts):"));
  console.log("  ⚙️  claude       settings.json in every target above — plus Read(~/.aki/akidevrule/**) and attribution off (no Co-Authored-By, PR footer or session link — agent.B4)");
  for (const row of preAllow) {
    const state = row.error ? `⚠️  skipped: ${row.error}` : `${row.rules} invocation(s)${row.changed ? "" : ", unchanged"}`;
    console.log(`  ⚙️  ${row.id.padEnd(12)} ${toTildePath(row.file)} — ${state}`);
  }
  console.log("  ℹ️  no file-based allowlist exists for Grok CLI or Ollama; approve their script runs interactively.");

  console.log();
  console.log(cyanBold("Hooks deployed:"));
  const agHookNote = agAgents ? " + Antigravity (~/.gemini/config/hooks.json, plus one-shot post-CHECKPOINT notice on file-mutating calls)" : "";
  console.log(`  🚧 aki-route-guard (Claude Code${agHookNote}) — PreToolUse gate: denies the first edit of an artifact type until its routed rule was read whole after the last compaction, and every command (Bash, MCP run_cmd/task_start on Claude Code${agAgents ? "; run_command on Antigravity, no MCP command tool" : ""}) that runs a test, a smoke or spec file, an installer, a CI step's command, or a script or inline code that writes or deletes, until RULE-test.md was; partial rule reads widened on Claude${agAgents ? " / denied on AGY" : ""}; AKI_ROUTE_GUARD=0 disables`);
  console.log("  🔁 aki-compact-reread (SessionStart, compact only) — one notice after a compaction, as two questions: which of the owner's words order the next act, and which rule files were read since; the route guard asks them again, once, at the first gated act");
  console.log(`  ❓ aki-ask (Claude Code: PreToolUse on Bash, UserPromptSubmit, Stop${agAgents ? "; Antigravity: the refused delete only, on run_command, no MCP command tool" : ""}) — before a command: refuses a recursive delete of the home folder, the working tree or a folder that contains one, asks the agent what another recursive delete outside the tree or a git discard would lose, and before the first run of a test, an installer, a CI step's command or a script that deletes, any run behind a set or dropped environment and any inline code that deletes, which home the process will see and which deletes it can reach; on a prompt carrying ??, !! or a penalty card: adds three questions; at the end of a reply that reports a state after no tool call or after such a prompt: asks what was seen; reads text only, fail-open; AKI_ASK=0 disables`);
  console.log("  📢 aki-update-check (SessionStart, notify-only) — notifies when a new rule version is available");

  if (agWarnings && (agWarnings.geminiOversized || agWarnings.agRuleOversized.length)) {
    console.log();
    console.log(yellowBold(`Antigravity ${AG_RULE_BYTE_CAP}-byte cap warnings:`));
    if (agWarnings.geminiOversized) {
      console.log(`  ⚠️  ${agWarnings.geminiOversized.file} is ${agWarnings.geminiOversized.bytes} bytes (above ${AG_RULE_BYTE_CAP}-byte cap — Antigravity truncates the end of GEMINI.md / GEMINI.local.md)`);
    }
    if (agWarnings.agRuleOversized.length) {
      const list = agWarnings.agRuleOversized.map((o) => `${o.file} (${o.trigger}, ${o.bytes} B)`).join(", ");
      console.log(`  ⚠️  Non-always_on rule(s) above ${AG_RULE_BYTE_CAP}-byte cap: ${list} — may truncate if injected inline instead of read_file`);
    }
  }

  printRtkSummary(rtk);

  console.log(`\n${greenBold("==============================")}`);
}

// ---------------------------------------------------------------------------
// Prompt helper
// ---------------------------------------------------------------------------

function ask(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

// ---------------------------------------------------------------------------
// Main install logic
// ---------------------------------------------------------------------------

async function runInstall(claudeDirs, { rtkFlag = false, agRulesPlan = null, agAgentsPlan = null } = {}) {
  const sameCheckout = await inspectStatus(claudeDirs);

  // Skip the prompt only for a byte-identical overwrite (same commit, clean tree).
  if (process.stdin.isTTY && !sameCheckout) {
    const confirm = await ask("Proceed with install/update given the changes above? (y/n): ");
    if (confirm.trim().toLowerCase() !== "y") {
      console.log("Install cancelled.");
      process.exit(1);
    }
  }

  // rtk: asked up front so the run has no mid-install question; default and non-interactive answer is "leave it".
  const rtkFound = rtkDetect();
  const rtkKnown = rtkFound && rtkReadState(rtkFound.path);
  let rtkYes = rtkFlag;
  if (rtkFound && !rtkKnown && !rtkFlag && process.stdin.isTTY) {
    rtkPrompt(rtkFound.path);
    rtkYes = (await ask("Configure rtk accuracy-first? [y/N]: ")).trim().toLowerCase() === "y";
  }

  // Legacy migration: ~/.aki/claudedoc -> ~/.aki/akidevrule
  if (isDir(LEGACY_INSTALL_ROOT) && !existsSync(INSTALL_ROOT)) {
    mkdirSync(dirname(INSTALL_ROOT), { recursive: true });
    renameSync(LEGACY_INSTALL_ROOT, INSTALL_ROOT);
    console.log(`📦 Migrated legacy install root: ${LEGACY_INSTALL_ROOT} → ${INSTALL_ROOT}`);
  }
  console.log("Installing...");

  // --- 1. Payload -> INSTALL_ROOT ---
  mkdirSync(INSTALL_ROOT, { recursive: true });

  const payloadSrc = join(REPO_ROOT, "payload");
  const EXCLUDED = new Set(["ref-ECC", ".DS_Store", "GEMINI.md"]);
  const srcNames = new Set(listDir(payloadSrc).filter((n) => !EXCLUDED.has(n)));
  const MANAGED_EXT = new Set([".md"]);
  // Remove managed .md files no longer in payload/ (rsync --delete). Dotfiles are managed explicitly.
  for (const child of listDir(INSTALL_ROOT)) {
    if (child.startsWith(".")) continue;
    if (MANAGED_EXT.has(extname(child)) && !srcNames.has(child)) rmrf(join(INSTALL_ROOT, child));
  }
  for (const child of listDir(payloadSrc)) {
    if (EXCLUDED.has(child)) continue;
    const s = join(payloadSrc, child);
    const d = join(INSTALL_ROOT, child);
    if (isDir(s)) syncDirDelete(s, d);
    else copyFileSync(s, d);
  }

  copyFileSync(join(REPO_ROOT, "CHANGELOG.md"), join(INSTALL_ROOT, "CHANGELOG.md"));

  const tccSrc = join(REPO_ROOT, "docs", "ref", "fact-macos-codesign-tcc.md");
  const tccDest = join(INSTALL_ROOT, "docs", "ref", "fact-macos-codesign-tcc.md");
  rmrf(join(INSTALL_ROOT, "docs"));
  mkdirSync(dirname(tccDest), { recursive: true });
  copyFileSync(tccSrc, tccDest);

  // Write version stamp.
  const versionLines = [`installed=${dateTimeNow()}`];
  const installedVersion = parseChangelogVersion(readFileSync(join(INSTALL_ROOT, "CHANGELOG.md"), "utf-8"));
  if (installedVersion) versionLines.push(`version=${installedVersion}`);
  const stampHash = gitShortHash(REPO_ROOT);
  if (stampHash) {
    versionLines.push(`commit=${stampHash}`);
    const branch = gitBranch(REPO_ROOT);
    if (branch) versionLines.push(`branch=${branch}`);
  }
  writeTextLf(join(INSTALL_ROOT, ".version"), versionLines.join("\n") + "\n");
  writeTextLf(join(INSTALL_ROOT, ".source-repo"), REPO_ROOT + "\n");

  // --- 2. Claude targets (skills, agents, hooks, CLAUDE.md, settings.json) ---
  for (const cDir of claudeDirs) {
    installClaudeDir(cDir);
  }

  // --- 3. Other CLI skill roots, and Codex's resident instructions ---
  syncAkiSkills(CODEX_SKILLS_DIR);
  syncAkiSkills(KIRO_SKILLS_DIR);
  syncAkiSkills(GROK_SKILLS_DIR);
  syncAkiSkills(WORKBUDDY_SKILLS_DIR);
  const codex = installCodexInstructions();

  // --- 4. GEMINI.md (only when ~/.gemini exists) ---
  let agAgents = null;
  let agWarnings = null;
  if (isDir(GEMINI_DIR)) {
    const geminiFile = join(GEMINI_DIR, "GEMINI.md");
    const geminiLocal = join(GEMINI_DIR, "GEMINI.local.md");
    const geminiMarker = "[AKIRULE-AG-OVERRIDES-";

    if (!isFile(geminiLocal)) {
      writeTextLf(
        geminiLocal,
        "# Machine-local GEMINI instructions\n\n" +
          "This file is machine-specific and never touched by akidevrule installs.\n" +
          "Add machine-specific paths, CLIs, and emulator commands here.\n"
      );
      console.log(`📝 Created ${geminiLocal} (machine-local template)`);
    }

    const d = new Date();
    const geminiVersion = `V${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
    const geminiTemplate = readFileSync(join(REPO_ROOT, "payload", "GEMINI.md"), "utf-8");
    const geminiContent = geminiTemplate.split("__VERSION__").join(geminiVersion);
    const nextSection = Math.max(0, ...[...geminiContent.matchAll(/^## (\d+)\./gm)].map((m) => Number(m[1]))) + 1;

    const geminiSourceBlock =
      `\n## ${nextSection}. Shared rule source — edit source, not deployed copy (ABSOLUTE)\n\n` +
      editSourceText(`This file, the rule corpus at \`${INSTALL_ROOT}\` and the rules, skills, agents and hooks under \`${toTildePath(join(GEMINI_DIR, "config"))}\``, `Lines of your own go into \`${toTildePath(geminiLocal)}\`, which no install touches and every install copies in below.`);

    const localContent = readFileSync(geminiLocal, "utf-8");
    const fullGemini = geminiContent + geminiSourceBlock + "\n---\n\n" + localContent;
    replaceInstructionFile(geminiFile, fullGemini, geminiLocal);

    console.log(`🤖 Installed ${geminiFile} (marker ${geminiMarker}${geminiVersion}])`);
    const geminiBytes = Buffer.byteLength(fullGemini, "utf8");
    const geminiOversized = geminiBytes > AG_RULE_BYTE_CAP ? { file: geminiFile, bytes: geminiBytes } : null;
    if (geminiOversized) console.log(`  ⚠️  ${geminiFile} is ${geminiBytes} bytes: Antigravity truncates a rule file above ${AG_RULE_BYTE_CAP} bytes, so the end of the file (your own GEMINI.local.md part) is lost.`);

    // --- Antigravity rules ---
    const rulesPlan = agRulesPlan || prepareAgRules();
    const agCount = installAgRules(rulesPlan);
    console.log(`🧭 Installed ${agCount} rule(s) to ${GEMINI_RULES_DIR} (read by AG, AG IDE and AGY)`);
    if (rulesPlan.oversized.length) {
      const list = rulesPlan.oversized.map((o) => `${o.file} (${o.trigger}, ${o.bytes} B)`).join(", ");
      console.log(`  ⚠️  Above ${AG_RULE_BYTE_CAP}-byte cap (non-fatal): ${list}`);
    }

    // --- Antigravity agents ---
    agAgents = syncAgAgents(agAgentsPlan || renderAgAgents());
    console.log(`🧠 Rendered ${agAgents.rendered.length} agent(s) to ${GEMINI_AGENTS_DIR} (read by AGY)`);
    for (const entry of agAgents.replaced) console.log(`  ⚠️  ${replacedAgentText(entry)}`);
    if (agAgents.pruned.length) console.log(`  🗑️  Pruned stale generated Antigravity agent(s) after tool change: ${agAgents.pruned.join(", ")}`);
    agWarnings = { geminiOversized, agRuleOversized: rulesPlan.oversized };

    // --- Antigravity hooks ---
    syncAgHooks();
    console.log(`🚧 Installed aki-route-guard and aki-ask hooks to ${GEMINI_HOOKS_DIR} & ${GEMINI_HOOKS_JSON}`);
    // --- Antigravity skills ---
    syncAkiSkills(GEMINI_SKILLS_DIR);
    syncAkiSkills(join(INSTALL_ROOT, "agskills"));
    updateSkillsJson();
    console.log(`💡 Deployed skills to ${GEMINI_SKILLS_DIR} & updated ~/.gemini/config/skills.json`);
    console.log("  ℹ️  Antigravity discovers rules and skills at startup — restart the app or start a new agy session.");
  }

  // --- 5. Script pre-allow for every other harness present ---
  const preAllow = preAllowHarnessScripts(claudeDirs);

  // --- 6. rtk accuracy-first config: an existing state is reported as is, a write only on an explicit yes ---
  const rtk = rtkFound ? (rtkKnown || (rtkYes ? rtkConfigure(rtkFound.path) : { path: rtkFound.path, state: "declined" })) : null;

  dropRunBackups();
  printSummary(claudeDirs, preAllow, codex, rtk, agAgents, agWarnings);
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes("-h") || argv.includes("--help")) {
    console.log("akidevrule installer — deploys shared rule corpus and skills.");
    console.log("");
    console.log("Usage: node install.mjs [--check] [--claude-dir <path>] [--rtk]");
    console.log("  --check              Print installed vs latest akidevrule version and exit. No install, no overwrite.");
    console.log("  --claude-dir <path>  Explicit Claude config directory to include (also auto-detects ~/.claude* and $CLAUDE_CONFIG_DIR).");
    console.log("  --rtk                If rtk is installed, write its accuracy-first config without asking (evidence commands run unfiltered). Without this flag the installer asks in a terminal and otherwise leaves rtk untouched.");
    process.exit(0);
  }
  if (argv.includes("--check")) {
    await printVersionCheck();
    process.exit(0);
  }
  if (!isAbsolute(HOME) || !isDir(HOME)) {
    console.error(`akidevrule: the home folder resolves to ${JSON.stringify(HOME)}, which is not an existing absolute directory. Every install path is built from it, so nothing was written. Set HOME (USERPROFILE on Windows) to your home folder and re-run.`);
    process.exit(1);
  }
  const claudeDirs = getClaudeDirs(argv);
  const { agRulesPlan, agAgentsPlan } = preflightInstall(claudeDirs);
  await runInstall(claudeDirs, { rtkFlag: argv.includes("--rtk"), agRulesPlan, agAgentsPlan });
}

main().catch((err) => {
  console.error(err && err.stack ? err.stack : String(err));
  process.exit(1);
});
