# Sylvester Stallion — booking site

One Next.js app. Dashboard, one-on-one bookings, meet &amp; greet reservations,
private chat threads, giveaways, a full admin desk, and a PWA mobile shell.
Deploys to Vercel as-is.

## Routes

| Route | What it does |
|---|---|
| `/` | Dashboard — banner, announcement, hero, tier cards, stops, draws, contact form |
| `/booking` | Tier picker + slot request (tiers/slots come from admin content) |
| `/meet-greet` | City/date reservation, seat cap from admin content |
| `/chat` | Private thread, polls every 8s, thread id in `localStorage` |
| `/giveaways` | Public draws with prize images, one entry per email |
| `/admin` | The desk — cookie login, everything below |
| `/offline` | PWA offline fallback |

## Language switch (EN / ES)

The **EN / ES** toggle sits in the top nav (desktop and mobile). Picking a
language writes a 1-year `ss_locale` cookie (`path=/`, `SameSite=Lax`), then
calls `router.refresh()` so the server re-renders the page in place without
losing form state. A cold browser defaults to English, and `<html lang>` follows
the choice.

- `lib/i18n.ts` — `en` / `es` dictionaries covering nav, dashboard labels and
  CTAs, booking, meet & greet, chat, giveaways, contact, footer, 404, offline,
  and error screens.
- `lib/locale.ts` — server reader (`getLocale`, `getDict`) for App Router pages.
- `components/LocaleToggle.tsx` — the toggle; also follows cookie changes made
  in another tab when the window regains focus.
- Dates (`formatDate`, `formatWhen`) and giveaway timestamps render in the
  active locale.

Content edited in **Admin → Site Content** (hero lines, tiers, cities, brand,
announcement) and admin-created giveaways/gifts are stored once and shown as
entered in both languages. The admin desk UI itself stays in English.

## Admin desk (`/admin`)

Built-in credential ships in `lib/auth.ts` as a PBKDF2-SHA256 digest only — the
password is not in the repo. Override with `ADMIN_USER` / `ADMIN_PASSWORD` env.
Sessions are random 32-byte tokens in the store, 12h TTL, httpOnly cookie.

Tabs:

- **Overview** — counts, pending, latest bookings and inbox.
- **Inbox** — every chat thread and contact message in one list. Read a thread,
  reply as Sylvester (appears on the client's `/chat` page), delete.
- **Bookings** — confirm / pending / decline / delete.
- **Meet & Greet** — same for reservations.
- **Giveaways** — create a draw with an uploaded image or a gift from the
  gallery, draw a winner, delete.
- **Site Content** — hero lines + paragraph, announcement bar, brand name,
  tiers (add/remove, label/price/blurb/perks), cities, booking slots, seat cap,
  reply-window stat, public email, social links, banner URL.
- **Gift Gallery** — upload gift images (PNG/JPEG/WebP/GIF, ≤1.6 MB), name them,
  they show in the gallery and can be attached to any giveaway.

## API

| Endpoint | Method | Auth |
|---|---|---|
| `/api/admin/session` | `POST` login, `DELETE` logout, `GET` status | public / cookie |
| `/api/admin/data` | `GET` everything for the desk | cookie |
| `/api/admin/mutate` | `POST` `{kind, ...}` — statuses, replies, draws, creates, deletes | cookie |
| `/api/admin/content` | `GET` / `PUT` site content | cookie |
| `/api/admin/upload` | `POST` multipart image → data URL | cookie |
| `/api/bookings` | `POST` create; `GET` list | `GET` cookie or `x-admin-key` |
| `/api/meet-greet` | `POST` create; `GET` list | `GET` cookie or `x-admin-key` |
| `/api/chat` | `POST` open thread, `GET` messages, `PUT` message | `PUT` as Sylvester needs the cookie |
| `/api/contact` | `POST` message → admin inbox | public |
| `/api/giveaways` | `GET` public list; `POST` create | `POST` cookie or `x-admin-key` |
| `/api/giveaways/:id/enter` | `POST` enter | public |
| `/api/giveaways/:id/draw` | `POST` draw | cookie or `x-admin-key` |

## Run it

```bash
npm install
copy .env.example .env.local
npm run dev
```

```bash
npm run build
npm run start
```

## Deploy to Vercel

```bash
vercel --prod
```

or push to GitHub and import. `vercel.json` pins Next.js, the build command,
region, `no-store` on `/api/*`, and SW revalidation.

Set in **Project → Settings → Environment Variables**:

| Name | Value |
|---|---|
| `KV_REST_API_URL` | Upstash Redis REST URL |
| `KV_REST_API_TOKEN` | Upstash Redis REST token |
| `ADMIN_USER` / `ADMIN_PASSWORD` | optional override of the built-in login |

## Storage — read before launch

Without the two `KV_*` vars the site runs on an **in-memory store** — the desk
shows an "in-memory preview" chip when that is active. Bookings, inbox, content
edits, and uploaded gifts all reset on cold start or redeploy. Vercel's FS is
read-only, so there is no JSON-file fallback. Add Upstash for persistence; the
adapter switches on env presence, no code change.

Uploaded images are stored as data URLs inside the content/giveaway record
(≤1.6 MB each). For many large images move to Vercel Blob — `lib/store.ts` and
`/api/admin/upload` are the only touch points.

## PWA

- `app/manifest.ts` — standalone display, theme `#07070a`, shortcuts to
  booking / meet & greet / giveaways / chat.
- `public/sw.js` — precaches the offline page and icons; network-first for
  navigations with cache fallback; never caches `/api/*` or `/admin`.
- `components/PwaRegister.tsx` — registers the worker in production only.
- Icons in `public/icons/` (192, 512, maskable 512).

## The banner

`public/banner.svg` is an unused hand-authored placeholder — abstract silhouette, no
likeness. The live banner is `public/banner.jpg`, a portrait cropped as a tall
hero panel on the dashboard and a 4:3 frame on sidebars (`components/Banner.tsx`).
Set a different banner path in **Site Content → Banner URL**, or swap the file.

## Files

```
app/                routes, API handlers, layout, metadata, manifest
components/         Nav, Footer, Banner, forms, chat, giveaways
components/admin/   login, desk shell, inbox, content editor, giveaway/gift admin
lib/                types, store adapter, content model, auth, validation, site constants
public/             banner.svg, favicon.svg, sw.js, icons/
```
