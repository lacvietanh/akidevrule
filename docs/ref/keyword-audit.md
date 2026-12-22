# Keyword Audit — Independent 8-Round Rule Check

Repo-internal process reference (`CLAUDE.md` § Rule authoring principles). Public `payload/`, `skills/`, and `claude/` never hardcode auditor model IDs.

## Auditor configuration (local)

- **Primary auditor:** Codex CLI (`codex exec --sandbox read-only --skip-git-repo-check --ephemeral`), model `gpt-6.3-astra`.
- **Reasoning effort:** `max` (verified in `~/.codex/model_catalog.json` for `gpt-6.3-astra`; `low | medium | high | xhigh | max | ultra | persistent` — re-confirm on CLI upgrades and never print tokens from `~/.codex/config.toml`).
- **Secondary blind reviewer:** second independent read-only session/model pool when available (prefer separate provider/model from author).

## The 8 rounds (one lens per round, `think.A2` anti-Goodhart)

| Round | Lens | Question checked on every changed rule/skill line |
|---|---|---|
| R1 | `token` | Does it use exact pattern-match keywords (`NFC`, `browserslist`, `path § Heading`) instead of slogans or narrative prose? |
| R2 | `recall` | Does it trigger on terse or informal phrasing without requiring lucky jargon? |
| R3 | `misfire` | Can any word trigger falsely in an adjacent domain (e.g. `cost` as money, `cache defaults` blocking HTTP cache edits)? |
| R4 | `harness` | Does it hold across Claude Code, Codex, Antigravity, Kiro, Grok, WorkBuddy, and hookless runners? |
| R5 | `Vietnamese` | Does every phrase translate cleanly without false cognates or dropped negation? |
| R6 | `precedence` | When two rules or conventions meet, is the winner explicit (`agent.B6`)? |
| R7 | `test` | Can a reviewer mark pass/fail from a concrete artifact without guessing? |
| R8 | `deletion` | Removing this line or clause, does something concrete break that no other line holds (`agent.A4`)? |

## Non-interactive run shape

````bash
codex exec -m gpt-6.3-astra -c model_reasoning_effort=max -c 'approval_policy="never"' --sandbox read-only --skip-git-repo-check --ephemeral -o /tmp/keyword-audit-out.md - < /tmp/keyword-audit-prompt.md
````

Every round records either the concrete wording change or `0 changes` with the surface checked (never pad past saturation). Save the completed audit record under `docs/research/keyword-audit-<tag>-pass.md` and link it from `CHANGELOG.md`.
