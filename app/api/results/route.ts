import { NextRequest, NextResponse } from "next/server";
import { getPollResults } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "Missing poll slug." }, { status: 400 });
    }

    const results = await getPollResults(slug);
    if (!results) {
      return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    }

    return NextResponse.json(results, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Results fetch error:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
