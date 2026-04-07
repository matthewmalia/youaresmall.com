export interface PoolImage {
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

export interface SessionImage {
  nasa_id: string;
  title: string;
  url: string;
  thumb_url: string;
  width: number;
  height: number;
  category: PoolImage["category"];
  motionPreset: MotionPresetName;
  overlay: string | null;
}

export type SessionPhase =
  | "loading"
  | "boot"
  | "imagery"
  | "closing"
  | "epilogue";

export type ImageLifecyclePhase =
  | "fade-in"
  | "still"
  | "motion"
  | "fade-out";

export type MotionPresetName =
  | "zoom-in"
  | "zoom-out"
  | "pan-left"
  | "pan-right"
  | "drift-up"
  | "drift-down";
