# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js (App Router, TypeScript) on Vercel's free plan, Supabase Postgres (free plan) for data, Google Drive (owner's account, connected once via OAuth) for file storage, YouTube Data API for metrics, GitHub Actions for the hourly job (Vercel's free cron only runs daily). Chosen because the owner already has Vercel, Supabase and Google Cloud accounts and wants $0 running cost.

## Users

Two people, one shared link, no login:

- **The producer (owner):** makes book-storytelling videos for one client. Uses the dashboard to start a video, add the reference link, script, intro, outro, generated voice and final video, then paste published links. Often on a phone.
- **The client:** owns the YouTube, Instagram and Facebook channels and the ElevenLabs voice clone. Opens the link to see progress, listen to the voice and watch the cut, and approves with one tap. Mostly on a phone, not technical.

## Product Purpose

One place where a video's production is visible from start to published, and where the client can approve work without email back-and-forth. Success: the client understands what's happening and what's needed from him in a glance, and approving takes one tap.

## Operating Context

- Each video is a "project": a ~10-minute book-storytelling video, plus short clips cut from it.
- Steps (any order, one highlighted "next step"): Reference video link → Script → Intro → Outro → Voice (full ElevenLabs narration) → Final video → Publish (paste links).
- Approvals (one big tap, e.g. "Sounds good, approved"): Script, Voice, Final video. Never blocking.
- Published on YouTube, Instagram, Facebook (long video + shorts/reels). Shorts are only links, attached to their parent video.
- Files live in a Google Drive folder per project. After publishing: script, intro, outro and voice files are deleted at once; the final video is deleted 3 days later. Script text is kept in the database forever, along with links and metrics.
- Metrics: YouTube views/likes/comments fetched automatically every hour. Instagram and Facebook numbers are typed in by hand by the producer.

## Capabilities and Constraints

- Plan: 100 minutes of **generated voice** per billing month. Only voice duration counts (read from the uploaded audio; newest upload replaces older). Minutes count in the month the video is published. Billing months run from the 13th to the 12th, starting 13 Dec 2026. Going over shows a warning, never blocks. No carry-over.
- No login and no access restriction: anyone with the link can view, upload and change everything. Owner's explicit choice.
- One client only.
- Large uploads (final video ~1 GB) go directly from the browser to Google Drive.
- Mobile-first, must also work properly on desktop.

## Brand Commitments

- Product name shown in the UI: "Dashboard".
- Simplicity and ease of understanding are the top priority, above features.

## Evidence on Hand

No real projects, scripts or metrics yet. Any sample content during development is synthetic.

## Product Principles

1. One glance tells you where things stand and what's next.
2. Every action is the single obvious button on the screen where it's needed.
3. The client never needs instructions.
4. Numbers that matter (minutes left, views) are big and plain; everything else steps back.

## Accessibility & Inclusion

Large touch targets, readable text on small phones, honors system dark mode and reduced motion.
