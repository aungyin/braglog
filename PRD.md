# braglog — Product Requirements Document

## 1. Problem Statement
Every quarter, software engineers scramble to remember what they shipped, fixed, or improved. Without a habit of logging wins in the moment, critical accomplishments are forgotten by the time performance reviews, promotion packets, or job interviews roll around. This leads to weaker self-advocacy, missed promotion opportunities, and unnecessary stress.

## 2. Target Users
**Primary:** Busy software engineers who want a lightweight, private record of their work accomplishments.

**Key use cases:**
- Reference during performance reviews and promotion packets
- Preparation for job interviews and salary negotiations
- Combat impostor syndrome with a concrete log of contributions

*Not a manager-facing tool; this is a personal productivity and confidence resource.*

## 3. Core MVP Features

### 3.1 Journal Entry Creation
Users can write a new entry with the following fields:
- **Date** — defaults to today
- **Event Name** — short title of the accomplishment (max 100 chars, required)
- **Target Audience** — who benefited (e.g., team, customers, internal tooling) (max 100 chars, required)
- **Impact** — quantifiable outcome where possible (e.g., "reduced build time by 40%") (max 500 chars, required)
- **Event Details** — freeform description of what was done and how (max 2000 chars, required)

### 3.2 AI Analysis (Gemini)
Upon submitting an entry, the app sends the content to Gemini via the Vercel AI SDK. The AI returns:
- **Mood Tag** — one word from a fixed vocabulary: `anxious`, `calm`, `excited`, `productive`, `frustrated`, `proud`, `overwhelmed`, `satisfied`
- **One-Sentence Summary** — concise recap of the accomplishment (max 200 chars)
- **2 Improvement Suggestions** — framed from a management or leadership perspective

### 3.3 Real-Time Streaming
The AI response streams in real time so the user sees analysis appear progressively without waiting for the full completion.

### 3.4 Data Persistence
Entries and their AI analysis are stored in **Neon Postgres** using **Drizzle ORM**. Each entry is scoped to an anonymous browser session via a UUID stored in `localStorage` and sent with each request.

### 3.5 Home Feed
The landing page displays the **latest 5 entries**, showing:
- Date
- Event Name
- Mood Tag

### 3.6 Entry Detail View
Clicking an entry opens a dedicated view with the full content:
- Original entry fields
- AI-generated summary, mood tag, and suggestions

### 3.7 Mood Chart
A simple bar chart displays the **mood distribution across the last 7 entries**, giving users a quick emotional trend snapshot.

## 4. Tech Stack
| Layer | Technology |
|---|---|
| Framework | Next.js (App Router, latest) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | Shadcn UI |
| ORM | Drizzle ORM |
| Database | Neon Postgres |
| AI Integration | Vercel AI SDK with Gemini |

## 5. Out of Scope for MVP
The following are explicitly **not** included in the initial release:
- User authentication (OAuth, passwords, etc.)
- Multi-user accounts or social features
- Export functionality (PDF, CSV, etc.)
- Notifications or reminders

## 6. Data Model (Drizzle Schema)

```typescript
// entries table
export const entries = pgTable("entries", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 36 }).notNull(),
  date: date("date").notNull(),
  eventName: varchar("event_name", { length: 100 }).notNull(),
  targetAudience: varchar("target_audience", { length: 100 }).notNull(),
  impact: varchar("impact", { length: 500 }).notNull(),
  eventDetails: text("event_details").notNull(),
  moodTag: varchar("mood_tag", { length: 20 }).notNull(),
  summary: varchar("summary", { length: 200 }).notNull(),
  suggestions: json("suggestions").$type<string[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

## 7. App Router Structure

```
app/
├── page.tsx                    # Home feed + mood chart
├── layout.tsx                  # Root layout with providers
├── globals.css                 # Global styles
├── entry/
│   └── [id]/
│       └── page.tsx            # Entry detail view
├── api/
│   ├── entries/
│   │   └── route.ts            # GET (list), POST (create)
│   └── entry/
│       └── [id]/
│           └── route.ts        # GET (single entry)
└── actions/
    └── entry.ts                # Server Actions for mutations
```

## 8. User Flow

1. **Landing** → See latest 5 entries + mood chart
2. **Create Entry** → Fill form → Submit
3. **AI Streaming** → See mood tag, summary, and suggestions appear in real time
4. **Save** → Entry + AI analysis saved to Postgres
5. **Redirect** → Back to home feed or entry detail view

## 9. Error Handling & Fallbacks

- **AI Timeout / Failure**: Show manual analysis placeholder; allow user to retry
- **Database Unreachable**: Show offline-friendly error message; queue entry for retry
- **Invalid Mood Tag**: Fallback to `neutral` if AI returns unrecognized tag
- **Streaming Interruption**: Display partial results with "Analysis incomplete" banner

## 10. Modern Web Guidance (Google)

### 10.1 Performance Optimization
- **Core Web Vitals**: Target LCP < 2.5s, INP < 200ms, CLS < 0.1
- **Lazy Loading**: Images and non-critical components loaded on demand
- **Code Splitting**: Route-based splitting with Next.js dynamic imports
- **Resource Prioritization**: Preload critical fonts and above-the-fold content

### 10.2 Accessibility (a11y)
- **Semantic HTML**: Proper heading hierarchy, landmarks, and ARIA labels
- **Keyboard Navigation**: Full keyboard support for all interactive elements
- **Screen Reader Support**: Descriptive labels and live regions for AI streaming
- **Color Contrast**: WCAG AA compliant color ratios (4.5:1 minimum)

### 10.3 Responsive Design
- **Mobile-First**: Base styles for mobile, progressive enhancement for desktop
- **Viewport Meta**: Proper viewport configuration for all devices
- **Touch Targets**: Minimum 48x48px touch targets for interactive elements

### 10.4 SEO & Discoverability
- **Meta Tags**: Dynamic title and description for each page
- **Structured Data**: JSON-LD for journal entries (when public sharing is added)
- **Open Graph**: Social sharing metadata

### 10.5 Security
- **Content Security Policy**: Strict CSP headers to prevent XSS
- **Input Validation**: Sanitize all user inputs before processing
- **AI Safety**: Implement content moderation for AI-generated suggestions

### 10.6 Progressive Enhancement
- **Graceful Degradation**: Core navigation and forms degrade gracefully without JavaScript
- **Reduced Motion**: Respect `prefers-reduced-motion` for animations

## 11. Success Metrics
- Entry creation time < 30 seconds
- AI analysis response time < 5 seconds (streaming)
- Page load time < 3 seconds on 3G
- Lighthouse score > 90 (Performance, Accessibility, Best Practices, SEO)
- User retention: 3+ entries per week
