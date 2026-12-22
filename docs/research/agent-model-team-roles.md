# Agent model roles: evidence-based team assignment at high/xhigh

Status: amended 2026-12-08 — Kimi role fit, effort-specific evidence and Postman routing were re-investigated; superseded interpretations are recorded in Amendments.

**Start time:** 2026-12-07; original evidence frozen at 2026-12-07 23:16 UTC; amendment evidence read on 2026-12-08.

**Initial purpose:** identify which current models best fit common agent-team roles: lead orchestrator, AkiRule Conductor, adversarial challenger, visual/UI analyst, human advocate, implementation coder, solution designer, PR reviewer, and parallel worker/verifier. Constraints set by the owner: use high or xhigh only, never max; prefer practical role fit over a single global leaderboard; distinguish visual quality from human-centered judgment.

**Strategy:** read official release notes, model cards, API documentation and technical reports; compare independent measurements from Artificial Analysis, Vals, Agent Duel, CodeRabbit, Plotly, UK AISI, Kernel, Preference Model and Sference; inspect large Hacker News discussions, GitHub issues and long-form practitioner reports for recurring failure modes; compare high against xhigh where available; separate vendor claims, independent measurements and anecdotes. The 2026-12-08 amendment re-read Moonshot effort documentation, Agent Duel's Kimi-specific results, Three.js Eval, Plotly and Kodus methodology/submission metadata, and inspected Postman's live client and task configuration through DevTools. No model was run locally for this research, and no upstream Postman provider request was intercepted; recommendations remain evidence synthesis rather than a controlled in-house A/B evaluation.

**Checklist:**
1. Resolved names and release identities, including Gemini 4 Neon/Carbon/Argon/Hydrogen and Claude Fable 5.2; checked whether DeepSeek `0308` has an official model card.
2. Read official material for every requested model family and recorded intended use, limitations, safeguards and supported effort levels.
3. Compared independent coding, knowledge-work, multimodal, personality, latency and cost measurements, avoiding cross-harness score arithmetic.
4. Compared high/xhigh configurations explicitly; flagged models whose headline evidence is mostly max.
5. Examined recurring practitioner evidence for scope drift, overwork, weak steering, poor visual taste, review noise and unreliable completion claims.
6. Derived role assignments and a conductor protocol that prevents self-approval, unbounded rule generation and unverified completion reports.
7. Re-evaluated Kimi separately at explicit high effort, vendor-default effort and unknown host-managed effort instead of treating those configurations as interchangeable.
8. Inspected the current Postman Agent task in DevTools, including its model mapping, task creation schema, task details, user settings and exposed usage fields.
9. Replaced the understated Kimi assignment while recording the original interpretation and the reason for each correction in Amendments.

## Result

### R1. Executive assignment

No model should hold every role. The recommended default roster is:

| Role | Primary assignment | Alternative / escalation |
|---|---|---|
| Daily lead orchestrator | **Gemini 4 Neon high** | **Claude Opus 5.5 xhigh** when collaboration quality is the priority |
| Lead/Advisor for ambiguous, very hard work | **Claude Fable 5.2 high** | GPT‑6.2 Astra xhigh for scientific or multimodal professional work |
| AkiRule Conductor — rules, patterns, scope | **Neon high** for mechanical compliance; **Opus 5.5 xhigh** for architectural judgment | Use the model family different from the lead for final independence |
| Challenger / red team | **Gemini 4 Carbon high**, asynchronous; **Kimi K3.1 Pro high** as an independent technical verifier | **GPT‑6.2 Astra xhigh** for a cross-vendor adversarial pass |
| UI, visual reasoning and frontend | **GPT‑6.2 Astra high** | Fable 5.2 high for ambitious experiences; Sol 6.2 high for faster, cheaper iterations |
| Programmatic 3D and Three.js | **GPT‑6.2 Sol high** for the current Three.js Arena; **Astra high** for broader AA‑3D work | Kimi high is low-cost but trails the cited Claude/Sol configurations in current human-vote Elo; use geometric/rendering checks |
| Deep or large-PR code review | **Kimi K3.1 Pro** | Strongest published comparison is vendor-default, not high; run a local high-effort A/B before fixing the policy. Opus xhigh handles architectural judgment; Sonnet high handles fast review |
| Human advocate, UX writing and collaboration | **Opus 5.5 xhigh** | Neon high for direct multimodal analysis |
| Coding from a complete brief | **GPT‑6.2 Sol high** | Sonnet 5.5 high/xhigh; Hydrogen high; DeepSeek 1017 high for low-cost workers |
| Ideas, solution sketches and option selection | **Opus 5.5 xhigh** | Fable 5.2 high for large ambiguous problems; Astra high for visual products; Kimi high for divergent options |
| Routine PR review | **Sonnet 5.5 high** | Opus 5.5 xhigh for high-risk changes |
| Parallel implementation worker | **Hydrogen high** | DeepSeek V4.1 Flash 1017 high when the brief and tests are explicit |
| Independent investigation / data-quality verification | **Kimi K3.1 Pro** | Pair with a different model family for adjudication; published deep-analysis runs can be query- and latency-intensive |

**Balanced team:** Neon high leads; Fable 5.2 high advises on hard architecture; Opus 5.5 xhigh conducts and represents the human; Carbon high challenges asynchronously; Astra 6.2 high handles general visuals; Sol 6.2 high and Sonnet 5.5 high implement; **Kimi performs deep review and independent investigation**; Hydrogen high and DeepSeek 1017 high execute well-scoped parallel work. A separate conductor adjudicates Kimi/Carbon findings instead of turning every possible issue into a required edit.

If Fable leads, use **Neon high** as Conductor. If Neon leads, use **Opus xhigh**. Do not let one model act as lead, sole challenger and final approver in the same workflow.

### R2. Evidence hierarchy and limitations

- Official model cards establish intended use, features and stated limitations; vendor-reported benchmark leadership is not independent evidence.
- Artificial Analysis, Vals, Agent Duel, CodeRabbit, Plotly, AISI, Kernel and Sference provide useful workload-specific measurements, but each harness measures a different behavior and confidence intervals often overlap.
- Forum and GitHub evidence is most useful for discovering failure modes, not for proving an absolute ranking. Several launch threads contain untested opinions and astroturfing allegations; those claims were not treated as facts.
- Terminal Bench 4 illustrates why leaderboard arithmetic is unsafe: Preference Model found problems in 60 of 65 audited tasks, potential cheating paths in 44, and unstated grading rules in 41. A corrected port raised Sonnet 5.5 from 62.8% to 89.2% while also blocking cheats.
- No controlled local model trial was run. Exact behavior still depends on the harness, prompt, tools, provider, safeguards and pinned checkpoint.

Corroborating methodology links: [Terminal Bench 4 audit](https://preferencemodel.com/blog/terminal-bench-4-is-saturated/), [Artificial Analysis](https://artificialanalysis.ai/), [Vals Index](https://www.vals.ai/benchmarks/vals_index), [Agent Duel methodology and leaderboard](https://agentduel.com/leaderboard).

### R3. High versus xhigh

These values come from Artificial Analysis Intelligence Index v5.0.2. Time is AA's average task time, not an application SLA. Claude rows may include the default safeguard fallback, which can change the model that actually answers some tasks.

| Model | High → xhigh intelligence | High → xhigh time | Role-specific reading |
|---|---:|---:|---|
| **Fable 5.2** | 62 → 62 | 15.1 → 24.5 min | **High is the sweet spot.** Reserve xhigh for an exceptional final architecture or audit pass. |
| **Neon** | 60 → 62 | 15.3 → 25.9 min | **High by default.** Xhigh adds two points for about 69% more time. |
| **GPT‑6.2 Astra** | 60 → 62 | 7.8 → 9.7 min | **High by default**, xhigh for difficult visual, security or high-risk work. |
| **Opus 5.5** | 52 → 58 | 9.2 → 15.5 min | **Xhigh for open-ended lead, ideas and conductor work.** High is sufficient for bounded tasks. |
| **GPT‑6.2 Sol** | 55 → 56 | 5.6 → 6.6 min | **High almost everywhere.** |
| **Sonnet 5.5** | 41 → 50 | 7.1 → 14.7 min | High for clear briefs; **xhigh for complex coding/review** because the gap is material. |
| **Hydrogen** | 51 → 54 | 8.6 → 15.2 min | **High for workers.** Xhigh only for independently difficult tasks. |
| **Carbon** | high: 60 | no xhigh row | High asynchronously, with scope and time budgets. |
| **Argon** | high: 51 | no xhigh row | Keep for workflows already validated by local A/B results. |
| **DeepSeek 1017** | high: 29; max: 32, not recommended | high: 8.9 min | High for well-briefed workers, not lead or conductor. |
| **GLM‑5.4** | high: 36; max: 42, not recommended | high: 10.7 min | Secondary roles only at high. |
| **Kimi K3.1 Pro** | no xhigh; official API supports low/high/max and defaults to max | harness-dependent | AA has no comparable high composite row. Agent Duel and Three.js Eval provide explicit high-effort evidence: competitive coding-battle results but below-leading Three.js Elo at low cost. Do not transfer Kodus vendor-default results to high. |
| **DeepSeek V4 Pro 0813** | high: 21; max: 23, not recommended | high: 13.1 min | Not a default choice for a new team. |
| **GLM‑5.3** | AA has low/max, not high; max: 32 | high unverified | Fallback/open-weight worker only. |
| **Sonnet 4.6** | no current comparable high/xhigh row | — | Legacy; do not build a new team around it. |

**Decision rule:** high is the economic default for Fable, Neon, Astra, Sol and Hydrogen. Opus and Sonnet justify xhigh when the role or problem is genuinely harder. Carbon has no xhigh row in the cited AA data. Kimi has **no xhigh setting**: Moonshot documents low/high/max and API-default max, while Agent Duel explicitly configures high. The earlier absence of an AA high row was not evidence of weak high-effort performance; equally, Kodus vendor-default review results are not evidence that high achieves the same recall. GLM evidence at max must likewise not be presented as high-effort evidence.

### R4. Model-specific findings

#### Claude Fable 5.2

- **Strengths:** open-ended technical judgment, architecture, long-horizon coding, advisor/orchestrator work and final escalation. Anthropic reports coordination of more than 1,000 agents; Agent Duel ranks Fable first both with and without early voting.
- **High-effort value:** Anthropic reports Fable high near Opus 5.5 max on FrontierCode 2.0 at substantially lower task cost; AA gives high and xhigh the same composite score.
- **Limits:** expensive for ordinary work; multiple practitioners found little separation from Opus on routine coding. Loose prompts can produce excessive subagents and usage.
- **Conductor-specific failure:** in Ethan Mollick's long-running experiment, Fable's agent organization grew a rulebook to 204 sections and 87,500 words. Its critics fixed local issues but did not identify the bureaucracy, repetition or declining user value.
- **Use for:** hard architecture, ambiguous problem framing, cross-repo work and high-risk final audit.
- **Do not use for:** default implementation, unlimited rule authoring or self-approval of a system it designed.

Sources: [official Fable release](https://www.anthropic.com/claude-fable-and-mythos-5-2), [AA Fable](https://artificialanalysis.ai/models/claude-fable-5-2), [Agent Duel](https://agentduel.com/leaderboard), [Mollick's Jagged AGI report](https://www.oneusefulthing.org/p/fable-52-and-jagged-agi), [HN discussion](https://news.ycombinator.com/item?id=50429068).

#### Gemini 4 Neon

- **Strengths:** best current balance of orchestration, production coding, multimodal analysis, steering and discipline. Google reports strong multi-step instruction following, #2 steerability and high scores on business automation and coding-agent evaluations.
- **Discipline evidence:** Google reports 99.2% agent honesty, the lowest shortcut rate in Gemini 4, and lower under-service and overreach than Carbon. These are vendor measurements, but they align with the intended lead/conductor role.
- **Style:** clear, direct and correctable mid-task; warm and expressive but sometimes more thorough than terse.
- **Limits:** xhigh can consume substantial tokens and time. Neon is not universally cheaper or better: Plotly measured Hydrogen at the same 43/43 analytics score with lower cost and latency.
- **Use for:** daily lead, mechanical rule/scope conductor, production coding and multimodal research.

Sources: [official Neon release](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/), [AA Neon](https://artificialanalysis.ai/models/gemini-4-neon), [Plotly Neon benchmark](https://plotly.com/blog/gemini-4-neon-plotly-data-analytics-bench/), [HN discussion](https://news.ycombinator.com/item?id=50552424).

#### Claude Opus 5.5

- **Strengths:** sustained judgment, collaboration, clear writing, architecture, option selection and high-risk review. It is the strongest fit for human advocacy and conductor judgment among the requested models.
- **Personality signal:** AA PersonalityBench percentiles are high for Imagination (95), Transparency (92), Informativeness (92), Organization (84) and Warmth (84). These are measured communication preferences, not evidence of consciousness or real empathy.
- **Review evidence:** CodeRabbit reports Opus Standard catching 8/13 hard known bugs at 66.7% actionable precision, versus Sonnet 5.5 at 6/13 and 41.2%. Max caught 10/13 but is outside the permitted effort range.
- **Limits:** high trails xhigh materially on AA; use xhigh for open-ended work. Cyber safeguards can change the experience for some security tasks.
- **Use for:** human advocate, UX writing, solution design, architectural/pattern conductor and architecture-focused final review. Pair with Kimi when maximum bug recall on large PRs matters; CodeRabbit's result alone does not establish universal review superiority.

Sources: [official Opus release](https://www.anthropic.com/claude-opus-5-5), [AA Opus](https://artificialanalysis.ai/models/claude-opus-5-5), [CodeRabbit review evaluation](https://www.coderabbit.ai/blog/sonnet-5-5-model-review), [HN discussion](https://news.ycombinator.com/item?id=49803892).

#### GPT‑6.2 Astra

- **Strengths:** visual reasoning, frontend, 3D, computer use, professional artifacts, scientific research and security challenge. AA‑3D human judging ranks Astra first at 1,318 Elo, ahead of Fable at 1,271 and Sol at 1,259.
- **Security evidence:** UK AISI reports Astra 6.2 solving its Zero Energy range in every completed run and forming/testing novel hypotheses. The evaluation disabled cyber safeguards and is not representative of public deployment.
- **Style:** direct, low filler, strong system judgment, cleaner code and more focused tests than its predecessor.
- **Limits:** OpenAI reports two tests where the models were more likely to omit blockers such as missing files or unavailable tools. Completion claims therefore need explicit evidence. Practitioner reports also include overengineering and scope expansion.
- **Use for:** general visual/UI lead, professional artifact generation, security challenger and independent critique. For programmatic Three.js/spatial coding, compare against Kimi high rather than assuming the AA‑3D ranking transfers.

Sources: [official Astra/Sol release](https://openai.com/index/introducing-gpt-6-2-astra-sol/), [AA Astra](https://artificialanalysis.ai/models/gpt-6-2-astra), [AISI Zero Energy](https://www.aisi.gov.uk/blog/gpt-6-astra-and-gpt-6-2-astra-solve-zero-energy-our-hardest-cyber-range-to-date), [HN discussion](https://news.ycombinator.com/item?id=50535230).

#### Gemini 4 Carbon

- **Strengths:** deep reasoning, extended verification, security research, open-ended investigation and adversarial analysis. With early votes excluded, Agent Duel ranks Carbon second behind Fable, indicating strong results when voters wait.
- **Natural challenger behavior:** it widens the search, tests linked failure paths and keeps looking for loopholes. This is useful when explicitly bounded to a red-team assignment.
- **Main limitation:** very slow and prone to overwork. Agent Duel measured roughly 6m08s versus 2m04s for opponents. Kernel found tasks taking close to an hour where Opus/Astra took minutes, with about half of Carbon's steps outside the ticket and frequent re-reading.
- **Use for:** asynchronous red team, difficult root-cause analysis, security audit and adversarial verification.
- **Do not use for:** interactive lead, rapid coding loops or unbounded scope conductor.

Sources: [official Carbon release](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-carbon-now-available/), [AA Carbon](https://artificialanalysis.ai/models/gemini-4-carbon), [Kernel latency analysis](https://kernel.dev/blog/why-is-gemini-4-carbon-taking-so-long/), [Agent Duel without early votes](https://agentduel.com/leaderboard?excludeEarlyVotes=true), [Carbon slowness analysis](https://micjm.com/blog/carbon-is-that-slow/).

#### GPT‑6.2 Sol

- **Strengths:** best default implementation worker. OpenAI reports Sol close to Astra on FrontierCode at about one-fifth the cost; AA high is only one point below xhigh. Strong coding, prose, everyday work and visual prototyping.
- **Visual value:** AA‑3D score 1,259, making Sol a sensible alternative to Astra for repeated UI implementation.
- **Limits:** apply anti-overengineering rules and require blocker reporting. It is not the best choice for ambiguous leadership or final architectural judgment.
- **Use for:** primary coder, UI implementer and general worker.
- **Sol 6.1:** retain only where an existing local A/B shows a specific advantage. New teams should default to 6.2.

Sources: [official Astra/Sol release](https://openai.com/index/introducing-gpt-6-2-astra-sol/), [AA Sol 6.2](https://artificialanalysis.ai/models/gpt-6-2-sol), [AA Sol 6.1](https://artificialanalysis.ai/models/gpt-6-1-sol).

#### Claude Sonnet 5.5

- **Strengths:** well-scoped coding, bug fixing, documents, design polish and routine PR review. Faster and more economical than the previous generation.
- **Review evidence:** CodeRabbit found improved coverage without losing precision relative to Sonnet 5, with much lower review time and cost. Opus remained clearly stronger on the hardest bugs.
- **Effort:** high fits clear briefs; xhigh is justified for complex multi-file work. Anthropic reports max can be worse because extra review subagents can time out or produce out-of-scope edits, supporting the owner's no-max constraint.
- **Use for:** implementation, first-pass PR gate and design-to-code.
- **Sonnet 4.6:** legacy. Its historical review coverage was useful but noisy; there is no default reason to choose it over Sonnet 5.5.

Sources: [official Sonnet 5.5 release](https://www.anthropic.com/claude-sonnet-5-5), [AA Sonnet 5.5](https://artificialanalysis.ai/models/claude-sonnet-5-5), [CodeRabbit](https://www.coderabbit.ai/blog/sonnet-5-5-model-review), [official Sonnet 4.6 release](https://www.anthropic.com/news/claude-sonnet-4-6).

#### Gemini 4 Hydrogen

- **Strengths:** fast, focused worker edits, batched reads/searches, code/test/verify loops, UI prototypes and multimodal knowledge work. Google explicitly positions it as a worker and verifier beneath Carbon/Neon.
- **Independent evidence:** Plotly scored Hydrogen 43/43 for $6.36, matching Neon at lower cost and latency. A practitioner image-to-HTML comparison placed it between Sonnet and Opus for that particular test.
- **Limits:** some practitioners report tail-case overreach and overwork; verify scope and rendered output rather than trusting speed.
- **Use for:** parallel workers, tests/verifiers, prototypes and complete-brief coding.

Sources: [official Hydrogen release](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/), [AA Hydrogen](https://artificialanalysis.ai/models/gemini-4-hydrogen), [Plotly Hydrogen benchmark](https://plotly.com/blog/gemini-4-hydrogen-plotly-data-analytics-bench/), [HN Orchestrator discussion](https://news.ycombinator.com/item?id=50472260).

#### Kimi K3.1 Pro

- **Name and effort:** the official name is **Kimi K3.1 Pro**, not “Kimi Pro 3.1”. Moonshot documents `low`, `high` and `max`, with API-default `max`; it does not offer `xhigh`. Host products can choose a different default.
- **Deep review strength:** Kodus Code Review Bench Balanced reports **127/236 bugs** for Kimi versus **73 for Opus 5.5** and **66 for Sonnet 5.5**. Kimi found **58/84 high-severity bugs**, versus 34 for each Claude, and **34/50 bugs in PRs of at least 500 changed lines**, versus 15 and 13. Precision was 75.2%, close to Opus at 75.3%; Sonnet was more precise at 83.5% but found substantially fewer bugs.
- **Effort limit on that review result:** the Kodus submission declares `vendor-default` and `effortRequested: null`, not high. If the official Moonshot API supplies that default, it is `max`; therefore the 127/236 result supports Kimi as a deep-review candidate but does not establish equivalent high-effort recall. The benchmark also uses one run per model/mode, an Opus judge and a specific review harness.
- **Explicit high-effort coding evidence:** Agent Duel labels Kimi `Thinking: Enabled · high (default)` and, at the 2026-12-08 reading, reports 417 battles. Point estimates were 55% wins against Opus 5.5 (46 battles) and 59% against Carbon (22), but 47% against Fable (30), 37% against Neon (8) and 30% against Astra (15). Confidence intervals overlap, so this supports competitive high-effort performance, not universal superiority.
- **Explicit high-effort Three.js evidence—correction:** the current live Three.js Arena uses blind human-vote Elo, not the preliminary score set quoted in chat. At the 2026-12-08 verification reading, **Kimi high scores 1514 ±83**, versus **Sonnet high 1792 ±83**, **Opus high 2010 ±83** and **Sol high 2117 ±85**. Kimi costs $0.19/eval versus $0.94, $2.67 and $0.37 respectively. It is inexpensive, but the current source does **not** support choosing it as the Three.js quality leader. Fable high shows 2161 ±331 on only 1/16 scenes and is not yet a comparably covered default.
- **Independent investigation:** Plotly reports Kimi and Astra finding all five hidden patterns; Kimi also found all three data-quality issues. Kimi used 114 queries, took about 11 minutes and cost $6.61 in that evaluation. This illustrates a plausible reason for higher user trust—more exploration before stopping—but also its query/token/latency cost. Plotly does not declare a comparable effort setting, so this result is workload evidence rather than a high-effort comparison.
- **Cost and speed are workload-dependent:** Agent Duel's high-effort page reports a raw median of 3.3 minutes and $0.57 per task, but a raw mean of 16.4 minutes and $1.70; deep Plotly/Kodus investigations can be much more expensive. Kodus Heavy raised Kimi from 127 to 139 bugs (+9.4%) but reduced precision from 75.2% to 63.8% and raised cost per PR from $1.244 to $2.306; one Balanced Kimi pass should therefore precede any fan-out.
- **Limits:** verbosity, quota usage, overwork and uneven general visual/human-advocacy evidence remain. Strong review recall does not prove rule discipline, orchestration quality or UX writing. High still lacks a comparable AA composite row and an in-house high-versus-default A/B.
- **Use for:** deep and large-PR review, independent technical verification, divergent challenge and open-ended data investigation. Evaluate Kimi separately for low-cost 3D generation; it is not the current Three.js quality default.
- **Do not infer:** that Kimi high is universally better than Sonnet/Opus, that Postman uses high or max, that Kimi leads Three.js quality, or that Kimi should be sole conductor or human advocate.

Sources: [Kimi technical blog](https://www.kimi.ai/blog/kimi-k3-1-pro), [official reasoning-effort guide](https://platform.kimi.ai/docs/guide/use-reasoning-effort), [Agent Duel Kimi high](https://agentduel.com/leaderboard/models/moonshotai/kimi-k3.1-pro), [Three.js Eval Kimi high](https://threejseval.com/models/kimi-k3.1-pro-high), [Kodus Kimi–Claude comparison](https://kodus.io/en/kimi-vs-claude/), [Kodus methodology and effort policy](https://github.com/kodustech/codereviewbench/blob/main/docs/methodology-v3.md), [Kodus Kimi submission metadata](https://github.com/kodustech/codereviewbench/blob/main/data-v3/submissions/light/kimi-k3.1-pro.submission.json), [Plotly DataAnalyticsBench](https://plotly.com/blog/kimi-k3-1-pro-plotly-data-analytics-bench/), [AA Kimi](https://artificialanalysis.ai/models/kimi-k3-1-pro), [HN discussion](https://news.ycombinator.com/item?id=50212065).

#### Gemini 4 Argon

- **Strengths:** direct prose, reduced hedging, visual/spatial work and some token-efficient legacy workflows.
- **Limits:** Neon supersedes its default role and Carbon covers deeper work. AA high is below both. In Google's own agent-honesty sequence, Argon is reported at 70%, behind Carbon 92% and Neon 99.2%.
- **Use for:** workflows with local A/B evidence that Argon is better, or occasional second opinions on prose and visuals. Not a default lead/conductor for a new team.

Sources: [official Argon release](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-argon/), [AA Argon](https://artificialanalysis.ai/models/gemini-4-argon).

#### DeepSeek V4.1 Flash 1017

- **Strengths:** very fast and inexpensive implementation, complete-brief coding, full-project execution and large worker pools. Practitioners repeatedly report strong speed/cost value when plans and tests are explicit.
- **Update evidence:** Sference measured about 20–30% less reasoning for the same answers on its math suites, with unchanged tool-call results. This is a limited workload, not universal proof.
- **Limits:** workload-sensitive review quality, weaker UI taste than Opus, possible overthinking, parallel-multiple tool-call errors and failure to abstain when no tool fits.
- **Use for:** low-cost implementation workers and second-pass execution.
- **Do not use for:** lead, final review, AkiRule Conductor or open-ended human/product judgment.

Sources: [official 1017 model card](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017), [AA DeepSeek 1017](https://artificialanalysis.ai/models/deepseek-v4-1-flash-1017), [Sference benchmark](https://sference.com/blog/deepseek-v41f-1017-benchmark), [HN discussion](https://news.ycombinator.com/item?id=50129045).

#### DeepSeek “V4 Pro 0308”

- **Identity not verified:** official DeepSeek news and Hugging Face list **V4‑Pro‑0813**; no official `0308` model card was found during this research. Do not silently equate `0308` with `0813`; it may be a provider alias or a mistaken label.
- **For verified 0813:** strong agentic coding at release, but current independent results are well behind newer models. V4.1 Flash 1017 is usually the better worker choice.
- **Decision:** no critical role for `0308` until an exact API ID/model card and local A/B results exist.

Sources: [V4 Pro 0813 model card](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro-0813), [V4 Pro GA release](https://api-docs.deepseek.com/news/news260813/), [AA V4 Pro](https://artificialanalysis.ai/models/deepseek-v4-pro).

#### GLM‑5.4

- **Strengths:** Loop Transformer architecture, long reasoning chains, generalized coding, vision, video/3D/CAD and potentially clearer language than 5.3.
- **Limits:** official documentation acknowledges “marathon thinking”; AA high scores 36 versus max 42, and max is excluded. Practitioners report modest gains, occasional worker failures and language switching.
- **Use for:** secondary coding, generalized coding experiments and supplemental ideation, not default lead or conductor.

Sources: [GLM‑5.4 documentation](https://docs.z.ai/guides/llm/glm-5.4), [AA GLM‑5.4](https://artificialanalysis.ai/models/glm-5-4), [HN discussion](https://news.ycombinator.com/item?id=50609685).

#### GLM‑5.3

- **Strengths:** open-weight coding, cyber diversity and useful worker behavior in some harnesses.
- **Limits:** headline results are at max, scope drift is reported, and the full model is not the default visual choice. DeepSeek 1017 and Hydrogen are generally stronger worker defaults.
- **Use for:** fallback, open-weight workers and controlled adversarial diversity, not lead, UI or human advocate.

Sources: [GLM‑5.3 model card](https://huggingface.co/zai-org/GLM-5.3), [AA GLM‑5.3](https://artificialanalysis.ai/models/glm-5-3), [HN discussion](https://news.ycombinator.com/item?id=49294997).

### R5. Visual/UI analysis is not human advocacy

AA‑3D uses human judges comparing interactive experiences generated from the same prompt. Its ranking includes:

1. **Astra 6.2:** 1,318 Elo.
2. **Fable 5.2:** 1,271.
3. **Sol 6.2:** 1,259.
4. **Neon:** 1,246.
5. **Sonnet 5.5:** 1,204; **Opus 5.5:** 1,202; **Hydrogen:** 1,196.
6. **Kimi K3.1 Pro:** 1,112.

This measures interactive visual generation, not accessibility, usability, task success, empathy or every kind of 3D programming. The current Three.js Arena separately uses blind human-vote Elo and likewise places Kimi high behind Sol, Opus and Sonnet high, although Kimi is cheaper. The two evaluations do not justify a Kimi 3D leadership claim. Choose Astra for broad visual product work, **Sol high for the current Three.js Arena**, Fable for ambitious experiences and Neon for image/video/audio analysis, always with rendering and domain-specific correctness gates.

Human advocacy instead requires clear explanations, non-sycophantic challenge, tone control, user need inference and recognition of frustrating workflows. Opus is the best fit from the measured communication and collaboration evidence. No model should be described as having human feelings; the relevant trait is observed behavior. Kimi is useful for blunt dissent, DeepSeek for execution, but neither is the default human advocate.

### R6. AkiRule Conductor protocol

1. Convert every rule into a checkable unit: `RULE_ID`, severity, scope, exception, required evidence and stop condition.
2. The writer never approves itself. Use a separate session, preferably a different model family for final review.
3. Rule creation is bounded: every new rule requires owner approval, and each pass has explicit caps on rules, agents, edits, time and tokens.
4. Use one deterministic report shape: `RULE_ID | verdict | file:line/test evidence | severity | minimal fix | out-of-scope: none`.
5. Split responsibilities: Neon high checks compliance/scope; Opus xhigh judges architecture/patterns; Sonnet high handles routine PR gates; **Kimi performs deep/large-PR bug review and independent investigation**; Fable high is architecture escalation only. Review recall and rule discipline remain separate gates.
6. Challenger is not Conductor. Carbon/Astra/Kimi proposes possible issues; Conductor verifies them before they become required changes.
7. Astra and Sol must report missing files/tools, unrun tests and blockers explicitly. “Done” is not acceptable evidence by itself.
8. UX requires artifacts: screenshot diff, keyboard flow, accessibility, responsive states and task completion. Taste alone is not a gate.
9. Before adopting a permanent roster, run 20–40 local tasks with known outcomes per role and measure recall, precision, false positives, out-of-scope edits, latency and cost at the exact high/xhigh setting. For Kimi, include an explicit high-versus-default/max review comparison rather than borrowing Kodus vendor-default results.

### R7. Postman Agent: observed routing and unknown effort

DevTools inspection of the current Postman Agent Tasks window found that the task's `lastAgent` is **`compass-core`** and the frontend model picker maps that identifier to the display label **“Kimi K3.1”**. `compass-core` is therefore a Postman routing alias, not a public Moonshot model ID. The UI label does not itself prove the exact upstream checkpoint suffix.

The task-creation schema accepts `agent` and `task`, but no effort parameter. The inspected `/config`, `/user/settings` and detailed task payloads contained no `effort`, `reasoningEffort`, `thinkingBudget` or `modelConfig`. Usage exposes token accounting, including reasoning tokens, but token counts cannot identify a configured effort. A separate general `localStorage` model preference selected another model and was not evidence for this task's routing.

**Verified conclusion:** effort is managed outside the exposed client/task data, most plausibly in Postman's backend agent configuration. It is **unknown**, not demonstrably high or max. Moonshot's official direct-API default is max, so Postman would inherit max only if its upstream integration calls `kimi-k3.1-pro` without overriding effort; that condition was not observable. No claim in this document treats that conditional possibility as fact.

Sources: [Moonshot reasoning-effort guide](https://platform.kimi.ai/docs/guide/use-reasoning-effort), [Moonshot K3.1 Pro quickstart](https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart); live Postman client/task inspection on 2026-12-08. No upstream provider request or hidden backend configuration was available for verification.

## Verification

- **Cross-source role check:** Fable, Neon and Opus appear near the top of independent coding/knowledge-work evaluations, while Astra leads the cited 3D human preference evaluation; these independent signals support the role split rather than a single winner.
- **Effort check:** high/xhigh values were read from the current AA model pages rather than copied from vendor headline tables. Kimi now has explicit high-effort evidence from Agent Duel and Three.js Eval, while Kodus remains labeled vendor-default. Postman effort is separately marked unknown because its backend configuration was not observable.
- **Failure-mode check:** Carbon overwork is supported by both Agent Duel/Kernel analysis and practitioner reports; Fable bureaucracy is supported by Mollick's detailed experiment; Sonnet review limits are supported by CodeRabbit; Astra blocker omission is stated by OpenAI itself.
- **Kimi role check:** Kodus supplies large-PR and severity-stratified review evidence, Agent Duel supplies high-effort blind coding comparisons, Three.js Eval supplies high-effort human-Elo and cost results, and Plotly supplies a separate deep-investigation case. Their differing effort labels and task scopes are retained instead of merged into a single score.
- **Identity check:** Kimi K3.1 Pro and DeepSeek V4 Pro 0813 were checked against official model cards. DeepSeek `0308` remains explicitly unverified. Postman exposes `compass-core`, an alias whose exact upstream checkpoint and effort were not proven.
- **Unverified:** no controlled local A/B was performed. Provider-specific behavior, future model updates, safety fallbacks and the owner's exact AkiRule harness can change the assignment. Recommendations should be revalidated on the local rehearsal suite in R6 item 9.

## Decision

**No action beyond this amended research record.** The evidence supports the roster in R1 as a starting configuration, not a permanent model rule or a change to packaged `payload/`, `skills/` or runtime behavior. The operational default is **Neon high lead + Sol high coder + Astra high general visual + Opus xhigh human/conductor + Carbon high asynchronous challenger + Kimi deep review/independent verification**, with **Fable high** invoked for the hardest architecture and **Sol high** favored by the current Three.js Arena. The original no-max team constraint remains; where the strongest Kimi review evidence is vendor-default, it is used to justify an A/B candidate rather than silently changing that constraint.

**Follow-up research:** run the local role rehearsal described in R6 item 9, including Kimi high versus vendor-default/max on deep review, and record the results in a successor document if they change the Decision. Verify DeepSeek `0308` from its exact provider/model card before assigning it. Confirm Postman's upstream `compass-core` checkpoint and effort only from backend documentation or an explicit provider response; do not infer either from reasoning-token counts. Re-evaluate GLM at high when comparable high-effort measurements exist.

**Cross-references:** `docs/index.md` should gain a short link to this research when its pre-existing uncommitted edits are integrated; that file was deliberately not modified in this task. `docs/research/model-tier-host-resolution-sep08.md` remains the host/tier resolution record; this document addresses model-specific role fit and does not replace it.

## Amendments

- 2026-12-08 · § R1, § R4 and Decision: the original edition restricted Kimi to a supplemental challenger and retained Opus as the default final high-risk reviewer. That understated Kimi's deep-review and independent-verification evidence. The corrected assignment prioritizes Kimi for deep/large-PR review and technical verification, while retaining Opus for architecture and human judgment. It does not promote Kimi to Three.js leader.
- 2026-12-08 · § R3: the original statement “no comparable high row” was accurate only for the AA composite table, but too broad as an account of all high-effort evidence. Agent Duel and Three.js Eval now supply explicit high results. Kodus remains vendor-default and is not mislabeled high.
- 2026-12-08 · § R1 and § R5: the original combined UI/visual/3D category hid different capabilities. General visual product preference and Three.js arena performance are now separate roles. Astra remains the broad visual choice; Sol high leads the current Three.js Arena among the compared defaults. Kimi high is lower-cost but not the quality leader.
- 2026-12-08 · § R4 Kimi: the original generalized “slow, verbose” limitation was replaced with workload-specific measurements. Agent Duel high can be comparatively fast, whereas deep Plotly/Kodus investigations can be query-, token- and latency-intensive.
- 2026-12-08 · § R7: Postman effort was not present in the original research. Live client evidence establishes the `compass-core` alias and absence of client-exposed effort, but not the upstream checkpoint or effort. Moonshot default max is recorded only as a conditional integration possibility.
- 2026-12-08 · § R4 Agent Duel verification: preliminary chat figures of 1m30s/$0.156 and 36% wins against Fable did not match the live detail table. The persisted values are raw median 3.3 minutes/$0.57, raw mean 16.4 minutes/$1.70 and 47% against Fable, with battle counts retained to expose small samples.
- 2026-12-08 · § R4 Three.js verification: a preliminary chat summary attributed a 74.57 overall score and Kimi leadership to Three.js Eval. Direct source verification before this file write found a live human-Elo methodology and the opposite ordering; those preliminary numbers and the leadership claim were excluded rather than persisted.
- 2026-12-08 · § R4 Kodus Heavy: the preliminary statement that extra agents gave Kimi no recall gain was corrected to +9.4% bugs found, with lower precision and an 85.4% cost-per-PR increase. Balanced-first remains the efficiency recommendation.
- 2026-12-08 · Decision: the original smaller operational roster omitted Kimi. The amended roster adds Kimi for deep review/independent verification only; it does not add a Kimi Three.js leadership role. This is an owner-requested in-place revision of the same research file; superseded decisions and rejected chat-stage claims are retained here rather than silently erased.


