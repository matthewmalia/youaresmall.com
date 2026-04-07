# You Are Small

A minimalist, cinematic web experience that presents curated NASA space imagery through a terminal-style interface.

## Setup

```bash
npm install
```

### Environment Variables

Create a `.env.local` file:

```
NASA_API_KEY=DEMO_KEY
```

The API key is only used by the image curation script. `DEMO_KEY` works for development but has rate limits — get a free key at [api.nasa.gov](https://api.nasa.gov/) for heavier use.

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Image Curation

The app serves images from a pre-curated pool (`data/image-pool.json`). To refresh the pool from NASA's API:

```bash
npm run curate
```

This fetches from the NASA Image and Video Library, filters by resolution, aspect ratio, and content, scores each image, and writes the results to the pool file.

## Production Build

```bash
npm run build
npm run start
```

## How It Works

The experience is a linear sequence:

1. **Boot** — terminal-style typewriter text on a black screen
2. **Imagery** — 8–11 NASA images, each with a fade-in → stillness → slow cinematic motion → fade-out lifecycle
3. **Close** — terminal closing message
4. **Epilogue** — session summary with share and replay options

Navigation: **Space**, **Enter**, or **Right Arrow** to advance. **Touch** to skip on mobile.

## Tech Stack

- [Next.js](https://nextjs.org) (App Router)
- [Framer Motion](https://motion.dev)
- [Tailwind CSS](https://tailwindcss.com)
- TypeScript
