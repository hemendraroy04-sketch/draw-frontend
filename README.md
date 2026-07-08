# Draw — Multiplayer Drawing Game (Frontend)

React + TypeScript frontend for the Draw multiplayer drawing game.

## Tech Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4
- Zustand, Socket.IO Client, React Router
- Framer Motion, Lucide React

## Setup

```bash
cd draw-frontend
npm install
npm run dev
```

## Environment

Copy `.env.example` to `.env`:

```
VITE_SOCKET_URL={backend link goes here}
```

## Deploy to Vercel

1. Push this folder to a GitHub repo
2. Import project in Vercel
3. Set environment variable
4. Deploy (uses `vercel.json` SPA rewrite)

## Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run preview` — preview production build
