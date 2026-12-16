# Sylvester Stallion — booking site

One Next.js app. Dashboard, one-on-one bookings, meet &amp; greet reservations,
private chat threads, and giveaways. Deploys to Vercel as-is.

## What's in it

| Route | What it does |
|---|---|
| `/` | Dashboard — banner, tier cards, next stops, live draws |
| `/booking` | Tier picker + slot request, server-side clash check |
| `/meet-greet` | City/date reservation, 40-seat cap per stop |
| `/chat` | Private thread, polls every 8s, thread id kept in `localStorage` |
| `/giveaways` | Public draws, one entry per email, winner drawn at close |
| `/admin` | Desk: load bookings/reservations, create a draw (`noindex`) |

| Endpoint | Method | Auth |
|---|---|---|
| `/api/bookings` | `POST` create, `GET` list | `GET` needs `x-admin-key` |
| `/api/meet-greet` | `POST` create, `GET` list | `GET` needs `x-admin-key` |
| `/api/chat` | `POST` open thread, `GET` messages, `PUT` message | `PUT` as Sylvester needs the key |
| `/api/giveaways` | `GET` public list, `POST` create | `POST` needs the key |
| `/api/giveaways/:id/enter` | `POST` enter | public |
| `/api/giveaways/:id/draw` | `POST` draw winner | needs the key |

## Run it

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open http://localhost:3000.

```bash
npm run build
npm run start
```

## Deploy to Vercel

```bash
npm i -g vercel
vercel            # preview
vercel --prod     # production
```

Or push to GitHub and import the repo in the Vercel dashboard. Framework is
detected as Next.js; `vercel.json` pins the build command and region.

Set these in **Project → Settings → Environment Variables**:

| Name | Value |
|---|---|
| `ADMIN_KEY` | long random string — gates every write endpoint |
| `KV_REST_API_URL` | optional, Upstash Redis REST URL |
| `KV_REST_API_TOKEN` | optional, Upstash Redis REST token |

## Storage — read this before launch

Without the two `KV_*` vars the site runs on an **in-memory store**. It works
for a preview and for local dev, and loses every booking on a cold start or
redeploy. Vercel's filesystem is read-only, so a JSON file will not persist.

For real traffic: create a free Upstash Redis database, copy the REST URL and
token into the Vercel env, redeploy. `lib/store.ts` switches backend on the
presence of those vars — no code change.

Read-modify-write on a list is not atomic across concurrent lambdas. Fine at
one-man-booking volume; move to a Lua script or Postgres if it grows.

## The banner

`public/banner.svg` is a hand-authored placeholder — abstract silhouette, no
likeness. Swap the file and keep the name, or point `components/Banner.tsx` at
your own image:

```tsx
<img src="/banner.jpg" alt="Sylvester Stallion" width={1600} height={520} />
```

Any 1600×520 asset drops in without touching layout.

## Admin key usage

```bash
curl -H "x-admin-key: $ADMIN_KEY" https://your-site.vercel.app/api/bookings
```

```bash
curl -X POST https://your-site.vercel.app/api/giveaways \
  -H "x-admin-key: $ADMIN_KEY" -H "Content-Type: application/json" \
  -d '{"title":"Signed poster drop","prize":"One signed 24x36 poster","closesAt":"2026-01-01T00:00:00Z"}'
```

## Files

```
app/            routes, API handlers, layout, metadata
components/     Nav, Footer, Banner, forms, chat, giveaways, admin
lib/            types, store adapter, validation, site constants
public/         banner.svg, favicon.svg
```

## Notes

- All times are EST and stored as `YYYY-MM-DD` + `HH:MM` for bookings, ISO for draws.
- Booking clash check and meet &amp; greet seat cap are enforced on the server, not just the form.
- The chat `PUT` accepts a fan message without a key; a valid key posts as Sylvester.
- No payments wired. Tiers show prices; the desk confirms and invoices.
