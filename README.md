# RepoLens — Frontend

> Understand any public GitHub repo in 5 minutes. Paste a URL, get a
> plain-English overview, an interactive module diagram, and a chat that
> has actually read the code — with citations back to the source.

**Live demo:** [repolens-frontend-three.vercel.app](https://repolens-frontend-three.vercel.app)
**Backend repo:** [juhijj50/repolens-backend](https://github.com/juhijj50/repolens-backend)

---

## What this repo is

The Next.js frontend for RepoLens. Everything a visitor touches lives
here: the landing page, the analysis progress view, the overview card,
the interactive module diagram, and the chat interface.

The backend does all the actual code analysis. This repo is the
experience layer on top of it.

---

## Stack

| Piece | Choice |
|-------|--------|
| Framework | Next.js 14 (App Router) |
| Styling | TailwindCSS with a custom design system |
| Diagram | React Flow |
| Chat state | Zustand (in-memory, scoped per repo) |
| Animations | Framer Motion |
| Markdown | react-markdown + remark-gfm |
| Deployment | Vercel |

---

## Interesting problems I solved

### Smart routing based on backend state

When someone lands on `/r/[owner]/[name]`, the frontend doesn't blindly
kick off an analysis. It first calls `GET /repos/by-url`, which returns
one of four states, and each state gets a different UX:

- `up_to_date` — render the cached analysis instantly
- `stale` — render the cache immediately, but show a warning banner
  offering a one-click re-analyze
- `in_progress` — hook into the existing job's polling (multiple users
  landing on the same URL don't trigger duplicate analyses)
- `not_found` — start a fresh analysis, show the animated progress view

This matches the mental model where the URL, not a session, is the
canonical identity. Anyone who visits `/r/pallets/click` should get the
same result regardless of who analyzed it first.

### Chat history scoped per repo, cleared on switch

Chat state lives in a Zustand store with `activeRepoId`. When the user
navigates to a different repo, `setActiveRepo` detects the change and
wipes the history. This prevents two failure modes:

1. Cross-repo context leaking into prompts ("in your previous message
   you mentioned auth.py" — but auth.py was in a different repo)
2. Confusing UX where old messages appear in a new conversation

In-memory only, no `localStorage`. Every session starts clean, no
persistence concerns to manage.

### Handling history correctly across turns

When the frontend sends a follow-up chat message, it needs to include
prior turns so the LLM has context. But it must send prior turns
*before* the current one — not including it.

Naive implementation:

```js
addMessage({ role: "user", content: input });      // now in state
const history = getState().messages;                // includes current
sendChatMessage(repoId, input, history);            // duplicates the current message
```

Correct implementation:

```js
addMessage({ role: "user", content: input });
const historyToSend = getState().messages.slice(0, -1);  // strip the current
sendChatMessage(repoId, input, historyToSend);
```

Small detail, but silently breaks the model's understanding if wrong.

### Design system built to not look like defaults

Every element uses a custom neutral scale (`ink.50` through `ink.950`)
and exactly one accent color (a soft cyan). No shadcn defaults visible
anywhere. Two fonts: Inter for prose, JetBrains Mono for anything code-
adjacent. Tight vertical rhythm, small type by default, no oversized
padding.

The goal: look intentional, not generic. Any Next.js portfolio can
have a good UI; the constraint is that it has to not look like every
other AI-tool landing page.

### Cited file pills

Every assistant response includes a list of the file paths the LLM
drew from. The frontend renders these as clickable pills that link to
GitHub — but not to `main`, to the exact commit SHA that was analyzed.
This matters because the analysis is a snapshot in time; if the file
has changed on `main`, clicking the pill should still show what the
LLM actually read.

```
https://github.com/{owner}/{name}/blob/{commit_sha}/{path}
```

### Interactive module diagram with React Flow

The backend returns a JSON graph of module nodes and their
relationships. The frontend renders it in React Flow with a custom
deterministic radial layout, click-to-select behavior, and matching
color tokens from the design system. Clicking a node reveals its files
as pills below the diagram.

### Progress that feels like real work, not a spinner

The polling view maps each backend stage (`fetching`, `selecting`,
`chunking`, `embedding`, `analyzing`) to a labeled step with a
description. Completed steps show a solid dot, current step pulses,
pending steps are outlined. This turns a 60-second wait from "is it
broken?" into "I can see it working."

---

## Routes

| Path | What it does |
|------|--------------|
| `/` | Landing page — URL input and recently analyzed repos |
| `/r/[owner]/[name]` | Main workspace — overview, module diagram, chat |

That's it. Deliberately minimal. No settings page, no history page, no
auth flow. The URL is the state.

---

## Component structure

```
app/
├─ layout.tsx              # global styles, metadata
├─ page.tsx                # landing
├─ globals.css             # design tokens, prose overrides, react-flow theme
└─ r/[owner]/[name]/
   └─ page.tsx             # thin wrapper — hands off to RepoWorkspace

components/
├─ url-input.tsx           # the header input, used on landing and inside workspace
├─ recent-repos.tsx        # grid of latest analyses, on landing
├─ repo-workspace.tsx      # orchestrates lookup → analyze → poll → render
├─ analysis-progress.tsx   # polls /jobs/{id}, shows animated stages
├─ repo-overview-card.tsx  # what_it_does, stack, entry points
├─ module-graph-card.tsx   # React Flow diagram with click-to-inspect
├─ chat-panel.tsx          # empty state, message bubbles, input
└─ ui/
   ├─ button.tsx           # cva-based variant button
   └─ file-pill.tsx        # citation chip that links to GitHub

lib/
├─ api.ts                  # typed backend client
├─ chat-store.ts           # Zustand store (in-memory, per-repo scoped)
└─ utils.ts                # URL parsing, cn(), timeAgo()
```

---

## Run locally

Prerequisites: Node 20+, the backend running on port 8000.

```bash
# 1. Install
npm install

# 2. Configure
cp .env.local.example .env.local
# defaults to http://localhost:8000 which is what you want for local dev

# 3. Run
npm run dev
```

Open http://localhost:3000.

---

## Environment variables

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend URL. `http://localhost:8000` for dev, Render URL for production. |

Note: because this is a `NEXT_PUBLIC_*` variable, it's baked into the
build at build time. Changing it requires a redeploy, not just an env
var update.

---

## Design decisions

### Why Zustand over Redux or Context

Chat state is small (an array of messages + a repo ID) and only used
by the chat panel. Redux is overkill; Context re-renders every consumer
on every update. Zustand gives me a global store with selective
subscriptions and no boilerplate.

### Why no localStorage

Persistence would need per-user identity (device ID, at minimum) and
opens up: what if the repo was re-analyzed? What if I persist a
conversation that references a stale commit? Not worth the complexity
for a demo. Fresh state per session is a feature.

### Why polling instead of WebSockets or SSE

Polling every 1.5s during a 60-second analysis = ~40 requests. Each
one is a cheap DB read. WebSockets would need connection state on the
backend and reconnection logic on the frontend. Polling is simpler,
already works, and doesn't hold Render's free-tier worker slots open.

### Why the header is always visible

On the workspace page, the URL input stays in the header so users can
switch repos without going home first. This is the "chat with a repo"
metaphor working — the current repo is the "who," and switching means
starting a new conversation.

---

## What I'd do next

- **Streaming chat responses** — SSE from the backend, tokens rendered
  as they arrive. Backend is ready; just needs frontend plumbing.
- **Keyboard shortcuts** — `/` to focus the input, `esc` to close
  panels, `cmd+k` to open a repo picker.
- **A recently-visited list per browser** — client-side, so users can
  jump back to repos they've looked at without remembering the URL.
- **Better mobile chat** — the current layout is desktop-first;
  mobile works but the two-column grid stacks awkwardly.

---

## Trade-offs worth knowing

- **No auth** — anyone can visit any repo. That's the whole point.
- **Client-side chat state** — cleared on every navigation. See above
  for why this is deliberate.
- **Dark mode only** — no light theme. Focused design over flexibility.
- **Hard-coded suggested questions** — could be repo-tailored based on
  the overview; left as a follow-up.

---

## Built with

Next.js · React Flow · Zustand · Framer Motion · TailwindCSS · Vercel

Related: [Backend repo](https://github.com/juhijj50/repolens-backend)