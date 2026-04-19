# Find Your Dharma Name

A quiet web app that generates a personalized dharma name (법명, 法名) in the Korean Seon tradition — classical hanja, Korean reading, romanization, and a one-line teaching — then renders a downloadable share card.

Built with Next.js, Claude (Anthropic) for the name generation, and Upstash Redis for rate limiting.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.local.example` to `.env.local` and fill in:

   - `ANTHROPIC_API_KEY` — required. Create one at <https://console.anthropic.com/>.
   - `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — optional for local dev. Without them, an in-memory fallback limiter is used.

3. Run the dev server:

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>.

## Rate limits

Per client IP: **5 generations per hour**, **20 per day**. Adjust in `lib/ratelimit.ts`.

## Deploying to Vercel

1. Push to GitHub (the repo is already git-initialized; `.env*` is gitignored).
2. Import the repo at <https://vercel.com/new>.
3. In Project Settings → Environment Variables, add:
   - `ANTHROPIC_API_KEY`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
4. The easiest way to provision Redis is the Vercel Marketplace → Upstash integration; it injects the two Upstash env vars for you.

## Tech

- **Next.js 15** (App Router) + **TypeScript** + **Tailwind v4**
- **`@anthropic-ai/sdk`** — `claude-haiku-4-5` with prompt caching on the system prompt
- **`@upstash/ratelimit`** — sliding-window rate limits on Redis
- **`html-to-image`** — DOM → PNG for the downloadable share card
