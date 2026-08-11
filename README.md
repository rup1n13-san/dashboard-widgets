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

## Team

Built by three people on a pull-request workflow — 77 commits, 15 feature branches, 18 PRs.

- **Carmel Houessou** ([@Carmelle-h](https://github.com/Carmelle-h))
- **Nervely Jean-Charles** ([@charly-cyber](https://github.com/charly-cyber))
- **Rupinie ADJOHOU** ([@rup1n13-san](https://github.com/rup1n13-san))

The git history is intact and is the accurate record of who did what — it is a better
source than this section.

### What I worked on (Rupinie)

Project initialization on both sides, the authentication layer (OAuth strategies and JWT
session handling), the service and widget layer, and the widget registry / renderer
extensibility design. I built the Google Search and ZenQuotes integrations, and worked on
the GitHub integration and the Prisma schema and seed alongside Carmel. Carmel built the
weather service and much of the GitHub widget work; Nervely built the Trello service and
the Docker Compose setup. Carmel and I both reviewed and merged the team's pull requests.

## Note on this repository

This is a mirror of a coursework repository that lives in a private Epitech organisation,
republished here with the full commit history and with the agreement of all three
contributors. No credentials are present: `server/.env` was never committed, and
`client/.env.example` contains only localhost URLs and placeholder client IDs.
