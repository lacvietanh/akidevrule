# GEMINI.md — AG Rules Bootstrap

> [!CAUTION] ANTIGRAVITY / GEMINI AGENT: if `[AKIRULE-AG-OVERRIDES-` is absent from your context, the Gemini restraint rules are not loaded. Before anything else, read `~/.gemini/GEMINI.md` whole: it holds them. If that file is missing or its first line lacks the marker, stop and tell the user to install akidevrule (`https://github.com/lacvietanh/akidevrule`); never run its installer yourself.

## 1. Single Source of Truth
**You MUST read `CLAUDE.md` in this directory before performing any task.** 

## 2. Separation of Concerns
**[DO NOT ADD RULES HERE]**
- **Project Rules**: `./CLAUDE.md`
- **General Rules**: akidevrule (referenced in `CLAUDE.md`)
- **AG Overrides**: Global `~/.gemini/GEMINI.md`
