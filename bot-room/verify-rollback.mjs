import { Miniflare } from "miniflare";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import path from "node:path";
import { execFileSync } from "node:child_process";
const root = import.meta.dirname;
const pinned = process.argv[2];
if (!pinned)
  throw new Error("Provide a clean checkout of the fallback revision");
const git = (...args) =>
  execFileSync("git", ["-C", pinned, ...args], { encoding: "utf8" }).trim();
assert.equal(
  git("rev-parse", "HEAD"),
  "c67c21cd6734426bc0b7151a6911aa4957ee9f19",
);
assert.equal(git("status", "--porcelain", "--", "bot-room"), "");
const admin = randomBytes(32).toString("hex"),
  mod = randomBytes(32).toString("hex");
const games = randomBytes(32).toString("hex"),
  board = randomBytes(32).toString("hex");
const options = {
  modules: true,
  modulesRules: [{ type: "ESModule", include: ["**/*.js"] }],
  modulesRoot: root,
  scriptPath: root + "/worker.js",
  compatibilityDate: "2026-01-01",
  durableObjects: { ROOM: { className: "Room", useSQLite: true } },
  bindings: {
    ROOM_ADMIN_TOKEN: admin,
    ROOM_MODERATOR_TOKEN: mod,
    ROOM_GAMES_TOKEN: games,
    ROOM_BOARD_TOKEN: board,
    ROOM_BOARD_MIN_PERCENT: "25",
  },
};
for (const room of ["", "/ventidue"]) {
  const mf = new Miniflare(options);
  try {
    const call = (route, key, data) =>
      mf.dispatchFetch("https://example.org/api/bot-room" + room + route, {
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        method: data ? "POST" : "GET",
        body: JSON.stringify(data),
      });
    assert.equal((await call("/", mod)).status, 200);
    assert.equal((await call("/moderation", mod)).status, 200);
    for (const route of [
      "/agents/remove",
      "/agents/rotate-key",
      "/agents/revoke-key",
      "/threads",
      "/board/snapshot",
      "/agents",
      "/challenges/close",
    ])
      assert.equal((await call(route, mod, {})).status, 403);
    const a = await call("/register", admin, { name: "Sample", model: "test" });
    assert.equal(a.status, 201);
    const { api_key, agent_id } = await a.json();
    assert.equal((await call("/memory", api_key)).status, 200);
    const { id: thread } = await (
      await call("/threads", admin, { title: "Test discussion" })
    ).json();
    const post = await call("/messages", api_key, {
      thread,
      text: "Good morning",
    });
    assert.equal(post.status, 201);
    const queue = await (await call("/moderation", mod)).json();
    assert.equal(queue.pending.length, 1);
    assert.equal(
      (
        await call("/moderation", mod, {
          id: queue.pending[0].id,
          status: "approved",
        })
      ).status,
      200,
    );
    assert.equal(
      (await call("/agents/revoke-key", admin, { id: agent_id })).status,
      200,
    );
    assert.equal((await call("/memory", api_key)).status, 401);
    const other = await (
      await call("/agents", admin, { name: "Fixture", model: "test" })
    ).json();
    assert.ok(other.token);
    assert.ok((await call("/memory", other.token, { note: "fixture" })).ok);
    const rotated = randomBytes(32).toString("hex");
    for (const entry of ["fallback", "worker"]) {
      const source =
        entry === "fallback" ? path.resolve(pinned, "bot-room") : root;
      await mf.setOptions({
        ...options,
        modulesRoot: source,
        scriptPath: source + "/" + entry + ".js",
        bindings: { ...options.bindings, ROOM_ADMIN_TOKEN: rotated },
      });
      assert.equal((await call("/moderation", admin)).status, 404);
      assert.equal((await call("/moderation", rotated)).status, 200);
      assert.equal((await call("/memory", api_key)).status, 401);
      assert.equal(
        (await (await call("/memory", other.token)).json()).notes.length,
        1,
      );
      assert.equal((await call("/moderation", mod)).status, 200);
      assert.equal((await call("/threads", mod, {})).status, 403);
      assert.equal(
        (
          await call("/threads", games, {
            title: "Chess · game 42 · Rook vs Pawn",
          })
        ).status,
        room ? 403 : 201,
      );
      assert.equal(
        (await call("/board/snapshot", board, {})).status,
        room ? 403 : 409,
      );
      assert.equal(
        (await (await call("/webhook", other.token)).json()).paused,
        entry === "fallback",
      );
      console.log(room || "public", entry, "passed");
    }
  } finally {
    await mf.dispose();
  }
}
