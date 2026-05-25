# GhostSpace

> **Reclaim your cloud storage. Silently.**

GhostSpace is a dark-themed storage intelligence dashboard that connects to your Google account and surfaces exactly what's eating your Gmail and Google Drive storage — then lets you nuke it.

---

## Deployed Link: 
https://ghost-space.vercel.app/

---
## What it does

- Scans Gmail for large attachments, promotions, and spam
- Analyzes Google Drive for large, duplicate, and cleanup-candidate files
- Shows a real-time storage breakdown across Gmail, Drive, and Photos
- Lets you bulk-delete emails and Drive files directly from the dashboard
- Tracks how much space you've freed in a session
- Caches all API responses in **Redis** so repeat scans are instant and API quota stays low

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) |
| Auth | NextAuth.js (Google OAuth) |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Fonts | Syne · DM Mono |
| API | Gmail API · Google Drive API · Google OAuth2 API |
| Caching | **Redis** (via `ioredis`) |
| Deployment | Vercel (recommended) |

---

## Redis Caching

All Gmail and Drive API responses are cached in Redis to avoid hitting Google's rate limits on every page load or refresh.

**What gets cached:**

- Heavy email list (`/gmail/v1/users/me/messages` with large attachment filter)
- Promotions and spam email batches
- Drive file listings and metadata
- Storage quota (`/oauth2/v1/tokeninfo` + Drive quota endpoint)

**Cache strategy:**

- Keys are namespaced by user session (e.g. `ghostspace:email:heavy:<userId>`)
- TTL is set per data type — quota data expires in 5 minutes, email/file lists in 15 minutes
- On "Refresh Scan", the cache is busted and fresh data is fetched

**Setup:**

```bash
# Local Redis
redis-server

# Or use a managed instance (Upstash, Railway, Redis Cloud)
# and set the connection URL in your env
```

```env
REDIS_URL=redis://localhost:6379
# or
REDIS_URL=rediss://:password@your-upstash-url:6380
```

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/Uzrakhan/GhostSpace
cd ghostspace
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# NextAuth
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Redis
REDIS_URL=redis://localhost:6379
```

### 4. Configure Google OAuth

Go to [Google Cloud Console](https://console.cloud.google.com/) and:

- Create a project
- Enable **Gmail API** and **Google Drive API**
- Create OAuth 2.0 credentials (Web application)
- Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI
- Add the following scopes:
  - `https://www.googleapis.com/auth/gmail.modify`
  - `https://www.googleapis.com/auth/drive`
  - `https://www.googleapis.com/auth/userinfo.email`

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
ghostspace/
├── app/
│   ├── api/
│   │   └── auth/          # NextAuth route handler
│   ├── dashboard/         # Main dashboard page
│   └── page.tsx           # Landing page
├── components/
│   └── dashboard/         # All dashboard UI panels
│       ├── StorageOverview.tsx
│       ├── EmailCleanerPanel.tsx
│       ├── DriveUsagePanel.tsx
│       ├── DriveBulkDelete.tsx
│       ├── SenderAnalysis.tsx
│       ├── StorageGoalTracker.tsx
│       └── ...
├── hooks/
│   ├── useEmailData.ts    # Gmail fetching + state
│   ├── useDriveData.ts    # Drive fetching + state
│   └── useStorageQuota.ts # Quota fetching + derived stats
├── lib/
│   ├── redis.ts           # Redis client (ioredis)
│   ├── cache.ts           # Cache get/set helpers with TTL
│   └── formatters.ts      # formatSize, getFileIcon, getCleanupReason
└── .env.local
```

---

## Dashboard Panels

| Panel | Description |
|---|---|
| Storage Overview | Used vs available across all Google services |
| Recovery Panel | Top opportunities ranked by recoverable bytes |
| Storage Goal Tracker | Progress bar toward your target usage % |
| Stats Grid | Inbox / Promotions / Social / Spam counts |
| Sender Analysis | Which senders are costing you the most space |
| Drive Usage Panel | Drive breakdown with file type distribution |
| Largest Files Panel | Top Drive files by size |
| Drive Bulk Delete | Select and delete Drive files in one shot |
| Cleanup Candidates | Files flagged as safe to delete (old, unused) |
| Duplicate Storage | Duplicate files wasting space |
| Email Cleaner | Paginated email list with bulk trash/undo |
| Photos Cleanup Guide | Estimated Photos usage with manual cleanup link |
| Videos Panel | Video file stats from Photos/Drive analytics |

---

## Privacy

GhostSpace operates entirely in your session.

- No email content is stored anywhere
- No data is sent to any third-party server
- Redis cache is keyed by your session and expires automatically
- All Google API calls are made server-side using your OAuth token
- You can revoke access at any time from [myaccount.google.com/permissions](https://myaccount.google.com/permissions)

---

## License

MIT — do whatever you want with it.

---

*GhostSpace · 2026 · Read-only · Your data stays yours*