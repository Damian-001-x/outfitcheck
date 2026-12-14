<h1 align="center">OutfitCheck</h1>

<p align="center">
  <strong>Brutally honest AI outfit ratings.</strong><br>
  Upload a photo, pick the occasion, get scored on colours, fit and shoes — plus what to fix.
</p>

<p align="center">
  <a href="https://outfitcheck-seven.vercel.app"><img alt="Live demo" src="https://img.shields.io/badge/demo-live-2ea44f?style=flat-square&logo=vercel&logoColor=white"></a>
  <a href=".github/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/badge/CI-typecheck%20%2B%20build-2088ff?style=flat-square&logo=githubactions&logoColor=white"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square"></a>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=black">
</p>

<p align="center">
  <img src="assets/verdict.png" alt="OutfitCheck verdict screen: an outfit photo scored 7.4 overall, with colours 8/10, fit 7/10, shoes 6/10, brutal truths, what's working, and recommendations" width="880">
</p>

---

## The pitch

Most people know something is off about an outfit but can't name it. OutfitCheck names it.

| | |
|---|---|
| **1. Snap** | Take a photo or drop one in. Camera and drag-and-drop both work. |
| **2. Pick the occasion** | 24 vibes across 5 categories, plus a free-text "something else" option. |
| **3. Read the verdict** | Scores for overall / colours / fit / shoes, blunt critiques, one thing that works, and concrete fixes. |
| **4. Keep the receipts** | Every analysis is saved to your account. Watch the scores move over time. |

<p align="center">
  <img src="assets/occasions.png" alt="The occasion picker: Date, University, Interview, Vacation, Party, Casual, Look Expensive, Workout, Festival, Wedding, Errands, Night Out, Creative" width="760">
</p>

Set a profile (style preference, gender, body type, budget) and the feedback adapts to it. Logged out? It still works — you just don't get history.

## Architecture

```mermaid
flowchart LR
    A[React 19 SPA<br/>Vite + Tailwind] -->|base64 image + vibe| B[Express API]
    B -->|structured prompt| C[Gemini 3.6 Flash]
    C -->|JSON, schema-enforced| B
    B --> A
    A <-->|auth + history| D[(Firebase Auth<br/>Firestore)]
```

**Three decisions worth explaining:**

**The API key never reaches the browser.** Photo analysis runs server-side in Express. The client sends an image, not a credential. This is the reason there's a server at all.

**The model returns JSON that can be parsed without hoping.** `responseSchema` pins the output shape — every field typed, `critiques` and `recommendations` bounded. No regex over prose, no `JSON.parse` on a model's mood.

**Firestore rules are deny-by-default.** Each user can only read and write their own documents; history entries are immutable once written; every field is validated for type and size. The rules file in this repo is the rules file that's deployed.

```
API surface
  GET  /api/health           uptime probe (serverless)
  POST /api/analyze-outfit   image + vibe -> analysis   (10 req/min per IP, Redis-backed when configured)
```

## Stack

<p>
<img alt="React" src="https://img.shields.io/badge/React%2019-20232a?style=for-the-badge&logo=react&logoColor=61dafb">
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white">
<img alt="Vite" src="https://img.shields.io/badge/Vite-646cff?style=for-the-badge&logo=vite&logoColor=white">
<img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white">
<img alt="Firebase" src="https://img.shields.io/badge/Firebase-ffca28?style=for-the-badge&logo=firebase&logoColor=black">
<img alt="Gemini" src="https://img.shields.io/badge/Gemini-8e75ff?style=for-the-badge&logo=google&logoColor=white">
<img alt="Express" src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white">
<img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white">
</p>

## Run it locally

**Node 20+** and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/Damian-001-x/outfitcheck.git
cd outfitcheck
npm install
cp .env.example .env.local    # add GEMINI_API_KEY
npm run dev                   # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Express + Vite middleware, hot reload |
| `npm run build` | Client bundle + server bundle into `dist/` |
| `npm start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check` | Typecheck + build — what CI runs |

### Firebase (only needed for auth + history)

1. Create a Firebase project with Firestore
2. Enable **Google** sign-in
3. Drop your web credentials into `firebase-applet-config.json` (these keys are public by design — the rules and App Check are what protect you)
4. `firebase deploy --only firestore:rules`
5. Turn on **App Check** (reCAPTCHA v3)

### Running on the free tier

OutfitCheck runs on the Gemini API free tier — no billing account, no credit card.

| | |
|---|---|
| Cost | $0 for `gemini-3.6-flash` and `gemini-3.8-flash` |
| Limits | Per **project**, not per API key — extra keys add no quota |
| Live numbers | [aistudio.google.com/rate-limit](https://aistudio.google.com/rate-limit) |
| Typical free ceilings | ~5 RPM / ~20 requests per day on Flash · ~15 RPM / ~500 RPD on Flash-Lite |
| Over the limit | Requests fail with `429`. There is no billing fallback, so it cannot charge you |

**On photos and privacy.** Free-tier prompts and responses — including uploaded outfit photos — are used by Google to improve its products, and human reviewers may process them. That is a real consideration when the photos are of people's faces. Don't run a public instance on free quota without disclosing it, and for anyone in the EU, UK or Switzerland, Google's terms require a paid project to serve API clients at all. Moving a project to the paid tier (prepaid from $5) also stops prompts being used for training.

Because the free ceiling is shared across all users, `MAX_REQUESTS` in the API is a fairness knob, not a capacity knob — the upstream per-project limit is what actually caps throughput.

### Deploying to Vercel

The API lives in `api/analyze-outfit.ts` as a Vercel serverless function — **not** in `server.ts`. `server.ts` is for local development only; Vercel never runs it.

```bash
vercel --prod
```

Set `GEMINI_API_KEY` in **Vercel → Project → Settings → Environment Variables** (Production + Preview), then redeploy. Vercel is linked to this repo and deploys `main` automatically.

`GET /api/health` reports whether the key is configured (never its value), and `.github/workflows/production-smoke.yml` checks the live API after every push — it fails if `/api/health` isn't 200 and warns if the function is deployed without a key. That check exists because a deploy once went out without the API and every analysis silently 404'd.

### Environment

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | yes | Server-side Gemini access. Never exposed to the client. |
| `GEMINI_MODEL` | no | Defaults to `gemini-3.6-flash`. Set to `gemini-3.8-flash` to move to the current stable release without a code change. |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | no | Enables distributed rate limiting. Without them the limiter falls back to per-instance memory. |
| `APP_URL` | no | Public deployment URL, for self-referential links |

## Features

- **Share card** — every verdict composes into a 1080×1350 PNG in the browser, shareable via the native share sheet (image on mobile, download on desktop)
- **Copy verdict** — plain-text summary to clipboard in one tap
- **Score count-up** — animated reveal, respects `prefers-reduced-motion`

## Roadmap

- [ ] Wardrobe memory: recognise repeat pieces across analyses
- [ ] Rate a fit before you buy, not just after

## License

[MIT](LICENSE) — use it, fork it, learn from it.

<p align="center"><sub><em>Created by <strong>Teddy Nourish</strong> with love <span style="color:#f43f5e">♥</span> for those who have Trust issues with their Closets</em></sub></p>
