# News Curation Process — AI & Agents Edition

## Goal

Curate the latest news on AI and LLM Agents, then produce content ideas for X (Twitter) and LinkedIn — each post including an image.

---

## Process Overview

```
[Discover] → [Filter & Deduplicate] → [Analyze] → [Generate Ideas] → [Human Review]
                                                                       ↓
                                                                 [Create Images]
                                                                       ↓
                                                                   [Publish]
```

---

## Step 1 — Discover

Find the most relevant and recent articles on AI and LLM Agents.

**How:**
- Run search queries on the web, targeting recent news and technical content
- Use multiple queries to cover different angles (research, products, opinions, tools)

**Queries run on a schedule, e.g.:**
- "AI agents latest news 2026"
- "LLM agents breakthroughs"
- "AI agent frameworks and tools"
- "Autonomous AI agents research"
- "AI agents enterprise adoption"

**Output:** A list of article URLs with metadata (title, date, source, summary).

---

## Step 2 — Filter & Deduplicate

Remove duplicates and low-quality content before processing.

**Rules:**
- Deduplicate by URL (same article = one entry)
- Keep only articles from the last 24–48 hours
- Filter out non-English content
- Filter out content that is too niche or unrelated to AI/Agents

**Output:** A clean list of unique, relevant, recent articles ready for analysis.

---

## Step 3 — Analyze

Understand each article and extract what matters for content creation.

**Per article:**
1. **Summarize** — 3–5 sentences covering the key information
2. **Extract hooks** — 2–3 angles that would make a good social post
3. **Tag** — topic category, sentiment, urgency, target audience

**Output:** Structured analysis per article (summary, hooks, tags).

---

## Step 4 — Generate Ideas

Turn the analysis into ready-to-use content ideas.

**Per article:**
1. **Draft X post** — max 280 characters, hook + link + 2–3 hashtags
2. **Draft LinkedIn post** — hook + context + CTA, 150–300 characters
3. **Image brief** — short description of the image that should accompany the post

**Output:** A content idea with draft posts and an image brief, pending human review.

---

## Step 5 — Human Review

Every content idea is reviewed by a human before any image is generated.

**Review checklist:**
- [ ] Is the summary accurate?
- [ ] Is the hook compelling?
- [ ] Are the posts well-written and within character limits?
- [ ] Any factual errors or tone issues?

**Actions:**
- **Approve** → proceed to image generation
- **Edit** → make changes and re-submit
- **Discard** → not relevant or too weak

**Output:** Approved ideas ready for image generation.

---

## Step 6 — Create Images

Generate an image only for approved content ideas.

**How:**
- Use the image brief to generate a contextual image
- Images should be visually engaging and relevant to the post topic

**Output:** An image URL paired with the content idea.

---

## Step 7 — Publish

Publishing is completely manual — done by me directly on X and LinkedIn.

**How:**
- Open the approved idea in the web app
- Copy the post text and paste into the platform
- Attach the generated image
- Publish

**Scheduling:**
- At my discretion, up to 2–3 posts per platform per day
- No API integration for publishing

---

## Output Format

Each content idea contains:

| Field | Description |
|-------|-------------|
| `title` | Article headline |
| `source_url` | Link to the original article |
| `source_name` | Publication name |
| `summary` | 3–5 sentence summary |
| `hooks` | 2–3 tweetable angles |
| `tags` | Topic, sentiment, audience |
| `x_post` | Draft X post (≤280 chars) |
| `linkedin_post` | Draft LinkedIn post (150–300 chars) |
| `image_brief` | Description for image generation (filled at Step 4) |
| `image_url` | Generated image URL (filled at Step 6) |
| `status` | draft / approved / published |
| `created_at` | Date and time |

---

## Scheduling

- **Discovery runs** — 2 to 4 times per day (e.g., 8am, 12pm, 4pm, 8pm)
- **Review window** — continuous, ideas surface as they are generated
- **Publishing** — at editor's discretion, up to 2–3 posts per platform per day

---

## Principles

1. **Quality over quantity** — fewer good posts beat many mediocre ones
2. **Human in the loop** — no fully automated publishing
3. **Context over hype** — summarize accurately, do not exaggerate
4. **Original sources** — always link back to the original article
5. **Visual consistency** — images should feel cohesive across posts
