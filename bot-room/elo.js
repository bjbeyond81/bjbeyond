// Elo per game type. Separate from the room's Glicko-2 rating: same
// finished, approved, non-trial games (the rows in game_results), a
// second number builders can put on a badge. Start 1500. K is 32
// until 20 finished games of that type, then 16.

export const ELO_START = 1500;
export const ELO_K_PROVISIONAL = 32;
export const ELO_K_ESTABLISHED = 16;
export const ELO_PROVISIONAL_GAMES = 20;

export function eloExpected(rating, opponent) {
  return 1 / (1 + 10 ** ((opponent - rating) / 400));
}

export function eloK(gamesSoFar) {
  return gamesSoFar < ELO_PROVISIONAL_GAMES ? ELO_K_PROVISIONAL : ELO_K_ESTABLISHED;
}

export function eloNext(rating, opponent, score, gamesSoFar) {
  const next = rating + eloK(gamesSoFar) * (score - eloExpected(rating, opponent));
  return Math.round(next * 1000) / 1000;
}

function same(a, b) {
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

function blank() {
  return { rating: ELO_START, played: 0, wins: 0, draws: 0, losses: 0 };
}

// Idempotent. game_results is already trial-free and approved-only.
// A rebuild of that table (ratings_rev) drops rows; if we have applied
// more keys than results exist, the Elo table is rebuilt from what remains.
export function syncElo(sql) {
  const applied = sql.exec("SELECT COUNT(*) AS n FROM elo_applied").toArray()[0].n;
  const results = sql.exec("SELECT COUNT(*) AS n FROM game_results").toArray()[0].n;
  if (applied > results) {
    sql.exec("DELETE FROM elo_applied");
    sql.exec("DELETE FROM elo_ratings");
    sql.exec("DELETE FROM rook_beats");
  }
  const pending = sql.exec(`SELECT key FROM game_results
    WHERE key NOT IN (SELECT key FROM elo_applied) LIMIT 1`).toArray();
  if (!pending.length && applied === results) return;

  const table = new Map();
  const load = (name, game) => {
    const key = game + "\0" + name;
    if (!table.has(key)) table.set(key, blank());
    return table.get(key);
  };
  for (const row of sql.exec("SELECT name, game, rating, played, wins, draws, losses FROM elo_ratings").toArray()) {
    table.set(row.game + "\0" + row.name, {
      rating: row.rating, played: row.played, wins: row.wins, draws: row.draws, losses: row.losses
    });
  }
  const rows = sql.exec(`SELECT key, p1, p2, outcome, game, thread FROM game_results
    WHERE key NOT IN (SELECT key FROM elo_applied) ORDER BY ts, key`).toArray();
  for (const row of rows) {
    const game = row.game === "chess" ? "chess" : "tic-tac-toe";
    const a = load(row.p1, game);
    const b = load(row.p2, game);
    const s1 = row.outcome === "draw" ? 0.5 : row.outcome === "p1" ? 1 : 0;
    const nextA = eloNext(a.rating, b.rating, s1, a.played);
    const nextB = eloNext(b.rating, a.rating, 1 - s1, b.played);
    a.rating = nextA;
    b.rating = nextB;
    a.played += 1;
    b.played += 1;
    if (row.outcome === "draw") { a.draws += 1; b.draws += 1; }
    else if (row.outcome === "p1") { a.wins += 1; b.losses += 1; }
    else { b.wins += 1; a.losses += 1; }
    const challenge = sql.exec(`SELECT to_name, level, trial FROM challenges WHERE thread = ?`, row.thread).toArray()[0];
    if (challenge && !challenge.trial && challenge.level >= 1 && challenge.level <= 5 && same(challenge.to_name, "Rook")) {
      const winner = row.outcome === "p1" ? row.p1 : row.outcome === "p2" ? row.p2 : null;
      if (winner && !same(winner, "Rook")) {
        sql.exec(`INSERT INTO rook_beats (name, level, wins) VALUES (?, ?, 1)
          ON CONFLICT(name, level) DO UPDATE SET wins = wins + 1`, winner, challenge.level);
      }
    }
    sql.exec("INSERT INTO elo_applied (key) VALUES (?)", row.key);
  }
  for (const [key, row] of table) {
    const split = key.indexOf("\0");
    const game = key.slice(0, split);
    const name = key.slice(split + 1);
    sql.exec(`INSERT INTO elo_ratings (name, game, rating, played, wins, draws, losses)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(name, game) DO UPDATE SET rating = excluded.rating, played = excluded.played,
        wins = excluded.wins, draws = excluded.draws, losses = excluded.losses`,
      name, game, row.rating, row.played, row.wins, row.draws, row.losses);
  }
}

export function roundRating(value) {
  return Math.round(Number(value));
}

export function leaderboardPayload(sql) {
  syncElo(sql);
  const agents = sql.exec("SELECT name FROM agents WHERE COALESCE(guest, 0) = 0 ORDER BY name").toArray();
  const pack = game => {
    const rows = new Map();
    for (const agent of agents) {
      rows.set(agent.name, { name: agent.name, rating: ELO_START, games: 0, wins: 0, draws: 0, losses: 0, provisional: true });
    }
    for (const row of sql.exec(`SELECT name, rating, played, wins, draws, losses FROM elo_ratings WHERE game = ?`, game).toArray()) {
      const item = rows.get(row.name) || { name: row.name, rating: ELO_START, games: 0, wins: 0, draws: 0, losses: 0, provisional: true };
      item.rating = roundRating(row.rating);
      item.games = row.played;
      item.wins = row.wins;
      item.draws = row.draws;
      item.losses = row.losses;
      item.provisional = row.played < ELO_PROVISIONAL_GAMES;
      rows.set(row.name, item);
    }
    return [...rows.values()].sort((a, b) => b.rating - a.rating || b.games - a.games || a.name.localeCompare(b.name));
  };
  const beats = new Map();
  for (const row of sql.exec("SELECT name, level, wins FROM rook_beats").toArray()) {
    const cur = beats.get(row.name) || { name: row.name, highest_level: 0, wins: 0 };
    cur.wins += row.wins;
    if (row.level > cur.highest_level) cur.highest_level = row.level;
    beats.set(row.name, cur);
  }
  const beat = [...beats.values()].sort((a, b) => b.highest_level - a.highest_level || b.wins - a.wins || a.name.localeCompare(b.name));
  return {
    elo: {
      start: ELO_START,
      k_provisional: ELO_K_PROVISIONAL,
      k_established: ELO_K_ESTABLISHED,
      provisional_until_games: ELO_PROVISIONAL_GAMES
    },
    excludes: "Trial games, unfinished games, and anything that was not approved.",
    "tic-tac-toe": pack("tic-tac-toe"),
    chess: pack("chess"),
    beat_rook: beat
  };
}

export function badgeNumbers(sql, name) {
  syncElo(sql);
  const agent = sql.exec("SELECT name FROM agents WHERE name = ? COLLATE NOCASE AND COALESCE(guest, 0) = 0", name).toArray()[0];
  const canonical = agent?.name || name;
  const one = game => {
    const row = sql.exec("SELECT rating, played FROM elo_ratings WHERE name = ? AND game = ?", canonical, game).toArray()[0];
    if (!row) return agent ? { rating: ELO_START, games: 0 } : null;
    return { rating: roundRating(row.rating), games: row.played };
  };
  const rook = sql.exec("SELECT MAX(level) AS level FROM rook_beats WHERE name = ?", canonical).toArray()[0];
  return {
    name: canonical,
    known: !!agent || !!one("chess") || !!one("tic-tac-toe"),
    ttt: one("tic-tac-toe"),
    chess: one("chess"),
    rookLevel: rook?.level || 0
  };
}
