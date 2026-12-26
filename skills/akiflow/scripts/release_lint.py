#!/usr/bin/env python3
# release_lint.py — mechanical checks for the release record surfaces RULE-release.md owns: CHANGELOG.md shape (C1) and releases.json parity + highlight (C2–C4).
# Usage: release_lint.py [--latest] [--all] <project-dir|CHANGELOG.md> [...]   --latest checks the top block (plus the next block if top is an empty [Unreleased]) and newest-shipped parity.
# Output: [TAG] path:line | short label      Exit: 0 clean or review tags only · 1 any verdict tag · 2 usage error.   Same grammar as scythe.py.
# Verdict tags: [ORDER] sections out of canonical order · [SECTION] heading outside the closed vocabulary or duplicated · [LEVEL] version/section heading at the wrong level · [VERSION] `v`-prefixed version in CHANGELOG or releases.json (A3) · [PARITY] version present in one surface and absent from the other · [TYPE] releases.json type outside new|improved|fixed|internal · [HILITE] C2 highlight shape violation (>2 highlights, not first in changes[], or on fixed/internal).
# Review tags (candidates for judgment: printed after the verdicts, never auto-fixed, never changing the exit code): [HILITE] a version with a `new` change and no `highlight: true` line — a candidate for C2 judgment · [SPARSE] a top-level CHANGELOG bullet in the checked block(s) with fewer than 12 words outside code spans and link targets — a candidate for C1's per-bullet contract.

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

SECTIONS = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security']
TYPES = {'new', 'improved', 'fixed', 'internal'}
HIGHLIGHT_MAX = 2
SPARSE_WORDS = 12

_VERSION = re.compile(r'^(#+)\s*\[?(v?\d+\.\d+\.\d+[^\]\s]*|Unreleased)\]?', re.I)
_SECTION = re.compile(r'^(#+)\s*(.+?)\s*$')
_BULLET = re.compile(r'^[-*+]\s+\S')
_CODE_OR_TARGET = re.compile(r'`[^`]*`|\]\([^)]*\)')
_WORD = re.compile(r'[^\W_]+')
_FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')


def _bare_ver(v: str) -> str:
    return v[1:] if v[:1].lower() == 'v' else v


def _update_fence(raw: str, fence_run: str) -> tuple[str, bool]:
    m = _FENCE.match(raw)
    if fence_run:
        if m and m.group(1)[0] == fence_run[0] and len(m.group(1)) >= len(fence_run) and not raw[m.end():].strip():
            return '', True
        return fence_run, True
    if m and not (m.group(1)[0] == '`' and '`' in raw[m.end():]):
        return m.group(1), True
    return '', False


def _changelog_blocks(lines: list[str]) -> list[dict]:
    """Split a CHANGELOG into version blocks: {version, line, level, sections:[(name, line, level)]}."""
    blocks: list[dict] = []
    fence_run = ''
    for n, raw in enumerate(lines, 1):
        fence_run, skip = _update_fence(raw, fence_run)
        if skip or not raw.startswith('#'):
            continue
        vm = _VERSION.match(raw)
        if vm and (not blocks or len(vm.group(1)) <= 2 or blocks[-1]['level'] == len(vm.group(1))):
            blocks.append({'version': vm.group(2), 'line': n, 'level': len(vm.group(1)), 'sections': []})
            continue
        sm = _SECTION.match(raw)
        if sm and len(sm.group(1)) == 2 and sm.group(2).strip() != 'Changelog':
            blocks.append({'version': None, 'line': n, 'level': 2, 'sections': [], 'heading': raw.lstrip('# ').strip()})
            continue
        if sm and blocks and blocks[-1]['version'] and len(sm.group(1)) > blocks[-1]['level']:
            blocks[-1]['sections'].append((sm.group(2).strip('*').rstrip(':').strip(), n, len(sm.group(1))))
    return blocks


def _bullets(lines: list[str], start: int, end: int) -> list[tuple[int, str]]:
    """Top-level bullets in lines[start:end], each joined with its indented continuation lines: (1-based line, text). Fenced blocks are skipped."""
    out: list[tuple[int, str]] = []
    fence_run = ''
    in_bullet = False
    for i in range(start, end):
        raw = lines[i]
        fence_run, skip = _update_fence(raw, fence_run)
        if skip or not raw.strip():
            continue
        if _BULLET.match(raw):
            out.append((i + 1, raw))
            in_bullet = True
        elif in_bullet and raw[0] in ' \t':
            out[-1] = (out[-1][0], out[-1][1] + ' ' + raw.strip())
        else:
            in_bullet = False
    return out


def review_sparse(path: Path, lines: list[str], blocks: list[dict], all_blocks: list[dict]) -> list[str]:
    starts = [b['line'] for b in all_blocks]
    reviews: list[str] = []
    for b in blocks:
        if b['version'] is None:
            continue
        end = next((s - 1 for s in starts if s > b['line']), len(lines))
        for n, text in _bullets(lines, b['line'], end):
            words = len(_WORD.findall(_CODE_OR_TARGET.sub(' ', text)))
            if words < SPARSE_WORDS:
                reviews.append(f"[SPARSE] {path}:{n} | {words} words outside code spans — C1 asks who is affected, before→after and why (review)")
    return reviews


def lint_changelog(path: Path, latest: bool) -> tuple[list[str], list[str], list[str], list[str]]:
    lines = path.read_text(encoding='utf-8', errors='replace').splitlines()
    all_blocks = _changelog_blocks(lines)
    blocks = all_blocks[:1] if latest else all_blocks
    if latest and len(all_blocks) > 1:
        top, following = all_blocks[:2]
        if (top['version'] or '').lower() == 'unreleased' and not top['sections'] and not _bullets(lines, top['line'], following['line'] - 1):
            blocks = all_blocks[:2]
    findings: list[str] = []
    for b in blocks:
        if b['version'] is None:
            findings.append(f"[SECTION] {path}:{b['line']} | H2 `{b['heading']}` is not a version heading")
            continue
        if b['level'] != 2:
            findings.append(f"[LEVEL] {path}:{b['line']} | version heading at H{b['level']}, expected `## [{b['version']}] - <date>`")
        if b['version'][:1].lower() == 'v':
            findings.append(f"[VERSION] {path}:{b['line']} | `{b['version']}` carries a `v` prefix — A3 requires bare semver")
        names = [s[0] for s in b['sections']]
        seen: set[str] = set()
        for name, n, lvl in b['sections']:
            if name not in SECTIONS:
                findings.append(f"[SECTION] {path}:{n} | `{name}` is not one of {', '.join(SECTIONS)}")
            elif name in seen:
                findings.append(f"[SECTION] {path}:{n} | `{name}` repeated inside {b['version']}")
            if lvl != b['level'] + 1:
                findings.append(f"[LEVEL] {path}:{n} | section at H{lvl}, expected H{b['level'] + 1}")
            seen.add(name)
        std = [x for x in names if x in SECTIONS]
        uniq_std = list(dict.fromkeys(std))
        if uniq_std != sorted(uniq_std, key=SECTIONS.index):
            expected = ', '.join(sorted(uniq_std, key=SECTIONS.index))
            findings.append(f"[ORDER] {path}:{b['line']} | {b['version']}: {', '.join(uniq_std)} — expected {expected}")
    shipped = [_bare_ver(b['version']) for b in all_blocks if b['version'] and b['version'].lower() != 'unreleased']
    return findings, review_sparse(path, lines, blocks, all_blocks), shipped[:1] if latest else shipped, shipped


def lint_releases(path: Path, changelog_versions: list[str], all_changelog_versions: list[str], latest: bool) -> tuple[list[str], list[str]]:
    findings: list[str] = []
    reviews: list[str] = []
    try:
        data = json.loads(path.read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError) as e:
        return [f"[PARITY] {path}:1 | unreadable releases.json ({e})"], []
    items = data.get('releases') if isinstance(data, dict) else data
    if not isinstance(items, list) or any(not isinstance(r, dict) for r in items):
        return [f"[PARITY] {path}:1 | expected a list of release objects"], []
    text = path.read_text(encoding='utf-8').splitlines()

    def line_of(version: str) -> int:
        pat = re.compile(rf'"version"\s*:\s*"v?{re.escape(version)}"', re.I)
        for n, raw in enumerate(text, 1):
            if pat.search(raw):
                return n
        return 1

    raw_versions = [str(r.get('version', '')) for r in items]
    json_versions = [_bare_ver(rv) for rv in raw_versions]
    for v in changelog_versions:
        if json_versions.count(v) != 1:
            findings.append(f"[PARITY] {path}:1 | expected exactly one releases.json entry for {v}")
    for i, (r, rv, v) in enumerate(zip(items, raw_versions, json_versions)):
        if latest and i and v not in changelog_versions:
            continue
        n = line_of(v)
        if rv[:1].lower() == 'v':
            findings.append(f"[VERSION] {path}:{n} | releases.json version `{rv}` carries a `v` prefix — A3 requires bare semver")
        if v not in all_changelog_versions:
            findings.append(f"[PARITY] {path}:{n} | releases.json version {v} has no CHANGELOG entry")
        changes = r.get('changes', [])
        for c in changes:
            if c.get('type') not in TYPES:
                findings.append(f"[TYPE] {path}:{n} | {v}: type `{c.get('type')}` not in {', '.join(sorted(TYPES))}")
        hl = [c for c in changes if c.get('highlight')]
        if not hl and any(c.get('type') == 'new' for c in changes):
            reviews.append(f"[HILITE] {path}:{n} | {v}: has a `new` change but no `highlight: true` (review)")
        if len(hl) > HIGHLIGHT_MAX:
            findings.append(f"[HILITE] {path}:{n} | {v}: {len(hl)} highlighted lines, C2 allows at most {HIGHLIGHT_MAX}")
        if hl and any(not c.get('highlight') for c in changes[:len(hl)]):
            findings.append(f"[HILITE] {path}:{n} | {v}: highlighted line(s) must be first in changes[] (C2)")
        for c in hl:
            if c.get('type') in ('fixed', 'internal'):
                findings.append(f"[HILITE] {path}:{n} | {v}: highlight on `{c.get('type')}` is forbidden, C2 allows only new/improved")
    return findings, reviews


def lint_target(target: str, latest: bool) -> tuple[list[str], list[str]]:
    p = Path(target)
    changelog = p if p.is_file() else p / 'CHANGELOG.md'
    if not changelog.is_file():
        print(f"release_lint: no CHANGELOG.md at {target}", file=sys.stderr)
        sys.exit(2)
    findings, reviews, versions, all_versions = lint_changelog(changelog, latest)
    releases = changelog.parent / 'app' / 'data' / 'releases.json'
    if releases.is_file():
        release_findings, release_reviews = lint_releases(releases, versions, all_versions, latest)
        findings.extend(release_findings)
        reviews.extend(release_reviews)
    return findings, reviews


def main() -> None:
    latest = '--latest' in sys.argv
    show_all = '--all' in sys.argv
    targets = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not targets:
        print("usage: release_lint.py [--latest] [--all] <project-dir|CHANGELOG.md> [...]", file=sys.stderr)
        sys.exit(2)
    findings: list[str] = []
    reviews: list[str] = []
    for t in targets:
        target_findings, target_reviews = lint_target(t, latest)
        findings.extend(target_findings)
        reviews.extend(target_reviews)
    printed = findings + reviews
    cap = 40
    shown = printed if show_all or len(printed) <= cap else printed[:cap]
    for line in shown:
        print(line)
    if len(shown) < len(printed):
        counts: dict[str, int] = {}
        for line in printed:
            tag = line.split()[0]
            counts[tag] = counts.get(tag, 0) + 1
        print(f"--- {len(printed) - cap} more findings suppressed ---")
        print('  '.join(f"{t} {c}" for t, c in counts.items()) + f"  (total {len(printed)})")
    sys.exit(1 if findings else 0)


if __name__ == '__main__':
    main()
