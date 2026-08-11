# Dashboard — Extensible Service Aggregator

A service-aggregation dashboard: users connect third-party accounts (GitHub, Google,
Trello, Weather) and compose a personal board of widgets. Built by a team of three over
November 2025 as part of the Epitech Coding Academy programme.

The design goal was extensibility. Adding a new provider means writing one service on the
backend and one component on the frontend — the dashboard itself never changes, because
widgets are resolved at runtime through a registry rather than wired in by hand.

## Stack

**Backend** — NestJS, Prisma, PostgreSQL, Passport (Google / GitHub / Microsoft OAuth strategies)
**Frontend** — React, Vite
**Infrastructure** — Docker, Docker Compose

## Architecture

```
dashboard/
├── server/                  NestJS API
│   ├── src/auth/            OAuth strategies, JWT session handling
│   ├── src/service/         Provider registry — one module per integration
│   ├── src/widgets/         Widget definitions and per-user board state
│   ├── src/{github,google-search,trello,weather,zenquotes}/
│   └── prisma/              Schema + seed
└── client/                  React + Vite
    └── src/components/widgets/
        ├── widgetRegistry.js    Maps a widget type to its component
        ├── WidgetRenderer.jsx   Resolves and renders from the registry
        └── WidgetCard.jsx       Shared shell: layout, refresh, remove
```

`widgetRegistry.js` is the extension point. A new widget is one entry in the map plus one
component; `WidgetRenderer` picks it up without any change to the board.

## Running it

Full run and Docker instructions are in [`dashboard/README.md`](dashboard/README.md).

```bash
cd dashboard
cp client/.env.example client/.env     # fill in your own OAuth client IDs
docker compose up --build
```

Frontend on `http://localhost:5173`, backend on `http://localhost:8080`.

## Note on this repository

This is a mirror of a coursework repository that lives in a private Epitech organisation,
republished here with the full commit history and with the agreement of all three
contributors. No credentials are present: `server/.env` was never committed, and
`client/.env.example` contains only localhost URLs and placeholder client IDs.
