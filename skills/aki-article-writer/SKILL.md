---
name: aki-article-writer
description: >-
  Per-project pipeline for publishable site prose: research & fact-verification, SEO
  metadata, JSON-LD, UX-psychology-aware content, a rendered-output pass, and a
  separate Image Scout subagent for images. Activate whenever the task writes,
  rewrites, translates or reviews an article, news or blog post, announcement or
  knowledge entry for any site, in any wording or language, including turning a
  release, changelog or finding into a post. A channel post or notification about a release is `release.B6` Short, outside this skill.
---

# aki-article-writer

Invoke with `/aki-article-writer`, or whenever a task writes, rewrites, translates or reviews publishable site prose (article, news/blog post, announcement, knowledge entry), in any wording — including a release or finding to be turned into a post.

This skill delegates one full article to a dedicated **Article Worker subagent**. The worker spawns a separate **Image Scout subagent** (lightweight model) for all image work, keeping both agents' contexts clean and independent.

Read the full procedure before starting:

- **[references/article-workflow.md](references/article-workflow.md)** — the six-phase pipeline:
  Phase 1 Research & Fact-Verification →
  Phase 2 Metadata & JSON-LD Schema →
  Phase 3 Content & UX Psychology →
  Phase 4 Image Scout Pipeline →
  Phase 5 Image Embed →
  Phase 6 Self-Audit & Delivery

## Per-project configuration

Before spawning the Article Worker, read the project's own `CLAUDE.md` (or `docs/ref/article-schema.md` if present) to extract:

| Field | Where to find it | Fallback |
|---|---|---|
| `tone` | `CLAUDE.md` project context | conservative and informative |
| `lang` | `CLAUDE.md` or site locale config | the language of the site's existing articles; none: English |
| `schema_type` | `CLAUDE.md` or `docs/ref/seo.md` | `BlogPosting` |
| `image_dir` | `CLAUDE.md` or `nuxt.config` public path | `public/images/articles/` |
| `image_format` | `CLAUDE.md` | `webp` |
| `article_arch` | Inspect how existing articles are actually stored and rendered — `.md`/`.mdx` files under `content/`/`docs/` → `markdown`; structured records in `.ts`/`.js`/`.vue` (e.g. a `posts.ts` data file rendered by a shared Vue/React component) → `component` | detect from repo; never assume |

Pass these as the Article Worker brief alongside the topic and slug. `article_arch` gates Phase 4/5 image behavior — see workflow doc.

## Subagent model assignment

| Agent | Recommended model | Reason |
|---|---|---|
| Article Worker | Mid tier (default session model) | Holds full content context and writes files (`agent.A5` capability floor) |
| Image Scout | **Cheap tier** (the host's `cheap` column in akiflow `references/harness-facts.md` § Model tiers) | Mechanical asset fetch: search → download → basic integrity check → resize into `output_dir`, removing only its own `$SCRATCH_DIR/img-<slug>` scratch folder (`scratch_dir` passed in brief) — never editing code, article copy, or config files; editorial/final visual suitability approval stays with the Mid-tier Article Worker (`agent.A5` capability floor) |

Never use the same subagent for both content writing and image processing — the image pipeline is iterative and token-heavy; keeping it separate prevents context flooding in the Article Worker.
