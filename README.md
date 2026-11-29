# Coy Discover

A mobile-first profile discovery prototype built for the Coy SDE Intern assignment. It pairs a swipe-based React interface with an Express API and MongoDB persistence. The app assumes one logged-in demo user, as allowed by the brief.

## At a glance

| Area | Choice |
| --- | --- |
| Client | React 18, Vite |
| API | Node.js 20+, Express |
| Database | MongoDB with Mongoose |
| Hosting | Render blueprint; Express serves the built client |
| Demo data | 30 fictional, seeded profiles |

## Part A — Product recommendations

After going through phone OTP sign-in, adding a crush, email verification, sharing an invite link, and viewing the extra-slots screen, I would prioritize:

1. **Show invite and extra-slot progress.** Explain the eligibility requirements before a user shares an invite, then show progress such as `2 of 3 eligible invites complete`. The reward depends on several steps, so a clear checklist would help users understand what remains and when a slot is earned. Keep the tracker limited to referral progress; never reveal an invitee's crushes or private likes.
2. **Offer a gentle first step after a mutual match.** Give both people the option to use a conversation starter based on interests they chose to share. A mutual match creates an opportunity to connect, but starting the conversation can feel awkward; a prompt helps turn that moment into an easy next step without exposing unmatched likes.

## Part B — Discover experience

### What a reviewer can try

- Browse one profile at a time, with drag-to-swipe on touch screens and Like/Pass buttons.
- Pass on a profile, refresh the page, and confirm it does not return.
- Like profiles and see a match screen only when interest is mutual.
- Open Matches and see mutual matches only.
- Visit Home; it is intentionally blank to match the assignment brief.

The seed data includes profiles that have already liked the demo user. To demonstrate a match, like a profile whose `likedCurrentUser` value is `true` in [`server/src/seed.js`](server/src/seed.js). That value is used by the server only and is never returned in a feed response.

### Architecture

```text
React + Vite
     │  /api requests
     ▼
Express routes ── Mongoose models ── MongoDB
     │
     └── serves client/dist in production
```

### How a swipe works

1. The client loads the feed and saved matches from the API.
2. [`GET /api/feed`](server/src/routes/discover.js) excludes profiles with an existing swipe for the demo user.
3. When the user chooses Like or Pass, [`POST /api/swipe`](server/src/routes/discover.js) validates and saves that decision.
4. A Like creates a match only when the profile has already liked the demo user. The API returns match details only at that point.
5. The client advances the card. On a later page load, it fetches the persisted feed and matches again.

### Privacy and data integrity

- Feed responses use an explicit public-profile shape; internal `likedCurrentUser` data is not serialized.
- Incoming likes are not exposed by the feed or Matches API unless the demo user likes back.
- Compound unique indexes prevent duplicate swipes and duplicate matches for a user/profile pair.
- Invalid IDs, invalid actions, and repeated swipes receive explicit API errors.

The main data models are [`Profile`](server/src/models/Profile.js), [`Swipe`](server/src/models/Swipe.js), and [`Match`](server/src/models/Match.js). The assignment's single-user assumption is isolated as `CURRENT_USER_ID` in [`server/src/config.js`](server/src/config.js); a multi-user product would derive the user ID from authenticated request context instead.

## Project structure

```text
client/
  src/
    components/
      MatchModal.jsx       # Feedback shown after a mutual match
      MatchesView.jsx      # Mutual-match list and empty state
      ProfileCard.jsx      # Profile UI and pointer-based swipe gesture
    api.js                 # Client API requests
    App.jsx                # Tabs, data loading, and swipe flow
    main.jsx               # React entry point
    styles.css             # Responsive styling
server/
  src/
    models/                # Mongoose schemas and indexes
    routes/discover.js     # Feed, swipe, and match endpoints
    config.js              # Environment and demo-user configuration
    index.js               # Express setup and production static serving
    seed.js                # Fictional profiles and demo reset
render.yaml                # Render service configuration
```

## Run locally

### Requirements

- Node.js 20 or newer
- npm
- MongoDB Community Server running locally, or a MongoDB Atlas URI

### Start the app

From the repository root in PowerShell:

```powershell
copy .env.example .env
npm ci
npm run seed
npm run dev
```

Open `http://localhost:5173`. Vite serves the client and proxies `/api` requests to Express on port `4000`.

> **Resetting the demo:** `npm run seed` recreates seeded profiles and clears the demo user's swipes and matches. Run it when you want a clean demo; it will reset those decisions.

## API contract

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/feed` | Unswiped public profiles for the demo user |
| `POST` | `/api/swipe` | Save a Like or Pass and return a match if mutual |
| `GET` | `/api/matches` | List mutual matches only |
| `GET` | `/api/health` | Report API and MongoDB readiness |

The assignment routes are also available without the `/api` prefix: `/feed`, `/swipe`, and `/matches`.

Example `POST /api/swipe` body:

```json
{
  "profileId": "MongoDB profile ID",
  "action": "like"
}
```

`action` must be `like` or `pass`. A successful swipe returns `{ "match": null }` when there is no mutual match, or match details when there is one.

## Environment variables

Copy [`.env.example`](.env.example) to `.env` for local development. Keep `.env` and production credentials out of Git.

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Local MongoDB URI or MongoDB Atlas connection string |
| `PORT` | No | API port; defaults to `4000`. Render provides this in production. |
| `CLIENT_ORIGIN` | Production | Allowed browser origin, such as `https://your-app.onrender.com` |
| `NODE_ENV` | Production | Set to `production` on the hosted service |
| `ALLOW_SEED` | First production seed only | Temporarily set to `true` to allow a production seed; remove afterward |

## Deploy to Render

The [`render.yaml`](render.yaml) blueprint builds the React client and runs Express as a single web service. Express serves `client/dist`, so the app and API share one origin.

1. Create a MongoDB Atlas database and database user.
2. In Render, create a Blueprint from this repository.
3. Set `MONGODB_URI` to the Atlas connection string and `CLIENT_ORIGIN` to the deployed Render URL. The blueprint sets `NODE_ENV=production`; Render supplies `PORT`.
4. Deploy and check `https://your-app.onrender.com/api/health`.
5. Seed the demo profiles once from a trusted terminal:

   ```powershell
   $env:MONGODB_URI="<your Atlas connection string>"
   $env:NODE_ENV="production"
   $env:ALLOW_SEED="true"
   npm run seed
   ```

   Remove `ALLOW_SEED` afterward. Do not run the seed command as a deploy hook: it resets demo swipes and matches.

## Validation

Run the repository check from the root:

```powershell
npm run check
```

It builds the client and syntax-checks the server files. The repository does not currently include an automated API integration-test suite.

## Scope and next steps

- **Authentication:** intentionally omitted because the assignment assumes one logged-in user.
- **Profiles:** fictional demo data with placeholder photo URLs.
- **Before a multi-user launch:** add authentication, per-user profile/privacy controls, and automated API integration tests.
