# FoodConnect

![React](https://img.shields.io/badge/React-17425B?style=flat) ![Express](https://img.shields.io/badge/Express-16685F?style=flat) ![MongoDB](https://img.shields.io/badge/MongoDB-474779?style=flat) ![Bun](https://img.shields.io/badge/Bun-774654?style=flat)

A food donation prototype with a location search and separate cooked and raw listings.

![FoodConnect preview](docs/preview.jpg)

## Getting started

Use Bun 1.5 and Node.js 22.12 or newer.

Set `DB_CONNECTION_URL` in `backend/.env` to a local MongoDB URI. The API uses port 8000. The web app runs at http://localhost:5173. Set `VITE_URL_DEVELOPMENT` or `VITE_URL_PRODUCTION` to override the API base URL, including the trailing `/api/`. The donation endpoint accepts an image up to 5 MiB.

```sh
bun install --frozen-lockfile
bun run setup
bun run dev
```

Run `bun run build` to create a production build.
