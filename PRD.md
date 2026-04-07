# 🌌 Product Requirements Document

## **You Are Small — Cosmic Terminal**

## 1. Overview

**You Are Small** is a minimalist, immersive web experience that presents curated NASA space imagery through a controlled, cinematic terminal interface. The purpose is to create a quiet moment of perspective and scale.

This project is a creative and technical expression of:

- Motion design
- Emotional UX
- Narrative interaction
- Systems thinking
- Technical craftsmanship

It is not a productivity or wellness product. It is a digital artifact.

## 2. Vision

Create a cold, elegant, and restrained experience that feels like a machine recalibrating human perception.

The experience should:

- Feel intelligent, precise, and controlled
- Avoid overt emotional language
- Nod to existential scale without being heavy-handed
- Use silence and pacing as primary tools
- Allow space imagery to carry the emotional weight

The system is more comforting than threatening, but the only feeling of threat comes from the scale of the images being presented. Find comfort in the reality that you are small.

## 3. Goals

### Primary goals

1. Showcase design and engineering craft.
2. Demonstrate mastery of motion, pacing, and restraint.
3. Build a unique, memorable portfolio piece.
4. Create an immersive and differentiated interaction.

### Secondary goals

1. Explore narrative and emotional interaction in software.
2. Experiment with minimalist UI and temporal UX.
3. Develop a reusable animation and storytelling system.

## 4. Non-Goals

This project will not:

- Monetize users.
- Collect personal data.
- Require accounts.
- Provide traditional therapy or wellness content.
- Function as a gallery or educational product.

## 5. Target Audience

Primary:

- Design-forward founders
- Engineers and product leaders
- Creators and knowledge workers
- People who appreciate minimalism and thoughtful UX

Secondary:

- General public encountering the site organically.

## 6. Core Experience

The experience is a linear, cinematic session composed of:

1. Terminal boot sequence
2. Curated space imagery
3. Subtle system overlays
4. Controlled pacing
5. Session completion

Users may interrupt pacing but the system controls default timing.

## 7. Interaction Principles

### 7.1 Minimalism

- No visible navigation
- No UI chrome
- Keyboard-first interaction
- Cursor hidden during imagery

### 7.2 Controlled pacing

- The system sets the rhythm.
- Images display for 25–30 seconds by default.
- Users may skip forward.

### 7.3 Silence

- Text is sparse and purposeful.
- Most images contain no overlays.

### 7.4 Precision

- Motion and timing are deliberate and consistent.

## 8. User Journey

### Step 1 — Arrival

User lands on a black screen.

No branding or clutter.

### Step 2 — Terminal Boot

White monospaced text types on a black background.

Example direction (to be refined):

> initializing perspective protocol\
> scanning local conditions\
> distortion detected\
> recalibration recommended\
> preparing reference environment\
> stand by

The final line pauses before transition.

### Step 3 — First Image

The screen fades to black and transitions to the first image.

### Step 4 — Image Sequence

Each image follows a controlled lifecycle:

#### Phase A — Fade in (2–3 seconds)

- No motion.
- No overlay.
- User orients to scale.

#### Phase B — Stillness (\~10 seconds)

The image remains static.

#### Phase C — Motion (\~15–20 seconds)

Slow cinematic movement:

- Gentle zoom or pan
- Almost imperceptible speed

#### Phase D — Fade to black (\~3 seconds)

Short pause before next image.

#### Phase E — Optional transition messages (randomly appears 10-20% of transitions)

Small terminal-style message appears:

- Types quickly.
- Remains for \~2 seconds.
- Fades away.

Examples:

> expanding frame of reference
>
> keep going

### Step 5 — Completion

After the final image:

> calibration complete\
> perspective restored\
> you are small

Fade to black.

Session ends.

### Step 6 — Epilogue

After the session is complete, user receives a session debrief which includes:

- An LLM-customized summary of the "journey" the user just took, based on the details available about each image they saw during their session.
- A message that every session is unique.
- An easy to use share interface.
- A "Start new session" CTA

## 9. Overlay Messaging Strategy

Overlays appear on approximately 10–20% of images.

They should:

- Be sparse
- Be procedural or motivational
- Avoid emotional directness
- Maintain system tone

Example library:

- expanding frame of reference
- current scale: limited
- updating…
- reference adjusted
- continue
- context expanded
- keep going
- look beyond the sky
- look up

## 10. Visual Design

### 10.1 Color

- Primary: black
- Secondary: off-white
- No accent colors in MVP

### 10.2 Typography

Candidates:

- IBM Plex Mono
- JetBrains Mono
- Space Mono

Characteristics:

- High legibility
- Generous spacing
- Slightly reduced brightness.

### 10.3 Layout

- Full-screen imagery
- Text outputs in center
- No borders or frames.

## 11. Motion and Animation

### Key principles

- Slow
- Smooth
- Cinematic
- No abrupt transitions

### Motion types

- Slow zoom toward focal points
- Horizontal drift
- Vertical reveal
- Minimal parallax.

### Timing

- Image duration: 25–30 seconds.

## 12. Content Strategy

Images will be curated and pre-fetched to avoid:

- Videos
- Low-resolution media
- Overly stylized or gimmicky imagery.

Preferred categories:

- Deep field
- Galaxy clusters
- Nebulae with strong negative space
- Large-scale cosmic structures.

## 13. Image Acquisition and Quality Control System

The goal of the image pipeline is to maximize visual quality, consistency, and cinematic impact. The system should prioritize curated, high-resolution imagery of large cosmic objects, nebulae, and planetary scale views.

This system balances automation with strong editorial control.

### 13.1 Core Principles

- Quality over randomness
- Cinematic composition
- Consistent emotional tone
- Curated diversity across sessions
- Stable and repeatable output

The experience should feel intentional, not algorithmically chaotic.

### 13.2 Primary Image Source

Primary source: NASA Image and Video Library API.

This API allows search-based retrieval across a large archive of NASA-owned media. It supports filtering by keywords, media type, and metadata fields.

Secondary (optional): EPIC Earth imagery for rare "home" moments.

APOD may be used sparingly but should be filtered to ensure media\_type=image and avoid copyrighted material.

### 13.3 Query Pack System

Image retrieval will be driven by curated query packs that define the aesthetic direction.

Each pack contains:

- Core search keywords
- Boost keywords
- Negative keyword filters

#### Pack A — Deep Cosmos

Keywords:

- galaxy
- galaxy cluster
- deep field
- jwst
- hubble

Boost:

- NGC
- Messier
- spiral
- elliptical

#### Pack B — Nebula

Keywords:

- nebula
- supernova remnant
- stellar nursery

Boost:

- filament
- pillar
- emission

#### Pack C — Planets and Moons

Keywords:

- saturn
- jupiter
- neptune
- uranus
- venus
- mars
- moon
- europa
- titan

Boost:

- rings
- crescent
- terminator

#### Global Negative Filters

Reject images containing:

- astronaut
- crew
- rocket
- launch
- facility
- patch
- logo
- diagram
- infographic

This prevents off-brand or documentary-style imagery.

### 13.4 Hard Filtering Rules

All candidate images must pass strict gating.

#### Media type

- Only static images
- No video

#### Resolution

Minimum acceptable long edge:

- Target: ≥ 4000px
- Absolute fallback: ≥ 2500px

#### Aspect ratio

Preferred:

- Cinematic landscape
- Between 1.4 and 2.2

Reject:

- Extreme portrait
- Narrow crops

### 13.5 Asset Inspection

For each candidate:

- Retrieve asset manifest by nasa\_id
- Select highest-resolution image
- Ignore thumbnails
- Validate format and dimensions

This step ensures consistent cinematic presentation.

### 13.6 Quality Scoring

Images that pass filtering will be ranked.

Scoring factors:

#### Resolution score

Higher resolution receives priority.

#### Cosmic scale score

Boost if metadata contains:

- jwst
- hubble
- deep field
- nebula
- cluster

#### Composition score

Based on:

- Aspect ratio
- Contrast
- Negative space

#### Variety score

Penalize repeated targets or missions.

### 13.7 Session Assembly

Each session should feel curated and intentional.

Rules:

- 8–11 images
- Minimum:
  - 5 nebula
  - 2 deep-cosmos
  - 1 planetary

Avoid:

- More than 2 images of the same object

Narrative pacing:

1. Strong opening image
2. Expansion and scale
3. Deep quiet mid-session
4. Controlled emotional release

### 13.8 Stability and Caching

Approved images will be cached in a curated pool.

Stored data:

- nasa\_id
- asset URL
- width and height
- pack category
- score

This enables:

- Stable sessions
- Faster load times
- Editorial control

The pool should refresh periodically.

### 13.9 Fallback Strategy

If high-quality images are insufficient:

- Expand keyword scope
- Lower resolution threshold slightly
- Maintain aspect ratio and media standards

Quality should always take priority.

## 14. Interaction Controls

Keyboard:

- Space / Enter / Right Arrow → next image
- Optional: Left Arrow → previous.

Mouse:

- Scroll triggers progression.

## 15. Technical Architecture (MVP)

Recommended stack:

- Next.js (App Router)
- Server-side API proxy
- Image preloading and caching
- Animation via Framer Motion or custom.

Key components:

- Terminal renderer
- Image sequence controller
- Overlay system
- Motion engine.

## 16. Performance Requirements

- Seamless transitions.
- No visible loading.
- Preload next image during viewing.
- Use progressive image loading.

## 17. Metrics of Success (Creative)

Qualitative success:

- Strong emotional impact.
- Memorable and shareable.
- Positive design and engineering feedback.
- Demonstrates taste and restraint.

## 18. Future Exploration (Out of Scope)

Potential later:

- Multiple system modes.
- Different tone settings.
- Installation or gallery mode.
- Generative cosmic storytelling.
- Ambient or long-duration sessions.

## 19. Risks

- Overdesigning or adding too much UI.
- Messaging becoming heavy or cliché.
- Performance degradation with large imagery.
- Losing emotional impact through excess.

Mitigation:

- Maintain strong editorial discipline.

