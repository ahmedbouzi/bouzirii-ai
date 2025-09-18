// app/api/generative/content/route.ts
import { NextResponse } from "next/server";
import { saveGeneratedContent } from "@/utils/db/actions";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { userId, content, prompt, contentType } = await req.json();
    if (!userId || !content || !prompt || !contentType) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    const saved = await saveGeneratedContent(userId, content, prompt, contentType);
    if (!saved) return NextResponse.json({ error: "Failed" }, { status: 500 });
    return NextResponse.json(saved);
  } catch (err: unknown) {
    const message =
    err instanceof Error ? err.message : "Unexpected error";
    console.error(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}