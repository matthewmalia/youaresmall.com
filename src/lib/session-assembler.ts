import { PoolImage, SessionImage } from "./types";
import { SESSION_MIN_IMAGES, SESSION_MAX_IMAGES } from "./constants";
import { assignMotionPresets } from "./motion-presets";
import { pickOverlayMessages } from "./overlay-messages";

function weightedSample<T extends { score: number }>(
  arr: T[],
  count: number
): T[] {
  const pool = [...arr];
  const result: T[] = [];

  for (let i = 0; i < count && pool.length > 0; i++) {
    const weights = pool.map((item) => Math.max(1, item.score));
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    let r = Math.random() * totalWeight;

    let idx = 0;
    for (; idx < weights.length - 1; idx++) {
      r -= weights[idx];
      if (r <= 0) break;
    }

    result.push(pool[idx]);
    pool.splice(idx, 1);
  }

  return result;
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function assembleSession(pool: PoolImage[]): SessionImage[] {
  const count =
    SESSION_MIN_IMAGES +
    Math.floor(Math.random() * (SESSION_MAX_IMAGES - SESSION_MIN_IMAGES + 1));

  // Group by category
  const byCategory: Record<string, PoolImage[]> = {
    "deep-cosmos": [],
    nebula: [],
    planetary: [],
  };
  for (const img of pool) {
    byCategory[img.category]?.push(img);
  }

  // Step 9: Weighted selection instead of shuffle
  const selected: PoolImage[] = [];
  const usedIds = new Set<string>();

  const take = (cat: string, n: number) => {
    const available = byCategory[cat].filter(
      (img) => !usedIds.has(img.nasa_id)
    );
    const picked = weightedSample(available, n);
    for (const img of picked) {
      selected.push(img);
      usedIds.add(img.nasa_id);
    }
  };

  // Step 10: Category minimums — 5 nebula, 2 deep-cosmos, 1 planetary
  take("nebula", 5);
  take("deep-cosmos", 2);
  take("planetary", 1);

  // Fill remaining slots with weighted selection from all categories
  const remaining = [
    ...byCategory["deep-cosmos"],
    ...byCategory["nebula"],
    ...byCategory["planetary"],
  ].filter((img) => !usedIds.has(img.nasa_id));

  const extraPicks = weightedSample(remaining, count - selected.length);
  selected.push(...extraPicks);

  // Order for narrative pacing:
  // Strong opening (highest score), expansion, quiet mid-section, scale at end
  selected.sort((a, b) => b.score - a.score);

  const ordered: PoolImage[] = [];
  if (selected.length > 0) ordered.push(selected.shift()!); // strongest opening

  // Put planetary/quiet items in the middle
  const middleItems = selected.filter((s) => s.category === "planetary");
  const otherItems = selected.filter((s) => s.category !== "planetary");

  // Interleave: some strong, then quiet middle, then strong ending
  const firstHalf = otherItems.slice(
    0,
    Math.floor(otherItems.length / 2)
  );
  const secondHalf = otherItems.slice(Math.floor(otherItems.length / 2));

  ordered.push(...shuffle(firstHalf));
  ordered.push(...shuffle(middleItems));
  ordered.push(...shuffle(secondHalf));

  // Assign motion presets and overlays
  const motionPresets = assignMotionPresets(ordered.length);
  const overlays = pickOverlayMessages(ordered.length);

  return ordered.map((img, i) => ({
    nasa_id: img.nasa_id,
    title: img.title,
    url: img.url,
    thumb_url: img.thumb_url,
    width: img.width,
    height: img.height,
    category: img.category,
    motionPreset: motionPresets[i],
    overlay: overlays[i],
  }));
}
