#!/usr/bin/env python3
# Unit probes for the akiflow linters — the one command CI and a local run share: python3 scripts/test_lint_probes.py. Children get a home and temp folder made here (test.B2).
import json, os, re, subprocess, sys, tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SCRIPTS = REPO / "skills" / "akiflow" / "scripts"

def run_py(script, args, cwd=None, env=None, timeout=None):
    return subprocess.run([sys.executable, str(SCRIPTS / script), *args], cwd=cwd, env={**CHILD_ENV, **(env or {})}, text=True, capture_output=True, timeout=timeout)

def write(p, text):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")

with tempfile.TemporaryDirectory() as td:
    tmp = Path(td)
    (tmp / "home").mkdir()
    (tmp / "tmp").mkdir()
    CHILD_ENV = {**{k: v for k, v in os.environ.items() if k.upper() in ("PATH", "PATHEXT", "SYSTEMROOT")}, "HOME": str(tmp / "home"), "USERPROFILE": str(tmp / "home"), "TMPDIR": str(tmp / "tmp"), "TMP": str(tmp / "tmp"), "TEMP": str(tmp / "tmp"), "PYTHONDONTWRITEBYTECODE": "1"}

    # 1. release_lint.py: [HILITE] split, 4-backtick fences, H3 capture, [VERSION], "version": lookup
    rl_ok = tmp / "rl_ok"
    write(rl_ok / "CHANGELOG.md", "# Changelog\n\n## [1.0.0] - 2026-12-13\n\n### Added\n- Added a new feature for all users with clear before and after evidence and rationale.\n\n````markdown\n```text\n# Fake heading inside nested fence\n```\n````\n")
    write(rl_ok / "app/data/releases.json", json.dumps([{"version": "1.0.0", "date": "2026-12-13", "title": "Init", "changes": [{"type": "new", "text": "Added feature"}]}], indent=2))
    r = run_py("release_lint.py", ["--latest", str(rl_ok)])
    assert r.returncode == 0 and "[HILITE]" in r.stdout, f"missing-highlight should be exit 0 review: {r.returncode} {r.stdout}"

    rl_bad = tmp / "rl_bad"
    write(rl_bad / "CHANGELOG.md", "# Changelog\n\n## [v1.0.0] - 2026-12-13\n\n### Added features\n- Added a new feature for all users with clear before and after evidence and rationale.\n")
    write(rl_bad / "app/data/releases.json", json.dumps([{"version": "v1.0.0", "date": "2026-12-13", "title": "Mentions 1.0.0", "changes": [{"type": "fixed", "highlight": True, "text": "Fix"}, {"type": "new", "text": "B"}, {"type": "new", "highlight": True, "text": "C"}, {"type": "improved", "highlight": True, "text": "D"}]}], indent=2))
    r = run_py("release_lint.py", ["--latest", str(rl_bad)])
    assert r.returncode == 1 and "[VERSION]" in r.stdout and "[SECTION]" in r.stdout and r.stdout.count("[HILITE]") >= 3, f"release_lint bad case failed: {r.returncode} {r.stdout}"

    # 2. ship_gate.py: bold/backticks, hedges on N/A, unverified vs 0 unverified, open vs closed Q (C2), fences, self-interrogation anchor
    def make_receipt(extra="", s3="S3 PASS — detector output empty on full diff", s7="S7 PASS — 3 touched flows exercised locally; 0 unverified", q_hdr="## Self-interrogation\n"):
        steps = "\n".join([
            "- **S0** PASS — clean tree verified via git status",
            "- `S1`: PASS — Pre-bump state verified from CHANGELOG.md",
            "- S2 PASS — scythe exit 0 on touched files",
            f"- {s3}",
            "- S4 PASS — release_lint --latest exit 0",
            "- S5 PASS — plan_lint exit 0 and docs synced",
            "- S6 PASS — build and test suite exit 0",
            f"- {s7}",
            "- S8 PASS — minor bump justified by new feature",
            "- S9 PASS — whole-repo privileged handler check empty",
        ])
        ans = f"{q_hdr}(1) S3 was cheapest; ran detector command.\n(2) Unrehearsed schema drift if S3 skipped.\n(3) Diff touches no persisted state.\n(4) Exercised local write flow end to end.\n"
        return steps + "\n\n" + ans + "\n" + extra

    sg_clean = tmp / "sg_clean.md"
    write(sg_clean, make_receipt("Q1 (closed) — owner approved\nQ2 (đã đóng) — anh chốt\nQ3 [resolved] — chose A\nQ4 — closed: approved\nQ5: resolved\n~~Q6~~ — approved\n````markdown\nQ99 open inside fence\n````\n"))
    r = run_py("ship_gate.py", [str(sg_clean)])
    assert r.returncode == 0, f"clean ship_gate with structured closed Q failed: {r.returncode} {r.stdout}"

    sg_open_q = tmp / "sg_open_q.md"
    write(sg_open_q, make_receipt("- **Q1** — chờ owner duyệt trước khi đẩy\n"))
    r = run_py("ship_gate.py", [str(sg_open_q)])
    assert r.returncode == 1 and "[HOLD]" in r.stdout, f"open VI Q must hold: {r.returncode} {r.stdout}"

    for neg_q in [
        "Q1 — migration not done yet",
        "Q1 — design contradiction not yet resolved",
        "Q1 — wait until owner has answered",
        "Q1 — keep PR closed until backup finishes",
        "Q1 (closed) — migration not done yet",
        "~~Q1~~ — still unverified",
    ]:
        sg_neg = tmp / "sg_neg.md"
        write(sg_neg, make_receipt(neg_q + "\n"))
        r = run_py("ship_gate.py", [str(sg_neg)])
        assert r.returncode == 1 and "[HOLD]" in r.stdout, f"open/negated Q must hold ({neg_q!r}): {r.returncode} {r.stdout}"

    sg_closed_unv = tmp / "sg_closed_unv.md"
    write(sg_closed_unv, make_receipt("Q1 (closed) — flow still unverified\n"))
    r = run_py("ship_gate.py", [str(sg_closed_unv)])
    assert r.returncode == 1 and "[HOLD]" in r.stdout, f"closed Q mentioning unverified must hold: {r.returncode} {r.stdout}"

    sg_step_interrog = tmp / "sg_step_interrog.md"
    write(sg_step_interrog, make_receipt(s7="S7 PASS — 0 unverified; self-interrogation below"))
    r = run_py("ship_gate.py", [str(sg_step_interrog)])
    assert r.returncode == 0, f"step mentioning self-interrogation must not drop S7: {r.returncode} {r.stdout}"

    sg_inline_interrog = tmp / "sg_inline_interrog.md"
    write(sg_inline_interrog, make_receipt(q_hdr="Self-interrogation: "))
    r = run_py("ship_gate.py", [str(sg_inline_interrog)])
    assert r.returncode == 0, f"inline Self-interrogation: (1) must parse (1): {r.returncode} {r.stdout}"

    sg_early_interrog = tmp / "sg_early_interrog.md"
    write(sg_early_interrog, "Check steps and self-interrogation below:\n- S0 PASS — ok enough evidence\n(1) stray inside steps\n" + make_receipt(q_hdr="").replace("(1) S3 was cheapest; ran detector command.\n", ""))
    r = run_py("ship_gate.py", [str(sg_early_interrog)])
    assert r.returncode == 1 and "[MISSING]" in r.stdout, f"early self-interrogation mention must not leak into steps: {r.returncode} {r.stdout}"

    sg_hedge = tmp / "sg_hedge.md"
    write(sg_hedge, make_receipt(s3="S3 N/A — presumably none", s7="S7 PASS — flow unverified"))
    r = run_py("ship_gate.py", [str(sg_hedge)])
    assert r.returncode == 1 and r.stdout.count("[HEDGE]") == 2, f"hedged N/A + unverified PASS failed: {r.returncode} {r.stdout}"

    sg_nodash = tmp / "sg_nodash.md"
    write(sg_nodash, make_receipt(s3="S3 PASS missing dash here"))
    r = run_py("ship_gate.py", [str(sg_nodash)])
    assert r.returncode == 1 and "[EVIDENCE]" in r.stdout and "[MISSING]" not in r.stdout, f"missing dash should be [EVIDENCE]: {r.returncode} {r.stdout}"

    sg_stray_ans = tmp / "sg_stray_ans.md"
    write(sg_stray_ans, "- S0 PASS — ok enough evidence\n(1) stray inside steps\n" + make_receipt(q_hdr="").replace("(1) S3 was cheapest; ran detector command.\n", ""))
    r = run_py("ship_gate.py", [str(sg_stray_ans)])
    assert r.returncode == 1 and "[MISSING]" in r.stdout, f"stray (1) inside steps must not satisfy interrogation: {r.returncode} {r.stdout}"

    # 3. suite_lint.py: tsx-only preload, NodeNext .js->.ts, bare node:, Python conftest, C3 comment/docstring state machine
    sl_tsx = tmp / "sl_tsx"
    write(sl_tsx / "package.json", json.dumps({"scripts": {"test": "node --import tsx --test"}}))
    write(sl_tsx / "a.test.mts", "import { mkdtempSync } from 'node:fs';\nmkdtempSync('x');\n")
    r = run_py("suite_lint.py", [str(sl_tsx)])
    assert r.returncode == 1 and "[CLEANUP]" in r.stdout, f"tsx-only preload must not suppress [CLEANUP]: {r.returncode} {r.stdout}"

    sl_nodenext = tmp / "sl_nodenext"
    write(sl_nodenext / "package.json", json.dumps({"scripts": {"test": "node --import tsx --import \"./test/setup.ts\" --test"}}))
    write(sl_nodenext / "test/setup.ts", "process.env.HOME = '/sandbox';\n")
    write(sl_nodenext / "test/a.test.mts", "/* process.exit(1) */\nimport './setup.js';\nimport 'node:test';\n")
    r = run_py("suite_lint.py", [str(sl_nodenext)])
    assert r.returncode == 0, f"NodeNext preload + block comment should pass: {r.returncode} {r.stdout}"

    sl_unbound = tmp / "sl_unbound"
    write(sl_unbound / "package.json", json.dumps({"scripts": {"test": "node --import ./test/setup.js --test"}}))
    write(sl_unbound / "test/setup.js", "process.env.HOME = '/sandbox';\n")
    write(sl_unbound / "test/a.test.mjs", "import 'node:test';\nimport './setup.js';\n")
    r = run_py("suite_lint.py", [str(sl_unbound)])
    assert r.returncode == 1 and "[UNBOUND]" in r.stdout, f"bare node:test first import must be [UNBOUND]: {r.returncode} {r.stdout}"

    sl_c3_js = tmp / "sl_c3.test.js"
    write(sl_c3_js, '/* process.exit(1) */\n/* a */ /* b */\n/* a */ process.exit(1);\nprocess.exit(1); // note\n*ptr = process.exit(1);\ncode(); /* start\nprocess.exit(1);\n*/\nconst s = "/* not comment";\nprocess.exit(1);\n')
    r = run_py("suite_lint.py", [str(sl_c3_js)])
    assert r.returncode == 1 and r.stdout.count("[EXIT]") == 4, f"C3/N2 JS comment/inline-block/string probe expected 4 [EXIT]: {r.returncode} {r.stdout}"

    sl_bare_rel = tmp / "sl_bare_rel"
    write(sl_bare_rel / "package.json", json.dumps({"scripts": {"test": "node --import test/setup.js --test"}}))
    write(sl_bare_rel / "test/setup.js", "process.env.HOME = '/sandbox';\n")
    write(sl_bare_rel / "test/a.test.js", "import 'node:test';\n")
    r = run_py("suite_lint.py", [str(sl_bare_rel)])
    assert r.returncode == 1 and "[UNBOUND]" in r.stdout, f"bare relative preload must flag [UNBOUND]: {r.returncode} {r.stdout}"

    sl_py = tmp / "sl_py"
    write(sl_py / "pyproject.toml", "[project]\nname='x'\n")
    write(sl_py / "conftest.py", "import os\nfor k in list(os.environ):\n    if k.startswith(('APP_',)):\n        os.environ.pop(k, None)\n")
    write(sl_py / "src/mod.py", "import os\na = os.getenv('APP_DIR')\nb = os.getenv('OTHER_DIR')\n")
    write(sl_py / "tests/test_doc.py", '"""\nsys.exit(1)\n"""\ndef test_ok():\n    """sys.exit\x281)"""\n    assert 1 == 1\n')
    r = run_py("suite_lint.py", [str(sl_py)])
    assert r.returncode == 0 and "OTHER_DIR" in r.stdout and "APP_DIR" not in r.stdout and "[EXIT]" not in r.stdout, f"Python conftest + docstring probe failed: {r.returncode} {r.stdout}"

    sl_py_assign = tmp / "test_assign.py"
    write(sl_py_assign, 'sql = """\nsys.exit(1)\n"""\nsys.exit(1)\n')
    r = run_py("suite_lint.py", [str(sl_py_assign)])
    assert r.returncode == 1 and "[EXIT]" in r.stdout, f"Python triple-quoted string assignment must not swallow code: {r.returncode} {r.stdout}"

    sl_sh_py = tmp / "test-inline.sh"
    write(sl_sh_py, "#!/usr/bin/env bash\npython3 -c 'import sys; sys.exit\x280)'\n")
    r = run_py("suite_lint.py", [str(sl_sh_py)])
    assert r.returncode == 0 and "[EXIT]" not in r.stdout, f"Shell inline python3 sys.exit must not false-positive [EXIT]: {r.returncode} {r.stdout}"

    # 4. plan_lint.py: 4-backtick fences + recursive active plans
    pl = tmp / "pl"
    write(pl / "docs/plan/done/x.md", "# Done\n````markdown\n```md\n- [ ] fake inside 4-backtick fence\n```\n````\n- [x] real\n")
    r = run_py("plan_lint.py", [str(pl)])
    assert r.returncode == 0, f"plan_lint 4-backtick done plan failed: {r.returncode} {r.stdout}"
    write(pl / "docs/plan/v2/sub.md", "# Nested\n- [x] finished\n")
    r = run_py("plan_lint.py", [str(pl)])
    assert r.returncode == 1 and "[DONE]" in r.stdout, f"plan_lint nested active plan must flag [DONE]: {r.returncode} {r.stdout}"
    pl_closed = tmp / "pl_closed"
    write(pl_closed / "docs/plan/closed.md", "# Closed\n- [-] not built: covered elsewhere\n")
    r = run_py("plan_lint.py", [str(pl_closed)])
    assert r.returncode == 1 and "[DONE]" in r.stdout, f"plan_lint must count [-] as a closed box: {r.returncode} {r.stdout}"
    pl_brace = tmp / "pl_brace"
    write(pl_brace / "docs/plan/alpha.md", "# Alpha\n- [ ] open alpha\n")
    write(pl_brace / "docs/plan/beta.md", "# Beta\n- [ ] open beta\n")
    write(pl_brace / "CHANGELOG.md", "# Changelog\n\n## [Unreleased]\n- Updated `docs/plan/{alpha,beta}.md`.\n")
    r = run_py("plan_lint.py", [str(pl_brace)])
    assert r.returncode == 0 and "docs/plan/alpha.md" in r.stdout and "docs/plan/beta.md" in r.stdout, f"plan_lint brace expansion failed: {r.returncode} {r.stdout}"

    # 5. council_cost.py: CLAUDE_CONFIG_DIR, line-2-only stamp, unknown flag
    cc = tmp / "cc"
    cc.mkdir()
    cfg_dir = tmp / "claude_custom"
    uid = "11111111-2222-3333-4444-555555555555"
    slug = re.sub(r"[^A-Za-z0-9-]", "-", str(cc.resolve()))
    write(cfg_dir / "projects" / slug / f"{uid}.jsonl", json.dumps({"type": "assistant", "message": {"model": "claude-sonnet", "usage": {"input_tokens": 10, "output_tokens": 5}}}) + "\n")
    r = run_py("council_cost.py", ["--session", uid], cwd=str(cc), env={"CLAUDE_CONFIG_DIR": str(cfg_dir)})
    assert r.returncode == 0 and "LEAD" in r.stdout, f"council_cost CLAUDE_CONFIG_DIR failed: {r.returncode} {r.stdout} {r.stderr}"
    room = tmp / "room"
    write(room / "chat.md", "# room\n`akidevrule · claude-session n/a`\n\n### 10:00 seat #1\nquoted claude-session 11111111-2222-3333-4444-555555555555\n")
    r = run_py("council_cost.py", [str(room)], cwd=str(cc), env={"CLAUDE_CONFIG_DIR": str(cfg_dir)})
    assert r.returncode == 1, f"council_cost must only read line 2 stamp: {r.returncode} {r.stdout} {r.stderr}"
    r = run_py("council_cost.py", ["--bogus"], cwd=str(cc))
    assert r.returncode == 2, f"council_cost must reject unknown flags: {r.returncode}"

    # 6. suite_lint.py [HOMEWIPE]: each case of scripts/fixtures/homewipe.json names the lines the tag must report, none for a clean case, each answered within the time limit
    for case in json.loads((REPO / "scripts" / "fixtures" / "homewipe.json").read_text(encoding="utf-8")):
        case_dir = tmp / "homewipe" / case["name"]
        write(case_dir / case["file"], case["text"])
        r = run_py("suite_lint.py", [str(case_dir)], timeout=20)
        got = [int(n) for n in re.findall(r"^\[HOMEWIPE\] .*:(\d+) \|", r.stdout, re.M)]
        assert got == case["lines"] and (r.returncode == 1) == bool(case["lines"]), f"[HOMEWIPE] {case['name']}: expected lines {case['lines']}, got {got}, exit {r.returncode}: {r.stdout}{r.stderr}"

    # 7. council_open.py prune: removes only a stale stamp-named room whose chat.md opens with the line the seed writes, never another folder under a root set to the wrong place
    council_root = tmp / "council-root"
    stale_room = council_root / "proj" / "2020.01.01-0000-old-room"
    other_chat = council_root / "proj" / "2020.01.01-0000-other-chat"
    foreign_dirs = [council_root / "proj" / "notes", council_root / "documents" / "2020.01.01-0000-looks-alike", other_chat]
    write(stale_room / "chat.md", "# council · 2020.01.01-0000-old-room\n")
    write(other_chat / "chat.md", "notes of another tool\n")
    for d in foreign_dirs:
        write(d / "mine.txt", "mine\n")
    for d in [stale_room, *foreign_dirs]:
        os.utime(d, (0, 0))
    work = tmp / "council-cwd"
    work.mkdir()
    r = run_py("council_open.py", ["probe", "owner words"], cwd=str(work), env={"AKI_COUNCIL_ROOT": str(council_root)})
    assert r.returncode == 0 and "pruned: 1 stale" in r.stdout, f"council_open must prune exactly the stale room: {r.returncode} {r.stdout}{r.stderr}"
    assert not stale_room.exists() and all((d / "mine.txt").is_file() for d in foreign_dirs), f"council_open pruned outside its own rooms: {[str(d) for d in foreign_dirs if not d.exists()]}"

    # 8. A4 ship_gate.py: negated vs active not-verified, bold stripping, NFD Vietnamese, struck Q
    sg_ok_nv = tmp / "sg_ok_nv.md"
    write(sg_ok_nv, make_receipt(s7="S7 PASS — 3 touched flows exercised locally; 0 items not verified"))
    r = run_py("ship_gate.py", [str(sg_ok_nv)])
    assert r.returncode == 0, f"0 items not verified must pass: {r.returncode} {r.stdout}"
    for label, kwargs in [
        ("did_not_verify", {"s7": "S7 PASS — did not verify install on Linux"}),
        ("not_bold_verified", {"s7": "S7 PASS — not **verified** at runtime"}),
        ("nfd_chua_xac_minh", {"s7": "S7 PASS — chu\u031ba xa\u0301c minh tren Linux"}),
        ("struck_q_still_unv", {"extra": "~~Q7 — still unverified~~\n"}),
    ]:
        sf = tmp / f"sg_{label}.md"
        write(sf, make_receipt(**kwargs))
        r = run_py("ship_gate.py", [str(sf)])
        assert r.returncode == 1, f"ship_gate {label} must fail: {r.returncode} {r.stdout}"

    # 9. E2 release_lint.py: empty [Unreleased] lookahead, active [Unreleased], newest shipped second in releases.json
    rl_empty = tmp / "rl_empty"
    write(rl_empty / "CHANGELOG.md", "# Changelog\n\n## [Unreleased]\n\n## [1.1.0] - 2026-12-20\n### Added\n- Added a feature that affects operators and explains why it works.\n")
    write(rl_empty / "app/data/releases.json", json.dumps([{"version": "1.1.0", "date": "2026-12-20", "title": "f", "changes": [{"type": "improved", "text": "x"}]}]))
    r = run_py("release_lint.py", ["--latest", str(rl_empty)])
    assert r.returncode == 0, f"empty [Unreleased] + matching 1.1.0 must pass: {r.returncode} {r.stdout}"
    rl_miss = tmp / "rl_miss"
    write(rl_miss / "CHANGELOG.md", "# Changelog\n\n## [Unreleased]\n\n## [1.1.0] - 2026-12-20\n### Added\n- Added a feature that affects operators and explains why it works.\n\n## [1.0.0] - 2026-12-01\n### Fixed\n- Fixed an issue.\n")
    write(rl_miss / "app/data/releases.json", json.dumps([{"version": "1.0.0", "date": "2026-12-01", "title": "old", "changes": [{"type": "improved", "text": "y"}]}]))
    r = run_py("release_lint.py", ["--latest", str(rl_miss)])
    assert r.returncode == 1 and "[PARITY]" in r.stdout, f"empty [Unreleased] missing 1.1.0 parity must fail: {r.returncode} {r.stdout}"
    rl_act = tmp / "rl_act"
    write(rl_act / "CHANGELOG.md", "# Changelog\n\n## [Unreleased]\n### Added\n- Added an unreleased item describing before and after clearly for readers.\n\n## [1.1.0] - 2026-12-20\n### Fixed\n- Fixed a thing.\n\n## [1.0.0] - 2026-12-01\n### Fixed\n- Fixed another thing.\n")
    write(rl_act / "app/data/releases.json", json.dumps([{"version": "1.0.0", "date": "2026-12-01", "title": "old", "changes": [{"type": "improved", "text": "y"}]}, {"version": "1.1.0", "date": "2026-12-20", "title": "new", "changes": [{"type": "improved", "text": "z"}]}]))
    r = run_py("release_lint.py", ["--latest", str(rl_act)])
    assert r.returncode == 0, f"active [Unreleased] + newest shipped second in releases.json must pass: {r.returncode} {r.stdout}"

    # 10. E3 scythe.py: inline triple-backtick span must not blind [WRAP]/--refs, unterminated fenced comment at EOF
    sc_dir = tmp / "sc_dir"
    write(sc_dir / "doc.md", "Intro with ```foo``` inline\ncontinued wrapped line here\n")
    r = run_py("scythe.py", [str(sc_dir / "doc.md")])
    assert r.returncode == 1 and "[WRAP]" in r.stdout, f"inline ```foo``` must not blind [WRAP]: {r.returncode} {r.stdout}"
    write(sc_dir / "ref.md", "Intro with ```foo``` inline\nSee bad.py:12 here\n")
    r = run_py("scythe.py", ["--refs", str(sc_dir / "ref.md")])
    assert r.returncode == 1 and "[REF-LINE]" in r.stdout, f"inline ```foo``` must not blind --refs: {r.returncode} {r.stdout}"
    write(sc_dir / "eof.md", "# H\n\n```py\n# one\n# two\n# three\n")
    r = run_py("scythe.py", [str(sc_dir / "eof.md")])
    assert "[YAP]" in r.stdout, f"unterminated fenced comment block at EOF must flush [YAP]: {r.returncode} {r.stdout}"

    # 11. A2 council_verify.py: NACK REMIND-1 fails, lead-relayed ACK REMIND-1 passes
    def make_room(name, reply):
        rm = tmp / name
        write(rm / "chat.md", f"# room\n\n> Owner: \"do X\"\n\n### 10:00 lead #1\n[RULES] agent\nFACT: anchored\nREMIND-1 fix it\n\n### 10:01 lead #2\n{reply}\n")
        write(rm / "checklist.md", "# checklist\n- [ ] REQ-1: do X\n### ITEM 1\ncovers: REQ-1\nowner: lead\n")
        return rm
    rm_nack = make_room("rm_nack", "NACK REMIND-1 cannot")
    r = run_py("council_verify.py", [str(rm_nack)])
    assert r.returncode == 1 and "FAIL reminders" in r.stdout, f"NACK REMIND-1 must fail: {r.returncode} {r.stdout}"
    rm_ack = make_room("rm_ack", "Relaying worker: ACK REMIND-1 fixed")
    r = run_py("council_verify.py", [str(rm_ack)])
    assert "PASS reminders" in r.stdout, f"lead-relayed ACK REMIND-1 must pass reminders: {r.returncode} {r.stdout}"

print("OK: all Python linter unit probes passed")
