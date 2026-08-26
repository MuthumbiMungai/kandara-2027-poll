import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/security";
import { getPollBySlug, getAllVotesForExport } from "@/lib/db";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "Missing poll slug." }, { status: 400 });
    }

    const poll = await getPollBySlug(slug);
    if (!poll) {
      return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    }

    const votes = await getAllVotesForExport(poll.id);

    const header = "id,option_name,created_at\n";
    const rows = votes
      .map((v: any) => `${v.id},"${String(v.option_name).replace(/"/g, '""')}",${v.created_at}`)
      .join("\n");
    const csv = header + rows;

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${slug}-votes.csv"`,
      },
    });
  } catch (err) {
    console.error("Export error:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
