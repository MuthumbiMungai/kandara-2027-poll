/**
 * Runs lib/schema.sql against the DATABASE_URL / POSTGRES_URL configured
 * in your environment (Neon, via the Vercel Marketplace Postgres integration).
 * Safe to re-run — all statements use IF NOT EXISTS / idempotent WHERE NOT EXISTS guards.
 *
 * Usage: npm run migrate
 */
const fs = require("fs");
const path = require("path");
const { neon } = require("@neondatabase/serverless");

async function main() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) {
    console.error("Missing DATABASE_URL (or POSTGRES_URL) environment variable.");
    console.error("Run `vercel env pull .env.local` after connecting your Neon database, or set it manually.");
    process.exit(1);
  }

  const sql = neon(connectionString);
  const schemaPath = path.join(__dirname, "..", "lib", "schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf-8");

  // Split on semicolons that terminate top-level statements.
  const statements = schema
    .split(/;\s*(?:\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));

  console.log(`Running ${statements.length} migration statements...`);

  for (const statement of statements) {
    try {
      await sql.query(statement);
      console.log("OK:", statement.split("\n")[0].slice(0, 70));
    } catch (err) {
      console.error("FAILED:", statement.split("\n")[0].slice(0, 70));
      throw err;
    }
  }

  console.log("Migration complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
