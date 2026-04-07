import { NextResponse } from "next/server";
import { getImagePool } from "@/lib/image-pool";
import { assembleSession } from "@/lib/session-assembler";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pool = getImagePool();
    if (pool.length === 0) {
      return NextResponse.json(
        { error: "Image pool is empty. Run `npm run curate` first." },
        { status: 503 }
      );
    }

    const session = assembleSession(pool);
    return NextResponse.json(session);
  } catch (error) {
    console.error("Session assembly error:", error);
    return NextResponse.json(
      { error: "Failed to assemble session." },
      { status: 500 }
    );
  }
}
