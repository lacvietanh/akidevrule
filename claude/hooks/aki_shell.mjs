// Shell text reader shared by aki-ask.mjs and aki-route-guard.mjs: the words and heads of a command, and the runs it holds. Reads text only; never runs, expands or evaluates it. Design: docs/arch/ask-back.md
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, extname, isAbsolute, join, resolve } from "node:path";

const SKIP_WORDS = new Set(["if", "then", "elif", "else", "do", "while", "until", "{", "}", "!", "fi", "done", "esac", "]", "]]"]);
const WRAPPERS = new Map([["sudo", /^-[A-Za-z]*[ughpCDRTUrt]$|^--(?:user|group|host|prompt|chdir|role|type|other-user|close-from|command-timeout)$/], ["env", /^-[A-Za-z]*[uCS]$|^--(?:unset|chdir|split-string)$/], ["timeout", /^-[A-Za-z]*[ks]$|^--(?:kill-after|signal)$/], ["exec", /^-[A-Za-z]*a$/], ["command", null], ["builtin", null], ["nice", /^-n$|^--adjustment$/], ["ionice", /^-[cnpPu]$|^--(?:class|classdata|pid|pgid|uid)$/], ["nohup", null], ["setsid", null], ["time", null], ["rtk", null]]);
const RUNNERS = new Set(["npx", "bunx", "pnpx"]);
export const INTERPRETERS = { node: "js", nodejs: "js", bun: "js", deno: "js", tsx: "js", python: "py", python3: "py", bash: "sh", sh: "sh", zsh: "sh" };
// Python reads `-c` at the end of a cluster of its flags that take no value, and the rest of that word as the code.
const INLINE_FLAG = { js: /^(?:-e|-p|-pe)$|^--(?:eval|print)(?:=|$)/, py: /^-[bBdEhiIOPqRsSuvVx]*c/, sh: /^-[A-Za-z]*c$/ };
export const SCRIPT_LANG = { ".js": "js", ".mjs": "js", ".cjs": "js", ".ts": "js", ".py": "py", ".sh": "sh", ".bash": "sh" };
const VALUE_FLAG = { js: /^(?:-r|--require|--import|--loader|--experimental-loader|-C|--conditions|--env-file|--watch-path)$/, py: /^-[WX]$/, sh: /^-[A-Za-z]*o$|^--(?:rcfile|init-file)$/ };
const NO_SCRIPT_FLAG = { js: /^(?:-c|--check)$/, py: /^-m$/, sh: /^-n$/ };
const SUBCOMMAND = { deno: "run", bun: "run", tsx: "watch" };
const SOURCING = new Set(["source", "."]);
const STDIN = "-";
const FILE_WORD = /[/$~]|\.\w+$/;
const SHELL_CALL = {
  js: /(?:(?<![.\w$])|(?:child_process|cp|Bun|\))\.)(?:exec|execSync|execFile|execFileSync|spawn|spawnSync)\s*\(/g,
  py: /\b(?:os\.(?:system|popen|exec[lv]p?e?)|subprocess\.(?:run|call|check_call|check_output|Popen|getoutput|getstatusoutput)|Popen|check_call|check_output)\s*\(/g,
};
const DECODES = /b64decode|decodebytes|['"`]base64['"`]|\batob\s*\(/;
const BASE64_LITERAL = /(['"`])([\w+/=\s-]{10,})\1/g;
const PROGRAM_WORD = /\b(?:import|require|const|let|var|def|function)\b/;
const ESCAPED = { n: "\n", t: "\t" };
const LIST_SPAN = 4000;
const HEAD_WINDOW = 6;
const HOME = homedir();
const langOf = (name) => (Object.hasOwn(INTERPRETERS, name) ? INTERPRETERS[name] : undefined);
const HEREDOC_OPEN = /<<(?<!<<<)(?<!\(\([^)\n]{0,200}<<)-?[ \t]*((?:\\.|'[^'\n]*'|"[^"\n]*"|[^\s;&|<>()'"\\])+)([^\n]*)\n/g;

/** A value of an Antigravity call's arguments: the string it encodes when it is one whole JSON string, else as it stands, since a command may start and end with a quote of its own. */
function agyText(value) {
  if (!value.startsWith('"') || !value.endsWith('"')) return value;
  try {
    const parsed = JSON.parse(value);
    return typeof parsed === "string" ? parsed : value;
  } catch {
    return value;
  }
}

/** The command of an Antigravity `run_command` call and the folder it runs in; null for any other call. Never the hook's own working directory: Antigravity starts a hook in the folder of its hooks.json. */
export function agyCommand(input) {
  const { name, args } = input.toolCall || {};
  if (name !== "run_command" || typeof args?.CommandLine !== "string") return null;
  return { command: agyText(args.CommandLine), cwd: resolve(input.cwd || input.workspacePaths?.[0] || HOME, agyText(args.Cwd || "")) };
}

/** Split shell text into simple commands of words; heredoc bodies (the tag a plain, quoted or backslashed word) and the word of a `<<<` become `__HD<n>__` words, redirect targets are dropped, a word holding an unquoted brace list is noted in `braced`. `stdin` tells what a simple command reads as standard input: the file word of its `<`, or "" for a pipe. */
export function lex(text) {
  const docs = [], braced = new Set(), unclosed = new Set(), stdin = new Map();
  let src = "", at = 0;
  for (const start of text.matchAll(HEREDOC_OPEN)) {
    const tag = start[1].replace(/\\(.)|['"]/g, "$1");
    if (start.index < at || unclosed.has(tag)) continue;
    const bodyAt = start.index + start[0].length, lines = text.slice(bodyAt).split("\n"), end = lines.findIndex((line) => line.trim() === tag);
    if (end < 0) {
      unclosed.add(tag);
      continue;
    }
    src += `${text.slice(at, start.index)} __HD${docs.push(lines.slice(0, end).join("\n")) - 1}__ ${start[2]}\n`;
    at = bodyAt + lines.slice(0, end + 1).join("\n").length;
  }
  src += text.slice(at);
  const segs = [];
  let seg = [], word = "", open = false, redirect = "", list = 0, piped = false;
  const endWord = () => {
    if (open && !redirect) {
      seg.push(word);
      if (list === 3) braced.add(word);
    }
    if (open && redirect === "<") stdin.set(seg, word);
    if (open && redirect === "<<<") seg.push(`__HD${docs.push(word) - 1}__`);
    if (open) redirect = "";
    word = "";
    open = false;
    list = 0;
  };
  const endSeg = () => {
    endWord();
    redirect = "";
    if (seg.length) {
      if (piped && !stdin.has(seg)) stdin.set(seg, "");
      segs.push(seg);
      piped = false;
    }
    seg = [];
  };
  for (let i = 0; i < src.length; ) {
    const c = src[i];
    if (c === "'") {
      let j = src.indexOf("'", i + 1);
      if (j < 0) j = src.length;
      word += src.slice(i + 1, j);
      open = true;
      i = j + 1;
    } else if (c === '"') {
      let j = i + 1;
      for (; j < src.length && src[j] !== '"'; j++) {
        if (src[j] === "\\" && j + 1 < src.length) j++;
        word += src[j];
      }
      open = true;
      i = j + 1;
    } else if (c === "\\" && i + 1 < src.length) {
      if (src[i + 1] !== "\n") {
        word += src[i + 1];
        open = true;
      }
      i += 2;
    } else if (src.startsWith("$(", i)) {
      let depth = 0, j = i + 1;
      for (; j < src.length; j++) {
        if (src[j] === "(") depth++;
        else if (src[j] === ")" && --depth === 0) break;
      }
      word += src.slice(i, j + 1);
      open = true;
      i = j + 1;
    } else if (c === "`") {
      let j = src.indexOf("`", i + 1);
      if (j < 0) j = src.length;
      word += src.slice(i, j + 1);
      open = true;
      i = j + 1;
    } else if (c === " " || c === "\t") {
      endWord();
      i++;
    } else if (c === "#" && !open) {
      const j = src.indexOf("\n", i);
      i = j < 0 ? src.length : j;
    } else if (";\n|&()".includes(c)) {
      endSeg();
      piped ||= c === "|" && src[i + 1] !== "|" && src[i - 1] !== "|";
      i++;
    } else if (c === "<" || c === ">") {
      if (open && /^\d+$/.test(word)) open = false;
      endWord();
      const from = i;
      while (i < src.length && "<>&".includes(src[i])) i++;
      redirect = src.slice(from, i);
    } else {
      if (c === "{" && src[i - 1] !== "$") list ||= 1;
      else if ((c === "," && list === 1) || (c === "}" && list === 2)) list++;
      word += c;
      open = true;
      i++;
    }
  }
  endSeg();
  return { segs, docs, braced, stdin };
}

export function headOf(words) {
  const assigns = [];
  let i = 0;
  for (; i < words.length; i++) {
    const assign = /^([A-Za-z_]\w*)=([\s\S]*)$/.exec(words[i]);
    if (assign) assigns.push([assign[1], assign[2]]);
    else if (WRAPPERS.has(words[i]) || RUNNERS.has(words[i])) {
      const wrapper = words[i], takesValue = WRAPPERS.get(wrapper);
      while (i + 1 < words.length && words[i + 1].startsWith("-")) {
        i++;
        if (takesValue?.test(words[i])) i++;
      }
      if (wrapper === "timeout") i++;
    } else if (!SKIP_WORDS.has(words[i])) break;
  }
  return { assigns, lead: words.slice(0, i), first: words[i] || "", head: basename(words[i] || ""), args: words.slice(i + 1) };
}

/** The simple commands that the `run:` blocks of the nearest workflow folder hold, each as its head and arguments joined by one space; one that is handed a heredoc is left out, since its text is the body. */
function workflowCommands(folder, cwd) {
  const commands = new Set();
  let dir = cwd;
  while (!existsSync(join(dir, folder)) && dir !== dirname(dir)) dir = dirname(dir);
  try {
    for (const name of readdirSync(join(dir, folder)).filter((file) => /\.ya?ml$/.test(file))) {
      const lines = readFileSync(join(dir, folder, name), "utf8").split("\n");
      for (let n = 0; n < lines.length; n++) {
        const key = /^([ \t-]*)run:[ \t]*(.*)$/.exec(lines[n]);
        if (!key) continue;
        let body = key[2];
        if (/^[|>][+-]?\s*$/.test(body)) {
          body = "";
          while (n + 1 < lines.length && (!lines[n + 1].trim() || lines[n + 1].search(/\S/) > key[1].length)) body += lines[++n] + "\n";
        }
        for (const words of lex(body).segs) {
          const { head, args } = headOf(words);
          if (head && !args.some((arg) => arg.startsWith("__HD"))) commands.add([head, ...args].join(" "));
        }
      }
    }
  } catch {
    /* no workflow folder, or one that cannot be read: no command counts as a CI step */
  }
  return commands;
}

/** The text of a regular file of at most `limit` bytes; null when it is absent, unreadable or larger. */
export function readScript(path, limit) {
  try {
    const stat = statSync(path);
    return stat.isFile() && stat.size <= limit ? readFileSync(path, "utf8") : null;
  } catch {
    return null;
  }
}

/** The file a shell word names from `dir`; null when only running the command could tell: a variable, a substitution, a name pattern, another user's home, or a relative word after a `cd` that could not be followed. */
function fileOf(dir, word) {
  if (/[$`*]/.test(word) || /^~[^/]/.test(word) || word === "-") return null;
  const path = word.startsWith("~") ? join(HOME, word.slice(1)) : word;
  return isAbsolute(path) ? resolve(path) : dir === null ? null : resolve(dir, path);
}

/** The texts of the `$(…)` substitutions a shell word holds, outermost only. */
function substitutions(word) {
  const texts = [];
  for (let start = word.indexOf("$("); start >= 0; start = word.indexOf("$(", start)) {
    let depth = 0, end = start + 1;
    for (; end < word.length; end++) {
      if (word[end] === "(") depth++;
      else if (word[end] === ")" && --depth === 0) break;
    }
    texts.push(word.slice(start + 2, end));
    start = end;
  }
  return texts;
}

/** A whole string literal of JS or Python at `at`: its text and where it ends; null for anything else, a template that interpolates and an f-string included. */
function stringLiteral(code, at) {
  const open = /^[rRbBuU]{0,2}('''|"""|['"`])/.exec(code.slice(at, at + 5));
  if (!open) return null;
  let text = "";
  for (let i = at + open[0].length; i < code.length; i++) {
    if (code.startsWith(open[1], i)) return { text, end: i + open[1].length };
    if (open[1] === "`" && code.startsWith("${", i)) return null;
    text += code[i] === "\\" && i + 1 < code.length ? (ESCAPED[code[++i]] ?? code[i]) : code[i];
  }
  return null;
}

/** The elements of the list literal that opens at `at`, as source text; null when it does not close within LIST_SPAN characters. */
function listItems(code, at) {
  const items = [];
  let depth = 0, quote = "", from = at + 1;
  for (let i = from; i < code.length && i < at + LIST_SPAN; i++) {
    const c = code[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
    } else if (c === '"' || c === "'" || c === "`") quote = c;
    else if ("([{".includes(c)) depth++;
    else if ((c === "," && depth === 0) || (")]}".includes(c) && depth-- === 0)) {
      items.push(code.slice(from, i).trim());
      if (c !== ",") return items.filter(Boolean);
      from = i + 1;
    }
  }
  return null;
}

/** The shell texts that the process-starting calls of JS or Python code are handed as literals: a string as it stands, a program with a list of arguments as its words. `computed` gives the shell word of a list element that is no literal; without one the element is left out. A command that the code builds at run time is not seen. */
export function shellCalls(lang, code, computed = () => null) {
  const texts = [], skip = (at) => at + /^\s*/.exec(code.slice(at, at + LIST_SPAN))[0].length;
  const quoted = (text) => (/^[\w@%+=:,./-]+$/.test(text) ? text : `'${text.replace(/'/g, "'\\''")}'`);
  const word = (item) => {
    const literal = stringLiteral(item, 0);
    return literal?.end === item.length ? quoted(literal.text) : computed(item);
  };
  for (const call of code.matchAll(SHELL_CALL[lang])) {
    let at = skip(call.index + call[0].length);
    const program = stringLiteral(code, at);
    if (program) at = skip(program.end);
    if (program && code.startsWith(".split()", at)) at = skip(at + 8);
    if (program && code[at] !== "," && code[at] !== ")") continue;
    if (program && code[at] === ",") at = skip(at + 1);
    const items = code[at] === "[" ? listItems(code, at) : null;
    if (!items) {
      if (program) texts.push(program.text);
      continue;
    }
    const words = items.map(word).filter(Boolean);
    texts.push((program && quoted(program.text) !== words[0] ? [quoted(program.text), ...words] : words).join(" "));
  }
  return texts;
}

/** The texts that the base64 literals of code hold, each as `[language, text]` for every language it may be in, since what decodes it may run it, write it to a script or hand it to a shell. None when the code decodes nothing; a literal that holds no text (an image) is left out. */
export function decodedCode(code) {
  if (!DECODES.test(code)) return [];
  return [...code.matchAll(BASE64_LITERAL)].flatMap(([, , literal]) => {
    let text;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.from(literal, "base64"));
    } catch {
      return [];
    }
    if (/[\0-\x08\x0e-\x1f]/.test(text)) return [];
    return ["js", "py", ...(PROGRAM_WORD.test(text) ? [] : ["sh"])].map((lang) => [lang, text]);
  });
}

/** The code that argument `i` hands an interpreter inline: what stands behind the flag in the same word (`--eval=…`, Python's `-c…`), else the next argument; null when that argument is no inline flag. */
export function inlineCode(lang, args, i) {
  const flag = INLINE_FLAG[lang].exec(args[i]);
  return flag ? args[i].slice(flag[0].length) || args[i + 1] || "" : null;
}

/** The word that names the script file an interpreter is handed to run, STDIN when it names none and so reads standard input; undefined when it takes inline code, a heredoc or a module, only checks syntax, or is given a subcommand that names no file. */
function scriptWord(head, lang, args) {
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === STDIN) return STDIN;
    if (arg.startsWith("__HD") || inlineCode(lang, args, i) !== null || NO_SCRIPT_FLAG[lang].test(arg)) return undefined;
    if (arg.startsWith("-")) {
      if (VALUE_FLAG[lang].test(arg)) i++;
    } else if (arg !== SUBCOMMAND[head]) return SUBCOMMAND[head] && !/[./]/.test(arg) ? undefined : arg;
  }
  return STDIN;
}

/** The language of a file started by its path, from its `#!` line; null when that names no interpreter listed here or the file cannot be opened. */
function startedLang(file) {
  try {
    if (!statSync(file).isFile()) return null;
    const fd = openSync(file, "r"), bytes = Buffer.alloc(128);
    let size = 0;
    try {
      size = readSync(fd, bytes, 0, bytes.length, 0);
    } finally {
      closeSync(fd);
    }
    const words = (/^#![ \t]*(.*)/.exec(bytes.toString("latin1", 0, size))?.[1] || "").trim().split(/[ \t]+/);
    const name = basename(words[0]) === "env" ? words.slice(1).find((word) => !word.startsWith("-")) : words[0];
    return langOf(basename(name || "")) ?? null;
  } catch {
    return null;
  }
}

/** The `scripts` of the nearest `package.json` at or above `dir`, with that file; null when none can be read. */
function packageScripts(dir, limit) {
  let at = dir;
  while (!existsSync(join(at, "package.json")) && at !== dirname(at)) at = dirname(at);
  const file = join(at, "package.json");
  try {
    return { file, scripts: JSON.parse(readScript(file, limit)).scripts || {} };
  } catch {
    return null;
  }
}

/** A reader for the runs a command holds, as `runs` of payload/route-map.json defines them: a test command, with a package manager's options in front of its subcommand (`runs.packageLead`), or any tool's `test` subcommand (`runs.toolTest`); a file with a test or installer name that an interpreter is handed, takes from a `<` redirect, sources (`source` or `.` in front of a word that looks like a file) or that is started itself; a command of a workflow `run:` block; inline code, or a script file under any other name, that writes or deletes; a script that cannot be read: a file, unless the command itself writes it from a heredoc, which is then its text, or the standard input of an interpreter behind a pipe (`remote`: no file is read, they may be on another machine). A package script (`npm run <name>`) and a shell script are read as the commands they hold, `runs.depth` levels deep and never twice on one path; a literal that JS or Python code hands to a process-starting call is read as the shell command it starts (`shellCalls`), a base64 literal that the code decodes as code too (`decodedCode`); an interpreter, test command or package script among another program's arguments is read from that word on, an argument that holds whitespace as shell text (it may be prose or a pattern, so no CI step, tool `test` subcommand or piped interpreter is taken from it), the command a reader starts (`runs.starters`: `find -exec`, `git bisect run`) from its first word, and a `$(…)` in a word as a command of its own. A command that reads, lists or searches (`runs.readers`) holds none. A script path is followed through `cd`, `~` and a variable that the same command assigns. `env` tells that the command sets or drops the environment for the run: an assignment or `env` in front of the program, or an earlier `export`, `unset` or assignment to a name of `envNames`; `sets` holds the assignments in front of the run's own command and of the commands that hold it, and the earlier `export`s. */
export function runReader(runs, cwd, { remote = false } = {}) {
  const ci = remote ? new Set() : workflowCommands(runs.workflows, cwd);
  const pattern = (re) => new RegExp(re.replace("{PACKAGE}", runs.packageLead));
  const envName = new RegExp(runs.envNames), reader = new RegExp(runs.readers), packageRun = pattern(runs.packageRun), toolTest = new RegExp(runs.toolTest);
  const commands = runs.commands.map(pattern), files = runs.files.map((file) => ({ kind: file.kind, re: new RegExp(file.re) }));
  const effect = (lang, code) => (new RegExp(runs.inline[lang].deletes).test(code) ? "deletes" : new RegExp(runs.inline[lang].writes).test(code) ? "writes" : null);
  const starts = (entry) => commands.some((re) => re.test(entry)) || packageRun.test(entry);
  const startedAt = (head, args) => {
    const hit = Object.hasOwn(runs.starters, head) ? new RegExp(runs.starters[head]).exec(args.join(" ")) : null;
    let end = -1;
    return hit ? args.findIndex((arg) => (end += arg.length + 1) === hit.index + hit[0].length) : -1;
  };
  const read = (text, from, trail, argument = false) => {
    const { segs, docs, stdin } = lex(text), found = [], exported = [];
    const writtenHere = (word) => docs.length > 0 && new RegExp(`>\\s*["']?${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=["'\\s]|$)`).test(text);
    const vars = new Map([["HOME", HOME]]), valueOf = (word) => word.replace(/\$(?:\{([A-Za-z_]\w*)\}|([A-Za-z_]\w*))/g, (ref, braced, plain) => vars.get(braced || plain) ?? ref);
    let dir = from, changed = false;
    const command = (words, outer) => {
      const { assigns, lead, first, head, args } = headOf(words), entry = [head, ...args].join(" "), lang = langOf(head) ?? (first === head && SOURCING.has(head) && FILE_WORD.test(args[0] ?? "") ? "sh" : undefined);
      for (const [name, value] of head ? [] : assigns) vars.set(name, valueOf(value));
      if ((head === "cd" || head === "pushd") && args[0]) dir = fileOf(dir, valueOf(args[0]));
      changed ||= runs.envWords.includes(head) || (!head && assigns.some(([name]) => envName.test(name)));
      const env = outer.env || changed || (Boolean(head) && assigns.length > 0) || lead.some((word) => runs.envWords.includes(word));
      const sets = [...outer.sets, ...exported, ...(head ? assigns : [])], within = { env, sets, stdin: outer.stdin };
      if (head === "export") exported.push(...headOf(args).assigns);
      if (!head || runs.quiet.includes(head)) return;
      const nest = (inner) => found.push(...inner.map((run) => ({ ...run, env: env || run.env, sets: [...sets, ...run.sets] })));
      const quoted = (word) => nest(read(word, dir, trail, true));
      const begun = startedAt(head, args);
      if (begun >= 0) return void (/\s/.test(args[begun + 1] ?? "") ? quoted(args[begun + 1]) : command(args.slice(begun + 1), within));
      if (reader.test(entry) || reader.test(words.join(" "))) return;
      const push = (kind, more) => found.push({ kind, entry, env, sets, ...more });
      const inline = lang ? args.map((_, i) => inlineCode(lang, args, i)).find((code) => code !== null) : undefined;
      const taken = lang ? scriptWord(head, lang, args) : first.includes("/") ? first : undefined, fed = lang !== undefined && taken === STDIN;
      const script = fed ? outer.stdin || undefined : taken, named = script === undefined ? undefined : valueOf(script), file = named === undefined ? undefined : fileOf(dir, named);
      const test = commands.some((re) => re.test(entry)) || (!argument && toolTest.test(entry) && effect("sh", `${head} `) === null);
      const kind = (named && files.find((known) => known.re.test(named))?.kind) || (test ? "test" : !argument && ci.has(entry) ? "ci" : null);
      if (kind) return void push(kind, { script: file ?? script });
      const pieces = [], before = found.length, name = packageRun.exec(entry)?.[1];
      let unread = !argument && fed && outer.stdin === "" && docs.length === 0;
      if (name !== undefined) {
        const pkg = remote || dir === null ? null : packageScripts(dir, runs.scriptBytes);
        if (typeof pkg?.scripts[name] === "string") pieces.push({ lang: "sh", code: pkg.scripts[name], origin: "script", file: pkg.file, key: `${pkg.file}#${name}`, where: dirname(pkg.file) });
        else unread = !pkg;
      }
      let docLang = lang;
      if (script !== undefined && !pieces.length && !unread) {
        const scriptLang = lang || SCRIPT_LANG[extname(script)] || (remote || file === null ? null : startedLang(file)), written = Boolean(scriptLang) && writtenHere(script);
        const code = scriptLang && !remote && file !== null ? readScript(file, runs.scriptBytes) : null;
        if (code !== null) pieces.push({ lang: scriptLang, code, origin: "script", file, key: file, where: dir });
        else unread = scriptLang !== null && !written;
        if (written) docLang = scriptLang;
      }
      if (docLang) pieces.push(...[script === undefined && inline, ...docs].filter(Boolean).map((code) => ({ lang: docLang, code, origin: "inline" })));
      pieces.push(...pieces.flatMap((piece) => (piece.lang === "sh" ? [] : decodedCode(piece.code).map(([codeLang, code]) => ({ ...piece, lang: codeLang, code })))));
      for (const { lang: codeLang, code, origin, file: codeFile, key, where } of pieces) {
        const shells = codeLang === "sh" ? [] : shellCalls(codeLang, code), effects = [effect(codeLang, code), ...shells.map((shell) => effect("sh", shell))];
        const inner = codeLang !== "sh" ? shells.flatMap((shell) => read(shell, origin === "inline" ? dir : where, trail)) : origin === "inline" ? read(code, dir, trail) : trail.includes(key) ? [] : trail.length >= runs.depth ? null : read(code, where, [...trail, key]);
        if (inner === null) unread = true;
        else nest(inner);
        const hit = inner?.length !== 0 ? null : effects.includes("deletes") ? "deletes" : effects.includes("writes") ? "writes" : null;
        if (hit) push(`${origin}-${hit}`, origin === "inline" ? { code, lang: codeLang } : { script: codeFile });
      }
      if (unread && found.length === before) push("script-unread", { script: file ?? script });
      const rest = script === undefined ? (lang ? [] : args) : lang ? args.slice(args.indexOf(script) + 1) : args;
      for (let i = 0; i < rest.length; i++) {
        const tail = rest.slice(i, i + HEAD_WINDOW).join(" ");
        if (/\s/.test(rest[i])) {
          quoted(rest[i]);
          continue;
        }
        if (runs.quiet.includes(rest[i]) || reader.test(tail)) break;
        if (langOf(basename(rest[i])) || starts(tail)) {
          command(rest.slice(i), within);
          break;
        }
      }
    };
    for (const words of segs) {
      command(words, { env: false, sets: [], stdin: stdin.get(words) });
      if (!reader.test(words.join(" "))) for (const code of words.flatMap(substitutions)) found.push(...read(code, dir, trail));
    }
    return found;
  };
  return (text) => read(text, cwd, []);
}
