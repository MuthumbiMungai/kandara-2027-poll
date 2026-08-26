-- Kandara 2027 Poll — Database Schema
-- Run via `npm run migrate` (see scripts/migrate.js)

CREATE TABLE IF NOT EXISTS polls (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(120) UNIQUE NOT NULL,
  question TEXT NOT NULL,
  disclaimer TEXT DEFAULT 'This is an informal public opinion poll and is not an official election poll.',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS poll_options (
  id SERIAL PRIMARY KEY,
  poll_id INTEGER NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  emoji VARCHAR(10) DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS votes (
  id SERIAL PRIMARY KEY,
  poll_id INTEGER NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  option_id INTEGER NOT NULL REFERENCES poll_options(id) ON DELETE CASCADE,
  voter_hash VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prevent the same voter_hash from voting twice on the same poll (server-side enforcement)
CREATE UNIQUE INDEX IF NOT EXISTS idx_votes_unique_voter_per_poll
  ON votes (poll_id, voter_hash);

CREATE INDEX IF NOT EXISTS idx_votes_poll_id ON votes (poll_id);
CREATE INDEX IF NOT EXISTS idx_votes_created_at ON votes (created_at);
CREATE INDEX IF NOT EXISTS idx_poll_options_poll_id ON poll_options (poll_id);

-- Basic rate-limiting ledger (IP-based, sliding window checked in application code)
CREATE TABLE IF NOT EXISTS rate_limit_log (
  id SERIAL PRIMARY KEY,
  ip_hash VARCHAR(64) NOT NULL,
  action VARCHAR(40) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_lookup ON rate_limit_log (ip_hash, action, created_at);

-- Seed: initial Kandara 2027 poll (idempotent)
INSERT INTO polls (slug, question)
SELECT 'kandara-party-preference',
       'If the 2027 Kandara MP election were held today, which political party would you prefer to support?'
WHERE NOT EXISTS (SELECT 1 FROM polls WHERE slug = 'kandara-party-preference');

INSERT INTO poll_options (poll_id, name, emoji, display_order)
SELECT p.id, v.name, v.emoji, v.display_order
FROM polls p
CROSS JOIN (VALUES
  ('DCP', '🟢', 1),
  ('PPK', '🟣', 2),
  ('UDA', '🟡', 3),
  ('Jubilee', '🔴', 4),
  ('ODM', '🔵', 5),
  ('Other / Independent', '⚪', 6),
  ('Undecided', '🤔', 7)
) AS v(name, emoji, display_order)
WHERE p.slug = 'kandara-party-preference'
  AND NOT EXISTS (
    SELECT 1 FROM poll_options po WHERE po.poll_id = p.id AND po.name = v.name
  );
