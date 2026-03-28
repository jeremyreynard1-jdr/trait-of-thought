# Trait of Thought

*Your thoughts, scattered. Your actions, clear.*

A joyous note-taking app for scattered thinkers. Capture thoughts via text or voice, and AI automatically organizes them and extracts actionable to-dos.

## Features

- **Instant capture** — Text or voice, zero friction
- **AI processing** — Claude Haiku auto-tags, categorizes, and extracts actions
- **Offline-first** — Works without internet, syncs when connected
- **Voice notes** — Browser-native transcription + audio playback
- **Actions view** — All your to-dos in one place
- **Slack import** — Pull in self-messages from Slack
- **PWA** — Install on phone or desktop home screen

## Getting Started

```bash
npm install
cp .env.example .env
# Add your Anthropic API key to .env
npm run dev
```

Open [http://localhost:3847](http://localhost:3847)

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key for Claude Haiku |
| `PORT` | No | Dev server port (default: 3847) |

## Deploy to Vercel

```bash
vercel
```

Set `ANTHROPIC_API_KEY` in your Vercel project environment variables.

## Tech Stack

- Next.js 15 (App Router)
- TypeScript + Tailwind CSS v4
- Claude Haiku for AI processing
- IndexedDB for offline storage
- Web Speech API for voice transcription
- Service Worker for PWA/offline support
