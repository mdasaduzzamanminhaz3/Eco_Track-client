# EcoTrack — Frontend

EcoTrack is a smart waste-pickup and recycling platform. Users schedule waste
collections, get matched with verified local recyclers, track their CO₂
savings and earn Green Points; recyclers accept jobs, navigate to pickups and
record collections.

This repository is the **frontend** (React + Vite). The backend is a separate
Django REST API:
[mdasaduzzamanminhaz3/Eco_Track](https://github.com/mdasaduzzamanminhaz3/Eco_Track).

## Tech stack

- React 19 + Vite
- Tailwind CSS v4 (white + emerald design system, light/dark mode)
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

## Design

White surfaces with an emerald-green identity in light mode; deep
green-charcoal surfaces in dark mode. The theme follows the system preference
on first visit, can be toggled anywhere (landing, auth, dashboard), and is
persisted in `localStorage`. Layouts are mobile-first: the dashboard sidebar
becomes a drawer on small screens and chat switches to a single-pane flow.

## Features wired to the backend

- Real landing-page impact stats (`/stats/`), recycling hubs on the map
  (`/hubs/`) and newsletter subscribe (`/newsletter/`)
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
