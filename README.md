# NEPSE Bazaar — Frontend

Web app for practising NEPSE (Nepal Stock Exchange) trading with virtual money.

> **For education only.** No real money is traded, and nothing here is financial advice.

## Features

- **Dashboard:** account and activity overview
- **Markets:** stock search, company details, line and candlestick charts with EMA and volume
- **Trading:** buy and sell orders, order management
- **Portfolio:** holdings, wallet, watchlist, analytics and reports
- **Predictions:** next-day UP/DOWN estimate with a searchable stock selector
- **Announcements:** market news and notices
- **Responsive layout:** sidebar on desktop, bottom navigation on mobile

## Tech stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · TanStack Query · Zustand · Radix UI · Lightweight Charts · React Hook Form · Zod

## Getting started

**Requirements:** Node.js 20.9 or later, and the backend running.

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Check code with ESLint |
| `npm run typecheck` | Check TypeScript types |

## Project structure

```text
frontend/
├── public/            # brand images and stock logos
└── src/
    ├── app/           # pages and layouts
    ├── components/    # UI and feature components
    ├── hooks/         # shared React hooks
    ├── lib/           # API client and formatters
    ├── stores/        # authentication state
    └── types/         # shared TypeScript types
```

## Authentication

The app signs in with JWT tokens from the backend. An expired access token is refreshed automatically, and dashboard pages redirect signed-out users to the login page.

## Theme

Colours and fonts are defined in `src/app/globals.css`. The interface uses a light theme with green accents, Inter for text and Roboto Mono for figures.

## Deployment (Vercel)

1. Import the repository into Vercel.
2. Set `NEXT_PUBLIC_API_BASE_URL` to the deployed backend URL.
3. Deploy, then add the frontend URL to the backend's `CORS_ALLOWED_ORIGINS`.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Cannot reach the server" | Check that the backend is running and the API URL is correct |
| `EPERM` rename error on Windows | Stop the dev server, delete `.next` and start again |
| `.env.local` change has no effect | Restart the development server |
