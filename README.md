# EcoTrack — Frontend

EcoTrack is a waste-pickup service for Dhaka. Households schedule a pickup,
a verified recycler collects and weighs it at the door, and points are paid
per kilogram (500 points = one voucher). Recyclers accept jobs on a route and
record the actual collected weight.

This repository is the **frontend** (React + Vite). The backend is a separate
Django REST API:
[mdasaduzzamanminhaz3/Eco_Track](https://github.com/mdasaduzzamanminhaz3/Eco_Track).

## Tech stack

- React 19 + Vite
- Tailwind CSS v4 (v2 design system below, light/dark mode)
- React Router 7 (route-level code splitting)
- Framer Motion (subtle page/element transitions)
- Axios (API client with JWT auth + automatic token refresh)
- React Leaflet + Leaflet Routing Machine (maps & pickup routes)
- React Hook Form (auth forms)

## Getting started

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` and talks to the production API by
default.

## Environment variables

Copy `.env.example` to `.env.local` to override:

| Variable            | Description                                              |
| ------------------- | -------------------------------------------------------- |
| `VITE_API_BASE_URL` | Backend API base URL, including `/api/v1`.               |
| `VITE_WS_BASE_URL`  | Optional WebSocket base for chat (derived if unset).     |

For a local backend, use e.g. `VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1`.

## Scripts

| Command           | Description                    |
| ----------------- | ------------------------------ |
| `npm run dev`     | Start the dev server           |
| `npm run build`   | Production build into `dist/`  |
| `npm run preview` | Preview the production build   |
| `npm run lint`    | Run ESLint                     |

## Project structure

```
src/
  components/   Shared UI (icons, logo, theme toggle, charts, overview cards)
  context/      Auth + theme providers
  hooks/        useAuth, useAuthContext, useTheme
  pages/        Landing, auth pages, Dashboard + dashboard sub-pages
  routes/       Route definitions + ProtectedRoute
  services/     Axios clients + API/WS URL config
```

## Design (v2)

The reference class is a civic service / dispatch board, not a SaaS template:
warm paper (`#F6F3EC`), ink (`#1C2420`), deep pine (`#1E4D3B`) and signal
orange (`#E4572E`); dark mode is warm charcoal with the same orange. Flat
surfaces, 1px hairline borders, small radii, no gradients or glass. Type is
Archivo for headings, Inter for body, IBM Plex Mono for numbers and labels;
data is presented as ledgers/tables. There are no stock photos — visuals are
crafted SVG (route diagram, category line icons, logo) plus the real map and
charts. The logo is an ink tile carrying a pickup route that loops into an
"e", with an orange doorstep stop.

Every data surface renders a layout-shaped loading skeleton (no spinners, no
placeholder numbers). The theme follows the system preference on first visit,
can be toggled anywhere, and persists in `localStorage`. Layouts are
mobile-first: the dashboard uses a dark ink rail on desktop and a bottom tab
bar plus drawer on small screens; chat is single-pane on mobile.

## Features wired to the backend

- Landing page is fully API-driven: service numbers (`/stats/`), categories
  with points rates (`/waste-categories/`, public), hubs (`/hubs/`),
  leaderboard preview and newsletter subscribe (`/newsletter/`)
- Pickup cancel, Green Points redemption (500 pts per voucher), achievement
  badges from real wallet/pickup data
- Recycler accounts show an "approval pending" state until an admin approves
  them; exact pickup locations are shared only after a job is accepted
- Chat WebSocket authenticates with the JWT access token

CI (`.github/workflows/frontend.yml`) runs lint + build on every push and
pull request.

## Deployment

Deployed on Vercel (`vercel.json` rewrites all routes to `index.html` for SPA
routing). Set `VITE_API_BASE_URL` in the Vercel project settings if the API
URL changes.
