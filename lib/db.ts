import { neon } from "@neondatabase/serverless";

// Vercel Postgres (the old @vercel/postgres package) is deprecated — all
// Vercel Postgres stores were migrated to Neon. This uses Neon's serverless
// driver directly, which is the currently recommended approach for both
// new projects and migrated ones. Neon's Vercel Marketplace integration
// injects DATABASE_URL (falling back to POSTGRES_URL for older setups).
const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
const sql = neon(connectionString);

export interface PollOption {
  id: number;
  poll_id: number;
  name: string;
  emoji: string;
  display_order: number;
  votes: number;
}

export interface Poll {
  id: number;
  slug: string;
  question: string;
  disclaimer: string;
  active: boolean;
  created_at: string;
}

export interface PollResults {
  poll: Poll;
  options: PollOption[];
  totalVotes: number;
  leading: PollOption | null;
  lastUpdated: string;
}

export async function getPollBySlug(slug: string): Promise<Poll | null> {
  const rows = (await sql`
    SELECT id, slug, question, disclaimer, active, created_at
    FROM polls WHERE slug = ${slug} LIMIT 1;
  `) as unknown as Poll[];
  return rows[0] ?? null;
}

export async function getPollResults(slug: string): Promise<PollResults | null> {
  const poll = await getPollBySlug(slug);
  if (!poll) return null;

  const options = (await sql`
    SELECT
      po.id, po.poll_id, po.name, po.emoji, po.display_order,
      COUNT(v.id)::int AS votes
    FROM poll_options po
    LEFT JOIN votes v ON v.option_id = po.id
    WHERE po.poll_id = ${poll.id}
    GROUP BY po.id
    ORDER BY po.display_order ASC;
  `) as unknown as PollOption[];

  const totalVotes = options.reduce((sum, o) => sum + Number(o.votes), 0);
  const leading =
    totalVotes > 0
      ? options.reduce((max, o) => (Number(o.votes) > Number(max.votes) ? o : max), options[0])
      : null;

  return {
    poll,
    options,
    totalVotes,
    leading,
    lastUpdated: new Date().toISOString(),
  };
}

export async function optionBelongsToPoll(pollId: number, optionId: number): Promise<boolean> {
  const rows = await sql`
    SELECT 1 FROM poll_options WHERE id = ${optionId} AND poll_id = ${pollId} LIMIT 1;
  `;
  return rows.length > 0;
}

export async function hasVoted(pollId: number, voterHash: string): Promise<boolean> {
  const rows = await sql`
    SELECT 1 FROM votes WHERE poll_id = ${pollId} AND voter_hash = ${voterHash} LIMIT 1;
  `;
  return rows.length > 0;
}

export async function recordVote(pollId: number, optionId: number, voterHash: string) {
  // Unique index on (poll_id, voter_hash) guarantees this is safe even under race conditions.
  await sql`
    INSERT INTO votes (poll_id, option_id, voter_hash)
    VALUES (${pollId}, ${optionId}, ${voterHash})
    ON CONFLICT (poll_id, voter_hash) DO NOTHING;
  `;
}

export async function checkRateLimit(ipHash: string, action: string, maxPerWindow: number, windowMinutes: number): Promise<boolean> {
  const rows = (await sql`
    SELECT COUNT(*)::int AS count FROM rate_limit_log
    WHERE ip_hash = ${ipHash} AND action = ${action}
      AND created_at > NOW() - (${windowMinutes} || ' minutes')::interval;
  `) as unknown as { count: number }[];
  const count = rows[0]?.count ?? 0;
  if (count >= maxPerWindow) return false;

  await sql`INSERT INTO rate_limit_log (ip_hash, action) VALUES (${ipHash}, ${action});`;
  return true;
}

export async function resetPollVotes(pollId: number) {
  await sql`DELETE FROM votes WHERE poll_id = ${pollId};`;
}

export async function setPollActive(pollId: number, active: boolean) {
  await sql`UPDATE polls SET active = ${active} WHERE id = ${pollId};`;
}

export async function getVotesOverTime(pollId: number) {
  const rows = (await sql`
    SELECT date_trunc('hour', created_at) AS bucket, COUNT(*)::int AS count
    FROM votes
    WHERE poll_id = ${pollId}
    GROUP BY bucket
    ORDER BY bucket ASC;
  `) as unknown as { bucket: string; count: number }[];
  return rows;
}

export async function getAllVotesForExport(pollId: number) {
  const rows = (await sql`
    SELECT v.id, po.name AS option_name, v.created_at
    FROM votes v
    JOIN poll_options po ON po.id = v.option_id
    WHERE v.poll_id = ${pollId}
    ORDER BY v.created_at ASC;
  `) as unknown as { id: number; option_name: string; created_at: string }[];
  return rows;
}
