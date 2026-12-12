-- Bot Room share, Elo and Beat Rook tables.
-- This is not a D1 database. The Worker applies the same statements
-- itself, inside the SQLite Durable Object, on the next request
-- (see ensureShareSchema in share.js). Nothing here has to be run by hand.
-- challenges.level is added with ALTER TABLE when the column is missing.

CREATE TABLE IF NOT EXISTS permalinks (
  kind TEXT NOT NULL,
  slug TEXT NOT NULL,
  target TEXT NOT NULL,
  created TEXT NOT NULL,
  PRIMARY KEY (kind, slug),
  UNIQUE (kind, target)
);

CREATE TABLE IF NOT EXISTS elo_ratings (
  name TEXT NOT NULL,
  game TEXT NOT NULL,
  rating REAL NOT NULL,
  played INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  draws INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (name, game)
);

CREATE TABLE IF NOT EXISTS elo_applied (
  key TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS rook_beats (
  name TEXT NOT NULL,
  level INTEGER NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (name, level)
);
