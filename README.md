# TruthTrack AI

An editorial-grade AI-powered news verification, investigation tracking, and media-literacy platform built for a Computer Science science exhibition.

## Key Features

- **Editorial Dashboard & Analytics**: Live KPIs and Recharts visualizations computed directly from workspace records (with clearly labeled sample demonstration records that can be removed anytime).
- **AI News Detector**: 10-dimension analysis of headlines, full articles, social media posts, and uploaded text documents powered by the server-side Gemini API.
- **URL Analyzer**: Safely retrieves readable article text from public URLs (blocking loopback and private network targets) before analyzing claims.
- **Image & Media Analyzer**: Visual description, OCR text extraction, and claim comparison with honest boundaries of visual verification.
- **Cross-Source Verification**: Uses live Gemini Google Search grounding to display genuine citation links when available—never inventing sources.
- **News Tracker & Investigation Reports**: Track suspicious reports with IDs, separate workflow statuses vs. factual verdicts, reviewer notes, evidence links, CSV export, and printable PDF dossiers.
- **TruthBot AI Assistant**: Interactive multi-turn media-literacy chat.
- **Learning Center & Interactive Quiz**: 7 structured guides and an 8-question scored quiz with progress tracking.
- **User Accounts & Admin Panel**: Salted `scrypt` password hashing, in-memory Bearer token authentication, first-run admin setup, moderation, announcements, and activity audit logs.
- **English / Urdu (RTL) & Light / Dark Themes**.

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env`):
   - `GEMINI_API_KEY`: Required for all live AI features (configured automatically in AI Studio via **Settings > Secrets**).
   - `TRUTHTRACK_ADMIN_PASSCODE` *(optional)*: Overrides the in-app one-time first-run Admin Panel setup.
3. Run the development server:
   ```bash
   npm run dev
   ```
   The full-stack Express + Vite server listens on port `3000`.

## Production Build & Deployment

```bash
npm run build
NODE_ENV=production npm start
```

> **Note on Storage**: Because Firebase setup was declined during initial setup, user accounts and admin audit logs persist locally in `data/truthtrack-server-store.json`, while workspace analyses, tracker reports, notifications, and quiz progress persist in browser `localStorage` (with JSON export/import backup in **Settings**). Connect Firebase Firestore or Supabase when multi-device cloud sync is needed.
