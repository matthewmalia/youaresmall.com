# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**You Are Small** is a minimalist, cinematic web experience that presents curated NASA space imagery through a terminal-style interface. It is a portfolio piece — not a product. The goal is emotional impact through restraint, pacing, and scale.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- Framer Motion (cinematic image transitions and motion effects)
- Tailwind CSS 4
- JetBrains Mono (monospace typography)
- TypeScript

## Architecture

The app is a linear, session-based experience with these phases:

1. **Terminal boot** — typed text on black background
2. **Image sequence** — 8–11 curated NASA images, each with fade-in → stillness → slow cinematic motion → fade-out lifecycle (~32s per image)
3. **Terminal close** — closing typewriter sequence
4. **Epilogue** — session summary, share button, replay CTA

### Key Systems

- **Terminal renderer** (`Typewriter.tsx`) — monospaced typewriter text effect with cursor blink
- **Session orchestrator** (`Session.tsx`, `useSessionState.ts`) — state machine managing phase transitions (loading → boot → imagery → closing → epilogue)
- **Image sequence controller** (`ImageSequence.tsx`, `ImageStage.tsx`) — manages per-image lifecycle phases (fade-in, stillness, motion, fade-out) with auto-advance and keyboard/touch skip
- **Motion engine** (`CinematicImage.tsx`, `motion-presets.ts`) — 6 Framer Motion presets (zoom-in/out, pan-left/right, drift-up/down)
- **Overlay system** (`Overlay.tsx`, `overlay-messages.ts`) — sparse procedural messages on ~15% of transitions
- **Image pipeline** (`scripts/curate-images.ts`) — fetches from NASA Image and Video Library API, filters by resolution/aspect ratio/keywords, scores quality, writes to `data/image-pool.json`
- **Session assembler** (`session-assembler.ts`) — weighted category sampling with minimums (5 nebula, 2 deep-cosmos, 1 planetary) and narrative pacing

### API Routes

- `GET /api/session` — assembles and returns a randomized image session from the curated pool

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run curate` — refresh image pool from NASA API (requires `NASA_API_KEY` in `.env.local`)

## Design Constraints

- Full black background, off-white text only
- No visible navigation, no UI chrome
- Keyboard-first (Space/Enter/Right Arrow to advance); touch to skip on mobile
- Cursor hidden during imagery
- No abrupt transitions — all motion is slow, smooth, cinematic
- Overlay messages use system/procedural tone, never emotionally direct

## Image Source

- NASA Image and Video Library API (`images-api.nasa.gov`)
- Images cached in `data/image-pool.json` with metadata (nasa_id, URL, dimensions, category, score)
- Pool filters: resolution ≥4000px preferred, aspect ratio 1.4–2.2, negative keyword blacklist
- Three categories: nebula, deep-cosmos, planetary

## Environment Variables

- `NASA_API_KEY` — used only by `npm run curate` script (not needed at runtime; set `DEMO_KEY` for development)

## Todo

- [ ] LLM session summary epilogue — integrate Claude API (or similar) to generate a personalized summary of the images the viewer saw, replacing the current static epilogue text
