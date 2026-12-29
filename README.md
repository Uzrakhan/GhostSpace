# GhostSpace

> **Reclaim your cloud storage. Silently.**

GhostSpace is a dark-themed Google storage intelligence and cleanup dashboard that connects to your Google account via server-side OAuth, uncovers what is consuming your Gmail and Google Drive quota, detects exact MD5 duplicates, and lets you safely move clutter to Trash with 30-day recovery.

---

## Live Links

- **App:** https://ghost-space.vercel.app/
- **1-Click Interactive Demo (No Google Sign-In Required):** https://ghost-space.vercel.app/dashboard?demo=true

---

## What It Does

- **Server-side Google OAuth with token refresh:** Access and refresh tokens remain exclusively inside encrypted HTTP-only JWT cookies—never exposed to browser JavaScript.
- **Google Drive intelligence:** Scans owned Drive files, ranks largest consumers, flags cleanup candidates (large videos, archives, 2+ year old files), and detects **exact duplicates via MD5 content checksums** (even if files were renamed).
- **Gmail analysis & safe cleanup:** Scans large attachments (`has:attachment larger:1M`), promotions, and spam via Gmail metadata endpoints, aggregates top space-consuming sender domains, and supports bulk Trash + real Gmail `/untrash` Undo.
- **AI Storage Advisor (Gemini):** Authenticated, rate-limited Gemini 2.5 Flash copilot grounded in your actual quota, top senders, largest Drive files, and conversation history.
- **Per-user Upstash Redis caching:** Namespaces cache entries by a SHA-256 hash of the user ID (`ghostspace:v3:<hash>:<scope>`) with automatic TTLs and instant invalidation on refresh or cleanup.
- **Sandboxed email viewer:** Inspect email details and download binary attachments safely without leaving the dashboard.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router) · React 19 · TypeScript |
| Auth | NextAuth.js v4 (Google OAuth + refresh token rotation) |
| Styling & Motion | Tailwind CSS v4 · Framer Motion · GSAP · Recharts |
| Fonts | Syne · DM Mono |
| External APIs | Gmail API · Google Drive API · Gemini API (`@google/genai`) |
| Caching & Rate Limiting | Upstash Redis (`@upstash/redis`) |
| Deployment | Vercel |

---

## Architecture & Security

- **Zero client-side Google tokens:** All Gmail and Google Drive requests are proxied through authenticated Next.js API routes (`app/api/*`) using `requireGoogleAuth()`.
- **Per-user Redis cache isolation:** Keys are scoped via `ghostspace:v3:<sha256(userId)>:<scope>`:
  - `storage-quota` — 5 minute TTL
  - `drive-analytics` — 15 minute TTL
  - `gmail-scan` — 15 minute TTL
  - Cache is automatically invalidated when you click **Refresh Scan** or move items to Trash.
- **Rate-limited AI endpoint:** `/api/ghostspace-ai` requires an active session and enforces a per-user Redis sliding/fixed window limit (20 requests per 10 minutes).
- **Reversible cleanup:** Deletions use Drive `trashed: true` and Gmail `/trash` (with real `/untrash` Undo), keeping items recoverable for 30 days.

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/Uzrakhan/GhostSpace
cd GhostSpace/ghostspace
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file inside `ghostspace/`:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# NextAuth
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Upstash Redis (optional locally — falls back gracefully if omitted)
UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_upstash_token

# Gemini AI Advisor
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Configure Google OAuth

In [Google Cloud Console](https://console.cloud.google.com/):

- Create a project and enable **Gmail API** and **Google Drive API**
- Create OAuth 2.0 Web Client credentials
- Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI
- Configure scopes:
  - `openid`, `email`, `profile`
  - `https://www.googleapis.com/auth/gmail.modify`
  - `https://www.googleapis.com/auth/drive`

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```text
ghostspace/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/  # NextAuth route handler
│   │   ├── dashboard/           # Drive scan + MD5 duplicate analysis (cached)
│   │   ├── drive/trash/         # Bulk Drive trash + cache invalidation
│   │   ├── gmail/               # Gmail metadata scan + labels + stats (cached)
│   │   ├── gmail/message/       # Full message + attachment proxy
│   │   ├── gmail/trash/         # Bulk Gmail trash & real untrash
│   │   ├── ghostspace-ai/       # Auth + rate-limited Gemini storage advisor
│   │   └── quota/               # Storage quota endpoint (cached)
│   ├── dashboard/               # Authenticated storage dashboard
│   ├── email/                   # Sandboxed email & attachment viewer
│   ├── signin/                  # Custom Google OAuth sign-in page
│   ├── privacy/                 # Privacy policy
│   ├── terms/                   # Terms of service
│   └── page.tsx                 # Landing page
├── components/dashboard/        # Dashboard UI panels
├── hooks/                       # Client hooks calling server-side API routes
└── lib/
    ├── auth.ts                  # NextAuth config, token refresh, requireGoogleAuth
    ├── cache.ts                 # User-scoped Redis cache + rate limiter
    ├── formatters.ts            # Size & file icon/reason helpers
    ├── redis.ts                 # Upstash Redis client
    └── types.ts                 # Shared TypeScript interfaces
```

---

## License

MIT
