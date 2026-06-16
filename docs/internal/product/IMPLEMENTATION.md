# News Curation — Implementation

## Overview

This document describes the implementation of the news curation pipeline based on the [NEWS_CURATION_PIPELINE.md](./NEWS_CURATION_PIPELINE.md).

## Architecture

```
QStash Schedules (4x/day)
        ↓
/api/cron/discover → Exa.ai search → Store draft ideas in DB
        ↓
/api/cron/process → AI SDK + MiniMax-M3 → Generate content (posts + briefs)
        ↓
Web App (human review) → Approve → /api/cron/generate-image → OpenRouter + nano banana
        ↓
Web App → Mark as Published
```

## Packages

### `packages/db`

**Table: `ideas`**

| Column | Type | Description |
|-------|------|-------------|
| `id` | SERIAL | Primary key |
| `title` | VARCHAR(256) | Article headline |
| `sourceUrl` | TEXT | Link to original article |
| `sourceName` | TEXT | Publication name |
| `summary` | TEXT | 3-5 sentence summary |
| `hooks` | TEXT[] | 2-3 tweetable angles |
| `tags` | TEXT[] | Topic, sentiment, audience |
| `xPost` | TEXT | Draft X post (≤280 chars) |
| `linkedinPost` | TEXT | Draft LinkedIn post (150-300 chars) |
| `imageBrief` | TEXT | Image generation prompt |
| `imageUrl` | TEXT | Generated image URL (from OpenRouter) |
| `status` | ENUM | draft / approved / published / discarded |
| `createdAt` | TIMESTAMP | Creation time |
| `updatedAt` | TIMESTAMP | Last update time |
| `deletedAt` | TIMESTAMP | Soft delete |
| `publishedAt` | TIMESTAMP | When marked as published |

Indexes: `deleted_at`, `status`, `created_at`

### `packages/api`

**Router: `ideaRouter`**

| Procedure | Auth | Description |
|-----------|------|-------------|
| `list` | protected | Paginated list, filter by status |
| `byId` | protected | Get single idea |
| `create` | protected | Create new idea |
| `update` | protected | Update idea fields |
| `approve` | protected | Change status to approved |
| `publish` | protected | Change status to published |
| `discard` | protected | Soft delete idea |
| `setImageUrl` | protected | Set image URL after generation |
| `stats` | protected | Get counts by status |

### `packages/workers`

**`analyze.ts`** — Article analysis and content generation

- `analyzeArticle(content)` → uses `generateObject` with MiniMax-M3 to extract summary, hooks, tags
- `generateContent(articleContent, analysis)` → uses `generateObject` to create X post, LinkedIn post, image brief

**`image.ts`** — Image generation

- `generateImage(imageBrief)` → calls OpenRouter API with `google/gemini-2.5-flash-image` model

### `apps/web`

**API Routes:**

| Route | Method | Description |
|-------|--------|-------------|
| `/api/cron/discover` | POST | QStash-triggered discovery (Exa search + store) |
| `/api/cron/process` | POST | QStash-triggered content generation (analyze + generate) |
| `/api/cron/generate-image` | POST | QStash-triggered image generation |

**Pages:**

| Route | Description |
|-------|-------------|
| `/` | Dashboard with stats cards + recent ideas |
| `/drafts` | List of draft ideas |
| `/ideas/[id]` | Idea detail with editor (approve/edit/discard) |
| `/approved` | List of approved ideas |
| `/published` | Archive of published ideas |

**Components:**

| Component | Description |
|-----------|-------------|
| `StatusBadge` | Colored badge for idea status |
| `TagList` | Displays tags as chips |
| `ImagePreview` | Shows generated image or placeholder |
| `IdeaCard` | Card for idea lists |
| `IdeaEditor` | Full editor with actions |

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Generate database migrations

```bash
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

### 3. Configure environment variables

```bash
# .env
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET="..."
MINIMAX_API_KEY="..."
OPENROUTER_API_KEY="..."
EXA_API_KEY="..."
QSTASH_TOKEN="..."
QSTASH_CURRENT_SIGNING_KEY="..."
QSTASH_NEXT_SIGNING_KEY="..."
NEXT_PUBLIC_BASE_URL="https://your-app.vercel.app"
```

### 4. Setup QStash schedules

```bash
npx tsx packages/workers/scripts/setup-schedules.ts
```

This creates 4 schedules:
- `news-discovery-8am` → `0 8 * * *`
- `news-discovery-12pm` → `0 12 * * *`
- `news-discovery-4pm` → `0 16 * * *`
- `news-discovery-8pm` → `0 20 * * *`

### 5. Deploy

```bash
vercel deploy
```

## Flow

1. **Discovery** (QStash cron 4x/day)
   - Runs Exa search queries
   - Deduplicates against existing URLs
   - Stores new articles as draft ideas

2. **Processing** (QStash cron or manual trigger)
   - Fetches all draft ideas without content
   - Analyzes each (summary, hooks, tags) via MiniMax-M3
   - Generates content (X post, LinkedIn post, image brief)

3. **Review** (Web app)
   - Browse drafts
   - Edit if needed
   - Approve or discard

4. **Image Generation** (After approval)
   - Generate image via OpenRouter + nano banana
   - Image URL stored in idea

5. **Publish** (Manual)
   - Mark as published
   - Copy post text + image to X/LinkedIn
   - Publish manually

## Pipeline Customization

### Modify search queries

Edit `SEARCH_QUERIES` in `apps/web/app/api/cron/discover/route.ts`:

```typescript
const SEARCH_QUERIES = [
  'AI agents latest news 2026',
  'LLM agents breakthroughs 2026',
  // Add more queries...
];
```

### Modify analysis prompts

Edit `ANALYSIS_PROMPT` and `CONTENT_GENERATION_PROMPT` in `packages/workers/src/analyze.ts`.

### Modify image aspect ratio

Edit `packages/workers/src/image.ts`:

```typescript
size: '1024x1024', // or '1792x1024' for 16:9
```
