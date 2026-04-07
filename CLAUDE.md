# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**You Are Small** is a minimalist, cinematic web experience that presents curated NASA space imagery through a terminal-style interface. It is a portfolio piece — not a product. The goal is emotional impact through restraint, pacing, and scale.

## Tech Stack (per PRD)

- Next.js (App Router)
- Server-side API proxy for NASA image APIs
- Framer Motion or custom animation system
- Monospace typography (IBM Plex Mono, JetBrains Mono, or Space Mono)

## Architecture

The app is a linear, session-based experience with these phases:

1. **Terminal boot** — typed text on black background
2. **Image sequence** — 8–11 curated NASA images, each with fade-in → stillness → slow cinematic motion → fade-out lifecycle (~25–30s per image)
3. **Completion** — terminal-style closing message
4. **Epilogue** — LLM-generated session summary, share interface, replay CTA

Key systems to build:
- **Terminal renderer** — monospaced typewriter text effect
- **Image sequence controller** — manages image lifecycle phases (fade, stillness, motion, fade-out) and session progression
- **Overlay system** — sparse terminal messages appearing on ~10–20% of transitions
- **Motion engine** — slow zoom/pan/drift effects on images
- **Image pipeline** — query pack system fetching from NASA Image and Video Library API with filtering (resolution ≥4000px preferred, aspect ratio 1.4–2.2, negative keyword filtering) and quality scoring

## Design Constraints

- Full black background, off-white text only
- No visible navigation, no UI chrome
- Keyboard-first (Space/Enter/Right Arrow to advance)
- Cursor hidden during imagery
- No abrupt transitions — all motion is slow, smooth, cinematic
- Overlay messages use system/procedural tone, never emotionally direct

## Image Source

- Primary: NASA Image and Video Library API (`images-api.nasa.gov`)
- Secondary/optional: EPIC Earth imagery
- Images cached in a curated pool with metadata (nasa_id, URL, dimensions, category, score)
- Sessions assembled with narrative pacing and category diversity requirements

## Todo

- [ ] LLM session summary epilogue — integrate Claude API (or similar) to generate a personalized summary of the images the viewer saw, replacing the current static epilogue text
