// app/api/generative/points/route.ts
import { NextResponse } from "next/server";
import { getUserPoints, createOrUpdateUser } from "@/utils/db/actions";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get("userId");
    if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    const points = await getUserPoints(userId);
    return NextResponse.json({ points });
  } catch (err: unknown) {
    const message =
    err instanceof Error ? err.message : "Unexpected error";
    console.error(message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId, email, name } = await req.json();
    if (!userId || !email) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    const user = await createOrUpdateUser(userId, email, name || "");
    if (!user) return NextResponse.json({ error: "Failed" }, { status: 500 });
    return NextResponse.json(user);
  } catch (err: unknown) {
    const message =
    err instanceof Error ? err.message : "Unexpected error";
    console.error(message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}