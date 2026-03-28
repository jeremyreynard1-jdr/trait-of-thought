# Trait of Thought

## What It Does
A joyous note-taking app for scattered thinkers. Capture thoughts via text or voice, AI auto-organizes them, and extracts actionable to-dos.

## Tech Stack
- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS v4
- **Language:** TypeScript
- **AI:** Claude Haiku (claude-haiku-4-5-20251001) for auto-tagging and action extraction
- **Storage:** IndexedDB (offline-first), Supabase (cloud sync — planned)
- **Voice:** Web Speech API (browser-native, free, no API key)
- **PWA:** Service worker for offline capture, installable on mobile + desktop

## Architecture
- Offline-first: all thoughts save to IndexedDB immediately, sync later
- AI processing happens in background via `/api/process` route
- Voice capture uses Web Speech API for transcription + MediaRecorder for audio
- Warm, earthy color palette (not generic SaaS blue)
- Fonts: DM Sans (body), Fraunces (display), JetBrains Mono (code)

## Key Decisions
- Using browser Web Speech API instead of Whisper to avoid extra API keys
- IndexedDB for offline storage — thoughts never lost due to bad connection
- Haiku chosen for cost (~$0.001/note) per user's preference
- Port: 3847

## Integrations (v1)
- Slack: read self-messages from Glue Club workspace
- Google Drive / Apple Notes: deferred to v2
