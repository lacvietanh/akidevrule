#!/usr/bin/env node
// Ask-back at critical acts, fail-open. Reads the text of a command or script; never runs, expands or evaluates it. Events per harness and design: docs/arch/ask-back.md
import { readFileSync, existsSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join, dirname, basename, extname, resolve } from "node:path";
import { agyCommand, lex, headOf, runReader, readScript, shellCalls, decodedCode, inlineCode, INTERPRETERS, SCRIPT_LANG } from "./aki_shell.mjs";

const HOME = resolve(homedir());
const MAP_PATH = join(HOME, ".aki", "akidevrule", "ask-map.json");
const ROUTES_PATH = join(HOME, ".aki", "akidevrule", "route-map.json");
const PREFILTER = /\b(?:rm|find|git|node|nodejs|bun|deno|tsx|python3?|bash|sh|zsh)\b|\.(?:sh|bash|py|[cm]?js|ts)\b/;
const DECLARERS = new Set(["export", "local", "declare", "typeset", "readonly"]);
const PRELOAD_FLAG = /^(?:--import|--require|-r)$/;
const SHELL_VAR = /\$(?:\{([A-Za-z_]\w*)([^}]*)\}|([A-Za-z_]\w*))/g;
const FIND_EXEC = ["-exec", "-execdir", "-ok"];
// What BSD and GNU find take in front of the roots: flags without a value, and `-f <root>` or `-D <debug options>`.
const FIND_OPTION = /^-(?:-|[EHLPXdsx]+|O\d+)$/;
const FIND_VALUE_OPTION = /^-(?:D|[EHLPXdsx]*f)$/;
const DELETE_CALL = { js: /\b(rmSync|rm|rmdirSync|rmdir|rimraf(?:Sync)?|emptyDirSync|emptyDir)\s*\(/g, py: /\b(rmtree)\s*\(/g };
const NEEDS_RECURSIVE = new Set(["rm", "rmSync", "rmdir", "rmdirSync"]);
const ENV_READ = {
  js: "process\\.env\\.(\\w+)|process\\.env\\[['\"](\\w+)['\"]\\]|(?:(?:os|require\\(\\s*['\"](?:node:)?os['\"]\\s*\\))\\.)?(homedir)\\(\\)",
  py: "os\\.environ\\[['\"](\\w+)['\"]\\]|os\\.environ\\.get\\(\\s*['\"](\\w+)['\"]\\s*\\)|os\\.getenv\\(\\s*['\"](\\w+)['\"]\\s*\\)|(?:pathlib\\.)?(Path\\.home)\\(\\)|os\\.path\\.(expanduser)\\(\\s*['\"]~/?['\"]\\s*\\)",
};
const HOME_CALLS = new Set(["homedir", "Path.home", "expanduser"]);
const ASSIGNED = { js: (name) => new RegExp(`\\b(?:const|let|var)\\s+${name}\\s*=\\s*([^\\n;]+)`), py: (name) => new RegExp(`^[ \\t]*${name}[ \\t]*=[ \\t]*(.+)$`, "m") };
const STRING_LITERAL = /^[rbuf]?(['"`])[^'"`$]*\1$/;
const CODE_SPAN = /```[\s\S]*?(?:```|$)|`[^`\n]*`/g;
const DYNAMIC = Object.freeze({ dynamic: true });

const norm = (s) => String(s).normalize("NFC").replace(/\s+/g, " ").trim();
const fill = (text, values) => text.replace(/\{([A-Z]+)\}/g, (slot, key) => values[key] ?? slot);
const within = (dir, path) => path !== dir && path.startsWith(dir === "/" ? "/" : dir + "/");
const isHomeOrAbove = (path, home) => path === dirname(path) || path === home || within(path, home);
// In order: assignment, key of an environment object, setter call, loop over quoted names.
const setsLine = (name, line) => [
  `(?<!\\b(?:const|let|var)\\s+)\\b${name}(?:['"]\\])?\\s*=(?![=>])`,
  `(?<![\\w.$]|\\$\\{)['"]?${name}['"]?\\s*:`,
  `(?:[sS]et[eE]nv|stubEnv|set_var|\\.env)\\(\\s*['"]${name}['"]\\s*,`,
  `['"]${name}['"].*\\benv(?:iron)?\\[\\w+\\]\\s*=(?!=)`,
].some((form) => new RegExp(form).test(line));
const setInCode = (name, code) => new RegExp(`process\\.env\\.${name}\\s*=[^=]|process\\.env\\[['"]${name}['"]\\]\\s*=[^=]|os\\.environ\\[['"]${name}['"]\\]\\s*=[^=]`).test(code);
const actOf = (map, id) => map.acts.find((act) => act.id === id);
const assigned = (expr, code, lang) => (/^\w+$/.test(expr) ? ASSIGNED[lang](expr).exec(code)?.[1].trim() || "" : expr);
const envNameOf = (match) => (HOME_CALLS.has(match.slice(1).find(Boolean)) ? "HOME" : match.slice(1).find(Boolean));
const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const namesWhole = (text, name) => new RegExp(`(?<![\\p{L}\\p{N}_])${literal(name.normalize("NFC"))}(?![\\p{L}\\p{N}_])`, "u").test(text.normalize("NFC"));

/** What a shell word stands for: a written path (a glob or a brace list: the fixed part before it), a value read from the environment, or DYNAMIC when only running it could tell. */
function resolveOperand(raw, ctx) {
  if (!raw || raw.startsWith("__HD") || /`|\$\(/.test(raw) || /^~[^/]/.test(raw)) return DYNAMIC;
  let env = null, dynamic = false, viaHome = null;
  const text = (raw.startsWith("~") ? "$HOME" + raw.slice(1) : raw).replace(SHELL_VAR, (match, braced, modifier, plain) => {
    const name = braced || plain, known = ctx.vars.get(name);
    if (modifier) {
      if (known) dynamic = true;
      else env ??= name;
    } else if (known) {
      if (known.path && !known.glob) return known.path;
      if (known.env) env ??= known.env;
      else dynamic = true;
    } else if (name === "PWD") {
      if (ctx.eff) return ctx.eff;
      dynamic = true;
    } else if (ctx.map.homeNames.includes(name)) {
      viaHome = name;
      return ctx.home;
    } else env ??= name;
    return match;
  });
  if (dynamic || (!env && text.includes("$"))) return DYNAMIC;
  if (env) return { env };
  const parts = text.split("/"), list = ctx.braced.has(raw), globAt = parts.findIndex((p) => /[*?[]/.test(p) || (list && p.includes("{")));
  const base = globAt < 0 ? text : parts.slice(0, globAt).join("/") || (text.startsWith("/") ? "/" : ".");
  if (!base.startsWith("/") && !ctx.eff) return ctx.envDir ? { env: ctx.envDir, expr: `${ctx.envDir}/${raw}` } : DYNAMIC;
  const dir = resolve(ctx.eff || "/", base), everyEntry = globAt >= 0 && parts[globAt] === "*";
  const path = globAt < 0 || everyEntry ? dir : join(dir, parts[globAt]);
  return { path, glob: globAt >= 0 && !everyEntry, viaHome, shown: path === raw ? raw : `${raw} (${path})` };
}

function inScratch(path, map) {
  return map.scratch.roots.some((root) => within(root, path)) || map.scratch.dirNames.some((name) => path.includes(`/${name}/`));
}

function classify(path, ctx, treeCountsAsInside) {
  if (isHomeOrAbove(path, ctx.home)) return "refuse";
  if (inScratch(path, ctx.map)) return "silent";
  if (!ctx.tree) return "ask";
  if (within(path, ctx.tree)) return "refuse";
  if (path === ctx.tree) return treeCountsAsInside ? "silent" : "refuse";
  return within(ctx.tree, path) ? "silent" : "ask";
}

function pathFinding(target, ctx, deleter) {
  const verdict = classify(target.path, ctx, deleter === "find");
  if (verdict === "refuse") return { row: "delete-home", what: target.shown, name: target.viaHome, exit: ctx.depth > 0 && target.viaHome ? "code" : deleter };
  if (verdict === "ask" && existsSync(target.glob ? dirname(target.path) : target.path)) return { row: "delete-target", what: fill(ctx.what.outside, { PATH: target.shown }), path: target.glob ? null : target.path };
  return null;
}

function shellFindings(operands, ctx, deleter) {
  return operands.map((operand) => {
    const target = resolveOperand(operand, ctx);
    if (target.env) return { row: "delete-target", what: fill(ctx.what.env, { EXPR: target.expr || operand }), path: null };
    return target.path ? pathFinding(target, ctx, deleter) : null;
  });
}

function recursiveOperands(args) {
  const end = args.indexOf("--"), flags = (end < 0 ? args : args.slice(0, end)).filter((a) => a.startsWith("-"));
  if (!flags.some((f) => f === "--recursive" || /^-[A-Za-z]*[rR]/.test(f))) return [];
  return args.filter((a, i) => (end >= 0 && i > end) || (i !== end && !a.startsWith("-")));
}

function findRoots(args) {
  if (!args.includes("-delete") && !args.some((a, i) => FIND_EXEC.includes(a) && basename(args[i + 1] || "") === "rm")) return [];
  const roots = [];
  for (let i = 0, options = true; i < args.length; i++) {
    const a = args[i];
    if (options && FIND_OPTION.test(a)) continue;
    if (options && FIND_VALUE_OPTION.test(a)) {
      if (a !== "-D" && i + 1 < args.length) roots.push(args[i + 1]);
      i++;
    } else if (a.startsWith("-") || a === "(" || a === "!") break;
    else {
      roots.push(a);
      options = false;
    }
  }
  return roots.length ? roots : ["."];
}

function gitCommand(args) {
  let i = 0, dir = null;
  for (; i < args.length && args[i].startsWith("-"); i++) {
    if (args[i] === "-C") dir = args[++i];
    else if (["-c", "--git-dir", "--work-tree", "--namespace"].includes(args[i])) i++;
  }
  return { sub: args[i], rest: args.slice(i + 1), dir };
}

/** What a git command would lose (`loss`: tree, moved, stash, branch, remote) and the refs it names; `exists` tells whether a word is a file or directory of the tree. */
function gitDiscard(sub, rest, exists) {
  const named = rest.filter((a) => !a.startsWith("-")), tree = { loss: "tree", refs: [] };
  const has = (...flags) => rest.some((a) => flags.includes(a));
  const short = (letter) => rest.some((a) => /^-[A-Za-z]+$/.test(a) && a.includes(letter));
  if (sub === "checkout" && (has("--", ".", "-f", "--force") || (!has("-b", "-B") && named.some(exists)))) return tree;
  if (sub === "switch" && has("-f", "--force", "--discard-changes")) return tree;
  if (sub === "restore" && !(has("--staged", "-S") && !has("--worktree", "-W"))) return tree;
  if (sub === "reset" && has("--hard")) return !named[0] || named[0] === "HEAD" ? tree : { loss: "moved", refs: named.slice(0, 1) };
  if (sub === "clean" && (has("--force") || short("f")) && !(has("--dry-run") || short("n"))) return tree;
  if (sub === "stash" && (rest[0] === "drop" || rest[0] === "clear")) return { loss: "stash", refs: named.length > 1 ? named.slice(1) : ["stash"] };
  if (sub === "stash" && !["list", "show", "pop", "apply", "branch", "create", "store"].includes(rest[0])) return tree;
  if (sub === "branch" && (short("D") || ((has("--delete") || short("d")) && (has("--force") || short("f"))))) return { loss: "branch", refs: named };
  const pushed = sub === "push" ? named.slice(1) : [];
  if (sub === "push" && (rest.some((a) => a === "-f" || a.startsWith("--force")) || short("f") || has("--delete", "-d", "--mirror") || pushed.some((ref) => /^[+:]/.test(ref)))) return { loss: "remote", refs: pushed.map((ref) => ref.replace(/^\+/, "").split(":").pop()) };
  return null;
}

function firstArgument(code, from) {
  let depth = 0, quote = "";
  for (let i = from; i < code.length && i < from + 400; i++) {
    const c = code[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
    } else if (c === '"' || c === "'" || c === "`") quote = c;
    else if ("([{".includes(c)) depth++;
    else if (")]}".includes(c) && depth-- === 0) return { arg: code.slice(from, i).trim(), end: i };
    else if (c === "," && depth === 0) return { arg: code.slice(from, i).trim(), end: i };
  }
  return null;
}

/** Whether `at` stands inside a string literal that opens on its own line; one that opened on an earlier line is not seen. */
function inLineString(code, at) {
  let quote = "";
  for (let i = code.lastIndexOf("\n", at - 1) + 1; i < at; i++) {
    if (quote) {
      if (code[i] === "\\") i++;
      else if (code[i] === quote) quote = "";
    } else if ("'\"`".includes(code[i])) quote = code[i];
  }
  return quote !== "";
}

/** Recursive deletes in JS or Python code whose target is written out as a string literal (`written`) or read from the environment, directly or through one assignment. A call that stands inside a string literal on its line is text, not a call. */
function codeDeletes(code, lang) {
  const read = new RegExp(ENV_READ[lang]), bare = new RegExp(`^(?:${ENV_READ[lang]})$`), found = [];
  for (const call of code.matchAll(DELETE_CALL[lang])) {
    const first = firstArgument(code, call.index + call[0].length);
    if (!first || inLineString(code, call.index)) continue;
    if (NEEDS_RECURSIVE.has(call[1]) && !code.slice(first.end, first.end + 200).includes("recursive")) continue;
    const expr = assigned(first.arg, code, lang), whole = bare.exec(expr);
    if (STRING_LITERAL.test(expr)) {
      const written = expr.slice(expr.search(/['"`]/) + 1, -1);
      if (written) found.push({ written, expr });
    } else if (whole) found.push({ name: envNameOf(whole), expr });
    else if (read.test(expr)) found.push({ names: [...expr.matchAll(new RegExp(ENV_READ[lang], "g"))].map(envNameOf), expr });
  }
  return found;
}

/** The finding for one delete of `codeDeletes`. A written path is judged for refusal only, with the exit of a shell delete (write the exact directory); anywhere else it is silent. */
function codeFinding(found, code, vars, ctx) {
  if (found.written) {
    const path = found.written.startsWith("/") || ctx.eff ? resolve(ctx.eff || "/", found.written) : null;
    const refused = path && pathFinding({ path, shown: path === found.written ? path : `${found.written} (${path})` }, ctx, "rm");
    return refused?.row === "delete-home" ? refused : null;
  }
  const asked = { row: "delete-target", what: fill(ctx.what.env, { EXPR: found.expr }), path: null };
  if (found.names) return found.names.every((name) => vars.has(name) || setInCode(name, code)) ? null : asked;
  const set = vars.get(found.name);
  if (set?.path) {
    const written = pathFinding(set, ctx, "code");
    return written && { ...written, name: found.name };
  }
  if (set || setInCode(found.name, code)) return null;
  return ctx.map.homeNames.includes(found.name) ? { row: "delete-home", what: found.expr, name: found.name, exit: "code" } : asked;
}

/** The code one command hands to an interpreter: inline or a script file it names, every heredoc body of the command (one of them may write the file it then runs), plus node preloads. `files` are the script files read; one that is being read already (`ctx.trail`) is not read again. */
function codeRun(head, first, args, docs, ctx) {
  const files = [];
  const fileText = (word) => {
    const file = resolveOperand(word, ctx);
    if (!file.path || ctx.trail.includes(file.path)) return null;
    files.push(file.path);
    return readScript(file.path, ctx.map.limits.scriptBytes);
  };
  const lang = INTERPRETERS[head];
  let code = null, preload = "";
  if (!lang) {
    const script = first.includes("/") && SCRIPT_LANG[extname(first)];
    return script ? { lang: script, codes: [fileText(first)].filter(Boolean), preload, files } : null;
  }
  for (let k = 0; k < args.length && code === null; k++) {
    code = inlineCode(lang, args, k);
    if (code !== null) break;
    if (lang === "js" && PRELOAD_FLAG.test(args[k])) preload += fileText(args[++k] || "") || "";
    else if (!args[k].startsWith("-") && SCRIPT_LANG[extname(args[k])]) code = fileText(args[k]) || "";
  }
  return { lang, codes: [code, ...docs].filter(Boolean), preload, files };
}

function scanShell(text, ctx) {
  const found = { deletes: [], discards: [] }, { segs, docs, braced } = lex(text), vars = new Map(ctx.vars);
  const listed = (operands) => operands.flatMap((operand) => {
    const loop = [...operand.matchAll(SHELL_VAR)].map((ref) => !ref[2] && (ref[1] || ref[3])).find((name) => vars.get(name)?.listed);
    return loop ? vars.get(loop).listed.map((word) => operand.replace(SHELL_VAR, (ref, braced, modifier, plain) => (!modifier && (braced || plain) === loop ? word : ref))) : [operand];
  });
  let eff = ctx.eff, envDir = ctx.envDir;
  for (const words of segs) {
    const { assigns, first, head, args } = headOf(words), here = { ...ctx, eff, envDir, vars, braced };
    if (!head || DECLARERS.has(head)) {
      const pairs = head ? args.map((a) => /^([A-Za-z_]\w*)=([\s\S]*)$/.exec(a)).filter(Boolean).map((m) => [m[1], m[2]]) : assigns;
      for (const [name, value] of pairs) vars.set(name, resolveOperand(value, here));
    } else if (head === "for" && args[0]) vars.set(args[0], { dynamic: true, listed: args.slice(2) });
    else if (head === "read") for (const a of args) /^[A-Za-z_]\w*$/.test(a) && vars.set(a, DYNAMIC);
    else if (head === "cd" || head === "pushd") {
      const dir = args.find((a) => !a.startsWith("-")) || (head === "cd" ? "~" : ""), to = args.includes("-") ? DYNAMIC : resolveOperand(dir, here);
      eff = to.path && !to.glob ? to.path : null;
      envDir = to.env ? dir : null;
    } else if (head === "rm") found.deletes.push(...shellFindings(listed(recursiveOperands(args)), here, "rm"));
    else if (head === "find") found.deletes.push(...shellFindings(listed(findRoots(args)), here, "find"));
    else if (head === "git") {
      const { sub, rest, dir } = gitCommand(args), base = (dir && resolveOperand(dir, here).path) || eff || ctx.cwd;
      const discard = gitDiscard(sub, rest, (name) => existsSync(resolve(base, name)));
      if (discard) found.discards.push({ ...discard, verb: `git ${sub}`, dir: base });
    } else if (ctx.depth < ctx.map.limits.depth) {
      const run = codeRun(head, first, args, docs, here);
      if (!run) continue;
      const childVars = new Map(vars);
      for (const [name, value] of assigns) childVars.set(name, resolveOperand(value, here));
      const codes = run.codes.flatMap((code) => [{ lang: run.lang, code, holder: "" }, ...(run.lang === "sh" ? [] : decodedCode(code)).map(([lang, text]) => ({ lang, code: text, holder: code }))]);
      for (const { lang, code, holder } of codes) {
        const around = code + holder + run.preload, setsHome = lang === "sh" ? [] : ctx.map.homeNames.filter((name) => setInCode(name, around));
        const envWord = (expr) => {
          const whole = new RegExp(`^(?:${ENV_READ[lang]})$`).exec(assigned(expr, code, lang));
          return whole ? `$${envNameOf(whole)}` : null;
        };
        for (const shell of lang === "sh" ? [code] : shellCalls(lang, code, envWord)) {
          const inner = scanShell(shell, { ...here, vars: new Map([...childVars, ...setsHome.map((name) => [name, DYNAMIC])]), depth: ctx.depth + 1, trail: [...ctx.trail, ...run.files] });
          found.deletes.push(...inner.deletes);
          found.discards.push(...inner.discards);
        }
        if (lang !== "sh") found.deletes.push(...codeDeletes(code, lang).map((d) => codeFinding(d, around, childVars, here)));
      }
    }
  }
  found.deletes = found.deletes.filter(Boolean);
  return found;
}

function treeRoot(cwd) {
  for (let dir = cwd; !isHomeOrAbove(dir, HOME); dir = dirname(dir)) if (existsSync(join(dir, ".git"))) return dir;
  return isHomeOrAbove(cwd, HOME) ? null : cwd;
}

/** The entries of a transcript file, a line that is not JSON skipped; null when the file cannot be read. */
function readEntries(file) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    return null;
  }
  return text.split("\n").flatMap((line) => {
    try {
      return [JSON.parse(line)].filter(Boolean);
    } catch {
      return [];
    }
  });
}

const toolUses = (entry) => (entry.type === "assistant" && Array.isArray(entry.message?.content) ? entry.message.content.filter((part) => part?.type === "tool_use") : []);

/** What the session recorded: the owner's messages, typed or queued, from the main transcript; from the actor's own (a subagent: its own file) its earlier commands, those of them that ran with the time they started (`ran`), and what its tool calls printed (`outputs`). A list is null when its file cannot be read. */
function readSession(input, map) {
  const main = readEntries(input.transcript_path)?.filter((entry) => !entry.isSidechain);
  const own = input.agent_id ? readEntries(join(dirname(String(input.transcript_path)), String(input.session_id), "subagents", `agent-${input.agent_id}.jsonl`)) : main;
  const session = { owner: main ? [] : null, commands: own ? [] : null, ran: own ? [] : null, outputs: own ? [] : null, lastOwner: "", toolSinceOwner: false };
  const started = new Map();
  const current = norm(input.tool_input?.command || "");
  for (const entry of main || []) {
    const content = entry.message?.content, queued = entry.attachment;
    if (entry.type === "attachment") {
      if (queued?.type !== "queued_command" || queued.commandMode !== "prompt" || queued.origin?.kind !== "human" || typeof queued.prompt !== "string" || !queued.prompt) continue;
      session.owner.push(queued.prompt);
      session.lastOwner = queued.prompt;
    } else if (entry.type === "user" && !entry.isMeta) {
      const parts = typeof content === "string" ? [{ type: "text", text: content }] : Array.isArray(content) ? content : [];
      const typed = parts.some((p) => p?.type === "tool_result") ? "" : parts.filter((p) => p?.type === "text").map((p) => p.text).join("\n");
      const kind = entry.origin?.kind;
      if (!typed || (kind ? kind !== "human" : !ownerTyped(typed, map))) continue;
      session.owner.push(typed);
      session.lastOwner = typed;
      session.toolSinceOwner = false;
    } else if (toolUses(entry).length) session.toolSinceOwner = true;
  }
  for (const entry of own || []) {
    for (const part of toolUses(entry)) {
      if (part.name !== "Bash" || typeof part.input?.command !== "string" || part.id === input.tool_use_id || norm(part.input.command) === current) continue;
      session.commands.push(part.input.command);
      started.set(part.id, { command: part.input.command, at: Date.parse(entry.timestamp) });
    }
    for (const part of entry.type === "user" && Array.isArray(entry.message?.content) ? entry.message.content : []) {
      const text = part?.type !== "tool_result" ? null : typeof part.content === "string" ? part.content : (Array.isArray(part.content) ? part.content : []).map((piece) => piece?.text || "").join("\n");
      if (text === null || entry.toolDenialKind || text.includes(map.mark)) continue;
      session.outputs.push(text);
      if (started.has(part.tool_use_id)) session.ran.push(started.get(part.tool_use_id));
    }
  }
  return session;
}

function answer(description, map) {
  const body = /^\s*ACK:([\s\S]*)$/.exec(String(description || ""))?.[1];
  if (body === undefined) return null;
  const keys = [...new Set(map.acts.flatMap((act) => (act.rounds || []).flatMap((round) => round.fields || round.anyOf)))];
  const marks = [...body.matchAll(new RegExp(`(?:^|;)\\s*(${keys.join("|")})=`, "g"))], fields = new Map();
  marks.forEach((mark, n) => fields.set(mark[1], body.slice(mark.index + mark[0].length, n + 1 < marks.length ? marks[n + 1].index : body.length).trim()));
  return fields;
}

/** The text of the first round whose fields are missing, empty or fail their check; null when every round passes. A field without a check passes when it is not the placeholder. */
function openRound(act, ack, check, map, values) {
  for (const round of act.rounds) {
    const wanted = round.fields || round.anyOf, given = wanted.filter((field) => ack?.get(field));
    if (round.fields ? given.length < wanted.length : given.length === 0) return fill(round.text, values);
    for (const field of given) {
      const failed = /^<.*>$/.test(ack.get(field)) ? "placeholder" : check[field]?.(ack.get(field));
      if (failed) return fill(map.retry, { FAILED: fill(map.failed[failed], { ...values, MIN: map.limits.quoteMin }) });
    }
  }
  return null;
}

function ownerQuote(value, session, map) {
  const quote = norm(value);
  if (!session.owner) return null;
  if (session.owner.some((text) => norm(text) === quote)) return null;
  if ([...quote].length < map.limits.quoteMin) return "quote-short";
  return session.owner.some((text) => norm(text).includes(quote)) ? null : "owner-unseen";
}

/** Null when the quote stands in an earlier command and holds a simple command (the one `find -exec` runs counts as one), or a redirect, that names the target, written out or through a variable the quote assigned, and is more than a look. */
function makerQuote(value, session, target, map) {
  const quote = norm(value), assigned = new Map();
  const names = (word) => word.replace(SHELL_VAR, (ref, braced, _modifier, plain) => assigned.get(braced || plain) ?? ref).includes(basename(target));
  if (!session.commands) return null;
  if (!session.commands.some((command) => norm(command).includes(quote))) return "command-unseen";
  const commands = lex(value).segs.flatMap((words) => {
    const exec = words.findIndex((word) => FIND_EXEC.includes(word));
    return exec < 0 ? [words] : [words.slice(0, exec), words.slice(exec + 1)];
  });
  const makes = commands.map(headOf).some(({ assigns, head, args }) => {
    const made = !map.lookHeads.includes(head) && args.some(names);
    for (const [name, text] of assigns) assigned.set(name, text);
    return made;
  });
  return makes || [...value.matchAll(/>\s*(\S+)/g)].some((to) => names(to[1])) ? null : "command-other";
}

function gitLines(dir, args, ms) {
  const r = spawnSync("git", ["--no-optional-locks", "-c", "core.fsmonitor=false", "-c", "core.quotePath=false", ...args], { cwd: dir, encoding: "utf8", timeout: ms, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] });
  return r.status === 0 ? r.stdout.split("\n").filter(Boolean) : null;
}

function askDelete(found, ack, ctx, seen) {
  const map = ctx.map, act = actOf(map, "delete-target"), target = ack?.get("target") ? resolve(ack.get("target")) : "";
  const check = {
    target: (value) => {
      if (!value.startsWith("/") || /[$~`]/.test(value)) return "target-not-absolute";
      if (classify(target, ctx, false) === "refuse") return "target-refused";
      return !found.path ? "target-unbound" : target !== found.path ? "target-other" : null;
    },
    "made-by": (value) => makerQuote(value, seen(), target, map),
    owner: (value) => ownerQuote(value, seen(), map),
  };
  return openRound(act, ack, check, map, { WHAT: found.what, PATH: target, BIND: found.path ? "" : act.bind });
}

function askDiscard(found, ack, ctx, seen) {
  const map = ctx.map, act = actOf(map, "discard-work");
  const status = found.loss !== "remote" && inScratch(found.dir, map) ? null : gitLines(found.dir, ["status", "--porcelain"], map.limits.gitMs);
  if (!status) return null;
  const paths = status.map((line) => line.slice(3).split(" -> ").pop().replace(/^"|"$/g, "").replace(/\/$/, "")).filter(Boolean);
  if (found.loss === "tree" && paths.length === 0) return null;
  const check = {
    lose: (value) => {
      const refs = found.refs.length || found.loss === "tree" ? found.refs : gitLines(found.dir, ["symbolic-ref", "--short", "-q", "HEAD"], map.limits.gitMs) || [];
      return [...refs, ...paths, ...paths.map((path) => basename(path))].some((name) => name && namesWhole(value, name)) ? null : "lose-unseen";
    },
    owner: (value) => ownerQuote(value, seen(), map),
  };
  return openRound(act, ack, check, map, { VERB: found.verb, LOSS: act.loss[found.loss] });
}

/** Whether `quote` holds a search command (`reach.search`) that names a delete call (`reach.deletes`) and stands whole, word for word, as a simple command of an earlier command. The quote ends where the answer ends, or at a full stop that a capitalised word follows: the call's own description may go on there. */
function searched(quote, commands, reach) {
  const search = new RegExp(reach.search), names = new RegExp(reach.deletes, "i");
  const simple = (text) => lex(text).segs.map((words) => [headOf(words).head, ...headOf(words).args]), same = (a, b) => a.length === b.length && a.every((word, n) => word === b[n]);
  const quotes = [quote, ...[...quote.matchAll(/(?<=\S)\.\s+(?=\p{Lu})/gu)].map((stop) => quote.slice(0, stop.index))];
  return quotes.flatMap(simple).some((own) => search.test(own.join(" ")) && own.slice(1).some((word) => !word.startsWith("-") && names.test(word)) && commands.some((earlier) => earlier.includes(own[0]) && simple(earlier).some((words) => same(words, own))));
}

/** The round for the first run in a command that is a test, an installer, a CI step's command, inline code or a script that deletes, or any run behind a set or dropped environment; null when that entry already ran in this session, its file unchanged since, with the environment left alone. Inline code that deletes is asked about every time. A new home counts only as an assignment the reader found in front of the run or in an earlier `export` (`sets`); a cited line must hold a delete, overwrite or kill by the patterns of its language or by name (`reach`). */
function askRun(command, ack, ctx, seen) {
  const map = ctx.map, runs = JSON.parse(readFileSync(ROUTES_PATH, "utf8")).runs, read = runReader(runs, ctx.cwd);
  const run = read(command).find((found) => found.env || !/-(?:writes|unread)$/.test(found.kind));
  if (!run) return null;
  const changedSince = (at) => {
    try {
      return statSync(resolve(ctx.cwd, run.script)).mtimeMs > at;
    } catch {
      return false;
    }
  };
  if (!run.env && run.kind !== "inline-deletes" && seen().ran?.some((earlier) => read(earlier.command).some((found) => found.entry === run.entry) && !changedSince(earlier.at))) return null;
  const named = new RegExp(`${map.reach.deletes}|${map.reach.others}`, "i");
  const cited = (file, line) => (file === "inline" ? run.code : readScript(resolve(ctx.cwd, file), map.limits.scriptBytes))?.replace(/\n$/, "").split("\n")[line - 1] ?? null;
  const reaches = (file, text) => {
    const own = runs.inline[file === "inline" ? run.lang : SCRIPT_LANG[extname(file)] || "sh"];
    return named.test(text) || new RegExp(`${own.deletes}|${own.writes}`).test(text);
  };
  const freshHome = run.sets.some(([name, value]) => map.homeNames.includes(name) && value.startsWith("$(mktemp -d"));
  const check = {
    home: (value) => {
      const path = value.split(/\s/)[0].replace(/(?<=.)\/+$/, "");
      if (freshHome) return null;
      const cite = /^([^\s,;:]+):(\d+)\b/.exec(value);
      if (cite) return map.homeNames.some((name) => setsLine(name, cited(cite[1], Number(cite[2])) ?? "")) ? null : "home-cite-other";
      if (!path.startsWith("/")) return "home-not-absolute";
      const printed = new RegExp(`(?<![\\w/.~-])${literal(path)}(?![\\w/.-])`);
      return !seen().outputs || [command, ...seen().outputs].some((text) => printed.test(text)) ? null : "home-unseen";
    },
    deletes: (value) => {
      const search = /^none\b/i.test(value) ? value.replace(/^none[\s:,;-]*/i, "") : null, cites = [...value.matchAll(/([^\s,;:]+):(\d+)/g)];
      if (search !== null) return !seen().commands || searched(search, seen().commands, map.reach) ? null : "search-unseen";
      if (!cites.length) return "deletes-shape";
      const lines = cites.map(([, file, line]) => [file, cited(file, Number(line))]);
      return lines.some(([, text]) => text === null) ? "cite-unseen" : lines.every(([file, text]) => reaches(file, text)) ? null : "cite-other";
    },
  };
  return openRound(actOf(map, "test-run"), ack, check, map, { WHAT: runs.labels[run.kind], ENTRY: [...run.entry].slice(0, map.limits.quoteChars).join("") });
}

/** The deletes and git discards a command holds, the context they were read in, and the refusal text when one of the deletes is a `delete-home`. */
function scanCommand(command, cwd, map) {
  const ctx = { map, home: HOME, cwd, eff: cwd, tree: treeRoot(cwd), vars: new Map(), depth: 0, trail: [], what: actOf(map, "delete-target").what };
  const found = PREFILTER.test(command) ? scanShell(command, ctx) : { deletes: [], discards: [] }, refused = found.deletes.find((f) => f.row === "delete-home"), act = actOf(map, "delete-home");
  return { ctx, found, refusal: refused ? fill(act.text, { WHAT: refused.what, EXIT: fill(act.exits[refused.exit], { NAME: refused.name }) }) : null };
}

/** Antigravity `PreToolUse`: the `delete-home` refusal only. The other rows ask for an answer in a Bash description, which no call there has. */
function antigravityRefusal(input) {
  const call = agyCommand(input);
  if (!call) return null;
  const map = JSON.parse(readFileSync(MAP_PATH, "utf8")), { refusal } = scanCommand(call.command, call.cwd, map);
  return refusal ? { decision: "deny", reason: `${map.mark} ${refusal}` } : null;
}

function criticalAct(input, map) {
  const { ctx, found, refusal } = scanCommand(input.tool_input.command, resolve(input.cwd || process.cwd()), map);
  const deny = (text) => ({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: `${map.mark} ${text}` } });
  if (refusal) return deny(refusal);
  const ack = answer(input.tool_input.description, map);
  let session;
  const seen = () => (session ??= readSession(input, map));
  const open = (found.deletes[0] && askDelete(found.deletes[0], ack, ctx, seen)) || found.discards.map((discard) => askDiscard(discard, ack, ctx, seen)).find(Boolean) || askRun(input.tool_input.command, ack, ctx, seen);
  return open ? deny(open) : null;
}

const moment = (map, id) => map.moments.find((m) => m.id === id);
const disputed = (text, map) => moment(map, "disputed-turn").marks.some((mark) => text.replace(CODE_SPAN, " ").includes(mark));
const ownerTyped = (text, map) => !map.notOwner.some((prefix) => text.trimStart().startsWith(prefix));

function disputedTurn(input, map) {
  const prompt = String(input.prompt || ""), turn = moment(map, "disputed-turn");
  if (!ownerTyped(prompt, map) || !disputed(prompt, map)) return null;
  const items = turn.ask.map((id, n) => `${n + 1}. ${map.questions[id].text} (${map.questions[id].rule})`);
  return { hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: [`${map.mark} ${turn.text}`, ...items].join("\n") } };
}

function uncheckedState(input, map) {
  const state = moment(map, "unchecked-state"), words = new RegExp(state.stateWords.join("|"), "iu"), denies = new RegExp(state.denialWords.join("|"), "iu"), reply = String(input.last_assistant_message || "").normalize("NFC");
  const sentences = reply.split(/\n+/).flatMap((line) => line.split(/(?<=[.!?])\s+/)).map((s) => s.replace(/^[\s>*#-]+/, "").trim()).filter((s) => words.test(s) && !denies.test(s));
  if (input.stop_hook_active || !sentences.length) return null;
  const session = readSession(input, map);
  if (!session.lastOwner) return null;
  const why = !session.toolSinceOwner ? "no-tool" : disputed(session.lastOwner, map) ? "disputed" : null;
  if (!why) return null;
  const quotes = [...new Set(sentences)].slice(0, map.limits.quotes).map((s) => `"${[...s].length > map.limits.quoteChars ? [...s].slice(0, map.limits.quoteChars).join("") + "…" : s}"`);
  const rules = [...new Set(state.ask.map((id) => map.questions[id].rule))].join(", ");
  const text = fill(state.text, { WHY: state.why[why], QUOTES: quotes.join(" · "), ASK: state.ask.map((id) => map.questions[id].text).join(" ") });
  return { decision: "block", reason: `${map.mark} ${text} (${rules})` };
}

function main() {
  if (process.env.AKI_ASK === "0") return null;
  const input = JSON.parse(readFileSync(0, "utf8")), event = input.hook_event_name;
  if (input.toolCall) return antigravityRefusal(input);
  if (event === "PreToolUse") {
    if (input.tool_name !== "Bash" || typeof input.tool_input?.command !== "string") return null;
    return criticalAct(input, JSON.parse(readFileSync(MAP_PATH, "utf8")));
  }
  if (event === "UserPromptSubmit") return disputedTurn(input, JSON.parse(readFileSync(MAP_PATH, "utf8")));
  return event === "Stop" ? uncheckedState(input, JSON.parse(readFileSync(MAP_PATH, "utf8"))) : null;
}

let verdict = null;
try {
  verdict = main();
} catch {
  verdict = null;
}
if (verdict) process.stdout.write(JSON.stringify(verdict));
