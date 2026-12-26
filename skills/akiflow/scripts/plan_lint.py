#!/usr/bin/env python3
# plan_lint.py — mechanical checks that a project's plans and doc index agree with what shipped (RULE-docs.md B1, C3; RULE-release.md B7 step 5).
# Usage: plan_lint.py <project-dir> [...]
# Output: [TAG] path:line | short label      Exit: 0 clean · 1 any verdict tag · 2 usage error.   Same grammar as scythe.py and release_lint.py.
# Verdict tags: [DONE] an active plan in docs/plan/ whose every checkbox is ticked or closed `[-]`, so it belongs in docs/plan/done/ · [OPEN] a plan in docs/plan/done/ that still has an unticked box · [LINK] a docs/index.md link to a file that does not exist · [UNTRACKED] a docs/index.md link to a file git does not track, so a commit would ship the index without it.
# Review tag (never changes the exit code): [CLAIM] the newest block of a CHANGELOG.md (the root one, or one beside a package.json in a subdirectory) cites a plan that still has unticked boxes — confirm the entry claims only the ticked items.

from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

_BOX = re.compile(r'^\s*(?:[-*+]|\d+[.)])\s+\[([ xX-])\]')
_LINK = re.compile(r'\]\(([^)#\s]+\.md)(?:#[^)]*)?\)')
_PLAN_REF = re.compile(r'(?:docs/)?plan/((?!done/)[\w./-]+\.md)')
_PLAN_BRACE = re.compile(r'(?:docs/)?plan/((?!done/)(?:[\w./-]*/)?)\{([^}]+)\}\.md')
_VERSION = re.compile(r'^##\s+\[')
_FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
_SKIP_DIRS = {'node_modules', 'dist', 'build', 'out', 'target', 'vendor'}


def _update_fence(raw: str, fence_run: str) -> tuple[str, bool]:
    m = _FENCE.match(raw)
    if fence_run:
        if m and m.group(1)[0] == fence_run[0] and len(m.group(1)) >= len(fence_run) and not raw[m.end():].strip():
            return '', True
        return fence_run, True
    if m and not (m.group(1)[0] == '`' and '`' in raw[m.end():]):
        return m.group(1), True
    return '', False


def _boxes(path: Path) -> list[tuple[int, bool]]:
    out: list[tuple[int, bool]] = []
    fence_run = ''
    for n, raw in enumerate(path.read_text(encoding='utf-8', errors='replace').splitlines(), 1):
        fence_run, skip = _update_fence(raw, fence_run)
        if skip:
            continue
        m = _BOX.match(raw)
        if m:
            out.append((n, m.group(1) != ' '))
    return out


def _tracked(root: Path) -> set[str] | None:
    try:
        r = subprocess.run(['git', '-C', str(root), 'ls-files', '-z'], capture_output=True)
    except FileNotFoundError:
        return None
    if r.returncode != 0:
        return None
    return {p.decode('utf-8', 'replace') for p in r.stdout.split(b'\0') if p}


def lint_plans(root: Path) -> list[str]:
    plan_dir = root / 'docs' / 'plan'
    findings: list[str] = []
    if not plan_dir.is_dir():
        return findings
    done_dir = plan_dir / 'done'
    active = sorted(p for p in plan_dir.rglob('*.md') if done_dir not in p.parents)
    for p in active:
        boxes = _boxes(p)
        if boxes and all(done for _, done in boxes):
            findings.append(f"[DONE] {p}:1 | all {len(boxes)} items closed — move to docs/plan/done/")
    if done_dir.is_dir():
        for p in sorted(done_dir.rglob('*.md')):
            for n, done in _boxes(p):
                if not done:
                    findings.append(f"[OPEN] {p}:{n} | unticked item in a done plan — finish it, or move the plan back to docs/plan/")
    return findings


def lint_index(root: Path) -> list[str]:
    index = root / 'docs' / 'index.md'
    if not index.is_file():
        return []
    tracked = _tracked(root)
    findings: list[str] = []
    for n, raw in enumerate(index.read_text(encoding='utf-8', errors='replace').splitlines(), 1):
        for target in _LINK.findall(raw):
            if '://' in target:
                continue
            f = (index.parent / target).resolve()
            if not f.is_file():
                findings.append(f"[LINK] {index}:{n} | {target} does not exist")
                continue
            try:
                rel = f.relative_to(root.resolve()).as_posix()
            except ValueError:
                continue
            if tracked is not None and rel not in tracked:
                findings.append(f"[UNTRACKED] {index}:{n} | {target} exists but is not in git — `git add {rel}` or the commit ships a dead link")
    return findings


def _changelogs(root: Path) -> list[Path]:
    found = [root / 'CHANGELOG.md']
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in _SKIP_DIRS and not d.startswith('.'))
        if Path(dirpath) != root and 'CHANGELOG.md' in filenames and 'package.json' in filenames:
            found.append(Path(dirpath) / 'CHANGELOG.md')
    return [p for p in found if p.is_file()]


def review_changelog(root: Path) -> list[str]:
    findings: list[str] = []
    for changelog in _changelogs(root):
        findings += _review_one_changelog(root, changelog)
    return findings


def _plan_refs(line: str) -> list[str]:
    refs = _PLAN_REF.findall(line)
    for prefix, group in _PLAN_BRACE.findall(line):
        for item in group.split(','):
            part = item.strip()
            if part and not part.startswith('done/'):
                refs.append(f"{prefix}{part}.md")
    return refs


def _review_one_changelog(root: Path, changelog: Path) -> list[str]:
    lines = changelog.read_text(encoding='utf-8', errors='replace').splitlines()
    starts: list[int] = []
    fence_run = ''
    for i, raw in enumerate(lines):
        fence_run, skip = _update_fence(raw, fence_run)
        if not skip and _VERSION.match(raw):
            starts.append(i)
    if not starts:
        return []
    end = starts[1] if len(starts) > 1 else len(lines)
    findings: list[str] = []
    seen: set[str] = set()
    fence_run = ''
    for i in range(starts[0], end):
        fence_run, skip = _update_fence(lines[i], fence_run)
        if skip:
            continue
        for name in _plan_refs(lines[i]):
            plan = root / 'docs' / 'plan' / name
            if name in seen or not plan.is_file():
                continue
            seen.add(name)
            open_boxes = [n for n, done in _boxes(plan) if not done]
            if open_boxes:
                findings.append(f"[CLAIM] {changelog}:{i + 1} | cites docs/plan/{name}, which has {len(open_boxes)} unticked item(s) (first at line {open_boxes[0]}) — review")
    return findings


def main() -> None:
    targets = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not targets:
        print("usage: plan_lint.py <project-dir> [...]", file=sys.stderr)
        sys.exit(2)
    verdicts: list[str] = []
    reviews: list[str] = []
    for t in targets:
        root = Path(t)
        if not root.is_dir():
            print(f"plan_lint: not a directory: {t}", file=sys.stderr)
            sys.exit(2)
        verdicts += lint_plans(root) + lint_index(root)
        reviews += review_changelog(root)
    for line in verdicts + reviews:
        print(line)
    sys.exit(1 if verdicts else 0)


if __name__ == '__main__':
    main()
