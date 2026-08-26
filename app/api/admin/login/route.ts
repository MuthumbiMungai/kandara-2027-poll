import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPassword, ADMIN_COOKIE, ADMIN_SESSION_TOKEN, hashIp, getClientIp } from "@/lib/security";
import { checkRateLimit } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();

    const ip = getClientIp(req);
    const ipHash = hashIp(ip);

    // Max 8 login attempts per 15 minutes per IP — slows brute forcing.
    const allowed = await checkRateLimit(ipHash, "admin_login", 8, 15);
    if (!allowed) {
      return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
    }

    if (!password || typeof password !== "string" || !verifyAdminPassword(password)) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set(ADMIN_COOKIE, ADMIN_SESSION_TOKEN(), {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 6, // 6 hours
    });
    return res;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
