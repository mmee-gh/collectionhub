// app/api/lens/route.ts
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { imageUrl } = await req.json();

  if (!imageUrl || typeof imageUrl !== "string") {
    return NextResponse.json({ error: "Missing imageUrl" }, { status: 400 });
  }

  const apiKey = process.env.SERPAPI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing SERPAPI_API_KEY" }, { status: 500 });
  }

  const u = new URL("https://serpapi.com/search.json");
  u.searchParams.set("engine", "google_lens");
  u.searchParams.set("url", imageUrl);
  u.searchParams.set("api_key", apiKey);
  u.searchParams.set("hl", "en");

  const r = await fetch(u.toString(), { method: "GET" });

  if (!r.ok) {
    const text = await r.text();
    return NextResponse.json({ error: "SerpAPI error", detail: text }, { status: 502 });
  }

  const data = await r.json();
  return NextResponse.json(data);
}
