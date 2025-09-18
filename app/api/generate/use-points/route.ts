// app/api/generative/use-points/route.ts
import { NextResponse } from "next/server";
import { updateUserPoints } from "@/utils/db/actions";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { userId, points } = await req.json();
    if (!userId || typeof points !== "number") {
      return NextResponse.json({ error: "Missing or invalid fields" }, { status: 400 });
    }
    const updated = await updateUserPoints(userId, points);
    if (!updated) return NextResponse.json({ error: "Failed" }, { status: 500 });
    return NextResponse.json(updated);
  } catch (err: unknown) {
    const message =
    err instanceof Error ? err.message : "Unexpected error";
    console.error(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}