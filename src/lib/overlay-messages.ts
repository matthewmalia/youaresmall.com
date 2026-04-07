const OVERLAY_POOL = [
  "expanding frame of reference",
  "keep going",
  "you are here",
  "light takes time",
  "further still",
  "scale recalibrating",
  "billions of years",
  "one of many",
  "the observable boundary",
  "redshift increasing",
  "signal persists",
  "known universe: 0.000001% mapped",
  "distance: incomprehensible",
  "you were never the center",
  "still looking",
];

export function pickOverlayMessages(count: number): (string | null)[] {
  const shuffled = [...OVERLAY_POOL].sort(() => Math.random() - 0.5);
  const messages: (string | null)[] = [];
  let msgIndex = 0;

  for (let i = 0; i < count; i++) {
    // Never on first or last image, ~15% probability
    if (i === 0 || i === count - 1 || Math.random() > 0.15) {
      messages.push(null);
    } else {
      messages.push(shuffled[msgIndex % shuffled.length]);
      msgIndex++;
    }
  }

  return messages;
}
