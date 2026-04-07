import { MotionPresetName } from "./types";
import { MOTION_DURATION, IMAGE_PRE_SCALE } from "./constants";

export interface MotionConfig {
  initial: { scale: number; x: string; y: string };
  animate: { scale: number; x: string; y: string };
  transition: { duration: number; ease: [number, number, number, number] };
}

const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

const PRESETS: Record<MotionPresetName, MotionConfig> = {
  "zoom-in": {
    initial: { scale: IMAGE_PRE_SCALE, x: "0%", y: "0%" },
    animate: { scale: IMAGE_PRE_SCALE * 1.08, x: "0%", y: "0%" },
    transition: { duration: MOTION_DURATION / 1000, ease },
  },
  "zoom-out": {
    initial: { scale: IMAGE_PRE_SCALE * 1.1, x: "0%", y: "0%" },
    animate: { scale: IMAGE_PRE_SCALE, x: "0%", y: "0%" },
    transition: { duration: MOTION_DURATION / 1000, ease },
  },
  "pan-left": {
    initial: { scale: IMAGE_PRE_SCALE * 1.05, x: "2%", y: "0%" },
    animate: { scale: IMAGE_PRE_SCALE * 1.05, x: "-2%", y: "0%" },
    transition: { duration: MOTION_DURATION / 1000, ease },
  },
  "pan-right": {
    initial: { scale: IMAGE_PRE_SCALE * 1.05, x: "-2%", y: "0%" },
    animate: { scale: IMAGE_PRE_SCALE * 1.05, x: "2%", y: "0%" },
    transition: { duration: MOTION_DURATION / 1000, ease },
  },
  "drift-up": {
    initial: { scale: IMAGE_PRE_SCALE * 1.05, x: "0%", y: "1.5%" },
    animate: { scale: IMAGE_PRE_SCALE * 1.05, x: "0%", y: "-1.5%" },
    transition: { duration: MOTION_DURATION / 1000, ease },
  },
  "drift-down": {
    initial: { scale: IMAGE_PRE_SCALE * 1.05, x: "0%", y: "-1.5%" },
    animate: { scale: IMAGE_PRE_SCALE * 1.05, x: "0%", y: "1.5%" },
    transition: { duration: MOTION_DURATION / 1000, ease },
  },
};

export function getMotionConfig(name: MotionPresetName): MotionConfig {
  return PRESETS[name];
}

const PRESET_NAMES: MotionPresetName[] = [
  "zoom-in",
  "zoom-out",
  "pan-left",
  "pan-right",
  "drift-up",
  "drift-down",
];

export function assignMotionPresets(count: number): MotionPresetName[] {
  const result: MotionPresetName[] = [];
  for (let i = 0; i < count; i++) {
    const available = PRESET_NAMES.filter(
      (p) => result.length === 0 || p !== result[result.length - 1]
    );
    result.push(available[Math.floor(Math.random() * available.length)]);
  }
  return result;
}
