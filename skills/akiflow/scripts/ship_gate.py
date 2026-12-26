#!/usr/bin/env python3
# ship_gate.py — refuses push/deploy when an /akiship run's B7 receipt is incomplete or holds an open blocking Q (RULE-release.md B7 fail-closed contract, step 7; B8).
# Usage: ship_gate.py <receipt.md>   The receipt is the run's report block written to a scratchpad file before Phase 3 step 4 (skills/akiship/SKILL.md § Report).
# Receipt grammar: one line per gate step `S<n> PASS|FIXED|FAIL|N/A — <evidence>` for S0–S9; self-interrogation answers as lines `(1)`–`(4)`; open items as lines starting `Q<n>` / `N<n>`. Leading list markers, bold/backtick wrappers, and fenced blocks are handled.
# Output: [TAG] path:line | short label      Exit: 0 push allowed · 1 push refused · 2 usage error.   Same grammar as scythe.py and release_lint.py.
# Tags: [MISSING] a step or self-interrogation answer with no line (NOT RUN = FAIL) · [FAIL] a step scored FAIL · [EVIDENCE] a step with missing/vague evidence after the dash · [HEDGE] PASS/FIXED/N/A evidence resting on a forbidden hedge or un-negated unverified claim · [HOLD] any open blocking `Q` item (closed/resolved `Q` items without `unverified` pass per agent.A4).

from __future__ import annotations

import re
import sys
import unicodedata
from pathlib import Path

STEPS = range(10)
QUESTIONS = range(1, 5)
HEDGES = re.compile(r'\b(should|presumably|probably|looks fine|seems|expected to)\b', re.I)
_NEGATED_UNVERIFIED = re.compile(r"(?<![\w./])(?:0|zero|no|none)\s+(?:(?:items?|flows?)\s+)?(?:unverified|not\s+verified)", re.I)
_UNVERIFIED = re.compile(r"unverified|(?:(?:not|never|cannot|unable\s+to)|n['’]t)(?:\s+yet)?(?:\s+(?:be|been))?(?:\s+(?:fully|independently))?\s+verif(?:y|ied)|(?:chưa(?:\s+thể)?|không\s+thể)\s+(?:được\s+)?(?:kiểm\s+(?:chứng|tra)|xác\s+(?:minh|nhận)|verif(?:y|ied))", re.I)
_CLOSED_STATUS = r'(?:closed|resolved|answered|done|đã\s+(?:đóng|chốt|xử lý|trả lời))'
_CLOSED_Q_PREFIX = re.compile(
    rf'^(?:(?::\s*)?[\(\[]\s*{_CLOSED_STATUS}\s*[\)\]]|(?:[—–:-]\s*)+{_CLOSED_STATUS}(?=\s*(?:[:—–.,;)\]-]|$)))',
    re.I,
)
_OPEN_Q_NEG = re.compile(r'\bnot\s+(?:yet\s+)?(?:done|resolved|closed|answered)\b|\bunanswered\b|\bunresolved\b|\bstill\s+open\b|chưa\s+(?:đóng|chốt|xong|xử lý|trả lời)', re.I)
_VAGUE_EVIDENCE = {'yes', 'ok', 'done', 'good', 'fine', 'clean', 'pass'}

_FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
_PREFIX = re.compile(r'^\s*(?:[-*+]\s+)?(?:\*\*|__|`)*')
_STEP = re.compile(r'S(\d+)(?:\*\*|__|`)*:?\s+(?:\*\*|__|`)*(PASS|FIXED|FAIL|N/A)\b(?:\*\*|__|`)*\s*(.*)$', re.I)
_DASH = re.compile(r'^[—–-]+\s*(.*)$')
_ANSWER = re.compile(r'\((\d)\)(?:\*\*|__|`)*:?\s*(.*)$')
_STRUCK_Q = re.compile(r'~~\s*(Q\d+)\b.*?~~(.*)$', re.I)
_QITEM = re.compile(r'(Q\d+)\b(?:\*\*|__|`)*\s*(.*)$', re.I)
_TNITEM = re.compile(r'[TN]\d+\b')
_INTERROG_HDR = re.compile(r'(?:self[- ]?interrogat(?:ion|ing|e)?|tự vấn)', re.I)


def _update_fence(raw: str, fence_run: str) -> tuple[str, bool]:
    m = _FENCE.match(raw)
    if fence_run:
        if m and m.group(1)[0] == fence_run[0] and len(m.group(1)) >= len(fence_run) and not raw[m.end():].strip():
            return '', True
        return fence_run, True
    if m and not (m.group(1)[0] == '`' and '`' in raw[m.end():]):
        return m.group(1), True
    return '', False


def check(path: Path) -> list[str]:
    lines = unicodedata.normalize('NFC', path.read_text(encoding='utf-8', errors='replace')).splitlines()
    steps: dict[int, int] = {}
    answers: dict[int, int] = {}
    answer_candidates: list[tuple[int, int, bool, int]] = []
    findings: list[str] = []
    fence_run = ''
    has_interrog_hdr = False
    in_interrog = False
    last_step_line = 0
    for n, raw in enumerate(lines, 1):
        fence_run, skip = _update_fence(raw, fence_run)
        if skip:
            continue
        body = _PREFIX.sub('', raw, count=1).replace('**', '').replace('__', '').replace('`', '')
        if m := _STEP.match(body):
            in_interrog = False
            if has_interrog_hdr and not any(in_hdr for _, _, in_hdr, _ in answer_candidates):
                has_interrog_hdr = False
            step, status, rest = int(m.group(1)), m.group(2).upper(), (m.group(3) or '').strip()
            steps.setdefault(step, n)
            last_step_line = n
            if status == 'FAIL':
                findings.append(f"[FAIL] {path}:{n} | S{step} scored FAIL — fix it before push")
            dm = _DASH.match(rest)
            if not dm:
                findings.append(f"[EVIDENCE] {path}:{n} | S{step} {status} missing dash and evidence")
                continue
            evidence = dm.group(1).strip()
            if len(re.sub(r'[\W_]+', '', evidence)) < 2 or evidence.lower() in _VAGUE_EVIDENCE:
                findings.append(f"[EVIDENCE] {path}:{n} | S{step} {status} has missing or vague evidence after the dash")
            elif status in ('PASS', 'FIXED', 'N/A'):
                if h := HEDGES.search(evidence):
                    findings.append(f"[HEDGE] {path}:{n} | S{step} {status} rests on `{h.group(0)}` — an unverified claim, never valid evidence")
                elif u := _UNVERIFIED.search(_NEGATED_UNVERIFIED.sub('', evidence)):
                    findings.append(f"[HEDGE] {path}:{n} | S{step} {status} cites `{u.group(0)}` — score FAIL or hold as Q, never PASS")
        elif m := _STRUCK_Q.match(body):
            in_interrog = False
            q_rest = body[m.end(1):].replace('~~', '')
            has_block = bool(_OPEN_Q_NEG.search(q_rest)) or bool(_UNVERIFIED.search(_NEGATED_UNVERIFIED.sub('', q_rest)))
            if has_block:
                findings.append(f"[HOLD] {path}:{n} | open blocking question {m.group(1)} — push and deploy stay held until resolved (agent.A4 / B7)")
        elif m := _QITEM.match(body):
            in_interrog = False
            q_rest = m.group(2).strip()
            has_open_neg = bool(_OPEN_Q_NEG.search(q_rest))
            has_unverified = bool(_UNVERIFIED.search(_NEGATED_UNVERIFIED.sub('', q_rest)))
            is_closed = bool(_CLOSED_Q_PREFIX.match(q_rest)) and not has_open_neg and not has_unverified
            if not is_closed:
                findings.append(f"[HOLD] {path}:{n} | open blocking question {m.group(1)} — push and deploy stay held until resolved (agent.A4 / B7)")
        else:
            if in_interrog and (raw.lstrip().startswith('#') or _TNITEM.match(body)):
                in_interrog = False
            if hm := _INTERROG_HDR.search(raw):
                has_interrog_hdr = True
                in_interrog = True
                tail = re.sub(r'^[\s:*_`—–-]+', '', raw[hm.end():])
                if am := _ANSWER.match(tail):
                    if am.group(2).strip():
                        answer_candidates.append((int(am.group(1)), n, True, 0))
                continue
            if m := _ANSWER.match(body):
                if m.group(2).strip():
                    indent = len(raw) - len(raw.lstrip(' '))
                    answer_candidates.append((int(m.group(1)), n, in_interrog, indent))
    for q_num, ln, in_hdr, indent in answer_candidates:
        if has_interrog_hdr:
            if in_hdr:
                answers.setdefault(q_num, ln)
        elif ln > last_step_line and indent <= 2:
            answers.setdefault(q_num, ln)
    findings += [f"[MISSING] {path}:1 | no S{s} line — a step with no receipt was NOT RUN" for s in STEPS if s not in steps]
    findings += [f"[MISSING] {path}:1 | no self-interrogation answer ({q})" for q in QUESTIONS if q not in answers]
    return findings


def main() -> None:
    targets = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(targets) != 1 or not Path(targets[0]).is_file():
        print("usage: ship_gate.py <receipt.md>", file=sys.stderr)
        sys.exit(2)
    findings = check(Path(targets[0]))
    for line in findings:
        print(line)
    if findings:
        print(f"push refused: {len(findings)} finding(s)")
        sys.exit(1)
    print("push allowed")


if __name__ == '__main__':
    main()
