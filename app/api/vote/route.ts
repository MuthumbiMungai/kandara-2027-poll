import { NextRequest, NextResponse } from "next/server";
import {
  getPollBySlug,
  optionBelongsToPoll,
  hasVoted,
  recordVote,
  checkRateLimit,
} from "@/lib/db";
import { hashVoterIdentity, hashIp, getClientIp } from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, optionId } = body as { slug?: string; optionId?: number };

    if (!slug || typeof slug !== "string") {
      return NextResponse.json({ error: "Missing poll slug." }, { status: 400 });
    }
    if (!optionId || typeof optionId !== "number" || !Number.isInteger(optionId)) {
      return NextResponse.json({ error: "Invalid option selected." }, { status: 400 });
    }

    const ip = getClientIp(req);
    const userAgent = req.headers.get("user-agent") || "unknown";
    const ipHash = hashIp(ip);

    // Basic rate limiting: max 5 vote attempts per 10 minutes per IP.
    const allowed = await checkRateLimit(ipHash, "vote", 5, 10);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 }
      );
    }

    const poll = await getPollBySlug(slug);
    if (!poll) {
      return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    }
    if (!poll.active) {
      return NextResponse.json({ error: "This poll is not currently active." }, { status: 403 });
    }

    // Never trust the option ID blindly — verify it actually belongs to this poll.
    const validOption = await optionBelongsToPoll(poll.id, optionId);
    if (!validOption) {
      return NextResponse.json({ error: "Invalid option for this poll." }, { status: 400 });
    }

    const voterHash = hashVoterIdentity(ip, userAgent);

    const alreadyVoted = await hasVoted(poll.id, voterHash);
    if (alreadyVoted) {
      return NextResponse.json(
        { error: "You have already voted in this poll.", alreadyVoted: true },
        { status: 409 }
      );
    }

    await recordVote(poll.id, optionId, voterHash);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Vote submission error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
