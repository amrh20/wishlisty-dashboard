# Wish Listy — Admin Dashboard

React admin UI for the Wish Listy backend. Calls the **remote API on Render** (not a local backend).

## Setup

```bash
npm install
cp .env.example .env   # already points at Render by default
npm run dev            # http://localhost:5173
```

## Environment

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base URL (default: `https://wish-listy-backend.onrender.com/api`) |
| `VITE_BASE_PATH` | Router/asset base (default `/` for Vercel; use `/admin/` only if served from the API host) |

## Login

There is no built-in admin account. Promote a user on the **production** database:

```bash
# from wish-listy-backend repo, with production MONGODB_URI:
npm run promote:admin -- your@email.com
```

Then sign in with that email/phone and password. Only `role === 'admin'` accounts are accepted.

## Deploy on Vercel

1. Import this repo in Vercel.
2. Add environment variable:
   - `VITE_API_URL` = `https://wish-listy-backend.onrender.com/api`
3. Deploy (build: `npm run build`, output: `dist`).

`vercel.json` includes SPA rewrites so client-side routes work.

## CORS (Render backend)

The dashboard runs on a **different origin** than the API. On Render, set `ALLOWED_ORIGINS` to include every dashboard URL, for example:

```env
ALLOWED_ORIGINS=https://wishlisty.app,https://app.wishlisty.app,http://localhost:5173,https://your-dashboard.vercel.app
```

Without `http://localhost:5173`, local dev login will fail with a CORS error. Without your Vercel URL, production login will fail the same way.
