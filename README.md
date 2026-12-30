# GhostSpace

[![CI](https://github.com/Uzrakhan/GhostSpace/actions/workflows/ci.yml/badge.svg)](https://github.com/Uzrakhan/GhostSpace/actions/workflows/ci.yml)

> **Reclaim your cloud storage. Silently.**

GhostSpace is a full-stack Google storage intelligence and AI-assisted cleanup platform. It connects to Google Drive and Gmail via server-side OAuth, detects exact MD5 duplicate files (including renamed copies), audits space-consuming inbox senders, and lets users build and execute verifiable cleanup plans with **Gemini 2.5 Flash**, moving clutter safely to 30-day Trash with real `/untrash` Undo.

---

## Live Links

- **Live App:** https://ghost-space.vercel.app/
- **1-Click Interactive Demo (No Google Sign-In Required):** https://ghost-space.vercel.app/dashboard?demo=true

---

## Screenshots

### X-Ray Ghost Scanner Hero
![GhostSpace X-Ray Hero](public/screenshots/hero.jpg)

### 4-Tab Storage Workspace & Executable AI Cleanup Autopilot
| Storage Overview & Byte Distribution | Executable Gemini AI Cleanup Plan |
|---|---|
| ![GhostSpace Dashboard Overview](public/screenshots/dashboard.jpg) | ![GhostSpace AI Cleanup Autopilot](public/screenshots/ai-autopilot.jpg) |

### 1-Click Exact MD5 Duplicate Cleaner
![GhostSpace MD5 Duplicate Cleaner](public/screenshots/md5-duplicates.jpg)

---

## Key Features

- **Executable AI Cleanup Autopilot (Gemini 2.5 Flash):** Ask natural-language goals like *"Get me under 60% safely"* or *"Free 2 GB without touching PDFs."* Returns a structured, server-verified cleanup plan (real Drive & Gmail IDs, exact byte math, risk level) with per-item checkboxes and 1-click **Approve & Move to 30-Day Trash**.
- **Exact MD5 Duplicate Cleaner:** Detects byte-identical Google Drive copies via `md5Checksum` (even when renamed like `Copy of Final_v2.mp4`), automatically picks the original to keep, and trashes extra copies in one click.
- **4-Tab Storage Workspace (`Overview`, `Drive & Dupes`, `Gmail & Senders`, `Photos Guide`):** Real byte-based service distribution bar, 60% goal gauge, filterable Drive bulk cleaner, sender domain leaderboard, sandboxed HTML/Text email & binary attachment viewer, and live Session Activity Log.
- **1-Click Interactive Demo Mode:** Full simulated Drive + Gmail + AI Autopilot sandbox at `/dashboard?demo=true` so anyone can test every workflow immediately without granting Google OAuth permissions.
- **Security-First Backend:** OAuth access & refresh tokens stay strictly inside encrypted HTTP-only server cookies (never exposed to browser JS), with automatic token refresh rotation, SHA-256 per-user Upstash Redis caching, and per-user AI rate limiting.

---

## System Architecture

```mermaid
flowchart LR
    A[Browser Client<br/>Zero OAuth Tokens] -->|HTTP-only Session Cookie| B[Next.js 16 API Routes<br/>requireGoogleAuth + Refresh Rotation]
    B -->|SHA-256 Hashed User Key<br/>5-15m TTL + Rate Limit| C[Upstash Redis]
    B -->|Drive v3 MD5 / Trash| D[Google Drive API]
    B -->|Gmail Metadata / Trash / Untrash| E[Gmail API]
    B -->|Structured JSON Plan<br/>Server-Verified IDs| F[Gemini 2.5 Flash]
```

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router) · React 19 · TypeScript |
| Auth | NextAuth.js v4 (Google OAuth + refresh token rotation) |
| Styling & Motion | Tailwind CSS v4 · Framer Motion · GSAP |
| AI | Google Gemini 2.5 Flash (`@google/genai`, structured JSON output) |
| Caching & Rate Limiting | Upstash Redis (`@upstash/redis`, SHA-256 per-user keys) |
| Testing & CI | Vitest · GitHub Actions (`tsc --noEmit` + `vitest` + `next build`) |
| Deployment | Vercel |

---

## Getting Started

### 1. Clone & install

```bash
git clone https://github.com/Uzrakhan/GhostSpace
cd GhostSpace
npm install
```

### 2. Configure environment variables

Create a `.env.local` file (optional if you only want to run Demo Mode at `/dashboard?demo=true`):

```env
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# NextAuth
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Upstash Redis (falls back gracefully locally if omitted)
UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_upstash_token

# Gemini AI Autopilot
GEMINI_API_KEY=your_gemini_api_key
```

### 3. Run locally & test

```bash
npm run dev    # http://localhost:3000 (Demo: /dashboard?demo=true)
npm test       # Run Vitest unit test suite
npm run build  # Verify production build
```

---

## Project Structure

```text
├── .github/workflows/ci.yml     # Type-check + Vitest + Next.js build CI
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/  # NextAuth route handler
│   │   ├── dashboard/           # Drive scan + MD5 duplicate analysis (cached)
│   │   ├── drive/trash/         # Bulk Drive trash + cache invalidation
│   │   ├── gmail/               # Gmail metadata scan + labels + stats (cached)
│   │   ├── gmail/message/       # Full message + binary attachment proxy
│   │   ├── gmail/trash/         # Bulk Gmail trash & real /untrash Undo
│   │   ├── ghostspace-ai/       # Auth + rate-limited Gemini cleanup agent
│   │   └── quota/               # Storage quota proxy (cached)
│   ├── dashboard/               # 4-tab workspace + Demo Mode
│   ├── email/                   # Strict sandbox="" email & attachment viewer
│   ├── signin/                  # Google OAuth + Demo entry page
│   ├── privacy/ & terms/        # Legal pages
│   └── page.tsx                 # X-Ray Hero + auto-playing product reels
├── components/
│   ├── GhostLogo.tsx            # Custom geometric SVG brand mark
│   ├── dashboard/               # Goal tracker, AI Autopilot, MD5 cleaner, modals
│   └── landing/                 # X-Ray Hero + mobile/desktop motion reels
├── hooks/                       # Server-backed Drive, Gmail & Quota hooks
├── lib/                         # auth, cache, analytics, demo-data, formatters, types
└── tests/core.test.ts           # Vitest unit tests
```

---

## License

MIT
