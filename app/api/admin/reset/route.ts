import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/security";
import { getPollBySlug, resetPollVotes } from "@/lib/db";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { slug } = await req.json();
    if (!slug) {
      return NextResponse.json({ error: "Missing poll slug." }, { status: 400 });
    }

    const poll = await getPollBySlug(slug);
    if (!poll) {
      return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    }

    await resetPollVotes(poll.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Reset error:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
