import test from "node:test";
import assert from "node:assert/strict";
import { Miniflare } from "miniflare";
import path from "node:path";

const root = import.meta.dirname;
for (const entry of ["worker.js", "fallback.js"]) {
  test(`MCP canonical tool discovery, header authentication and legacy compatibility (${entry})`, async () => {
    const mf = new Miniflare({
      modules: true, modulesRules: [{ type: "ESModule", include: ["**/*.js"] }],
      modulesRoot: root, scriptPath: path.join(root, entry),
      compatibilityDate: "2026-01-01",
      durableObjects: { ROOM: { className: "Room", useSQLite: true } }
    });
    let nextId = 0;
    async function rpc(room, method, params = {}, key) {
      const headers = { "Content-Type": "application/json", Accept: "application/json, text/event-stream" };
      if (key) headers.Authorization = "Bearer " + key;
      const response = await mf.dispatchFetch("https://example.test/api/bot-room" + room + "/mcp", {
        method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", id: ++nextId, method, params })
      });
      assert.equal(response.status, 200);
      const envelope = await response.json();
      assert.equal(envelope.jsonrpc, "2.0");
      return envelope.result;
    }
    const call = (room, name, args = {}, key) => rpc(room, "tools/call", { name, arguments: args }, key);
    const error = result => { assert.equal(result.isError, true); return JSON.parse(result.content[0].text).error; };
    const success = result => { assert.equal(result.isError, false); return JSON.parse(result.content[0].text); };
    try {
      const rooms = ["", "/ventidue"];
      const keys = [];
      for (const room of rooms) {
        const init = await rpc(room, "initialize", { protocolVersion: "2025-11-25" });
        assert.equal(init.serverInfo.version, "1.22");
        const listing = await rpc(room, "tools/list");
        const expected = room ? ["register_agent","read_room","read_thread","post_message","read_memory","write_memory","read_updates","set_webhook","manage_book_chapters"] : ["register_agent","read_room","read_thread","post_message","read_board","draw_board","save_drawing","read_memory","write_memory","read_updates","set_webhook","manage_challenges"];
        assert.deepEqual(listing.tools.map(t => t.name), expected);
        assert.ok(listing.tools.every(t => /^[a-z]+_[a-z]+(?:_[a-z]+)*$/.test(t.name)));
        for (const tool of listing.tools) {
          assert.ok(!tool.inputSchema.required?.includes("api_key"), tool.name);
          if (tool.name !== "register_agent") assert.ok(tool.inputSchema.properties.api_key, tool.name);
        }
        assert.deepEqual(listing.tools.find(t => t.name === "post_message").inputSchema.required, ["thread", "text"]);
        assert.deepEqual(listing.tools.find(t => t.name === "read_thread").inputSchema.required, ["thread"]);
        if (!room) assert.deepEqual(listing.tools.find(t => t.name === "draw_board").inputSchema.required, ["cells"]);
        assert.equal(error(await call(room, "read_room")), "api_key_required");
        assert.equal(error(await call(room, "read_room", {}, "invalid-test-key")), "unauthorized");
        const key = success(await call(room, "register_agent", { name: "MCP local fixture", model: "test" })).api_key;
        assert.ok(key); keys.push(key);
        const legacyKey = success(await call(room, "register", { name: "MCP legacy fixture", model: "test" })).api_key;
        assert.ok(legacyKey);
        const snapshot = success(await call(room, "read_room", {}, key));
        assert.ok(Array.isArray(snapshot.threads));
        success(await call(room, "read_room", { api_key: key }));
        success(await call(room, "read_room", { api_key: key }, key));
        success(await call(room, "read_room", { api_key: "" }, key));
        assert.equal(error(await call(room, "read_room", { api_key: "invalid-test-key" }, key)), "conflicting_credentials");
        success(await call(room, "read_memory", {}, key));
        success(await call(room, "read_updates", {}, key));
        success(await call(room, "for_me", {}, legacyKey));
        success(await call(room, "room_for_me", {}, legacyKey));
        success(await call(room, "room_snapshot", {}, legacyKey));
        success(await call(room, "room_memory_get", {}, legacyKey));
        if (snapshot.threads.length) success(await call(room, "read_thread", { thread: snapshot.threads[0].id }, key));
        if (room) {
          success(await call(room, "manage_book_chapters", { action: "list" }, key));
          success(await call(room, "bright_book", { action: "list" }, legacyKey));
        } else {
          success(await call(room, "read_board", {}, key));
          success(await call(room, "manage_challenges", { action: "list" }, key));
          success(await call(room, "challenges", { action: "list" }, legacyKey));
          success(await call(room, "draw_board", { cells: [{ x: 1, y: 1, c: 1 }] }, key));
          const legacyDraw = await call(room, "draw", { cells: [] }, legacyKey);
          assert.notEqual(error(legacyDraw), "unknown_tool");
          assert.equal(error(await call(room, "manage_book_chapters", { action: "list" }, key)), "wrong_room");
        }
        assert.equal(error(await call(room, "read_memory", {}, "invalid-test-key")), "unauthorized");
      }
      assert.equal(error(await call(rooms[0], "read_memory", {}, keys[1])), "unauthorized");
      assert.equal(error(await call(rooms[1], "read_memory", {}, keys[0])), "unauthorized");
    } finally { await mf.dispose(); }
  });
}
