# RepoLens Web

The Next.js frontend for RepoLens. Chat with any public GitHub repo,
grounded in real code.

## Setup

```bash
# 1. Install deps
npm install

# 2. Set the backend URL
cp .env.local.example .env.local
# then edit .env.local — for local dev, http://localhost:8000 is correct

# 3. Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Make sure your backend (`repolens-api`) is running on port 8000 first.

## Routes

- `/` — landing page with URL input and recently analyzed repos
- `/r/[owner]/[name]` — the main workspace: overview, module diagram, chat

## Architecture

- **Next.js 14 App Router** with client components for interactive parts
- **TailwindCSS** with a custom design system (see `tailwind.config.ts`)
- **React Flow** for the module diagram
- **Zustand** for chat state — in-memory, scoped to one repo at a time
- **Framer Motion** for a few key transitions

## Design system

Not shadcn defaults. Custom tokens in `tailwind.config.ts`:

- `ink.50` through `ink.950` — the neutral scale
- `accent` — a soft cyan (`#5eead4`), used sparingly for signal
- `danger`, `warn` — semantic colors
- `sans` = Inter, `mono` = JetBrains Mono (loaded via Google Fonts)

## Backend contract

All API calls go through `lib/api.ts`. If you change the backend
schemas, update the types there to match.
