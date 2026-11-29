# Coy Discover - deployment-ready MERN assignment

A mobile-first Discover experience with swipe gestures, private incoming likes, persisted decisions, and mutual matches. It deliberately never exposes whether a profile liked the demo user until the user likes them back.

## Stack

- Client: React 18 + Vite
- API: Node 20 + Express + Mongoose
- Database: MongoDB (local or Atlas)
- Deployment: Render/Railway as one full-stack service, or Vercel/Netlify static client plus a Render/Railway API

## Local setup

Prerequisites: Node 20+, npm, and MongoDB Community Server running locally.

```powershell
copy .env.example .env
npm ci
npm run seed
npm run dev
```

Open `http://localhost:5173`. `npm run seed` inserts 30 demo profiles and resets only the demo user’s swipe/match records. The UI-only preview remains available at `http://localhost:5173/?preview=1` when the API is not running.

## Environment variables

Copy `.env.example` to `.env`. Never commit `.env`.

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Local URI or MongoDB Atlas connection string. |
| `PORT` | No | API port; defaults to `4000`. Hosting providers normally supply this. |
| `NODE_ENV` | Production | Set to `production` in deployed API services. |
| `CLIENT_ORIGIN` | If client/API are separate | Comma-separated frontend origins, e.g. `https://app.example.com`. Use the full `https://` URL without a trailing slash. |
| `VITE_API_URL` | If client/API are separate | Full API base URL ending in `/api`, e.g. `https://api.example.com/api`. It is baked in at frontend build time. |
| `ALLOW_SEED` | Only once in production | Temporarily set to `true` only while running the initial production seed. Remove it immediately afterward. |

## API

| Method | Route | Result |
| --- | --- | --- |
| GET | `/feed` (`/api/feed`) | Unswiped profiles only. Never exposes `likedCurrentUser`. |
| POST | `/swipe` (`/api/swipe`) | Body: `{ "profileId": "...", "action": "like" | "pass" }`; returns a match only when it is mutual. |
| GET | `/matches` (`/api/matches`) | Mutual matches only. |
| GET | `/api/health` | API and database readiness, for deployment health checks. |

The assignment assumes one signed-in demo user. `CURRENT_USER_ID` in `server/src/config.js` is the isolated seam to replace with session/JWT middleware in a multi-user product.

## Deploy as one service (recommended): Render or Railway

This configuration builds React and lets Express serve `client/dist`, so frontend and API share one domain.

1. Push this repository to GitHub.
2. Create a MongoDB Atlas database and create a database user. In Atlas Network Access, allow your host (temporarily `0.0.0.0/0` is acceptable for an assignment; restrict it later).
3. On Render, create a Blueprint from `render.yaml`, or on Railway deploy the repository (it reads `railway.json` / `Dockerfile`).
4. Add these environment variables in the provider dashboard:

   ```text
   MONGODB_URI=<your Atlas connection string>
   NODE_ENV=production
   CLIENT_ORIGIN=https://<your deployed domain>
   ```

5. Deploy. The build command is `npm ci && npm run build`; start command is `npm run start`. The health endpoint is `/api/health`.
6. Seed once from a trusted terminal using the production connection string:

   ```powershell
   $env:MONGODB_URI="<your Atlas connection string>"
   $env:NODE_ENV="production"
   $env:ALLOW_SEED="true"
   npm run seed
   ```

   Remove `ALLOW_SEED` afterward. Do not make the seed command part of a deploy hook because it resets the demo user’s decisions.

## Deploy split frontend/API: Vercel or Netlify + Render/Railway

1. Deploy `server` through Render/Railway using the steps above. Set `CLIENT_ORIGIN` to the final Vercel/Netlify URL.
2. In Vercel or Netlify, choose **`client` as the root/base directory**.
3. Set `VITE_API_URL=https://<your-api-domain>/api` in the frontend provider’s build environment.
4. Deploy the client. `client/vercel.json` and `client/netlify.toml` handle the SPA fallback route.

## Production safeguards included

- Strict origin allow-list CORS, configurable with `CLIENT_ORIGIN`
- Secure HTTP headers, compatible CSP, disabled `X-Powered-By`
- Compression and a 200-request/15-minute API rate limit
- Body-size limits and consistent bad-request responses
- Database-aware health check and graceful MongoDB shutdown
- Unique database indexes prevent duplicate swipes/matches
- Seed data tagged separately and blocked in production unless explicitly approved
- Dockerfile, Render blueprint, Railway config, and static-host route fallbacks

## Product suggestions

1. **Shared-context prompts**: Optional prompts with one-tap reply suggestions give matches a simple, private way to start a conversation.
2. **Privacy controls and block/report**: Visibility, location/college filters, blocking, and reporting make Coy’s mutual-only promise safer and more trustworthy.
