# Sylvester Stallion - giveaway site

One Next.js app. Giveaway-focused dashboard with a large gift box carrying the
admin-editable package activation fee, public giveaways, private chat threads
with photo messages, a full admin desk, and a PWA mobile shell. Deploys to
Vercel as-is - **no database and no API key required**.

## Device storage (the default, zero setup)

Everything the site shows and collects lives in the browser on the device used
to open the site (`localStorage`, see `lib/deviceStore.ts`):

- site content edited in the admin desk (hero, brand, activation fee, links)
- uploaded gift gallery images (shown on `/giveaways`)
- giveaways, entries, winners
- contact messages
- private chat threads, messages and photos
- the admin session

No server, no database, no KV, no blob store and no API key is involved. The
data survives reloads, tab switches, browser restarts and server cold starts,
and the in-memory fallback on the server never drops a message when a visitor
returns. Clearing the browser's site data removes that device's copy.

Photos are compressed in the browser before saving (`lib/image.ts`) so many
fit inside the storage quota. If the device is full, writes fail cleanly with
a "storage is full" message and the previous data is left untouched.

The optional REST API routes still exist (`/api/*`, see below) and use a
server-side store (`lib/store.ts`): in-memory Map mirrored to
`.data/store.json` (or the OS temp dir when the folder is read-only) or
Upstash Redis if `KV_REST_API_URL` / `KV_REST_API_TOKEN` are set. The web UI
does not depend on them.

## Routes

| Route | What it does |
|---|---|
| `/` | Dashboard - banner, announcement, hero, stats, large gift box with activation fee, live draws, private chat + contact form |
| `/giveaways` | Public draws with prize images, one entry per email; gift gallery; inline admin upload panel for gift images & draws when signed in |
| `/chat` | Private thread to the desk, messages saved on device, text + photo messages; thread id in `localStorage` |
| `/admin` | The desk - device-remembered session, stays signed in until **Sign out** is clicked |
| `/offline` | PWA offline fallback |

A floating **Private chat** button sits on every public page (except `/chat` and
`/admin`), so any visitor can reach the desk without hunting for a link.

## Admin desk (`/admin`)

The desk lives at **`/admin`**, linked from the footer on every page and from
the 404 page. Common guesses - `/login`, `/signin`, `/desk`, `/dashboard`,
`/admin/login`, `/admin-login`, `/administrator` - redirect to `/admin`.

Built-in credential ships in `lib/auth.ts` as a PBKDF2-SHA256 digest only - the
password is not in the repo. Override with `ADMIN_USER` / `ADMIN_PASSWORD` env.
The signed session cookie is long-lived (400 days) and the session is also held
in the device store, so the desk never logs itself out - it stays unlocked
across reloads, tabs and browser restarts until the admin clicks **Sign out**.

Tabs:

- **Overview** - inbox / giveaway / live-draw counts, latest inbox and latest draws.
- **Inbox** - every chat thread and contact message in one list. Read a thread,
  reply as Sylvester with text and/or a photo, delete.
- **Giveaways** - create a draw with an uploaded image or a gift from the
  gallery, draw a winner, delete.
- **Site Content** - hero lines + paragraph, announcement bar, brand name,
  package activation fee, reply-window stat, public email, social links,
  banner URL.
- **Gift Gallery** - upload gift images (PNG/JPEG/WebP/GIF), name them, they
  show in the gift gallery on `/giveaways` and can be attached to any giveaway.
- Signed-in admins also get an inline **Upload gift images & manage giveaways**
  panel directly on `/giveaways` (English / LTR even on RTL locales).

## Languages (auto-detect + 14 locales)

On a first visit - or whenever the `ss_locale` cookie is cleared - the server
picks the language from the request itself:

1. **Device language** - `Accept-Language`, ranked by q-value, mapping regional
   tags to their base language (`es-MX` -> `es`, `pt-BR` -> `pt`, `zh-TW` -> `zh`).
2. **Location fallback** - only when the device language is not one the site
   speaks: Vercel's `x-vercel-ip-country` -> language, then
   `x-vercel-ip-timezone`, then English.

Supported locales: English, Espanol, Francais, Deutsch, Portugues, Italiano,
Nederlands, Polski, Russkiy, Turkce, Arabic, Hindi, Chinese, Japanese.
Arabic renders right-to-left (`<html dir="rtl">`). The language picker sits in
the top nav with **Auto (device)** first; picking a language writes a 1-year
`ss_locale` cookie and picking Auto clears it. `<html lang>` and `dir` follow
the resolved locale; the admin desk is pinned to English / LTR.

- `lib/i18n/meta.ts` - locale list, native names, Intl locales, direction, cookie.
- `lib/i18n/index.ts` + `lib/i18n/<code>.ts` - the 14 dictionaries.
- `lib/locale.ts` - `localeFromAcceptLanguage`, `localeFromCountry`,
  `localeFromTimezone`, `detectLocale`, `getLocaleState`, `getLocale`.
- `components/LocaleToggle.tsx` - Auto + language picker.

Content edited in **Admin -> Site Content** (hero lines, brand, announcement,
activation fee, chat photo labels, email, socials) and admin-created giveaways
and gift images are shown as entered in every language.

## Pricing - package activation fee on the gift box

The public site shows a single admin-editable **package activation fee**
(`SiteContent.activationFee`, default $149) printed on a large gift box on the
dashboard. Change it in **Admin -> Site Content -> Pricing -> Package activation
fee (USD)** and save; the public page updates immediately on that device.

## Optional API

| Endpoint | Method | Auth |
|---|---|---|
| `/api/admin/session` | `POST` login, `DELETE` logout, `GET` status | public / cookie |
| `/api/admin/data` | `GET` everything for the desk | cookie |
| `/api/admin/mutate` | `POST` `{kind, ...}` - replies (text/photo), draws, creates, deletes | cookie |
| `/api/admin/content` | `GET` / `PUT` site content | cookie |
| `/api/admin/upload` | `POST` multipart image -> data URL | cookie |
| `/api/chat` | `POST` open thread, `GET` messages, `PUT` message (text + optional `image` data URL) | `PUT` as Sylvester needs the cookie |
| `/api/contact` | `POST` message -> inbox | public |
| `/api/giveaways` | `GET` public list; `POST` create | `POST` cookie or `x-admin-key` |
| `/api/giveaways/:id/enter` | `POST` enter | public |
| `/api/giveaways/:id/draw` | `POST` draw | cookie or `x-admin-key` |

## Run it

```bash
npm install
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
region, `no-store` on `/api/*`, and SW revalidation. No environment variables
are required. Optionally set `ADMIN_USER` / `ADMIN_PASSWORD` to override the
built-in login, or `KV_REST_API_URL` / `KV_REST_API_TOKEN` if you want the
optional REST API to share data across lambdas.

## PWA

- `app/manifest.ts` - standalone display, theme `#07070a`, shortcuts to
  giveaways / private chat.
- `public/sw.js` - precaches the offline page and icons; network-first for
  navigations with cache fallback; never caches `/api/*` or `/admin`.
- `components/PwaRegister.tsx` - registers the worker in production only.
- Icons in `public/icons/` (192, 512, maskable 512).

## The banner

`public/banner.svg` is an unused hand-authored placeholder. The live banner is
`public/banner.jpg`, a portrait cropped as a tall hero panel on the dashboard
and a 4:3 frame on sidebars (`components/Banner.tsx`). Set a different banner
path in **Site Content -> Banner URL**, or swap the file.

## Files

```
app/                routes, API handlers, layout, metadata, manifest
components/         Nav, Footer, Banner, GiftBox, ChatFab, DashboardClient, chat, giveaways, forms
components/admin/   AdminGate, login, desk shell, inbox, content editor, giveaway/gift admin
lib/                types, content model, deviceStore, image compression, auth, validation, site constants
lib/store.ts        optional server store for the REST API routes (memory + file or Upstash)
lib/contentServer.ts server-side content helpers for the API routes
lib/i18n/           14 locale dictionaries + meta (names, Intl locales, direction)
public/             banner.jpg, banner.svg, favicon.svg, sw.js, icons/
```
