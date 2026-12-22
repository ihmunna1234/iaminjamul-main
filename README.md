# Injamul Hoque — Portfolio

Personal portfolio website for **Injamul Hoque** — Digital Specialist, SEO Expert & Developer, serving clients across Saudi Arabia.

**Live site:** https://www.iaminjamul.com/

> ⚠️ **SECURITY WARNING: ROTATE WEB3FORMS KEY**
> A hardcoded Web3Forms Access Key was previously committed to this repository's git history.
> To prevent unauthorized use, you **MUST** generate a new access key at https://web3forms.com and add it to your `.env` file as `VITE_WEB3FORMS_ACCESS_KEY`.
> Do not use the old key — it remains visible in git history.
>
> ⚠️ **SUPABASE RLS WARNING**
> `agent/fix-security-warning.sql` contains the fix for a Supabase security warning (`rls_auto_enable` should run as `SECURITY INVOKER`). Apply it in the Supabase SQL editor — it is not applied automatically.

## What this site is

A single-page portfolio with a blog:

- **Home** — hero, about, skills, experience, certifications, contact form
- **Blog** (`/blogs`, `/blog/:id`) — articles served from Supabase, with a static fallback when Supabase is not configured
- **Contact form** — submissions go through Web3Forms (key from `VITE_WEB3FORMS_ACCESS_KEY`)
- **AI Daily Digest agent** (`agent/`) — a GitHub Actions workflow that publishes a tech + AI news digest three times a day (see below)

## Tech stack

- React 18 + TypeScript + Vite
- Tailwind CSS + shadcn/ui (Radix)
- React Router, TanStack Query
- Supabase (blog posts)
- Web3Forms (contact form)
- Vercel (hosting)

## Run it locally

```sh
# Install dependencies (npm is the package manager for this repo)
npm install

# Copy the example env file and fill in your own values (never commit real keys)
cp .env.example .env

# Start the dev server
npm run dev

# Production build
npm run build

# Tests
npm test
```

## AI Daily Digest agent

`agent/` is a TypeScript agent that writes a daily digest of the most important tech + AI news and saves it to Supabase. It runs on a schedule via `.github/workflows/blog-agent.yml`.

- **Schedule:** 3 runs a day — 08:00, 14:00, 20:00 UTC. Each run writes **one** digest post (3 digests per day total).
- **Format:** summary + analysis of the day's top stories — not one post per topic. Each run covers fresh news (stories from earlier runs that day are skipped), and a run never publishes the same slot twice.
- **AI:** OpenAI only — GPT-4o writes the digest, DALL-E 3 makes the image, one key (`OPENAI_API_KEY`). No other provider is used.

```sh
cd agent
npm install
npm run dry-run        # generate a digest without saving (preview only)
npm start              # generate and save one digest
npm test               # agent tests (mocked network, no real API calls)
```

Required secrets (GitHub Actions → Settings → Secrets, or a local `agent/.env` for development — never committed):

| Secret | Purpose |
| ------ | ------- |
| `OPENAI_API_KEY` | Text (GPT-4o) + images (DALL-E 3) |
| `SUPABASE_URL` | Blog database |
| `SUPABASE_SERVICE_ROLE_KEY` | Writing posts to Supabase |
| `NEWS_API_KEY` | News source (optional — evergreen fallback topics are used without it) |

## Project structure

```
src/                  # React app (pages, components, data)
  pages/              # Index, BlogList, BlogPost, NotFound
  data/blogData.ts    # Static blog fallback (used when Supabase is unavailable)
  components/         # UI components (shadcn/ui based)
agent/                # Daily-digest blog agent (TypeScript, GitHub Actions)
  blog-agent.ts       # Entry point: fetch topics → write digest → save
  src/trends.ts       # NewsAPI trending topics + evergreen fallbacks
  src/writer.ts       # OpenAI digest writer (GPT-4o + DALL-E 3)
  src/storage.ts      # Supabase save/load + today's covered stories
  src/digest.ts       # Digest slots, titles, freshness helpers
  src/similarity.ts   # Near-duplicate story detection
  test/               # Agent tests (node:test, mocked fetch)
public/               # Static assets, robots.txt, sitemap.xml
```

## Security notes

- No admin section exists in this project — there is no admin route, no admin login, and no admin password to set.
- `Content-Security-Policy` is set in `vercel.json` (no `unsafe-eval`; inline scripts are allowed only by sha256 hash for the two JSON-LD blocks in `index.html`).
- Never commit real keys. `.env` and `agent/.env` are gitignored; placeholders live in `.env.example`.
- The Web3Forms key in git history is compromised — rotate it (see the warning at the top).
