// app/api/generative/history/route.ts
import { NextResponse } from "next/server";
import { getGeneratedContentHistory } from "@/utils/db/actions";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get("userId");
    if (!userId) return NextResponse.json([], { status: 200 });
    const history = await getGeneratedContentHistory(userId, 50);
    return NextResponse.json(history);
  } catch (err: unknown) {
    const message =
    err instanceof Error ? err.message : "Unexpected error";
    console.error(message);
    return NextResponse.json([], { status: 500 });
  }
}