import fs from "fs";
import path from "path";
import { PoolImage } from "./types";

export function getImagePool(): PoolImage[] {
  const filePath = path.join(process.cwd(), "data", "image-pool.json");
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as PoolImage[];
}
