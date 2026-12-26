#!/usr/bin/env python3
# suite_lint.py — mechanical detectors for the test-file failure shapes RULE-test.md owns (test.D1); each tag names the item it serves.
# Usage: suite_lint.py [--all] <path|dir> [...]   A dir expands to its git-tracked files matching the test-path signature (the nameRe/dirRe route of route-map.json), plus every other tracked code file and workflow YAML for [HOMEWIPE] alone; a file is linted as given (a workflow YAML for [HOMEWIPE] alone).
# Output: [TAG] path:line | short label      Exit: 0 clean · 1 any CERTAIN tag · 2 usage error.   Same grammar as scythe.py and release_lint.py.
# CERTAIN (verdicts): [TMPLIT] temp dir or file created at a literal /tmp path (B3) · [CLEANUP] a file that creates a temp dir and contains no removal call, unless it is bound to a suite preload (B2) · [EXIT] process.exit/sys.exit/os.Exit in a test (C3) · [UNBOUND] a runner test file whose first import is not the setup module the `test` script preloads by path (--import/--require), so a bare single-file run skips isolation (B2) · [HOMEWIPE] a recursive delete aimed at the home folder (agent.B3, B3), in the shapes and limits of the next two lines.
# [HOMEWIPE] reports, in .js/.mjs/.cjs/.ts/.tsx/.mts/.cts/.jsx, .py, .sh, .ps1 and .github/workflows/*.yml|yaml, a recursive delete whose target is: the home folder itself — a home source (HOME, USERPROFILE, homedir(), Path.home(), ~), an environment read of one with a default, any alternative of a `||`/`??`/`or` chain that is one, `${HOME…}` under any modifier, or a name whose nearest assignment above the delete (else its first one below) is one; every entry listed from it (a loop over readdir/listdir/iterdir or a home glob, find ~ -delete, ls ~ | xargs rm, Get-ChildItem | Remove-Item); a shell "$VAR"/* whose variable the file neither sets nor guards (${VAR:?}, set -u, a -n test), the volume root when it is empty; and, in a test file with no preload and no HOME override, any path built from a home source.
# [HOMEWIPE] does not read, so a file it passes is not cleared: .bash/.zsh and scripts without an extension, package.json scripts, Makefiles, composite actions (action.yml), Go and Rust; a target built across statements, lines or files, chosen by a ternary or a branch, or received as a function parameter; a delete behind a wrapper function or inside a command string; options held in a variable; encoded or generated code. A newly found shape joins this list, never the code: the control is reading the deletes before the code runs (agent.B3).
# SUGGESTED (review): [CLEANUP-FINALLY] removal present but no finally/after hook (B3) · [SLEEP] fixed sleep (C3) · [VACUOUS] assertion whose only argument is Array.isArray, typeof === 'function' or a bare identifier (C2) · [AMBIENT] an if on env/filesystem/platform state with an assertion or continue under it (C2) · [HOMEREAD] real HOME read with no preload and no restored override (B1) · [NET] literal non-loopback URL fetched in the default suite (B1) · [PORT] fixed or random-range port (B1) · [SRCPIN] a project source file read by a test (C1) · [HISTORY] change-history comment (A3) · [ENVLEAK] a path-shaped env name (_DIR, _HOME, _PATH, _FILE, _ROOT) the source reads and the suite setup neither names nor clears by prefix; directory targets only (B2).

from __future__ import annotations

import ast
import io
import json
import re
import subprocess
import sys
import tokenize
from bisect import bisect_right
from itertools import accumulate
from pathlib import Path


def test_route() -> dict:
    here = Path(__file__).resolve()
    candidates = ([here.parents[3] / 'payload' / 'route-map.json'] if len(here.parents) > 3 else []) + [Path.home() / '.aki' / 'akidevrule' / 'route-map.json']
    for p in candidates:
        try:
            return next(r for r in json.loads(p.read_text(encoding='utf-8'))['routes'] if 'RULE-test.md' in r['rules'] and 'nameRe' in r)
        except (OSError, ValueError, KeyError, StopIteration):
            pass
    print("suite_lint: no test-path route (RULE-test.md with nameRe) in route-map.json (payload/ or ~/.aki/akidevrule)", file=sys.stderr)
    raise SystemExit(2)


_route = test_route()
TEST_NAME = re.compile(_route['nameRe'])
TEST_DIR = re.compile(_route['dirRe'])
CODE_EXT = {'.js', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts', '.jsx', '.py', '.go', '.rs', '.sh', '.ps1'}
_JS_EXT = {'.js', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts', '.jsx'}
_C_COMMENT_EXT = _JS_EXT | {'.go', '.rs'}
_HASH_COMMENT_EXT = {'.py', '.sh', '.ps1', '.yml', '.yaml'}
_TS_LOADERS = {'tsx', 'ts-node', 'esbuild-register', '@swc-node', 'jiti'}
_TS_EXT_MAP = {'.js': ('.ts', '.tsx'), '.mjs': ('.mts',), '.cjs': ('.cts',)}
CERTAIN = {'TMPLIT', 'CLEANUP', 'EXIT', 'UNBOUND', 'HOMEWIPE'}

TMPLIT = re.compile(r'\b(?:mkdtemp(?:Sync)?|mkdir(?:Sync)?|writeFile(?:Sync)?|open|join|makedirs|TemporaryDirectory|NamedTemporaryFile|mkdtemp)\(\s*[\'"`]/tmp')
TMP_CREATE = re.compile(r'\b(?:mkdtemp(?:Sync)?|tempfile\.mkdtemp)\(')
TMP_REMOVE = re.compile(r'\b(?:rm(?:Sync)?|rmdir(?:Sync)?|rimraf|rmtree|RemoveAll|unlink(?:Sync)?)\(|\brm\s+-rf?\b')
FINALLY = re.compile(r'\bfinally\b|\bafter(?:Each|All)?\s*\(|\bt\.after\s*\(|\bt\.Cleanup\s*\(|\baddfinalizer\b|\bdefer\s+')
EXIT_JS = re.compile(r'\bprocess\.exit\s*\(')
EXIT_PY = re.compile(r'\bsys\.exit\s*\(')
EXIT_GO = re.compile(r'\bos\.Exit\s*\(')
SLEEP = re.compile(r'\bsetTimeout\(\s*\w+\s*,\s*\d+\s*\)|\btime\.sleep\(|^\s*sleep\s+\d')
VACUOUS = re.compile(r'\b(?:assert(?:\.ok|\.equal|\.strictEqual)?|expect)\(\s*(?:Array\.isArray\([^()]*\)|typeof\s+[\w.$]+\s*===?\s*[\'"]function[\'"])\s*[,)]|\bassert(?:\.ok)?\(\s*[A-Za-z_$][\w$]*\s*[,)]|^\s*assert\s+[A-Za-z_]\w*\s*$')
AMBIENT_IF = re.compile(r'^\s*(?:if|elif)\b.*\b(?:process\.env|existsSync|process\.platform|homedir|which\b|PATH\b|os\.environ|os\.path\.exists|sys\.platform|shutil\.which)')
ASSERT_OR_SKIP = re.compile(r'\bassert\b|\bexpect\(|^\s*continue\b|^\s*return\b|\bt\.Skip')
HOMEREAD = re.compile(r'\bos\.homedir\(\)|\bhomedir\(\)|\bPath\.home\(\)|expanduser\(\s*[\'"]~|process\.env\.HOME\b|os\.environ(?:\.get)?\(?\[?[\'"]HOME[\'"]|\$HOME\b')
HOME_OVERRIDE = re.compile(r'process\.env\.HOME\s*=|os\.environ\[[\'"]HOME[\'"]\]\s*=|monkeypatch\.setenv\(\s*[\'"]HOME')
NET = re.compile(r'\b(?:fetch|request|axios(?:\.\w+)?|requests\.\w+|http\.Get|urlopen)\(\s*[\'"`]https?://(?!(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|example\.(?:com|org|net)|test\b))')
PORT = re.compile(r'\.listen\(\s*[1-9]\d*\b|(?i:port)[^\n]*Math\.random\(\)|Math\.random\(\)[^\n]*(?i:port)')
SRCPIN = re.compile(r'\b(?:readFile(?:Sync)?|open|read_text)\([^)]*[\'"][^\'"]*\.(?:m?js|cjs|tsx?|vue|rs|go|py)[\'"]')
HISTORY = re.compile(r'\bFix \d+\b|\b(?!S3\b)S[1-9]\d*\b|\bwas broken\b|\bregression from\b')
PRELOAD_CFG = re.compile(r'\bsetupFiles(?:AfterEach)?\b|\bglobalSetup\b')
PRELOAD_ARG = re.compile(r'(?:--import|--require|(?<=\s)-r)(?:=|\s+)(?:["\']([^"\']+)["\']|([^\s"\']+))')
FIRST_IMPORT = re.compile(r'^\s*import\b(?!\s+type\b)[^\'"`;]*[\'"]([^\'"]+)[\'"]|\brequire\(\s*[\'"]([^\'"]+)[\'"]\s*\)', re.M)
RUNNER_IMPORT = re.compile(r'[\'"](?:node:test|vitest|@jest/globals)[\'"]')
ENV_PATH_NAME = r'([A-Z][A-Z0-9_]*_(?:DIR|HOME|PATH|FILE|ROOT))\b'
ENV_PATH_READ = re.compile(r'process\.env\.' + ENV_PATH_NAME + r'|process\.env\[\s*[\'"]' + ENV_PATH_NAME + r'|os\.(?:environ(?:\.get)?|getenv)\s*[\[(]\s*[\'"]' + ENV_PATH_NAME)
SETUP_PREFIX = re.compile(r'\bstarts[Ww]ith\(\s*(?:\(([^)]*)\)|[\'"]([A-Z][A-Z0-9_]*)[\'"])')
_PREFIX_STR = re.compile(r'[\'"]([A-Z][A-Z0-9_]*)[\'"]')
SETUP_REGEX = re.compile(r'(?:/(\^(?:\(\?:?)?[A-Z][A-Z0-9_|()?-]*_[A-Z0-9_|()?-]*)/|re\.(?:match|search|compile)\(\s*r?[\'"](\^(?:\(\?:?)?[A-Z][A-Z0-9_|()?-]*_[A-Z0-9_|()?-]*)[\'"])')

_HOME_ATOM = r'''(?:os\.homedir\(\)|(?<![\w.])homedir\(\)|process\.env\.(?:HOME|USERPROFILE)\b|process\.env\[\s*['"](?:HOME|USERPROFILE)['"]\s*\]|os\.environ\[\s*['"](?:HOME|USERPROFILE)['"]\s*\]|os\.(?:environ\.get|getenv)\(\s*['"](?:HOME|USERPROFILE)['"]\s*(?:,[^()\n]{0,80})?\)|(?:pathlib\.)?Path\.home\(\)|(?:os\.path\.)?expanduser\(\s*['"]~['"]\s*\)|\$env:(?:USERPROFILE|HOME)\b|\$\{HOME\}|\$HOME\b|(?:pathlib\.)?Path\(\s*['"]~['"]\s*\)\.expanduser\(\))'''
HOME_ATOM = re.compile(_HOME_ATOM)
HOME_WRAP = re.compile(r'(?:path\.resolve|path\.normalize|(?:fs\.)?realpathSync(?:\.native)?|String|(?:pathlib\.)?Path|os\.path\.(?:abspath|realpath|normpath)|os\.fspath|str)\((.*)\)(?:\.resolve\(\))?')
HOME_OR = re.compile(r'\|\||\?\?|\bor\b')
IDENT = re.compile(r'(?<![\w$.])[A-Za-z_$][\w$]*')
ALIAS_CODE = re.compile(r'^\s*(?:export\s+)?(?:(?:const|let|var)\s+)?([A-Za-z_$][\w$]*)\s*(?::\s*[\w.\[\]|][\w.\[\]| ]*)?=(?!=)\s*(.+)$')
ALIAS_DESTRUCTURE = re.compile(r'\{\s*(HOME|USERPROFILE)\s*(?::\s*([A-Za-z_$][\w$]*)\s*)?\}\s*=\s*process\.env\b')
ALIAS_SHELL = re.compile(r'^\s*(?:export\s+|local\s+|readonly\s+)?([A-Za-z_]\w*)=(.*)$')
ALIAS_PS = re.compile(r'^\s*\$([A-Za-z_]\w*)\s*=(.*)$')
DELETE_CALL = re.compile(r'(?<![\w$.])(?:(?:fs\.promises|fs|fsp|fse)\.)?(rmSync|rmdirSync|rmdir|rm|rimraf(?:\.sync|Sync)?|removeSync|remove|emptyDirSync|emptyDir|rmtree)\(|(?<![\w$.])shutil\.(rmtree)\(')
DELETE_NEEDS_FLAG = {'rmSync', 'rmdirSync', 'rmdir', 'rm'}
ARG_SPAN = 600
SHELL_RM = re.compile(r'(?:(?<![\w./$-])|(?<=/))rm\s+((?:-[-\w]+\s+)+)([^\n;|&]+)')
SHELL_SHORT_FLAGS = re.compile(r'-[A-Za-z]+')
SHELL_MODIFIER = re.compile(r'\$\{([A-Za-z_]\w*)(?:[^\w{}\n][^{}\n]*)?\}')
ROLE_DEPTH = 8
PS_REMOVE = re.compile(r'(?i)(?<![\w$-])(?:Remove-Item|rmdir|rd|ri|del|erase|rm)\s+([^\n;|]+)')
SHELL_HOME_OVERRIDE = re.compile(r'^[ \t]*(?:export[ \t]+)?HOME=', re.M)
LIST_CALL = re.compile(r'(?<![\w$])(?:readdirSync|readdir|opendirSync|opendir|listdir|scandir)\(')
LIST_METHOD = re.compile(r'((?:pathlib\.)?Path\.home\(\)|(?<![\w$.])[A-Za-z_$][\w$]*)\.(?:iterdir|glob|rglob)\(')
LOOP_VAR = re.compile(r'\bfor\b\s*(?:await\b\s*)?(?:\(\s*)?(?:(?:const|let|var)\s+)?([A-Za-z_$][\w$]*)\s+(?:of|in)\b|\.(?:forEach|map)\(\s*(?:async\b\s*)?(?:\(\s*)?([A-Za-z_$][\w$]*)')
STRING_LITERAL = re.compile(r'''(['"`])(?:\\.|(?!\1)[^\\\n])*\1''')
SHELL_FOR = re.compile(r'\bfor\s+([A-Za-z_]\w*)\s+in\s+([^\n;]+)')
SHELL_FIND = re.compile(r'(?<![\w./$-])find\s+(?:-[HLP]\s+)*(\S+)([^\n]*)')
FIND_DELETES = re.compile(r'\s-delete\b|\s-exec(?:dir)?\s+(?:\S*/)?rm\b|\|\s*xargs\b[^\n|]*\brm\b')
SHELL_LS_RM = re.compile(r'(?<![\w./$-])ls\s+(?:-\w+\s+)*(\S+)\s*\|\s*xargs\b[^\n|;&]*\brm\s+-\w*[rR]')
SHELL_VAR_GLOB = re.compile(r'\$(?:\{([A-Za-z_]\w*)\}|([A-Za-z_]\w*))/(?:\*|\.\*|\.\[!\.\]\*)')
SHELL_ALWAYS_SET = {'HOME', 'PWD', 'OLDPWD'}
SHELL_GIVES = re.compile(r'(?:^|[\s;(])(?:([A-Za-z_]\w*)=|for[ \t]+([A-Za-z_]\w*)[ \t]+in\b|read[ \t]([^\n;|&]*))|\$\{([A-Za-z_]\w*):?[?=]|-[nz][ \t]+"?\$\{?([A-Za-z_]\w*)', re.M)
SHELL_NOUNSET = re.compile(r'^[ \t]*set[ \t]+-\w*u|\bset[ \t]+-o[ \t]+nounset', re.M)
PS_LIST_REMOVE = re.compile(r'(?i)(?<![\w$-])(?:Get-ChildItem|gci)\s+(?:-\w+\s+)*(\S+)(?:\s[^\n|;]{0,200})?\|\s*(?:Remove-Item|ri|rm|del)\b[^\n|;]{0,200}-r(?:ecurse)?\b')
HOMEWIPE_LABEL = {
    'exact': 'recursive delete of the home folder itself',
    'child': 'recursive delete of every entry listed from the home folder',
    'unset': 'recursive delete under a variable this file neither sets nor guards, the volume root when it is empty',
    'under': 'recursive delete of a path built from the real home, in a test with no isolation',
}
_YAML_EXT = {'.yml', '.yaml'}
_SHELL_EXT = {'.sh'} | _YAML_EXT
_PS_EXT = {'.ps1'} | _YAML_EXT
_CALL_EXT = _JS_EXT | {'.py'} | _YAML_EXT


def _unwrap(expr: str) -> str:
    e = expr.strip()
    for _ in range(4):
        m = HOME_WRAP.fullmatch(e)
        if not m:
            break
        e = m.group(1).strip()
    return e


def _home_kind(expr: str, is_home) -> str:
    """'exact' when expr is the home folder itself — a home source or a name is_home accepts, behind wrappers, or any alternative of a || / ?? / or chain — 'under' when it only contains one, '' otherwise."""
    if any(HOME_ATOM.fullmatch(p) or (IDENT.fullmatch(p) and is_home(p)) for p in map(_unwrap, HOME_OR.split(_unwrap(expr)))):
        return 'exact'
    if HOME_ATOM.search(expr) or any(is_home(name) for name in IDENT.findall(expr)):
        return 'under'
    return ''


def _shell_home_kind(token: str, is_home) -> str:
    """The same verdict for one shell or PowerShell word; a ${NAME…} modifier (:?, :-, %) is dropped before the name is judged."""
    word = token.strip()
    if word.startswith(("'$", "'~", '"~')):
        return ''
    t = SHELL_MODIFIER.sub(r'${\1}', word.strip('"\''))
    m = re.match(r'(?:~|(?i:\$env:(?:USERPROFILE|HOME))|\$\{?([A-Za-z_]\w*)\}?)(?![\w])', t)
    if not m or (m.group(1) and m.group(1) != 'HOME' and not is_home(m.group(1))):
        return ''
    rest = t[m.end():].strip('"\'')
    if word.endswith('*'):
        rest = rest.replace('"', '').replace("'", '')
    return 'exact' if re.fullmatch(r'[\\/]?(?:\*|\.\*|\.\[!\.\]\*)?', rest) else 'under'


def _first_arg(text: str, start: int) -> tuple[str, str]:
    """The first argument and the remaining argument text of the call whose opening parenthesis ends at start."""
    depth, quote, i, split = 0, '', start, -1
    while i < len(text) and i < start + ARG_SPAN:
        ch = text[i]
        if quote:
            if ch == '\\':
                i += 1
            elif ch == quote:
                quote = ''
        elif ch in '"\'`':
            quote = ch
        elif ch in '([{':
            depth += 1
        elif ch in ')]}':
            if depth == 0:
                break
            depth -= 1
        elif ch == ',' and depth == 0 and split < 0:
            split = i
        i += 1
    return (text[start:i], '') if split < 0 else (text[start:split], text[split + 1:i])


def _lists_home(line: str, is_home, is_listing) -> bool:
    """True when the line enumerates the home folder itself, directly or through a name holding such a listing."""
    if any(_home_kind(_first_arg(line, m.end())[0], is_home) == 'exact' for m in LIST_CALL.finditer(line)):
        return True
    return any(_home_kind(m.group(1), is_home) == 'exact' for m in LIST_METHOD.finditer(line)) or any(is_listing(name) for name in set(IDENT.findall(line)))


def _shell_given(text: str) -> set[str] | None:
    """Names the shell text gives a value or refuses to run without; None when nounset covers every name."""
    if SHELL_NOUNSET.search(text):
        return None
    given: set[str] = set()
    for m in SHELL_GIVES.finditer(text):
        given.update(g for g in (m.group(1), m.group(2), m.group(4), m.group(5)) if g)
        given.update((m.group(3) or '').split())
    return given


def lint_homewipe(f: Path, code_lines: list[str], under_too: bool) -> list[str]:
    """Recursive deletes aimed at the home folder, at every entry listed from it or at the volume root through an unset shell variable; with under_too also any path built from the home (agent.B3, test.B3)."""
    ext = f.suffix
    bound: dict[str, dict[int, list[tuple[str, str]]]] = {}

    def bind(name: str, n: int, form: str, value: str = '') -> None:
        bound.setdefault(name, {}).setdefault(n, []).append((form, value.strip().rstrip(';').rstrip()))

    for n, l in enumerate(code_lines, 1):
        if ext in _CALL_EXT:
            m = ALIAS_CODE.match(l)
            if m:
                bind(m.group(1), n, 'assign', m.group(2))
            for d in ALIAS_DESTRUCTURE.finditer(l):
                bind(d.group(2) or d.group(1), n, 'home')
            for v in LOOP_VAR.finditer(l):
                bind(v.group(1) or v.group(2), n, 'loop')
        if ext in _SHELL_EXT:
            m = ALIAS_SHELL.match(l)
            if m:
                bind(m.group(1), n, 'word', m.group(2))
            for loop in SHELL_FOR.finditer(l):
                bind(loop.group(1), n, 'words', loop.group(2))
        if ext in _PS_EXT:
            m = ALIAS_PS.match(l)
            if m:
                bind(m.group(1), n, 'word', m.group(2))
    bound_at = {name: list(by_line) for name, by_line in bound.items()}
    roles: dict[tuple[str, int], str] = {}
    lists_home: dict[int, bool] = {}
    depth = 0

    def line_lists_home(n: int) -> bool:
        if n not in lists_home:
            lists_home[n] = False
            lists_home[n] = _lists_home(code_lines[n - 1], has('home', n - 1), has('listing', n - 1))
        return lists_home[n]

    def judge(form: str, value: str, n: int) -> str:
        """The role one binding on line n gives its name, every name it uses judged from the lines above it."""
        is_home = has('home', n - 1)
        if form == 'home':
            return 'home'
        if form == 'assign':
            return 'home' if _home_kind(value, is_home) == 'exact' else 'listing' if line_lists_home(n) else ''
        if form == 'loop':
            return 'child' if line_lists_home(n) else ''
        if form == 'word':
            return 'home' if _shell_home_kind(value, is_home) == 'exact' else ''
        return 'child' if any(t.rstrip('"\'').endswith('*') and _shell_home_kind(t, is_home) == 'exact' for t in value.split()) else ''

    def role(name: str, at: int) -> str:
        """What the nearest binding of the name at or above line `at` makes it — 'home', a 'listing' of home, a 'child' of home or '' — else its first binding below."""
        nonlocal depth
        lines = bound_at.get(name)
        if not lines:
            return ''
        i = bisect_right(lines, at)
        n = lines[i - 1] if i else lines[0]
        if (name, n) not in roles:
            if depth == ROLE_DEPTH:
                return ''
            roles[name, n] = ''
            depth += 1
            roles[name, n] = next((r for r in (judge(form, value, n) for form, value in bound[name][n]) if r), '')
            depth -= 1
        return roles[name, n]

    def has(wanted: str, at: int):
        return lambda name: role(name, at) == wanted

    for n, name in sorted((n, name) for name, at in bound_at.items() for n in at):
        role(name, n)
    text = '\n'.join(code_lines)
    line_starts = [0, *accumulate(len(l) + 1 for l in code_lines)]
    hits: dict[int, str] = {}

    def record(at: int, target: str, kind: str) -> None:
        if kind in ('exact', 'child', 'unset') or (kind == 'under' and under_too):
            hits.setdefault(at, f"{HOMEWIPE_LABEL[kind]}: {' '.join(target.split())[:60]}")

    if ext in _CALL_EXT:
        for m in DELETE_CALL.finditer(text):
            target, rest = _first_arg(text, m.end())
            if m.group(1) in DELETE_NEEDS_FLAG and 'recursive' not in rest:
                continue
            at = bisect_right(line_starts, m.start())
            kind = _home_kind(target, has('home', at))
            record(at, target, 'child' if kind != 'exact' and any(role(name, at) == 'child' for name in IDENT.findall(STRING_LITERAL.sub('', target))) else kind)
    if ext in _SHELL_EXT:
        given = _shell_given(text)
        for m in SHELL_RM.finditer(text):
            if not any(t == '--recursive' or (SHELL_SHORT_FLAGS.fullmatch(t) and 'r' in t.lower()) for t in m.group(1).split()):
                continue
            at = bisect_right(line_starts, m.start())
            for token in m.group(2).split():
                kind = _shell_home_kind(token, has('home', at))
                unset = None if kind or "'" in token else SHELL_VAR_GLOB.fullmatch(token.replace('"', ''))
                name = (unset.group(1) or unset.group(2)) if unset else ''
                if not kind and _shell_home_kind(token, has('child', at)) == 'exact':
                    kind = 'child'
                elif name and name not in SHELL_ALWAYS_SET and given is not None and name not in given:
                    kind = 'unset'
                record(at, token, kind)
        for m in SHELL_FIND.finditer(text):
            at = bisect_right(line_starts, m.start())
            if _shell_home_kind(m.group(1), has('home', at)) == 'exact' and FIND_DELETES.search(m.group(2)):
                record(at, m.group(0), 'child')
        for m in SHELL_LS_RM.finditer(text):
            at = bisect_right(line_starts, m.start())
            if _shell_home_kind(m.group(1), has('home', at)) == 'exact':
                record(at, m.group(0), 'child')
    if ext in _PS_EXT:
        for m in PS_REMOVE.finditer(text):
            if not re.search(r'(?i)(?:^|\s)-r(?:ecurse)?\b', m.group(1)):
                continue
            at = bisect_right(line_starts, m.start())
            for token in m.group(1).split():
                if not token.startswith('-'):
                    record(at, token, _shell_home_kind(token, has('home', at)))
        for m in PS_LIST_REMOVE.finditer(text):
            at = bisect_right(line_starts, m.start())
            if _shell_home_kind(m.group(1), has('home', at)) == 'exact':
                record(at, m.group(0), 'child')
    return [f"[HOMEWIPE] {f}:{n} | {label} (agent.B3, test.B3)" for n, label in sorted(hits.items())]


def _py_comment_lines(lines: list[str]) -> set[int]:
    """Standalone Python comment lines and standalone docstring expressions (never string assignments)."""
    out: set[int] = set()
    text = '\n'.join(lines)
    try:
        tree = ast.parse(text)
        for node in ast.walk(tree):
            if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                for ln in range(node.lineno, (node.end_lineno or node.lineno) + 1):
                    out.add(ln)
        for tok in tokenize.generate_tokens(io.StringIO(text).readline):
            if tok.type == tokenize.COMMENT and lines[tok.start[0] - 1].lstrip().startswith('#'):
                out.add(tok.start[0])
        return out
    except (SyntaxError, tokenize.TokenError, IndentationError):
        py_doc: str | None = None
        for n, raw in enumerate(lines, 1):
            s = raw.strip()
            if py_doc is not None:
                out.add(n)
                if py_doc in s:
                    py_doc = None
                continue
            if s.startswith('#'):
                out.add(n)
            elif s.startswith('"""') or s.startswith("'''"):
                q = s[:3]
                out.add(n)
                if s.count(q) == 1:
                    py_doc = q
        return out


def _c_comment_lines(lines: list[str]) -> set[int]:
    """1-based lines holding only comments in C-style languages (tracks strings and inline /* */ spans)."""
    out: set[int] = set()
    in_block = False
    for n, raw in enumerate(lines, 1):
        i, length = 0, len(raw)
        has_code = False
        quote: str | None = None
        while i < length:
            ch = raw[i]
            nxt = raw[i + 1] if i + 1 < length else ''
            if in_block:
                if ch == '*' and nxt == '/':
                    in_block = False
                    i += 2
                else:
                    i += 1
            elif quote:
                has_code = True
                if ch == '\\' and i + 1 < length:
                    i += 2
                elif ch == quote:
                    quote = None
                    i += 1
                else:
                    i += 1
            elif ch in (' ', '\t', '\r'):
                i += 1
            elif ch == '/' and nxt == '/':
                break
            elif ch == '/' and nxt == '*':
                in_block = True
                i += 2
            elif ch in ('"', "'", '`'):
                has_code = True
                quote = ch
                i += 1
            else:
                has_code = True
                i += 1
        if not has_code and raw.strip():
            out.add(n)
    return out


def _comment_lines(lines: list[str], suffix: str) -> set[int]:
    """1-based line numbers that hold only comments or standalone Python docstrings (no trailing-code lines)."""
    if suffix == '.py':
        return _py_comment_lines(lines)
    if suffix in _C_COMMENT_EXT:
        return _c_comment_lines(lines)
    if suffix in _HASH_COMMENT_EXT:
        return {n for n, raw in enumerate(lines, 1) if raw.strip().startswith('#')}
    return set()


def is_test_path(rel: str) -> bool:
    name = rel.rsplit('/', 1)[-1]
    return bool(TEST_NAME.search(name) or TEST_DIR.search(rel)) and Path(name).suffix in CODE_EXT


def tracked(p: Path) -> list[str]:
    try:
        out = subprocess.run(['git', '-C', str(p), 'ls-files', '-z'], capture_output=True, check=True).stdout.decode('utf-8', 'replace')
        return [r for r in out.split('\0') if r]
    except (subprocess.CalledProcessError, FileNotFoundError):
        return [f.relative_to(p).as_posix() for f in p.rglob('*') if f.is_file() and 'node_modules' not in f.parts and '.git' not in f.parts]


def expand(target: str) -> tuple[list[Path], list[Path]]:
    """Test files (every detector), then the other code files and workflow YAML ([HOMEWIPE] alone)."""
    p = Path(target)
    if p.is_file():
        return ([], [p]) if p.suffix in _YAML_EXT else ([p], [])
    rels = tracked(p)
    return [p / r for r in rels if is_test_path(r)], [p / r for r in rels if not is_test_path(r) and (Path(r).suffix in CODE_EXT or (Path(r).suffix in _YAML_EXT and '/.github/workflows/' in '/' + r))]


def repo_root(f: Path) -> Path:
    base = f.resolve().parent
    for d in [base, *base.parents]:
        if any((d / m).exists() for m in ('package.json', 'pyproject.toml', 'go.mod', 'Cargo.toml', '.git')):
            return d
    return base


def _test_preload_args(root: Path) -> list[str]:
    try:
        script = json.loads((root / 'package.json').read_text(encoding='utf-8'))['scripts']['test']
    except (OSError, ValueError, KeyError, TypeError):
        return []
    if not isinstance(script, str):
        return []
    out: list[str] = []
    for m in PRELOAD_ARG.finditer(script):
        arg = (m.group(1) or m.group(2) or '').strip()
        if not arg:
            continue
        pkg = arg.split('/', 1)[0] if not arg.startswith('@') else '/'.join(arg.split('/', 2)[:2])
        if arg in _TS_LOADERS or pkg in _TS_LOADERS or any(arg.startswith(loader + '/') for loader in _TS_LOADERS):
            continue
        out.append(arg)
    return out


_preload: dict[Path, bool] = {}


def has_preload(root: Path) -> bool:
    """A suite-level isolation preload (test.B2) makes per-file cleanup and HOME tags moot."""
    if root in _preload:
        return _preload[root]
    found = bool(_test_preload_args(root))
    if not found:
        for cfg in root.glob('*.config.*'):
            if cfg.name.startswith(('vitest', 'jest')) and PRELOAD_CFG.search(cfg.read_text(encoding='utf-8', errors='replace')):
                found = True
                break
    if not found and any(root.rglob('conftest.py')):
        found = True
    _preload[root] = found
    return found


_preload_files: dict[Path, list[Path]] = {}


def preload_files(root: Path) -> list[Path]:
    """Setup modules the `test` script loads by path (--import/--require): what a bare single-file run skips (test.B2)."""
    if root not in _preload_files:
        found: list[Path] = []
        for a in _test_preload_args(root):
            norm_a = a.replace('\\', '/')
            if norm_a.startswith('/') or ':' in norm_a:
                continue
            p = (root / norm_a).resolve()
            if p.is_file():
                found.append(p)
        _preload_files[root] = found
    return _preload_files[root]


def unbound_line(f: Path, code: str, preloads: list[Path]) -> int:
    """0 when the file's first import is one of the preloads, else the line of that first import."""
    m = FIRST_IMPORT.search(code)
    if not m:
        return 1
    spec = m.group(m.lastindex)
    line = code.count('\n', 0, m.start(m.lastindex)) + 1
    if not spec.startswith('.'):
        return line
    target = (f.parent / spec).resolve()
    candidates = {target} | {target.with_suffix(ext) for ext in _TS_EXT_MAP.get(target.suffix, ())}
    if any(p in candidates or p.with_suffix('') == target for p in preloads):
        return 0
    return line


def lint_envleak(root: Path) -> list[str]:
    """Path-shaped env names the source reads and the suite setup never names or clears: an inherited value reaches the code under test (test.B2)."""
    rels = tracked(root)
    setups = preload_files(root) or [(root / r).resolve() for r in rels if r.rsplit('/', 1)[-1] == 'conftest.py']
    if not setups:
        return []
    setup = '\n'.join(s.read_text(encoding='utf-8', errors='replace') for s in setups)
    prefixes = [s for tup, single in SETUP_PREFIX.findall(setup) for s in (_PREFIX_STR.findall(tup) if tup else [single])]
    cleared = []
    for js_re, py_re in SETUP_REGEX.findall(setup):
        source = js_re or py_re
        try:
            cleared.append(re.compile(source))
        except re.error:
            pass
    out: list[str] = []
    seen: set[str] = set()
    for rel in sorted(rels):
        f = root / rel
        if is_test_path(rel) or f.suffix not in CODE_EXT or f.resolve() in setups:
            continue
        try:
            lines = f.read_text(encoding='utf-8', errors='replace').splitlines()
        except OSError:
            continue
        comments = _comment_lines(lines, f.suffix)
        for n, l in enumerate(lines, 1):
            if n in comments:
                continue
            for m in ENV_PATH_READ.finditer(l):
                name = m.group(m.lastindex)
                if name in seen:
                    continue
                seen.add(name)
                if re.search(rf'\b{name}\b', setup) or any(name.startswith(p) for p in prefixes) or any(c.match(name) for c in cleared):
                    continue
                out.append(f"[ENVLEAK] {f}:{n} | reads {name}, which the suite setup neither names nor clears — an inherited value reaches the code under test (test.B2, review)")
    return out


RUNNER_SPEC = re.compile(r'\.(?:test|spec)\.[a-z0-9]+$|_test\.[a-z0-9]+$|^test_.*\.py$')
RUNNER_API = re.compile(r'(?:from\s+[\'"](?:vitest|@jest/globals|node:test)[\'"])|(?:\b(?:describe|it|test)\s*\()')


def file_uses_preload(f: Path, text: str) -> bool:
    """Only suppress per-file checks when the repo preload actually wraps this file's runner."""
    root = repo_root(f)
    if not has_preload(root):
        return False
    if f.suffix == '.py':
        return any(root.rglob('conftest.py'))
    rf = f.resolve()
    rel_parts = set(rf.relative_to(root).parts) if root in rf.parents else set(rf.parts)
    if 'scripts' in rel_parts and not RUNNER_SPEC.search(f.name) and not RUNNER_API.search(text):
        return False
    if f.name.startswith(('test-', 'test_')) and not RUNNER_SPEC.search(f.name) and not RUNNER_API.search(text):
        return False
    return True


def lint_file(f: Path) -> list[str]:
    try:
        lines = f.read_text(encoding='utf-8', errors='replace').splitlines()
    except OSError:
        return []
    out: list[str] = []
    comments = _comment_lines(lines, f.suffix)
    code_lines = ['' if n in comments else l for n, l in enumerate(lines, 1)]
    code_text = '\n'.join(code_lines)
    preload = file_uses_preload(f, code_text)
    setups = preload_files(repo_root(f)) if preload and f.suffix != '.py' else []
    if setups and f.resolve() not in setups and (RUNNER_SPEC.search(f.name) or RUNNER_IMPORT.search(code_text)):
        at = unbound_line(f, code_text, setups)
        if at:
            out.append(f"[UNBOUND] {f}:{at} | first import is not the suite preload {setups[0].name} — a bare single-file run skips isolation (test.B2)")
            preload = False
    live = '.live.' in f.name
    creates = [n for n, l in enumerate(code_lines, 1) if TMP_CREATE.search(l)]
    removes = bool(TMP_REMOVE.search(code_text))
    if creates and not removes and not preload:
        out.append(f"[CLEANUP] {f}:{creates[0]} | creates a temp dir and never removes it (test.B3)")
    elif creates and removes and not FINALLY.search(code_text):
        out.append(f"[CLEANUP-FINALLY] {f}:{creates[0]} | temp dir removed outside finally/after — leaks on failure (test.B3, review)")
    home_hits = [n for n, l in enumerate(code_lines, 1) if HOMEREAD.search(l)]
    if home_hits and not preload and not (HOME_OVERRIDE.search(code_text) and FINALLY.search(code_text)):
        out.append(f"[HOMEREAD] {f}:{home_hits[0]} | reads the real HOME with no preload and no restored override (test.B1, review)")
    out.extend(lint_homewipe(f, code_lines, under_too=not preload and not HOME_OVERRIDE.search(code_text) and not SHELL_HOME_OVERRIDE.search(code_text)))
    exit_re = EXIT_JS if f.suffix in _JS_EXT else EXIT_PY if f.suffix == '.py' else EXIT_GO if f.suffix == '.go' else None
    for n, l in enumerate(lines, 1):
        if n in comments:
            if HISTORY.search(l):
                out.append(f"[HISTORY] {f}:{n} | change-history comment (test.A3, review)")
            continue
        if TMPLIT.search(l):
            out.append(f"[TMPLIT] {f}:{n} | literal /tmp path (test.B3)")
        if exit_re and exit_re.search(l):
            out.append(f"[EXIT] {f}:{n} | exit call truncates the run (test.C3)")
        if SLEEP.search(l):
            out.append(f"[SLEEP] {f}:{n} | fixed sleep (test.C3, review)")
        if VACUOUS.search(l):
            out.append(f"[VACUOUS] {f}:{n} | assertion that any non-empty output passes (test.C2, review)")
        if AMBIENT_IF.search(l) and any(ASSERT_OR_SKIP.search(x) for x in code_lines[n:n + 10]):
            out.append(f"[AMBIENT] {f}:{n} | assertion under a machine-state condition (test.C2, review)")
        if not live and NET.search(l):
            out.append(f"[NET] {f}:{n} | live URL in the default suite (test.B1, review)")
        if PORT.search(l):
            out.append(f"[PORT] {f}:{n} | fixed or random-range port (test.B1, review)")
        if SRCPIN.search(l):
            out.append(f"[SRCPIN] {f}:{n} | reads a source file instead of calling it (test.C1, review)")
    return out


def lint_delete_only(f: Path) -> list[str]:
    try:
        lines = f.read_text(encoding='utf-8', errors='replace').splitlines()
    except OSError:
        return []
    comments = _comment_lines(lines, f.suffix)
    return lint_homewipe(f, ['' if n in comments else l for n, l in enumerate(lines, 1)], under_too=False)


def main() -> None:
    show_all = '--all' in sys.argv
    targets = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not targets:
        print("usage: suite_lint.py [--all] <path|dir> [...]", file=sys.stderr)
        sys.exit(2)
    files: list[Path] = []
    delete_only: list[Path] = []
    for t in targets:
        tests, others = expand(t)
        files.extend(tests)
        delete_only.extend(others)
    findings: list[str] = []
    for root in sorted({repo_root(Path(t) / '_') for t in targets if Path(t).is_dir()}):
        findings.extend(lint_envleak(root))
    for f in files:
        findings.extend(lint_file(f))
    for f in delete_only:
        findings.extend(lint_delete_only(f))
    certain = [x for x in findings if x.split(']')[0][1:] in CERTAIN]
    findings.sort(key=lambda x: (x.split(']')[0][1:] not in CERTAIN, x))
    cap = 40
    shown = findings if show_all or len(findings) <= cap else findings[:cap]
    for line in shown:
        print(line)
    if len(shown) < len(findings):
        counts: dict[str, int] = {}
        for line in findings:
            tag = line.split()[0]
            counts[tag] = counts.get(tag, 0) + 1
        print(f"--- {len(findings) - cap} more findings suppressed ---")
        print('  '.join(f"{t} {c}" for t, c in counts.items()) + f"  (total {len(findings)}, files {len(files)})")
    sys.exit(1 if certain else 0)


if __name__ == '__main__':
    main()
