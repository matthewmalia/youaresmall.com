import fs from "fs";
import path from "path";

interface NasaSearchResult {
  collection: {
    items: Array<{
      data: Array<{
        nasa_id: string;
        title: string;
        description?: string;
        keywords?: string[];
        media_type: string;
      }>;
      links?: Array<{
        href: string;
        rel: string;
        render?: string;
      }>;
      href: string; // asset manifest URL
    }>;
  };
}

interface PoolImage {
  nasa_id: string;
  title: string;
  url: string;
  thumb_url: string;
  width: number;
  height: number;
  category: "deep-cosmos" | "nebula" | "planetary";
  score: number;
  fileSize: number;
}

const QUERY_PACKS: Array<{
  category: PoolImage["category"];
  keywords: string[];
  boostTerms: string[];
}> = [
  {
    category: "deep-cosmos",
    keywords: [
      "deep field",
      "galaxy cluster",
      "hubble deep",
      "distant galaxies",
      "cosmic web",
      "interacting galaxies",
      "gravitational lens",
      "cosmic cliff",
      "frontier fields",
    ],
    boostTerms: ["deep", "distant", "cosmic", "universe", "billion"],
  },
  {
    category: "nebula",
    keywords: [
      "nebula",
      "pillars of creation",
      "carina nebula",
      "orion nebula",
      "supernova remnant",
      "stellar nursery",
      "emission nebula",
      "planetary nebula",
      "reflection nebula",
    ],
    boostTerms: ["nebula", "stellar", "star-forming", "light-year"],
  },
  {
    category: "planetary",
    keywords: [
      "jupiter atmosphere",
      "saturn rings",
      "earth from space",
      "jupiter great red spot",
      "saturn cassini",
      "earth blue marble",
      "jupiter juno",
      "saturn hexagon",
    ],
    boostTerms: ["planet", "atmosphere", "rings", "cassini", "juno"],
  },
];

// Step 1: Two-tier negative keyword system
const NEGATIVE_KEYWORDS_ANYWHERE = [
  "astronaut",
  "crew",
  "rocket",
  "launch",
  "facility",
  "patch",
  "logo",
  "diagram",
  "infographic",
  "portrait",
  "ceremony",
  "award",
  "illustration",
  "artist",
  "concept",
  "selfie",
  "group photo",
  "chart",
  "graph",
  "spectrum",
  "spectra",
  "spectral",
  "spectrograph",
  "schematic",
  "blueprint",
  "cutaway",
  "cross-section",
  "cross section",
  "animation",
  "simulated",
  "simulation",
  "rendering",
  "rendered",
  "cartoon",
  "poster",
  "brochure",
  "banner",
  "timeline",
  "insignia",
  "emblem",
  "instrument",
  "detector",
  "sensor",
  "clean room",
  "laboratory",
  "test chamber",
  "antenna",
  "solar panel",
  "spacecraft bus",
  "false color",
  "false-color",
  "press conference",
  "training",
  "mission control",
  "senator",
  "congressman",
  "administrator",
  "keynote",
  "address",
  "consortium",
  "grant",
  "conference",
  "meeting",
  "dosage",
  "radiation",
  "estimated",
  "project gemini",
  "gemini spacecraft",
  "apollo mission",
  "apollo program",
  "apollo spacecraft",
  "skylab",
];

const NEGATIVE_KEYWORDS_TITLE_ONLY = [
  "map",
  "graphic",
  "model",
  "probe",
  "history of",
  "3-d",
  "3d",
  "imager",
  "circulation",
  "cylindrical",
  "kennedy space center",
  "earth observations",
  "earth-sky",
  "sts-",
  "sts0",
];

// Step 6: Iconic subjects for bonus scoring
const ICONIC_SUBJECTS = [
  "pillars of creation",
  "carina nebula",
  "eagle nebula",
  "orion nebula",
  "crab nebula",
  "sombrero galaxy",
  "andromeda",
  "whirlpool galaxy",
];

// NASA ID prefixes that indicate facility/people photos, not space imagery
const REJECTED_ID_PREFIXES = [
  "ksc-",
  "jsc",
  "arc-",
  "nhq",
  "sts0",
  "s65-",
  "s66-",
  "s67-",
  "s68-",
  "s69-",
];

// Step 6: Cinematic signal terms for scoring
const CINEMATIC_SIGNALS = [
  "hubble",
  "webb",
  "james webb",
  "spitzer",
  "chandra",
  "infrared",
  "visible light",
  "deep field",
  "wide field",
  // Observatories
  "herschel",
  "alma",
  "subaru",
  "keck",
  "very large telescope",
  // Imaging modes
  "ultraviolet",
  "x-ray",
  "composite",
  "mosaic",
  "panorama",
  "multi-wavelength",
  // Subject descriptors
  "stellar nursery",
  "star-forming region",
  "interacting galaxies",
  "gravitational lens",
  "cosmic cliff",
  "emission nebula",
  // Programs
  "heritage",
  "frontier fields",
  "cosmic evolution",
  // Additional observatories
  "planck",
  "gemini observatory",
];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(
  url: string,
  retries = 3
): Promise<Response | null> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch(url);
      if (res.status === 429) {
        console.log("  Rate limited, waiting 60s...");
        await sleep(60000);
        continue;
      }
      if (!res.ok) {
        console.log(`  HTTP ${res.status} for ${url}`);
        return null;
      }
      return res;
    } catch (e) {
      console.log(`  Fetch error (attempt ${attempt + 1}): ${e}`);
      await sleep(5000);
    }
  }
  return null;
}

// Step 1: Updated to use two-tier filtering
function matchesNegativeKeywords(item: {
  title: string;
  description?: string;
  keywords?: string[];
}): boolean {
  const allText = [
    item.title,
    item.description || "",
    ...(item.keywords || []),
  ]
    .join(" ")
    .toLowerCase();

  if (NEGATIVE_KEYWORDS_ANYWHERE.some((neg) => allText.includes(neg))) {
    return true;
  }

  const titleLower = item.title.toLowerCase();
  if (NEGATIVE_KEYWORDS_TITLE_ONLY.some((neg) => titleLower.includes(neg))) {
    return true;
  }

  return false;
}

// Step 5: Title normalization for deduplication
function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Step 6: Content-based category inference
function inferCategory(
  title: string,
  description: string
): PoolImage["category"] | null {
  const text = `${title} ${description}`.toLowerCase();
  const titleLower = title.toLowerCase();

  const planetarySignals = [
    "uranus",
    "mars",
    "jupiter",
    "saturn",
    "venus",
    "earth",
    "mercury",
    "neptune",
    "pluto",
    "moon",
    "ceres",
    "titan",
  ];
  if (planetarySignals.some((s) => titleLower.includes(s))) {
    return "planetary";
  }

  const nebulaSignals = ["nebula", "supernova", "remnant", "pillars"];
  if (nebulaSignals.some((s) => titleLower.includes(s))) {
    return "nebula";
  }

  const deepCosmosSignals = [
    "galaxy",
    "galaxies",
    "deep field",
    "cluster",
    "cosmic",
  ];
  if (deepCosmosSignals.some((s) => titleLower.includes(s))) {
    return "deep-cosmos";
  }

  return null;
}

// Step 4: Redesigned scoring system
function scoreImage(
  image: {
    nasa_id: string;
    title: string;
    description?: string;
    fileSize: number;
  },
  category: PoolImage["category"],
  boostTerms: string[]
): number {
  let score = 0;
  const text = `${image.title} ${image.description || ""}`.toLowerCase();

  // File size quality (0-30)
  if (image.fileSize > 5_000_000) score += 30;
  else if (image.fileSize > 2_000_000) score += 25;
  else if (image.fileSize > 1_000_000) score += 20;
  else score += 5; // > 500KB (guaranteed by filter)

  // Cinematic signals (0-25)
  const cinematicCount = CINEMATIC_SIGNALS.filter((s) =>
    text.includes(s)
  ).length;
  score += Math.min(25, cinematicCount * 5);

  // Category boost terms (0-20)
  const boostCount = boostTerms.filter((t) => text.includes(t)).length;
  score += Math.min(20, boostCount * 5);

  // Iconic subject bonus (0-15)
  if (ICONIC_SUBJECTS.some((s) => text.includes(s))) {
    score += 15;
  }

  // Description richness (0-10)
  const descLen = (image.description || "").length;
  if (descLen > 500) score += 10;
  else if (descLen > 200) score += 5;

  // Provenance scoring (0-30)
  const idLower = image.nasa_id.toLowerCase();
  if (idLower.startsWith("gsfc_") || idLower.includes("potw")) {
    score += 10;
  }
  if (text.includes("james webb space telescope") || text.includes("jwst")) {
    score += 10;
  }
  if (text.includes("hubble heritage")) {
    score += 10;
  }

  return score;
}

// Step 2 & 3: Get asset info with format filtering and file size check
async function getImageAssetInfo(
  manifestUrl: string
): Promise<{
  origUrl: string;
  thumbUrl: string;
  fileSize: number;
} | null> {
  const res = await fetchWithRetry(manifestUrl);
  if (!res) return null;

  const assets: string[] = await res.json();

  // Step 2: Only accept .jpg, .jpeg, .png — reject .tif, .tiff, .gif, .bmp
  const validFormat = (url: string) => /\.(jpg|jpeg|png)$/i.test(url);

  const origUrl =
    assets.find((a) => a.includes("~orig.") && validFormat(a)) ||
    assets.find((a) => a.includes("~large.") && validFormat(a)) ||
    assets.find((a) => validFormat(a) && !a.includes("~thumb") && !a.includes("~small") && !a.includes("~medium"));

  const thumbUrl =
    assets.find((a) => a.includes("~medium.")) ||
    assets.find((a) => a.includes("~thumb.")) ||
    assets.find((a) => a.includes("~small."));

  if (!origUrl) return null;

  const ensureHttps = (url: string) =>
    url.startsWith("//") ? `https:${url}` : url.replace(/^http:/, "https:");

  const finalOrigUrl = ensureHttps(origUrl);

  // Step 3: HEAD request for file size
  let fileSize = 0;
  try {
    const headRes = await fetch(finalOrigUrl, { method: "HEAD" });
    const contentLength = headRes.headers.get("content-length");
    if (contentLength) {
      fileSize = parseInt(contentLength, 10);
    }
  } catch {
    // If HEAD fails, skip this image
    return null;
  }

  // Reject images < 500KB (charts/diagrams are typically small)
  if (fileSize > 0 && fileSize < 500_000) {
    return null;
  }

  return {
    origUrl: finalOrigUrl,
    thumbUrl: thumbUrl ? ensureHttps(thumbUrl) : finalOrigUrl,
    fileSize,
  };
}

// Curated seed list — iconic NASA images fetched by ID before keyword search
const SEED_IMAGES: Array<{
  nasa_id: string;
  category: PoolImage["category"];
}> = [
  { nasa_id: "GSFC_20171208_Archive_e000842", category: "nebula" },
  { nasa_id: "carina_nebula", category: "nebula" },
  { nasa_id: "PIA03606", category: "nebula" },
  { nasa_id: "GSFC_20171208_Archive_e001464", category: "nebula" },
  { nasa_id: "PIA03678", category: "nebula" },
  { nasa_id: "PIA18164", category: "nebula" },
  { nasa_id: "GSFC_20171208_Archive_e000273", category: "nebula" },
  { nasa_id: "GSFC_20171208_Archive_e001651", category: "deep-cosmos" },
  { nasa_id: "GSFC_20171208_Archive_e000833", category: "deep-cosmos" },
  { nasa_id: "PIA04230", category: "deep-cosmos" },
  { nasa_id: "PIA21376", category: "planetary" },
  { nasa_id: "PIA21778", category: "planetary" },
  { nasa_id: "GSFC_20171208_Archive_e001386", category: "planetary" },
  { nasa_id: "GSFC_20171208_Archive_e002131", category: "planetary" },
  { nasa_id: "PIA12633", category: "planetary" },
];

const SEED_BONUS = 20;
const SCORE_FLOOR = 25;

function loadManualBlocklist(): Set<string> {
  const blocklistPath = path.join(process.cwd(), "data", "manual-blocklist.json");
  try {
    const ids: string[] = JSON.parse(fs.readFileSync(blocklistPath, "utf-8"));
    return new Set(ids);
  } catch {
    return new Set();
  }
}

async function fetchSeedImages(
  allImages: PoolImage[],
  seenIds: Set<string>,
  seenTitles: Set<string>,
  blocklist: Set<string>
): Promise<number> {
  console.log("Fetching seed images...");
  let collected = 0;

  for (const seed of SEED_IMAGES) {
    if (blocklist.has(seed.nasa_id)) {
      console.log(`  Seed: ${seed.nasa_id} — skipped (manual blocklist)`);
      continue;
    }
    console.log(`  Seed: ${seed.nasa_id}`);
    const searchUrl = `https://images-api.nasa.gov/search?nasa_id=${encodeURIComponent(seed.nasa_id)}`;
    const res = await fetchWithRetry(searchUrl);
    if (!res) {
      console.log(`    Search failed, skipping`);
      await sleep(2000);
      continue;
    }

    const data: NasaSearchResult = await res.json();
    const item = data.collection.items[0];
    if (!item) {
      console.log(`    Not found`);
      await sleep(2000);
      continue;
    }

    const info = item.data[0];
    if (!info || seenIds.has(info.nasa_id)) {
      await sleep(2000);
      continue;
    }

    // Seeds bypass negative keyword filtering but still need format/size checks
    const assetInfo = await getImageAssetInfo(item.href);
    await sleep(2000);

    if (!assetInfo) {
      console.log(`    No valid asset found`);
      continue;
    }

    const thumbFromSearch = item.links?.find(
      (l) => l.rel === "preview"
    )?.href;

    const boostTerms =
      QUERY_PACKS.find((p) => p.category === seed.category)?.boostTerms || [];
    const score =
      scoreImage(
        {
          nasa_id: info.nasa_id,
          title: info.title,
          description: info.description,
          fileSize: assetInfo.fileSize,
        },
        seed.category,
        boostTerms
      ) + SEED_BONUS;

    const normTitle = normalizeTitle(info.title);
    seenIds.add(info.nasa_id);
    seenTitles.add(normTitle);
    allImages.push({
      nasa_id: info.nasa_id,
      title: info.title,
      url: assetInfo.origUrl,
      thumb_url: thumbFromSearch || assetInfo.thumbUrl,
      width: 0,
      height: 0,
      category: seed.category,
      score,
      fileSize: assetInfo.fileSize,
    });
    collected++;
    console.log(`    ✓ ${info.title} (score: ${score})`);
  }

  return collected;
}

async function main() {
  console.log("Starting image curation...\n");

  const blocklist = loadManualBlocklist();
  if (blocklist.size > 0) {
    console.log(`Manual blocklist: ${blocklist.size} IDs loaded\n`);
  }

  const allImages: PoolImage[] = [];
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();

  // Step 7: Fetch seed images first
  const seedCount = await fetchSeedImages(allImages, seenIds, seenTitles, blocklist);
  console.log(`\nCollected ${seedCount}/${SEED_IMAGES.length} seed images\n`);

  for (const pack of QUERY_PACKS) {
    console.log(`\nCategory: ${pack.category}`);

    for (const keyword of pack.keywords) {
      console.log(`  Searching: "${keyword}"`);

      // Step 3: Pagination — fetch pages 1 and 2
      const items: NasaSearchResult["collection"]["items"] = [];
      for (const page of [1, 2]) {
        const searchUrl = `https://images-api.nasa.gov/search?q=${encodeURIComponent(keyword)}&media_type=image&page_size=50&page=${page}`;
        const res = await fetchWithRetry(searchUrl);
        if (!res) break;
        const data: NasaSearchResult = await res.json();
        items.push(...data.collection.items);
        if (data.collection.items.length < 50) break;
        await sleep(2000);
      }
      if (items.length === 0) {
        console.log("  Search failed, skipping");
        await sleep(2000);
        continue;
      }

      console.log(`  Found ${items.length} results`);

      let processed = 0;
      for (const item of items) {
        // Step 4: per-keyword cap raised to 15
        if (processed >= 15) break;

        const info = item.data[0];
        if (!info || seenIds.has(info.nasa_id)) continue;
        if (blocklist.has(info.nasa_id)) continue;

        // Reject facility/people photo ID prefixes
        const idLower = info.nasa_id.toLowerCase();
        if (REJECTED_ID_PREFIXES.some((p) => idLower.startsWith(p))) {
          continue;
        }

        // Negative keyword filter
        if (
          matchesNegativeKeywords({
            title: info.title,
            description: info.description,
            keywords: info.keywords,
          })
        ) {
          continue;
        }

        // Title deduplication
        const normTitle = normalizeTitle(info.title);
        if (seenTitles.has(normTitle)) {
          continue;
        }

        // Get thumbnail from search result links
        const thumbFromSearch = item.links?.find(
          (l) => l.rel === "preview"
        )?.href;

        // Get asset details (includes format filtering + file size check)
        console.log(`    Checking: ${info.nasa_id}`);
        const assetInfo = await getImageAssetInfo(item.href);
        await sleep(2000); // rate limit for DEMO_KEY

        if (!assetInfo) continue;

        // Content-based category inference
        const inferredCategory = inferCategory(
          info.title,
          info.description || ""
        );
        const finalCategory = inferredCategory || pack.category;

        const score = scoreImage(
          {
            nasa_id: info.nasa_id,
            title: info.title,
            description: info.description,
            fileSize: assetInfo.fileSize,
          },
          finalCategory,
          pack.boostTerms
        );

        seenIds.add(info.nasa_id);
        seenTitles.add(normTitle);
        allImages.push({
          nasa_id: info.nasa_id,
          title: info.title,
          url: assetInfo.origUrl,
          thumb_url: thumbFromSearch || assetInfo.thumbUrl,
          width: 0,
          height: 0,
          category: finalCategory,
          score,
          fileSize: assetInfo.fileSize,
        });

        processed++;
      }

      await sleep(2000); // rate limit between keywords
    }
  }

  // Manual blocklist — reject images the user has explicitly blocked
  const preFloorCount = allImages.length;
  const blockedImages = allImages.filter((img) => blocklist.has(img.nasa_id));
  const afterBlocklist = allImages.filter((img) => !blocklist.has(img.nasa_id));
  if (blockedImages.length > 0) {
    console.log(
      `\nManual blocklist: rejected ${blockedImages.length} images:`
    );
    for (const img of blockedImages) {
      console.log(
        `  [${img.score}] ${img.nasa_id} — ${img.title}`
      );
    }
  }

  // Step 8: Score floor — reject images below threshold
  const rejectedImages = afterBlocklist.filter((img) => img.score < SCORE_FLOOR);
  const qualityImages = afterBlocklist.filter((img) => img.score >= SCORE_FLOOR);
  if (rejectedImages.length > 0) {
    console.log(
      `\nScore floor: rejected ${rejectedImages.length} images below score ${SCORE_FLOOR}:`
    );
    for (const img of rejectedImages) {
      console.log(
        `  [${img.score}] ${img.nasa_id} — ${img.title} (${img.category}, ${Math.round(img.fileSize / 1024)}KB)`
      );
    }
  }

  // Write rejected images for review (blocklisted + score floor)
  const allRejected = [...blockedImages, ...rejectedImages];
  const rejectedPath = path.join(process.cwd(), "data", "rejected-images.json");
  fs.writeFileSync(rejectedPath, JSON.stringify(allRejected, null, 2));

  // Sort by score descending
  qualityImages.sort((a, b) => b.score - a.score);

  // Write output
  const outputPath = path.join(process.cwd(), "data", "image-pool.json");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(qualityImages, null, 2));

  // Append to persistent curation log
  const logPath = path.join(process.cwd(), "data", "curation-log.json");
  const categoryStats: Record<
    string,
    { count: number; minScore: number; maxScore: number }
  > = {};
  for (const cat of ["deep-cosmos", "nebula", "planetary"] as const) {
    const catImages = qualityImages.filter((img) => img.category === cat);
    if (catImages.length > 0) {
      const catScores = catImages.map((i) => i.score);
      categoryStats[cat] = {
        count: catImages.length,
        minScore: Math.min(...catScores),
        maxScore: Math.max(...catScores),
      };
    } else {
      categoryStats[cat] = { count: 0, minScore: 0, maxScore: 0 };
    }
  }
  const allScores = qualityImages.map((i) => i.score);
  const sortedScores = [...allScores].sort((a, b) => a - b);
  const logEntry = {
    timestamp: new Date().toISOString(),
    seedsAttempted: SEED_IMAGES.length,
    seedsCollected: seedCount,
    keywordImagesCollected: preFloorCount - seedCount,
    rejectedByBlocklist: blockedImages.length,
    rejectedByScoreFloor: rejectedImages.length,
    poolSize: qualityImages.length,
    scoreFloor: SCORE_FLOOR,
    categories: categoryStats,
    scoreRange: {
      min: sortedScores.length > 0 ? sortedScores[0] : 0,
      max: sortedScores.length > 0 ? sortedScores[sortedScores.length - 1] : 0,
      median:
        sortedScores.length > 0
          ? sortedScores[Math.floor(sortedScores.length / 2)]
          : 0,
    },
  };
  let existingLog: unknown[] = [];
  try {
    existingLog = JSON.parse(fs.readFileSync(logPath, "utf-8"));
  } catch {
    // File doesn't exist yet, start fresh
  }
  existingLog.push(logEntry);
  fs.writeFileSync(logPath, JSON.stringify(existingLog, null, 2));
  console.log(`\nCuration log appended to ${logPath}`);

  // Step 11: Improved logging
  console.log(`\n=== Curation Summary ===`);
  console.log(`Seed images: ${seedCount}/${SEED_IMAGES.length}`);
  console.log(
    `Keyword images: ${preFloorCount - seedCount} collected, ${blockedImages.length} blocklisted, ${rejectedImages.length} rejected by score floor`
  );
  console.log(`Total pool: ${qualityImages.length} images -> ${outputPath}`);

  // Per-category breakdown with score ranges
  const categories: PoolImage["category"][] = [
    "deep-cosmos",
    "nebula",
    "planetary",
  ];
  for (const cat of categories) {
    const catImages = qualityImages.filter((img) => img.category === cat);
    if (catImages.length > 0) {
      const catScores = catImages.map((i) => i.score);
      console.log(
        `  ${cat}: ${catImages.length} images, scores ${Math.min(...catScores)}–${Math.max(...catScores)}`
      );
    } else {
      console.log(`  ${cat}: 0 images`);
    }
  }

  // Overall score distribution
  const scores = qualityImages.map((i) => i.score);
  if (scores.length > 0) {
    console.log(
      `Score range: ${Math.min(...scores)}–${Math.max(...scores)}, median: ${scores[Math.floor(scores.length / 2)]}`
    );
  }
}

main().catch(console.error);
