# Coy Discover

A mobile-first swipe discovery app built as the Part B companion to the Coy SDE Intern assignment. It uses a single demo user, seeded mock profiles, and a small Express API backed by MongoDB.

## What I would add to Coy (Part A)

After going through phone OTP sign-in, adding a crush, email verification, sharing an invite link, and viewing the extra-slots screen, I would prioritize:

1. **A clear invite and slot progress tracker.** Show the reward requirements before someone shares a link, then show progress such as `2 of 3 invites complete`. Keep the progress limited to referral steps; never expose anyone's crushes or private likes. The current flow has several steps before a slot is earned, so a simple progress view would make the reward easier to understand and reduce uncertainty about what to do next.
2. **A thoughtful first step after a mutual match.** Offer optional conversation starters based on profile interests, or a low-pressure prompt both people can respond to. Adding a crush and getting a match creates the connection, but a gentle next step helps people turn that reveal into a real conversation without exposing unmatched likes.

## Part B: Discover

### Features

- 30 seeded profiles with a photo, bio, location, and interests.
- One profile at a time, with drag gestures and Like/Pass buttons.
- Swipe decisions persist in MongoDB; swiped profiles are removed from the feed.
- A match is created only when the demo user likes a profile that has already liked them.
- The Matches tab only returns mutual matches. Incoming likes are never included in the feed response.
- Home is intentionally blank, as requested in the assignment.
- Responsive layout, image fallback, loading/error states, and an empty-feed state.

### How the app works

```text
React + Vite client
       │ same-origin /api requests
       ▼
Express API ── Mongoose ── MongoDB
```

1. On load, the client requests the feed and saved matches.
2. The API builds the feed by excluding profile IDs already present in the demo user's swipe records. It returns a public profile shape and omits the internal `likedCurrentUser` field.
3. A Like or Pass is written to the `Swipe` collection. A like creates a `Match` only if that profile's internal seed flag indicates mutual interest.
4. The client removes the swiped card from the current deck and shows match feedback if the API reports a mutual match. On later page loads, it fetches the updated feed and saved matches from MongoDB.

`server/src/config.js` defines `CURRENT_USER_ID` as the assignment's single-user seam. A real multi-user product would replace it with an authenticated user from session or token middleware.

## Project layout

```text
client/
  src/
    components/
      MatchModal.jsx       # New mutual-match feedback
      MatchesView.jsx      # Mutual matches list and empty state
      ProfileCard.jsx      # Profile display and pointer-based swipe gesture
    api.js                 # Browser requests to the backend
    App.jsx                # Tabs, screen state, and swipe flow
    main.jsx               # React entry point
    styles.css             # Responsive app styles
server/
  src/
    models/                # Profile, Swipe, and Match schemas/indexes
    routes/discover.js     # Feed, swipe, and matches endpoints
    config.js              # Environment and demo-user configuration
    index.js               # Express middleware, API, and production static serving
    seed.js                # 30 mock profiles and demo-data reset
render.yaml                # Single-service Render deployment
```

## Run locally

Prerequisites: Node.js 20+, npm, and MongoDB running locally.

```powershell
copy .env.example .env
npm ci
npm run seed
npm run dev
```

Open `http://localhost:5173`. Vite serves the client and proxies `/api` requests to Express on port `4000`.

> **Demo reset:** `npm run seed` replaces seeded profiles and clears the demo user's swipes and matches. Use it when you want to restart the demo; don't run it against data you want to keep.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/feed` | Return profiles the demo user has not swiped on. |
| `POST` | `/api/swipe` | Save a Like or Pass; return a match only when interest is mutual. |
| `GET` | `/api/matches` | Return the demo user's mutual matches. |
| `GET` | `/api/health` | Report API and MongoDB readiness for deployment checks. |

`/feed`, `/swipe`, and `/matches` are also available without the `/api` prefix for the assignment endpoints.

Example request:

```json
{
  "profileId": "MongoDB profile ID",
  "action": "like"
}
```

The action must be `like` or `pass`. Repeated swipes are rejected, and unique database indexes protect against duplicate decisions or matches.

## Environment variables

Copy `.env.example` to `.env` for local work. Never commit `.env` or paste production credentials into GitHub.

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Local MongoDB URI or MongoDB Atlas connection string. |
| `PORT` | No | API port; defaults to `4000`. Render provides this automatically. |
| `CLIENT_ORIGIN` | For deployment | Allowed browser origin, e.g. `https://your-app.onrender.com`. |
| `NODE_ENV` | For deployment | Set to `production` on the hosted service. |
| `ALLOW_SEED` | First production seed only | Temporarily set to `true` when running the seed command in production; remove it afterward. |

## Deploy to Render

The Render Blueprint builds the React app and serves its static files from Express, so the client and API use one service and domain.

1. Push this repository to GitHub and create a MongoDB Atlas database/user.
2. Create a Render Blueprint from `render.yaml` and connect the repository.
3. Set `MONGODB_URI` and `CLIENT_ORIGIN` in the Render dashboard. The Blueprint sets `NODE_ENV=production`; Render supplies `PORT`.
4. Deploy and verify `https://your-app.onrender.com/api/health`.
5. Seed the demo profiles once from a trusted terminal using the production MongoDB URI:

   ```powershell
   $env:MONGODB_URI="<your Atlas connection string>"
   $env:NODE_ENV="production"
   $env:ALLOW_SEED="true"
   npm run seed
   ```

   Remove `ALLOW_SEED` from the terminal and Render environment afterward. The seed command resets demo swipes and matches, so do not configure it as a deploy hook.

## Checks

```powershell
npm run check
```

This builds the client and syntax-checks the server files.

## Scope and next steps

- Authentication is intentionally omitted: the assignment assumes one logged-in user. `CURRENT_USER_ID` isolates that assumption for a future auth integration.
- Profiles are mock data and photo URLs use a placeholder-image service.
- Production deployment requires a reachable MongoDB Atlas instance and the environment variables above.
- Before turning this demo into a real multi-user product, add authentication, per-user profile/privacy controls, and automated API integration tests.
