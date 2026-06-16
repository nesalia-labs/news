# Web App — Pages

## Goal

A Next.js app to manage content ideas from discovery to publication.

---

## Page List

### Core Pages

| Route | Purpose |
|-------|---------|
| `/` | Dashboard — stats, recent ideas, quick actions |
| `/drafts` | List of ideas pending human review |
| `/ideas/[id]` | Idea detail — view, edit, approve, discard |
| `/approved` | Approved ideas awaiting image generation |
| `/published` | Archive of published ideas |

### Settings (future)

| Route | Purpose |
|-------|---------|
| `/settings` | Configure search queries, frequency, defaults |

---

## Status Flow

```
draft → approved → [image generated] → published
  ↓          ↓
discard    discard
```

---

## Page Details

### `/` — Dashboard

**Purpose:** Overview of the pipeline state.

**Content:**
- Total ideas count by status (draft / approved / published)
- Recent ideas (last 10)
- Quick action: "Review drafts" button
- Last discovery run timestamp

**Layout:** Cards with counts + a feed of recent ideas.

---

### `/drafts` — Draft Ideas

**Purpose:** Review pending ideas before approval.

**Content:**
- List of all ideas with status = `draft`
- Each row shows: title, source, created_at, tags
- Click to open idea detail

**Actions:**
- Bulk discard (select + discard)
- Filter by tags, date range

---

### `/ideas/[id]` — Idea Detail

**Purpose:** Review a single idea, edit, and take action.

**Content:**
- Article info (title, source, URL)
- Summary
- Hooks
- Tags
- Draft X post
- Draft LinkedIn post
- Image brief

**Actions:**
- **Approve** → moves to approved, triggers image generation
- **Edit** → modify any field, stays in draft
- **Discard** → marks as discarded

---

### `/approved` — Approved Ideas

**Purpose:** Ideas that have been approved and are awaiting image generation or are ready to publish.

**Content:**
- List of approved ideas
- Shows if image has been generated
- Image preview if available

**Actions:**
- **Publish** → marks as published (manual publish by user)
- **Back to draft** → if something needs to change

---

### `/published` — Published Ideas

**Purpose:** Archive of all ideas that have been published.

**Content:**
- List of published ideas
- Shows publish date
- Link to original article

**Actions:**
- None (read-only archive)

---

## Component Inventory

### IdeaCard
Reusable card showing idea summary. Used in lists across pages.

### IdeaEditor
Full editor for idea fields. Used in `/ideas/[id]`.

### StatusBadge
Badge showing idea status (draft / approved / published / discarded).

### ImagePreview
Displays generated image with fallback if not yet generated.

### TagList
Displays tags as chips.

---

## Data Model

```typescript
interface Idea {
  id: string;
  title: string;
  source_url: string;
  source_name: string;
  summary: string;
  hooks: string[];
  tags: string[];
  x_post: string;
  linkedin_post: string;
  image_brief: string;
  image_url: string | null;
  status: 'draft' | 'approved' | 'published' | 'discarded';
  created_at: string;
  updated_at: string;
  published_at: string | null;
}
```

---

## Stack

- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS
- **Database:** (TBD — likely Upstash KV or similar)
- **State:** React Query or similar for server state
