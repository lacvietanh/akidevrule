#!/usr/bin/env node
// Installer smoke — the one command CI and a local run share: node scripts/test-install-smoke.mjs. It builds its own home folder and never reads HOME or USERPROFILE (test.B1, test.B2).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sandbox = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "akidevrule-smoke-"));
const home = path.join(sandbox, "home");
const childTmp = path.join(sandbox, "tmp");
const isInside = (dir, target) => { const rel = path.relative(dir, target); return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel); };
const removeOwned = (target) => {
  if (!isInside(sandbox, path.join(fs.realpathSync(path.dirname(target)), path.basename(target)))) throw new Error(`refusing to delete outside the smoke sandbox: ${target}`);
  fs.rmSync(target, { recursive: true, force: true });
};
const AMBIENT_KEEP = /^(?:PATH|PATHEXT|SYSTEMROOT|SYSTEMDRIVE|WINDIR|COMSPEC)$/i;
const childEnv = {
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => AMBIENT_KEEP.test(name))),
  HOME: home,
  USERPROFILE: home,
  XDG_CONFIG_HOME: path.join(home, ".config"),
  APPDATA: path.join(home, "AppData", "Roaming"),
  LOCALAPPDATA: path.join(home, "AppData", "Local"),
  TMPDIR: childTmp,
  TMP: childTmp,
  TEMP: childTmp,
  CLAUDE_CONFIG_DIR: "",
  CODEX_HOME: "",
  GIT_OPTIONAL_LOCKS: "0", // the installer's git status must not refresh this repository's index
};
// The installer asks GitHub for the latest version: every child looks up and connects to loopback only.
const noNetwork = path.join(childTmp, "no-network.cjs");
childEnv.NODE_OPTIONS = `--require "${noNetwork.replace(/\\/g, "/")}"`;
const NO_NETWORK = `const dns = require("node:dns"), net = require("node:net");
const lookup = dns.lookup, connect = net.Socket.prototype.connect;
const loopback = /^(?:localhost|127(?:\\.\\d+){3}|::1)$/;
const refusal = (host) => Object.assign(new Error("the smoke refuses the network: " + host), { code: "SMOKE_NO_NETWORK" });
dns.lookup = function (host, options, callback) {
  if (loopback.test(host)) return lookup.apply(this, arguments);
  process.nextTick(typeof options === "function" ? options : callback, refusal(host));
};
net.Socket.prototype.connect = function (...args) {
  const [first, second] = Array.isArray(args[0]) ? args[0] : args; // net.connect passes its arguments as one normalized array
  const to = typeof first === "object" ? first : typeof first === "string" && Number.isNaN(Number(first)) ? { path: first } : { host: typeof second === "string" ? second : undefined };
  const host = to.host || "localhost";
  if (to.path || loopback.test(host)) return connect.apply(this, args);
  process.nextTick(() => this.destroy(refusal(host)));
  return this;
};
`;

try {
  fs.mkdirSync(home);
  fs.mkdirSync(childTmp);
  fs.writeFileSync(noNetwork, NO_NETWORK);
  process.chdir(REPO_ROOT);
  const PROOF = `const os = require("node:os"), net = require("node:net");
require("node:dns").lookup("example.com", (error) => {
  const socket = net.connect({ host: "192.0.2.1", port: 9 });
  const done = (connection) => { clearTimeout(timer); socket.destroy(); process.stdout.write(JSON.stringify([os.homedir(), os.tmpdir(), error && error.code, connection])); };
  const timer = setTimeout(done, 1000, "no answer in 1 s");
  socket.once("error", (failure) => done(failure.code)).once("connect", () => done("connected"));
});`;
  const seen = spawnSync(process.execPath, ["-e", PROOF], { env: childEnv, encoding: "utf8" });
  const [seenHome, seenTmp, seenLookup, seenConnect] = seen.status === 0 ? JSON.parse(seen.stdout) : [];
  if (seenHome !== home || seenTmp !== childTmp || seenLookup !== "SMOKE_NO_NETWORK" || seenConnect !== "SMOKE_NO_NETWORK") throw new Error(`isolation not proven, nothing was run: a child process sees home ${JSON.stringify(seenHome)}, temp ${JSON.stringify(seenTmp)}, a lookup of a public name ${JSON.stringify(seenLookup)} and a connection to a literal address ${JSON.stringify(seenConnect)}, expected ${home}, ${childTmp} and SMOKE_NO_NETWORK twice`);
  const primary = path.join(home, ".claude");
  const envProfile = path.join(home, "claude-env");
  const flagProfile = path.join(home, "claude-flag");
  const brokenProfile = path.join(home, "claude-broken");
  const gemini = path.join(home, ".gemini");
  const agCliSettings = path.join(gemini, "antigravity-cli", "settings.json");
  const skillsJson = path.join(gemini, "config", "skills.json");
  const write = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };
  const run = (args, env = {}) => {
    const result = spawnSync(process.execPath, ["install.mjs", ...args], { cwd: process.cwd(), env: { ...childEnv, ...env }, encoding: "utf8" });
    if (result.error || result.status !== 0) throw new Error(result.error || result.stdout + result.stderr);
  };
  const ownHook = { type: "command", command: "node /own/hook.mjs" };
  const besideOurs = (name) => [{ matcher: "Bash", hooks: [{ type: "command", command: `node "/old/hooks/${name}.mjs"` }, ownHook] }];
  write(path.join(primary, "settings.json"), JSON.stringify({ unrelated: true, hooks: { SessionStart: besideOurs("aki-update-check"), PreToolUse: besideOurs("aki-route-guard"), Stop: besideOurs("aki-ask") } }));
  write(path.join(primary, "skills", "other", "SKILL.md"), "other\n");
  write(path.join(primary, "agents", "other.md"), "other\n");
  write(path.join(gemini, "GEMINI.md"), "# my unmanaged gemini\n");
  write(path.join(primary, "CLAUDE.md"), "# my own claude rules\n");
  write(path.join(gemini, "config", "agents", "other-agent", "agent.md"), "other\n");
  write(path.join(gemini, "config", "agents", "aki-challenger", "agent.md"), "hand-made\n");
  write(path.join(envProfile, "settings.json"), JSON.stringify({ environmentProfile: true }));
  write(path.join(flagProfile, "settings.json"), JSON.stringify({ flagProfile: true }));
  write(path.join(gemini, "settings.json"), JSON.stringify({ unrelated: true }));
  run([]);
  run([]);
  const keptGemini = fs.readdirSync(gemini).filter((n) => n.startsWith("GEMINI.md.akidevrule-backup-"));
  if (keptGemini.length !== 1 || fs.readFileSync(path.join(gemini, keptGemini[0]), "utf8") !== "# my unmanaged gemini\n") throw new Error(`unmanaged GEMINI.md kept backup did not survive 2 installs: ${keptGemini}`);
  const keptClaude = fs.readdirSync(primary).filter((n) => n.startsWith("CLAUDE.md.akidevrule-backup-"));
  if (keptClaude.length !== 1 || fs.readFileSync(path.join(primary, keptClaude[0]), "utf8") !== "# my own claude rules\n") throw new Error(`the user's own CLAUDE.md did not survive 2 installs as one kept backup: ${keptClaude}`);
  fs.appendFileSync(path.join(primary, "CLAUDE.md"), "- a line of my own below the import\n");
  run([], { CLAUDE_CONFIG_DIR: envProfile });
  const keptLines = fs.readdirSync(primary).filter((n) => n.startsWith("CLAUDE.md.akidevrule-backup-") && fs.readFileSync(path.join(primary, n), "utf8").endsWith("- a line of my own below the import\n"));
  if (keptLines.length !== 1) throw new Error(`a line the user added below the installed CLAUDE.md must survive the next install in one kept backup, found ${keptLines.length}`);
  const record = path.join(home, ".aki", "akidevrule", ".written.json");
  for (const file of [path.join(primary, "CLAUDE.md"), path.join(gemini, "GEMINI.md")]) {
    const keptOf = () => fs.readdirSync(path.dirname(file)).filter((n) => n.startsWith(`${path.basename(file)}.akidevrule-backup-`)).map((n) => fs.readFileSync(path.join(path.dirname(file), n), "utf8"));
    const survives = (text, when) => {
      const before = keptOf().length;
      write(file, text);
      run([]);
      if (!keptOf().includes(text) || keptOf().length !== before + 1) throw new Error(`${path.basename(file)} ${when}: the next install must keep that text in one backup`);
      run([]);
      if (keptOf().length !== before + 1) throw new Error(`${path.basename(file)} as an install wrote it must leave no backup behind`);
    };
    const installed = fs.readFileSync(file, "utf8");
    survives("my line above everything\n" + installed, "with a line above the title");
    survives(installed.replace("\n\n", "\n\nmy line in the middle\n\n"), "with a line in the middle");
    const undated = `${file}.akidevrule-backup-20260101-000000`;
    write(undated, "my text, saved by 3.9.0\n");
    write(`${file}.akidevrule-backup-20260102-000000`, "a later one\n");
    removeOwned(record);
    survives(installed, "from a release that kept no record of what it wrote");
  }
  if (process.platform !== "win32") {
    const linkedProfile = path.join(home, ".claude-linked");
    write(path.join(linkedProfile, "settings.json"), "{}\n");
    fs.symlinkSync(path.join(primary, "CLAUDE.md"), path.join(linkedProfile, "CLAUDE.md"));
    const copies = () => [primary, linkedProfile].flatMap((dir) => fs.readdirSync(dir)).filter((n) => n.startsWith("CLAUDE.md.akidevrule-backup-")).length;
    const before = copies();
    run([]);
    run([]);
    if (copies() !== before) throw new Error("two profiles that share one CLAUDE.md through a link must not leave a copy at every install");
    removeOwned(linkedProfile);
  }
  run(["--claude-dir", flagProfile]);
  for (const file of [path.join(primary, "CLAUDE.md"), path.join(envProfile, "CLAUDE.md"), path.join(flagProfile, "CLAUDE.md"), path.join(home, ".aki", "akidevrule", "RULE-agent-behavior.md"), path.join(primary, "hooks", "aki-route-guard.mjs"), path.join(primary, "hooks", "aki-compact-reread.mjs"), path.join(primary, "hooks", "aki-ask.mjs"), path.join(primary, "hooks", "aki_shell.mjs")]) if (!fs.existsSync(file)) throw new Error(`missing ${file}`);
  const hooksCfg = JSON.parse(fs.readFileSync(path.join(primary, "settings.json"))).hooks;
  for (const event of ["SessionStart", "PreToolUse", "Stop"]) {
    const own = hooksCfg[event].filter((e) => e.hooks.some((h) => h.command === ownHook.command));
    if (JSON.stringify(own) !== JSON.stringify([{ matcher: "Bash", hooks: [ownHook] }])) throw new Error(`a user's hook that shared an entry with ours on ${event} was lost or changed: ${JSON.stringify(own)}`);
  }
  const attribution = JSON.parse(fs.readFileSync(path.join(primary, "settings.json"))).attribution;
  if (!attribution || attribution.commit !== "" || attribution.pr !== "" || attribution.sessionUrl !== false) throw new Error(`attribution not turned off: ${JSON.stringify(attribution)}`);
  if (!hooksCfg.SessionStart.some((e) => e.matcher === "compact" && e.hooks.some((h) => h.command.includes("aki-compact-reread")))) throw new Error("compact SessionStart hook not registered");
  const routeMap = JSON.parse(fs.readFileSync(path.join(home, ".aki", "akidevrule", "route-map.json"), "utf8"));
  if (!Array.isArray(routeMap.routes) || routeMap.routes.length === 0) throw new Error("route-map.json has no routes");
  const guardMatchers = (matcher) => (hooksCfg.PreToolUse || []).filter((e) => e.matcher === matcher && e.hooks.some((h) => h.command.includes("aki-route-guard.mjs")));
  for (const matcher of ["Read", "Edit|MultiEdit|Write|NotebookEdit", "^mcp__.+__(?:edit_file|write_file|move_file)$", "^(?:Bash|mcp__.+__(?:run_cmd|task_start))$"]) if (guardMatchers(matcher).length !== 1) throw new Error(`aki-route-guard must be registered exactly once for PreToolUse ${matcher}, found ${guardMatchers(matcher).length}`);
  const askEntries = (event, matcher) => (hooksCfg[event] || []).filter((e) => e.matcher === matcher && e.hooks.some((h) => h.command.includes("aki-ask.mjs"))).length;
  const askCounts = [askEntries("PreToolUse", "Bash"), askEntries("UserPromptSubmit", undefined), askEntries("Stop", undefined)].join();
  if (askCounts !== "1,1,1") throw new Error(`aki-ask must be registered exactly once on PreToolUse Bash, UserPromptSubmit and Stop after repeated installs, found ${askCounts}`);
  const askUnlimited = ["PreToolUse", "UserPromptSubmit", "Stop"].filter((event) => (hooksCfg[event] || []).some((e) => e.hooks.some((h) => h.command.includes("aki-ask.mjs") && h.timeout !== 10)));
  if (askUnlimited.length) throw new Error(`aki-ask must be registered with a 10-second limit, so a hang cannot hold the session: ${askUnlimited}`);
  const gateSandbox = () => {
    const mapFile = path.join(home, ".aki", "akidevrule", "route-map.json");
    const map = JSON.parse(fs.readFileSync(mapFile, "utf8"));
    const sandboxDir = sandbox.replace(/\\/g, "/") + "/";
    map.ungated.prefixes = map.ungated.prefixes.filter((prefix) => !sandboxDir.startsWith(prefix) && !(prefix === "/tmp/" && sandboxDir.startsWith("/private/tmp/")));
    map.ungated.dirs = map.ungated.dirs.filter((dir) => !sandboxDir.includes(`/${dir}/`));
    fs.writeFileSync(mapFile, JSON.stringify(map));
  };
  const guard = (event) => { gateSandbox(); return spawnSync(process.execPath, [path.join(primary, "hooks", "aki-route-guard.mjs")], { input: JSON.stringify({ hook_event_name: "PreToolUse", session_id: "x", ...event }), env: { ...childEnv }, encoding: "utf8" }).stdout; };
  const proj = path.join(path.parse(home).root, "akismoke-proj"); // never created; outside HOME so a HOME under an ungated scratchpad cannot mask the deny
  const transcript = path.join(home, "transcript.jsonl");
  write(transcript, "");
  const askVerdict = spawnSync(process.execPath, [path.join(primary, "hooks", "aki-ask.mjs")], { input: JSON.stringify({ hook_event_name: "PreToolUse", session_id: "x", cwd: proj, tool_name: "Bash", tool_input: { command: "rm -rf ~" } }), env: { ...childEnv }, encoding: "utf8" }).stdout;
  if (!askVerdict.includes('"permissionDecision":"deny"')) throw new Error(`installed aki-ask did not deny the command text "rm -rf ~" (it stays silent without ~/.aki/akidevrule/ask-map.json): ${JSON.stringify(askVerdict)}`);
  const denied = guard({ tool_name: "Edit", transcript_path: transcript, cwd: proj, tool_input: { file_path: path.join(proj, "src", "a.js") } });
  if (!denied.includes("deny") || !denied.includes("RULE-coding.md") || !denied.includes("RULE-pattern-core.md") || !denied.includes("RULE-test.md")) throw new Error(`route gate did not deny an unread code edit with coding, pattern and test: ${denied}`);
  const runGate = (tool, command, at = transcript) => guard({ tool_name: tool, transcript_path: at, cwd: proj, tool_input: { command } });
  const scripts = path.join(home, "runs").replace(/\\/g, "/");
  write(path.join(scripts, "step.js"), 'require("node:fs").writeFileSync("out.txt", "x");\n');
  write(path.join(scripts, "print.js"), "console.log(1);\n");
  write(path.join(scripts, "jail.py"), "import sys\n");
  write(path.join(scripts, "all.sh"), "npm test\n");
  write(path.join(scripts, "shell.py"), 'import subprocess\nsubprocess.run(["rm", "-rf", "build"])\n');
  write(path.join(scripts, "package.json"), JSON.stringify({ scripts: { verify: "node --test x.test.mjs", dev: "vite", loop: "npm run loop", d1: "npm run d2", d2: "npm run d3", d3: "npm run d4", d4: "npm run d5", d5: "npm run d6", d6: "vite build" } }));
  const gatedRuns = [["Bash", "npm test", "a test"], ["Bash", "out=$(npm test 2>&1); echo \"$out\"", "a test"], ["Bash", "node --test scripts/x.test.mjs", "a test"], ["Bash", "node install.mjs", "an installer"], ["Bash", `node -e 'require("node:fs").writeFileSync("out.txt", "x")'`, "inline code that writes"], ["mcp__aki-mcp__aki__run_cmd", "bash scripts/smoke.sh", "a test"], ["mcp__aki-mcp__aki__task_start", "python3 -m pytest -q", "a test"], ["Bash", "node /tmp/scratchpad/try/test-wipe.mjs", "a test"], ["Bash", "bash ~/.aki/probe/smoke.sh", "a test"], ["Bash", `node ${scripts}/step.js`, "a script that writes"], ["Bash", `node ${scripts}/gone.js`, "a script that could not be read"], ["Bash", "node build.mjs", "a script that could not be read"], ["mcp__aki-mcp__aki__run_cmd", `node ${scripts}/print.js`, "a script that could not be read"], ["Bash", `cd ${scripts} && npm run verify`, "a test"], ["Bash", `cd ${scripts} && bash all.sh`, "a test"], ["Bash", `python3 ${scripts}/jail.py node --test x.mjs`, "a test"], ["Bash", `cd ${scripts} && npm run d1`, "a script that could not be read"], ["Bash", `python3 -c "import os;os.system('rm -rf build')"`, "inline code that deletes"], ["mcp__aki-mcp__aki__run_cmd", `python3 -c "import os;os.system('rm -rf build')"`, "inline code that deletes"], ["Bash", `node -e "require('child_process').execSync('npm test')"`, "a test"], ["Bash", `python3 ${scripts}/shell.py`, "a script that deletes"], ["Bash", "npm --prefix . test", "a test"], ["Bash", "npm -w pkg test", "a test"], ["Bash", "pnpm -r test", "a test"], ["Bash", "pnpm --filter x test", "a test"], ["Bash", "yarn workspace a test", "a test"], ["Bash", 'eval "npm test"', "a test"], ["Bash", "git bisect run npm test", "a test"], ["Bash", "composer test", "a test"], ["Bash", "hatch test", "a test"], ["Bash", "f=x.test.js; node $f", "a test"], ["Bash", `source ${scripts}/all.sh`, "a test"], ["Bash", `. ${scripts}/all.sh`, "a test"], ["Bash", `bash < ${scripts}/all.sh`, "a test"], ["Bash", `node < ${scripts}/step.js`, "a script that writes"], ["Bash", `find ${scripts} -name "*.js" -exec node {} \\;`, "a script that could not be read"], ["Bash", `ls ${scripts} | xargs node`, "a script that could not be read"]];
  for (const [tool, command, label] of gatedRuns) {
    const run = runGate(tool, command);
    if (!run.includes("deny") || !run.includes("RULE-test.md") || !run.includes("then retry this command") || run.includes("RULE-coding.md") || !run.includes(`Running ${label} (`)) throw new Error(`run gate did not deny ${tool} ${command} as ${label} on RULE-test.md alone: ${run}`);
  }
  for (const [tool, command] of [["Bash", "cat scripts/x.test.mjs"], ["Bash", "grep -rn rmSync tests"], ["Bash", "git status"], ["Bash", `node ${scripts}/print.js`], ["Bash", "grep node x"], ["Bash", "grep -n '$(npm test)' notes.txt"], ["Bash", "echo node --test"], ["Bash", "which pytest"], ["Bash", 'git commit -m "run node --test x"'], ["Bash", "node --version"], ["Bash", "python3 -m json.tool x.json"], ["Bash", "bash -c 'exec 3<>/dev/tcp/127.0.0.1/9'"], ["Bash", `cd ${scripts} && npm run dev`], ["Bash", `cd ${scripts} && npm run loop`], ["Bash", `node -e "require('child_process').execSync('ls -la')"`], ["Bash", 'find . -name "*.js" -exec grep -l node {} +'], ["Bash", "ls | xargs grep -l node"], ["Bash", "git bisect start"], ["Bash", "mkdir test"], ["Bash", "cp -r src test"], ["Bash", "kubectl -n test get pods"], ["Bash", "docker build . -t x"], ["Bash", "sort < list.txt"], ["Bash", "echo '{}' | python3 -m json.tool"], ["Bash", "npm -w pkg install"], ["Bash", "mytool --match 'pyenv|node|ruby' --title 'Sound test' --note 'done. Next step'"], ["mcp__aki-mcp__aki__read_file", "npm test"]]) {
    const quiet = runGate(tool, command);
    if (quiet !== "") throw new Error(`run gate must stay silent on ${tool} ${command}: ${quiet}`);
  }
  const testRuleRead = path.join(home, "transcript-test-read.jsonl");
  write(testRuleRead, JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id: "r1", name: "Read", input: { file_path: path.join(home, ".aki", "akidevrule", "RULE-test.md") } }] } }) + "\n");
  if (runGate("Bash", "npm test", testRuleRead) !== "") throw new Error("run gate must pass a run once RULE-test.md was read whole");
  const thriceDenied = path.join(home, "transcript-thrice-denied.jsonl");
  write(thriceDenied, Array.from({ length: 3 }, () => JSON.stringify({ attachment: { hookName: "PreToolUse:Bash", toolUseID: "t1", stdout: JSON.stringify({ hookSpecificOutput: { permissionDecision: "deny", permissionDecisionReason: "[aki-route-guard] RULE-test.md" } }) } })).join("\n") + "\n");
  const afterThree = runGate("Bash", "npm test", thriceDenied);
  if (!afterThree.includes("deny") || !afterThree.includes("cat ~/.aki/akidevrule/RULE-test.md")) throw new Error(`three denials must not release a run, and the fourth names the second way to read the rule: ${afterThree}`);
  const specEdit = (at) => guard({ tool_name: "Edit", transcript_path: at, cwd: proj, tool_input: { file_path: path.join(proj, "docs", "x.spec.txt") } });
  const editAfterThree = specEdit(thriceDenied);
  if (!specEdit(transcript).includes("RULE-test.md") || editAfterThree !== "") throw new Error(`three denials must still release an edit, so a detection bug cannot lock a session: ${editAfterThree}`);
  const compacted = path.join(home, "transcript-compacted.jsonl");
  write(compacted, [{ type: "system", subtype: "compact_boundary" }, { type: "user", isCompactSummary: true, message: { content: "earlier: [aki-route-guard:compact] First gated act" } }].map((line) => JSON.stringify(line)).join("\n") + "\n" + fs.readFileSync(testRuleRead, "utf8"));
  const askedAfterCompaction = specEdit(compacted);
  if (!askedAfterCompaction.includes('"permissionDecision":"deny"') || !askedAfterCompaction.includes("[aki-route-guard:compact]") || askedAfterCompaction.includes("gated on rule files")) throw new Error(`the first gated act after a compaction must be asked for the owner's words even when its rules were read: ${askedAfterCompaction}`);
  fs.appendFileSync(compacted, JSON.stringify({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: "e1", is_error: true, content: "PreToolUse:Edit hook error: [aki-route-guard:compact] First gated act since the compaction." }] } }) + "\n");
  if (specEdit(compacted) !== "") throw new Error("the compaction question must be asked once, never twice");
  const catRead = path.join(home, "transcript-cat-read.jsonl");
  write(catRead, fs.readFileSync(thriceDenied, "utf8") + JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id: "c1", name: "Bash", input: { command: "cat ~/.aki/akidevrule/RULE-test.md" } }] } }) + "\n");
  if (runGate("Bash", "npm test", catRead) !== "") throw new Error("a whole cat of RULE-test.md must release the run");
  const mcpDoc = guard({ tool_name: "mcp__filesystem__edit_file", transcript_path: transcript, cwd: proj, tool_input: { path: "/remote-repo/docs/guide.md" } });
  if (!mcpDoc.includes("deny") || !mcpDoc.includes("RULE-docs.md")) throw new Error(`MCP edit_file on remote .md was not denied: ${mcpDoc}`);
  const mcpMove = guard({ tool_name: "mcp__srv__ns__move_file", transcript_path: transcript, cwd: proj, tool_input: { source: "/remote-repo/a.txt", destination: "/remote-repo/src/app.mts" } });
  if (!mcpMove.includes("deny") || !mcpMove.includes("RULE-coding.md") || !mcpMove.includes("RULE-pattern-core.md")) throw new Error(`MCP move_file destination .mts was not denied: ${mcpMove}`);
  const mcpMoveSrc = guard({ tool_name: "mcp__aki__move_file", transcript_path: transcript, cwd: proj, tool_input: { source: "/remote-repo/src/app.ts", destination: "/remote-repo/notes.txt" } });
  if (!mcpMoveSrc.includes("deny") || !mcpMoveSrc.includes("RULE-coding.md") || !mcpMoveSrc.includes("RULE-pattern-core.md")) throw new Error(`MCP move_file source .ts was not denied: ${mcpMoveSrc}`);
  const mcpMovePathDest = guard({ tool_name: "mcp__srv__ns__move_file", transcript_path: transcript, cwd: proj, tool_input: { path: "/remote-repo/notes.txt", destination: "/remote-repo/src/app.ts" } });
  if (!mcpMovePathDest.includes("deny") || !mcpMovePathDest.includes("RULE-coding.md") || !mcpMovePathDest.includes("RULE-pattern-core.md")) throw new Error(`MCP move_file path+destination .ts was not denied: ${mcpMovePathDest}`);
  const realWs = path.join(home, "ws-real");
  const linkWs = path.join(home, "ws-link");
  fs.mkdirSync(realWs, { recursive: true });
  fs.symlinkSync(realWs, linkWs, process.platform === "win32" ? "junction" : "dir");
  const symNested = guard({ tool_name: "Write", transcript_path: transcript, cwd: linkWs, tool_input: { file_path: path.join(linkWs, "newdir", "sub", "app.ts") } });
  removeOwned(linkWs);
  removeOwned(realWs);
  if (!symNested.includes("deny") || !symNested.includes("RULE-coding.md") || !symNested.includes("RULE-pattern-core.md")) throw new Error(`symlinked workspace nested non-existent Write was not denied: ${symNested}`);
  const mcpAki = guard({ tool_name: "mcp__filesystem__write_file", transcript_path: transcript, cwd: proj, tool_input: { path: "/remote-repo/.aki/agent-council/r/chat.md" } });
  if (mcpAki !== "") throw new Error(`MCP write inside /.aki/ must stay ungated: ${mcpAki}`);
  const relJson = guard({ tool_name: "Edit", transcript_path: transcript, cwd: proj, tool_input: { file_path: path.join(proj, "app", "data", "releases.json") } });
  if (!relJson.includes("deny") || !relJson.includes("RULE-release.md") || !relJson.includes("RULE-content-write.md")) throw new Error(`releases.json must gate release+content: ${relJson}`);
  const chLog = guard({ tool_name: "Edit", transcript_path: transcript, cwd: proj, tool_input: { file_path: path.join(proj, "CHANGELOG.md") } });
  if (!chLog.includes("deny") || !chLog.includes("RULE-release.md") || !chLog.includes("RULE-docs.md") || chLog.includes("RULE-content-write.md")) throw new Error(`CHANGELOG.md must gate release+docs without content: ${chLog}`);
  const testMd = guard({ tool_name: "Edit", transcript_path: transcript, cwd: proj, tool_input: { file_path: path.join(proj, "docs", "api.test.md") } });
  if (!testMd.includes("deny") || !testMd.includes("RULE-docs.md") || testMd.includes("RULE-test.md")) throw new Error(`api.test.md must gate docs without test: ${testMd}`);
  for (const workflow of ["ci.yml", "release.yaml"]) {
    const workflowEdit = guard({ tool_name: "Edit", transcript_path: transcript, cwd: proj, tool_input: { file_path: path.join(proj, ".github", "workflows", workflow) } });
    if (!workflowEdit.includes("deny") || !workflowEdit.includes("RULE-test.md") || !workflowEdit.includes("RULE-release.md")) throw new Error(`a workflow file must gate test+release: ${workflow} ${workflowEdit}`);
  }
  const otherYaml = guard({ tool_name: "Edit", transcript_path: transcript, cwd: proj, tool_input: { file_path: path.join(proj, "config", "ci.yml") } });
  if (otherYaml !== "") throw new Error(`YAML outside .github/workflows must stay ungated: ${otherYaml}`);
  const winDrive = guard({ tool_name: "Edit", transcript_path: transcript, cwd: "c:\\akismoke-proj", tool_input: { file_path: "C:\\akismoke-proj\\src\\a.cts" } });
  if (!winDrive.includes("deny") || !winDrive.includes("RULE-coding.md") || !winDrive.includes("RULE-pattern-core.md")) throw new Error(`Windows drive-case mismatch on .cts was not denied: ${winDrive}`);
  const widened = guard({ tool_name: "Read", transcript_path: transcript, cwd: proj, tool_input: { file_path: path.join(home, ".aki", "akidevrule", "RULE-docs.md"), limit: 5 } });
  if (!widened.includes("updatedInput") || "limit" in JSON.parse(widened).hookSpecificOutput.updatedInput) throw new Error(`partial rule Read was not widened: ${widened}`);
  if (fs.existsSync(path.join(home, ".codex"))) throw new Error("~/.codex must not be created by an install");
  const codexHome = path.join(home, ".codex");
  write(path.join(codexHome, "AGENTS.md"), "# my own codex notes\nkeep me\n");
  const codexPrompt = 'developer_instructions = """\nMy prompt\nproject_doc_max_bytes = 5\n[Rules]\nbe brief\n"""\n';
  write(path.join(codexHome, "config.toml"), codexPrompt + "model = \"x\"\n\n[projects.\"/work/demo app\"]\ntrust_level = \"trusted\"\n\nproject_doc_max_bytes = 131072 # akidevrule: written inside the table by 3.9.0\n\n[mcp_servers.demo]\ncommand = \"demo\"\n");
  run([]);
  run([]);
  const agentsMd = fs.readFileSync(path.join(codexHome, "AGENTS.md"), "utf8");
  if (!agentsMd.startsWith("# my own codex notes\nkeep me\n") || (agentsMd.match(/>>> akidevrule managed/g) || []).length !== 1 || !agentsMd.includes("## Routes") || !agentsMd.includes("### B7.")) throw new Error("Codex managed block missing, duplicated, or user text lost");
  const codexText = fs.readFileSync(path.join(codexHome, "config.toml"), "utf8");
  const codexCfg = codexText.slice(codexPrompt.length);
  if (!/^project_doc_max_bytes = \d+/m.test(codexCfg) || codexCfg.indexOf("project_doc_max_bytes") > codexCfg.indexOf("[projects.") || !codexCfg.includes("trust_level = \"trusted\"") || !codexCfg.includes("[mcp_servers.demo]\ncommand = \"demo\"") || (codexCfg.match(/project_doc_max_bytes/g) || []).length !== 1 || !codexText.startsWith(codexPrompt + "model = \"x\"")) throw new Error("Codex project_doc_max_bytes not written once before the first table");
  const customCodex = path.join(home, "codex-custom");
  const customXdg = path.join(home, "xdg-custom");
  fs.mkdirSync(customCodex, { recursive: true });
  fs.mkdirSync(path.join(customXdg, "opencode"), { recursive: true });
  run([], { CODEX_HOME: customCodex, XDG_CONFIG_HOME: customXdg });
  if (!fs.existsSync(path.join(customCodex, "AGENTS.md")) || !fs.existsSync(path.join(customCodex, "rules", "akidevrule.rules")) || !fs.existsSync(path.join(customXdg, "opencode", "opencode.json"))) throw new Error("custom CODEX_HOME or XDG_CONFIG_HOME pre-allow missing");
  const spacedHome = path.join(home, "a b");
  const spaced = (...parts) => path.join(spacedHome, ...parts);
  const spacedEnv = { HOME: spacedHome, USERPROFILE: spacedHome, XDG_CONFIG_HOME: spaced(".config") };
  const grantFiles = [spaced(".claude", "settings.json"), spaced(".gemini", "settings.json"), spaced(".kiro", "settings", "permissions.yaml"), spaced(".config", "opencode", "opencode.json")];
  write(grantFiles[1], "{}\n");
  write(grantFiles[2], "rules: []\nversion: 1\n");
  write(grantFiles[3], JSON.stringify({ permission: "ask" }));
  run([], spacedEnv);
  const grantsAfterFirst = grantFiles.map((file) => fs.readFileSync(file, "utf8"));
  run([], spacedEnv);
  grantFiles.forEach((file, i) => { if (fs.readFileSync(file, "utf8") !== grantsAfterFirst[i]) throw new Error(`a second install under a home folder with a space changed ${file}`); });
  if (!grantsAfterFirst[2].startsWith("rules:\n# >>> akidevrule managed") || !grantsAfterFirst[2].endsWith("    effect: allow\n# <<< akidevrule managed\nversion: 1\n")) throw new Error(`the Kiro block must stand under rules:, before the user's next key: ${grantsAfterFirst[2]}`);
  if (JSON.parse(grantsAfterFirst[3]).permission["*"] !== "ask") throw new Error("OpenCode's one-word permission was dropped instead of kept as its default");
  const { applyHarnessPreAllow, listSkillScripts, ownershipTest } = await import(pathToFileURL(path.join(REPO_ROOT, "lib", "permissions.mjs")));
  const dialects = (...parts) => path.join(home, "dialects", ...parts);
  const dialectDirs = Object.fromEntries(["gemini", "kiro", "codex", "cursor", "opencode"].map((name) => [name, dialects(name)]));
  const kiroFile = dialects("kiro", "settings", "permissions.yaml");
  for (const dir of Object.values(dialectDirs)) fs.mkdirSync(dir, { recursive: true });
  write(kiroFile, "rules: # mine\r\n- capability: fs\r\n  effect: deny\r\nversion: 1\r\n");
  const preAllow = () => applyHarnessPreAllow({
    home,
    isWin: true, // three launchers, `py -3` among them
    scripts: listSkillScripts(path.join(REPO_ROOT, "skills")),
    akiSkillNames: fs.readdirSync(path.join(REPO_ROOT, "skills")),
    claudeSkillRoots: [path.join(primary, "skills"), path.join(home, "OneDrive - Work", ".claude", "skills")],
    dirs: { ...dialectDirs, geminiSkills: dialects("gemini", "skills"), kiroSkills: dialects("kiro", "skills"), agentsSkills: dialects("agents", "skills") },
  }, { backup() {}, writeText: write });
  const firstGrants = preAllow();
  if (firstGrants.length !== 6 || firstGrants.some((row) => row.error || !row.changed)) throw new Error(`the script grants were not written in every dialect: ${JSON.stringify(firstGrants)}`);
  const regranted = preAllow().filter((row) => row.error || row.changed);
  if (regranted.length) throw new Error(`a second run must recognise its own grants, py -3 and a profile folder with a space included: ${JSON.stringify(regranted)}`);
  const kiroText = fs.readFileSync(kiroFile, "utf8");
  if (!kiroText.startsWith("rules: # mine\n# >>> akidevrule managed") || !/\n- capability: shell\n  match:\n(?: {4}- ".*"\n)+ {2}effect: allow\n# <<< akidevrule managed\n- capability: fs\n {2}effect: deny\nversion: 1\n$/.test(kiroText)) throw new Error(`the Kiro items must take the indentation of the user's own: ${kiroText}`);
  const isOwned = ownershipTest({ roots: [path.join(primary, "skills")], skillNames: ["akiflow"], home });
  const script = "~/.claude/skills/akiflow/scripts/scythe.py";
  for (const own of [`Bash(python3 ${script}*)`, `command(python3 ${script})`, `Shell(py:-3 ${script}*)`, `python3 ${path.join(primary, "skills", "akiflow", "scripts", "scythe.py")}*`, "Bash(python3 ~/.claude/skills/*)", "command(python3 ~/.aki/akidevrule/agskills/**)"])
    if (!isOwned(own)) throw new Error(`a grant an install wrote was not recognised: ${own}`);
  for (const theirs of [`Bash(python3 /my/tool.py ${script})`, `Bash(ssh box python3 ${script}*)`, `Bash(python3 ${script.replace("akiflow", "mine")}*)`, "Bash(python3 /src/akidevrule/skills/akiflow/scripts/scythe.py*)", "Bash(python3 ~/work/skills/*)"])
    if (isOwned(theirs)) throw new Error(`a rule of the user's own was taken for ours: ${theirs}`);
  const refused = "python3 ~/.claude/skills/akiflow/scripts/scythe.py*";
  const openCodeFile = dialects("opencode", "opencode.json");
  write(openCodeFile, JSON.stringify({ permission: { bash: { [refused]: "deny" } } }));
  preAllow();
  if (JSON.parse(fs.readFileSync(openCodeFile, "utf8")).permission.bash[refused] !== "deny") throw new Error("a script the user denied in OpenCode was allowed by an install");
  const kiroOutcome = (text) => {
    write(kiroFile, text);
    return { failed: Boolean(preAllow().find((row) => row.id === "kiro").error), after: fs.readFileSync(kiroFile, "utf8") };
  };
  const fromEmpty = kiroOutcome("{}\n");
  if (fromEmpty.failed || !fromEmpty.after.startsWith("rules:\n# >>> akidevrule managed")) throw new Error(`an empty Kiro file written as {} must become a rule list: ${fromEmpty.after}`);
  const inlineList = "rules:\n  []\n";
  const fromInline = kiroOutcome(inlineList);
  if (!fromInline.failed || fromInline.after !== inlineList) throw new Error(`a Kiro list that is no block list must be reported and left alone: ${fromInline.after}`);
  if (!JSON.parse(fs.readFileSync(path.join(primary, "settings.json"))).unrelated || !fs.existsSync(path.join(primary, "skills", "other", "SKILL.md")) || !fs.existsSync(path.join(primary, "agents", "other.md"))) throw new Error("unrelated Claude content changed");
  const ag = JSON.parse(fs.readFileSync(path.join(gemini, "settings.json")));
  if (Object.keys(ag).join() !== "unrelated,permissions" || Object.keys(ag.permissions).join() !== "allow") throw new Error(`an install may add only permissions.allow to Antigravity settings, found ${JSON.stringify({ ...ag, permissions: Object.keys(ag.permissions) })}`);
  const agCli = JSON.parse(fs.readFileSync(agCliSettings));
  const ownAccess = { allowNonWorkspaceAccess: false, agentMode: false, trustedWorkspaces: ["/my/project"] };
  const agCliOwn = { ...agCli, ...ownAccess, permissions: { ...agCli.permissions, ...ownAccess } };
  write(agCliSettings, JSON.stringify(agCliOwn));
  run([]);
  if (JSON.stringify(JSON.parse(fs.readFileSync(agCliSettings))) !== JSON.stringify(agCliOwn)) throw new Error("a reinstall changed the user's own Antigravity access settings or the allowlist");
  const snapshot = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? snapshot(file) : [[path.relative(home, file), fs.readFileSync(file).toString("base64")]];
  }).sort((a, b) => a[0].localeCompare(b[0]));
  const assertPreflightFailure = (file, label) => {
    write(file, "not JSON");
    const beforeFailure = JSON.stringify(snapshot(home));
    const failed = spawnSync(process.execPath, ["install.mjs", "--claude-dir", brokenProfile], { cwd: process.cwd(), env: { ...childEnv }, encoding: "utf8" });
    if (failed.error || failed.status === 0) throw new Error(`${label} did not fail`);
    if (!failed.stderr.includes(file)) throw new Error(`${label}: the error does not name the file: ${failed.stderr}`);
    if (JSON.stringify(snapshot(home)) !== beforeFailure) throw new Error(`${label} preflight mutated a target`);
    write(file, "{}\n");
    run([]);
  };
  write(path.join(primary, "preflight-sentinel"), "unchanged\n");
  assertPreflightFailure(skillsJson, "malformed Gemini skills.json");
  assertPreflightFailure(agCliSettings, "malformed Antigravity settings");
  assertPreflightFailure(path.join(brokenProfile, "settings.json"), "malformed Claude settings");
  // rtk: a fake binary on PATH prints `Config: <path>` like the real one; the config is written only on --rtk (no TTY here), never twice, never over the user's own list.
  const rtkBin = path.join(home, "rtkbin");
  const rtkCfg = path.join(home, "rtkcfg", "config.toml");
  if (process.platform === "win32") write(path.join(rtkBin, "rtk.cmd"), `@echo Config: ${rtkCfg}\r\n`);
  else { write(path.join(rtkBin, "rtk"), `#!/bin/sh\necho "Config: ${rtkCfg}"\n`); fs.chmodSync(path.join(rtkBin, "rtk"), 0o755); }
  const runOut = (args, env = {}) => { const r = spawnSync(process.execPath, ["install.mjs", ...args], { cwd: process.cwd(), env: { ...childEnv, ...env }, encoding: "utf8" }); if (r.error || r.status !== 0) throw new Error(r.error || r.stdout + r.stderr); return r.stdout; };
  const withRtk = { PATH: rtkBin + path.delimiter + process.env.PATH, Path: rtkBin + path.delimiter + (process.env.Path || process.env.PATH) };
  const rtkNames = process.platform === "win32" ? ["rtk.exe", "rtk.cmd"] : ["rtk"];
  const pathWithoutRtk = (process.env.PATH || process.env.Path || "").split(path.delimiter).filter((d) => !rtkNames.some((n) => fs.existsSync(path.join(d, n)))).join(path.delimiter);
  const withoutRtk = { PATH: pathWithoutRtk, Path: pathWithoutRtk };
  if (!runOut([], withoutRtk).includes("rtk not found")) throw new Error("rtk absent: hint line missing");
  if (!runOut([], withRtk).includes("rtk found, left as is") || fs.existsSync(rtkCfg)) throw new Error("rtk present without --rtk must be left untouched");
  if (!runOut(["--rtk"], withRtk).includes("accuracy-first config written") || !fs.readFileSync(rtkCfg, "utf8").includes("[hooks]")) throw new Error("--rtk did not write the config");
  const rtkFirst = fs.readFileSync(rtkCfg, "utf8");
  if (!runOut(["--rtk"], withRtk).includes("already in place") || fs.readFileSync(rtkCfg, "utf8") !== rtkFirst || fs.readdirSync(path.dirname(rtkCfg)).some((n) => n.includes("akidevrule-backup"))) throw new Error("--rtk re-run changed the config or left a backup");
  write(rtkCfg, "[hooks]");
  runOut(["--rtk"], withRtk);
  if (!fs.readFileSync(rtkCfg, "utf8").startsWith("[hooks]\nexclude_commands = [")) throw new Error("rtk [hooks] with no trailing newline was corrupted");
  write(rtkCfg, "[hooks]\nexclude_commands = [\"ls\"]\n");
  if (!runOut(["--rtk"], withRtk).includes("kept as yours") || fs.readFileSync(rtkCfg, "utf8") !== "[hooks]\nexclude_commands = [\"ls\"]\n") throw new Error("--rtk overwrote the user's own exclude_commands");
  write(rtkCfg, "# akidevrule: rtk off\n");
  if (!runOut(["--rtk"], withRtk).includes("skipped") || fs.readFileSync(rtkCfg, "utf8") !== "# akidevrule: rtk off\n") throw new Error("rtk opt-out line not honored");
  write(rtkCfg, rtkFirst);
  if (!runOut([], withRtk).includes("already in place")) throw new Error("rtk managed config must be reported without --rtk");
  const rulesDir = path.join(gemini, "config", "rules");
  const agFrontmatter = (name) => Object.fromEntries(fs.readFileSync(path.join(rulesDir, name), "utf8").match(/^---\n([\s\S]*?)\n---\n/)[1].split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 2)]));
  const expectedGlobs = {
    "akirule-stack-tauri.md": ["src-tauri/**", "**/*.rs", "tauri.conf.json"],
    "akirule-stack-akinuxtcf.md": ["**/*.vue", "nuxt.config.*", "wrangler.toml", "app/**", "server/**", "composables/**", "middleware/**", "plugins/**", "layouts/**"],
  };
  for (const [name, patterns] of Object.entries(expectedGlobs)) {
    const raw = agFrontmatter(name).globs;
    if (typeof JSON.parse(raw) !== "string" || JSON.stringify(JSON.parse(raw).split(", ")) !== JSON.stringify(patterns)) throw new Error(`${name} globs must be one quoted string carrying exactly ${patterns.length} patterns: ${raw}`);
  }
  const routeRows = [...fs.readFileSync(path.join("skills", "akirule", "SKILL.md"), "utf8").matchAll(/^\| `((?:RULE|METHOD)-[^`]+\.md)` · `([\w-]+)` \| ([^|]+) \| ([^|]+) \|/gm)];
  const generatedRules = fs.readdirSync(rulesDir).filter((n) => n.startsWith("akirule-"));
  if (routeRows.length === 0 || routeRows.length !== generatedRules.length - 1) throw new Error(`router rows (${routeRows.length}) must cover every generated rule but agent-behavior (${generatedRules.length})`);
  for (const [, file, topic, clause, signals] of routeRows) {
    const desc = JSON.parse(agFrontmatter(`akirule-${file.replace(/^(RULE|METHOD)-/, "").replace(/\.md$/, "").toLowerCase()}.md`).description);
    for (const part of [`Topic: ${topic}.`, clause.trim(), signals.trim(), `view_file / read_file ~/.aki/akidevrule/${file}`]) if (!desc.includes(part)) throw new Error(`${file} description lost: ${part.slice(0, 60)}`);
  }
  const thinkDesc = JSON.parse(agFrontmatter("akirule-deep-think.md").description);
  if (!thinkDesc.includes("should we") || !thinkDesc.includes("có nên")) throw new Error(`deep-think description lacks the English and Vietnamese signals: ${thinkDesc}`);
  const agentsDir = path.join(gemini, "config", "agents");
  const agentFrontmatter = (name) => fs.readFileSync(path.join(agentsDir, name, "agent.md"), "utf8").match(/^---\n([\s\S]*?)\n---\n/)[1];
  for (const name of ["aki-challenger", "aki-hands", "aki-judge"]) {
    const fm = agentFrontmatter(name);
    if (!fm.includes("  - view_file") || !/^model: (inherit|flash)$/m.test(fm) || /^(effort|permissionMode|color):/m.test(fm) || typeof JSON.parse(fm.match(/^description: (.+)$/m)[1]) !== "string") throw new Error(`${name} rendered for Antigravity with a wrong tools list, quoted description, model or Claude-only key: ${fm}`);
  }
  for (const name of ["aki-maker", "aki-conduct"]) if (fs.existsSync(path.join(agentsDir, name))) throw new Error(`${name} holds a tool with no proven Antigravity name and must not be rendered`);
  if (fs.readFileSync(path.join(agentsDir, "other-agent", "agent.md"), "utf8") !== "other\n") throw new Error("a foreign Antigravity agent changed");
  const keptAgents = fs.readdirSync(path.join(agentsDir, "aki-challenger")).filter((n) => n.startsWith("agent.md.akidevrule-backup-"));
  if (keptAgents.length !== 1 || fs.readFileSync(path.join(agentsDir, "aki-challenger", keptAgents[0]), "utf8") !== "hand-made\n") throw new Error(`the hand-made agent file was not kept exactly once after several installs: ${keptAgents}`);
  if (!fs.readFileSync(path.join(agentsDir, "aki-challenger", "agent.md"), "utf8").includes("<!-- Generated by akidevrule from claude/agents/aki-challenger.md.")) throw new Error("rendered agent file lacks the generated-by marker");
  write(path.join(agentsDir, "aki-conduct", "agent.md"), "<!-- Generated by akidevrule from claude/agents/aki-conduct.md. Do not edit here. -->\nstale\n");
  run([]);
  if (fs.existsSync(path.join(agentsDir, "aki-conduct"))) throw new Error("stale generated Antigravity agent was not pruned");
  write(path.join(agentsDir, "aki-maker", "agent.md"), "hand-made-maker\n");
  run([]);
  if (fs.readFileSync(path.join(agentsDir, "aki-maker", "agent.md"), "utf8") !== "hand-made-maker\n") throw new Error("hand-made unrendered agent was pruned");
  removeOwned(path.join(agentsDir, "aki-maker"));
  for (const ruleName of generatedRules) {
    const fullPath = path.join(rulesDir, ruleName);
    const raw = fs.readFileSync(fullPath, "utf8");
    const trig = agFrontmatter(ruleName).trigger;
    const bytes = Buffer.byteLength(raw, "utf8");
    if (bytes > 24000) throw new Error(`generated AG rule ${ruleName} exceeds 24000 B`);
    if (trig !== "model_decision" && bytes > 23500) throw new Error(`inline ${trig} rule ${ruleName} (${bytes} B) exceeds 23500 B headroom target`);
    if (trig === "model_decision") {
      if (!/Read `~\/\.aki\/akidevrule\/(?:RULE|METHOD)-[\w-]+\.md` in full before acting on this domain\./.test(raw) || raw.includes("\n## ")) throw new Error(`model_decision rule ${ruleName} must be pointer-only without inline body`);
    } else if (!raw.includes("## ")) {
      throw new Error(`${trig} rule ${ruleName} must carry inline body`);
    }
  }
  for (const skillName of fs.readdirSync("skills")) {
    const sf = path.join("skills", skillName, "SKILL.md");
    if (!fs.existsSync(sf)) continue;
    const fmMatch = fs.readFileSync(sf, "utf8").match(/^---\n([\s\S]*?)\n---\n/);
    if (!fmMatch) throw new Error(`${sf} missing YAML frontmatter`);
    const fmLines = fmMatch[1].split("\n");
    const descIdx = fmLines.findIndex((l) => l.startsWith("description:"));
    if (descIdx === -1) throw new Error(`${sf} missing description in frontmatter`);
    const descVal = fmLines[descIdx].slice("description:".length).trim();
    if (descVal.startsWith('"')) {
      try { JSON.parse(descVal); } catch (e) { throw new Error(`${sf} malformed quoted YAML description: ${e.message}`); }
    } else if (descVal === ">" || descVal === ">-" || descVal === "|" || descVal === "|-") {
      if (!fmLines[descIdx + 1] || !/^\s+\S/.test(fmLines[descIdx + 1])) throw new Error(`${sf} empty YAML block scalar description`);
    } else if (descVal.startsWith("'")) {
      if (!/^'(?:[^']|'')*'$/.test(descVal)) throw new Error(`${sf} unterminated single-quoted YAML description`);
    } else if (descVal.includes(": ") || descVal.endsWith(":")) {
      throw new Error(`${sf} unquoted YAML colon in description: ${descVal}`);
    }
  }
  const noyapSrc = fs.readFileSync(path.join("skills", "noyap", "SKILL.md"), "utf8");
  for (const root of [path.join(primary, "skills"), path.join(gemini, "config", "skills"), path.join(home, ".agents", "skills"), path.join(home, ".kiro", "skills"), path.join(home, ".grok", "skills"), path.join(home, ".workbuddy-ai", "skills")]) {
    const deployed = path.join(root, "noyap", "SKILL.md");
    if (!fs.existsSync(deployed) || fs.readFileSync(deployed, "utf8") !== noyapSrc) throw new Error(`noyap/SKILL.md missing or drifted in ${root}`);
  }
  const agHooksJson = path.join(gemini, "config", "hooks.json");
  const agHookScript = path.join(gemini, "config", "hooks", "aki-route-guard.mjs");
  const agHooksDir = path.join(gemini, "config", "hooks");
  for (const file of ["aki-route-guard.mjs", "aki-ask.mjs", "aki_shell.mjs"]) if (!fs.existsSync(path.join(agHooksDir, file))) throw new Error(`Antigravity hooks folder lacks ${file}`);
  if (!fs.existsSync(agHooksJson)) throw new Error("Antigravity hooks.json missing");
  const foreignHookFixture = { PreToolUse: [{ matcher: "foo", hooks: [{ type: "command", command: "echo hi" }] }] };
  write(agHooksJson, JSON.stringify({ "foreign-hook": foreignHookFixture }, null, 2) + "\n");
  run([]);
  const hooksAfterFirst = fs.readFileSync(agHooksJson, "utf8");
  const parsedHooks = JSON.parse(hooksAfterFirst);
  if (JSON.stringify(parsedHooks["foreign-hook"]) !== JSON.stringify(foreignHookFixture) || !parsedHooks["aki-route-guard"] || !Array.isArray(parsedHooks["aki-route-guard"].PreToolUse) || parsedHooks["aki-route-guard"].PreToolUse.length !== 4 || parsedHooks["aki-route-guard"].PreToolUse.filter((e) => e.matcher === "^run_command$").length !== 1) throw new Error(`hooks.json lost foreign key or aki-route-guard entries: ${hooksAfterFirst}`);
  const agAskEntries = parsedHooks["aki-ask"]?.PreToolUse || [];
  if (agAskEntries.length !== 1 || agAskEntries[0].matcher !== "^run_command$" || agAskEntries[0].hooks.length !== 1 || !agAskEntries[0].hooks[0].command.includes("aki-ask.mjs") || agAskEntries[0].hooks[0].timeout !== 10) throw new Error(`hooks.json must register aki-ask once on run_command with a 10-second limit: ${hooksAfterFirst}`);
  run([]);
  if (fs.readFileSync(agHooksJson, "utf8") !== hooksAfterFirst) throw new Error("second install changed hooks.json");
  assertPreflightFailure(agHooksJson, "malformed Antigravity hooks.json");
  write(agHooksJson, hooksAfterFirst);
  const agAsk = spawnSync(process.execPath, [path.join(agHooksDir, "aki-ask.mjs")], { input: JSON.stringify({ hookEventName: "PreToolUse", cwd: proj, toolCall: { name: "run_command", args: { CommandLine: "rm -rf ~" } } }), env: { ...childEnv }, encoding: "utf8" }).stdout;
  if (!agAsk.includes('"decision":"deny"')) throw new Error(`installed Antigravity aki-ask did not deny the command text "rm -rf ~": ${JSON.stringify(agAsk)}`);
  const agGuard = (event, env = {}) => {
    gateSandbox();
    const res = spawnSync(process.execPath, [agHookScript], { input: JSON.stringify({ hookEventName: "PreToolUse", cwd: proj, ...event }), env: { ...childEnv, ...env }, encoding: "utf8" });
    if (res.error || res.status !== 0) throw new Error(`AGY route-guard exited ${res.status}: ${res.error || res.stderr}`);
    return res.stdout;
  };
  const agTr = path.join(home, "ag_transcript_full.jsonl");
  write(agTr, "");
  const agDenyRaw = agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "src", "app.ts") } } });
  const agDeny = JSON.parse(agDenyRaw);
  if (agDeny.decision !== "deny" || Object.keys(agDeny).sort().join(",") !== "decision,reason" || !agDeny.reason.includes("RULE-coding.md") || !agDeny.reason.includes("RULE-pattern-core.md") || !agDeny.reason.includes("RULE-test.md") || !agDeny.reason.includes("METHOD-deep-think.md")) throw new Error(`AGY edit_file deny malformed: ${agDenyRaw}`);
  const agRelDeny = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: "src/newfile.ts" } } }));
  if (agRelDeny.decision !== "deny" || !agRelDeny.reason.includes("RULE-coding.md") || !agRelDeny.reason.includes("RULE-pattern-core.md") || !agRelDeny.reason.includes("METHOD-deep-think.md")) throw new Error(`AGY relative non-existent edit_file was not denied: ${JSON.stringify(agRelDeny)}`);
  const agRsDeny = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "src-tauri", "src", "main.rs") } } }));
  if (agRsDeny.reason.includes("RULE-stack-tauri.md")) throw new Error(`AGY glob-resident RULE-stack-tauri.md must not be gated: ${agRsDeny.reason}`);
  const nuxtRepo = path.join(home, "nuxt-smoke-repo");
  write(path.join(nuxtRepo, "nuxt.config.ts"), "export default {};\n");
  const agNuxtVueDeny = JSON.parse(agGuard({ cwd: nuxtRepo, transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(nuxtRepo, "app", "pages", "index.vue") } } }));
  if (agNuxtVueDeny.reason.includes("RULE-stack-akiNuxtCf.md")) throw new Error(`AGY glob-matching Nuxt .vue edit must not gate RULE-stack-akiNuxtCf.md: ${agNuxtVueDeny.reason}`);
  const agNuxtScriptDeny = JSON.parse(agGuard({ cwd: nuxtRepo, transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(nuxtRepo, "scripts", "build.ts") } } }));
  removeOwned(nuxtRepo);
  if (!agNuxtScriptDeny.reason.includes("RULE-stack-akiNuxtCf.md")) throw new Error(`AGY non-glob Nuxt scripts/build.ts must still gate RULE-stack-akiNuxtCf.md: ${agNuxtScriptDeny.reason}`);
  const agPartialRead = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "read_file", args: { Path: path.join(home, ".aki", "akidevrule", "RULE-coding.md"), StartLine: 1, EndLine: 20 } } }));
  if (agPartialRead.decision !== "deny" || !agPartialRead.reason.includes("must be read whole")) throw new Error(`AGY partial rule read was not denied: ${JSON.stringify(agPartialRead)}`);
  const agSmallOffset = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "read_file", args: { Path: path.join(home, ".aki", "akidevrule", "RULE-docs.md"), ByteOffset: 20 } } }));
  if (agSmallOffset.decision !== "deny" || !agSmallOffset.reason.includes("must be read whole")) throw new Error(`AGY small-file ByteOffset read was not denied: ${JSON.stringify(agSmallOffset)}`);
  const agTildeOffset = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "read_file", args: { Path: "~/.aki/akidevrule/RULE-docs.md", ByteOffset: 3 } } }));
  if (agTildeOffset.decision !== "deny" || !agTildeOffset.reason.includes("must be read whole")) throw new Error(`AGY tilde-path ByteOffset read was not denied: ${JSON.stringify(agTildeOffset)}`);
  const skillDenials = Array.from({ length: 3 }, () => JSON.stringify({ source: "MODEL", type: "GENERIC", status: "ERROR", error: "tool call denied by pre-tool hook: [aki-route-guard] Rule files must be read whole: call read_file on ~/.gemini/config/skills/akiauto/SKILL.md without StartLine/EndLine/ByteOffset." }));
  write(agTr, skillDenials.join("\n") + "\n");
  const noyapPartial = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "read_file", args: { Path: path.join(gemini, "config", "skills", "noyap", "SKILL.md"), StartLine: 1, EndLine: 5 } } }));
  if (noyapPartial.decision !== "deny") throw new Error(`Independent skill noyap/SKILL.md must not inherit akiauto/SKILL.md denials: ${JSON.stringify(noyapPartial)}`);
  write(agTr, "");
  if (agGuard({ toolCall: { name: "read_file", args: { Path: path.join(home, ".aki", "akidevrule", "RULE-docs.md"), StartLine: 1, EndLine: 10 } } }) !== "") throw new Error("AGY partial read without transcriptPath must fail open");
  if (agGuard({ transcriptPath: path.join(home, "no-such-transcript.jsonl"), toolCall: { name: "read_file", args: { Path: path.join(home, ".aki", "akidevrule", "RULE-docs.md"), StartLine: 1, EndLine: 10 } } }) !== "") throw new Error("AGY partial read with unreadable transcriptPath must fail open");
  const agLargeChunk = agGuard({ transcriptPath: agTr, toolCall: { name: "read_file", args: { Path: path.join(home, ".aki", "akidevrule", "RULE-release.md"), ByteOffset: 46080 } } });
  if (agLargeChunk !== "") throw new Error(`AGY chunk continuation on >46KB RULE-release.md must pass: ${agLargeChunk}`);
  const relPath = path.join(home, ".aki", "akidevrule", "RULE-release.md");
  const docsPath = path.join(home, ".aki", "akidevrule", "RULE-docs.md");
  const agDocsRead = JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: docsPath } }] });
  const agRelChunk0 = JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: relPath } }] });
  const agRelChunk1 = JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: relPath, ByteOffset: 46080 } }] });
  write(agTr, [agDocsRead, agRelChunk0].join("\n") + "\n");
  const relChunk0Only = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "CHANGELOG.md") } } }));
  if (relChunk0Only.decision !== "deny" || !relChunk0Only.reason.includes("RULE-release.md")) throw new Error(`AGY first-chunk-only >46KB RULE-release.md must stay denied: ${JSON.stringify(relChunk0Only)}`);
  write(agTr, [agDocsRead, agRelChunk1].join("\n") + "\n");
  const relTailOnly = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "CHANGELOG.md") } } }));
  if (relTailOnly.decision !== "deny" || !relTailOnly.reason.includes("RULE-release.md")) throw new Error(`AGY tail-only >46KB RULE-release.md must stay denied: ${JSON.stringify(relTailOnly)}`);
  write(agTr, [agDocsRead, agRelChunk0, agRelChunk1].join("\n") + "\n");
  if (agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "CHANGELOG.md") } } }) !== "") throw new Error("AGY >46KB RULE-release.md must pass after contiguous chunk 0 + chunk 46080");
  const fakeDocs = [
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: path.join(proj, "other", "RULE-docs.md") } }] }),
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: "/tmp/other/.aki/akidevrule/RULE-docs.md" } }] }),
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "mcp__aki__read_text_file", args: { path: "/tmp/other/.aki/akidevrule/RULE-docs.md" } }] }),
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "mcp__aki__read_text_file", args: { path: "/home/dev/.aki/akidevrule/archive/.aki/akidevrule/RULE-docs.md" } }] }),
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "run_command", args: { CommandLine: "cat RULE-docs.md.bak && cat NOT-RULE-docs.md && cat ~/RULE-docs.md" } }] }),
  ];
  write(agTr, fakeDocs.join("\n") + "\n");
  const agFakeDeny = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "README.md") } } }));
  if (agFakeDeny.decision !== "deny" || !agFakeDeny.reason.includes("RULE-docs.md")) throw new Error(`AGY noncanonical RULE-docs.md or ~/RULE-docs.md must not satisfy gate: ${JSON.stringify(agFakeDeny)}`);
  const failedAgyRead = [
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: docsPath } }, { id: "g1", name: "grep_search", args: { Query: "x" } }] }),
    JSON.stringify({ source: "MODEL", type: "GENERIC", status: "ERROR", tool_call_id: "r1", error: "ENOENT" }),
  ];
  write(agTr, failedAgyRead.join("\n") + "\n");
  const agFailedReadDeny = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "README.md") } } }));
  if (agFailedReadDeny.decision !== "deny" || !agFailedReadDeny.reason.includes("RULE-docs.md")) throw new Error(`AGY failed ID-less read_file in mixed batch must not satisfy gate: ${JSON.stringify(agFailedReadDeny)}`);
  const distinctIdBatch = [
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ id: "ok1", name: "read_file", args: { Path: docsPath } }, { id: "bad2", name: "read_file", args: { Path: "/project/missing/RULE-docs.md" } }] }),
    JSON.stringify({ source: "MODEL", type: "GENERIC", status: "ERROR", tool_call_id: "bad2", error: "ENOENT /project/missing/RULE-docs.md" }),
  ];
  write(agTr, distinctIdBatch.join("\n") + "\n");
  if (agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "README.md") } } }) !== "") throw new Error("Distinct-ID failed read in same batch must not revoke valid canonical rule read");
  const cpThenReadThenCpDeny = [
    JSON.stringify({ source: "SYSTEM", type: "CHECKPOINT" }),
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: docsPath } }] }),
    JSON.stringify({ source: "MODEL", type: "GENERIC", status: "ERROR", error: "tool call denied by pre-tool hook: [aki-route-guard:checkpoint] Context was compacted" }),
  ];
  write(agTr, cpThenReadThenCpDeny.join("\n") + "\n");
  if (agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "README.md") } } }) !== "") throw new Error("AGY checkpoint denial must not revoke a valid post-CHECKPOINT rule read");
  const unrelatedErrAfterRead = [
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: docsPath } }] }),
    JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: path.join(proj, "missing.txt") } }] }),
    JSON.stringify({ source: "MODEL", type: "GENERIC", status: "ERROR", error: "ENOENT" }),
  ];
  write(agTr, unrelatedErrAfterRead.join("\n") + "\n");
  if (agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "README.md") } } }) !== "") throw new Error("Unrelated later ENOENT must not revoke an earlier valid rule read");
  const claudeFailTr = path.join(home, "claude_failed_read.jsonl");
  write(claudeFailTr, [
    JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id: "tu1", name: "Read", input: { file_path: docsPath } }] } }),
    JSON.stringify({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: "tu1", is_error: true, content: "permission denied" }] } }),
  ].join("\n") + "\n");
  const claudeFailDeny = guard({ tool_name: "Edit", transcript_path: claudeFailTr, cwd: proj, tool_input: { file_path: path.join(proj, "README.md") } });
  if (!claudeFailDeny.includes("deny") || !claudeFailDeny.includes("RULE-docs.md")) throw new Error(`Claude failed Read (is_error: true) must not satisfy gate: ${claudeFailDeny}`);
  const claudeFakeTr = path.join(home, "claude_fake_read.jsonl");
  write(claudeFakeTr, [
    JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id: "tu2", name: "Read", input: { file_path: path.join(proj, "other", "RULE-docs.md") } }] } }),
    JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id: "tu3", name: "Bash", input: { command: "cat RULE-docs.md.bak && cat NOT-RULE-docs.md" } }] } }),
  ].join("\n") + "\n");
  const claudeFakeDeny = guard({ tool_name: "Edit", transcript_path: claudeFakeTr, cwd: proj, tool_input: { file_path: path.join(proj, "README.md") } });
  if (!claudeFakeDeny.includes("deny") || !claudeFakeDeny.includes("RULE-docs.md")) throw new Error(`Claude unrelated RULE-docs.md or .bak shell read must not satisfy gate: ${claudeFakeDeny}`);
  const agReadLines = ["RULE-coding.md", "RULE-pattern-core.md", "RULE-test.md", "METHOD-deep-think.md"].map((r) => JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "read_file", args: { Path: path.join(home, ".aki", "akidevrule", r) } }] }));
  write(agTr, agReadLines.join("\n") + "\n");
  if (agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "src", "app.ts") } } }) !== "") throw new Error("AGY edit_file should pass after whole read_file of routed rules");
  write(agTr, [...agReadLines, JSON.stringify({ source: "SYSTEM", type: "CHECKPOINT" })].join("\n") + "\n");
  const agCp = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "write_file", args: { Path: path.join(proj, "notes.txt") } } }));
  if (agCp.decision !== "deny" || !agCp.reason.includes("[aki-route-guard:checkpoint]")) throw new Error(`AGY post-CHECKPOINT one-shot deny did not fire on ungated path: ${JSON.stringify(agCp)}`);
  const postCpCall = JSON.stringify({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name: "write_file", args: { Path: path.join(proj, "notes.txt") } }] });
  write(agTr, [...agReadLines, JSON.stringify({ source: "SYSTEM", type: "CHECKPOINT" }), postCpCall].join("\n") + "\n");
  if (agGuard({ transcriptPath: agTr, toolCall: { name: "write_file", args: { Path: path.join(proj, "notes.txt") } } }) !== "") throw new Error("AGY post-CHECKPOINT loop guard must fail open after a recorded state-changing call even without an ERROR record");
  const cpErr = JSON.stringify({ source: "MODEL", type: "GENERIC", status: "ERROR", error: "tool call denied by pre-tool hook: [aki-route-guard:checkpoint] Context was compacted" });
  write(agTr, [...agReadLines, JSON.stringify({ source: "SYSTEM", type: "CHECKPOINT" }), cpErr].join("\n") + "\n");
  if (agGuard({ transcriptPath: agTr, toolCall: { name: "write_file", args: { Path: path.join(proj, "notes.txt") } } }) !== "") throw new Error("AGY second call on ungated path after CHECKPOINT deny must pass");
  const postCpGated = JSON.parse(agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "src", "app.ts") } } }));
  if (postCpGated.decision !== "deny" || !postCpGated.reason.includes("RULE-coding.md")) throw new Error(`AGY post-CHECKPOINT gated edit must still require re-read: ${JSON.stringify(postCpGated)}`);
  const threeDenials = Array.from({ length: 3 }, () => JSON.stringify({ source: "MODEL", type: "GENERIC", status: "ERROR", error: "tool call denied by pre-tool hook: [aki-route-guard] RULE-coding.md RULE-pattern-core.md RULE-test.md METHOD-deep-think.md" }));
  write(agTr, [...agReadLines, JSON.stringify({ source: "SYSTEM", type: "CHECKPOINT" }), cpErr, ...threeDenials].join("\n") + "\n");
  if (agGuard({ transcriptPath: agTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "src", "app.ts") } } }) !== "") throw new Error("AGY edit_file must fail open after 3 denials");
  const freshEmptyTr = path.join(home, "ag_fresh_empty.jsonl");
  write(freshEmptyTr, "");
  if (!agGuard({ transcriptPath: freshEmptyTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "src", "app.ts") } } }).includes("deny")) throw new Error("fresh empty AGY transcript sanity check failed");
  if (agGuard({ transcriptPath: freshEmptyTr, toolCall: { name: "edit_file", args: { Path: path.join(proj, "src", "app.ts") } } }, { AKI_ROUTE_GUARD: "0" }) !== "") throw new Error("AKI_ROUTE_GUARD=0 must bypass AGY gate on a fresh transcript");
  const testRule = path.join(home, ".aki", "akidevrule", "RULE-test.md");
  for (const quoted of [false, true]) {
    const form = quoted ? "JSON-quoted" : "raw";
    const agArgs = (args) => (quoted ? Object.fromEntries(Object.entries(args).map(([key, value]) => [key, JSON.stringify(value)])) : args);
    const call = (name, args) => ({ source: "MODEL", type: "PLANNER_RESPONSE", tool_calls: [{ name, args: agArgs(args) }] });
    const read = call("view_file", { AbsolutePath: testRule });
    const checkpoint = { source: "SYSTEM", type: "CHECKPOINT" };
    const denied = (reason) => ({ source: "MODEL", type: "GENERIC", status: "ERROR", error: `tool call denied by pre-tool hook: ${reason}` });
    const agRun = (commandLine, steps = [], args = {}) => {
      write(agTr, steps.map((step) => JSON.stringify(step) + "\n").join(""));
      return agGuard({ transcriptPath: agTr, toolCall: { name: "run_command", args: agArgs({ CommandLine: commandLine, ...args }) } });
    };
    const gateReason = (steps, when) => {
      const out = agRun("npm test", steps), o = JSON.parse(out || "{}");
      if (o.decision !== "deny" || Object.keys(o).sort().join() !== "decision,reason" || !o.reason.startsWith("[aki-route-guard] Running a test (npm test)") || !o.reason.includes("RULE-test.md") || o.reason.includes("RULE-coding.md") || !o.reason.includes("then retry this command")) throw new Error(`AGY run gate did not deny npm test ${when}, ${form} args: ${out}`);
      return o.reason;
    };
    const passes = (command, steps, when) => {
      const out = agRun(command, steps);
      if (out !== "") throw new Error(`AGY run gate must pass ${command} ${when}, ${form} args: ${out}`);
    };
    const first = gateReason([], "before RULE-test.md was read");
    passes("npm test", [read], "after a whole read");
    const afterCheckpoint = gateReason([read, checkpoint], "after a CHECKPOINT");
    gateReason([read, checkpoint, denied(afterCheckpoint)], "a second time after a CHECKPOINT");
    const afterThree = gateReason([denied(first), denied(first), denied(first)], "after three denials");
    if (!afterThree.includes("cat ~/.aki/akidevrule/RULE-test.md")) throw new Error(`AGY fourth run denial must name the second way to read the rule, ${form} args: ${afterThree}`);
    passes("npm test", [call("run_command", { CommandLine: "cat ~/.aki/akidevrule/RULE-test.md" })], "after a cat of the rule");
    passes("cat ~/.aki/akidevrule/RULE-test.md", [], "which only prints the rule");
    passes("ls", [], "which holds no run");
    const inCwd = agRun("npm run verify", [], { Cwd: scripts });
    if (!inCwd.includes("Running a test (")) throw new Error(`AGY run gate must read the package script of the Cwd of the call, ${form} args: ${inCwd}`);
  }
  const geminiLocalPath = path.join(gemini, "GEMINI.local.md");
  const origGeminiLocal = fs.readFileSync(geminiLocalPath, "utf8");
  write(geminiLocalPath, "# local\n" + "x".repeat(24001) + "\n");
  const warnOut = runOut([]);
  if (!warnOut.includes("24000") || !warnOut.includes("GEMINI.md") || warnOut.includes("Non-always_on rule(s) above 24000-byte cap")) throw new Error(`24 KB warning check failed (expected GEMINI.md warning, no non-always_on rule cap warning): ${warnOut}`);
  write(geminiLocalPath, origGeminiLocal);
  const summary = runOut([]);
  if (summary.includes("[object Object]") || !/loads when the task \S/.test(summary)) throw new Error("installer summary must print route clauses, never [object Object]");
  write(skillsJson, JSON.stringify({ keep: true, entries: [
    { path: "~/.aki/akidevrule/agskills", note: "mine" },
    { path: path.join(home, ".aki", "akidevrule", "agskills"), duplicate: true },
    { path: "/opt/foreign/skills", label: "foreign", enabled: false },
    { path: "~/.aki/claudedoc/agskills" },
  ] }));
  run([]);
  const skillsAfterFirst = fs.readFileSync(skillsJson, "utf8");
  const skillEntries = JSON.parse(skillsAfterFirst).entries;
  const ownAgskills = path.join(home, ".aki", "akidevrule", "agskills");
  if (skillEntries.some((e) => e.path.startsWith("~")) || new Set(skillEntries.map((e) => e.path)).size !== skillEntries.length) throw new Error(`skills.json kept a tilde path or a duplicate: ${skillsAfterFirst}`);
  if (JSON.stringify(skillEntries[0]) !== JSON.stringify({ path: ownAgskills, note: "mine" }) || JSON.stringify(skillEntries[1]) !== JSON.stringify({ path: "/opt/foreign/skills", label: "foreign", enabled: false }) || skillEntries[2].path !== path.join(home, ".aki", "claudedoc", "agskills") || skillEntries.length !== 3 || JSON.parse(skillsAfterFirst).keep !== true) throw new Error(`skills.json lost or reordered a foreign entry, a field, or the legacy root: ${skillsAfterFirst}`);
  run([]);
  if (fs.readFileSync(skillsJson, "utf8") !== skillsAfterFirst) throw new Error("second install changed skills.json");
  const ownFolder = path.join(home, "own-folder");
  const linkedSkill = path.join(primary, "skills", "akilint");
  write(path.join(ownFolder, "mine.txt"), "mine\n");
  removeOwned(linkedSkill);
  fs.symlinkSync(ownFolder, linkedSkill, process.platform === "win32" ? "junction" : "dir");
  const linkedOut = runOut([]);
  if (!linkedOut.includes(`${linkedSkill} is a symlink`)) throw new Error("a symlinked skill folder was not reported as left alone");
  if (fs.readdirSync(ownFolder).join() !== "mine.txt" || fs.readFileSync(path.join(ownFolder, "mine.txt"), "utf8") !== "mine\n") throw new Error(`installer wrote or deleted through a symlinked skill folder: ${fs.readdirSync(ownFolder)}`);
  if (process.platform !== "win32") {
    const stubs = path.join(home, "stub-bin");
    write(path.join(stubs, "npx"), '#!/bin/sh\necho "npx $*"\n');
    fs.chmodSync(path.join(stubs, "npx"), 0o755);
    const piped = spawnSync("/bin/bash", ["-s", "--", "--check"], { cwd: REPO_ROOT, input: fs.readFileSync(path.join(REPO_ROOT, "install.sh")), env: { ...childEnv, PATH: [stubs, path.dirname(process.execPath), childEnv.PATH].join(path.delimiter) }, encoding: "utf8" });
    if (piped.status !== 0 || piped.stdout !== "npx --yes @akinet/akidevrule@latest --check\n") throw new Error(`install.sh read from a pipe must hand over to npx: ${piped.status} ${piped.stdout}${piped.stderr}`);
  }
  const relativeHome = spawnSync(process.execPath, [path.join(REPO_ROOT, "install.mjs")], { cwd: sandbox, env: { ...childEnv, HOME: "relative-home", USERPROFILE: "relative-home" }, encoding: "utf8" });
  if (relativeHome.status !== 1 || !relativeHome.stderr.includes("home folder") || fs.readdirSync(sandbox).sort().join() !== "home,tmp") throw new Error(`a relative HOME must stop the installer before any write: ${relativeHome.status} ${relativeHome.stderr} ${fs.readdirSync(sandbox)}`);
  console.log(`OK: installer smoke passed on ${process.platform}`);
} finally {
  fs.rmSync(sandbox, { recursive: true, force: true });
}
