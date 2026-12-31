// Tests of the API with a database in memory. Run them with: npm test
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../source/app.js";
import { openDatabase } from "../source/database.js";

const SCHEMA = path.join(import.meta.dirname, "../../database/schema.sql");
const MACHINE = { id: 0 };
let app;

async function send(method, url, { token, body } = {}) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  const response = await app.inject({ method, url, headers, payload: body });
  return { status: response.statusCode, data: response.body ? response.json() : null };
}

async function createPlayer(nickname) {
  return (await send("POST", "/players", { body: { nickname } })).data;
}

function saveMatch(player, rival, ownScore, rivalScore) {
  const body = { rivalId: rival.id, rivalToken: rival.token, ownScore, rivalScore, durationSeconds: 60 };
  return send("POST", "/matches", { token: player.token, body });
}

before(async () => {
  const database = openDatabase(":memory:");
  database.exec(fs.readFileSync(SCHEMA, "utf8"));
  app = await createApp({ database, sessionKey: "a-key-that-is-only-used-by-the-tests", logLevel: "silent" });
});

after(() => app.close());

test("a player needs a nickname of 2 to 20 characters", async () => {
  for (const nickname of ["", " a ", "a".repeat(21)]) {
    assert.equal((await send("POST", "/players", { body: { nickname } })).data.code, "invalidNickname");
  }
  assert.equal((await send("POST", "/players", { body: {} })).data.code, "badRequest");
  assert.equal((await createPlayer("  Ane  ")).nickname, "Ane");
});

test("statistics and matches need a session", async () => {
  assert.equal((await send("GET", "/statistics")).data.code, "sessionExpired");
  assert.equal((await send("POST", "/matches", { token: "false" })).status, 401);
  assert.equal((await send("GET", "/players")).data.code, "notFound");
});

test("impossible matches are rejected", async () => {
  const player = await createPlayer("Miren");
  assert.equal((await saveMatch(player, player, 3, 1)).data.code, "badRequest");
  assert.equal((await saveMatch(player, MACHINE, 2, 2)).data.code, "badRequest");
  assert.equal((await saveMatch(player, MACHINE, -1, 2)).data.code, "badRequest");
  assert.equal((await saveMatch(player, { id: 9999 }, 3, 1)).data.code, "unknownRival");
});

test("nobody can write a match for a player who is not there", async () => {
  const [ane, jon] = [await createPlayer("Ane"), await createPlayer("Jon")];
  for (const token of [undefined, "", "false", ane.token]) {
    const answer = await saveMatch(ane, { id: jon.id, token }, 3, 0);
    assert.deepEqual([answer.status, answer.data.code], [403, "rivalSessionExpired"]);
  }
  const { data: statistics } = await send("GET", "/statistics", { token: jon.token });
  assert.equal(statistics.losses, 0);
});

test("each player sees the same match from their own side", async () => {
  const [ane, jon] = [await createPlayer("Ane"), await createPlayer("Jon")];
  assert.equal((await saveMatch(ane, jon, 3, 1)).status, 201);
  assert.equal((await saveMatch(ane, MACHINE, 3, 0)).status, 201);
  assert.equal((await saveMatch(jon, ane, 3, 2)).status, 201);

  const { data: aneStatistics } = await send("GET", "/statistics", { token: ane.token });
  const { recentMatches, ...totals } = aneStatistics;
  assert.deepEqual(totals, {
    wins: 2,
    losses: 1,
    pointsScored: 8,
    pointsReceived: 4,
    currentStreak: 0,
    bestStreak: 2,
  });
  assert.deepEqual(
    recentMatches.map((match) => [match.rivalNickname, match.ownScore, match.rivalScore]),
    [
      ["Jon", 2, 3],
      ["machine", 3, 0],
      ["Jon", 3, 1],
    ],
  );
  const { data: jonStatistics } = await send("GET", "/statistics", { token: jon.token });
  assert.deepEqual([jonStatistics.wins, jonStatistics.losses, jonStatistics.currentStreak], [1, 1, 1]);
});
