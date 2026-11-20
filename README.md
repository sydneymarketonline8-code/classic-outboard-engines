# Classic Outboard Engines

Enquiry-only catalogue site for an outboard motor retailer. There is no cart and no checkout: customers browse engines and send an enquiry, and the owner replies with a written quote.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · shadcn/ui · Prisma 6 · PostgreSQL on Railway · Auth.js · Resend · Cloudflare Turnstile · Vercel Blob (or Cloudinary) · Vercel.

---

## 1. Local setup

```bash
npm install                 # also runs `prisma generate`
cp .env.example .env        # then fill in the values (see below)
npx prisma migrate dev      # creates the tables
npm run db:seed             # 1 owner account + 4 SAMPLE placeholder engines
npm run dev                 # http://localhost:3000
```

Owner login: <http://localhost:3000/admin> with `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` from `.env`.

Create or reset an owner account at any time:

```bash
npm run admin:create -- owner@yourdomain.com "Owner Name" "a-long-strong-password"
```

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | Railway Postgres **public** URL (`…proxy.rlwy.net:PORT`). Vercel cannot reach `*.railway.internal`. |
| `AUTH_SECRET` | yes | `npx auth secret` or `openssl rand -base64 32` |
| `AUTH_URL` | prod | Full site URL, e.g. `https://www.example.com` |
| `NEXT_PUBLIC_SITE_URL` | yes | Same as above. Used for canonicals, sitemap and emails. |
| `NEXT_PUBLIC_CURRENCY` | yes | ISO code, e.g. `AUD`, `GBP`, `USD` |
| `RESEND_API_KEY` | prod | Without it, emails are written to the server log instead. |
| `EMAIL_FROM` | prod | Verified Resend sender, e.g. `Classic Outboard Engines <enquiries@example.com>` |
| `ENQUIRY_NOTIFY_EMAIL` | prod | Where new-enquiry notifications go |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | prod | Without them the Turnstile check is skipped (honeypot and rate limit still apply). |
| `BLOB_READ_WRITE_TOKEN` | for photos | Vercel Blob store `classic-outboard-engines-images`. Set automatically on Vercel; `vercel env pull` copies it locally. |
| `CLOUDINARY_URL` | optional | Used for photos only when no Blob token is set. `cloudinary://key:secret@cloud_name` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | for photos | Restricts image URLs to your own account |
| `NEXT_PUBLIC_GA_ID` | optional | GA4 ID. Sends `generate_lead` on every enquiry. |

## 2. Before launch: fill in the real business details

Search the code for `[` placeholders. The main ones:

- `src/lib/site-config.ts`: business name, registration number, address, phone, email, opening hours, country, expected response time, review platform URL.
- `src/content/policies.ts`: payment terms, warranty terms, delivery details, retention period, and the **consumer-law summary for your country**. Have these checked before launch.
- `src/app/(site)/about/page.tsx`: your real story, people and premises photos.
- Brands and authorised-dealer status: set in **Admin → Brands**. Only tick "authorised dealer" when the manufacturer has confirmed it.

Trust rules built into the code:

- No testimonials or review widgets. Add a verified Google Business Profile or Trustpilot widget only once real reviews exist.
- No countdown timers, "people viewing" counters or invented scarcity.
- A struck-through previous price can only be saved when it is higher than the current price. Only enter one if it was genuinely charged.
- Serial numbers are never rendered on public pages.
- Stock defaults to "Available to order", never "In stock".

## 3. Adding products

**One at a time:** Admin → Engines → Add engine. Fill the spec fields, upload your own photos (first photo is the main image), tick *Published*.

**From your stock list:** Admin → CSV import. Download the template, paste your stock in, upload. Rows are matched on slug, so re-importing updates existing engines. Unknown brands are created automatically, never as authorised dealers. Photos are added afterwards per engine.

**Photos and the media library:** Admin → Media stores every image on the site. Paste up to 500 image links to save copies in bulk, or upload files. On an engine, Photos offers *Upload photos*, *Add from links* and *Media library*. In a CSV, put links in an `images` column separated by `|`, spaces or new lines. Each linked image is downloaded once and re-hosted in the Blob store (never hotlinked), and the same link is never downloaded twice. Only use photos you own or have permission to use. Removing a photo from an engine keeps it in the library. Deleting it in Media also removes it from every engine.

**Sample engines:** the seed adds four clearly labelled sample engines for layout only. They show a "Sample" badge, are `noindex`, and are excluded from the sitemap and JSON-LD. Delete them from Admin → Engines once real stock is in.

Saving an engine refreshes the cached public pages straight away. Otherwise pages regenerate hourly (ISR).

## 4. Enquiries

- Customer submits the form → Server Action validates with Zod, checks the honeypot, applies a per-IP rate limit (5 per 10 minutes, stored in Postgres), verifies Turnstile and saves the enquiry.
- Resend emails the owner (with a link to the admin record) and sends the customer an acknowledgement.
- If saving fails, the form keeps everything the customer typed and shows an error. Email failures never lose a saved enquiry.
- GA4 receives a `generate_lead` event.
- Admin → Enquiries: filter by status, search, open an enquiry, change status, add private notes, "Reply by email" (opens your mail client pre-filled), export CSV.

## 5. Deployment

### Database (Railway)

```bash
railway login
railway init --name classic-outboard-engines
railway add --database postgres
railway tcp-proxy create --port 5432 --service Postgres   # public URL for Vercel
railway variables --service Postgres --kv                 # copy DATABASE_PUBLIC_URL (or build it from the proxy host/port)
```

### GitHub

```bash
gh auth login
gh repo create classic-outboard-engines --private --source=. --push
```

### Vercel

```bash
vercel login
vercel link
vercel git connect            # pushes to main deploy to production, PRs get previews
# add each variable for production and preview, e.g.
vercel env add DATABASE_URL production
vercel env add DATABASE_URL preview
vercel --prod
vercel domains add [DOMAIN]
```

`vercel.json` sets the build command to `prisma generate && prisma migrate deploy && next build`, so migrations run on every deploy. `postinstall` also runs `prisma generate`.

> Preview deployments share the production database unless you give the Preview environment its own `DATABASE_URL` (recommended: a second Railway environment or database). `robots.txt` blocks indexing on preview deployments.

## 6. Useful scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | Create and apply a migration after editing `prisma/schema.prisma` |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Owner account and sample engines |
| `npm run db:studio` | Browse the database |
| `npm run admin:create` | Create or reset an owner account |

## 7. Project map

```
prisma/              schema, migrations, seed
src/app/(site)/      public pages (home, outboards, product, guides, policies, contact…)
src/app/admin/       owner area (login, dashboard, engines, CSV import, brands, enquiries)
src/app/actions/     enquiry Server Action
src/components/      catalogue, enquiry, site chrome, admin, shadcn/ui
src/content/         guides and policies (edit text here)
src/lib/             prisma, filters, SEO/JSON-LD, email, rate limit, Turnstile, Cloudinary
```
