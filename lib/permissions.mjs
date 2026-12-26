// Script pre-allow for every agent harness akidevrule deploys skills to.
// Matcher facts per harness: docs/ref/fact-cli-permission-allowlist-standard.md.
import { existsSync, readdirSync, readFileSync, mkdirSync } from "node:fs";
import { join, dirname, relative, isAbsolute, sep } from "node:path";

// ---------------------------------------------------------------------------
// Inventory — the scripts and the command lines that invoke them
// ---------------------------------------------------------------------------

export function listSkillScripts(skillsSrc) {
  const scripts = [];
  for (const skill of readdirSync(skillsSrc).sort()) {
    const dir = join(skillsSrc, skill, "scripts");
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).sort()) {
      if (name.endsWith(".py")) scripts.push([skill, "scripts", name]);
    }
  }
  return scripts;
}

function launchers(isWin) {
  return isWin ? ["py -3", "python", "python3"] : ["python3"];
}

// Every rendering a model may type: absolute and `~/`-literal, since no surveyed matcher expands `~` on both sides.
function renderings(abs, home) {
  const rel = relative(home, abs);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? [abs, "~/" + rel.split(sep).join("/")] : [abs];
}

export function scriptInvocations({ roots, scripts, home, isWin }) {
  const paths = [...new Set(roots)].flatMap((root) => scripts.flatMap((parts) => renderings(join(root, ...parts), home)));
  return [...new Set(launchers(isWin).flatMap((launcher) => paths.map((path) => `${launcher} ${path}`)))];
}

// ---------------------------------------------------------------------------
// Ownership — which existing entries this installer wrote and may replace
// ---------------------------------------------------------------------------

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Ours = a grant for a script under a skills folder this run installs to, or the whole-folder rule releases before 3.4.0 wrote there (docs/arch/rule-delivery-architecture.md § Invariants).
export function ownershipTest({ roots, skillNames, home }) {
  const folders = roots.flatMap((root) => skillNames.flatMap((skill) => renderings(join(root, skill, "scripts"), home)));
  const rootGlobs = new Set([...roots, join(home, ".aki", "akidevrule", "agskills")].flatMap((root) => renderings(root, home)).flatMap((path) => [`${path}/*`, `${path}/**`]));
  return (entry) => {
    const script = /^(?:(?:Bash|command|Shell)\()?(?:py[ :]-3|python3?)[ :](.+?)\)?$/.exec(entry)?.[1] ?? "";
    return rootGlobs.has(script) || folders.some((folder) => script.startsWith(folder) && /[\\/]/.test(script.charAt(folder.length)));
  };
}

export function replaceOwned(list, isOwned, desired) {
  return [...list.filter((e) => !isOwned(e)), ...desired];
}

// ---------------------------------------------------------------------------
// File writers
// ---------------------------------------------------------------------------

const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);

function writeIfChanged(path, before, after, io) {
  if (before === after) return false;
  mkdirSync(dirname(path), { recursive: true });
  if (existsSync(path)) io.backup(path);
  io.writeText(path, after);
  return true;
}

function updateJson(path, mutate, io) {
  const before = existsSync(path) ? readFileSync(path, "utf-8") : null;
  const data = before === null ? {} : JSON.parse(before);
  if (!isObject(data)) throw new Error(`must be a JSON object: ${path}`);
  mutate(data);
  return writeIfChanged(path, before, JSON.stringify(data, null, 2) + "\n", io);
}

function allowList(data, key = "allow") {
  if (!isObject(data.permissions)) data.permissions = {};
  if (!Array.isArray(data.permissions[key])) data.permissions[key] = [];
  return data.permissions;
}

const BLOCK_START = "# >>> akidevrule managed — regenerated on every install";
const BLOCK_END = "# <<< akidevrule managed";

const KIRO_RULES = /^rules:[ \t]*(?:\[[ \t]*\])?[ \t]*(#.*)?$/m; // the key of a block list, or of an empty one written `[]`

// Kiro 3.x: one `rules:` list per file; the managed items stand between two marker comments right under that key, indented like the user's own, so what follows stays valid.
function writeKiroYaml(path, matches, isOwned, io) {
  const before = existsSync(path) ? readFileSync(path, "utf-8") : null;
  let body = (before ?? "").replace(/\r\n/g, "\n").replace(new RegExp(`\\n?${escapeRe(BLOCK_START)}[\\s\\S]*?${escapeRe(BLOCK_END)}\\n?`), "\n");
  // Pre-marker releases appended bare allow items; drop those whose every match line is owned.
  body = body.replace(/\n  - capability: shell\n    match:\n((?:      - ".*"\n)+)    effect: allow\n?/g, (item, lines) =>
    lines.trimEnd().split("\n").every((l) => isOwned(JSON.parse(l.trim().slice(2)))) ? "\n" : item
  );
  body = body.replace(/\s+$/, "").replace(/^\s*\{\s*\}$/, "");
  if (!/^rules:/m.test(body)) body = (body ? body + "\n" : "") + "rules:";
  const next = body.slice(body.search(KIRO_RULES)).split("\n").slice(1).find((line) => /^\s*[^\s#]/.test(line)) ?? "";
  if (!KIRO_RULES.test(body) || /^(?! *- )[\s[{]/.test(next)) throw new Error("`rules:` is not written as a block list (one `- capability:` item per rule); write it so and re-run");
  const indent = next.match(/^( *)- /)?.[1] ?? "  ";
  const item = ["- capability: shell", "  match:", ...matches.map((m) => `    - ${JSON.stringify(m)}`), "  effect: allow"].map((line) => indent + line);
  const block = [BLOCK_START, ...item, BLOCK_END].join("\n");
  return writeIfChanged(path, before, body.replace(KIRO_RULES, (_line, comment) => `rules:${comment ? ` ${comment}` : ""}\n${block}`) + "\n", io);
}

function splitLauncher(invocation) {
  const i = invocation.startsWith("py -3 ") ? 5 : invocation.indexOf(" ");
  return [invocation.slice(0, i), invocation.slice(i + 1)];
}

// ---------------------------------------------------------------------------
// Harness adapters — one per rule dialect
// ---------------------------------------------------------------------------

// Claude Code: `*` spans `/` and spaces; used inside the settings.json merge the installer already owns.
export function claudeAllowRules(invocations) {
  return invocations.map((inv) => `Bash(${inv}*)`);
}

// Each adapter: which config it owns, which skill roots its sessions see, and how to write the rules.
export function harnessAdapters(ctx) {
  const { home, claudeSkillRoots, dirs } = ctx;
  const primaryClaude = claudeSkillRoots[0];
  return [
    {
      id: "antigravity",
      present: existsSync(dirs.gemini),
      roots: [dirs.geminiSkills, ...claudeSkillRoots],
      files: [join(dirs.gemini, "antigravity-cli", "settings.json"), join(dirs.gemini, "settings.json")],
      // Literal string-prefix matcher, no glob: one rule per exact invocation.
      write(path, invs, isOwned, io) {
        return updateJson(path, (data) => {
          const perms = allowList(data);
          const lanes = [
            `write_file(${join(home, ".aki", "agent-council")}/)`,
            `read_file(${join(home, ".aki", "akidevrule")}/)`,
            "write_file(~/.aki/agent-council/)",
            "read_file(~/.aki/akidevrule/)",
          ];
          perms.allow = replaceOwned(perms.allow.filter((e) => !lanes.includes(e)), isOwned, [
            ...invs.map((inv) => `command(${inv})`),
            ...lanes,
          ]);
        }, io);
      },
    },
    {
      id: "kiro",
      present: existsSync(dirs.kiro) && readdirSync(dirs.kiro).some((name) => name !== "skills"), // the skill sync itself creates ~/.kiro/skills
      roots: [dirs.kiroSkills, primaryClaude],
      files: [join(dirs.kiro, "settings", "permissions.yaml")],
      write: (path, invs, isOwned, io) => writeKiroYaml(path, invs.map((inv) => `${inv}*`), isOwned, io),
    },
    {
      id: "codex",
      present: existsSync(dirs.codex),
      roots: [dirs.agentsSkills, primaryClaude],
      // A whole file akidevrule owns — regenerated, never merged.
      files: [join(dirs.codex, "rules", "akidevrule.rules")],
      write(path, invs, _isOwned, io) {
        const before = existsSync(path) ? readFileSync(path, "utf-8") : null;
        const rules = invs.map((inv) => {
          const [launcher, script] = splitLauncher(inv);
          const pattern = [...launcher.split(" "), script].map((t) => JSON.stringify(t)).join(", ");
          return `prefix_rule(pattern = [${pattern}], decision = "allow")`;
        });
        return writeIfChanged(path, before, ["# Generated by akidevrule installer — do not edit.", ...rules, ""].join("\n"), io);
      },
    },
    {
      id: "cursor",
      present: existsSync(dirs.cursor),
      roots: [dirs.agentsSkills, primaryClaude],
      files: [join(dirs.cursor, "cli-config.json")],
      // `Shell(<first token>:<args glob>)`; a bare `Shell(python3)` would allow every Python command.
      write(path, invs, isOwned, io) {
        return updateJson(path, (data) => {
          const perms = allowList(data);
          perms.allow = replaceOwned(perms.allow, isOwned, invs.map((inv) => {
            const [launcher, args] = splitLauncher(inv);
            const [base, ...flags] = launcher.split(" ");
            return `Shell(${base}:${[...flags, args].join(" ")}*)`;
          }));
        }, io);
      },
    },
    {
      id: "opencode",
      present: existsSync(dirs.opencode),
      roots: [primaryClaude, dirs.agentsSkills],
      files: [join(dirs.opencode, "opencode.json")],
      // `permission.bash` maps glob → action, last match wins, so owned keys go last.
      write(path, invs, isOwned, io) {
        return updateJson(path, (data) => {
          if (!isObject(data.permission)) data.permission = typeof data.permission === "string" ? { "*": data.permission } : {};
          const bash = data.permission.bash;
          const kept = isObject(bash) ? bash : typeof bash === "string" ? { "*": bash } : {};
          const next = Object.fromEntries(Object.entries(kept).filter(([rule, action]) => action !== "allow" || !isOwned(rule))); // this installer writes "allow" only: another action is the user's
          for (const inv of invs) next[`${inv}*`] ??= "allow";
          data.permission.bash = next;
        }, io);
      },
    },
  ];
}

// Returns one report row per file touched or skipped, for the install summary.
export function applyHarnessPreAllow(ctx, io) {
  const adapters = harnessAdapters(ctx);
  const isOwned = ownershipTest({ roots: [...new Set(adapters.flatMap((adapter) => adapter.roots))], skillNames: ctx.akiSkillNames, home: ctx.home });
  const report = [];
  for (const adapter of adapters) {
    if (!adapter.present) continue;
    const invs = scriptInvocations({ roots: adapter.roots, scripts: ctx.scripts, home: ctx.home, isWin: ctx.isWin });
    for (const file of adapter.files) {
      try {
        const changed = adapter.write(file, invs, isOwned, io);
        report.push({ id: adapter.id, file, rules: invs.length, changed });
      } catch (err) {
        report.push({ id: adapter.id, file, error: err.message });
      }
    }
  }
  return report;
}
