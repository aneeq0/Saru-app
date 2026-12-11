# Deploy web admin on Vercel

Root directory for this service: **`web/`**.

## 1. Create the project

1. Import the GitHub repo into Vercel.
2. Set **Root Directory** to `web`.
3. Framework preset: Vite (also configured in [`web/vercel.json`](../../web/vercel.json)).
4. Build: `pnpm build` → output `dist`.

## 2. API routing (important)

[`web/vercel.json`](../../web/vercel.json) proxies `/api/*` to the Railway API so the SPA can keep using same-origin `/api` (cookies work without cross-site setup).

If your Railway host is not `saru-app-production.up.railway.app`, update the rewrite destination in `vercel.json`.

## 3. Environment variables

Use [`web/.env.production.example`](../../web/.env.production.example) as the template.

| Variable | Example | Required |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` (default) **or** `https://your-api.up.railway.app/api` | Recommended |
| `VITE_SOCKET_URL` | `https://your-api.up.railway.app` | Recommended |
| `VITE_ENABLE_MOCK_API` | `false` | Yes |
| `VITE_APP_NAME` | `Saru International` | Optional |
| `VITE_APP_ENV` | `production` | Optional |

Prefer leaving `VITE_API_BASE_URL` as `/api` so login goes through the Vercel → Railway rewrite (same-site cookies). If you point it at Railway directly, you must also configure Railway CORS/cookies (below).

Vite bakes `VITE_*` into the client bundle at **build** time. Change them → redeploy.

## 4. CORS / cookies on Railway

When using the `/api` rewrite, the browser talks only to Vercel — same-site cookies are enough. Still set Railway `WEB_ORIGIN` for Socket.IO / any direct Railway calls:

```env
WEB_ORIGIN=https://saru-app.vercel.app
SESSION_COOKIE_SECURE=true
SESSION_COOKIE_SAMESITE=lax
```

If the SPA calls Railway **directly** (absolute `VITE_API_BASE_URL`), use `SESSION_COOKIE_SAMESITE=none` instead.

Then redeploy the API.

## 5. SPA routing

`vercel.json` rewrites unknown non-API paths to `index.html` so React Router deep links work.

## 6. Verify

1. Open the Vercel URL → login with a seeded demo or real user.
2. Browser Network tab: `/api/auth/login` returns JSON (proxied to Railway), not 405/HTML.
3. Session cookie is set on the Vercel host.
4. Socket.IO connects to Railway `/socket.io` namespace `/realtime` when `VITE_SOCKET_URL` is set.

## Preview deployments

For each preview URL you care about, either:

- Add it to Railway `WEB_ORIGIN` (comma-separated), or
- Use a single production Railway + production Vercel until auth is stable.
