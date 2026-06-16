# News Curation Pipeline — AI & Agents Edition

## Context

Build an internal process to:
1. **Monitor** the latest news on AI and LLM Agents
2. **Analyze** articles and surface insights
3. **Generate** content ideas for X (Twitter) and LinkedIn posts — each with an image

**Stack:** Vercel AI SDK, Upstash QStash (queues), Exa.ai (web search), serverless workers.

**LLM:** MiniMax-M3 via `vercel-minimax-ai-provider` (community provider, Anthropic-compatible).

**MiniMax-M3 key specs:**
- 1M token context window (guaranteed minimum 512K)
- Native multimodality (text + vision from step zero)
- Agentic coding capabilities (autonomous task decomposition, tool invocation)
- MSA (MiniMax Sparse Attention) architecture
- Open-weight model (coming soon to HuggingFace)

**Image Generation:** nano banana (Gemini 2.5 Flash Image) via OpenRouter (`google/gemini-2.5-flash-image`).

**Delivery:** Cron-based scheduling via Vercel Cron. Processed articles surface as drafts in a web app for human review before publishing.

---

## Pipeline Overview

```
[Sources] → [Ingestion] → [Queue] → [Worker: Summarize + Extract Hooks]
                                                       ↓
                                       [AI SDK: Draft Posts + Image Brief]
                                                       ↓
                                              [Human Validation]
                                                       ↓
                                            [Image Generation]
                                                       ↓
                                                   [Publish]
```

---

## Components

### 1. Sources

**Primary:** Exa.ai API — SF-based research lab building search for AIs.

| Method | Use Case |
|--------|----------|
| `exa.search()` | Discover articles on a topic |
| `exa.search()` with `output_schema` | Structured JSON output directly |
| `exa.fetch()` | Extract full content from a URL |

**Exa.ai search types:** `auto` (~1s), `fast` (~450ms), `deep-lite` (4s), `deep` (4-15s), `deep-reasoning` (12-40s).

**Exa content extraction:** `highlights` (10x token-efficient, ~4000 chars) or full text. Supports `output_schema` for structured JSON output directly from search.

**Secondary (future):**

| Source | Type | Notes |
|--------|------|-------|
| Hacker News | RSS | Top stories filtered by AI/agents keywords |
| ArXiv (cs.AI, cs.CL) | RSS | Preprints for technical depth |
| Reddit (r/LocalLLaMA, r/AIAgents) | RSS | Community buzz |

> **Note:** X/Twitter API requires paid plan (no free tier) — excluded from sources.

**Recommendation:** Start with Exa search queries as primary source. Add HN RSS and others incrementally.

### 2. Ingestion Layer

- **QStash schedules** — QStash handles cron-like scheduling (4x/day: 8am, 12pm, 4pm, 8pm)
- Each scheduled run triggers a discovery batch
- Deduplicate by URL canonical or article fingerprint
- Store raw articles in PostgreSQL (via `packages/db`)

**Deduplication strategy:** URL canonical dedup for v1.

### 3. Queue (QStash)

- Each article becomes a queue message
- Worker picks up messages, processes, and enqueues the next stage
- Supports retries, DLQ, and scheduled delivery out of the box
- **Key features used:** retries, DLQ, fan-out for parallel processing

**Pricing:** Free tier = 1,000 messages/day. Pay-as-you-go = $1/100K messages.

### 4. Worker: Analysis & Extraction

Per article:
1. **Summarize** — 3–5 sentence abstract
2. **Extract hooks** — 2–3 tweetable angles
3. **Tag** — topic, sentiment, urgency, audience

Uses AI SDK `generateObject` for structured output. No agentic loops — linear pipeline.

### 5. Content Generation

Per validated article:
1. **Draft X post** — max 280 chars, hook + link, 2–3 hashtags
2. **Draft LinkedIn post** — hook + context + CTA, 150–300 chars
3. **Image brief** — short description for image generation

Uses AI SDK `generateText` and `generateObject`. No agentic loops — linear pipeline.

### 6. Image Generation

**Tool:** nano banana via OpenRouter

nano banana (Gemini 2.5 Flash Image) generates images for each approved post. The LLM produces a short image brief which is then sent to OpenRouter for generation.

**Model:** `google/gemini-2.5-flash-image`
**Pricing:** ~$0.30/1M input, $2.50/1M output
**Context:** 33K tokens
**Aspect ratio:** controllable via `image_config` parameter

### 7. Web App — Draft Management

All generated ideas surface as **drafts in the web app** for human review. The app allows:
- Browsing pending drafts
- Editing post text / image
- Approving or discarding ideas
- Publishing (manual or via API)

### 8. Publishing

After human approval, posts are published manually or via platform APIs (X, LinkedIn).

---

## Output Format

```typescript
interface Idea {
  id: string;
  title: string;
  source_article: {
    url: string;
    headline: string;
    source: string;
  };
  x_post: {
    text: string;        // ≤280 chars
    hashtags: string[];
    image_url: string;
  };
  linkedin_post: {
    text: string;        // 150–300 chars
    image_url: string;
  };
  image_prompt: string;
  tags: string[];
  status: "draft" | "approved" | "published" | "discarded";
  deletedAt: string | null; // soft delete
  created_at: string;
}
```

---

## Open Questions

1. **Image ownership** — Are AI-generated images safe for commercial posting on LinkedIn?
2. **Post frequency** — How many posts per day/week is realistic?
3. **Thread support** — Current scope is single posts only; threads are out of scope for v1.
4. **Multi-language** — Posts in English only for now.
5. **Agents** — Not used in v1. Linear LLM calls sufficient for the pipeline.

---

## Decisions

| Decision | Choice |
|----------|--------|
| Scheduling | QStash schedules (4x/day: 8am, 12pm, 4pm, 8pm) |
| Image storage | URL only (OpenRouter), no local cache |
| Discarded ideas | Soft delete (`deletedAt`) |
| Cron worker location | QStash → API endpoint → processes articles |

---

## Environment Variables

| Variable | Provider | Purpose |
|---------|----------|---------|
| `MINIMAX_API_KEY` | MiniMax | Main LLM (text generation, structured output) |
| `OPENROUTER_API_KEY` | OpenRouter | Image generation (nano banana) |
| `EXA_API_KEY` | Exa.ai | Web search |
| `QSTASH_TOKEN` | Upstash | Message queue |
| `DATABASE_URL` | PostgreSQL | Data persistence |
| `BETTER_AUTH_SECRET` | Better Auth | Session encryption |

---

## Next Steps

All items below are implemented. See [IMPLEMENTATION.md](./IMPLEMENTATION.md) for details.

1. ~~Validate sources list and queries for `fresh`~~ ✅
2. ~~Research Exa.ai capabilities~~ ✅
3. ~~Research Upstash QStash~~ ✅
4. ~~AI SDK usage: generateObject + generateText (no agents)~~ ✅
5. ~~Research MiniMax provider (vercel-minimax-ai-provider)~~ ✅
6. ~~Research nano banana via OpenRouter~~ ✅
7. ~~Define search query library for AI/Agents topics~~ ✅
8. ~~Design the QStash message schema~~ ✅
9. ~~Define the content generation prompt library~~ ✅
10. ~~Build the web app draft UI~~ ✅
