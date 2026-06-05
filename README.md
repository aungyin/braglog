# braglog

An AI-powered daily journal web app for software engineers to track accomplishments and build their brag document.

## Features

- **Journal Entry Creation**: Log your wins with date, event name, target audience, impact, and details
- **AI Analysis**: Gemini-powered insights including mood tags, summaries, and improvement suggestions
- **Real-Time Streaming**: AI responses stream progressively for a better UX
- **Mood Chart**: Visualize your emotional trends over the last 7 entries
- **Anonymous Sessions**: No auth required — entries are scoped to your browser session

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Drizzle ORM + Neon Postgres
- Vercel AI SDK + Gemini

## Setup

### 1. Clone and Install

```bash
git clone <repo-url>
cd braglog
npm install
```

### 2. Environment Variables

Create a `.env.local` file:

```env
DATABASE_URL=postgresql://your-username:your-password@your-neon-host.neon.tech/your-database?sslmode=require
GOOGLE_GENERATIVE_AI_API_KEY=your-gemini-api-key-here
```

### 3. Database Setup

```bash
# Generate migration
npm run db:generate

# Push schema to database
npm run db:push
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
app/
├── page.tsx                 # Home page with form, entries list, mood chart
├── layout.tsx               # Root layout with metadata
├── loading.tsx              # Loading skeleton for home page
├── not-found.tsx            # 404 page
├── globals.css              # Global styles + Tailwind
├── api/
│   ├── analyze/route.ts     # AI streaming endpoint
│   ├── entries/route.ts     # GET/POST entries
│   └── entry/[id]/route.ts  # GET single entry
└── entry/[id]/
    ├── page.tsx             # Entry detail view
    └── loading.tsx          # Loading skeleton for detail page

components/
├── session-provider.tsx     # Anonymous session context
├── entry-form.tsx           # Journal entry form with AI analysis
├── entry-list.tsx           # Latest 5 entries list
├── mood-chart.tsx           # Mood distribution chart
└── ui/                      # shadcn/ui components

lib/
├── db/
│   ├── index.ts             # Database connection
│   └── schema.ts            # Drizzle schema
└── utils.ts                 # Utility functions
```

## Database Schema

| Field | Type | Description |
|---|---|---|
| id | serial (PK) | Auto-increment ID |
| sessionId | varchar(36) | Anonymous session UUID |
| date | date | Entry date |
| eventName | varchar(100) | Short title |
| targetAudience | varchar(100) | Who benefited |
| impact | varchar(500) | Quantifiable impact |
| eventDetails | text | Freeform description |
| moodTag | varchar(20) | AI-generated mood |
| summary | varchar(200) | AI-generated summary |
| suggestions | json | 2 improvement suggestions |
| createdAt | timestamp | Auto-generated |

## Available Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run db:generate` — Generate Drizzle migrations
- `npm run db:push` — Push schema to database
- `npm run db:studio` — Open Drizzle Studio

## Mood Tags

The AI returns one of these fixed mood tags:
- `anxious`, `calm`, `excited`, `productive`
- `frustrated`, `proud`, `overwhelmed`, `satisfied`

## Out of Scope (MVP)

- User authentication
- Multi-user support
- Mobile-optimized PWA
- Export functionality (PDF, CSV)
- Notifications or reminders

## License

MIT
