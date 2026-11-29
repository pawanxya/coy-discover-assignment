# Coy Discover - deployment-ready MERN assignment

A mobile-first Discover experience with swipe gestures, private incoming likes, persisted decisions, and mutual matches. It deliberately never exposes whether a profile liked the demo user until the user likes them back.

## Stack

- Client: React 18 + Vite
- API: Node 20 + Express + Mongoose
- Database: MongoDB (local or Atlas)
- Deployment: Render as one full-stack service

## Local setup

Prerequisites: Node 20+, npm, and MongoDB Community Server running locally.

```powershell
copy .env.example .env
npm ci
npm run seed
npm run dev
```

Open `http://localhost:5173`. `npm run seed` inserts 30 demo profiles and resets only the demo user’s swipe/match records.

## Environment variables

Copy `.env.example` to `.env`. Never commit `.env`.

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Local URI or MongoDB Atlas connection string. |
| `PORT` | No | API port; defaults to `4000`. Hosting providers normally supply this. |
| `NODE_ENV` | Production | Set to `production` in deployed API services. |
| `CLIENT_ORIGIN` | Render | The full deployed app origin, e.g. `https://your-app.onrender.com`, without a trailing slash. |
| `ALLOW_SEED` | Only once in production | Temporarily set to `true` only while running the initial production seed. Remove it immediately afterward. |

## API

| Method | Route | Result |
| --- | --- | --- |
| GET | `/feed` (`/api/feed`) | Unswiped profiles only. Never exposes `likedCurrentUser`. |
| POST | `/swipe` (`/api/swipe`) | Body: `{ "profileId": "...", "action": "like" | "pass" }`; returns a match only when it is mutual. |
| GET | `/matches` (`/api/matches`) | Mutual matches only. |
| GET | `/api/health` | API and database readiness, for deployment health checks. |

The assignment assumes one signed-in demo user. `CURRENT_USER_ID` in `server/src/config.js` is the isolated seam to replace with session/JWT middleware in a multi-user product.

## Deploy to Render

The Render Blueprint builds React and lets Express serve `client/dist`, so frontend and API share one domain.

1. Push this repository to GitHub.
2. Create a MongoDB Atlas database and create a database user. In Atlas Network Access, allow your host (temporarily `0.0.0.0/0` is acceptable for an assignment; restrict it later).
3. On Render, create a Blueprint from `render.yaml` and connect this repository.
4. Set `MONGODB_URI` to the Atlas connection string and `CLIENT_ORIGIN` to the Render service URL in the Render dashboard. The Blueprint sets `NODE_ENV=production`.

5. Deploy. The build command is `npm ci && npm run build`; the start command is `npm run start`. Check `/api/health` for database readiness.
6. Seed once from a trusted terminal using the production connection string:

   ```powershell
   $env:MONGODB_URI="<your Atlas connection string>"
   $env:NODE_ENV="production"
   $env:ALLOW_SEED="true"
   npm run seed
   ```

   Remove `ALLOW_SEED` afterward. Do not make the seed command part of a deploy hook because it resets the demo user’s decisions.

## Production safeguards included

- Strict origin allow-list CORS, configurable with `CLIENT_ORIGIN`
- Secure HTTP headers, compatible CSP, disabled `X-Powered-By`
- Compression and a 200-request/15-minute API rate limit
- Body-size limits and consistent bad-request responses
- Database-aware health check and graceful MongoDB shutdown
- Unique database indexes prevent duplicate swipes/matches
- Seed data tagged separately and blocked in production unless explicitly approved

## Part A: Product suggestions

1. **Opt-in Discover feed:** Let people discover profiles through shared interests or college/city, while keeping likes private until they are mutual. Coy’s current flow relies on already knowing someone’s phone number or email, so a discovery feed could help people meet beyond their existing contacts without weakening its privacy promise.
2. **Invite progress tracker:** Show whether each invited friend has joined and completed the required step, and explain when a free slot is earned. The current reward asks three friends to join and add a crush; clearer progress would reduce confusion and encourage referrals.

## Part B: Discover app

The Home tab is intentionally blank. Discover shows one profile at a time; the Matches tab lists mutual matches only. Swipes are saved in MongoDB and previously swiped profiles do not return to the feed.
