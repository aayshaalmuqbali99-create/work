# My Impact Journey

A private performance record, portfolio and executive presentation. Next.js, TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide, PostgreSQL.

**Your personal content is not in this repository.** The code is generic; names, KPIs and evidence live in your database. Never commit the `private/` or `data/` folders (both are ignored by Git).

## Run it on your own computer

You need [Node.js](https://nodejs.org) 20 or newer. No database to install and no settings to fill in.

```bash
cd my-impact-journey
npm install
```

If you have a prepared content file, save it as `private/content.json` inside this folder now. It is loaded once, on the first start.

```bash
npm run local
```

Open <http://localhost:4310> and create your administrator account. Other devices cannot reach it. After updating the code, run `npm run local -- --rebuild`.

Everything is stored in the `data/` folder. Back it up from **My Workspace → Backup and export**.

## The three modes

| Mode | Who | What |
|---|---|---|
| **My Workspace** | Administrator | Edit everything, upload, reorder, hide, manage people, back up |
| **Management View** | Managers (or the administrator, as a preview) | Read-only. Only visible pages and approved files |
| **Present** | Both | Full-screen presentation built from approved content |

Presentation keys: arrows, Page Up/Down or Space to move · Home/End · **F** full screen · **E** evidence · **C** chapters · **T** timer · **Esc** leave.

## Who can see a file

| Setting | Administrator | Manager | Presentation |
|---|---|---|---|
| Private (default) | yes | no | no |
| Approved for managers | yes | yes, if its page and year are visible | yes |
| This computer only | on your computer | no | only on your computer |

**Confidential presentations:** download a full backup from the online platform, import it on your computer with `npm run local`, then add the confidential files there as "This computer only". The online platform refuses such uploads and skips them in imports.

Files have no public address. Every request checks the signed-in person. Managers receive photos without location data.

## Put it online

Hosting company KPIs on an outside service may need your organisation's approval. Check first.

### Vercel
1. Create a **new** Vercel project from this repository and set **Root Directory** to `my-impact-journey`.
2. Create a PostgreSQL database (for example Neon) and a **private** bucket (for example Cloudflare R2). Do not enable public access on the bucket.
3. Add the settings from `.env.example`: `DATABASE_URL`, `SETUP_CODE` and all `S3_*` values.
4. Allow browser uploads in the bucket's CORS settings:
   ```json
   [{ "AllowedOrigins": ["https://YOUR-ADDRESS"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["*"] }]
   ```
5. Deploy, open the address, enter your setup code and create the administrator account. Tables are created automatically.
6. Load your content file in **My Workspace → Backup and export → Import**.

Vercel limits one request to about 4.5 MB. Normal uploads go straight to the bucket and are not affected, but importing a large full backup is: do that on your computer or a private server.

### Private server (Docker)
```bash
cp .env.example .env
```
Fill in `POSTGRES_PASSWORD`, `DOMAIN` and `SETUP_CODE`, then:
```bash
docker compose up -d --build
```

## Development

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```

The test needs a finished build and Playwright with Chromium (`npm i --no-save playwright && npx playwright install chromium`). It uses a temporary database, never yours.

- `src/lib/types.ts`: the content model. Adding a field here adds it to the forms, validation, pages and exports.
- `src/lib/copy.ts`: default wording. `src/lib/content.ts`: the single place that decides what each role receives.
- `src/lib/slides.ts`: presentation order and timing. `src/app/globals.css`: colours and type.
- Limits: photos 40 MB, videos 2 GB, documents 100 MB. HEIC photos must be exported as JPEG first.
