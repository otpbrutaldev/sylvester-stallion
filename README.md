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

## Languages (auto-detect + 14 locales)

On a first visit — or whenever the `ss_locale` cookie is cleared — the server
picks the language from the request itself:

1. **Device language** — `Accept-Language`, ranked by q-value, mapping regional
   tags to their base language (`es-MX` → `es`, `pt-BR` → `pt`, `zh-TW` → `zh`).
2. **Location fallback** — only when the device language is not one the site
   speaks: Vercel's `x-vercel-ip-country` → language, then
   `x-vercel-ip-timezone`, then English.

Supported locales (picker shows native names): English, Español, Français,
Deutsch, Português, Italiano, Nederlands, Polski, Русский, Türkçe, العربية,
हिन्दी, 中文, 日本語. العربية renders right-to-left (`<html dir="rtl">`).

The language picker sits in the top nav (desktop and mobile) with **Auto
(device)** first. Picking a language writes a 1-year `ss_locale` cookie
(`path=/`, `SameSite=Lax`) that overrides auto-detection on every later visit;
picking Auto clears the cookie so the next request auto-detects again. Either
choice calls `router.refresh()` so the server re-renders in place without losing
form state. `<html lang>` and `dir` follow the resolved locale, and the admin
desk is pinned to English / LTR.

- `lib/i18n/meta.ts` — locale list, native names, Intl date locales, direction,
  cookie name, `isLocale` — safe to import in client components.
- `lib/i18n/index.ts` + `lib/i18n/<code>.ts` — the 14 dictionaries (nav,
  dashboard labels and CTAs, booking, meet & greet, chat, giveaways, contact,
  footer, 404, offline, error; shared labels incl. the activation fee).
- `lib/locale.ts` — `localeFromAcceptLanguage`, `localeFromCountry`,
  `localeFromTimezone`, `detectLocale`, `getLocaleState`
  (`{ locale, auto }`), `getLocale`, `getDict`.
- `components/LocaleToggle.tsx` — Auto + language picker; also follows cookie
  changes made in another tab when the window regains focus.
- Dates (`formatDate`, `formatWhen`), giveaway timestamps and `Intl` formatting
  use the active locale.

Content edited in **Admin → Site Content** (hero lines, tiers, cities, brand,
announcement, activation fee) and admin-created giveaways/gifts are stored once
and shown as entered in every language.

## Pricing — package activation fee

The public site no longer shows per-tier prices. Instead it shows one
admin-editable **package activation fee** (`SiteContent.activationFee`, default
$149): on the dashboard tier cards and stat hint, the booking page tier cards,
and the booking form tier picker and submit label. Change it in
**Admin → Site Content → Pricing → Package activation fee (USD)** and save; the
public pages update on the next load. The API clamps it to a whole dollar amount
from 0 to 1,000,000. `TierContent.price` stays in stored tiers only for
backwards compatibility — it is no longer edited or displayed.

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
  package activation fee, tiers (add/remove, label/blurb/perks), cities,
  booking slots, seat cap, reply-window stat, public email, social links,
  banner URL.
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
lib/i18n/           14 locale dictionaries + meta (names, Intl locales, direction)
public/             banner.jpg, banner.svg, favicon.svg, sw.js, icons/
```
