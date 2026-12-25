# WedInvitation

Wedding tools built with **Next.js 16 (App Router)**, **React 19** and **TypeScript**:

| Route | What it is |
| --- | --- |
| `/` | Home page linking to the studios |
| `/websites/create` | Wedding website builder: 5-step wizard, live phone/desktop preview, 3 themes |
| `/w/[slug]` | Public sample wedding sites (`sample-classic`, `sample-royal`, `sample-botanical`) |
| `/cards` | Invitation card maker : 51 designs (21 by faith: Hindu, Muslim, Sikh, Christian, Jain, Buddhist, Parsi; 30 by style), 6 layouts, 10 languages, 1080×1920 PNG and printable PDF |
| `/invitations` | Catalogue of 26 digital-invitation designs (`/digital-invitations` redirects here) with live phone previews and colour switching |
| `/demo/[design]-[colour]` | A full digital invitation, e.g. `/demo/aquarelle`, `/demo/royal-emerald`. `?open` skips the envelope, `?embed` hides controls |
| `/about`, `/contact` | About Us and Contact Us (contact details come from `src/config/site.ts`) |
| `/privacy-policy`, `/terms`, `/refund-policy` | Policies (drafts: have them reviewed before launch) |

`/websites`, `/aquarelle` and `/demo-<slug>` redirect to the routes above.

## Getting started

To deploy to a server, see [DEPLOYMENT.md](DEPLOYMENT.md).

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | TypeScript without emitting |
| `npm test` | Unit tests (Node's test runner): content cleaning, HTML escaping, passwords, redirects, addresses |
| `npm run check` | Everything CI should run: typecheck, lint, tests, production build |

Set `NEXT_DIST_DIR=.next-verify` to build into a separate folder, e.g. while `npm run dev` is running.

## Project structure

Feature-based modules. Each feature owns its components, logic and styles and exposes a small public API through `index.ts`; pages import only from that entry point.

```
src/
  app/                          Routing only (thin pages)
    layout.tsx                  Root layout, fonts via next/font
    globals.css                 Design tokens + shared UI classes
    (marketing)/                Route group sharing header + footer
      layout.tsx
      page.tsx                  /
      cards/                    /cards (+ page-only styles)
      websites/create/          /websites/create
    w/[slug]/route.ts           /w/:slug sample sites (static HTML)
    (marketing)/invitations/  /invitations catalogue (digital invitations)
    (invite)/demo/[slug]/       /demo/:slug full-screen invitations
  features/
    website-builder/            Builder wizard, preview, themes, HTML renderer
    invitation-cards/           Gallery, editor, canvas renderer, templates, languages
    digital-invite/             One renderer + 26 designs (11 by faith)
      designs/registry.ts       Design list: names, faith, blessing, fonts, colour variants
      designs/layouts.ts        Per-design layout (cover, titles, itinerary, photos, countdown)
      styles/base.css           Shared layout (uses CSS variables)
      styles/designs/<id>.css   One file per design, scoped by [data-design]
      components/               Renderer, envelope, catalogue, RSVP
      lib/invite.ts             Invitation content
  components/
    layout/                     Header, footer, logo, marketing shell
    ui/                         Generic UI (FAQ accordion)
  hooks/                        Shared hooks (useMounted)
  config/site.ts                Brand, contact details, navigation
```

Rules of thumb:
- Pages compose features; they hold no business logic.
- Inside a feature, use relative imports. Across features, import from `@/features/<name>` only.
- Shared, feature-agnostic code goes in `components/`, `hooks/` or `config/`.

## Adding a digital-invitation design

1. Add an entry to `DESIGNS` in `src/features/digital-invite/designs/registry.ts` (id, name, faith, optional blessing/announce line, fonts, colour variants). Ids are used in saved invitations and demo links: rename the display name only, never the id. Give it a layout in `designs/layouts.ts` and media in `designs/media.ts`.
2. Create `src/features/digital-invite/styles/designs/<id>.css`. Scope every rule with `.inv[data-design=<id>]`.
3. Add an `@import` line for it in `styles/designs.css`.

It then appears in the catalogue, and `/demo/<id>` and every colour route are generated automatically.

## Images

All artwork is drawn in code (canvas and SVG). For real photos, put them in `public/` (for example `public/invites/cover.jpg`) and reference them in `src/features/digital-invite/lib/invite.ts`. Use only images you own or have a licence for.

## Customising

- **Brand and contact details:** `src/config/site.ts`
- **Prices:** set by the admin at `/admin/pricing` (actual price + discount per product, saved in the `settings` table). Customers pay the discounted price; the site shows the actual price struck through. Until prices are saved, the launch prices in `src/features/pricing/lib/model.ts` apply. Invitation cards are always free.
- **Watercolour invitation content** (names, date, venues, photos, UPI): `src/features/digital-invite/lib/invite.ts`. Put photos in `public/photos/` and reference them as `/photos/name.jpg`.
- **Invitation designs:** add a row to `src/features/invitation-cards/lib/templates.ts` (layout, illustration, name style, palette). Layouts are in `lib/card/layouts.ts`, illustrations and faith emblems in `lib/card/motifs.ts`, wording in `lib/card/text.ts`, and each faith's blessing and ceremony line in `lib/faiths.ts`.
- **Website themes:** `src/features/website-builder/lib/themes.ts`

## Not yet implemented

- Payments (UPI/card). "Publish" and downloads are free in this demo.
- Hosting published wedding sites, and private edit links.
- A store for RSVP responses. They currently open WhatsApp with a pre-filled message.

## Motion

Shared motion lives in `src/components/motion` and respects `prefers-reduced-motion`.

| Piece | What it does | How to use it |
|---|---|---|
| `ScrollReveal` | Fades sections, cards, steps and FAQs up as they enter the viewport. Mounted once in `MarketingShell`. | Automatic for `.section-head`, `.card`, `.steps > *`, `.faq`, `.band`; add `data-reveal` to anything else. |
| `useAutoScroll` / `AutoScrollFrame` | Phone previews scroll themselves like a demo video, pause on hover or touch, and loop. | `useAutoScroll(ref)` on a scrollable element, or `<AutoScrollFrame src=… />` for a same-origin iframe. |
| `Petals` | CSS-only drifting petals. Colour from `--petal`. | Drop `<Petals />` inside any `position: relative` section. |
| `Marquee` | Endless ribbon of highlights; pauses on hover. | `<Marquee items={[…]} />` |
| `data-rise` | Staggered rise-in on page load for a hero's children. | Add the attribute to the hero text wrapper. |

Invitations animate themselves in `styles/base.css` (cover zoom, names after the envelope opens, swaying corner art, dividers that unfold on scroll).

## Wedding website flow

Generated by `src/features/website-builder/lib/site/` (one module each for helpers, styles, sections, the guest-side script and the page assembly). Guests see:

1. **Opening invitation**: names, dates and a seal; tap "Open invitation". Skipped in previews and with `?embed`.
2. **Hero**: cover photo, names, dates, View events / RSVP / Share.
3. **Sticky section menu**: highlights the section on screen.
4. Welcome → Meet the couple → **Love story timeline** (how we met, first conversation, first date, journey, proposal; editable and reorderable) → Pre-wedding photos & film → Countdown → **Pic of the day** (up to 7 photos, a different one each day counting down to the wedding; hidden after it) → **Events & schedule** (grouped into day tabs, dress code per event) → Family → Gallery (tap for full screen) → Venue & directions (embedded map) → Dress code (palette) → **RSVP form** (sent to WhatsApp) → Wishes wall → Shagun (UPI QR) → **the couple's own pages** (up to 6, each its own tab: e.g. things to do, playlist, pets).
5. **Thank you** footer with a Share button.

Empty sections hide themselves, and couples can switch any section off in the builder's Review step. The order lives in `SECTION_ORDER` (`lib/types.ts`).

The published site is a single static HTML file with no server, so guest wishes go to the couple's WhatsApp, and the wall shows the wishes the couple adds. A shared live guestbook needs a backend.

## Mobile first

Most guests open these links on a phone, so phones are the default and larger screens are the enhancement.

- Every tap target is at least 44 px; every form field is at least 16 px, so iOS doesn't zoom in.
- No page scrolls sideways at 375 px wide. Long rows (builder steps, card filters, the site menu) swipe instead.
- Floating buttons clear the iPhone home bar (`env(safe-area-inset-*)`, `viewport-fit=cover`).
- In the builder on a phone, Back · Preview · Next stay pinned at the bottom, and Preview opens full screen.
- Sharing uses the phone's own share sheet (`navigator.share`), falling back to a WhatsApp link.

## Database (PostgreSQL)

PostgreSQL 17 runs locally in Docker; the app talks to it through [Drizzle ORM](https://orm.drizzle.team).

### First-time setup

```bash
npm install
npm run db:env       # creates .env.local with a random password (never committed)
npm run db:up        # starts PostgreSQL in Docker (Docker Desktop must be running)
npm run db:migrate   # creates the tables
npm run admin:create -- --username admin --name "Your Name"   # first admin; prints the password once
```

### Everyday commands

| Command | What it does |
|---|---|
| `npm run db:up` / `db:down` | Start / stop the database. Data is kept in the `wedinvitation-pgdata` Docker volume. |
| `npm run db:studio` | Browse and edit data in the browser (Drizzle Studio). |
| `npm run db:psql` | Open a SQL shell inside the container. |
| `npm run db:generate` | After editing `src/db/schema.ts`, create a new migration in `drizzle/`. |
| `npm run db:migrate` | Apply pending migrations. |

**Always change the schema through migrations:** edit `src/db/schema.ts`, run `db:generate`, review the SQL in `drizzle/`, run `db:migrate`, and commit the migration files. Never use `drizzle-kit push`, and never edit a migration that has already run anywhere. (`0001_auth_users_sessions` adds a NOT NULL `username` to `users`; it was applied to an empty table.)

### Tables

| Table | Holds |
|---|---|
| `users` | Admins and customers: User ID, password hash, role, optional WhatsApp number. |
| `sessions` | Signed-in devices (hashed tokens, 30 days). |
| `sites` | One wedding website or digital invite: `slug`, `status`, and `content` (JSONB, the builder's `SiteData`). |
| `site_members` | Who can edit a site (partners, planner). |
| `photos` | Where each uploaded photo is stored (files live in object storage). |
| `rsvps` | Guest replies: attending, guest count, events, meal, note. |
| `wishes` | Guestbook entries, shown after the couple approves them. |
| `orders` / `payments` | Purchases and gateway payments, amounts in paise. |

Use the database only from server code: `import { db, schema } from "@/db"`.

For production, create a hosted PostgreSQL (Supabase or Neon, Mumbai region), set `DATABASE_URL` to its connection string, and run `npm run db:migrate`.

## Accounts and sign-in

No OTP. Customers either **create their own account** at **`/signup`** (name, WhatsApp number, password, consent to the Terms and Privacy Policy). The User ID is generated from their name (`ananya.kabir`, or `ananya.kabir.4821` if taken) and shown once in `/studio`; the admin can change it later, or the admin creates a login and sends it on WhatsApp. Sign-up is limited to 5 accounts per network every 15 minutes and has a hidden bot trap.

1. **Admin:** sign in at **`/admin/login`** (team sign-in; customers are turned away there) → **/admin** → *New customer*. Leave User ID or password empty to have them suggested/generated.
2. The login details are shown **once**, with *Copy message* and *Send on WhatsApp*.
3. **Customer:** signs in at `/login` → **verify** (`/studio/verify`: replaces the password you sent with their own) → **/studio**.
4. **Edit a customer:** *Edit details & pages* opens `/admin/customers/<id>`: change name, User ID, WhatsApp number and email; open and edit their website or invitation in the same editors they use (the back arrow returns to the customer); create a website or invitation for them; reset the password, turn the account off, or delete it (type the User ID to confirm; this also deletes their pages and RSVPs).
5. **Forgot password:** the admin presses *Reset password* on the customer; a new one is shown once and all their devices are signed out. *Turn off* blocks an account without deleting it.

Lost the admin password? `npm run admin:create -- --username admin --reset`.

**How it works** (`src/lib/auth/`, `src/features/accounts/`, pages in `src/app/(account)/`):

- Passwords are hashed with scrypt (Node's built-in crypto); plain passwords are never stored.
- A sign-in creates a random session token in an `httpOnly` cookie; the database keeps only its SHA-256 hash, so a leaked database can't be used to sign in.
- `src/proxy.ts` sends signed-out visitors of `/admin` and `/studio` to `/login`. The real check is in every page and server action (`requireAdmin()` / `requireVerifiedUser()` in `dal.ts`; both send anyone who hasn't verified yet to `/studio/verify`), so a customer can never call an admin action.
- 5 wrong passwords lock that User ID (and that network) out for 15 minutes. The counter lives in memory, so it resets on restart and isn't shared between servers; move it to Redis or the database before running several servers.
- Changing or resetting a password signs out every other device.

## Studio (editing and publishing)

**Studio → sign in → verify → edit.** The *Sign in* button in the site header opens `/studio`.

| Page | What it does |
|---|---|
| `/studio` | The couple's wedding websites and digital invitations, with *Create* buttons. New ones start from sample content with the couple's names from their account ("Meera & Arjun"). |
| `/studio/website/<id>` | The website builder. Every change saves about a second after typing stops ("Editing… → Saved"); leaving with unsaved changes asks first. |
| `/studio/invitation/<id>` | Digital-invitation editor: design and colour, couple and date, venues, dress code and travel, day plan and photos, RSVP and gift, sections. The phone preview is the real invitation running in an iframe. |
| `/studio/account` | Change password. |
| `/website/meera-weds-arjun` | The couple's published **website**: first name + "-weds-" + first name. If another couple already has it, the wedding date is added (`meera-weds-arjun-14022027`), then `-2`, `-3`. Pages published before this format keep their `meerawedsarjun14022027` address. |
| `/invitation/meera-weds-arjun` | The couple's published **digital invitation** (same address rules). |

*Publish* shows the address (made from the names and date; another couple with the same names and date gets `-2`), and then offers Copy link and Share (WhatsApp or the phone's share sheet). *Take offline* hides it again and keeps the content. A live page keeps its address when names or the date are edited; the publish dialog offers to move it (old link stops working). Sample sites stay at `/w/sample-…`. Addresses are unique per kind (migration `0002`), so a couple's website and invitation share one. Published pages stay online for 12 months (`sites.expires_at`). Payment is not checked: anyone with a login can publish.

Code: `src/features/studio/` (actions: create, autosave, publish; `lib/access.ts`: owner, member or admin may edit, everyone else gets a 404). Both editors use `StepEditor` from the website-builder feature, so they share the step bar, sticky phone buttons and preview sheet. The invitation's editable fields are `InviteData` in `src/features/digital-invite/lib/types.ts`, stored in `sites.content` (no migration needed for new fields; missing ones are filled from the defaults when loading).

**Photos** are saved inside the page content for now (resized on the phone first). Each save may be up to 8 MB (`experimental.serverActions.bodySizeLimit`). Move photos to object storage (the `photos` table is ready) before real traffic.

## Security

| Threat | Protection |
| --- | --- |
| Script injection (XSS) in couples' content | Every save is rebuilt by `features/studio/lib/sanitize.ts`: only known fields, right types, length and list limits, `http(s)` links only, raster images only (no SVG). The same cleaning runs again before rendering, so old rows are covered. React escapes invitations; the website renderer escapes every field (`escapeHtml`, `scriptJson`). |
| A slip in the website renderer | Wedding websites (`/website/*`, `/w/*`) are served with a CSP **sandbox**: they run as an opaque origin with no access to portal cookies or actions, `connect-src 'none'`, `form-action 'none'`. The builder preview iframe is sandboxed too. |
| SQL injection | All queries go through Drizzle with bound parameters; no raw SQL with user input. Ids are checked as UUIDs before any query. |
| Stolen sessions / CSRF | Random 256-bit session tokens, only their SHA-256 stored. Cookie is `httpOnly`, `SameSite=Lax`, and in production `Secure` with the `__Host-` prefix. Server actions check the request origin (Next.js). |
| Password guessing | scrypt hashes; 5 failures per User ID or IP lock for 15 minutes; same timing for unknown users; malformed hashes fail closed. |
| Open redirects after sign-in | `lib/auth/redirect.ts` allows only same-site paths. |
| Clickjacking, sniffing, leaks | `frame-ancestors 'self'`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS (production). Signed-in pages are `no-store`. |
| Access to other couples' work | Every studio page and action checks the owner, a site member or an admin (`features/studio/lib/access.ts`); admin actions call `requireAdmin()`. |

### Before going live

1. Serve over **HTTPS** only (Vercel, or a proxy that sets `X-Forwarded-For`; the login limiter trusts its first value).
2. Use a hosted PostgreSQL with TLS: add `?sslmode=require` to `DATABASE_URL`. Turn on automatic backups.
3. Run `npm run db:migrate` against the production database, then `npm run admin:create` once.
4. The login limiter and sessions are fine on **one** server. With several, move the limiter to the database or Redis.
5. Photos are stored inside the content as data URLs (8 MB per save). Move them to object storage (S3, R2, Supabase Storage) before many couples sign up.
6. `npm audit` reports a moderate esbuild issue inside **drizzle-kit** (a development tool, never shipped or run in production). The app's own dependencies report 0 vulnerabilities (`npm audit --omit=dev`).
7. Set `NEXT_PUBLIC_SITE_URL` if the site is not served at `https://wedinvitation.in`, then submit `<site>/sitemap.xml` in Google Search Console.

## SEO

| What | Where |
|---|---|
| Site address for canonical links, sitemap and share previews | `src/config/seo.ts` (`NEXT_PUBLIC_SITE_URL`, default `https://<domain>`) |
| Title, description, canonical and share text per page | `pageMetadata({ title, description, path })` in each page |
| `robots.txt` (blocks studio, admin, login, couples' pages, samples and demos) | `src/app/robots.ts` |
| `sitemap.xml` (public pages) | `src/app/sitemap.ts`, list in `publicPages` |
| Share image (1200 × 630) | `src/app/opengraph-image.tsx` |
| Structured data: Organization, WebSite, FAQ, Service with price | `src/components/seo/JsonLd.tsx`, used on home, cards, invitations and websites |
| Card pages in Indian languages (`/cards/hindi`, `/cards/telugu`, …), written in the language with the English-letter search words (shaadi card, pelli patrika), linked to each other with `hreflang` | text in `src/features/invitation-cards/lib/landing.ts`, page in `src/app/(marketing)/cards/[lang]/` |

Couples' pages, samples, demos and everything behind sign-in send `noindex`, so guests' names never show up in search. When you add a public page, add it to `publicPages` and give it `pageMetadata`.

## Payments (Razorpay)

Couples pay once before a website or invitation goes live; it then stays online for 12 months.

| Plan | Price | Covers |
|---|---|---|
| Website | Website price in `/admin/pricing` | that website |
| Invitation | Digital invitation price in `/admin/pricing` | that invitation |
| Combo | Combo price in `/admin/pricing` | one website **and** one invitation of the same customer |

Prices come from `/admin/pricing` (the `settings` table); the server sets the amount, never the browser. An order keeps the amount it was created with, so changing prices never affects a payment already started.

**Flow:** Publish → pick a plan → Razorpay Checkout (UPI, cards, netbanking) → the server checks Razorpay's signature, fetches the payment from Razorpay and captures it if needed → the page unlocks → Publish now. A webhook unlocks it too, so a customer who closes the tab right after paying isn't stuck.

**No payment needed:** pages that are live right now (they can still move to a new address), admins publishing (for example on a customer's behalf), and pages an admin marks paid in `/admin` (**Mark as paid**, for cash or UPI paid to you directly). A page taken offline without a payment must be paid for to go live again. Without Razorpay keys nobody but an admin can publish; to try the app locally without keys, set `PAYMENTS_DISABLED=true` (ignored in production).

**Setup:**
1. In the Razorpay dashboard, create API keys (test keys first) and put them in `.env.local` as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
2. Add a webhook to `https://<your-domain>/api/razorpay/webhook` with events `payment.captured`, `payment.failed`, `order.paid` and `refund.processed`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`.
3. Run `npm run db:migrate` (migrations `0003` and `0004`).

Code: `src/features/payments/` (gate and payment recording in `lib/gate.ts`, Razorpay client in `lib/razorpay.ts`, signature checks in `lib/signature.ts`), webhook in `src/app/api/razorpay/webhook/route.ts`. Payment records are kept when a customer's account is deleted.
